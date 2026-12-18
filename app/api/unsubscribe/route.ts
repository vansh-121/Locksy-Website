import { NextResponse } from "next/server"
import {
  markEmailUnsubscribed,
  normalizeEmail,
  verifyUnsubscribeToken,
} from "@/lib/email-unsubscribe"

/**
 * RFC 8058 one-click unsubscribe endpoint (used in the List-Unsubscribe header).
 * Gmail and Yahoo POST here with body `List-Unsubscribe=One-Click` when a
 * recipient clicks "Unsubscribe" next to the sender name.
 */
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url)
  const email = normalizeEmail(searchParams.get("e") || "")
  const token = searchParams.get("t") || ""

  if (!verifyUnsubscribeToken(email, token)) {
    return NextResponse.json({ ok: false, error: "Invalid unsubscribe link." }, { status: 400 })
  }

  const { stored } = await markEmailUnsubscribed(email)
  if (!stored) {
    return NextResponse.json({ ok: false, error: "Could not save preference." }, { status: 503 })
  }
  return NextResponse.json({ ok: true })
}

/**
 * GET never unsubscribes: mail security scanners prefetch links, so a GET that
 * changed state would unsubscribe people who never clicked. Send them to the
 * confirmation page instead.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const target = new URL("/unsubscribe", url.origin)
  const e = url.searchParams.get("e")
  const t = url.searchParams.get("t")
  if (e) target.searchParams.set("e", e)
  if (t) target.searchParams.set("t", t)
  return NextResponse.redirect(target, 303)
}
