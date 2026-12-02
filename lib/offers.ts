/**
 * Locksy Pro offers, read from public/offers.json.
 *
 * public/offers.json is the single place to change the displayed price and
 * the current discount code. The website and the extension both read it:
 *  - the website imports it at build time (edit + deploy),
 *  - the extension fetches https://www.locksy.dev/offers.json (cached for
 *    6 hours), so changing an offer never needs an extension update.
 *
 * The discount itself must exist in Polar with the same code, and the Polar
 * checkout link must allow discount codes. Set "offer" to null for no offer.
 */
import offersJson from "@/public/offers.json"

export interface Offer {
  id: string
  code: string
  percentOff: number
  price: string
  badge: string
  headline: string
  detail: string
  startsAt: string
  endsAt: string
}

export interface OffersFile {
  version: number
  regularPrice: string
  offer: Offer | null
}

const CODE = /^[A-Z0-9_-]{2,24}$/
const PRICE = /^[$€£₹]?\d{1,4}([.,]\d{2})?$/

/** Same checks as the extension (src/js/remote-offers.js). */
export function validOffer(o: unknown): o is Offer {
  if (!o || typeof o !== "object") return false
  const x = o as Record<string, unknown>
  const text = (v: unknown, max: number) => typeof v === "string" && v.trim().length > 0 && v.length <= max
  return (
    typeof x.code === "string" && CODE.test(x.code) &&
    Number.isInteger(x.percentOff) && (x.percentOff as number) >= 1 && (x.percentOff as number) <= 90 &&
    typeof x.price === "string" && PRICE.test(x.price) &&
    text(x.id, 40) && text(x.badge, 30) && text(x.headline, 60) && text(x.detail, 140) &&
    !Number.isNaN(Date.parse(String(x.startsAt))) && !Number.isNaN(Date.parse(String(x.endsAt)))
  )
}

export const OFFERS = offersJson as OffersFile

/** The offer if it is valid and running at `now`, else null. */
export function activeOffer(now: Date = new Date()): Offer | null {
  const o = OFFERS.offer
  if (!validOffer(o)) return null
  const t = now.getTime()
  return t >= Date.parse(o.startsAt) && t <= Date.parse(o.endsAt) ? o : null
}

/** Checkout URL with the discount pre-filled (Polar's `discount_code` parameter). */
export function checkoutUrlWithOffer(base: string, offer: Offer | null): string {
  if (!offer) return base
  const sep = base.includes("?") ? "&" : "?"
  return `${base}${sep}discount_code=${encodeURIComponent(offer.code)}`
}
