/**
 * Fetches every customer from the Polar API, so campaigns always use the
 * current list without a manual CSV export.
 * https://polar.sh/docs/api-reference/customers/list
 *
 * Needs an Organization Access Token with only the `customers:read` scope
 * (Polar dashboard > Settings > Developers), in POLAR_ACCESS_TOKEN.
 *
 * Returns rows shaped like the Polar CSV export, so the rest of the sender
 * treats both sources the same way.
 */
const API = {
  production: "https://api.polar.sh",
  sandbox: "https://sandbox-api.polar.sh",
}

/**
 * Orders grouped by customer id: which products they bought, amount paid and
 * whether it was refunded. Needs the `orders:read` scope; returns
 * { ok: false } instead of throwing when the token doesn't have it, so the
 * panel still works with a customers-only token.
 * https://polar.sh/docs/api-reference/orders/list
 */
export async function fetchPolarOrdersByCustomer({ token, server = "production" }) {
  const base = API[server] || API.production
  const byCustomer = {}
  let page = 1
  let maxPage = 1

  do {
    const url = new URL("/v1/orders/", base)
    url.searchParams.set("page", String(page))
    url.searchParams.set("limit", "100")
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    })
    if (res.status === 401 || res.status === 403) return { ok: false, reason: "Token lacks orders:read scope", byCustomer: {} }
    if (!res.ok) return { ok: false, reason: `Polar orders API ${res.status}`, byCustomer: {} }

    const data = await res.json()
    for (const o of data.items || []) {
      if (!o.customer_id) continue
      const entry = (byCustomer[o.customer_id] ||= { products: [], paidCents: 0, refundedCents: 0, orders: 0, currency: o.currency || "usd" })
      const name = o.product?.name || o.description || "Unknown product"
      if (!entry.products.includes(name)) entry.products.push(name)
      entry.paidCents += o.total_amount || 0
      entry.refundedCents += (o.refunded_amount || 0) + (o.refunded_tax_amount || 0)
      entry.orders++
    }
    maxPage = data.pagination?.max_page ?? 1
    page++
  } while (page <= maxPage)

  return { ok: true, byCustomer }
}

export async function fetchPolarCustomers({ token, server = "production" }) {
  const base = API[server] || API.production
  const rows = []
  let page = 1
  let maxPage = 1

  do {
    const url = new URL("/v1/customers/", base)
    url.searchParams.set("page", String(page))
    url.searchParams.set("limit", "100")
    url.searchParams.set("sorting", "created_at")

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    })
    if (!res.ok) {
      const body = await res.text().catch(() => "")
      const hint =
        res.status === 401 || res.status === 403
          ? " Check POLAR_ACCESS_TOKEN is an Organization Access Token with the customers:read scope."
          : ""
      throw new Error(`Polar API ${res.status} on page ${page}.${hint} ${body.slice(0, 200)}`)
    }
    const data = await res.json()
    for (const c of data.items || []) {
      if (c.deleted_at || !c.email) continue
      rows.push({
        ID: c.id,
        Email: c.email,
        Name: c.name || c.billing_name || "",
        "Created At": c.created_at || "",
        "Billing Address Country": c.billing_address?.country || "",
      })
    }
    maxPage = data.pagination?.max_page ?? 1
    page++
  } while (page <= maxPage)

  return rows
}
