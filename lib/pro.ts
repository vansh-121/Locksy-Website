/**
 * Locksy Pro, Team, Business & Enterprise checkout and pricing configuration.
 *
 * All on-site purchase links resolve through this file so changing a Polar URL
 * or price updates every page consistently.
 */

/** Direct Polar.sh checkout URL for the one-time lifetime Pro (5 devices) license. */
export const POLAR_CHECKOUT_URL =
    "https://buy.polar.sh/polar_cl_h8dabKldTUY7gf2g9MfFicCSIn0Ghc34SadGc3xl1cI"

/**
 * Direct Polar.sh checkout URLs for multi-seat Team & Business tiers.
 * Configured via Vercel / environment variables:
 *   - NEXT_PUBLIC_POLAR_TEAM_CHECKOUT_URL (or server-only POLAR_TEAM_CHECKOUT_URL)
 *   - NEXT_PUBLIC_POLAR_BUSINESS_CHECKOUT_URL (or server-only POLAR_BUSINESS_CHECKOUT_URL)
 *
 * All on-site and extension Team/Business buttons link to /checkout?plan=team
 * and /checkout?plan=business (matching Pro's /checkout), which redirect
 * straight to Polar on the server.
 */
export const POLAR_TEAM_CHECKOUT_URL =
    process.env.NEXT_PUBLIC_POLAR_TEAM_CHECKOUT_URL ||
    process.env.POLAR_TEAM_CHECKOUT_URL ||
    ""

export const POLAR_BUSINESS_CHECKOUT_URL =
    process.env.NEXT_PUBLIC_POLAR_BUSINESS_CHECKOUT_URL ||
    process.env.POLAR_BUSINESS_CHECKOUT_URL ||
    ""

/**
 * Public branded checkout routes.
 * All on-site and extension purchase buttons link to these clean URLs,
 * which redirect directly to Polar.sh.
 */
export const PRO_CHECKOUT_URL = "/checkout"
export const TEAM_CHECKOUT_URL = "/checkout?plan=team"
export const BUSINESS_CHECKOUT_URL = "/checkout?plan=business"
export const ENTERPRISE_INQUIRY_URL = "/enterprise#inquiry"

/** Early-bird sale deadline: Oct 1, 2026 at 12:00 AM UTC (00:00:00 UTC). */
export const SALE_DEADLINE_UTC = Date.UTC(2026, 9, 1, 0, 0, 0)

/** Helper to check whether the early-bird discount is currently running. */
export function isEarlyBirdSaleActive(): boolean {
    return Date.now() < SALE_DEADLINE_UTC
}

/** Early bird promotional price. */
export const PRO_EARLY_BIRD_PRICE = "$2.99"

/** Regular price after early bird sale expires. */
export const PRO_REGULAR_PRICE = "$4.99"

/** Active price for Locksy Pro lifetime license (5 devices). */
export const PRO_PRICE = "$4.99"
export const PRO_PRICE_AMOUNT = 4.99
export const PRO_DEVICE_LIMIT = 5

/** Locksy Team (15 devices) — ~2.5x Pro, saves vs. buying 3x Pro ($14.97). */
export const TEAM_PRICE = "$12.99"
export const TEAM_PRICE_AMOUNT = 12.99
export const TEAM_DEVICE_LIMIT = 15

/** Locksy Business (50 devices) — ~6x Pro, saves vs. buying 10x Pro ($49.90). */
export const BUSINESS_PRICE = "$29.99"
export const BUSINESS_PRICE_AMOUNT = 29.99
export const BUSINESS_DEVICE_LIMIT = 50

export type PlanKey = "pro" | "team" | "business" | "enterprise"

export interface TeamPlanSpec {
    key: PlanKey
    name: string
    badge: string
    price: string
    priceAmount: number | null
    billingLabel: string
    deviceLimit: number | null
    deviceLabel: string
    targetAudience: string
    description: string
    ctaLabel: string
    ctaHref: string
    isExternalCheckout: boolean
    highlighted?: boolean
    features: string[]
}

/** One cell of the Team / Business / Enterprise comparison. */
export interface TeamComparisonCell {
    text: string
    /** full = included, limit = included at a lower level (dash), none = not included (cross). */
    type: "full" | "limit" | "none"
}

/**
 * Head-to-head rows for the three multi-seat plans, rendered row-aligned across
 * the plan cards on /pricing (Teams tab) and /enterprise. Ordered by how much the
 * difference matters to buyers; shared guarantees sit at the bottom. Every cell
 * traces to TEAM_PLANS[].features above or lib/enterprise-data.ts.
 */
export const TEAM_COMPARISON: Record<"team" | "business" | "enterprise", TeamComparisonCell>[] = [
    {
        team: { text: "1 key activates up to 15 devices", type: "full" },
        business: { text: "1 key activates up to 50 devices", type: "full" },
        enterprise: { text: "Custom cap: 50, 100, 500+ devices", type: "full" },
    },
    {
        team: { text: "Every Pro feature on every seat", type: "full" },
        business: { text: "Every Pro feature on every seat", type: "full" },
        enterprise: { text: "Every Pro feature on every seat", type: "full" },
    },
    {
        team: { text: "Standard email support", type: "limit" },
        business: { text: "Priority onboarding & deployment support", type: "full" },
        enterprise: { text: "Dedicated setup call & developer support", type: "full" },
    },
    {
        team: { text: "Managed Policy (Intune / Workspace / GPO)", type: "none" },
        business: { text: "Early access to Managed Policy", type: "full" },
        enterprise: { text: "Priority Managed Policy beta access", type: "full" },
    },
    {
        team: { text: "One-time payment, tax receipt", type: "full" },
        business: { text: "One-time payment, receipt or invoice", type: "full" },
        enterprise: { text: "Annual invoice & purchase order", type: "full" },
    },
    {
        team: { text: "Vendor security questionnaire", type: "none" },
        business: { text: "Vendor security questionnaire", type: "none" },
        enterprise: { text: "Vendor security questionnaire", type: "full" },
    },
    {
        team: { text: "Input on Admin Portal & audit webhooks", type: "none" },
        business: { text: "Input on Admin Portal & audit webhooks", type: "none" },
        enterprise: { text: "Input on Admin Portal & audit webhooks", type: "full" },
    },
    {
        team: { text: "Built-in Device Manager (view & release seats)", type: "full" },
        business: { text: "Built-in Device Manager (view & release seats)", type: "full" },
        enterprise: { text: "Built-in Device Manager (view & release seats)", type: "full" },
    },
    {
        team: { text: "Early access to encrypted .locksy config export", type: "full" },
        business: { text: "Early access to encrypted .locksy config export", type: "full" },
        enterprise: { text: "Early access to encrypted .locksy config export", type: "full" },
    },
    {
        team: { text: "Same store extension, no private build", type: "full" },
        business: { text: "Same store extension, no private build", type: "full" },
        enterprise: { text: "Same store extension, no private build", type: "full" },
    },
    {
        team: { text: "100% offline encryption (PBKDF2 600k)", type: "full" },
        business: { text: "100% offline encryption (PBKDF2 600k)", type: "full" },
        enterprise: { text: "100% offline encryption (PBKDF2 600k)", type: "full" },
    },
]

export const TEAM_PLANS: TeamPlanSpec[] = [
    {
        key: "team",
        name: "Locksy Team",
        badge: "Most popular for offices",
        price: TEAM_PRICE,
        priceAmount: TEAM_PRICE_AMOUNT,
        billingLabel: "one-time",
        deviceLimit: TEAM_DEVICE_LIMIT,
        deviceLabel: "Up to 15 devices",
        targetAudience: "Small offices (6–15 PCs)",
        description: "One license key covers your entire small office — saves vs. buying 3× Pro.",
        ctaLabel: "Get Locksy Team",
        ctaHref: TEAM_CHECKOUT_URL,
        isExternalCheckout: true,
        highlighted: true,
        features: [
            "1 license key activates up to 15 devices",
            "Every Locksy Pro feature unlocked on all seats",
            "Built-in Device Manager (view & release seats)",
            "Same Chrome, Edge & Firefox extension",
            "100% offline local-first encryption (PBKDF2 600k)",
            "Early access to encrypted .locksy team config export",
        ],
    },
    {
        key: "business",
        name: "Locksy Business",
        badge: "Best per-device value",
        price: BUSINESS_PRICE,
        priceAmount: BUSINESS_PRICE_AMOUNT,
        billingLabel: "one-time",
        deviceLimit: BUSINESS_DEVICE_LIMIT,
        deviceLabel: "Up to 50 devices",
        targetAudience: "Mid-size offices (16–50 PCs)",
        description: "Roll out local-first tab locking across departments for $0.60 per device.",
        ctaLabel: "Get Locksy Business",
        ctaHref: BUSINESS_CHECKOUT_URL,
        isExternalCheckout: true,
        features: [
            "1 license key activates up to 50 devices",
            "Every Locksy Pro feature unlocked on all seats",
            "Built-in Device Manager for fast seat reassignment",
            "Invoice / receipt documentation via Polar or email",
            "Priority email onboarding & deployment support",
            "Early access to Managed Policy (Intune / Workspace / GPO)",
        ],
    },
    {
        key: "enterprise",
        name: "Locksy Enterprise",
        badge: "50+ seats · Custom",
        price: "Custom",
        priceAmount: null,
        billingLabel: "invoice / PO",
        deviceLimit: null,
        deviceLabel: "50+ devices",
        targetAudience: "Large orgs & schools",
        description: "Volume licensing, purchase orders, and direct input on IT & MDM rollout.",
        ctaLabel: "Contact Sales",
        ctaHref: ENTERPRISE_INQUIRY_URL,
        isExternalCheckout: false,
        features: [
            "Custom activation cap (50, 100, 500+ devices)",
            "Annual invoice, PO & vendor security questionnaire",
            "Single-extension rollout across Chromium & Firefox",
            "Priority Managed Policy (storage.managed) beta access",
            "Dedicated setup call & direct developer support",
            "Input on Phase 3 Admin Portal & audit webhooks",
        ],
    },
]

