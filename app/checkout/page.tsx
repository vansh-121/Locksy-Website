import { redirect } from "next/navigation"
import { POLAR_CHECKOUT_URL } from "@/lib/pro"
import { activeOffer, checkoutUrlWithOffer } from "@/lib/offers"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Redirecting to Secure Checkout - Locksy Pro",
    description: "Forwarding you to our secure payment gateway powered by Polar.sh and Stripe.",
    robots: {
        index: false,
        follow: false,
    },
}

// Evaluated per request, so an offer starts and ends on its own dates.
export const dynamic = "force-dynamic"

export default function CheckoutPage() {
    // Pre-fill the running offer's code (Polar's `discount_code` parameter).
    redirect(checkoutUrlWithOffer(POLAR_CHECKOUT_URL, activeOffer()))
}
