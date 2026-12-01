"use client"

import { useEffect, useState } from "react"
import Script from "next/script"
import { CONSENT_EVENT, getConsent } from "@/lib/consent"

type AdsWindow = Window & { adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: 0 | 1 } }

/** Ads may be personalised only after "Accept all". */
function applyPersonalization() {
  const w = window as AdsWindow
  w.adsbygoogle = w.adsbygoogle || []
  w.adsbygoogle.requestNonPersonalizedAds = getConsent() === "accepted" ? 0 : 1
}

/**
 * Loads Google AdSense on every page, whatever the cookie choice.
 *
 * - "Accept all": personalised ads.
 * - "Essential only" or no answer yet: non-personalised ads
 *   (requestNonPersonalizedAds = 1), which Google serves without using the
 *   visitor's browsing profile.
 *
 * The flag is set before the script loads, so the first ad requests already
 * respect it. A choice made later applies from the next ad request on.
 */
export default function AdsenseLoader() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    applyPersonalization()
    setReady(true)
    window.addEventListener(CONSENT_EVENT, applyPersonalization)
    return () => window.removeEventListener(CONSENT_EVENT, applyPersonalization)
  }, [])

  if (!ready) return null
  return (
    <Script
      id="adsense"
      strategy="afterInteractive"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8214980075451384"
      crossOrigin="anonymous"
    />
  )
}
