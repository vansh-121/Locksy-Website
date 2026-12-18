import "server-only"
import {
  NEW_CUSTOMER_DAYS,
  SEGMENTS,
  fetchCustomers,
  getConfig,
  loadCampaigns,
  loadState,
  setupChecklist,
} from "@/lib/email/engine.mjs"
import { MARKDOWN_HELP } from "@/lib/email/markdown.mjs"
import { getActivity } from "@/lib/email/store.mjs"

export interface AdminCustomer {
  id: string
  email: string
  name: string
  firstName: string | null
  country: string
  createdAt: string
  products: string[]
  paidCents: number | null
  refunded: boolean
  unsubscribed: boolean
  excluded: boolean
  received: string[]
}

export interface AdminCampaign {
  id: string
  subject: string
  preheader: string
  notes: string
  ready: boolean
  custom: boolean
  body: string | null
  sentCount: number
}

export interface AdminActivity {
  at: string
  type: string
  campaignId?: string
  count?: number
  to?: string
  source?: string
  detail?: string
}

export interface AdminData {
  checklist: { key: string; ok: boolean; help: string }[]
  canSend: boolean
  customers: AdminCustomer[]
  customersError: string
  ordersOk: boolean
  ordersReason: string
  campaigns: AdminCampaign[]
  activity: AdminActivity[]
  unsubscribed: string[]
  excluded: string[]
  segments: { id: string; label: string }[]
  newCustomerDays: number
  markdownHelp: string[]
  siteUrl: string
}

type CustomerResult = Awaited<ReturnType<typeof fetchCustomers>>
let customerCache: { at: number; data: CustomerResult } | null = null
const CACHE_MS = 60_000

/** Polar customers, cached for a minute so sending in batches doesn't refetch every time. */
export async function getCustomers(force = false): Promise<CustomerResult> {
  if (!force && customerCache && Date.now() - customerCache.at < CACHE_MS) return customerCache.data
  const data = await fetchCustomers(getConfig())
  customerCache = { at: Date.now(), data }
  return data
}

export async function loadAdminData(): Promise<AdminData> {
  const cfg = getConfig()
  const checklist = setupChecklist(cfg)
  const campaigns = await loadCampaigns()
  const ids = campaigns.map((c) => c.id)

  let customersResult: CustomerResult | null = null
  let customersError = ""
  try {
    customersResult = await getCustomers(true)
  } catch (err) {
    customersError = err instanceof Error ? err.message : String(err)
  }

  const state = cfg.storeReady
    ? await loadState(ids)
    : { unsubscribed: new Set<string>(), excluded: new Set<string>(), sent: {} as Record<string, Record<string, string>> }
  const activity = cfg.storeReady ? ((await getActivity(60)) as AdminActivity[]) : []

  const receivedBy: Record<string, string[]> = {}
  for (const [campaignId, map] of Object.entries(state.sent)) {
    for (const email of Object.keys(map)) (receivedBy[email] ||= []).push(campaignId)
  }

  const customers: AdminCustomer[] = (customersResult?.customers || []).map((c) => ({
    ...c,
    unsubscribed: state.unsubscribed.has(c.email),
    excluded: state.excluded.has(c.email),
    received: receivedBy[c.email] || [],
  }))

  return {
    checklist,
    canSend: checklist.filter((c) => c.key !== "EMAIL_POSTAL_ADDRESS").every((c) => c.ok),
    customers,
    customersError,
    ordersOk: customersResult?.ordersOk ?? false,
    ordersReason: customersResult?.ordersReason ?? "",
    campaigns: campaigns.map((c) => ({
      id: c.id,
      subject: c.subject,
      preheader: c.preheader || "",
      notes: c.notes || "",
      ready: c.ready !== false,
      custom: Boolean(c.custom),
      body: "body" in c ? String(c.body) : null,
      sentCount: Object.keys((state.sent as Record<string, Record<string, string>>)[c.id] || {}).length,
    })),
    activity,
    unsubscribed: [...state.unsubscribed].sort(),
    excluded: [...state.excluded].sort(),
    segments: SEGMENTS,
    newCustomerDays: NEW_CUSTOMER_DAYS,
    markdownHelp: MARKDOWN_HELP,
    siteUrl: cfg.siteUrl,
  }
}
