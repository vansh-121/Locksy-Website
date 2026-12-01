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
      className="fixed inset-x-3 bottom-[4.5rem] z-[100] mx-auto max-w-[860px] animate-in fade-in slide-in-from-bottom-3 duration-300 sm:inset-x-24 sm:bottom-4"
    >
      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-popover/95 px-4 py-2.5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-xl md:flex-row md:items-center md:gap-4 md:py-2 md:pl-5 md:pr-2.5">
        <p className="text-[12.5px] leading-snug text-muted-foreground md:flex-1">
          We use essential cookies to run the site. &quot;Accept all&quot; allows personalised ads; &quot;Essential only&quot; shows non-personalised ones. No analytics tracking cookies.{" "}
          <Link href="/cookie-policy" className="whitespace-nowrap text-foreground underline underline-offset-4">
            Cookie policy
          </Link>
        </p>
        <div className="grid flex-shrink-0 grid-cols-2 gap-2 md:flex">
          <button
            type="button"
            onClick={() => choose("essential-only")}
            className="h-[30px] whitespace-nowrap rounded-full border border-border px-3.5 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="h-[30px] whitespace-nowrap rounded-full bg-foreground px-3.5 text-[12.5px] font-medium text-background transition-opacity hover:opacity-90"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  )
}