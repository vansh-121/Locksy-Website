"use client"

import Link from "next/link"
import { ArrowRight, Gift, Tag, X } from "lucide-react"
import { OFFERS, validOffer } from "@/lib/offers"
import { PRO_CHECKOUT_URL } from "@/lib/pro"
import { christmasSeasonLabel } from "@/lib/seasonal"
import { OFFER_DISMISS_KEY, XMAS_DISMISS_KEY } from "@/lib/promo-prepaint"

const OFFER = validOffer(OFFERS.offer) ? OFFERS.offer : null

/**
 * Site-wide top announcement bar rendered above the floating navbar.
 *
 * Visibility is controlled before first paint via attributes set on <html> by
 * lib/promo-prepaint.ts and CSS rules in app/globals.css so nothing flashes or
 * shifts layout after hydration:
 *  - Active offer (from public/offers.json) takes priority (and mentions the
 *    Christmas theme while in season).
 *  - Seasonal Christmas theme announcement shows in season when no offer runs.
 */
export function TopAnnouncementBanner() {
  const dismissOffer = () => {
    if (!OFFER) return
    document.documentElement.setAttribute("data-offer-hidden", "")
    try {
      sessionStorage.setItem(OFFER_DISMISS_KEY, OFFER.id)
    } catch {
      /* storage can be disabled */
    }
  }

  const dismissXmas = () => {
    document.documentElement.setAttribute("data-xmas-hidden", "")
    try {
      sessionStorage.setItem(XMAS_DISMISS_KEY, christmasSeasonLabel())
    } catch {
      /* storage can be disabled */
    }
  }

  return (
    <>
      {OFFER && (
        <div
          role="region"
          aria-label={OFFER.badge}
          className="promo-offer-banner promo-top-bar promo-top-bar-offer relative w-full border-b backdrop-blur-xl"
        >
          <div className="mx-auto flex h-10 max-w-6xl items-center justify-between gap-2 pl-3 pr-1.5 sm:justify-center sm:px-12">
            <a
              href={PRO_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap text-xs sm:flex-initial sm:gap-2 sm:text-[13px]"
            >
              <Gift className="promo-xmas hidden h-3.5 w-3.5 shrink-0 text-[#c81d38] dark:text-[#ff6b7f] min-[400px]:inline-block" aria-hidden="true" />
              <Tag className="promo-no-xmas hidden h-3.5 w-3.5 shrink-0 text-highlight min-[400px]:inline-block" aria-hidden="true" />
              <span className="promo-bar-badge inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium">
                {OFFER.badge}
              </span>
              <span className="min-w-0 truncate text-foreground/90">
                {OFFER.percentOff}% off
                <span className="hidden sm:inline"> Pro ({OFFER.price} lifetime) with code</span>
                <span className="sm:hidden"> ·</span>{" "}
                <strong className="font-mono font-semibold text-foreground">{OFFER.code}</strong>
                <span className="promo-xmas hidden lg:inline text-muted-foreground">
                  {" "}· includes the Christmas theme
                </span>
              </span>
              <span className="promo-bar-cta inline-flex shrink-0 items-center gap-0.5 font-medium underline-offset-4 group-hover:underline sm:gap-1">
                Get Pro
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
            <button
              type="button"
              onClick={dismissOffer}
              aria-label={`Hide the ${OFFER.badge} banner`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground sm:absolute sm:right-3 sm:top-1/2 sm:-translate-y-1/2"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div
        role="region"
        aria-label="Christmas theme announcement"
        className="promo-xmas-banner promo-top-bar promo-top-bar-xmas relative w-full border-b backdrop-blur-xl"
      >
        <div className="mx-auto flex h-10 max-w-6xl items-center justify-between gap-2 pl-3 pr-1.5 sm:justify-center sm:px-12">
          <Link
            href="/#christmas-theme"
            className="group flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap text-xs sm:flex-initial sm:gap-2 sm:text-[13px]"
          >
            <Gift className="hidden h-3.5 w-3.5 shrink-0 text-[#c81d38] dark:text-[#ff6b7f] min-[400px]:inline-block" aria-hidden="true" />
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#b3122b]/15 px-2 py-0.5 text-[11px] font-medium text-[#a31027] dark:bg-[#e0455a]/20 dark:text-[#ff8596]">
              New
            </span>
            <span className="min-w-0 truncate text-foreground/90">
              Christmas theme
              <span className="hidden sm:inline"> for your lock screen</span>
              <span className="sm:hidden text-muted-foreground"> · Pro</span>
              <span className="hidden md:inline text-muted-foreground"> · Included with Pro</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-[#b3122b] underline-offset-4 group-hover:underline dark:text-[#ff8596] sm:gap-1">
              <span className="hidden sm:inline">See preview</span>
              <span className="sm:hidden">Preview</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
          <button
            type="button"
            onClick={dismissXmas}
            aria-label="Hide the Christmas theme banner"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground sm:absolute sm:right-3 sm:top-1/2 sm:-translate-y-1/2"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  )
}
