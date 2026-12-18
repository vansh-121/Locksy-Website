/**
 * Turns the simple text format used by admin-panel templates into layout blocks.
 *
 *   ## Heading
 *   ### Card title [Pro]       → feature card; the next paragraph is its text,
 *                                 the optional [Tag] becomes a small badge
 *   - list item
 *   [[Button label]](https://…) → button (on its own line)
 *   > small grey note
 *   ---                         → divider
 *   blank line                  → new paragraph
 *
 * Inline: **bold** and [link](https://…).
 * Placeholders: {{greeting}} ("Hi Alex," / "Hi there,"), {{firstName}}, {{site}}.
 */
export const MARKDOWN_HELP = [
  "## Heading",
  "### Card title [Pro]  (next paragraph is the card text)",
  "- list item",
  "[[Button label]](https://www.locksy.dev/...)",
  "> small grey note",
  "---  (divider)",
  "**bold**, [link](https://...)",
  "{{greeting}}, {{firstName}}, {{site}}",
]

export function fillPlaceholders(text, { greeting, firstName, site }) {
  return String(text ?? "")
    .replace(/\{\{\s*greeting\s*\}\}/g, greeting)
    .replace(/\{\{\s*firstName\s*\}\}/g, firstName || "there")
    .replace(/\{\{\s*site\s*\}\}/g, site)
}

export function markdownToBlocks(source) {
  const lines = String(source ?? "").replace(/\r\n?/g, "\n").split("\n")
  const blocks = []
  let paragraph = []
  let list = null
  let pendingFeature = null

  const flushParagraph = () => {
    if (paragraph.length === 0) return
    const text = paragraph.join(" ").trim()
    paragraph = []
    if (!text) return
    if (pendingFeature) {
      blocks.push({ type: "feature", title: pendingFeature.title, tag: pendingFeature.tag, text })
      pendingFeature = null
    } else {
      blocks.push({ type: "p", text })
    }
  }
  const flushList = () => {
    if (list) blocks.push({ type: "list", items: list })
    list = null
  }
  const flushFeature = () => {
    if (pendingFeature) blocks.push({ type: "feature", title: pendingFeature.title, tag: pendingFeature.tag, text: "" })
    pendingFeature = null
  }
  const flushAll = () => {
    flushParagraph()
    flushList()
  }

  for (const raw of lines) {
    const line = raw.trim()

    if (line === "") {
      flushAll()
      continue
    }
    let m
    if ((m = line.match(/^###\s+(.+?)(?:\s+\[([^\]]{1,24})\])?$/))) {
      flushAll()
      flushFeature()
      pendingFeature = { title: m[1], tag: m[2] }
      continue
    }
    if ((m = line.match(/^##\s+(.+)$/))) {
      flushAll()
      flushFeature()
      blocks.push({ type: "h2", text: m[1] })
      continue
    }
    if (/^-{3,}$/.test(line)) {
      flushAll()
      flushFeature()
      blocks.push({ type: "divider" })
      continue
    }
    if ((m = line.match(/^\[\[(.+?)\]\]\((\S+)\)$/))) {
      flushAll()
      flushFeature()
      blocks.push({ type: "button", label: m[1], href: m[2] })
      continue
    }
    if ((m = line.match(/^>\s?(.*)$/))) {
      flushAll()
      flushFeature()
      blocks.push({ type: "note", text: m[1] })
      continue
    }
    if ((m = line.match(/^[-*]\s+(.+)$/))) {
      flushParagraph()
      flushFeature()
      ;(list ||= []).push(m[1])
      continue
    }
    flushList()
    paragraph.push(line)
  }
  flushAll()
  flushFeature()
  return blocks
}

/** Inverse of markdownToBlocks, used to copy a built-in campaign into an editable template. */
export function blocksToMarkdown(blocks) {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "h2":
          return `## ${b.text}`
        case "p":
          return b.text
        case "note":
          return `> ${b.text}`
        case "list":
          return b.items.map((i) => `- ${i}`).join("\n")
        case "feature":
          return `### ${b.title}${b.tag ? ` [${b.tag}]` : ""}\n${b.text}`
        case "button":
          return `[[${b.label}]](${b.href})`
        case "divider":
          return "---"
        default:
          return ""
      }
    })
    .filter(Boolean)
    .join("\n\n")
}

export const PLACEHOLDER_CONTEXT = { greeting: "{{greeting}}", firstName: "{{firstName}}", site: "{{site}}" }

/** Wraps a stored admin-panel template so it looks like a built-in campaign. */
export function customToCampaign(stored) {
  return {
    id: stored.id,
    subject: stored.subject,
    preheader: stored.preheader || "",
    notes: stored.notes || "",
    ready: stored.ready !== false,
    custom: true,
    body: stored.body,
    updatedAt: stored.updatedAt,
    blocks: (ctx) => markdownToBlocks(fillPlaceholders(stored.body, ctx)),
  }
}
