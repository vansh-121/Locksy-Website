"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Gift, X } from "lucide-react"
import { PRO_CHECKOUT_URL, PRO_PRICE } from "@/lib/pro"
import { activeOffer } from "@/lib/offers"
import {
  CHRISTMAS_PREVIEW_PARAM,
  CHRISTMAS_THEME_RELEASED,
  christmasSeasonLabel,
  inChristmasSeason,
} from "@/lib/seasonal"
import { ProPrice } from "@/components/offer-banner"

const DISMISS_KEY = "locksy-christmas-banner-dismissed"

/**
 * True while the Christmas promotion should show. Decided after mount (the
 * site is pre-rendered, so the date has to be checked in the browser); the
 * server and first client render both show nothing, so hydration matches.
 */
export function useChristmasSeason(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let preview = false
    try {
      preview = new URLSearchParams(window.location.search).get("preview") === CHRISTMAS_PREVIEW_PARAM
    } catch {
      /* no URL API */
    }
    setOn(preview || (CHRISTMAS_THEME_RELEASED && inChristmasSeason()))
  }, [])
  return on
}

/** One-line announcement above the hero headline. Dismissed for the season. */
export function ChristmasBanner() {
  const season = useChristmasSeason()
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    if (!season) return
    try {
      setDismissed(localStorage.getItem(DISMISS_KEY) === christmasSeasonLabel())
    } catch {
      setDismissed(false)
    }
  }, [season])

  // While an offer runs, the offer pill mentions the theme instead (offer-banner.tsx).
  if (!season || dismissed || activeOffer()) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, christmasSeasonLabel())
    } catch {
      /* storage can be disabled */
    }
  }

  return (
    <div className="mb-4 flex justify-center">
      <div className="inline-flex items-center gap-1 rounded-full border border-[#b3122b]/30 bg-[#b3122b]/10 py-1 pl-3 pr-1 text-sm text-foreground">
        <Gift className="h-4 w-4 flex-shrink-0 text-[#e0455a]" aria-hidden="true" />
        <Link href="#christmas-theme" className="ml-1.5 hover:underline underline-offset-4">
          New: a Christmas theme for your lock screen. Included with Pro
        </Link>
        <ArrowRight className="ml-1 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Hide the Christmas theme announcement"
          className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Homepage section with real screenshots of the Christmas theme. */
export function ChristmasThemeSection() {
  const season = useChristmasSeason()
  if (!season) return null

  return (
    <section id="christmas-theme" className="relative scroll-mt-24 py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="surface overflow-hidden p-6 md:p-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.35fr]">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                New theme · Pro
              </span>
              <h2 className="mt-5 text-3xl font-semibold leading-[1.1] text-foreground sm:text-4xl text-balance">
                Your lock screen, dressed for the holidays
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">
                The Christmas theme puts falling snow, jingle bells, a decorated tree and Santa behind your lock screen,
                with snow-white cards and pine-green buttons. It works across the popup and every Locksy page, and it
                needs nothing extra: no downloads, no account.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                <li>Included with Locksy Pro, one of 7 themes</li>
                <li>Switch in one click from the theme button, and back again any time</li>
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={PRO_CHECKOUT_URL} target="_blank" rel="noopener noreferrer" className="btn-primary whitespace-nowrap">
                  Get Pro, <ProPrice /> lifetime
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link href="/pricing" className="btn-secondary whitespace-nowrap">
                  Compare Free and Pro
                </Link>
              </div>
            </div>

            <div className="relative">
              <img
                src="/screens/christmas-locked.webp"
                alt="Locksy lock screen in the Christmas theme: a white unlock card on a red background with snow, jingle bells, a Christmas tree and Santa"
                width={1012}
                height={700}
                loading="lazy"
                decoding="async"
                className="w-full rounded-2xl border border-border shadow-2xl"
              />
              <img
                src="/screens/christmas-popup.webp"
                alt="Locksy popup in the Christmas theme, with a red snowy header and green buttons"
                width={420}
                height={600}
                loading="lazy"
                decoding="async"
                className="absolute -bottom-6 -right-2 hidden w-[34%] rounded-xl border border-border shadow-2xl sm:block md:-right-6"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
