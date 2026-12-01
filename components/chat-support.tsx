"use client"

import { useEffect } from "react"
import { loadCrisp } from "@/lib/chat"

export default function ChatSupport() {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Crisp Website ID is not set. Chat support will be disabled.")
      }
      return
    }
    // Chat is always available, whatever the cookie choice. The cookie card
    // sits bottom centre, so it doesn't cover the launcher in the corner.
    loadCrisp()
  }, [])

  return null
}
