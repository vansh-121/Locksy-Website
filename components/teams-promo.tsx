import Link from "next/link"
import { ArrowRight, Building2, Calculator, Check } from "lucide-react"
import { TEAM_PLANS } from "@/lib/pro"

const OFFICE_POINTS = [
  "One license key activates every seat",
  "Release or move seats from the built-in Device Manager",
  "Passwords stay local, so unlocking one PC never unlocks another",
  "Same Chrome, Edge & Firefox extension, no private build",
]

/**
 * "Locksy for offices" promotion for Team, Business and Enterprise. Prices and
 * seat counts come from TEAM_PLANS in lib/pro.ts.
 *
 * - `section`: full-width band for the homepage, guide and blog index.
 * - `compact`: small card for sidebars (blog post TOC column).
 */
export default function TeamsPromo({
  variant = "section",
  className,
}: {
  variant?: "section" | "compact"
  className?: string
}) {
  if (variant === "compact") {
    return (
      <div className={`surface p-5 ${className ?? ""}`}>
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Building2 className="h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
          Locksy for offices
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Lock tabs on every workstation with one license key. No subscription.
        </p>
        <ul className="mt-4 space-y-2">
          {TEAM_PLANS.map((plan) => (
            <li key={plan.key} className="flex items-baseline justify-between gap-3 text-xs">
              <span className="min-w-0">
                <span className="block font-medium text-foreground">{plan.name.replace("Locksy ", "")}</span>
                <span className="block text-[11px] text-muted-foreground">{plan.deviceLabel}</span>
              </span>
              <span className="flex-shrink-0 font-medium text-foreground">{plan.price}</span>
            </li>
          ))}
        </ul>
        <Link
          href="/enterprise#plans"
          className="mt-4 inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-foreground underline-offset-4 hover:underline"
        >
          See office plans
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <section className={className ?? "relative py-14 md:py-20"}>
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="surface relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full blur-3xl"
            style={{ background: "var(--glow)" }}
          />

          <div className="relative grid gap-10 p-7 md:p-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div>
              <span className="eyebrow">
                <Building2 className="h-3.5 w-3.5 text-highlight" aria-hidden="true" />
                Locksy for offices, clinics &amp; schools
              </span>
              <h2 className="mt-5 text-3xl font-semibold leading-[1.1] text-foreground md:text-4xl text-balance">
                Protect every workstation with one license key
              </h2>
              <p className="mt-4 max-w-xl text-muted-foreground">
                Shared desks, front counters and open-plan offices are where tabs get seen. Cover 15, 50 or 50+
                browsers with a one-time key instead of a per-user subscription.
              </p>

              <ul className="mt-7 space-y-3">
                {OFFICE_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-foreground">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/enterprise#plans" className="btn-primary whitespace-nowrap">
                  <span>See Team &amp; Enterprise plans</span>
                  <ArrowRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                </Link>
                <Link href="/enterprise#estimator" className="btn-secondary whitespace-nowrap">
                  <Calculator className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  <span>Estimate your seats</span>
                </Link>
              </div>
            </div>

            <div className="grid content-center gap-3">
              {TEAM_PLANS.map((plan) => (
                <Link
                  key={plan.key}
                  href="/enterprise#plans"
                  className={`group flex items-center justify-between gap-4 rounded-2xl border bg-background/60 p-5 transition-colors hover:border-foreground/20 ${
                    plan.highlighted ? "border-highlight/40" : "border-border"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {plan.name}
                      {plan.highlighted && (
                        <span className="rounded-full border border-highlight/30 bg-highlight/10 px-2 py-0.5 text-[10px] font-medium text-highlight">
                          {plan.badge}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {plan.deviceLabel} · {plan.targetAudience}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-3 text-right">
                    <div>
                      <p className="font-display text-2xl font-semibold tracking-tight text-foreground">{plan.price}</p>
                      <p className="text-[11px] text-muted-foreground">{plan.billingLabel}</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
