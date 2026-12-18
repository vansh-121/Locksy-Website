/**
 * Shared campaign engine for the admin panel (app/admin) and the CLI
 * (scripts/send-campaign.mjs): config, customers, segments, rendering and
 * batch sending. State lives in Upstash (lib/email/store.mjs).
 */
import crypto from "node:crypto"
import { BUILT_IN_CAMPAIGNS } from "../../emails/campaigns/index.mjs"
import { renderEmail } from "./layout.mjs"
import { customToCampaign } from "./markdown.mjs"
import { fetchPolarCustomers, fetchPolarOrdersByCustomer } from "./polar.mjs"
import { DailyQuotaError, sendBatch } from "./resend.mjs"
import * as store from "./store.mjs"
import { isValidEmail, normalizeEmail, unsubscribeLinks } from "./unsubscribe.mjs"

export { DailyQuotaError }

export const NEW_CUSTOMER_DAYS = 30

// ── Config ──────────────────────────────────────────────────────────────────
export function getConfig(env = process.env) {
  const secret = env.UNSUBSCRIBE_SECRET || ""
  return {
    siteUrl: (env.EMAIL_SITE_URL || "https://www.locksy.dev").replace(/\/$/, ""),
    signoff: (env.EMAIL_SIGNOFF || "Vansh\nDeveloper of Locksy").replace(/\\n/g, "\n"),
    postalAddress: env.EMAIL_POSTAL_ADDRESS || "",
    unsubscribeSecret: secret.length >= 32 ? secret : "",
    resendKey: env.RESEND_API_KEY || "",
    from: env.EMAIL_FROM || "",
    replyTo: env.EMAIL_REPLY_TO || "support@locksy.dev",
    polarToken: env.POLAR_ACCESS_TOKEN || "",
    polarServer: env.POLAR_SERVER || "production",
    storeReady: store.storeConfigured(env),
  }
}

/** Human-readable list of what's missing before real sends can happen. */
export function setupChecklist(cfg) {
  return [
    { key: "POLAR_ACCESS_TOKEN", ok: Boolean(cfg.polarToken), help: "Polar Organization Access Token (customers:read, optionally orders:read)" },
    { key: "UPSTASH_REDIS_REST_URL / TOKEN", ok: cfg.storeReady, help: "Stores sent history, unsubscribes and templates" },
    { key: "UNSUBSCRIBE_SECRET", ok: Boolean(cfg.unsubscribeSecret), help: "32+ random chars, same value locally and on Vercel" },
    { key: "RESEND_API_KEY", ok: Boolean(cfg.resendKey), help: "From resend.com, with locksy.dev verified" },
    { key: "EMAIL_FROM", ok: Boolean(cfg.from), help: 'e.g. "Vansh from Locksy <updates@locksy.dev>"' },
    { key: "EMAIL_POSTAL_ADDRESS", ok: Boolean(cfg.postalAddress), help: "Footer address, required by CAN-SPAM for US recipients" },
  ]
}

// ── Names ───────────────────────────────────────────────────────────────────
// Countries where romanised billing names are usually written surname first.
const SURNAME_FIRST_COUNTRIES = new Set(["KR", "JP", "CN", "TW", "HK", "VN", "HU"])

/**
 * Polar names are billing names, so some are companies ("Primavera Cyber
 * Solutions"), placeholders ("Thank You!") or all caps. When in doubt, null.
 */
export function firstNameFrom(raw, country = "") {
  const name = String(raw || "").trim()
  if (!name || /[\d@&!?.,/]/.test(name)) return null
  const words = name.split(/\s+/)
  if (words.length < 2 || words.length > 4) return null
  const first = words[0]
  const isLatin = /^[\p{Script=Latin}'-]+$/u.test(first)
  if (isLatin && SURNAME_FIRST_COUNTRIES.has(String(country).toUpperCase())) return null
  if (first.length < 2 || first.length > 20) return null
  if (isLatin && !/[aeiouy]/i.test(first)) return null
  if (isLatin && first.length <= 3 && first === first.toUpperCase()) return null
  if (/^(mr|mrs|ms|dr|the|thank|thanks|test)$/i.test(first)) return null
  if (/(solutions|cyber|bank|inc|ltd|llc|gmbh|studio|company)/i.test(name)) return null
  const isAllCaps = first === first.toUpperCase() && first !== first.toLowerCase()
  const isAllLower = first === first.toLowerCase() && first !== first.toUpperCase()
  if (isAllCaps || isAllLower) return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase()
  return first
}

// ── Campaigns ───────────────────────────────────────────────────────────────
export async function loadCampaigns(env = process.env) {
  const builtIn = BUILT_IN_CAMPAIGNS.map((c) => ({ ...c, custom: false }))
  if (!store.storeConfigured(env)) return builtIn
  const custom = (await store.getCustomCampaigns(env)).map(customToCampaign)
  const ids = new Set(builtIn.map((c) => c.id))
  return [...builtIn, ...custom.filter((c) => !ids.has(c.id))]
}

export async function getCampaign(id, env = process.env) {
  const all = await loadCampaigns(env)
  return all.find((c) => c.id === id) || null
}

// ── Customers ───────────────────────────────────────────────────────────────
/** Normalises Polar API rows or CSV export rows into one customer shape. */
export function normalizeCustomers(rows, ordersByCustomer = {}) {
  const seen = new Set()
  const out = []
  for (const row of rows) {
    const email = normalizeEmail(row.Email)
    if (!isValidEmail(email) || seen.has(email)) continue
    seen.add(email)
    const orders = ordersByCustomer[row.ID] || null
    out.push({
      id: row.ID || email,
      email,
      name: row.Name || "",
      firstName: firstNameFrom(row.Name, row["Billing Address Country"]),
      country: row["Billing Address Country"] || "",
      createdAt: row["Created At"] || "",
      products: orders?.products || [],
      paidCents: orders?.paidCents ?? null,
      refunded: orders ? orders.refundedCents > 0 && orders.refundedCents >= orders.paidCents : false,
    })
  }
  return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export async function fetchCustomers(cfg) {
  if (!cfg.polarToken) throw new Error("POLAR_ACCESS_TOKEN is not set")
  const [rows, orders] = await Promise.all([
    fetchPolarCustomers({ token: cfg.polarToken, server: cfg.polarServer }),
    fetchPolarOrdersByCustomer({ token: cfg.polarToken, server: cfg.polarServer }).catch((err) => ({
      ok: false,
      reason: err.message,
      byCustomer: {},
    })),
  ])
  return { customers: normalizeCustomers(rows, orders.byCustomer), ordersOk: orders.ok, ordersReason: orders.reason || "" }
}

// ── Suppression & history ───────────────────────────────────────────────────
export async function loadState(campaignIds, env = process.env, { localExcluded = [], localUnsubscribed = [] } = {}) {
  if (!store.storeConfigured(env)) throw new Error("Upstash is not configured")
  const [unsubscribed, excluded, sent] = await Promise.all([
    store.getSet(store.KEYS.unsubscribed, env),
    store.getSet(store.KEYS.excluded, env),
    store.getSentMany(campaignIds, env),
  ])
  for (const e of localUnsubscribed) unsubscribed.add(normalizeEmail(e))
  for (const e of localExcluded) excluded.add(normalizeEmail(e))
  return { unsubscribed, excluded, sent }
}

// ── Segments ────────────────────────────────────────────────────────────────
export const SEGMENTS = [
  { id: "all", label: "All customers" },
  { id: "new", label: `New (joined in the last ${NEW_CUSTOMER_DAYS} days)` },
  { id: "older", label: `Older (joined over ${NEW_CUSTOMER_DAYS} days ago)` },
  { id: "never-emailed", label: "Never emailed by any campaign" },
]

function daysAgo(iso) {
  const t = Date.parse(iso)
  // Whole days, matching daysSince() in app/admin/admin-ui.tsx.
  return Number.isFinite(t) ? Math.floor((Date.now() - t) / 86400000) : Infinity
}

/**
 * @param {object} audience { segment, days, product, includeRefunded, emails? }
 *   emails: explicit list (selected in the panel); still goes through suppression.
 */
export function selectAudience({ customers, campaignId, audience = {}, state }) {
  const days = Number(audience.days) > 0 ? Number(audience.days) : NEW_CUSTOMER_DAYS
  const picked = audience.emails?.length ? new Set(audience.emails.map(normalizeEmail)) : null
  const sentThis = state.sent[campaignId] || {}
  const sentAny = new Set(Object.values(state.sent).flatMap((m) => Object.keys(m)))

  const stats = { matched: 0, unsubscribed: 0, excluded: 0, refunded: 0, alreadySent: 0 }
  const recipients = []
  for (const c of customers) {
    if (picked && !picked.has(c.email)) continue
    if (!picked) {
      const age = daysAgo(c.createdAt)
      if (audience.segment === "new" && age > days) continue
      if (audience.segment === "older" && age <= days) continue
      if (audience.segment === "never-emailed" && sentAny.has(c.email)) continue
      if (audience.product && !c.products.includes(audience.product)) continue
    }
    stats.matched++
    if (state.unsubscribed.has(c.email)) {
      stats.unsubscribed++
      continue
    }
    if (state.excluded.has(c.email)) {
      stats.excluded++
      continue
    }
    if (c.refunded && !audience.includeRefunded) {
      stats.refunded++
      continue
    }
    if (sentThis[c.email]) {
      stats.alreadySent++
      continue
    }
    recipients.push(c)
  }
  return { recipients, stats }
}

// ── Rendering ───────────────────────────────────────────────────────────────
export function buildMessage(campaign, recipient, cfg, { test = false } = {}) {
  const secret = cfg.unsubscribeSecret || "preview-only-placeholder-secret-not-for-sending"
  const links = unsubscribeLinks(recipient.email, { siteUrl: cfg.siteUrl, secret })
  const greeting = recipient.firstName ? `Hi ${recipient.firstName},` : "Hi there,"
  const blocks = campaign.blocks({ greeting, firstName: recipient.firstName, site: cfg.siteUrl })
  const subject = `${test ? "[TEST] " : ""}${campaign.subject}`
  const { html, text } = renderEmail({
    campaignId: campaign.id,
    subject,
    preheader: campaign.preheader || "",
    blocks,
    unsubscribeUrl: links.page,
    siteUrl: cfg.siteUrl,
    postalAddress: cfg.postalAddress,
    signoff: cfg.signoff,
  })
  return { subject, html, text, links }
}

export function payloadFor(campaign, recipient, msg, cfg) {
  return {
    from: cfg.from,
    to: [recipient.email],
    reply_to: cfg.replyTo,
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

export function assertCanSend(cfg) {
  const missing = []
  if (!cfg.resendKey) missing.push("RESEND_API_KEY")
  if (!cfg.from) missing.push("EMAIL_FROM")
  if (!cfg.unsubscribeSecret) missing.push("UNSUBSCRIBE_SECRET")
  if (!cfg.storeReady) missing.push("UPSTASH_REDIS_REST_URL / TOKEN")
  if (missing.length) throw new Error(`Can't send yet. Missing: ${missing.join(", ")}`)
}

// ── Sending ─────────────────────────────────────────────────────────────────
export class SendInProgressError extends Error {}

// Longer than the worst-case sendBatch run (4 attempts with backoff or Retry-After),
// so the lock can't expire while a batch is still in flight.
const SEND_LOCK_SECONDS = 300
const LOCK_WAIT_MS = 20_000
const LOCK_POLL_MS = 500

async function withSendLock(campaignId, env, fn) {
  const key = store.KEYS.sendLock(campaignId)
  const deadline = Date.now() + LOCK_WAIT_MS
  let token = await store.acquireLock(key, SEND_LOCK_SECONDS, env)
  while (!token && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, LOCK_POLL_MS))
    token = await store.acquireLock(key, SEND_LOCK_SECONDS, env)
  }
  if (!token) {
    throw new SendInProgressError(`Another send of "${campaignId}" is still running. Try again in a minute.`)
  }
  try {
    return await fn()
  } finally {
    await store.releaseLock(key, token, env).catch(() => {})
  }
}

/**
 * Sends one batch (≤100) and records it. Throws DailyQuotaError when Resend's
 * daily cap is reached; nothing in that batch is marked sent.
 *
 * The panel and the CLI can run at the same time and each picks recipients from
 * the sent records, so overlapping batches were possible. Sending is therefore
 * serialised per campaign with a Redis lock, and the batch is re-checked against
 * the sent records once the lock is held: anyone another sender already
 * reached is dropped (returned as `skipped`) instead of emailed twice.
 */
export async function sendCampaignBatch({ campaign, recipients, cfg, env = process.env, source = "admin" }) {
  assertCanSend(cfg)
  const candidates = recipients.slice(0, 100)
  if (candidates.length === 0) return { sent: 0, skipped: 0 }

  return withSendLock(campaign.id, env, async () => {
    const alreadySent = await store.getSent(campaign.id, env)
    const batch = candidates.filter((r) => !alreadySent[r.email])
    const skipped = candidates.length - batch.length
    if (batch.length === 0) return { sent: 0, skipped }

    const payloads = batch.map((r) => payloadFor(campaign, r, buildMessage(campaign, r, cfg), cfg))
    const digest = crypto.createHash("sha256").update(batch.map((r) => r.email).join(",")).digest("hex").slice(0, 32)
    await sendBatch({ apiKey: cfg.resendKey, idempotencyKey: `${campaign.id}/${digest}`, payloads })
    await store.markSent(campaign.id, batch.map((r) => r.email), new Date().toISOString(), env)
    await store.logActivity({ type: "send", campaignId: campaign.id, count: batch.length, source }, env)
    return { sent: batch.length, skipped }
  })
}

export async function sendTestEmail({ campaign, to, cfg, env = process.env, source = "admin" }) {
  if (!cfg.resendKey || !cfg.from) throw new Error("RESEND_API_KEY and EMAIL_FROM must be set to send a test")
  const recipient = { email: normalizeEmail(to), firstName: "Alex" }
  if (!isValidEmail(recipient.email)) throw new Error("Enter a valid test address")
  const msg = buildMessage(campaign, recipient, cfg, { test: true })
  await sendBatch({
    apiKey: cfg.resendKey,
    idempotencyKey: `test/${campaign.id}/${recipient.email}/${Date.now()}`,
    payloads: [payloadFor(campaign, recipient, msg, cfg)],
  })
  if (cfg.storeReady) await store.logActivity({ type: "test", campaignId: campaign.id, to: recipient.email, source }, env)
}
