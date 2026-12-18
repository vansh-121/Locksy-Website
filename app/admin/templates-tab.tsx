"use client"

import { useEffect, useState } from "react"
import { Copy, FilePlus2, Save, Send, Trash2 } from "lucide-react"
import type { AdminData } from "./data"
import { campaignAsMarkdown, deleteTemplate, previewDraft, saveTemplate } from "./actions"
import type { SendIntent } from "./admin-dashboard"
import { Card, EmailPreview, Notice, Pill, Spinner, dangerBtn, inputClass, primaryBtn, smallBtn } from "./admin-ui"

interface Draft {
  id: string
  subject: string
  preheader: string
  notes: string
  body: string
  ready: boolean
}

const STARTER: Draft = {
  id: "",
  subject: "",
  preheader: "",
  notes: "",
  ready: true,
  body: `{{greeting}}

Write a short intro paragraph here.

### Feature name [Pro]
One or two sentences about what it does and why it helps.

### Another feature
More detail. Links work like [this](https://www.locksy.dev/changelog).

[[See what's new]](https://www.locksy.dev/changelog)

If anything isn't working, just reply to this email.`,
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
}

export default function TemplatesTab({
  data,
  onChanged,
  openSend,
}: {
  data: AdminData
  onChanged: () => void
  openSend: (i: SendIntent) => void
}) {
  const [draft, setDraft] = useState<Draft>(STARTER)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [html, setHtml] = useState("")
  const [rendering, setRendering] = useState(false)
  const [previewError, setPreviewError] = useState("")
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null)

  const builtIn = data.campaigns.filter((c) => !c.custom)
  const custom = data.campaigns.filter((c) => c.custom)

  // Live preview, debounced.
  useEffect(() => {
    let cancelled = false
    setRendering(true)
    const t = setTimeout(async () => {
      const res = await previewDraft({ id: draft.id || "draft", subject: draft.subject || "(no subject)", preheader: draft.preheader, body: draft.body })
      if (cancelled) return
      setRendering(false)
      if (res.ok) {
        setHtml(res.html)
        setPreviewError("")
      } else setPreviewError(res.error)
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [draft.id, draft.subject, draft.preheader, draft.body])

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))

  const startNew = () => {
    setDraft(STARTER)
    setEditingId(null)
    setMessage(null)
  }

  const load = async (id: string, asCopy: boolean) => {
    setMessage(null)
    const res = await campaignAsMarkdown(id)
    if (!res.ok) return setMessage({ tone: "error", text: res.error })
    const c = data.campaigns.find((x) => x.id === id)
    setDraft({
      id: asCopy ? `${id}-copy` : id,
      subject: res.subject,
      preheader: res.preheader,
      body: res.body,
      notes: c?.notes || "",
      ready: asCopy ? true : (c?.ready ?? true),
    })
    setEditingId(asCopy ? null : id)
  }

  const save = async () => {
    setSaving(true)
    setMessage(null)
    const id = draft.id || slugify(draft.subject)
    const res = await saveTemplate({ ...draft, id })
    setSaving(false)
    if (res.ok) {
      setDraft((d) => ({ ...d, id: res.id }))
      setEditingId(res.id)
      setMessage({ tone: "ok", text: `Saved "${res.id}".` })
      onChanged()
    } else setMessage({ tone: "error", text: res.error })
  }

  const remove = async (id: string) => {
    if (!confirm(`Delete template "${id}"? Its sent history is kept.`)) return
    const res = await deleteTemplate(id)
    if (res.ok) {
      if (editingId === id) startNew()
      setMessage({ tone: "ok", text: `Deleted "${id}".` })
      onChanged()
    } else setMessage({ tone: "error", text: res.error })
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        <button type="button" onClick={startNew} className={`${primaryBtn} w-full`}>
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          New template
        </button>
        <Card title="Your templates">
          {custom.length === 0 && <p className="text-sm text-muted-foreground">None yet. Write one, or copy a built-in email.</p>}
          <ul className="space-y-2">
            {custom.map((c) => (
              <li key={c.id} className={`rounded-lg border p-2.5 ${editingId === c.id ? "border-foreground/40" : "border-border"}`}>
                <button type="button" onClick={() => load(c.id, false)} className="block w-full text-left">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {c.id}
                    {!c.ready && <Pill tone="amber">Draft</Pill>}
                  </span>
                  <span className="line-clamp-1 text-xs text-muted-foreground">{c.subject}</span>
                </button>
                <div className="mt-2 flex gap-1.5">
                  <button type="button" onClick={() => openSend({ campaignId: c.id, audience: { segment: "all" } })} disabled={!c.ready} className={smallBtn}>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Send
                  </button>
                  <button type="button" onClick={() => remove(c.id)} className={dangerBtn} aria-label={`Delete ${c.id}`}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Built-in emails">
          <ul className="space-y-2">
            {builtIn.map((c) => (
              <li key={c.id} className="rounded-lg border border-border p-2.5">
                <span className="flex items-center gap-2 text-sm font-medium">
                  {c.id}
                  {!c.ready && <Pill tone="amber">Draft</Pill>}
                </span>
                <span className="line-clamp-1 text-xs text-muted-foreground">{c.subject}</span>
                <button type="button" onClick={() => load(c.id, true)} className={`${smallBtn} mt-2`}>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy to edit
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Built-ins live in emails/campaigns/ in the repo.</p>
        </Card>
      </div>

      <Card title={editingId ? `Editing ${editingId}` : "New template"}>
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="text-muted-foreground">Subject</span>
            <input value={draft.subject} onChange={(e) => update({ subject: e.target.value })} className={`${inputClass} mt-1`} maxLength={200} />
          </label>
          <label className="block text-sm">
            <span className="text-muted-foreground">Inbox preview text</span>
            <input value={draft.preheader} onChange={(e) => update({ preheader: e.target.value })} className={`${inputClass} mt-1`} maxLength={200} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-muted-foreground">ID (sent history is tracked per ID)</span>
              <input
                value={draft.id}
                onChange={(e) => update({ id: e.target.value.toLowerCase() })}
                placeholder={slugify(draft.subject) || "e.g. black-friday-2026"}
                disabled={Boolean(editingId)}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label className="block text-sm">
              <span className="text-muted-foreground">Internal notes</span>
              <input value={draft.notes} onChange={(e) => update({ notes: e.target.value })} className={`${inputClass} mt-1`} maxLength={300} />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-muted-foreground">Body</span>
            <textarea
              value={draft.body}
              onChange={(e) => update({ body: e.target.value })}
              rows={22}
              spellCheck
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-[13px] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer">Formatting help</summary>
            <ul className="mt-2 space-y-1 font-mono">
              {data.markdownHelp.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </details>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={draft.ready} onChange={(e) => update({ ready: e.target.checked })} />
            Ready to send (untick to keep it as a draft)
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={save} disabled={saving} className={primaryBtn}>
              {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden="true" />}
              Save template
            </button>
            {editingId && (
              <button type="button" onClick={() => openSend({ campaignId: editingId, audience: { segment: "all" } })} className={smallBtn}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Go to send
              </button>
            )}
          </div>
          {message && <Notice tone={message.tone}>{message.text}</Notice>}
        </div>
      </Card>

      <Card title="Live preview" actions={rendering ? <Spinner /> : <span className="text-xs text-muted-foreground">As &quot;Hi Alex,&quot;</span>}>
        {previewError && (
          <div className="mb-3">
            <Notice tone="error">{previewError}</Notice>
          </div>
        )}
        {html ? <EmailPreview html={html} height={900} /> : <div className="h-40" />}
      </Card>
    </div>
  )
}
