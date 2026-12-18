/**
 * What's new: everything shipped from 3.5.0 to 3.7.5.
 * Source: docs/CHANGELOG.md in D:\Locksy Extension and lib/changelog.ts.
 */
export default {
  id: "whats-new-3-7-5",
  ready: true,
  subject: "What's new in Locksy: Screen Share Shield, themes and a fresh look",
  preheader: "Everything added to Locksy Pro in the last few months, plus a Christmas theme.",
  notes: "Covers releases 3.5.0 to 3.7.5. Send while the Christmas theme is in season (1 Dec to 6 Jan).",

  blocks: ({ greeting, site }) => [
    { type: "p", text: greeting },
    {
      type: "p",
      text: "Thanks again for buying Locksy Pro. Here's what has shipped over the last few months. Browser extensions update automatically, so you already have all of it in version 3.7.5.",
    },
    {
      type: "feature",
      title: "Screen Share Shield",
      tag: "Pro: auto-arm",
      text: "Covers locked tabs and banking, webmail, password-manager and government sites while you share your screen on Meet, Zoom or Teams. Tab titles and favicons are masked too. With Pro it switches on by itself when a browser-based call or screen share starts.",
    },
    {
      type: "feature",
      title: "Themes, including a Christmas one",
      tag: "Pro",
      text: "Pick a colour theme for every Locksy screen. Pro adds Ocean, Forest, Ember and Rose, and for the holidays there's a Christmas lock screen with falling snow, a decorated tree and Santa. Find it in the theme picker.",
    },
    {
      type: "feature",
      title: "Lock part of a site",
      text: "Lock one page or folder instead of the whole domain, for example notion.so/work, or use * for one path segment, like github.com/*/settings.",
    },
    {
      type: "feature",
      title: "Device Manager",
      tag: "Pro",
      text: "See which of your 5 device slots are in use and free one up yourself when you replace a laptop. No need to email support.",
    },
    {
      type: "feature",
      title: "Lock All for this window or every window",
      text: "Choose whether Lock All and Unlock All apply to the current window or all open windows. The Alt+Shift+8 shortcut follows your choice.",
    },
    {
      type: "feature",
      title: "Stronger fingerprint and face unlock",
      text: "Biometric unlocks are now verified cryptographically in the background with a single-use challenge for every attempt, and every unlock needs a one-time authorisation created only after a correct password or verified biometric.",
    },
    {
      type: "feature",
      title: "A cleaner look",
      text: "The lock screen, popup and settings pages were redesigned with line icons instead of emoji. Fonts now ship inside the extension, so Locksy pages load nothing from Google Fonts.",
    },
    { type: "button", label: "See the full changelog", href: `${site}/changelog` },
    {
      type: "p",
      text: "If anything isn't working the way you expect, just reply to this email. It comes straight to me, and I read every one.",
    },
  ],
}
