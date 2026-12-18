import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { CheckCircle2, CircleAlert, Mail, MailX } from "lucide-react"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { Callout, PageHero, PageSection } from "@/components/page-shell"
import {
  markEmailUnsubscribed,
  normalizeEmail,
  verifyUnsubscribeToken,
} from "@/lib/email-unsubscribe"

export const metadata: Metadata = {
  title: "Unsubscribe from Locksy Updates",
  description: "Manage your Locksy product update email preferences.",
  robots: { index: false, follow: false },
}

export const dynamic = "force-dynamic"

function pageUrl(email: string, token: string, status?: "done" | "failed") {
  const params = new URLSearchParams({ e: email, t: token })
  if (status) params.set("status", status)
  return `/unsubscribe?${params.toString()}`
}

/**
 * The unsubscribe happens only on this form POST. Loading the page does nothing,
 * so email link scanners that prefetch URLs can't unsubscribe anyone.
 */
async function confirmUnsubscribe(formData: FormData) {
  "use server"
  const email = normalizeEmail(String(formData.get("e") || ""))
  const token = String(formData.get("t") || "")
  if (!verifyUnsubscribeToken(email, token)) {
    redirect("/unsubscribe")
  }
  const { stored } = await markEmailUnsubscribed(email)
  redirect(pageUrl(email, token, stored ? "done" : "failed"))
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string; t?: string; status?: string }>
}) {
  const { e, t, status } = await searchParams
  const email = normalizeEmail(e || "")
  const token = t || ""
  const isValid = verifyUnsubscribeToken(email, token)
  const done = isValid && status === "done"
  const failed = isValid && status === "failed"

  const title = !isValid
    ? "Invalid Unsubscribe Link"
    : done
      ? "You're Unsubscribed"
      : "Unsubscribe from Locksy Updates"

  const description = !isValid
    ? "This unsubscribe link is missing or invalid. You can still opt out anytime by emailing support@locksy.dev."
    : done
      ? "You won't receive future Locksy product update emails. Your Locksy license and Polar purchase receipts are unaffected."
      : "Confirm below to stop receiving Locksy product updates and announcements."

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <PageHero eyebrow="Email Preferences" title={title} description={description} />

        <PageSection width="narrow" className="!pt-0">
          <div className="surface p-6 sm:p-8 space-y-6">
            {!isValid && (
              <Callout tone="warning" icon={CircleAlert} title="Couldn't verify that link">
                Please click the unsubscribe link directly from your email, or send a quick message to{" "}
                <a href="mailto:support@locksy.dev?subject=Unsubscribe" className="underline underline-offset-4">
                  support@locksy.dev
                </a>{" "}
                and we&apos;ll remove you.
              </Callout>
            )}

            {isValid && !done && !failed && (
              <form action={confirmUnsubscribe} className="space-y-4">
                <input type="hidden" name="e" value={email} />
                <input type="hidden" name="t" value={token} />
                <p className="text-sm text-muted-foreground">
                  Unsubscribe <strong className="font-medium text-foreground">{email}</strong> from Locksy product
                  emails. License and purchase emails from Polar are separate and keep working.
                </p>
                <button type="submit" className="btn-primary">
                  <MailX className="h-4 w-4" aria-hidden="true" />
                  Confirm unsubscribe
                </button>
              </form>
            )}

            {done && (
              <Callout tone="success" icon={CheckCircle2} title="Preference saved">
                <strong className="font-medium text-foreground">{email}</strong> has been removed from Locksy product
                announcements.
              </Callout>
            )}

            {failed && (
              <Callout tone="danger" icon={CircleAlert} title="We couldn't save that right now">
                Please try again in a minute, or email{" "}
                <a href="mailto:support@locksy.dev?subject=Unsubscribe" className="underline underline-offset-4">
                  support@locksy.dev
                </a>{" "}
                and we&apos;ll remove <strong className="font-medium text-foreground">{email}</strong> by hand.
              </Callout>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link href="/" className="btn-secondary">
                Back to locksy.dev
              </Link>
              <a
                href="mailto:support@locksy.dev"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                support@locksy.dev
              </a>
            </div>
          </div>
        </PageSection>
      </main>
      <Footer />
    </>
  )
}
