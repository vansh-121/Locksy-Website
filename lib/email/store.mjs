import crypto from "node:crypto"

/**
 * Email campaign state in Upstash Redis, shared by the admin panel (Vercel)
 * and the CLI (scripts/send-campaign.mjs). Uses the Upstash REST API through
 * fetch so it works in both runtimes without extra dependencies.
 *
 * Keys:
 *   email:unsubscribed        SET   addresses that opted out (written by /unsubscribe)
 *   email:excluded            SET   addresses never to email (your own / test accounts)
 *   email:sent:<campaignId>   HASH  email -> ISO time it was sent that campaign
 *   email:campaigns           HASH  custom campaign id -> JSON (made in the admin panel)
 *   email:log                 LIST  recent activity, newest first (capped)
 *   email:lock:send:<id>      STRING  short-lived lock held while a batch of that campaign sends
 */
export const KEYS = {
  unsubscribed: "email:unsubscribed",
  excluded: "email:excluded",
  sent: (campaignId) => `email:sent:${campaignId}`,
  campaigns: "email:campaigns",
  log: "email:log",
  sendLock: (campaignId) => `email:lock:send:${campaignId}`,
}

const LOG_LIMIT = 300

export function storeConfigured(env = process.env) {
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)
}

function config(env = process.env) {
  const url = env.UPSTASH_REDIS_REST_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error("UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not set")
  return { url: url.replace(/\/$/, ""), token }
}

/** Run one Redis command, e.g. redis(["SADD", key, value]). */
export async function redis(command, env) {
  const { url, token } = config(env)
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.error) throw new Error(`Upstash: ${data.error || `HTTP ${res.status}`}`)
  return data.result
}

/** Run several commands in one round trip. Returns results in order. */
export async function pipeline(commands, env) {
  if (commands.length === 0) return []
  const { url, token } = config(env)
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !Array.isArray(data)) throw new Error(`Upstash pipeline: HTTP ${res.status}`)
  return data.map((r) => {
    if (r.error) throw new Error(`Upstash: ${r.error}`)
    return r.result
  })
}

function hashToObject(arr) {
  const obj = {}
  if (!Array.isArray(arr)) return obj
  for (let i = 0; i < arr.length; i += 2) obj[arr[i]] = arr[i + 1]
  return obj
}

// ── Suppression lists ───────────────────────────────────────────────────────
export async function getSet(key, env) {
  const members = await redis(["SMEMBERS", key], env)
  return new Set((members || []).map((e) => String(e).toLowerCase()))
}

export async function addToSet(key, emails, env) {
  if (emails.length === 0) return 0
  return redis(["SADD", key, ...emails], env)
}

export async function removeFromSet(key, emails, env) {
  if (emails.length === 0) return 0
  return redis(["SREM", key, ...emails], env)
}

// ── Sent records ────────────────────────────────────────────────────────────
/** email -> ISO time for one campaign. */
export async function getSent(campaignId, env) {
  return hashToObject(await redis(["HGETALL", KEYS.sent(campaignId)], env))
}

/** { campaignId: { email: iso } } for several campaigns in one round trip. */
export async function getSentMany(campaignIds, env) {
  const results = await pipeline(campaignIds.map((id) => ["HGETALL", KEYS.sent(id)]), env)
  const out = {}
  campaignIds.forEach((id, i) => {
    out[id] = hashToObject(results[i])
  })
  return out
}

export async function markSent(campaignId, emails, at = new Date().toISOString(), env) {
  if (emails.length === 0) return
  const args = emails.flatMap((e) => [e, at])
  await redis(["HSET", KEYS.sent(campaignId), ...args], env)
}

// ── Locks ───────────────────────────────────────────────────────────────────
/**
 * Takes a lock that expires on its own after `ttlSeconds`, so a crashed sender
 * can't block sending forever. Returns a token to release it with, or null if
 * someone else holds it.
 */
export async function acquireLock(key, ttlSeconds, env) {
  const token = crypto.randomUUID()
  const ok = await redis(["SET", key, token, "NX", "EX", ttlSeconds], env)
  return ok === "OK" ? token : null
}

/** Releases a lock only if we still hold it (it may have expired and been re-taken). */
export async function releaseLock(key, token, env) {
  await redis(
    ["EVAL", "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end", 1, key, token],
    env
  )
}

// ── Custom campaigns ────────────────────────────────────────────────────────
export async function getCustomCampaigns(env) {
  const raw = hashToObject(await redis(["HGETALL", KEYS.campaigns], env))
  return Object.values(raw)
    .map((json) => {
      try {
        return JSON.parse(json)
      } catch {
        return null
      }
    })
    .filter(Boolean)
}

export async function saveCustomCampaign(campaign, env) {
  await redis(["HSET", KEYS.campaigns, campaign.id, JSON.stringify(campaign)], env)
}

export async function deleteCustomCampaign(id, env) {
  await redis(["HDEL", KEYS.campaigns, id], env)
}

// ── Activity log ────────────────────────────────────────────────────────────
export async function logActivity(entry, env) {
  const item = JSON.stringify({ at: new Date().toISOString(), ...entry })
  await pipeline(
    [
      ["LPUSH", KEYS.log, item],
      ["LTRIM", KEYS.log, 0, LOG_LIMIT - 1],
    ],
    env
  )
}

export async function getActivity(limit = 50, env) {
  const items = await redis(["LRANGE", KEYS.log, 0, limit - 1], env)
  return (items || [])
    .map((s) => {
      try {
        return JSON.parse(s)
      } catch {
        return null
      }
    })
    .filter(Boolean)
}
