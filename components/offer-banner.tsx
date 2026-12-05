"use client"

import { Tag, X } from "lucide-react"
import { OFFERS, validOffer } from "@/lib/offers"
import { OFFER_DISMISS_KEY } from "@/lib/promo-prepaint"
import { PRO_CHECKOUT_URL } from "@/lib/pro"

/*
 * Offer markup is always in the pre-rendered HTML. Which parts show is decided
 * before the first paint by the <head> script in lib/promo-prepaint.ts (it sets
 * data-offer on <html>) and the .promo-* rules in app/globals.css, so prices
 * and the pill never switch after the page appears.
 */
const OFFER = validOffer(OFFERS.offer) ? OFFERS.offer : null

/** One-line offer pill above the hero. Closing it hides it for this offer. */
export function OfferBanner() {
  if (!OFFER) return null
  const dismiss = () => {
    document.documentElement.setAttribute("data-offer-hidden", "")
    try {
      sessionStorage.setItem(OFFER_DISMISS_KEY, OFFER.id)
    } catch {
      /* storage can be disabled */
    }
  }
  return (
    <div className="promo-offer-banner mb-3 flex justify-center px-2">
      <div className="inline-flex max-w-full items-center gap-1 rounded-full border border-highlight/30 bg-highlight/10 py-1 pl-3 pr-1 text-xs text-foreground sm:text-sm">
        <Tag className="h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
        <a href={PRO_CHECKOUT_URL} target="_blank" rel="noopener noreferrer" className="ml-1.5 min-w-0 text-left hover:underline underline-offset-4">
          {OFFER.badge}: {OFFER.percentOff}% off with code <strong className="font-semibold">{OFFER.code}</strong>
          <span className="promo-xmas hidden sm:inline"> · includes the new Christmas theme</span>
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label={`Hide the ${OFFER.badge} announcement`}
          className="ml-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Pro price with the offer applied: "$4.99", or a struck "$4.99" + "$4.49". */
export function OfferPrice({ className = "" }: { className?: string }) {
  if (!OFFER) return <span className={className}>{OFFERS.regularPrice}</span>
  return (
    <>
      <span className={`promo-no-offer ${className}`}>{OFFERS.regularPrice}</span>
      <span className="promo-offer inline-flex items-baseline gap-x-1.5 sm:gap-x-2">
        <span className="text-lg font-medium text-muted-foreground line-through decoration-1 sm:text-2xl">{OFFERS.regularPrice}</span>
        <span className={className}>{OFFER.price}</span>
      </span>
    </>
  )
}

/** Small note under the price while an offer runs. */
export function OfferNote({ className = "", showDetail = true }: { className?: string; showDetail?: boolean }) {
  if (!OFFER) return null
  return (
    <p className={`promo-offer ${className}`}>
      <span className="rounded-full bg-highlight/10 px-2 py-0.5 text-xs font-medium text-highlight">{OFFER.badge}</span>
      {showDetail ? <>{" "}{OFFER.detail}</> : null}
    </p>
  )
}

/** The Pro price as text: the offer price while an offer runs, else the regular price. */
export function ProPrice() {
  if (!OFFER) return <>{OFFERS.regularPrice}</>
  return (
    <>
      <span className="promo-no-offer">{OFFERS.regularPrice}</span>
      <span className="promo-offer">{OFFER.price}</span>
    </>
  )
}
