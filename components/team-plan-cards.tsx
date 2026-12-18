"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, ChevronDown, Minus, X } from "lucide-react"
import { TEAM_COMPARISON, TEAM_PLANS, type TeamComparisonCell, type TeamPlanSpec } from "@/lib/pro"

const INITIAL_VISIBLE_ROWS = 7

function Cell({ cell }: { cell: TeamComparisonCell }) {
  return (
    <li
      className={`relative flex items-start gap-2.5 py-[7px] text-sm ${
        cell.type === "none" ? "text-muted-foreground/80" : "text-foreground"
      }`}
    >
      {cell.type === "full" ? (
        <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
      ) : cell.type === "limit" ? (
        <Minus className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : (
        <X className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground/70" aria-hidden="true" />
      )}
      <span>
        {cell.text}
        {cell.type === "none" && <span className="sr-only"> (not included)</span>}
      </span>
    </li>
  )
}

/**
 * Team / Business / Enterprise cards with a head-to-head feature list: every
 * card renders the same TEAM_COMPARISON rows, and on lg+ the cards share grid
 * rows through subgrid so each row lines up across all three plans.
 *
 * `onContactSales` replaces the Enterprise link with a button (used on
 * /enterprise to prefill the inline inquiry form).
 */
export default function TeamPlanCards({
  onContactSales,
  className = "",
}: {
  onContactSales?: (plan: TeamPlanSpec) => void
  className?: string
}) {
  const [showAll, setShowAll] = useState(false)
  const rows = showAll ? TEAM_COMPARISON : TEAM_COMPARISON.slice(0, INITIAL_VISIBLE_ROWS)
  const hiddenCount = TEAM_COMPARISON.length - INITIAL_VISIBLE_ROWS
  // Header row + one row per feature + the toggle row.
  const gridRows = { "--rows": rows.length + 2 } as React.CSSProperties

  return (
    <div
      style={gridRows}
      className={`grid items-stretch gap-4 lg:grid-cols-3 lg:gap-y-0 lg:[grid-template-rows:repeat(var(--rows),auto)] ${className}`}
    >
      {TEAM_PLANS.map((plan) => {
        const key = plan.key as "team" | "business" | "enterprise"
        const ctaClass = `${plan.highlighted ? "btn-primary" : "btn-secondary"} relative mt-7 w-full`
        return (
          <div
            key={plan.key}
            className={`surface relative flex flex-col overflow-hidden p-7 md:p-8 lg:grid lg:grid-rows-subgrid lg:[grid-row:span_var(--rows)] ${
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

            <div className="relative flex flex-col">
              <div className="flex items-center justify-between gap-2">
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

              <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  {plan.price}
                </span>
                <span className="whitespace-nowrap text-sm text-muted-foreground">{plan.billingLabel}</span>
              </p>

              <p className="mt-2 text-xs font-medium text-highlight">
                {plan.deviceLabel} · {plan.targetAudience}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>

              {plan.isExternalCheckout ? (
                <a href={plan.ctaHref} target="_blank" rel="noopener noreferrer" className={ctaClass}>
                  {plan.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : onContactSales ? (
                <button type="button" onClick={() => onContactSales(plan)} className={ctaClass}>
                  {plan.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <Link href={plan.ctaHref} className={ctaClass}>
                  {plan.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}

              {/* Pushed to the bottom of the shared header row so dividers line up. */}
              <div className="mt-auto pb-5 pt-7">
                <div className="h-px bg-border" />
              </div>
            </div>

            <ul className="lg:contents">
              {rows.map((row) => (
                <Cell key={row[key].text + row.enterprise.text} cell={row[key]} />
              ))}
            </ul>

            <div className="relative mt-3 border-t border-border pt-4 lg:mt-2">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {showAll ? "Show fewer features" : `Compare all features (+${hiddenCount} more)`}
                <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
