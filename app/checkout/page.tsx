import { redirect } from "next/navigation"
import { POLAR_CHECKOUT_URL } from "@/lib/pro"
import { activeOffer, checkoutUrlWithOffer } from "@/lib/offers"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Redirecting to Secure Checkout - Locksy",
    description: "Forwarding you to our secure payment gateway powered by Polar.sh and Stripe.",
    robots: {
        index: false,
        follow: false,
    },
}

// Evaluated per request, so offers and runtime Vercel env vars take effect immediately.
export const dynamic = "force-dynamic"

export default async function CheckoutPage({
    searchParams,
}: {
    searchParams: Promise<{ plan?: string }>
}) {
    const { plan } = await searchParams
    const normalized = (plan ?? "pro").toLowerCase()

    // Read at request time so both NEXT_PUBLIC_* and server-only Vercel env vars work.
    const teamCheckoutUrl = (
        process.env.NEXT_PUBLIC_POLAR_TEAM_CHECKOUT_URL ||
        process.env.POLAR_TEAM_CHECKOUT_URL ||
        ""
    ).trim()
    const businessCheckoutUrl = (
        process.env.NEXT_PUBLIC_POLAR_BUSINESS_CHECKOUT_URL ||
        process.env.POLAR_BUSINESS_CHECKOUT_URL ||
        ""
    ).trim()

    if (normalized === "team") {
        if (teamCheckoutUrl) {
            redirect(teamCheckoutUrl)
        }
        redirect("/enterprise?plan=team&seats=15#inquiry")
    }

    if (normalized === "business") {
        if (businessCheckoutUrl) {
            redirect(businessCheckoutUrl)
        }
        redirect("/enterprise?plan=business&seats=50#inquiry")
    }

    if (normalized === "enterprise") {
        redirect("/enterprise?plan=enterprise&seats=100#inquiry")
    }

    // Default: Locksy Pro (5 devices) with any active offer pre-filled.
    redirect(checkoutUrlWithOffer(POLAR_CHECKOUT_URL, activeOffer()))
}
