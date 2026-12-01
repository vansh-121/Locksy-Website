"use client"

import { useEffect } from "react"
import { onConsentDecided } from "@/lib/consent"
import { loadCrisp } from "@/lib/chat"

export default function ChatSupport() {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Crisp Website ID is not set. Chat support will be disabled.")
      }
      return
    }
    // Show the launcher once the cookie choice is made, so it never sits on top
    // of the cookie card in the same corner. "Start a chat" buttons load the
    // widget straight away through openChat() in lib/chat.ts.
    return onConsentDecided(() => {
      loadCrisp()
    })
  }, [])

  return null
}
