"use client"

import { useEffect, useMemo, useState } from "react"
import { FlaskConical, Send, X } from "lucide-react"
import type { AdminData } from "./data"
import { estimateAudience, previewCampaign, sendNextBatch, sendTest, type Audience } from "./actions"
import type { SendIntent } from "./admin-dashboard"
import { Card, EmailPreview, Notice, Pill, Spinner, fieldClass, inputClass, primaryBtn, smallBtn } from "./admin-ui"

type Estimate = { count: number; stats: Record<string, number>; sample: string[] }

export default function SendTab({
  data,
  intent,
  setIntent,
  onChanged,
}: {
  data: AdminData
  intent: SendIntent
  setIntent: (i: SendIntent) => void
  onChanged: () => void
}) {
  const ready = data.campaigns.filter((c) => c.ready)
  const campaignId = intent.campaignId && data.campaigns.some((c) => c.id === intent.campaignId) ? intent.campaignId : ready[0]?.id || ""
  const campaign = data.campaigns.find((c) => c.id === campaignId)
  const audience = intent.audience
  const products = useMemo(() => [...new Set(data.customers.flatMap((c) => c.products))].sort(), [data.customers])

  const setAudience = (patch: Partial<Audience>) => setIntent({ campaignId, audience: { ...audience, ...patch } })

  const [estimate, setEstimate] = useState<Estimate | null>(null)
  const [estimating, setEstimating] = useState(false)
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null)
  const [testTo, setTestTo] = useState("")
  const [testing, setTesting] = useState(false)
  const [cap, setCap] = useState(100)
  const [confirmText, setConfirmText] = useState("")
  const [confirming, setConfirming] = useState(false)
  const [progress, setProgress] = useState<{ sent: number; running: boolean } | null>(null)
  const [message, setMessage] = useState<{ tone: "ok" | "error" | "info"; text: string } | null>(null)

  useEffect(() => {
    setTestTo(localStorage.getItem("locksy-admin-test-email") || "")
  }, [])

  const audienceKey = JSON.stringify(audience)
  useEffect(() => {
    if (!campaignId) return
    let cancelled = false
    setEstimating(true)
    estimateAudience(campaignId, audience).then((res) => {
      if (cancelled) return
      setEstimating(false)
      if (res.ok) setEstimate({ count: res.count, stats: res.stats, sample: res.sample })
      else {
        setEstimate(null)
        setMessage({ tone: "error", text: res.error })
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId, audienceKey, progress?.running])

  useEffect(() => {
    if (!campaignId) return
    let cancelled = false
    setPreview(null)
    previewCampaign(campaignId).then((res) => {
      if (!cancelled && res.ok) setPreview({ subject: res.subject, html: res.html })
    })
    return () => {
      cancelled = true
    }
  }, [campaignId])

  const runTest = async () => {
    setTesting(true)
    setMessage(null)
    localStorage.setItem("locksy-admin-test-email", testTo)
    const res = await sendTest(campaignId, testTo)
    setTesting(false)
    setMessage(res.ok ? { tone: "ok", text: `Test sent to ${testTo}. Check the inbox and the spam folder.` } : { tone: "error", text: res.error })
  }

  const runSend = async () => {
    setConfirming(false)
    setConfirmText("")
    setMessage(null)
    let total = 0
    setProgress({ sent: 0, running: true })
    try {
      while (total < cap) {
        const res = await sendNextBatch(campaignId, audience, Math.min(100, cap - total))
        if (!res.ok) {
          setMessage({ tone: "error", text: `Stopped after ${total}: ${res.error}` })
          break
        }
        total += res.sent
        setProgress({ sent: total, running: true })
        if (res.quotaReached) {
          setMessage({ tone: "info", text: `Resend's daily limit was reached after ${total} emails. Send again tomorrow; already-sent people are skipped.` })
          break
        }
        if (res.remaining === 0 || res.sent === 0) {
          setMessage({ tone: "ok", text: `Done. Sent ${total} email${total === 1 ? "" : "s"}.` })
          break
        }
        if (total >= cap) {
          setMessage({ tone: "info", text: `Sent ${total} (run limit). ${res.remaining} still to send; run again to continue.` })
        }
      }
    } finally {
      setProgress({ sent: total, running: false })
      onChanged()
    }
  }

  if (!campaign) return <Notice tone="info">No campaigns are ready to send.</Notice>

  const toSend = Math.min(estimate?.count ?? 0, cap)
  const selectedMode = Boolean(audience.emails?.length)

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-5">
        <Card title="1. Campaign">
          <select
            value={campaignId}
            onChange={(e) => setIntent({ campaignId: e.target.value, audience })}
            aria-label="Campaign"
            className={inputClass}
          >
            {data.campaigns.map((c) => (
              <option key={c.id} value={c.id} disabled={!c.ready}>
                {c.id}
                {c.custom ? " (custom)" : ""}
                {!c.ready ? " (draft)" : ""} · {c.sentCount} sent
              </option>
            ))}
          </select>
          <p className="mt-2 text-sm text-foreground">{campaign.subject}</p>
          {campaign.notes && <p className="mt-1 text-xs text-muted-foreground">{campaign.notes}</p>}
        </Card>

        <Card title="2. Audience">
          {selectedMode ? (
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="blue">{audience.emails!.length} selected customers</Pill>
              <button type="button" onClick={() => setAudience({ emails: undefined })} className={smallBtn}>
                <X className="h-4 w-4" aria-hidden="true" />
                Use a segment instead
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <select value={audience.segment} onChange={(e) => setAudience({ segment: e.target.value })} aria-label="Segment" className={inputClass}>
                {data.segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              {(audience.segment === "new" || audience.segment === "older") && (
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  &quot;New&quot; means joined within
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={audience.days ?? data.newCustomerDays}
                    onChange={(e) => setAudience({ days: Number(e.target.value) })}
                    className={`${fieldClass} w-20`}
                  />
                  days
                </label>
              )}
              {products.length > 0 && (
                <select value={audience.product || ""} onChange={(e) => setAudience({ product: e.target.value || undefined })} aria-label="Product" className={inputClass}>
                  <option value="">Any product</option>
                  {products.map((p) => (
                    <option key={p} value={p}>
                      Bought {p}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
          {data.ordersOk && (
            <label className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={Boolean(audience.includeRefunded)} onChange={(e) => setAudience({ includeRefunded: e.target.checked })} />
              Include refunded customers
            </label>
          )}

          <div className="mt-4 rounded-xl border border-border bg-muted/30 p-3 text-sm">
            {estimating || !estimate ? (
              <span className="flex items-center gap-2 text-muted-foreground">
                <Spinner /> Counting recipients…
              </span>
            ) : (
              <>
                <p>
                  <span className="text-2xl font-semibold tabular-nums">{estimate.count}</span>{" "}
                  <span className="text-muted-foreground">will receive this</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Matched {estimate.stats.matched} · already sent {estimate.stats.alreadySent} · unsubscribed {estimate.stats.unsubscribed} · excluded{" "}
                  {estimate.stats.excluded}
                  {data.ordersOk ? ` · refunded ${estimate.stats.refunded}` : ""}
                </p>
                {estimate.sample.length > 0 && (
                  <p className="mt-2 truncate text-xs text-muted-foreground">
                    {estimate.sample.join(", ")}
                    {estimate.count > estimate.sample.length ? "…" : ""}
                  </p>
                )}
              </>
            )}
          </div>
        </Card>

        <Card title="3. Test, then send">
          <div className="flex flex-wrap gap-2">
            <input
              type="email"
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              placeholder="you@example.com"
              aria-label="Test email address"
              className={`${fieldClass} min-w-[200px] flex-1`}
            />
            <button type="button" onClick={runTest} disabled={testing || !testTo || !data.canSend} className={smallBtn}>
              {testing ? <Spinner /> : <FlaskConical className="h-4 w-4" aria-hidden="true" />}
              Send test
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <label htmlFor="send-cap">Send at most</label>
            <input
              id="send-cap"
              type="number"
              min={1}
              max={5000}
              value={cap}
              onChange={(e) => setCap(Math.max(1, Number(e.target.value) || 1))}
              className={`${fieldClass} w-24`}
            />
            <span>this run (Resend free plan: 100/day)</span>
          </div>

          {!data.canSend && (
            <div className="mt-4">
              <Notice tone="info">Sending is off until setup is finished. See the Overview tab.</Notice>
            </div>
          )}

          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={!data.canSend || progress?.running || estimating || toSend === 0}
              className={`${primaryBtn} mt-4 w-full`}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send to {toSend} customer{toSend === 1 ? "" : "s"}
            </button>
          ) : (
            <div className="mt-4 space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <p className="text-sm text-amber-200">
                This emails {toSend} real customer{toSend === 1 ? "" : "s"} and can&apos;t be undone. Type <strong>{toSend}</strong> to confirm.
              </p>
              <div className="flex gap-2">
                <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} aria-label="Confirmation" className={inputClass} autoFocus />
                <button type="button" onClick={runSend} disabled={confirmText.trim() !== String(toSend)} className={primaryBtn}>
                  Confirm
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={smallBtn}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {progress && (
            <p className="mt-3 flex items-center gap-2 text-sm">
              {progress.running && <Spinner />}
              Sent {progress.sent}
              {progress.running ? "…" : ""}
            </p>
          )}
          {message && (
            <div className="mt-3">
              <Notice tone={message.tone}>{message.text}</Notice>
            </div>
          )}
        </Card>
      </div>

      <Card title="Preview" actions={<span className="text-xs text-muted-foreground">Shown as &quot;Hi Alex,&quot;</span>}>
        {preview ? (
          <>
            <p className="mb-3 text-sm">
              <span className="text-muted-foreground">Subject:</span> {preview.subject}
            </p>
            <EmailPreview html={preview.html} />
          </>
        ) : (
          <div className="flex h-40 items-center justify-center text-muted-foreground">
            <Spinner />
          </div>
        )}
      </Card>
    </div>
  )
}
