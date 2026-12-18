"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { Download, Mail, Search, ShieldOff, ShieldCheck } from "lucide-react"
import type { AdminCustomer, AdminData } from "./data"
import { setListMembership } from "./actions"
import type { SendIntent } from "./admin-dashboard"
import { Card, Notice, Pill, Spinner, daysSince, fieldClass, formatDate, inputClass, money, smallBtn, primaryBtn } from "./admin-ui"

type Filter = "all" | "new" | "older" | "never-emailed" | "unsubscribed" | "excluded" | "refunded"

const PAGE_SIZE = 25

function csvCell(v: string) {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

export default function CustomersTab({
  data,
  openSend,
  onChanged,
}: {
  data: AdminData
  openSend: (i: SendIntent) => void
  onChanged: () => void
}) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [product, setProduct] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const products = useMemo(() => [...new Set(data.customers.flatMap((c) => c.products))].sort(), [data.customers])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.customers.filter((c) => {
      if (q && !`${c.name} ${c.email} ${c.country}`.toLowerCase().includes(q)) return false
      if (product && !c.products.includes(product)) return false
      const age = daysSince(c.createdAt)
      switch (filter) {
        case "new":
          return age <= data.newCustomerDays
        case "older":
          return age > data.newCustomerDays
        case "never-emailed":
          return c.received.length === 0
        case "unsubscribed":
          return c.unsubscribed
        case "excluded":
          return c.excluded
        case "refunded":
          return c.refunded
        default:
          return true
      }
    })
  }, [data.customers, data.newCustomerDays, query, filter, product])

  const [page, setPage] = useState(0)
  useEffect(() => setPage(0), [query, filter, product])
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRows = rows.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)

  // "Select all" covers every row matching the filter, not just this page.
  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.has(r.email))
  const toggleAll = () => {
    const next = new Set(selected)
    if (allVisibleSelected) rows.forEach((r) => next.delete(r.email))
    else rows.forEach((r) => next.add(r.email))
    setSelected(next)
  }
  const toggle = (email: string) => {
    const next = new Set(selected)
    if (next.has(email)) next.delete(email)
    else next.add(email)
    setSelected(next)
  }

  const bulk = (list: "excluded" | "unsubscribed", member: boolean) => {
    const emails = [...selected]
    if (list === "unsubscribed" && !member && !confirm("Only resubscribe people who asked to hear from you again. Continue?")) return
    startTransition(async () => {
      const res = await setListMembership(list, emails, member)
      if (res.ok) {
        setMessage({ tone: "ok", text: `Updated ${emails.length} customer${emails.length === 1 ? "" : "s"}.` })
        setSelected(new Set())
        onChanged()
      } else setMessage({ tone: "error", text: res.error })
    })
  }

  const exportCsv = () => {
    const header = ["Email", "Name", "Country", "Joined", "Products", "Campaigns received", "Unsubscribed", "Excluded", "Refunded"]
    const lines = rows.map((c) =>
      [c.email, c.name, c.country, c.createdAt, c.products.join("; "), c.received.join("; "), c.unsubscribed, c.excluded, c.refunded]
        .map((v) => csvCell(String(v)))
        .join(",")
    )
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `locksy-customers-${filter}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email or country"
              aria-label="Search customers"
              className={`${inputClass} pl-9`}
            />
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="Filter" className={fieldClass}>
            <option value="all">All customers</option>
            <option value="new">New ({data.newCustomerDays} days)</option>
            <option value="older">Older</option>
            <option value="never-emailed">Never emailed</option>
            <option value="unsubscribed">Unsubscribed</option>
            <option value="excluded">Excluded</option>
            {data.ordersOk && <option value="refunded">Refunded</option>}
          </select>
          {products.length > 0 && (
            <select value={product} onChange={(e) => setProduct(e.target.value)} aria-label="Product" className={fieldClass}>
              <option value="">Any product</option>
              {products.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          )}
          <button type="button" onClick={exportCsv} className={smallBtn}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>

        {!data.ordersOk && (
          <p className="mt-3 text-xs text-muted-foreground">
            Products, revenue and refunds appear when the Polar token also has the <code>orders:read</code> scope.
          </p>
        )}

        {selected.size > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/40 p-3">
            <span className="text-sm font-medium">{selected.size} selected</span>
            <button
              type="button"
              onClick={() => openSend({ audience: { segment: "all", emails: [...selected] } })}
              className={primaryBtn}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email selected
            </button>
            <button type="button" disabled={pending} onClick={() => bulk("excluded", true)} className={smallBtn}>
              <ShieldOff className="h-4 w-4" aria-hidden="true" />
              Exclude
            </button>
            <button type="button" disabled={pending} onClick={() => bulk("excluded", false)} className={smallBtn}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Remove exclusion
            </button>
            <button type="button" disabled={pending} onClick={() => bulk("unsubscribed", true)} className={smallBtn}>
              Mark unsubscribed
            </button>
            <button type="button" onClick={() => setSelected(new Set())} className={smallBtn}>
              Clear
            </button>
            {pending && <Spinner />}
          </div>
        )}
        {message && (
          <div className="mt-3">
            <Notice tone={message.tone}>{message.text}</Notice>
          </div>
        )}
      </Card>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} aria-label={`Select all ${rows.length} matching customers`} />
              </th>
              <th className="px-3 py-2.5 font-medium">Customer</th>
              <th className="px-3 py-2.5 font-medium">Country</th>
              <th className="px-3 py-2.5 font-medium">Joined</th>
              {data.ordersOk && <th className="px-3 py-2.5 font-medium">Purchase</th>}
              <th className="px-3 py-2.5 font-medium">Emails received</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pageRows.map((c) => (
              <CustomerRow key={c.id} c={c} checked={selected.has(c.email)} onToggle={() => toggle(c.email)} newDays={data.newCustomerDays} showOrders={data.ordersOk} />
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-muted-foreground">
                  No customers match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {rows.length === 0
            ? "0 results"
            : `${currentPage * PAGE_SIZE + 1}–${Math.min(rows.length, (currentPage + 1) * PAGE_SIZE)} of ${rows.length}`}
          {rows.length !== data.customers.length && ` (filtered from ${data.customers.length})`}
        </span>
        <span className="flex items-center gap-2">
          <button type="button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 0} className={smallBtn}>
            Previous
          </button>
          <span>
            Page {currentPage + 1} of {pageCount}
          </span>
          <button type="button" onClick={() => setPage(currentPage + 1)} disabled={currentPage >= pageCount - 1} className={smallBtn}>
            Next
          </button>
        </span>
      </div>
    </div>
  )
}

function CustomerRow({
  c,
  checked,
  onToggle,
  newDays,
  showOrders,
}: {
  c: AdminCustomer
  checked: boolean
  onToggle: () => void
  newDays: number
  showOrders: boolean
}) {
  const age = daysSince(c.createdAt)
  return (
    <tr className={checked ? "bg-muted/30" : ""}>
      <td className="px-3 py-2.5">
        <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Select ${c.email}`} />
      </td>
      <td className="px-3 py-2.5">
        <div className="font-medium">{c.name || "—"}</div>
        <div className="text-xs text-muted-foreground">{c.email}</div>
      </td>
      <td className="px-3 py-2.5 text-muted-foreground">{c.country || "—"}</td>
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">{formatDate(c.createdAt)}</span>
          {age <= newDays && <Pill tone="blue">New</Pill>}
        </div>
      </td>
      {showOrders && (
        <td className="px-3 py-2.5 text-muted-foreground">
          <div>{c.products.join(", ") || "—"}</div>
          {c.paidCents !== null && <div className="text-xs">{money(c.paidCents)}</div>}
        </td>
      )}
      <td className="px-3 py-2.5">
        <div className="flex flex-wrap gap-1">
          {c.received.length === 0 ? <span className="text-muted-foreground">None</span> : c.received.map((id) => <Pill key={id}>{id}</Pill>)}
        </div>
      </td>
      <td className="px-3 py-2.5">
        <div className="flex flex-wrap gap-1">
          {c.unsubscribed && <Pill tone="red">Unsubscribed</Pill>}
          {c.excluded && <Pill tone="amber">Excluded</Pill>}
          {c.refunded && <Pill tone="amber">Refunded</Pill>}
          {!c.unsubscribed && !c.excluded && !c.refunded && <Pill tone="green">Reachable</Pill>}
        </div>
      </td>
    </tr>
  )
}
