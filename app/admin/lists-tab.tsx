"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"
import type { AdminData } from "./data"
import { setListMembership } from "./actions"
import { Card, Notice, Pill, Spinner, formatDateTime, inputClass, smallBtn } from "./admin-ui"

function ListEditor({
  title,
  description,
  list,
  emails,
  onChanged,
  removeWarning,
}: {
  title: string
  description: string
  list: "excluded" | "unsubscribed"
  emails: string[]
  onChanged: () => void
  removeWarning?: string
}) {
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null)

  const run = async (values: string[], member: boolean) => {
    if (!member && removeWarning && !confirm(removeWarning)) return
    setBusy(true)
    const res = await setListMembership(list, values, member)
    setBusy(false)
    if (res.ok) {
      setMessage({ tone: "ok", text: member ? `Added ${res.changed}.` : `Removed ${res.changed}.` })
      if (member) setInput("")
      onChanged()
    } else setMessage({ tone: "error", text: res.error })
  }

  return (
    <Card title={`${title} (${emails.length})`}>
      <p className="mb-3 text-sm text-muted-foreground">{description}</p>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="email@example.com, another@example.com"
          aria-label={`Add to ${title}`}
          className={inputClass}
        />
        <button type="button" disabled={busy || !input.trim()} onClick={() => run(input.split(/[\s,;]+/).filter(Boolean), true)} className={smallBtn}>
          {busy ? <Spinner /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          Add
        </button>
      </div>
      {message && (
        <div className="mt-3">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}
      <ul className="mt-4 max-h-[420px] divide-y divide-border overflow-y-auto">
        {emails.map((e) => (
          <li key={e} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="truncate">{e}</span>
            <button type="button" onClick={() => run([e], false)} disabled={busy} className={smallBtn} aria-label={`Remove ${e}`}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
        {emails.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Empty</li>}
      </ul>
    </Card>
  )
}

export function ListsTab({ data, onChanged }: { data: AdminData; onChanged: () => void }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <ListEditor
        title="Excluded"
        description="Never emailed by any campaign. Use it for your own and test accounts."
        list="excluded"
        emails={data.excluded}
        onChanged={onChanged}
      />
      <ListEditor
        title="Unsubscribed"
        description="People who clicked unsubscribe or asked to stop. Add anyone who replies asking to be removed."
        list="unsubscribed"
        emails={data.unsubscribed}
        onChanged={onChanged}
        removeWarning="Only resubscribe someone who asked to hear from you again. Continue?"
      />
    </div>
  )
}

const ACTIVITY_LABEL: Record<string, string> = {
  send: "Sent campaign",
  test: "Test email",
  "template-created": "Template created",
  "template-updated": "Template updated",
  "template-deleted": "Template deleted",
  "excluded-add": "Excluded",
  "excluded-remove": "Exclusion removed",
  "unsubscribed-add": "Marked unsubscribed",
  "unsubscribed-remove": "Resubscribed",
}

export function ActivityTab({ data }: { data: AdminData }) {
  return (
    <Card title="Recent activity">
      {data.activity.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {data.activity.map((a, i) => (
            <li key={`${a.at}-${i}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{ACTIVITY_LABEL[a.type] || a.type}</span>
                {a.campaignId && <Pill>{a.campaignId}</Pill>}
                {typeof a.count === "number" && <span className="text-muted-foreground">{a.count} address{a.count === 1 ? "" : "es"}</span>}
                {a.to && <span className="text-muted-foreground">to {a.to}</span>}
                {a.source === "cli" && <Pill tone="blue">CLI</Pill>}
              </span>
              <span className="text-muted-foreground">{formatDateTime(a.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
