import { redirect } from "next/navigation"
import {
    POLAR_BUSINESS_CHECKOUT_URL,
    POLAR_CHECKOUT_URL,
    POLAR_TEAM_CHECKOUT_URL,
} from "@/lib/pro"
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

// Evaluated per request, so an offer starts and ends on its own dates.
export const dynamic = "force-dynamic"

export default async function CheckoutPage({
    searchParams,
}: {
    searchParams: Promise<{ plan?: string }>
}) {
    const { plan } = await searchParams
    const normalized = (plan ?? "pro").toLowerCase()

    if (normalized === "team") {
        if (POLAR_TEAM_CHECKOUT_URL) {
            redirect(POLAR_TEAM_CHECKOUT_URL)
        }
        redirect("/enterprise?plan=team&seats=15#inquiry")
    }

    if (normalized === "business") {
        if (POLAR_BUSINESS_CHECKOUT_URL) {
            redirect(POLAR_BUSINESS_CHECKOUT_URL)
        }
        redirect("/enterprise?plan=business&seats=50#inquiry")
    }

    if (normalized === "enterprise") {
        redirect("/enterprise?plan=enterprise&seats=100#inquiry")
    }

    // Default: Locksy Pro (5 devices) with any active offer pre-filled.
    redirect(checkoutUrlWithOffer(POLAR_CHECKOUT_URL, activeOffer()))
}
