/**
 * Welcome / setup email for new Pro buyers. Activation steps match
 * app/success (Activate License → paste key → Activate, up to 5 devices).
 */
export default {
  id: "welcome",
  ready: true,
  subject: "Getting the most out of Locksy Pro in 5 minutes",
  preheader: "Activate your key, save your recovery key and lock your first sites.",
  notes: "For new customers. Use the New customers segment in the admin panel.",

  blocks: ({ greeting, site }) => [
    { type: "p", text: greeting },
    {
      type: "p",
      text: "Thanks for buying Locksy Pro. Here's a five-minute setup that covers the things people most often miss.",
    },
    {
      type: "feature",
      title: "1. Activate your license",
      text: "Polar emailed your license key with your receipt. Open the Locksy popup, click **Activate License** (or Settings → License), paste the key and click Activate. One key works on up to 5 devices.",
    },
    {
      type: "feature",
      title: "2. Save your Master Recovery Key",
      text: "It's a 16-character key that resets a forgotten password, fully offline. Locksy only keeps a salted hash of your password on your device, so this key is the only way back in.",
    },
    {
      type: "feature",
      title: "3. Lock your sensitive sites",
      text: `Add domain locks for email, banking, WhatsApp Web or anything you don't want on screen when someone walks past. [WhatsApp Web walkthrough](${site}/blog/how-to-password-protect-whatsapp-web-in-chrome).`,
    },
    {
      type: "feature",
      title: "4. Turn on fingerprint or face unlock",
      text: `Use Touch ID or Windows Hello instead of typing your password, with no daily limit on Pro. [Touch ID setup guide](${site}/blog/how-to-password-protect-browser-tabs-on-mac-touch-id).`,
    },
    {
      type: "feature",
      title: "5. Switch on Startup Lock",
      text: "Tabs your browser restores after a restart are locked straight away.",
    },
    { type: "button", label: "Open the full Locksy guide", href: `${site}/guide` },
    {
      type: "p",
      text: "If anything doesn't work, reply to this email. It comes straight to me.",
    },
  ],
}
