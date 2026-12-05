/**
 * Decides, before the first paint, which offer and seasonal promotions apply,
 * so prices and hero pills never switch after the page appears.
 *
 * The site is pre-rendered, so every variant is in the HTML (regular price and
 * offer price, offer pill, Christmas pill and section). This inline <head>
 * script sets attributes on <html>, and CSS in globals.css shows the right
 * variant:
 *   data-offer="<id>"     an offer from public/offers.json is running
 *   data-offer-hidden     the visitor closed that offer's pill
 *   data-xmas             the Christmas promotion is in season (or ?preview=christmas)
 *   data-xmas-hidden      the visitor closed the Christmas pill this season
 * Keep the logic in step with lib/offers.ts and lib/seasonal.ts.
 */
import { OFFERS, validOffer } from "@/lib/offers"
import { CHRISTMAS_PREVIEW_PARAM, CHRISTMAS_THEME_RELEASED } from "@/lib/seasonal"

export const OFFER_DISMISS_KEY = "locksy-offer-dismissed"
export const XMAS_DISMISS_KEY = "locksy-christmas-banner-dismissed"

export function prePaintPromoScript(): string {
  const o = validOffer(OFFERS.offer) ? OFFERS.offer : null
  const offer = o ? { id: o.id, start: Date.parse(o.startsAt), end: Date.parse(o.endsAt) } : null
  return `(function(){try{
var d=document.documentElement,n=new Date(),t=n.getTime(),o=${JSON.stringify(offer)},ss=null;
try{ss=window.sessionStorage}catch(e){}
if(o&&t>=o.start&&t<=o.end){d.setAttribute("data-offer",o.id);if(ss&&ss.getItem(${JSON.stringify(OFFER_DISMISS_KEY)})===o.id)d.setAttribute("data-offer-hidden","")}
var m=n.getMonth(),day=n.getDate(),season=(m===11&&day>=1)||(m===0&&day<=6),preview=false;
try{preview=new URLSearchParams(location.search).get("preview")===${JSON.stringify(CHRISTMAS_PREVIEW_PARAM)}}catch(e){}
if(preview||(${CHRISTMAS_THEME_RELEASED ? "true" : "false"}&&season)){d.setAttribute("data-xmas","");
var label=String(m===0?n.getFullYear()-1:n.getFullYear());if(ss&&ss.getItem(${JSON.stringify(XMAS_DISMISS_KEY)})===label)d.setAttribute("data-xmas-hidden","")}
}catch(e){}})()`
}
