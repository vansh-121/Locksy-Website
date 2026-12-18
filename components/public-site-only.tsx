"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

/**
 * Renders its children everywhere except /admin. Keeps ads, chat widgets and
 * third-party scripts off pages that show customer data.
 */
export default function PublicSiteOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname() || ""
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null
  return <>{children}</>
}
