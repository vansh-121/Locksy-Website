"use client"

import { Suspense, useCallback, useState, useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CircleAlert,
  FileCode2,
  FileText,
  KeyRound,
  Laptop,
  LoaderCircle,
  Lock,
  Mail,
  MessageCircle,
  Plus,
  Send,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Briefcase,
  GraduationCap,
  User,
  Users,
  Zap,
} from "lucide-react"
import { Callout, IconTile, PageHero, PageSection, RelatedLinks } from "@/components/page-shell"
import SectionHeading from "@/components/section-heading"
import SeatEstimator from "@/components/seat-estimator"
import { BUSINESS_CHECKOUT_URL, TEAM_CHECKOUT_URL, TEAM_PLANS, type PlanKey } from "@/lib/pro"
import { ENTERPRISE_FAQ } from "@/lib/enterprise-data"

const IT_PILLARS = [
  {
    icon: Zap,
    title: "Single Extension, Zero Fragmentation",
    body: "Deploy the exact same Chrome Web Store, Edge Add-ons, and Firefox Add-ons listing. Team and Enterprise seats unlock dynamically via license key—no private CRX hosting required.",
  },
  {
    icon: Lock,
    title: "Zero-Knowledge Local Storage",
    body: "Passwords are hashed locally with PBKDF2-SHA256 (600,000 iterations) and random salts. Plaintext passwords are never stored, synced, or transmitted to any Locksy server.",
  },
  {
    icon: Shield,
    title: "Independent Per-Device Locks",
    body: "Unlocking one employee's browser never unlocks another workstation's tabs. Every seat maintains isolated local unlock state while sharing your organization's license.",
  },
  {
    icon: SlidersHorizontal,
    title: "Zero Extra Permissions for MDM",
    body: "Upcoming Managed Policy support (chrome.storage.managed) uses the existing storage permission—no intrusive host permissions and smooth store & IT security review.",
  },
]

const USE_CASES = [
  {
    icon: Stethoscope,
    title: "Front-Desk & Healthcare Clinics",
    body: "Protect patient portals, EHR dashboards, and reception browsers from walk-by shoulder surfing using automatic Privacy Blur Shield, idle auto-lock, and Stealth Mode.",
    highlights: ["Idle auto-lock timers", "Privacy Blur Shield", "100% offline storage"],
  },
  {
    icon: Briefcase,
    title: "Finance, HR & Executive Teams",
    body: "Lock payroll systems, banking portals, WhatsApp Web, and admin consoles with PBKDF2-SHA256 and Touch ID / Windows Hello—without creating another cloud account.",
    highlights: ["Biometric unlock", "Unlimited domain auto-locks", "Webcam intruder captures"],
  },
  {
    icon: GraduationCap,
    title: "Agencies, Schools & Shared Labs",
    body: "Isolate client dashboards and staff portals across 15 to 50+ shared machines under one license key, with built-in Device Manager to reclaim seats as hardware rotates.",
    highlights: ["1 key for 15–50+ seats", "Built-in seat manager", "Chrome, Edge & Firefox"],
  },
]

const ROADMAP_PHASES = [
  {
    phase: "Phase 1",
    status: "Available Today (v3.7.5)",
    active: true,
    title: "Multi-Seat Licensing & Device Manager",
    description:
      "Deploy across 15, 50, or 50+ browsers right now using a single license key and zero extra IT setup.",
    items: [
      "1 license key activates 15 (Team), 50 (Business), or 50+ (Enterprise) devices",
      "Dynamic Device Manager inside the extension showing live seat usage & release",
      "Full Pro feature set unlocked on every seat (domains, schedules, stealth, blur)",
      "Local per-device passwords & rules—zero cloud storage or telemetry",
    ],
  },
  {
    phase: "Phase 2",
    status: "Early Access Roadmap",
    active: false,
    title: "Encrypted Team Config & Managed Policies",
    description:
      "Standardize passwords and mandatory locked domains across every office machine in minutes.",
    items: [
      "AES-GCM encrypted .locksy team config export/import for offices without MDM",
      "Managed Policy schema (chrome.storage.managed) for Google Workspace, Intune & GPO",
      "Admin Settings Lock (anti-tamper) requiring master password to edit rules",
      "Subtle 'Managed by organization' indicator inside the extension popup",
    ],
  },
  {
    phase: "Phase 3",
    status: "Planned Scale Stage",
    active: false,
    title: "Web Admin Portal & Compliance Alerts",
    description:
      "Centralized fleet visibility and real-time security notifications for larger organizations.",
    items: [
      "Web Admin Dashboard (locksy.dev/team) with custom device labels",
      "One-click remote seat revocation for lost laptops or offboarding",
      "Policy versioning synced during the existing 8-hour integrity check",
      "Optional Slack, Microsoft Teams & email webhooks for intruder alerts",
    ],
  },
]

const MANAGED_POLICY_SAMPLE = `{
  "licenseKey": "LOCKSY-TEAM-XXXX-XXXX",
  "passwordHash": "<salted-pbkdf2-sha256-hash>",
  "lockedDomains": [
    "mail.google.com",
    "payroll.company.com",
    "web.whatsapp.com"
  ],
  "autoLockMinutes": 10,
  "enforcePrivacyBlur": true,
  "settingsLocked": true
}`

const INQUIRY_NEEDS = [
  { value: "custom-seats", label: "Custom seat count (50+ devices)" },
  { value: "invoice", label: "Invoice / Purchase Order (PO)" },
  { value: "security-review", label: "Security review / vendor questionnaire" },
  { value: "mdm", label: "Managed Policy / MDM early access" },
  { value: "other", label: "Something else" },
] as const

type InquiryNeed = (typeof INQUIRY_NEEDS)[number]["value"]

const BILLING_OPTIONS = [
  "Invoice / Purchase Order (PO)",
  "Card payment (custom-priced checkout)",
  "Not sure yet",
] as const

function needLabel(need: InquiryNeed): string {
  return INQUIRY_NEEDS.find((n) => n.value === need)?.label ?? need
}

/**
 * Team & Business packs are bought directly via Polar. If a visitor still lands
 * here with one of those plans (e.g. "Need an invoice?" from the seat estimator,
 * or /checkout fallback), treat it as an invoice/PO request for that seat count.
 */
function needForPlan(plan: PlanKey): InquiryNeed {
  return plan === "team" || plan === "business" ? "invoice" : "custom-seats"
}

function normalizePlan(raw: string | null): PlanKey {
  const v = (raw ?? "").toLowerCase()
  if (v === "team" || v === "business" || v === "enterprise" || v === "pro") return v
  return "enterprise"
}

function QueryPrefill({
  onSync,
}: {
  onSync: (plan: PlanKey, seats: string) => void
}) {
  const searchParams = useSearchParams()

  useEffect(() => {
    const planParam = searchParams.get("plan")
    const seatsParam = searchParams.get("seats")
    if (!planParam && !seatsParam) return

    const resolvedPlan = normalizePlan(planParam)
    const parsedSeats = seatsParam
      ? Math.max(1, Number.parseInt(seatsParam, 10) || 50)
      : resolvedPlan === "team"
        ? 15
        : resolvedPlan === "business"
          ? 50
          : 100

    onSync(resolvedPlan, String(parsedSeats))
  }, [searchParams, onSync])

  return null
}

export default function EnterpriseClient() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    seats: "",
    need: "custom-seats" as InquiryNeed,
    billing: BILLING_OPTIONS[0] as string,
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleQuerySync = useCallback((plan: PlanKey, seats: string) => {
    setFormData((prev) => ({
      ...prev,
      seats,
      need: needForPlan(plan),
    }))
  }, [])

  const handlePrefillInquiry = (plan: PlanKey, seats: number) => {
    setFormData((prev) => ({
      ...prev,
      seats: seats >= 100 ? "100+" : String(seats),
      need: needForPlan(plan),
    }))
    const el = document.getElementById("inquiry")
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
          subject: `Locksy Enterprise Inquiry: ${needLabel(formData.need)} (${formData.seats} devices) — ${formData.company || formData.name}`,
          from_name: formData.name,
          email: formData.email,
          message: [
            "Enterprise Inquiry - Locksy Website",
            "",
            `Name: ${formData.name}`,
            `Work Email: ${formData.email}`,
            `Company / Organization: ${formData.company || "Not provided"}`,
            `Request Type: ${needLabel(formData.need)}`,
            `Estimated Devices: ${formData.seats}`,
            `Billing Preference: ${formData.billing}`,
            "",
            "Notes / Deployment Requirements:",
            formData.message || "(No additional notes)",
            "",
            "---",
            `Timestamp: ${new Date().toISOString()}`,
          ].join("\n"),
        }),
      })

      const data = await response.json()
      if (data.success) {
        setSubmitted(true)
      } else {
        setError("Could not send your request right now. Please email support@locksy.dev directly.")
      }
    } catch {
      setError("Network error while sending. Please try again or email support@locksy.dev directly.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const mailtoHref = `mailto:support@locksy.dev?subject=${encodeURIComponent(
    `Locksy Enterprise Inquiry (${formData.seats || "50+"} devices)`
  )}&body=${encodeURIComponent(
    `Hi Locksy team,\n\nWe're interested in Locksy Enterprise for approximately ${formData.seats || "50+"} devices.\nOrganization: ${formData.company || ""}\nRequest type: ${needLabel(formData.need)}\nPreferred billing: ${formData.billing}\n\nNotes:\n${formData.message || ""}`
  )}`

  const inputClass =
    "h-11 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  const labelClass = "flex items-center gap-2 text-sm font-medium text-foreground"

  return (
    <main className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <QueryPrefill onSync={handleQuerySync} />
      </Suspense>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Teams & Enterprise" }]}
        eyebrow="Multi-Seat Local-First Security"
        title={
          <>
            Browser Tab Protection for{" "}
            <span className="text-highlight">Teams &amp; Offices.</span>
          </>
        }
        description="Equip 15, 50, or 50+ office browsers under one license key—using the same verified Chrome, Edge, and Firefox extension. Zero accounts, zero cloud password storage, and zero subscription fatigue."
        meta={
          <>
            <span className="inline-flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-highlight" aria-hidden="true" />
              1 Key Covers 15–50+ Devices
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-highlight" aria-hidden="true" />
              PBKDF2-SHA256 · 100% Local
            </span>
            <span className="inline-flex items-center gap-2">
              <Laptop className="h-4 w-4 text-highlight" aria-hidden="true" />
              Single Extension Across All Stores
            </span>
          </>
        }
      >
        <a href="#estimator" className="btn-primary">
          Estimate Your Plan
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <a href="#inquiry" className="btn-secondary">
          Request Quote or Invoice
        </a>
      </PageHero>

      {/* ── Interactive Seat & Pricing Estimator ─────────────────────────── */}
      <PageSection id="estimator" className="!pt-0">
        <SeatEstimator onPrefillInquiry={handlePrefillInquiry} />
      </PageSection>

      {/* ── Team, Business & Enterprise Tier Cards ───────────────────────── */}
      <PageSection id="plans">
        <SectionHeading
          eyebrow="Volume Licensing"
          title="Simple Tiers Built for Real Office Sizes"
          description="Skip per-user monthly SaaS bills. Choose a fixed device pack for small and mid-size teams, or request a custom annual PO for 50+ workstations."
        />

        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-3">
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
                <button
                  type="button"
                  onClick={() =>
                    handlePrefillInquiry(
                      plan.key,
                      plan.deviceLimit ?? 100
                    )
                  }
                  className={`${plan.highlighted ? "btn-primary" : "btn-secondary"} relative mt-7 w-full`}
                >
                  {plan.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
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

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Only need protection for 1–5 personal devices?{" "}
          <Link href="/pricing" className="font-medium text-foreground underline underline-offset-4 hover:text-highlight">
            See Free &amp; Pro ($4.99 lifetime) →
          </Link>
        </div>
      </PageSection>

      {/* ── IT, Security & Deployment Architecture ───────────────────────── */}
      <PageSection id="architecture">
        <div className="surface p-6 sm:p-8 md:p-12">
          <div className="max-w-2xl">
            <span className="eyebrow">
              <ShieldCheck className="h-3.5 w-3.5 text-highlight" aria-hidden="true" />
              IT &amp; Security Architecture
            </span>
            <h2 className="mt-5 text-3xl font-semibold leading-[1.1] text-foreground md:text-4xl text-balance">
              Designed for Security Reviews, Not Cloud Bloat
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Locksy keeps your browser security footprint minimal: one open-source-audited extension, zero cloud password vaults, and cryptographic integrity checks via HMAC-SHA256.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {IT_PILLARS.map(({ icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-border bg-background p-5 sm:p-6">
                <IconTile icon={icon} />
                <h3 className="mt-4 text-[15px] font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>

          {/* Managed Policy Schema Preview */}
          <div className="mt-8 grid gap-6 rounded-2xl border border-border bg-background p-5 sm:p-6 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-highlight/30 bg-highlight/10 px-2.5 py-0.5 text-[11px] font-medium text-highlight">
                <FileCode2 className="h-3 w-3" aria-hidden="true" />
                Phase 2 IT Preview · storage.managed
              </span>
              <h3 className="mt-3 text-lg font-semibold text-foreground">
                Ready for Google Workspace, Microsoft Intune &amp; GPO
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                IT teams can join our Phase 2 early-access group to push license keys, salted PBKDF2 password hashes, mandatory locked domains, and anti-tamper settings locks via standard browser managed policies—requiring zero additional extension permissions.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="rounded-full border border-border bg-card px-2.5 py-1">Google Admin Console</span>
                <span className="rounded-full border border-border bg-card px-2.5 py-1">Microsoft Intune</span>
                <span className="rounded-full border border-border bg-card px-2.5 py-1">Windows GPO / macOS Jamf</span>
              </div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-border bg-muted/60 p-4">
              <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                <span>managed_schema.json (example policy)</span>
                <span>Zero plaintext passwords</span>
              </div>
              <pre className="font-mono text-xs leading-relaxed text-foreground">
                <code>{MANAGED_POLICY_SAMPLE}</code>
              </pre>
            </div>
          </div>
        </div>
      </PageSection>

      {/* ── Office Use Cases ─────────────────────────────────────────────── */}
      <PageSection id="use-cases">
        <SectionHeading
          eyebrow="Where Teams Use Locksy"
          title="Built for Shared Workstations & High-Trust Tabs"
          description="OS screen locks protect an idle computer, but browser tabs stay exposed the moment someone glances over or borrows a shared station."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {USE_CASES.map(({ icon, title, body, highlights }) => (
            <div key={title} className="surface flex flex-col p-6 md:p-7">
              <IconTile icon={icon} />
              <h3 className="mt-5 text-lg font-semibold text-foreground">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              <ul className="mt-5 space-y-2 border-t border-border pt-4">
                {highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs font-medium text-foreground">
                    <Check className="h-3.5 w-3.5 text-highlight" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PageSection>

      {/* ── Transparent Rollout Roadmap ──────────────────────────────────── */}
      <PageSection id="roadmap">
        <SectionHeading
          eyebrow="Honest Rollout Plan"
          title="What Ships Today vs. What's Next"
          description="We build enterprise controls around real customer workflows—no vaporware promises. Here is exactly what you get today and what Team/Enterprise customers unlock next."
        />
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {ROADMAP_PHASES.map((step) => (
            <div
              key={step.phase}
              className={`surface flex flex-col p-6 md:p-7 ${
                step.active ? "ring-1 ring-highlight/40" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {step.phase}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    step.active
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "border-border bg-muted text-muted-foreground"
                  }`}
                >
                  {step.status}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                {step.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-foreground sm:text-sm">
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 flex-shrink-0 ${
                        step.active ? "text-highlight" : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PageSection>

      {/* ── Self-Serve vs. Sales-Assisted Inquiry Form ───────────────────── */}
      <PageSection id="inquiry">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 items-start">
          {/* Left: Pathway clarity */}
          <div className="lg:sticky lg:top-28">
            <span className="eyebrow">
              <Building2 className="h-3.5 w-3.5 text-highlight" aria-hidden="true" />
              Get Started
            </span>
            <h2 className="mt-5 text-3xl font-semibold leading-[1.1] text-foreground md:text-4xl text-balance">
              Request an Enterprise Quote
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              For organizations that need more than 50 devices, invoice or PO billing, a security review, or early access to managed policies. You&apos;ll hear back directly from the developer, typically within 24 hours.
            </p>

            <div className="mt-7 space-y-3">
              <div className="surface p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                  <FileText className="h-4 w-4 text-highlight" aria-hidden="true" />
                  What we can tailor for you
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Custom seat limits, annual invoicing, purchase orders, vendor security documentation, and Phase 2 MDM early access.
                </p>
              </div>
              <div className="rounded-xl border border-border px-5 py-4">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  <Zap className="mt-0.5 h-4 w-4 flex-shrink-0 text-highlight" aria-hidden="true" />
                  <span>
                    Need 15 or 50 devices? Buy{" "}
                    <a
                      href={TEAM_CHECKOUT_URL}
                      className="font-medium text-foreground underline underline-offset-4 hover:text-highlight"
                    >
                      Locksy Team
                    </a>{" "}
                    or{" "}
                    <a
                      href={BUSINESS_CHECKOUT_URL}
                      className="font-medium text-foreground underline underline-offset-4 hover:text-highlight"
                    >
                      Locksy Business
                    </a>{" "}
                    instantly. Your license key arrives right after checkout.
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span>Prefer email directly?</span>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:text-highlight"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                support@locksy.dev
              </a>
            </div>
          </div>

          {/* Right: Inquiry form */}
          <div>
            {!submitted ? (
              <div className="surface p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="ent-name" className={labelClass}>
                        <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Your Name
                      </label>
                      <input
                        id="ent-name"
                        name="name"
                        placeholder="Alex Morgan"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="ent-email" className={labelClass}>
                        <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Work Email
                      </label>
                      <input
                        id="ent-email"
                        name="email"
                        type="email"
                        placeholder="alex@company.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="ent-company" className={labelClass}>
                        <Building2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Company / Organization
                      </label>
                      <input
                        id="ent-company"
                        name="company"
                        placeholder="Acme Clinic / Studio"
                        value={formData.company}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="ent-seats" className={labelClass}>
                        <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Estimated Devices
                      </label>
                      <input
                        id="ent-seats"
                        name="seats"
                        placeholder="e.g. 75, 200, 500+"
                        value={formData.seats}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="ent-need" className={labelClass}>
                        <KeyRound className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        What do you need?
                      </label>
                      <select
                        id="ent-need"
                        name="need"
                        value={formData.need}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        {INQUIRY_NEEDS.map((n) => (
                          <option key={n.value} value={n.value}>
                            {n.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="ent-billing" className={labelClass}>
                        <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        Billing Preference
                      </label>
                      <select
                        id="ent-billing"
                        name="billing"
                        value={formData.billing}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        {BILLING_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="ent-message" className={labelClass}>
                      <MessageCircle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      Deployment Notes (optional)
                    </label>
                    <textarea
                      id="ent-message"
                      name="message"
                      rows={4}
                      placeholder="Browsers used (Chrome/Edge/Firefox), timeline, whether you use Google Workspace / Intune, or any security questionnaire needs..."
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>

                  {error && (
                    <div role="alert">
                      <Callout tone="danger" icon={CircleAlert}>
                        {error}
                      </Callout>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full disabled:pointer-events-none disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending request...
                      </>
                    ) : (
                      <>
                        Request Enterprise Quote
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div className="surface p-6 md:p-8" role="status">
                <Callout
                  tone="success"
                  icon={CheckCircle2}
                  title={<span className="text-base">Request Received!</span>}
                >
                  Thanks for reaching out about Locksy Enterprise. We&apos;ll reply to{" "}
                  <strong className="font-medium text-foreground">{formData.email}</strong> within 24 hours with a quote, invoice details, or the security documentation you requested.
                </Callout>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-secondary"
                  >
                    Send Another Request
                  </button>
                  <Link href="/security" className="btn-primary">
                    Review Security Architecture
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </PageSection>

      {/* ── Enterprise FAQ ───────────────────────────────────────────────── */}
      <PageSection id="faq">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              align="left"
              eyebrow="Team & Enterprise FAQ"
              title="Common Questions from IT & Office Admins"
              description="Straight answers on multi-seat keys, local privacy, seat transfers, and managed policy rollout."
            />
          </div>

          <div className="divide-y divide-border border-y border-border">
            {ENTERPRISE_FAQ.map(({ question, answer }, idx) => (
              <details key={question} open={idx === 0} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
                  <span className="text-base font-medium text-foreground md:text-[17px]">{question}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </summary>
                <div className="pb-6 pr-12 text-[15px] leading-relaxed text-muted-foreground">{answer}</div>
              </details>
            ))}
          </div>
        </div>

        <RelatedLinks
          links={[
            {
              href: "/pricing",
              title: "Compare All Plans",
              description: "Side-by-side matrix of Free Core, Pro, Team, Business, and Enterprise.",
            },
            {
              href: "/security",
              title: "Security Architecture",
              description: "Deep dive into PBKDF2-SHA256, WebAuthn biometrics, and offline storage.",
            },
            {
              href: "/contact",
              title: "Support & Recovery",
              description: "Device Manager help, license recovery, and direct developer contact.",
            },
          ]}
        />
      </PageSection>
    </main>
  )
}
