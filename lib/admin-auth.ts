import "server-only"
import crypto from "crypto"
import { cookies, headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { redis, storeConfigured } from "@/lib/email/store.mjs"

/**
 * Password login for /admin.
 *
 * - The whole panel 404s unless ADMIN_PASSWORD (12+ chars) and
 *   ADMIN_SESSION_SECRET (32+ chars) are set, so a missing config never
 *   exposes an open panel.
 * - Session = HttpOnly, Secure, SameSite=Strict cookie holding an expiry and
 *   an HMAC of it. Changing ADMIN_SESSION_SECRET logs every session out.
 * - Login attempts are rate limited per IP in Upstash (5 per 15 minutes).
 * - Server actions are public endpoints, so every action calls requireAdmin().
 */
const COOKIE = "locksy_admin"
const SESSION_HOURS = 12
const MAX_ATTEMPTS = 5
const WINDOW_SECONDS = 15 * 60

function secrets() {
  const password = process.env.ADMIN_PASSWORD || ""
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || ""
  if (password.length < 12 || sessionSecret.length < 32) return null
  return { password, sessionSecret }
}

export function adminEnabled() {
  return secrets() !== null
}

function sign(value: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(`locksy-admin::${value}`).digest("base64url")
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest()
  const hb = crypto.createHash("sha256").update(b).digest()
  return crypto.timingSafeEqual(ha, hb)
}

export async function isAdmin(): Promise<boolean> {
  const s = secrets()
  if (!s) return false
  const raw = (await cookies()).get(COOKIE)?.value || ""
  const [exp, sig] = raw.split(".")
  if (!exp || !sig) return false
  if (!safeEqual(sig, sign(exp, s.sessionSecret))) return false
  return Number(exp) > Date.now()
}

/** For pages: 404 when disabled, redirect to login when signed out. */
export async function requireAdminPage() {
  if (!adminEnabled()) notFound()
  if (!(await isAdmin())) redirect("/admin/login")
}

/** For server actions: throws instead of redirecting. */
export async function requireAdmin() {
  if (!adminEnabled() || !(await isAdmin())) throw new Error("Not signed in")
}

async function clientIp() {
  const h = await headers()
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim()
}

export async function attemptLogin(password: string): Promise<{ ok: boolean; error?: string }> {
  const s = secrets()
  if (!s) return { ok: false, error: "Admin is disabled" }

  const key = `admin:login:${await clientIp()}`
  if (storeConfigured()) {
    const count = Number(await redis(["INCR", key]))
    if (count === 1) await redis(["EXPIRE", key, WINDOW_SECONDS])
    if (count > MAX_ATTEMPTS) return { ok: false, error: "Too many attempts. Try again in 15 minutes." }
  }

  if (!safeEqual(password, s.password)) return { ok: false, error: "Wrong password" }

  if (storeConfigured()) await redis(["DEL", key])
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000)
  ;(await cookies()).set(COOKIE, `${exp}.${sign(exp, s.sessionSecret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_HOURS * 3600,
  })
  return { ok: true }
}

export async function logout() {
  ;(await cookies()).delete({ name: COOKIE, path: "/admin" })
}
