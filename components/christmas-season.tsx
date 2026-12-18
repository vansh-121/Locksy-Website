"use client"

import Link from "next/link"
import { ArrowRight, Gift, X } from "lucide-react"
import { PRO_CHECKOUT_URL } from "@/lib/pro"
import { christmasSeasonLabel } from "@/lib/seasonal"
import { XMAS_DISMISS_KEY } from "@/lib/promo-prepaint"
import { ProPrice } from "@/components/offer-banner"

/*
 * The Christmas pill and section are always in the pre-rendered HTML; the
 * <head> script in lib/promo-prepaint.ts sets data-xmas on <html> in season
 * (or with ?preview=christmas), and the .promo-xmas* rules in app/globals.css
 * show them, so nothing pops in after the page appears.
 */

/** One-line announcement above the hero headline. Closing it hides it for the season. */
export function ChristmasBanner() {
  const dismiss = () => {
    document.documentElement.setAttribute("data-xmas-hidden", "")
    try {
      sessionStorage.setItem(XMAS_DISMISS_KEY, christmasSeasonLabel())
    } catch {
      /* storage can be disabled */
    }
  }

  return (
    <div className="promo-xmas-pill mb-4 flex justify-center px-2">
      <div className="inline-flex max-w-full items-center gap-1 rounded-full border border-highlight/30 bg-highlight/10 py-1 pl-3 pr-1 text-xs text-foreground sm:text-sm">
        <Gift className="h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
        <Link href="#christmas-theme" className="ml-1.5 min-w-0 truncate text-left hover:underline underline-offset-4 font-medium text-highlight">
          New: Christmas theme
          <span className="hidden sm:inline"> for your lock screen</span>
          <span className="hidden sm:inline font-normal text-foreground/80">. Included with Pro</span>
          <span className="sm:hidden font-normal text-foreground/80"> · Pro</span>
        </Link>
        <ArrowRight className="ml-1 hidden h-3.5 w-3.5 flex-shrink-0 text-highlight/80 sm:block" aria-hidden="true" />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Hide the Christmas theme announcement"
          className="ml-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Homepage section with real screenshots of the Christmas theme. */
export function ChristmasThemeSection() {
  return (
    <section id="christmas-theme" className="promo-xmas relative scroll-mt-24 py-14 md:py-20">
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
                  <span>Get Pro, <ProPrice /> lifetime</span>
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
