/**
 * Renders a campaign's content blocks into an email-safe HTML document
 * (table layout, inline styles) and a matching plain-text version.
 *
 * Block types:
 *   { type: "h2", text }
 *   { type: "p", text }
 *   { type: "list", items: [text, ...] }
 *   { type: "feature", title, text, tag? }      // highlighted row, tag e.g. "Pro"
 *   { type: "button", label, href }
 *   { type: "note", text }                      // small muted paragraph
 *   { type: "divider" }
 *
 * Inline formatting in text: **bold** and [label](https://url).
 * All text is HTML-escaped before formatting, so CSV values can't inject markup.
 */

const COLORS = {
  bg: "#f4f4f7",
  card: "#ffffff",
  text: "#18181b",
  muted: "#52525b",
  faint: "#a1a1aa",
  border: "#e4e4e7",
  accent: "#4f46e5",
  accentSoft: "#eef2ff",
}

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function isSafeHref(href) {
  return /^(https:\/\/|mailto:)/i.test(href)
}

/** Adds UTM tags to links pointing at locksy.dev so campaign clicks show up in analytics. */
export function trackLink(href, campaignId) {
  if (!/^https:\/\/(www\.)?locksy\.dev(\/|$|\?|#)/i.test(href)) return href
  const url = new URL(href)
  if (url.pathname.startsWith("/unsubscribe") || url.pathname.startsWith("/api/")) return href
  url.searchParams.set("utm_source", "locksy-email")
  url.searchParams.set("utm_medium", "email")
  url.searchParams.set("utm_campaign", campaignId)
  return url.toString()
}

function inlineHtml(text, campaignId) {
  let out = escapeHtml(text)
  out = out.replace(/\*\*(.+?)\*\*/g, `<strong style="color:${COLORS.text};font-weight:600;">$1</strong>`)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, rawHref) => {
    const href = rawHref.replace(/&amp;/g, "&")
    if (!isSafeHref(href)) return label
    return `<a href="${escapeHtml(trackLink(href, campaignId))}" style="color:${COLORS.accent};text-decoration:underline;">${label}</a>`
  })
  return out
}

function inlineText(text) {
  return String(text ?? "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => `${label} (${href})`)
}

function blockHtml(block, campaignId) {
  const p = `margin:0 0 16px;font-size:15px;line-height:24px;color:${COLORS.muted};`
  switch (block.type) {
    case "h2":
      return `<h2 style="margin:28px 0 12px;font-size:18px;line-height:26px;font-weight:600;color:${COLORS.text};">${inlineHtml(block.text, campaignId)}</h2>`
    case "p":
      return `<p style="${p}">${inlineHtml(block.text, campaignId)}</p>`
    case "note":
      return `<p style="margin:0 0 16px;font-size:13px;line-height:20px;color:${COLORS.faint};">${inlineHtml(block.text, campaignId)}</p>`
    case "list":
      return `<ul style="margin:0 0 16px;padding-left:20px;">${block.items
        .map((item) => `<li style="margin:0 0 8px;font-size:15px;line-height:24px;color:${COLORS.muted};">${inlineHtml(item, campaignId)}</li>`)
        .join("")}</ul>`
    case "feature": {
      const tag = block.tag
        ? ` <span style="display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:${COLORS.accentSoft};color:${COLORS.accent};font-size:11px;font-weight:600;line-height:18px;vertical-align:middle;">${escapeHtml(block.tag)}</span>`
        : ""
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;border:1px solid ${COLORS.border};border-radius:12px;">
<tr><td style="padding:14px 16px;">
<p style="margin:0 0 4px;font-size:15px;line-height:22px;font-weight:600;color:${COLORS.text};">${inlineHtml(block.title, campaignId)}${tag}</p>
<p style="margin:0;font-size:14px;line-height:22px;color:${COLORS.muted};">${inlineHtml(block.text, campaignId)}</p>
</td></tr></table>`
    }
    case "button": {
      if (!isSafeHref(block.href)) throw new Error(`Unsafe button href: ${block.href}`)
      return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="border-radius:999px;background:${COLORS.accent};">
<a href="${escapeHtml(trackLink(block.href, campaignId))}" style="display:inline-block;padding:12px 24px;font-size:15px;font-weight:600;line-height:20px;color:#ffffff;text-decoration:none;border-radius:999px;">${escapeHtml(block.label)}</a>
</td></tr></table>`
    }
    case "divider":
      return `<hr style="margin:24px 0;border:0;border-top:1px solid ${COLORS.border};" />`
    default:
      throw new Error(`Unknown block type: ${block.type}`)
  }
}

function blockText(block) {
  switch (block.type) {
    case "h2":
      return `\n${inlineText(block.text).toUpperCase()}\n`
    case "p":
    case "note":
      return `${inlineText(block.text)}\n`
    case "list":
      return `${block.items.map((i) => `- ${inlineText(i)}`).join("\n")}\n`
    case "feature":
      return `* ${inlineText(block.title)}${block.tag ? ` [${block.tag}]` : ""}\n  ${inlineText(block.text)}\n`
    case "button":
      return `${block.label}: ${block.href}\n`
    case "divider":
      return "----\n"
    default:
      throw new Error(`Unknown block type: ${block.type}`)
  }
}

/**
 * @param {object} opts
 * @param {string} opts.campaignId
 * @param {string} opts.subject
 * @param {string} opts.preheader     Inbox preview text
 * @param {Array}  opts.blocks
 * @param {string} opts.unsubscribeUrl
 * @param {string} opts.siteUrl
 * @param {string} [opts.postalAddress]
 * @param {string} opts.signoff       e.g. "Vansh\nDeveloper of Locksy"
 */
export function renderEmail({ campaignId, subject, preheader, blocks, unsubscribeUrl, siteUrl, postalAddress, signoff }) {
  const body = blocks.map((b) => blockHtml(b, campaignId)).join("\n")
  const signoffHtml = escapeHtml(signoff).replace(/\n/g, "<br />")
  const reason =
    "You're getting this because you bought Locksy Pro through Polar. Unsubscribing won't affect your license or purchase receipts."

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.bg};font-family:${FONT};">
<span style="display:none !important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;max-height:0;max-width:0;overflow:hidden;">${escapeHtml(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.bg};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
<tr><td style="padding:0 8px 16px;">
<a href="${escapeHtml(trackLink(siteUrl, campaignId))}" style="text-decoration:none;">
<img src="${siteUrl}/apple-touch-icon.png" width="28" height="28" alt="" style="vertical-align:middle;border-radius:7px;border:0;" />
<span style="margin-left:8px;font-size:17px;font-weight:700;color:${COLORS.text};vertical-align:middle;">Locksy</span>
</a>
</td></tr>
<tr><td style="background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:16px;padding:32px 28px;font-family:${FONT};">
${body}
<p style="margin:24px 0 0;font-size:15px;line-height:24px;color:${COLORS.text};">${signoffHtml}</p>
</td></tr>
<tr><td style="padding:20px 8px 0;font-family:${FONT};">
<p style="margin:0 0 8px;font-size:12px;line-height:18px;color:${COLORS.faint};">${escapeHtml(reason)}</p>
<p style="margin:0 0 8px;font-size:12px;line-height:18px;color:${COLORS.faint};">
<a href="${escapeHtml(unsubscribeUrl)}" style="color:${COLORS.faint};text-decoration:underline;">Unsubscribe</a>
&nbsp;·&nbsp;
<a href="${escapeHtml(trackLink(`${siteUrl}/privacy-policy`, campaignId))}" style="color:${COLORS.faint};text-decoration:underline;">Privacy</a>
&nbsp;·&nbsp;
<a href="mailto:support@locksy.dev" style="color:${COLORS.faint};text-decoration:underline;">support@locksy.dev</a>
</p>
${postalAddress ? `<p style="margin:0;font-size:12px;line-height:18px;color:${COLORS.faint};">${escapeHtml(postalAddress)}</p>` : ""}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`

  const text = [
    ...blocks.map(blockText),
    "",
    signoff,
    "",
    "--",
    reason,
    `Unsubscribe: ${unsubscribeUrl}`,
    "Support: support@locksy.dev",
    postalAddress || "",
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

  return { html, text }
}
