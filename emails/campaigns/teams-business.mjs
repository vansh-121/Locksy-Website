/**
 * Team & Business licenses announcement.
 *
 * NOT READY: the released extension (3.7.5 on main) has no multi-seat licensing.
 * Team/Business keys (licenseDeviceLimit) only exist on feat/v3.8.0 in
 * D:\Locksy Extension. Set ready: true once 3.8.0 is live in the Chrome, Edge
 * and Firefox stores AND NEXT_PUBLIC_POLAR_TEAM/BUSINESS_CHECKOUT_URL are set on
 * Vercel (otherwise /checkout?plan=team falls back to the enquiry form).
 *
 * Prices mirror lib/pro.ts (TEAM_PRICE, BUSINESS_PRICE). Update both together.
 */
export default {
  id: "teams-business",
  ready: false,
  subject: "Locksy for your whole office: one key for 15 or 50 devices",
  preheader: "Team and Business licenses are here. One-time payment, every Pro feature on every seat.",
  notes: "Blocked until Locksy 3.8.0 (multi-seat licensing) is published and the Polar Team/Business checkout URLs are set.",

  blocks: ({ greeting, site }) => [
    { type: "p", text: greeting },
    {
      type: "p",
      text: "Your Pro license covers up to 5 devices. If you'd like Locksy on more machines, for a small office, a clinic front desk or a shared computer lab, there are now two bigger licenses, both one-time payments like Pro.",
    },
    {
      type: "feature",
      title: "Locksy Team: $12.99 one-time",
      text: "One license key for up to 15 devices. That's less than buying three Pro licenses ($14.97).",
    },
    {
      type: "feature",
      title: "Locksy Business: $29.99 one-time",
      text: "One license key for up to 50 devices, about $0.60 per device.",
    },
    {
      type: "feature",
      title: "Enterprise: more than 50 devices",
      text: `Custom seat counts, invoice or purchase order billing and security reviews. [Request a quote](${site}/enterprise#inquiry).`,
    },
    { type: "h2", text: "How it works" },
    {
      type: "list",
      items: [
        "It's the same Locksy extension from the Chrome, Edge and Firefox stores. Each person enters the shared license key.",
        "Every seat gets the full Pro feature set.",
        "Passwords and lock rules stay on each device. Unlocking one computer never unlocks another.",
        "Device Manager shows which seats are in use and lets you free one when hardware is replaced.",
      ],
    },
    { type: "button", label: "Get Locksy Team", href: `${site}/checkout?plan=team` },
    {
      type: "p",
      text: `Need 50 devices? [Get Locksy Business](${site}/checkout?plan=business). Not sure which fits? [Compare the plans](${site}/enterprise#plans).`,
    },
    {
      type: "note",
      text: "Your current Pro license keeps working as it is. Nothing changes unless you buy a Team or Business key.",
    },
  ],
}
