"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { getConsent, setConsent, type ConsentChoice } from "@/lib/consent"

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    if (!getConsent()) {
      // Small delay so the banner doesn't flash on page load
      const timer = setTimeout(() => setShowBanner(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  const choose = (value: ConsentChoice) => {
    // The card sits bottom centre (raised above the chat button on phones),
    // so it never covers the chat or WhatsApp buttons in the corners.
    setConsent(value)
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-[5.5rem] z-[100] mx-auto animate-in fade-in slide-in-from-bottom-3 duration-300 sm:inset-x-0 sm:bottom-5 sm:w-[380px]"
    >
      <div className="rounded-2xl border border-border bg-popover/95 p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <p className="text-sm font-medium text-foreground">Cookies</p>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          We use essential cookies to run the site. &quot;Accept all&quot; allows
          personalised ads, &quot;Essential only&quot; shows non-personalised ads. No analytics tracking cookies.{" "}
          <Link href="/cookie-policy" className="text-foreground underline underline-offset-4">
            Cookie policy
          </Link>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => choose("essential-only")}
            className="h-9 rounded-full border border-border text-[13px] font-medium text-foreground hover:bg-muted transition-colors"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="h-9 rounded-full bg-foreground text-[13px] font-medium text-background hover:opacity-90 transition-opacity"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  )
}
