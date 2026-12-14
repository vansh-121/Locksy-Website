"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Building2, CheckCircle2, FileText, Laptop, Sparkles, Users } from "lucide-react"
import {
  BUSINESS_CHECKOUT_URL,
  BUSINESS_DEVICE_LIMIT,
  BUSINESS_PRICE,
  BUSINESS_PRICE_AMOUNT,
  POLAR_BUSINESS_CHECKOUT_URL,
  POLAR_TEAM_CHECKOUT_URL,
  PRO_CHECKOUT_URL,
  PRO_DEVICE_LIMIT,
  PRO_PRICE,
  PRO_PRICE_AMOUNT,
  TEAM_CHECKOUT_URL,
  TEAM_DEVICE_LIMIT,
  TEAM_PRICE,
  TEAM_PRICE_AMOUNT,
  type PlanKey,
} from "@/lib/pro"

const PRESETS = [
  { label: "5 devices", seats: 5 },
  { label: "15 devices", seats: 15 },
  { label: "30 devices", seats: 30 },
  { label: "50 devices", seats: 50 },
  { label: "100+ devices", seats: 100 },
]

interface SeatEstimatorProps {
  /** Called when the user clicks to prefill an inline inquiry form on the same page. */
  onPrefillInquiry?: (plan: PlanKey, seats: number) => void
  /** Compact mode hides the outer heading when embedded inside a section that already has one. */
  compact?: boolean
}

function getRecommendation(seats: number) {
  const proPacksNeeded = Math.ceil(seats / PRO_DEVICE_LIMIT)
  const stackedProCost = proPacksNeeded * PRO_PRICE_AMOUNT

  if (seats <= PRO_DEVICE_LIMIT) {
    return {
      plan: "pro" as PlanKey,
      name: "Locksy Pro",
      badge: "Individual · Up to 5 devices",
      pathway: "Self-serve instant key",
      priceDisplay: PRO_PRICE,
      billingNote: "one-time lifetime license",
      perDevice: `$${(PRO_PRICE_AMOUNT / Math.max(seats, 1)).toFixed(2)}`,
      seatCapLabel: `${PRO_DEVICE_LIMIT} device activations`,
      savingsAmount: 0,
      savingsPercent: 0,
      proPacksNeeded,
      stackedProCost,
      ctaLabel: "Get Locksy Pro",
      ctaHref: PRO_CHECKOUT_URL,
      external: true,
      summary: "One lifetime key covers your laptop, desktop, and work browser with zero recurring fees.",
    }
  }

  if (seats <= TEAM_DEVICE_LIMIT) {
    const savingsAmount = Math.max(0, stackedProCost - TEAM_PRICE_AMOUNT)
    const savingsPercent = stackedProCost > 0 ? Math.round((savingsAmount / stackedProCost) * 100) : 0
    return {
      plan: "team" as PlanKey,
      name: "Locksy Team",
      badge: "Small office · Up to 15 devices",
      pathway: POLAR_TEAM_CHECKOUT_URL ? "Self-serve instant key" : "Fast direct license link",
      priceDisplay: TEAM_PRICE,
      billingNote: "one-time · 1 key for all seats",
      perDevice: `$${(TEAM_PRICE_AMOUNT / seats).toFixed(2)}`,
      seatCapLabel: `${TEAM_DEVICE_LIMIT} device activations`,
      savingsAmount,
      savingsPercent,
      proPacksNeeded,
      stackedProCost,
      ctaLabel: POLAR_TEAM_CHECKOUT_URL ? "Get Locksy Team" : "Request Team License",
      ctaHref: TEAM_CHECKOUT_URL,
      external: Boolean(POLAR_TEAM_CHECKOUT_URL),
      summary: "Single key covers up to 15 office PCs. Manage or release seats anytime inside the extension.",
    }
  }

  if (seats <= BUSINESS_DEVICE_LIMIT) {
    const savingsAmount = Math.max(0, stackedProCost - BUSINESS_PRICE_AMOUNT)
    const savingsPercent = stackedProCost > 0 ? Math.round((savingsAmount / stackedProCost) * 100) : 0
    return {
      plan: "business" as PlanKey,
      name: "Locksy Business",
      badge: "Mid-size office · Up to 50 devices",
      pathway: POLAR_BUSINESS_CHECKOUT_URL ? "Self-serve or invoice" : "Direct license or invoice",
      priceDisplay: BUSINESS_PRICE,
      billingNote: "one-time · 1 key for all seats",
      perDevice: `$${(BUSINESS_PRICE_AMOUNT / seats).toFixed(2)}`,
      seatCapLabel: `${BUSINESS_DEVICE_LIMIT} device activations`,
      savingsAmount,
      savingsPercent,
      proPacksNeeded,
      stackedProCost,
      ctaLabel: POLAR_BUSINESS_CHECKOUT_URL ? "Get Locksy Business" : "Request Business License",
      ctaHref: BUSINESS_CHECKOUT_URL,
      external: Boolean(POLAR_BUSINESS_CHECKOUT_URL),
      summary: "Best per-device value for growing teams, clinics, and agencies with priority onboarding support.",
    }
  }

  return {
    plan: "enterprise" as PlanKey,
    name: "Locksy Enterprise",
    badge: "50+ seats · Custom volume",
    pathway: "Sales-assisted · Invoice / PO",
    priceDisplay: "Custom",
    billingNote: "annual invoice or purchase order",
    perDevice: "Volume rate",
    seatCapLabel: `${seats}+ custom activations`,
    savingsAmount: 0,
    savingsPercent: 0,
    proPacksNeeded,
    stackedProCost,
    ctaLabel: "Request Enterprise Quote",
    ctaHref: `/enterprise?plan=enterprise&seats=${seats}#inquiry`,
    external: false,
    summary: "Tailored activation limits, vendor security docs, and early access to Managed Policy (Intune / Workspace / GPO).",
  }
}

export default function SeatEstimator({ onPrefillInquiry, compact = false }: SeatEstimatorProps) {
  const [seats, setSeats] = useState(15)
  const rec = getRecommendation(seats)

  const handleInquiryClick = () => {
    if (onPrefillInquiry) {
      onPrefillInquiry(rec.plan, seats)
    }
  }

  return (
    <div className="surface overflow-hidden p-6 sm:p-8 md:p-10">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 items-start">
        {/* Left: Interactive selector */}
        <div>
          {!compact && (
            <div className="mb-6">
              <span className="eyebrow">
                <Users className="h-3.5 w-3.5 text-highlight" aria-hidden="true" />
                Seat &amp; Pricing Estimator
              </span>
              <h2 className="mt-4 text-2xl font-semibold leading-tight text-foreground sm:text-3xl text-balance">
                How many browsers or devices does your team protect?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Slide to your office size to see the right tier, exact cost per device, and savings compared to stacking individual Pro keys.
              </p>
            </div>
          )}

          {/* Live seat readout */}
          <div className="rounded-2xl border border-border bg-background p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="seat-estimator-range" className="text-sm font-medium text-foreground">
                Team size (browsers / PCs)
              </label>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-semibold tabular-nums text-foreground sm:text-4xl">
                  {seats >= 100 ? "100+" : seats}
                </span>
                <span className="text-sm text-muted-foreground">{seats === 1 ? "device" : "devices"}</span>
              </div>
            </div>

            <div className="mt-5">
              <input
                id="seat-estimator-range"
                type="range"
                min={1}
                max={100}
                step={1}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                aria-label="Number of devices to license"
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-[var(--highlight)]"
              />
              <div className="mt-2 flex justify-between font-mono text-[11px] text-muted-foreground">
                <span>1</span>
                <span>15 (Team)</span>
                <span>50 (Business)</span>
                <span>100+</span>
              </div>
            </div>

            {/* Quick presets */}
            <div className="mt-5 flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const active = seats === preset.seats
                return (
                  <button
                    key={preset.seats}
                    type="button"
                    onClick={() => setSeats(preset.seats)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-highlight/40 bg-highlight/10 text-highlight"
                        : "border-border bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Transparent operational note */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <Laptop className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
              <span>
                <strong className="font-medium text-foreground">1 license key</strong> activates all seats on your plan. Release old machines anytime in Device Manager.
              </span>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
              <span>
                <strong className="font-medium text-foreground">Zero extra permissions.</strong> Same verified Chrome, Edge &amp; Firefox extension—no separate enterprise build.
              </span>
            </div>
          </div>
        </div>

        {/* Right: Recommendation summary card */}
        <div className="relative overflow-hidden rounded-2xl border border-highlight/30 bg-background p-6 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-20 h-48"
            style={{ background: "radial-gradient(65% 65% at 50% 0%, var(--glow), transparent 70%)" }}
          />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-highlight/30 bg-highlight/10 px-2.5 py-0.5 text-[11px] font-medium text-highlight">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Recommended
              </span>
              <span className="text-xs text-muted-foreground">{rec.pathway}</span>
            </div>

            <h3 className="mt-4 text-2xl font-semibold text-foreground">{rec.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{rec.badge}</p>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {rec.priceDisplay}
              </span>
              <span className="text-sm text-muted-foreground">{rec.billingNote}</span>
            </div>

            {/* Key metrics row */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-border bg-card px-3.5 py-2.5">
                <p className="text-[11px] text-muted-foreground">Effective cost</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                  {rec.perDevice}
                  {rec.plan !== "enterprise" && <span className="font-sans text-xs font-normal text-muted-foreground"> / device</span>}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card px-3.5 py-2.5">
                <p className="text-[11px] text-muted-foreground">Included capacity</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{rec.seatCapLabel}</p>
              </div>
            </div>

            {rec.savingsAmount > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>
                  Saves ${rec.savingsAmount.toFixed(2)} ({rec.savingsPercent}%) vs. buying {rec.proPacksNeeded}× Pro licenses (${rec.stackedProCost.toFixed(2)})
                </span>
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{rec.summary}</p>

            <div className="mt-6 flex flex-col gap-2.5">
              {rec.external ? (
                <a
                  href={rec.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full"
                >
                  {rec.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : onPrefillInquiry ? (
                <button
                  type="button"
                  onClick={handleInquiryClick}
                  className="btn-primary w-full"
                >
                  {rec.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <Link
                  href={`/enterprise?plan=${rec.plan}&seats=${seats}#inquiry`}
                  className="btn-primary w-full"
                >
                  {rec.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}

              {rec.plan !== "pro" && rec.plan !== "enterprise" && (
                onPrefillInquiry ? (
                  <button
                    type="button"
                    onClick={handleInquiryClick}
                    className="btn-secondary w-full h-10 text-xs sm:text-sm"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Need an invoice, PO, or custom quote?
                  </button>
                ) : (
                  <Link
                    href={`/enterprise?plan=${rec.plan}&seats=${seats}#inquiry`}
                    className="btn-secondary w-full h-10 text-xs sm:text-sm"
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Explore Team &amp; Enterprise details
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
