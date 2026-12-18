/**
 * Tiny Resend client (https://resend.com/docs/api-reference/emails/send-email)
 * using fetch, so no extra dependency is needed.
 */

const API = "https://api.resend.com/emails"
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const BATCH_API = "https://api.resend.com/emails/batch"

export class DailyQuotaError extends Error {}

/**
 * Sends up to 100 emails in one request (Resend batch API). The batch is
 * all-or-nothing, and the idempotency key makes a retried batch safe.
 * Returns the Resend ids in payload order.
 */
export async function sendBatch({ apiKey, idempotencyKey, payloads, maxAttempts = 4 }) {
  if (payloads.length === 0) return []
  if (payloads.length > 100) throw new Error("Resend batch limit is 100 emails")
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let res
    try {
      res = await fetch(BATCH_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(payloads),
        cache: "no-store",
      })
    } catch (err) {
      if (attempt === maxAttempts) throw err
      await sleep(1000 * 2 ** attempt)
      continue
    }
    const body = await res.json().catch(() => ({}))
    if (res.ok) return (body.data || []).map((d) => d.id)

    const message = body.message || body.error || `HTTP ${res.status}`
    if (res.status === 429 && /daily|quota/i.test(`${body.name} ${message}`)) throw new DailyQuotaError(message)
    if ((res.status === 429 || res.status >= 500) && attempt < maxAttempts) {
      const retryAfter = Number(res.headers.get("retry-after"))
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** attempt)
      continue
    }
    const error = new Error(`Resend ${res.status}: ${message}`)
    error.status = res.status
    throw error
  }
  throw new Error("Resend: retries exhausted")
}

/**
 * Sends one email. Retries on rate limits (429) and 5xx with backoff.
 * The Idempotency-Key makes a retried request safe: Resend won't deliver the
 * same campaign to the same address twice within 24 hours.
 */
export async function sendEmail({ apiKey, idempotencyKey, payload, maxAttempts = 4 }) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let res
    try {
      res = await fetch(API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(payload),
      })
    } catch (err) {
      if (attempt === maxAttempts) throw err
      await sleep(1000 * 2 ** attempt)
      continue
    }

    const body = await res.json().catch(() => ({}))
    if (res.ok) return { id: body.id }

    const message = body.message || body.error || `HTTP ${res.status}`
    if (res.status === 429 && /daily|quota/i.test(`${body.name} ${message}`)) {
      throw new DailyQuotaError(message)
    }
    if ((res.status === 429 || res.status >= 500) && attempt < maxAttempts) {
      const retryAfter = Number(res.headers.get("retry-after"))
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** attempt)
      continue
    }
    const error = new Error(`Resend ${res.status}: ${message}`)
    error.status = res.status
    throw error
  }
  throw new Error("Resend: retries exhausted")
}
