"use client"

import { useEffect, useState } from "react"
import { Tag, X } from "lucide-react"
import { activeOffer, OFFERS, type Offer } from "@/lib/offers"
import { PRO_CHECKOUT_URL } from "@/lib/pro"
import { useChristmasSeason } from "@/components/christmas-season"

const DISMISS_KEY = "locksy-offer-dismissed"

/**
 * The running offer from public/offers.json, decided in the browser (the site
 * is pre-rendered, so the date must be checked client-side). Null on the
 * server and the first client render, so hydration always matches.
 */
export function useActiveOffer(): Offer | null {
  const [offer, setOffer] = useState<Offer | null>(null)
  useEffect(() => setOffer(activeOffer()), [])
  return offer
}

/** One-line offer pill above the hero. Dismissed per offer id. */
export function OfferBanner() {
  const offer = useActiveOffer()
  const christmas = useChristmasSeason()
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    if (!offer) return
    try {
      setDismissed(localStorage.getItem(DISMISS_KEY) === offer.id)
    } catch {
      setDismissed(false)
    }
  }, [offer])

  if (!offer || dismissed) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, offer.id)
    } catch {
      /* storage can be disabled */
    }
  }

  return (
    <div className="mb-3 flex justify-center">
      <div className="inline-flex items-center gap-1 rounded-full border border-highlight/30 bg-highlight/10 py-1 pl-3 pr-1 text-sm text-foreground">
        <Tag className="h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
        <a href={PRO_CHECKOUT_URL} target="_blank" rel="noopener noreferrer" className="ml-1.5 hover:underline underline-offset-4">
          {offer.badge}: {offer.percentOff}% off with code <strong className="font-semibold">{offer.code}</strong>
          {christmas ? " · includes the new Christmas theme" : ""}
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label={`Hide the ${offer.badge} announcement`}
          className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Pro price with the offer applied: "$4.99" or a struck "$4.99" + "$4.49". */
export function OfferPrice({ className = "" }: { className?: string }) {
  const offer = useActiveOffer()
  if (!offer) return <span className={className}>{OFFERS.regularPrice}</span>
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className="text-2xl font-medium text-muted-foreground line-through decoration-1">{OFFERS.regularPrice}</span>
      <span className={className}>{offer.price}</span>
    </span>
  )
}

/** Small note under the price while an offer runs. */
export function OfferNote({ className = "", showDetail = true }: { className?: string; showDetail?: boolean }) {
  const offer = useActiveOffer()
  if (!offer) return null
  return (
    <p className={className}>
      <span className="rounded-full bg-highlight/10 px-2 py-0.5 text-xs font-medium text-highlight">{offer.badge}</span>
      {showDetail ? <>{" "}{offer.detail}</> : null}
    </p>
  )
}

/**
 * The Pro price as plain text: the offer price while an offer runs, else the
 * regular price. Use inside sentences and button labels. The first render
 * shows the regular price (pre-rendered HTML), then switches after mount.
 */
export function ProPrice() {
  const offer = useActiveOffer()
  return <>{offer ? offer.price : OFFERS.regularPrice}</>
}
