import crypto from "node:crypto"

/**
 * Must match lib/email-unsubscribe.ts exactly, otherwise the links in sent
 * emails won't verify on the website.
 */
export const UNSUB_REDIS_KEY = "email:unsubscribed"

export function normalizeEmail(raw) {
  return String(raw || "").trim().toLowerCase()
}

export function isValidEmail(email) {
  const clean = normalizeEmail(email)
  return clean.length > 3 && clean.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)
}

export function signUnsubscribeToken(email, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(`locksy-unsub::${normalizeEmail(email)}`)
    .digest("base64url")
}

export function unsubscribeLinks(email, { siteUrl, secret }) {
  const params = new URLSearchParams({ e: normalizeEmail(email), t: signUnsubscribeToken(email, secret) })
  return {
    /** Human-facing confirmation page (footer link). */
    page: `${siteUrl}/unsubscribe?${params}`,
    /** RFC 8058 one-click endpoint (List-Unsubscribe header). */
    oneClick: `${siteUrl}/api/unsubscribe?${params}`,
  }
}

/** Read the unsubscribe set straight from the Upstash REST API. */
export async function fetchRedisUnsubscribes({ url, token }) {
  if (!url || !token) return { ok: false, emails: [], reason: "UPSTASH_REDIS_REST_URL / TOKEN not set" }
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/smembers/${encodeURIComponent(UNSUB_REDIS_KEY)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return { ok: false, emails: [], reason: `Upstash HTTP ${res.status}` }
    const data = await res.json()
    const list = Array.isArray(data.result) ? data.result : []
    return { ok: true, emails: list.map(normalizeEmail) }
  } catch (err) {
    return { ok: false, emails: [], reason: err.message }
  }
}
