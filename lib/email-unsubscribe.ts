import crypto from "crypto"
import { Redis } from "@upstash/redis"

/**
 * Unsubscribe handling for Locksy product-update emails.
 *
 * The sender script (scripts/email/unsubscribe.mjs) signs links with the same
 * HMAC scheme, so UNSUBSCRIBE_SECRET must be identical locally and on Vercel.
 * Unsubscribed addresses go into the Upstash set below; the sender reads it
 * before every run.
 */

export const UNSUB_REDIS_KEY = "email:unsubscribed"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

let redisClient: Redis | null = null
let redisChecked = false

function getRedis(): Redis | null {
  if (redisChecked) return redisClient
  redisChecked = true
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  try {
    redisClient = new Redis({ url, token })
  } catch {
    redisClient = null
  }
  return redisClient
}

export function normalizeEmail(raw: string): string {
  return String(raw || "").trim().toLowerCase()
}

export function isValidEmail(email: string): boolean {
  const clean = normalizeEmail(email)
  return clean.length > 3 && clean.length <= 254 && EMAIL_RE.test(clean)
}

/** Returns null when UNSUBSCRIBE_SECRET is missing or too short, so links fail closed. */
function getSecret(): string | null {
  const secret = process.env.UNSUBSCRIBE_SECRET || ""
  return secret.length >= 32 ? secret : null
}

/** Deterministic HMAC-SHA256 signature for an email address (URL-safe base64). */
export function signUnsubscribeToken(email: string): string | null {
  const secret = getSecret()
  if (!secret) return null
  return crypto
    .createHmac("sha256", secret)
    .update(`locksy-unsub::${normalizeEmail(email)}`)
    .digest("base64url")
}

/** Constant-time verification of an unsubscribe token. */
export function verifyUnsubscribeToken(email: string, token: string): boolean {
  if (!isValidEmail(email) || !token) return false
  const expected = signUnsubscribeToken(email)
  if (!expected) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(String(token))
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

/**
 * Record an email in the Upstash Redis unsubscribe set so future campaign runs
 * skip it. Returns { stored: true } only when it was persisted.
 */
export async function markEmailUnsubscribed(email: string): Promise<{ stored: boolean }> {
  const clean = normalizeEmail(email)
  if (!isValidEmail(clean)) return { stored: false }
  const redis = getRedis()
  if (!redis) return { stored: false }
  try {
    await redis.sadd(UNSUB_REDIS_KEY, clean)
    return { stored: true }
  } catch {
    return { stored: false }
  }
}
