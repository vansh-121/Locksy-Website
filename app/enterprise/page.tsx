import type { Metadata } from "next"
import Header from "@/components/header"
import Footer from "@/components/footer"
import SupportChatCTA from "@/components/support-chat-cta"
import { generateBreadcrumbSchema, generateFAQSchema, generatePageMetadata } from "@/lib/metadata"
import { ENTERPRISE_FAQ } from "@/lib/enterprise-data"
import EnterpriseClient from "./enterprise-client"

export const metadata: Metadata = generatePageMetadata(
  "Teams & Enterprise — Multi-Seat Browser Tab Security",
  "Protect 15, 50, or 50+ office browsers under one license key with Locksy Team, Business, and Enterprise. Same offline zero-knowledge extension, PBKDF2-SHA256 encryption, and built-in Device Manager.",
  "/enterprise",
  [
    "locksy enterprise",
    "locksy team plan",
    "multi-seat browser tab locker",
    "office browser tab security",
    "chrome extension team license",
    "managed browser tab locking",
    "enterprise tab protection chrome edge firefox",
  ]
)

export default function EnterprisePage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Teams & Enterprise", url: "/enterprise" },
  ])
  const faqSchema = generateFAQSchema(ENTERPRISE_FAQ)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Header />
      <EnterpriseClient />
      <SupportChatCTA />
      <Footer />
    </>
  )
}
