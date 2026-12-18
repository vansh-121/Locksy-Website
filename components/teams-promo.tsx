import Link from "next/link"
import { ArrowRight, Building2, Calculator, Check } from "lucide-react"
import { TEAM_PLANS, type TeamPlanSpec } from "@/lib/pro"

/** A plan tile/row: Team and Business open their Polar checkout, Enterprise the inquiry form. */
function PlanLink({ plan, className, children }: { plan: TeamPlanSpec; className: string; children: React.ReactNode }) {
  const label = `${plan.ctaLabel}: ${plan.price}, ${plan.deviceLabel}`
  return plan.isExternalCheckout ? (
    <a href={plan.ctaHref} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>
      {children}
    </a>
  ) : (
    <Link href={plan.ctaHref} aria-label={label} className={className}>
      {children}
    </Link>
  )
}

const OFFICE_POINTS = [
  "One license key activates every seat",
  "Release or move seats from the built-in Device Manager",
  "Passwords stay local, so unlocking one PC never unlocks another",
  "Same Chrome, Edge & Firefox extension, no private build",
]

/**
 * "Locksy for teams" promotion for Team, Business and Enterprise. Prices and
 * seat counts come from TEAM_PLANS in lib/pro.ts.
 *
 * - `section`: full-width band for the homepage, guide and blog index.
 * - `compact`: small card for sidebars (blog post TOC column).
 */
export default function TeamsPromo({
  variant = "section",
  className,
  lead,
}: {
  variant?: "section" | "compact" | "inline" | "strip"
  className?: string
  /** strip only: overrides the lead sentence. */
  lead?: string
}) {
  if (variant === "strip") {
    return (
      <div className={className ?? "mx-auto max-w-5xl px-4 md:px-6"}>
        <div className="surface flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-7">
          <div className="flex items-start gap-3.5 sm:items-center">
            <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-muted">
              <Building2 className="h-5 w-5 text-highlight" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{lead ?? "Locksy for teams: clinics, schools, agencies & offices"}</p>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                {TEAM_PLANS.map((p) => `${p.deviceLabel.replace("Up to ", "")} (${p.price})`).join(" · ")}, one license key.
              </p>
            </div>
          </div>
          <Link href="/enterprise#plans" className="btn-secondary h-10 w-full flex-shrink-0 whitespace-nowrap px-4 text-sm sm:w-auto">
            <span>See team plans</span>
            <ArrowRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  if (variant === "inline") {
    // In-article callout: sits between blog sections, sized to the 720px text column.
    return (
      <aside
        aria-label="Locksy for teams"
        className={`surface not-prose relative overflow-hidden p-6 md:p-7 ${className ?? "my-12"}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl"
          style={{ background: "var(--glow)" }}
        />
        <div className="relative">
          <p className="flex items-center gap-2 text-xs font-medium text-highlight">
            <Building2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            Locksy for offices
          </p>
          <p className="mt-3 text-lg font-semibold leading-snug text-foreground md:text-xl text-balance">
            Setting this up for a clinic, school, agency or office? Cover every computer with one license key.
          </p>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {TEAM_PLANS.map((plan) => (
              <PlanLink
                key={plan.key}
                plan={plan}
                className={`group block rounded-xl border bg-background/60 px-4 py-3 transition-colors hover:border-foreground/30 hover:bg-background ${
                  plan.highlighted ? "border-highlight/40" : "border-border"
                }`}
              >
                <p className="flex items-center justify-between text-xs text-muted-foreground">
                  {plan.name.replace("Locksy ", "")}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </p>
                <p className="mt-0.5 text-base font-semibold text-foreground">{plan.price}</p>
                <p className="text-[11px] text-muted-foreground">{plan.deviceLabel}</p>
              </PlanLink>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Link href="/enterprise#plans" className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline">
              See Team &amp; Enterprise plans
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link href="/enterprise#estimator" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Estimate your seats
            </Link>
          </div>
        </div>
      </aside>
    )
  }

  if (variant === "compact") {
    return (
      <div className={`surface p-5 ${className ?? ""}`}>
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Building2 className="h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
          Locksy for offices
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Clinics, schools, agencies and offices: one license key for every computer. No subscription.
        </p>
        <ul className="mt-4 space-y-2">
          {TEAM_PLANS.map((plan) => (
            <li key={plan.key}>
              <PlanLink
                plan={plan}
                className="-mx-2 flex items-baseline justify-between gap-3 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-muted"
              >
                <span className="min-w-0">
                  <span className="block font-medium text-foreground">{plan.name.replace("Locksy ", "")}</span>
                  <span className="block text-[11px] text-muted-foreground">{plan.deviceLabel}</span>
                </span>
                <span className="flex-shrink-0 font-medium text-foreground">{plan.price}</span>
              </PlanLink>
            </li>
          ))}
        </ul>
        <Link
          href="/enterprise#plans"
          className="mt-4 inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-foreground underline-offset-4 hover:underline"
        >
          See team plans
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
                Locksy for teams
              </span>
              <h2 className="mt-5 text-3xl font-semibold leading-[1.1] text-foreground md:text-4xl text-balance">
                Protect every shared computer with one license key
              </h2>
              <p className="mt-4 max-w-xl text-muted-foreground">
                Reception desks, classrooms and labs, client teams and open-plan floors are where tabs get seen.
                Cover 15, 50 or 50+ browsers with a one-time key instead of a per-user subscription.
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
