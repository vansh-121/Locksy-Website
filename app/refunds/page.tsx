import { permanentRedirect } from "next/navigation"

export default function RefundsRedirectPage() {
  permanentRedirect("/refund-policy")
}
