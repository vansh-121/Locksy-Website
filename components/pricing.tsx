"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Check, Minus, ChevronDown, ArrowUpRight, ArrowRight, ShieldCheck, Users, Building2 } from "lucide-react"
import { PRO_CHECKOUT_URL, TEAM_PLANS } from "@/lib/pro"
import { OfferNote, OfferPrice } from "@/components/offer-banner"
import { CHRISTMAS_THEME_RELEASED, THEME_COUNT } from "@/lib/seasonal"
import { ALL_BROWSERS } from "@/lib/browsers"
import { useVisitorBrowser, BrowserIcon, BrowserName } from "@/components/install-buttons"
import SectionHeading from "@/components/section-heading"

interface PricingProps {
  hideHeader?: boolean
  className?: string
  defaultAudience?: "personal" | "teams"
}

const INITIAL_VISIBLE_COUNT = 7

const FREE_FEATURES: { title: string; included: boolean }[] = [
  { title: "Lock any tab with a password", included: true },
  { title: "Auto-lock up to 3 websites", included: true },
  { title: "5 biometric unlocks per day", included: true },
  { title: "1 device / browser", included: true },
  { title: "Auto re-lock after 10 minutes", included: true },
  { title: "Lock All Tabs (3 total uses)", included: true },
  { title: "Basic Privacy Blur Shield", included: true },
  { title: "Manual Screen Share Shield", included: true },
  { title: "Up to 3 stored intruder photos", included: true },
  { title: "Classic Light & Dark themes", included: true },
  { title: "Scheduled locking", included: false },
  { title: "Startup session lock", included: false },
  { title: "Stealth mode disguise", included: false },
  { title: "Weekly privacy reports", included: false },
  { title: "Custom lock screen messages", included: false },
]

const PRO_FEATURES = [
  "Unlimited website auto-locks",
  "Unlimited biometric unlocks",
  "Use on up to 5 devices",
  "Custom auto-lock timers up to 8 hours",
  "Unlimited Lock All + 1-click Unlock All",
  "Full Privacy Blur manager with whitelists",
  "Automatic Screen Share Shield",
  "Unlimited intruder photos",
  "Scheduled locking",
  "Startup session lock",
  "Stealth mode disguise",
  "Weekly privacy reports",
  "Custom lock screen messages",
  `All ${THEME_COUNT} themes`,
  ...(CHRISTMAS_THEME_RELEASED ? ["New: seasonal Christmas theme"] : []),
]

export default function Pricing({
  hideHeader = false,
  className = "",
  defaultAudience = "personal",
}: PricingProps = {}) {
  const [audience, setAudience] = useState<"personal" | "teams">(defaultAudience)
  const [showAll, setShowAll] = useState(false)
  const [showInstallMenu, setShowInstallMenu] = useState(false)
  const installRef = useRef<HTMLDivElement>(null)
  const visitor = useVisitorBrowser()
  const { browser } = visitor
  // The visitor's browser first in the store menu.
  const storeList = [browser, ...ALL_BROWSERS.filter((b) => b.id !== browser.id)]

  useEffect(() => {
    if (!showInstallMenu) return
    const onDown = (e: MouseEvent) => {
      if (installRef.current && !installRef.current.contains(e.target as Node)) setShowInstallMenu(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [showInstallMenu])

  const free = showAll ? FREE_FEATURES : FREE_FEATURES.slice(0, INITIAL_VISIBLE_COUNT)
  const pro = showAll ? PRO_FEATURES : PRO_FEATURES.slice(0, INITIAL_VISIBLE_COUNT)

  return (
    <section id="pricing" className={className || "relative scroll-mt-24 py-14 md:py-20"}>
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {!hideHeader && (
          <SectionHeading
            eyebrow="Pricing"
            title="Free forever. Built to scale from 1 browser to whole offices."
            description="Start free, upgrade to Pro for up to 5 personal devices, or equip 15 to 50+ office machines with one multi-seat license key."
            className="mb-10"
          />
        )}

        {/* Audience segmented control */}
        <div className="mb-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Pricing tier category"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={audience === "personal"}
              onClick={() => setAudience("personal")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 sm:text-sm ${
                audience === "personal"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Personal
              <span className={`hidden text-[11px] sm:inline ${audience === "personal" ? "opacity-75" : "text-muted-foreground"}`}>
                1–5 devices
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audience === "teams"}
              onClick={() => setAudience("teams")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 sm:text-sm ${
                audience === "teams"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Teams &amp; Enterprise
              <span className={`hidden text-[11px] sm:inline ${audience === "teams" ? "opacity-75" : "text-muted-foreground"}`}>
                15–50+ devices
              </span>
            </button>
          </div>
        </div>

        {audience === "personal" ? (
          <>
            <div className="mx-auto grid max-w-5xl items-stretch gap-4 md:grid-cols-2">
              {/* Free */}
              <div className="surface flex flex-col p-7 md:p-9">
                <p className="text-sm font-medium text-muted-foreground">Free</p>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-5xl font-semibold tracking-tight text-foreground">$0</span>
                  <span className="text-sm text-muted-foreground">forever</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">No credit card, no account.</p>

                <div className="relative mt-8" ref={installRef}>
                  <button
                    type="button"
                    onClick={() => setShowInstallMenu((v) => !v)}
                    aria-expanded={showInstallMenu}
                    className="btn-secondary w-full"
                  >
                    <BrowserIcon visitor={visitor} className="h-4 w-4" />
                    <span>Add to <BrowserName visitor={visitor} /></span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${showInstallMenu ? "rotate-180" : ""}`} />
                  </button>
                  {showInstallMenu && (
                    <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 shadow-2xl animate-in fade-in slide-in-from-top-1 duration-150">
                      {storeList.map((b, i) => (
                        <a
                          key={b.id}
                          href={b.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowInstallMenu(false)}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${i === 0 ? "bg-highlight/10 ring-1 ring-highlight/30" : "hover:bg-muted"}`}
                        >
                          <img src={b.icon} alt="" className="h-5 w-5 flex-shrink-0 object-contain" />
                          <span className="min-w-0 flex-1 truncate text-sm text-foreground">{b.name === "your browser" ? "This browser" : b.name}</span>
                          <span className="hidden text-xs text-muted-foreground sm:inline">{b.store}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="my-8 h-px bg-border" />
                <ul className="space-y-3.5">
                  {free.map((f) => (
                    <li key={f.title} className={`flex items-start gap-3 text-sm ${f.included ? "text-foreground" : "text-muted-foreground"}`}>
                      {f.included ? (
                        <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-foreground/70" aria-hidden="true" />
                      ) : (
                        <Minus className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {f.title}
                        {!f.included && <span className="sr-only"> (not included)</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pro */}
              <div className="surface relative flex flex-col overflow-hidden p-7 md:p-9 ring-1 ring-highlight/40">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-24 h-64"
                  style={{ background: "radial-gradient(60% 60% at 50% 0%, var(--glow), transparent 70%)" }}
                />
                <div className="relative flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">Locksy Pro</p>
                  <span className="rounded-full border border-highlight/30 bg-highlight/10 px-2.5 py-0.5 text-[11px] font-medium text-highlight">
                    Lifetime license
                  </span>
                </div>
                <p className="relative mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <OfferPrice className="font-display text-5xl font-semibold tracking-tight text-foreground" />
                  <span className="text-sm text-muted-foreground">one-time</span>
                </p>
                <p className="relative mt-2 text-sm text-muted-foreground">Pay once, use on up to 5 devices for life.</p>
                <OfferNote className="relative mt-3 text-sm text-muted-foreground" />

                <a
                  href={PRO_CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary relative mt-8 w-full"
                >
                  Get Locksy Pro
                </a>

                <div className="relative my-8 h-px bg-border" />
                <ul className="relative space-y-3.5">
                  {pro.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Subtle Teams & Enterprise callout bar */}
            <div className="mx-auto mt-5 max-w-5xl">
              <div className="surface flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-7">
                <div className="flex items-start gap-3.5 sm:items-center">
                  <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-muted">
                    <Building2 className="h-5 w-5 text-highlight" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Equipping an office, clinic, or team (6–50+ devices)?
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                      One license key covers 15 devices ($12.99), 50 devices ($29.99), or 50+ custom seats — same offline extension.
                    </p>
                  </div>
                </div>
                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setAudience("teams")}
                    className="btn-secondary h-10 flex-1 px-4 text-xs sm:flex-none sm:text-sm"
                  >
                    View Team plans
                  </button>
                  <Link
                    href="/enterprise"
                    className="inline-flex h-10 items-center gap-1 px-3 text-xs font-medium text-foreground hover:text-highlight transition-colors sm:text-sm"
                  >
                    Enterprise details
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {showAll ? "Show fewer features" : "Compare all features"}
                <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
              </button>
              <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Secure checkout via Polar.sh · See our{" "}
                <a href="/refund-policy" className="underline underline-offset-4 hover:text-foreground">
                  refund policy
                </a>
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="grid items-stretch gap-4 lg:grid-cols-3">
              {TEAM_PLANS.map((plan) => (
                <div
                  key={plan.key}
                  className={`surface relative flex flex-col overflow-hidden p-7 md:p-8 ${
                    plan.highlighted ? "ring-1 ring-highlight/40" : ""
                  }`}
                >
                  {plan.highlighted && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 -top-24 h-56"
                      style={{ background: "radial-gradient(60% 60% at 50% 0%, var(--glow), transparent 70%)" }}
                    />
                  )}
                  <div className="relative flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{plan.name}</p>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        plan.highlighted
                          ? "border-highlight/30 bg-highlight/10 text-highlight"
                          : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <p className="relative mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                      {plan.price}
                    </span>
                    <span className="whitespace-nowrap text-sm text-muted-foreground">{plan.billingLabel}</span>
                  </p>

                  <p className="relative mt-2 text-xs font-medium text-highlight">
                    {plan.deviceLabel} · {plan.targetAudience}
                  </p>
                  <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                    {plan.description}
                  </p>

                  {plan.isExternalCheckout ? (
                    <a
                      href={plan.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${plan.highlighted ? "btn-primary" : "btn-secondary"} relative mt-7 w-full`}
                    >
                      {plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={plan.ctaHref}
                      className={`${plan.highlighted ? "btn-primary" : "btn-secondary"} relative mt-7 w-full`}
                    >
                      {plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  <div className="relative my-7 h-px bg-border" />
                  <ul className="relative flex-1 space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-foreground">
                        <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col items-center gap-3 text-center">
              <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
                <strong className="font-medium text-foreground">Transparent architecture:</strong> Today (v3.7.5), one license key activates all devices on your plan while passwords and rules stay 100% local per device. Encrypted team config export &amp; Managed Policy (Intune / Google Workspace / GPO) are rolling out next.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
                <Link
                  href="/enterprise"
                  className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:text-highlight transition-colors"
                >
                  Explore seat calculator, IT deployment &amp; roadmap
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <span className="text-border" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Polar.sh checkout &amp; invoice support
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
