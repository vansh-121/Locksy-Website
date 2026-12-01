"use client"

import { useEffect, useRef } from "react"

/**
 * One manual Google AdSense unit. The AdSense script itself is loaded once for
 * the whole site by components/adsense-loader.tsx (personalised only after
 * "Accept all").
 *
 * Slot IDs are set in DEFAULT_SLOTS below; these environment variables override them:
 *   NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE  In-article unit (inside blog posts)
 *   NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX   Multiplex unit (end of blog posts)
 *   NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY     Responsive display unit (tools, blog list)
 *   NEXT_PUBLIC_ADSENSE_SLOT_RAIL        Vertical display unit (blog side rail);
 *                                        falls back to the display unit
 *
 * Without a slot ID nothing renders in production; in development a dashed
 * placeholder shows where the ad will go.
 *
 * Policy: never place a unit right next to an install or download button.
 */

const CLIENT = "ca-pub-8214980075451384"

export type AdKind = "in-article" | "multiplex" | "display" | "rail"

// Locksy's AdSense units. Slot IDs are public (they appear in the page HTML),
// so they live here; an environment variable overrides one if it's set.
const DEFAULT_SLOTS = {
  inArticle: "6181964538", // "In Article" unit
  multiplex: "6741201884", // "Multiplex" unit
  display: "9314947227", // "locksy_display" responsive unit
}

const SLOTS: Record<AdKind, string | undefined> = {
  "in-article": process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE || DEFAULT_SLOTS.inArticle,
  multiplex: process.env.NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX || DEFAULT_SLOTS.multiplex,
  display: process.env.NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY || DEFAULT_SLOTS.display,
  // The responsive display unit, asked for a vertical shape in the side rail.
  rail: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RAIL || process.env.NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY || DEFAULT_SLOTS.display,
}

/** Space reserved before the ad loads, so the page doesn't jump (CLS). */
const MIN_HEIGHT: Record<AdKind, string> = {
  "in-article": "min-h-[280px]",
  multiplex: "min-h-[320px]",
  display: "min-h-[250px]",
  rail: "min-h-[600px]",
}

const ATTRS: Record<AdKind, Record<string, string>> = {
  "in-article": { "data-ad-layout": "in-article", "data-ad-format": "fluid" },
  multiplex: { "data-ad-format": "autorelaxed" },
  display: { "data-ad-format": "auto", "data-full-width-responsive": "true" },
  rail: { "data-ad-format": "vertical", "data-full-width-responsive": "false" },
}

type AdsWindow = Window & { adsbygoogle?: unknown[] }

export default function AdSlot({ kind, className = "" }: { kind: AdKind; className?: string }) {
  const slot = SLOTS[kind]
  const ref = useRef<HTMLModElement>(null)

  useEffect(() => {
    const el = ref.current
    // Each <ins> may be filled only once; a remount (route change) gets a new one.
    if (!slot || !el || el.getAttribute("data-adsbygoogle-status")) return
    try {
      const w = window as AdsWindow
      ;(w.adsbygoogle = w.adsbygoogle || []).push({})
    } catch {
      /* ad blockers make push() throw; the reserved space just collapses */
    }
  }, [slot])

  if (!slot) {
    if (process.env.NODE_ENV !== "development") return null
    return (
      <div
        className={`ad-slot flex items-center justify-center break-all p-3 text-center rounded-2xl border border-dashed border-border text-xs text-muted-foreground ${MIN_HEIGHT[kind]} ${className}`}
      >
        Ad: {kind} (set NEXT_PUBLIC_ADSENSE_SLOT_{kind.replace("-", "_").toUpperCase()})
      </div>
    )
  }

  return (
    <aside aria-label="Advertisement" className={`ad-slot not-prose ${className}`}>
      <p className="mb-2 text-center text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">Advertisement</p>
      <div className={MIN_HEIGHT[kind]}>
        <ins
          ref={ref}
          className="adsbygoogle"
          style={{ display: "block", textAlign: kind === "in-article" ? "center" : undefined }}
          data-ad-client={CLIENT}
          data-ad-slot={slot}
          {...ATTRS[kind]}
        />
      </div>
    </aside>
  )
}
