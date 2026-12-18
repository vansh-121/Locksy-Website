export const ENTERPRISE_FAQ = [
  {
    question: "How does one Team or Business license key work across 15 or 50 devices?",
    answer:
      "You receive a single multi-seat license key. Each browser installation activates against that key and claims 1 seat (e.g., 1 of 15 devices or 1 of 50 devices). Anyone with the key can view active devices and release old or replaced machines directly from the extension's built-in Device Manager.",
  },
  {
    question: "Are passwords or locked domains synced across devices today?",
    answer:
      "Not yet—and we prefer to be completely transparent upfront. From v3.8.0, one license key covers all 15–50+ devices while passwords, domain locks, and timers remain stored locally per browser profile. Encrypted .locksy team config export/import and Managed Policies (Google Workspace, Microsoft Intune, GPO) are planned for our Phase 2 roadmap.",
  },
  {
    question: "If one employee unlocks a tab, does it unlock tabs on other employees' computers?",
    answer:
      "No. Even when teams share a license key or (in Phase 2) deploy a shared policy, unlock sessions are always isolated per device. Unlocking one workstation never unlocks another employee's browser.",
  },
  {
    question: "Do we need to install a separate Enterprise version of the extension?",
    answer:
      "No. Locksy uses a single extension across Chrome, Edge, Firefox, Brave, Opera, Vivaldi, and Arc. Activating a Team, Business, or Enterprise key unlocks your multi-seat allowance on the standard store build—no private CRX hosting required.",
  },
  {
    question: "Can we pay via invoice, purchase order (PO), or annual billing?",
    answer:
      "Yes. Team (15 devices) and Business (50 devices) can be purchased as a one-time payment via Polar.sh (which generates VAT/tax receipts automatically), or you can request an invoice/PO via the inquiry form below. Enterprise (50+ devices) supports annual invoicing and purchase orders.",
  },
  {
    question: "What happens when an employee leaves or switches laptops?",
    answer:
      "Open the Locksy popup → Settings → Pro → Device Manager on any licensed browser to release the old machine's seat immediately, then activate the replacement laptop with the same license key.",
  },
  {
    question: "Can I upgrade from Pro (5 devices) to Team (15) or Business (50) later without losing my settings?",
    answer:
      "Yes. Open the Locksy popup → Pro/Team tab → Scale or switch plan → Switch key, paste your new Team, Business, or Enterprise key, and click Switch. Locksy activates the new key in place, keeps all your locked domains, themes, and schedules intact, and automatically releases your old device slot.",
  },
]
