#!/usr/bin/env node
/**
 * Locksy email campaigns, command-line version of the /admin panel.
 * Both share lib/email/engine.mjs and the same Upstash history, so an email
 * sent from one is never sent again from the other.
 *
 *   npm run email:list
 *   npm run email:preview -- [--campaign <id>]
 *   npm run email:send -- --campaign <id> [--segment new]            # dry run
 *   npm run email:send -- --campaign <id> --test you@mail.com        # one test
 *   npm run email:send -- --campaign <id> --confirm                  # real send
 *   npm run email:exclude                                            # push emails/excluded.txt to Upstash
 *
 * Options:
 *   --segment <id>    all | new | older | never-emailed   (default all)
 *   --days <n>        "new" means joined within n days (default 30)
 *   --csv [path]      Use a Polar CSV export instead of the live API
 *   --limit <n>       Max emails this run (default 100 = Resend free daily cap)
 *   --allow-draft     Send a campaign marked ready: false
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseCsv } from "../lib/email/csv.mjs"
import {
  DailyQuotaError,
  SEGMENTS,
  buildMessage,
  fetchCustomers,
  getCampaign,
  getConfig,
  loadCampaigns,
  loadState,
  normalizeCustomers,
  selectAudience,
  SendInProgressError,
  sendCampaignBatch,
  sendTestEmail,
  setupChecklist,
} from "../lib/email/engine.mjs"
import * as store from "../lib/email/store.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const EMAILS_DIR = path.join(ROOT, "emails")
const PREVIEW_DIR = path.join(EMAILS_DIR, ".preview")

for (const file of [".env.local", ".env"]) {
  const p = path.join(ROOT, file)
  if (fs.existsSync(p)) process.loadEnvFile(p)
}

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith("--")) continue
    const next = argv[i + 1]
    if (next !== undefined && !next.startsWith("--")) {
      args[a.slice(2)] = next
      i++
    } else {
      args[a.slice(2)] = true
    }
  }
  return args
}

const args = parseArgs(process.argv.slice(2))
const cfg = getConfig()
const log = (...m) => console.log(...m)
function fail(msg) {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}

function readList(file) {
  const p = path.join(EMAILS_DIR, file)
  if (!fs.existsSync(p)) return []
  return fs
    .readFileSync(p, "utf8")
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*/, "").trim().toLowerCase())
    .filter(Boolean)
}

async function loadCustomers() {
  if (cfg.polarToken && !args.csv) {
    const { customers, ordersOk } = await fetchCustomers(cfg)
    return { customers, source: `Polar API (live${ordersOk ? ", with orders" : ""})` }
  }
  let csvPath = typeof args.csv === "string" ? path.resolve(process.cwd(), args.csv) : null
  if (!csvPath) {
    const csvs = fs.existsSync(EMAILS_DIR)
      ? fs
          .readdirSync(EMAILS_DIR)
          .filter((f) => f.toLowerCase().endsWith(".csv"))
          .map((f) => path.join(EMAILS_DIR, f))
          .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)
      : []
    csvPath = csvs[0]
  }
  if (!csvPath || !fs.existsSync(csvPath)) fail("Set POLAR_ACCESS_TOKEN, or put a Polar CSV export in emails/")
  const customers = normalizeCustomers(parseCsv(fs.readFileSync(csvPath, "utf8")))
  return { customers, source: path.relative(ROOT, csvPath) }
}

async function audienceFor(campaign) {
  const { customers, source } = await loadCustomers()
  const campaigns = await loadCampaigns()
  const state = await loadState(
    campaigns.map((c) => c.id),
    process.env,
    { localExcluded: readList("excluded.txt"), localUnsubscribed: readList("unsubscribed.txt") }
  )
  const audience = { segment: args.segment || "all", days: args.days, includeRefunded: Boolean(args["include-refunded"]) }
  if (!SEGMENTS.some((s) => s.id === audience.segment)) fail(`Unknown segment. Use: ${SEGMENTS.map((s) => s.id).join(", ")}`)
  const { recipients, stats } = selectAudience({ customers, campaignId: campaign?.id || "", audience, state })
  log(`\nCustomers:     ${customers.length}  (${source})`)
  log(`Segment:       ${audience.segment}`)
  log(`Matched:       ${stats.matched}`)
  log(`Unsubscribed:  ${stats.unsubscribed}`)
  log(`Excluded:      ${stats.excluded}`)
  log(`Refunded:      ${stats.refunded}`)
  if (campaign) log(`Already sent:  ${stats.alreadySent}`)
  log(`To send:       ${recipients.length}`)
  return { recipients, customers }
}

async function requireCampaign() {
  if (typeof args.campaign !== "string") fail("Pass --campaign <id>. Run `npm run email:list` to see campaigns.")
  const c = await getCampaign(args.campaign)
  if (!c) fail(`No campaign "${args.campaign}"`)
  return c
}

async function cmdList() {
  log("\nSetup:")
  for (const item of setupChecklist(cfg)) log(`  ${item.ok ? "✔" : "✖"} ${item.key}${item.ok ? "" : `  (${item.help})`}`)
  const campaigns = await loadCampaigns()
  const sent = cfg.storeReady ? await store.getSentMany(campaigns.map((c) => c.id)) : {}
  log("\nCampaigns:")
  for (const c of campaigns) {
    log(`  ${c.ready ? "●" : "○"} ${c.id}${c.custom ? "  [custom]" : ""}${c.ready ? "" : "  [draft]"}  sent ${Object.keys(sent[c.id] || {}).length}`)
    log(`      ${c.subject}`)
  }
  if (cfg.storeReady) await audienceFor(null)
  log("")
}

async function cmdPreview() {
  const campaigns = typeof args.campaign === "string" ? [await requireCampaign()] : await loadCampaigns()
  const sample = { email: "preview@example.com", firstName: "Alex" }
  fs.mkdirSync(PREVIEW_DIR, { recursive: true })
  for (const c of campaigns) {
    const msg = buildMessage(c, sample, cfg)
    fs.writeFileSync(path.join(PREVIEW_DIR, `${c.id}.html`), msg.html)
    fs.writeFileSync(path.join(PREVIEW_DIR, `${c.id}.txt`), `Subject: ${msg.subject}\n\n${msg.text}\n`)
    log(`  ${c.id}  →  emails/.preview/${c.id}.html`)
  }
  log("\nTip: the /admin panel shows live previews too.\n")
}

async function cmdExclude() {
  const emails = readList("excluded.txt")
  if (emails.length === 0) fail("emails/excluded.txt is empty")
  await store.addToSet(store.KEYS.excluded, emails)
  log(`\n✔ ${emails.length} addresses from emails/excluded.txt are now excluded in Upstash (used by /admin too).\n`)
}

async function cmdSend() {
  const campaign = await requireCampaign()

  if (args.test) {
    if (typeof args.test !== "string") fail("Usage: --test you@example.com")
    await sendTestEmail({ campaign, to: args.test, cfg, source: "cli" })
    log(`\n✔ Test email sent to ${args.test}\n`)
    return
  }

  log(`\nCampaign: ${campaign.id}${campaign.ready ? "" : "  [draft]"}\nSubject:  ${campaign.subject}`)
  const { recipients } = await audienceFor(campaign)
  const limit = Math.max(1, Number.parseInt(args.limit, 10) || 100)
  const batch = recipients.slice(0, limit)

  if (!args.confirm) {
    log(`\nDRY RUN: nothing was sent. This run would send ${batch.length}:`)
    for (const r of batch.slice(0, 15)) log(`  ${r.email}${r.firstName ? `  (Hi ${r.firstName})` : ""}`)
    if (batch.length > 15) log(`  …and ${batch.length - 15} more`)
    log("\nAdd --confirm to send. Send yourself a --test first.\n")
    return
  }
  if (!campaign.ready && !args["allow-draft"]) fail(`"${campaign.id}" is a draft. ${campaign.notes || ""}`)
  if (batch.length === 0) return log("\nNothing to send.\n")

  log(`\nSending ${batch.length} emails in 5 seconds. Ctrl+C to cancel.`)
  await new Promise((r) => setTimeout(r, 5000))
  let sent = 0
  let skipped = 0
  for (let i = 0; i < batch.length; i += 100) {
    try {
      // `batch` was computed once up front; sendCampaignBatch re-checks it under a
      // lock and skips anyone the admin panel reached in the meantime.
      const res = await sendCampaignBatch({ campaign, recipients: batch.slice(i, i + 100), cfg, source: "cli" })
      sent += res.sent
      skipped += res.skipped
      log(`  ✔ ${sent}/${batch.length}${skipped ? `  (${skipped} already sent elsewhere, skipped)` : ""}`)
    } catch (err) {
      if (err instanceof DailyQuotaError) {
        log(`\n⏸ Resend daily quota reached. Run again tomorrow to continue.`)
        break
      }
      if (err instanceof SendInProgressError) {
        log(`\n⏸ ${err.message}`)
        break
      }
      throw err
    }
  }
  log(`\nDone. Sent ${sent}. Still to send: ${Math.max(0, recipients.length - sent - skipped)}.\n`)
}

try {
  if (args.list) await cmdList()
  else if (args.preview) await cmdPreview()
  else if (args.exclude) await cmdExclude()
  else await cmdSend()
} catch (err) {
  fail(err.message)
}
