"use server"

import { redirect } from "next/navigation"
import { attemptLogin, logout, requireAdmin } from "@/lib/admin-auth"
import {
  DailyQuotaError,
  assertCanSend,
  buildMessage,
  getCampaign,
  getConfig,
  loadCampaigns,
  loadState,
  selectAudience,
  sendCampaignBatch,
  sendTestEmail,
} from "@/lib/email/engine.mjs"
import { PLACEHOLDER_CONTEXT, blocksToMarkdown, customToCampaign } from "@/lib/email/markdown.mjs"
import * as store from "@/lib/email/store.mjs"
import { isValidEmail, normalizeEmail } from "@/lib/email/unsubscribe.mjs"
import { getCustomers } from "./data"

export interface Audience {
  segment: string
  days?: number
  product?: string
  includeRefunded?: boolean
  emails?: string[]
}

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string }

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : String(err)
}

const SAMPLE = { email: "preview@example.com", firstName: "Alex" }
const MAX_PER_CALL = 100

// ── Auth ────────────────────────────────────────────────────────────────────
export async function loginAction(_prev: { error?: string } | null, formData: FormData) {
  const res = await attemptLogin(String(formData.get("password") || ""))
  if (!res.ok) return { error: res.error }
  redirect("/admin")
}

export async function logoutAction() {
  await logout()
  redirect("/admin/login")
}

// ── Previews ────────────────────────────────────────────────────────────────
export async function previewCampaign(campaignId: string): Promise<Result<{ subject: string; html: string; text: string }>> {
  try {
    await requireAdmin()
    const campaign = await getCampaign(campaignId)
    if (!campaign) return { ok: false, error: "Campaign not found" }
    const msg = buildMessage(campaign, SAMPLE, getConfig())
    return { ok: true, subject: msg.subject, html: msg.html, text: msg.text }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

export async function previewDraft(draft: { id: string; subject: string; preheader: string; body: string }): Promise<Result<{ html: string }>> {
  try {
    await requireAdmin()
    const campaign = customToCampaign({ ...draft, id: draft.id || "draft" })
    const msg = buildMessage(campaign, SAMPLE, getConfig())
    return { ok: true, html: msg.html }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// ── Audience & sending ──────────────────────────────────────────────────────
async function audienceFor(campaignId: string, audience: Audience) {
  const campaigns = await loadCampaigns()
  const state = await loadState(campaigns.map((c) => c.id))
  const { customers } = await getCustomers()
  return selectAudience({ customers, campaignId, audience, state })
}

export async function estimateAudience(
  campaignId: string,
  audience: Audience
): Promise<Result<{ count: number; stats: Record<string, number>; sample: string[] }>> {
  try {
    await requireAdmin()
    const { recipients, stats } = await audienceFor(campaignId, audience)
    return { ok: true, count: recipients.length, stats, sample: recipients.slice(0, 8).map((r) => r.email) }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

export async function sendTest(campaignId: string, to: string): Promise<Result> {
  try {
    await requireAdmin()
    const campaign = await getCampaign(campaignId)
    if (!campaign) return { ok: false, error: "Campaign not found" }
    await sendTestEmail({ campaign, to, cfg: getConfig() })
    return { ok: true }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

/**
 * Sends the next batch (up to `max`, never more than 100) of a campaign.
 * The client calls this repeatedly until remaining is 0, the run cap is
 * reached or Resend's daily quota is hit. Recipients are recomputed on every
 * call, and sendCampaignBatch holds a per-campaign lock and re-checks the sent
 * records before sending, so a double click, a second tab or a CLI run at the
 * same time can't email anyone twice.
 */
export async function sendNextBatch(
  campaignId: string,
  audience: Audience,
  max: number
): Promise<Result<{ sent: number; remaining: number; quotaReached: boolean }>> {
  try {
    await requireAdmin()
    const cfg = getConfig()
    assertCanSend(cfg)
    const campaign = await getCampaign(campaignId)
    if (!campaign) return { ok: false, error: "Campaign not found" }
    if (campaign.ready === false) return { ok: false, error: `"${campaign.id}" is marked as a draft. ${campaign.notes || ""}` }

    const { recipients } = await audienceFor(campaignId, audience)
    const size = Math.max(1, Math.min(MAX_PER_CALL, Math.floor(max) || MAX_PER_CALL))
    try {
      const { sent, skipped } = await sendCampaignBatch({ campaign, recipients: recipients.slice(0, size), cfg })
      return { ok: true, sent, remaining: Math.max(0, recipients.length - sent - skipped), quotaReached: false }
    } catch (err) {
      if (err instanceof DailyQuotaError) return { ok: true, sent: 0, remaining: recipients.length, quotaReached: true }
      throw err
    }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// ── Templates ───────────────────────────────────────────────────────────────
export async function saveTemplate(input: {
  id: string
  subject: string
  preheader: string
  body: string
  notes: string
  ready: boolean
}): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin()
    const id = input.id.trim().toLowerCase()
    if (!/^[a-z0-9-]{3,60}$/.test(id)) return { ok: false, error: "ID: 3–60 lowercase letters, digits or dashes" }
    if (!input.subject.trim()) return { ok: false, error: "Subject is required" }
    if (!input.body.trim()) return { ok: false, error: "Body is required" }
    if (input.body.length > 20000) return { ok: false, error: "Body is too long" }
    const builtIn = (await loadCampaigns()).find((c) => c.id === id && !c.custom)
    if (builtIn) return { ok: false, error: `"${id}" is a built-in campaign. Pick another ID.` }

    const existing = (await store.getCustomCampaigns()).find((c: { id: string }) => c.id === id)
    const now = new Date().toISOString()
    await store.saveCustomCampaign({
      id,
      subject: input.subject.trim().slice(0, 200),
      preheader: input.preheader.trim().slice(0, 200),
      body: input.body,
      notes: input.notes.trim().slice(0, 300),
      ready: input.ready,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    })
    await store.logActivity({ type: existing ? "template-updated" : "template-created", campaignId: id })
    return { ok: true, id }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

export async function deleteTemplate(id: string): Promise<Result> {
  try {
    await requireAdmin()
    await store.deleteCustomCampaign(id)
    await store.logActivity({ type: "template-deleted", campaignId: id })
    return { ok: true }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

/** Copies a built-in campaign into the editable text format. */
export async function campaignAsMarkdown(id: string): Promise<Result<{ subject: string; preheader: string; body: string }>> {
  try {
    await requireAdmin()
    const c = await getCampaign(id)
    if (!c) return { ok: false, error: "Campaign not found" }
    const body = c.custom && "body" in c ? String(c.body) : blocksToMarkdown(c.blocks(PLACEHOLDER_CONTEXT))
    return { ok: true, subject: c.subject, preheader: c.preheader || "", body }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// ── Suppression lists ───────────────────────────────────────────────────────
export async function setListMembership(
  list: "excluded" | "unsubscribed",
  emails: string[],
  member: boolean
): Promise<Result<{ changed: number }>> {
  try {
    await requireAdmin()
    const clean = [...new Set(emails.map(normalizeEmail).filter(isValidEmail))]
    if (clean.length === 0) return { ok: false, error: "No valid email addresses" }
    const key = list === "excluded" ? store.KEYS.excluded : store.KEYS.unsubscribed
    const changed = Number(member ? await store.addToSet(key, clean) : await store.removeFromSet(key, clean))
    await store.logActivity({ type: `${list}-${member ? "add" : "remove"}`, count: clean.length })
    return { ok: true, changed }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}
