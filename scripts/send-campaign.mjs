#!/usr/bin/env node
/**
 * Locksy email campaigns: send product updates to Polar customers via Resend.
 *
 *   npm run email:list
 *   npm run email:preview -- [--campaign <id>]
 *   npm run email:send -- --campaign <id>                     # dry run (default)
 *   npm run email:send -- --campaign <id> --test you@mail.com # one test email
 *   npm run email:send -- --campaign <id> --confirm           # real send
 *
 * Customers source:
 *   POLAR_ACCESS_TOKEN set → fetched live from the Polar API on every run.
 *   Otherwise (or with --csv) → a Polar CSV export in emails/.
 *
 * Options:
 *   --csv [path]      Use a CSV export instead of the API (default: newest emails/*.csv)
 *   --limit <n>       Max emails this run (default 100 = Resend free daily cap)
 *   --delay <ms>      Pause between sends (default 600, stays under 2 req/s)
 *   --allow-draft     Send a campaign marked ready: false
 *
 * Safety:
 *   - Skips unsubscribes (Upstash set + emails/unsubscribed.txt), emails/excluded.txt,
 *     invalid and duplicate addresses, and anyone already sent this campaign.
 *   - Every success is appended to emails/.sent/<id>.jsonl, so an interrupted or
 *     quota-limited run resumes where it stopped when you run it again.
 *
 * See emails/README.md for setup.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseCsv } from "./email/csv.mjs"
import { renderEmail } from "./email/layout.mjs"
import { fetchPolarCustomers } from "./email/polar.mjs"
import { DailyQuotaError, sendEmail } from "./email/resend.mjs"
import { fetchRedisUnsubscribes, isValidEmail, normalizeEmail, unsubscribeLinks } from "./email/unsubscribe.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const EMAILS_DIR = path.join(ROOT, "emails")
const CAMPAIGNS_DIR = path.join(EMAILS_DIR, "campaigns")
const SENT_DIR = path.join(EMAILS_DIR, ".sent")
const PREVIEW_DIR = path.join(EMAILS_DIR, ".preview")

for (const file of [".env.local", ".env"]) {
  const p = path.join(ROOT, file)
  if (fs.existsSync(p)) process.loadEnvFile(p)
}

const SITE_URL = (process.env.EMAIL_SITE_URL || "https://www.locksy.dev").replace(/\/$/, "")
const SIGNOFF = (process.env.EMAIL_SIGNOFF || "Vansh\nDeveloper of Locksy").replace(/\\n/g, "\n")

// ── CLI ─────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const args = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith("--")) {
      args._.push(a)
      continue
    }
    const key = a.slice(2)
    const next = argv[i + 1]
    if (next !== undefined && !next.startsWith("--")) {
      args[key] = next
      i++
    } else {
      args[key] = true
    }
  }
  return args
}

const args = parseArgs(process.argv.slice(2))
const log = (...m) => console.log(...m)
function fail(msg) {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}

// ── Campaigns ───────────────────────────────────────────────────────────────
async function loadCampaigns() {
  const files = fs.readdirSync(CAMPAIGNS_DIR).filter((f) => f.endsWith(".mjs")).sort()
  const campaigns = []
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(CAMPAIGNS_DIR, f)).href)
    const c = mod.default
    if (!c?.id || !c.subject || typeof c.blocks !== "function") fail(`Invalid campaign file: ${f}`)
    if (!/^[a-z0-9-]+$/.test(c.id)) fail(`Campaign id must be lowercase letters, digits and dashes: ${c.id}`)
    campaigns.push(c)
  }
  return campaigns
}

async function getCampaign(id) {
  if (!id || id === true) fail("Pass --campaign <id>. Run `npm run email:list` to see campaigns.")
  const campaigns = await loadCampaigns()
  const c = campaigns.find((x) => x.id === id)
  if (!c) fail(`No campaign "${id}". Available: ${campaigns.map((x) => x.id).join(", ")}`)
  return c
}

// ── Audience ────────────────────────────────────────────────────────────────
function readList(file) {
  const p = path.join(EMAILS_DIR, file)
  if (!fs.existsSync(p)) return new Set()
  return new Set(
    fs
      .readFileSync(p, "utf8")
      .split(/\r?\n/)
      .map((l) => l.replace(/#.*/, "").trim())
      .filter(Boolean)
      .map(normalizeEmail)
  )
}

function resolveCsv() {
  if (typeof args.csv === "string") {
    const p = path.resolve(process.cwd(), args.csv)
    if (!fs.existsSync(p)) fail(`CSV not found: ${p}`)
    return p
  }
  const csvs = fs.existsSync(EMAILS_DIR)
    ? fs
        .readdirSync(EMAILS_DIR)
        .filter((f) => f.toLowerCase().endsWith(".csv"))
        .map((f) => path.join(EMAILS_DIR, f))
        .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)
    : []
  if (csvs.length === 0) fail("No CSV found. Export customers from Polar and save it as emails/polar-customers.csv")
  return csvs[0]
}

function sentLogPath(campaignId) {
  return path.join(SENT_DIR, `${campaignId}.jsonl`)
}

function readSent(campaignId) {
  const p = sentLogPath(campaignId)
  if (!fs.existsSync(p)) return new Set()
  const set = new Set()
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue
    try {
      set.add(normalizeEmail(JSON.parse(line).email))
    } catch {
      /* ignore a partially written last line */
    }
  }
  return set
}

/**
 * Turns the Polar "Name" column into a greeting-safe first name, or null.
 * Polar names are billing names, so some are companies ("Primavera Cyber
 * Solutions"), placeholders ("Thank You!") or all caps. When in doubt, skip.
 */
// Countries where romanised billing names are usually written surname first.
const SURNAME_FIRST_COUNTRIES = new Set(["KR", "JP", "CN", "TW", "HK", "VN", "HU"])

function firstNameFrom(raw, country = "") {
  const name = String(raw || "").trim()
  if (!name || /[\d@&!?.,/]/.test(name)) return null
  const words = name.split(/\s+/)
  // Single words are often handles or companies ("tmm", "Commerzbannk").
  if (words.length < 2 || words.length > 4) return null
  const first = words[0]
  const isLatin = /^[\p{Script=Latin}'-]+$/u.test(first)
  if (isLatin && SURNAME_FIRST_COUNTRIES.has(country.toUpperCase())) return null
  if (first.length < 2 || first.length > 20) return null
  if (isLatin && !/[aeiouy]/i.test(first)) return null // initials like "ssvn"
  if (isLatin && first.length <= 3 && first === first.toUpperCase()) return null // "STO", "R"
  if (/^(mr|mrs|ms|dr|the|thank|thanks|test)$/i.test(first)) return null
  if (/(solutions|cyber|bank|inc|ltd|llc|gmbh|studio|company)/i.test(name)) return null
  const isAllCaps = first === first.toUpperCase() && first !== first.toLowerCase()
  const isAllLower = first === first.toLowerCase() && first !== first.toUpperCase()
  if (isAllCaps || isAllLower) return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase()
  return first
}

/** Live Polar API when a token is configured, otherwise the newest CSV export. */
async function loadCustomers() {
  const token = process.env.POLAR_ACCESS_TOKEN
  if (token && !args.csv) {
    const rows = await fetchPolarCustomers({ token, server: process.env.POLAR_SERVER || "production" })
    return { rows, source: `Polar API (live, ${rows.length} customers)` }
  }
  const csvPath = resolveCsv()
  const rows = parseCsv(fs.readFileSync(csvPath, "utf8"))
  if (rows.length && !("Email" in rows[0])) fail(`CSV has no "Email" column: ${csvPath}`)
  return { rows, source: `${path.relative(ROOT, csvPath)}${token ? "" : "  (set POLAR_ACCESS_TOKEN to fetch live)"}` }
}

async function buildAudience(campaign, { quiet = false } = {}) {
  const { rows, source } = await loadCustomers()

  const excluded = readList("excluded.txt")
  const localUnsubs = readList("unsubscribed.txt")
  const redis = await fetchRedisUnsubscribes({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  })
  const unsubscribed = new Set([...localUnsubs, ...redis.emails])
  const sent = campaign ? readSent(campaign.id) : new Set()

  const stats = { rows: rows.length, invalid: 0, duplicate: 0, excluded: 0, unsubscribed: 0, alreadySent: 0 }
  const seen = new Set()
  const recipients = []

  for (const row of rows) {
    const email = normalizeEmail(row.Email)
    if (!isValidEmail(email)) {
      stats.invalid++
      continue
    }
    if (seen.has(email)) {
      stats.duplicate++
      continue
    }
    seen.add(email)
    if (excluded.has(email)) {
      stats.excluded++
      continue
    }
    if (unsubscribed.has(email)) {
      stats.unsubscribed++
      continue
    }
    if (sent.has(email)) {
      stats.alreadySent++
      continue
    }
    recipients.push({
      email,
      firstName: firstNameFrom(row.Name, row["Billing Address Country"]),
      country: row["Billing Address Country"] || "",
      createdAt: row["Created At"] || "",
    })
  }

  if (!quiet) {
    log(`\nCustomers:      ${source}`)
    log(`Rows:           ${stats.rows}`)
    log(`Invalid email:  ${stats.invalid}`)
    log(`Duplicates:     ${stats.duplicate}`)
    log(`Excluded:       ${stats.excluded}   (emails/excluded.txt)`)
    log(
      `Unsubscribed:   ${stats.unsubscribed}   (${redis.ok ? `Upstash: ${redis.emails.length}` : `Upstash unavailable: ${redis.reason}`}, local: ${localUnsubs.size})`
    )
    if (campaign) log(`Already sent:   ${stats.alreadySent}   (emails/.sent/${campaign.id}.jsonl)`)
    log(`To send:        ${recipients.length}`)
  }
  return { recipients, stats, redisOk: redis.ok }
}

// ── Rendering ───────────────────────────────────────────────────────────────
function requireSecret({ allowPlaceholder = false } = {}) {
  const secret = process.env.UNSUBSCRIBE_SECRET || ""
  if (secret.length >= 32) return secret
  if (allowPlaceholder) {
    log("⚠ UNSUBSCRIBE_SECRET not set: preview unsubscribe links won't work.")
    return "preview-only-placeholder-secret-not-for-sending"
  }
  fail("UNSUBSCRIBE_SECRET must be set (32+ chars) in .env.local and on Vercel, with the same value.")
}

function buildMessage(campaign, recipient, secret, { test = false } = {}) {
  const links = unsubscribeLinks(recipient.email, { siteUrl: SITE_URL, secret })
  const greeting = recipient.firstName ? `Hi ${recipient.firstName},` : "Hi there,"
  const blocks = campaign.blocks({ greeting, firstName: recipient.firstName, site: SITE_URL })
  const subject = `${test ? "[TEST] " : ""}${campaign.subject}`
  const { html, text } = renderEmail({
    campaignId: campaign.id,
    subject,
    preheader: campaign.preheader || "",
    blocks,
    unsubscribeUrl: links.page,
    siteUrl: SITE_URL,
    postalAddress: process.env.EMAIL_POSTAL_ADDRESS || "",
    signoff: SIGNOFF,
  })
  return { subject, html, text, links }
}

// ── Commands ────────────────────────────────────────────────────────────────
async function cmdList() {
  const campaigns = await loadCampaigns()
  log("\nCampaigns:\n")
  for (const c of campaigns) {
    const sent = readSent(c.id).size
    log(`  ${c.ready ? "●" : "○"} ${c.id}${c.ready ? "" : "   [draft: not ready]"}`)
    log(`      Subject: ${c.subject}`)
    if (c.notes) log(`      Notes:   ${c.notes}`)
    log(`      Sent:    ${sent}`)
    log("")
  }
  await buildAudience(null)
  log("")
}

async function cmdPreview() {
  const secret = requireSecret({ allowPlaceholder: true })
  const campaigns = args.campaign ? [await getCampaign(args.campaign)] : await loadCampaigns()
  const { recipients } = await buildAudience(null, { quiet: true })
  const sample =
    args.to && args.to !== true
      ? { email: normalizeEmail(args.to), firstName: null }
      : recipients.find((r) => r.firstName) || { email: "preview@example.com", firstName: "Alex" }

  fs.mkdirSync(PREVIEW_DIR, { recursive: true })
  log(`\nPreviewing as ${sample.email} (greeting: ${sample.firstName || "Hi there"})\n`)
  for (const c of campaigns) {
    const msg = buildMessage(c, sample, secret)
    const htmlPath = path.join(PREVIEW_DIR, `${c.id}.html`)
    fs.writeFileSync(htmlPath, msg.html)
    fs.writeFileSync(path.join(PREVIEW_DIR, `${c.id}.txt`), `Subject: ${msg.subject}\n\n${msg.text}\n`)
    log(`  ${c.id}  →  ${path.relative(ROOT, htmlPath)}  (+ .txt)`)
  }
  log("\nOpen the .html files in a browser to check the layout.\n")
}

function requireSendConfig() {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!apiKey) fail("RESEND_API_KEY is not set in .env.local")
  if (!from) fail('EMAIL_FROM is not set, e.g. EMAIL_FROM="Vansh from Locksy <updates@locksy.dev>"')
  return { apiKey, from, replyTo: process.env.EMAIL_REPLY_TO || "support@locksy.dev" }
}

function payloadFor(campaign, recipient, msg, config) {
  return {
    from: config.from,
    to: [recipient.email],
    reply_to: config.replyTo,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
    headers: {
      "List-Unsubscribe": `<${msg.links.oneClick}>, <mailto:support@locksy.dev?subject=unsubscribe>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    tags: [{ name: "campaign", value: campaign.id }],
  }
}

async function cmdSend() {
  const campaign = await getCampaign(args.campaign)

  // One test email to yourself. Not logged, ignores ready flag and lists.
  if (args.test) {
    if (args.test === true || !isValidEmail(args.test)) fail("Usage: --test you@example.com")
    const secret = requireSecret()
    const config = requireSendConfig()
    const recipient = { email: normalizeEmail(args.test), firstName: "Alex" }
    const msg = buildMessage(campaign, recipient, secret, { test: true })
    const res = await sendEmail({
      apiKey: config.apiKey,
      idempotencyKey: `test/${campaign.id}/${recipient.email}/${Date.now()}`,
      payload: payloadFor(campaign, recipient, msg, config),
    })
    log(`\n✔ Test email sent to ${recipient.email} (Resend id ${res.id})\n`)
    return
  }

  log(`\nCampaign: ${campaign.id}${campaign.ready ? "" : "  [draft]"}`)
  log(`Subject:  ${campaign.subject}`)
  const { recipients, redisOk } = await buildAudience(campaign)

  const limit = Math.max(1, Number.parseInt(args.limit, 10) || 100)
  const delay = Math.max(0, Number.parseInt(args.delay, 10) || 600)
  const batch = recipients.slice(0, limit)

  if (!args.confirm) {
    log(`\nDRY RUN: nothing was sent. This run would send ${batch.length} of ${recipients.length}:`)
    for (const r of batch.slice(0, 15)) log(`  ${r.email}${r.firstName ? `  (Hi ${r.firstName})` : ""}`)
    if (batch.length > 15) log(`  …and ${batch.length - 15} more`)
    if (!campaign.ready) log(`\n⚠ "${campaign.id}" is a draft: ${campaign.notes || "not ready"}`)
    log("\nTo send for real, add --confirm. Send yourself a --test first.\n")
    return
  }

  if (!campaign.ready && !args["allow-draft"]) {
    fail(`"${campaign.id}" is marked ready: false. ${campaign.notes || ""}\nFix that first, or pass --allow-draft if you're sure.`)
  }
  if (!redisOk) {
    fail("Can't read the unsubscribe list from Upstash, so people who opted out could be emailed. Fix UPSTASH_REDIS_REST_URL / TOKEN first.")
  }
  if (!process.env.EMAIL_POSTAL_ADDRESS) {
    log("⚠ EMAIL_POSTAL_ADDRESS is not set. US law (CAN-SPAM) requires a postal address in marketing emails.")
  }
  if (batch.length === 0) {
    log("\nNothing to send: everyone in the list has been sent this campaign or opted out.\n")
    return
  }

  const secret = requireSecret()
  const config = requireSendConfig()
  log(`\nSending ${batch.length} emails from ${config.from} in 5 seconds. Press Ctrl+C to cancel.`)
  await new Promise((r) => setTimeout(r, 5000))

  fs.mkdirSync(SENT_DIR, { recursive: true })
  const logFile = sentLogPath(campaign.id)
  let ok = 0
  let failed = 0

  for (const [i, r] of batch.entries()) {
    const msg = buildMessage(campaign, r, secret)
    try {
      const res = await sendEmail({
        apiKey: config.apiKey,
        idempotencyKey: `${campaign.id}/${r.email}`,
        payload: payloadFor(campaign, r, msg, config),
      })
      fs.appendFileSync(logFile, `${JSON.stringify({ email: r.email, id: res.id, at: new Date().toISOString() })}\n`)
      ok++
      log(`  [${i + 1}/${batch.length}] ✔ ${r.email}`)
    } catch (err) {
      if (err instanceof DailyQuotaError) {
        log(`\n⏸ Resend daily quota reached (${err.message}). Run the same command tomorrow to continue.`)
        break
      }
      if (err.status === 401 || err.status === 403) {
        fail(`Resend rejected the request (${err.message}). Check RESEND_API_KEY and that the EMAIL_FROM domain is verified.`)
      }
      failed++
      log(`  [${i + 1}/${batch.length}] ✖ ${r.email}: ${err.message}`)
    }
    if (i < batch.length - 1) await new Promise((res) => setTimeout(res, delay))
  }

  const remaining = recipients.length - ok
  log(`\nDone. Sent ${ok}, failed ${failed}, still to send ${remaining}.`)
  if (remaining > 0) log("Run the same command again to continue (already-sent addresses are skipped).")
  log("")
}

// ── Main ────────────────────────────────────────────────────────────────────
try {
  if (args.list) await cmdList()
  else if (args.preview) await cmdPreview()
  else await cmdSend()
} catch (err) {
  fail(err.stack || err.message)
}
