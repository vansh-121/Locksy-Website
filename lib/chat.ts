/**
 * Crisp live chat. The widget loads in two cases:
 *  - automatically, once the visitor has answered the cookie card
 *    (components/chat-support.tsx), so the launcher never covers the card;
 *  - immediately, when the visitor clicks a "Start a chat" button, because
 *    they asked for it. Without this, the click only queued a command and
 *    nothing happened until a cookie choice was made.
 */
const CRISP_SRC = "https://client.crisp.chat/l.js"

type CrispWindow = Window & { $crisp?: unknown[][]; CRISP_WEBSITE_ID?: string }

/** Injects the Crisp script once. Returns false when chat isn't configured. */
export function loadCrisp(): boolean {
  if (typeof window === "undefined") return false
  const id = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID
  if (!id) return false
  const w = window as CrispWindow
  w.$crisp = w.$crisp || []
  w.CRISP_WEBSITE_ID = id
  if (!document.querySelector(`script[src="${CRISP_SRC}"]`)) {
    const script = document.createElement("script")
    script.src = CRISP_SRC
    script.async = true
    document.head.appendChild(script)
  }
  return true
}

/**
 * Opens the chat window, loading the widget first if needed (Crisp runs
 * queued commands once it loads). If chat isn't configured, sends the
 * visitor to the contact page instead of doing nothing.
 */
export function openChat() {
  if (!loadCrisp()) {
    window.location.href = "/contact"
    return
  }
  const w = window as CrispWindow
  w.$crisp!.push(["do", "chat:show"])
  w.$crisp!.push(["do", "chat:open"])
}
