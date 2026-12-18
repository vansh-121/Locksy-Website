"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Activity, FileText, LogOut, Mail, RefreshCw, ShieldOff, Users, LayoutDashboard } from "lucide-react"
import type { AdminData } from "./data"
import type { Audience } from "./actions"
import { logoutAction } from "./actions"
import { Card, Notice, Pill, Stat, daysSince, formatDateTime, money, smallBtn, primaryBtn } from "./admin-ui"
import CustomersTab from "./customers-tab"
import SendTab from "./send-tab"
import TemplatesTab from "./templates-tab"
import { ActivityTab, ListsTab } from "./lists-tab"

export type TabId = "overview" | "customers" | "send" | "templates" | "lists" | "activity"

export interface SendIntent {
  campaignId?: string
  audience: Audience
}

const TABS: { id: TabId; label: string; icon: typeof Users }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "customers", label: "Customers", icon: Users },
  { id: "send", label: "Send", icon: Mail },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "lists", label: "Suppression", icon: ShieldOff },
  { id: "activity", label: "Activity", icon: Activity },
]

export default function AdminDashboard({ data }: { data: AdminData }) {
  const router = useRouter()
  const [tab, setTab] = useState<TabId>("overview")
  const [intent, setIntent] = useState<SendIntent>({ campaignId: undefined, audience: { segment: "all" } })
  const [refreshing, startRefresh] = useTransition()

  const refresh = () => startRefresh(() => router.refresh())
  const openSend = (next: SendIntent) => {
    setIntent(next)
    setTab("send")
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Locksy admin</p>
          <h1 className="text-xl font-semibold">Customers &amp; email</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={refresh} disabled={refreshing} className={smallBtn}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
          <form action={logoutAction}>
            <button type="submit" className={smallBtn}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </header>

      <nav className="mt-5 flex gap-1 overflow-x-auto border-b border-border" aria-label="Admin sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={tab === id ? "page" : undefined}
            className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              tab === id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {data.customersError && (
          <div className="mb-4">
            <Notice tone="error">Couldn&apos;t load customers from Polar: {data.customersError}</Notice>
          </div>
        )}
        {tab === "overview" && <Overview data={data} openSend={openSend} goTo={setTab} />}
        {tab === "customers" && <CustomersTab data={data} openSend={openSend} onChanged={refresh} />}
        {tab === "send" && <SendTab data={data} intent={intent} setIntent={setIntent} onChanged={refresh} />}
        {tab === "templates" && <TemplatesTab data={data} onChanged={refresh} openSend={openSend} />}
        {tab === "lists" && <ListsTab data={data} onChanged={refresh} />}
        {tab === "activity" && <ActivityTab data={data} />}
      </div>
    </div>
  )
}

function Overview({ data, openSend, goTo }: { data: AdminData; openSend: (i: SendIntent) => void; goTo: (t: TabId) => void }) {
  const stats = useMemo(() => {
    const c = data.customers
    const reachable = c.filter((x) => !x.unsubscribed && !x.excluded)
    const isNew = (x: (typeof c)[number]) => daysSince(x.createdAt) <= data.newCustomerDays
    const newOnes = c.filter(isNew)
    const welcomePending = reachable.filter((x) => isNew(x) && !x.received.includes("welcome"))
    const paid = c.reduce((sum, x) => sum + (x.paidCents || 0), 0)

    const months: { key: string; label: string; count: number }[] = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString(undefined, { month: "short" }), count: 0 })
    }
    for (const x of c) {
      const d = new Date(x.createdAt)
      const m = months.find((mm) => mm.key === `${d.getFullYear()}-${d.getMonth()}`)
      if (m) m.count++
    }
    return {
      total: c.length,
      reachable: reachable.length,
      new7: c.filter((x) => daysSince(x.createdAt) <= 7).length,
      newN: newOnes.length,
      emailed: c.filter((x) => x.received.length > 0).length,
      welcomePending: welcomePending.length,
      paid,
      months,
      maxMonth: Math.max(1, ...months.map((m) => m.count)),
    }
  }, [data])

  const missing = data.checklist.filter((c) => !c.ok)

  return (
    <div className="space-y-5">
      {missing.length > 0 && (
        <Card title="Finish setup">
          <p className="mb-3 text-sm text-muted-foreground">
            Add these to <code>.env.local</code> and to Vercel (Project → Settings → Environment Variables), then redeploy.
          </p>
          <ul className="space-y-2">
            {data.checklist.map((c) => (
              <li key={c.key} className="flex flex-wrap items-center gap-2 text-sm">
                <Pill tone={c.ok ? "green" : "amber"}>{c.ok ? "Set" : "Missing"}</Pill>
                <code className="text-foreground">{c.key}</code>
                <span className="text-muted-foreground">{c.help}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Stat label="Customers" value={stats.total} />
        <Stat label="New this week" value={stats.new7} />
        <Stat label={`New (${data.newCustomerDays} days)`} value={stats.newN} />
        <Stat label="Reachable" value={stats.reachable} hint="Not unsubscribed or excluded" />
        <Stat label="Emailed at least once" value={stats.emailed} />
        {data.ordersOk ? (
          <Stat label="Revenue (gross)" value={money(stats.paid)} hint="From Polar orders" />
        ) : (
          <Stat label="Unsubscribed" value={data.unsubscribed.length} />
        )}
      </div>

      {stats.welcomePending > 0 && (
        <Notice tone="info">
          <span className="text-foreground">
            {stats.welcomePending} new customer{stats.welcomePending === 1 ? " hasn't" : "s haven't"} had the welcome email yet.
          </span>{" "}
          <button
            type="button"
            onClick={() => openSend({ campaignId: "welcome", audience: { segment: "new", days: data.newCustomerDays } })}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Send welcome email →
          </button>
        </Notice>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="New customers per month">
          <div className="flex gap-3">
            {stats.months.map((m) => (
              <div key={m.key} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs tabular-nums text-muted-foreground">{m.count}</span>
                <div className="flex h-36 w-full items-end">
                  <div
                    className="w-full rounded-md bg-sky-500/70"
                    style={{ height: `${Math.max(2, Math.round((m.count / stats.maxMonth) * 144))}px` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground">{m.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Campaigns"
          actions={
            <button type="button" onClick={() => goTo("templates")} className={smallBtn}>
              Manage templates
            </button>
          }
        >
          <ul className="space-y-3">
            {data.campaigns.map((c) => {
              const pct = stats.reachable ? Math.min(100, Math.round((c.sentCount / stats.reachable) * 100)) : 0
              return (
                <li key={c.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{c.id}</span>
                      {c.custom && <Pill tone="blue">Custom</Pill>}
                      {!c.ready && <Pill tone="amber">Draft</Pill>}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="tabular-nums text-muted-foreground">
                        {c.sentCount} sent · {pct}%
                      </span>
                      {c.ready && (
                        <button type="button" onClick={() => openSend({ campaignId: c.id, audience: { segment: "all" } })} className={primaryBtn}>
                          Send
                        </button>
                      )}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-muted">
                    <div className="h-1.5 rounded-full bg-emerald-500/70" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <Card
        title="Newest customers"
        actions={
          <button type="button" onClick={() => goTo("customers")} className={smallBtn}>
            All customers
          </button>
        }
      >
        <ul className="divide-y divide-border">
          {data.customers.slice(0, 6).map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="font-medium">{c.name || c.email}</span>
                <span className="ml-2 text-muted-foreground">{c.email}</span>
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                {c.country && <span>{c.country}</span>}
                <span>{formatDateTime(c.createdAt)}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
