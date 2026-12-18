/**
 * How to get more out of Pro. Every feature here is in the Free vs Pro table
 * of README.md in D:\Locksy Extension (main, 3.7.5).
 */
export default {
  id: "pro-tips",
  ready: true,
  subject: "9 Locksy Pro settings worth turning on",
  preheader: "Startup Lock, scheduled locking, Stealth Mode and the other Pro features most people miss.",
  notes: "Evergreen onboarding email. Good to send a few weeks after the what's-new email.",

  blocks: ({ greeting, site }) => [
    { type: "p", text: greeting },
    {
      type: "p",
      text: "Most people install Locksy, lock a tab or two and stop there. Pro does a lot more, and most of it only takes a minute to set up. These are the settings I'd turn on first.",
    },
    {
      type: "feature",
      title: "1. Domain locks for the sites that matter",
      text: `Lock a whole site, such as web.whatsapp.com, your bank or your work email, so it's locked every time it opens. Pro has no limit on domains or URL path rules. Here's a [step-by-step for WhatsApp Web](${site}/blog/how-to-password-protect-whatsapp-web-in-chrome).`,
    },
    {
      type: "feature",
      title: "2. Fingerprint or face unlock",
      text: `Unlock with Touch ID or Windows Hello instead of typing your password. Pro removes the 5-per-day limit. [Setup guide for Mac Touch ID](${site}/blog/how-to-password-protect-browser-tabs-on-mac-touch-id).`,
    },
    {
      type: "feature",
      title: "3. Startup Lock",
      text: "Tabs your browser restores after a restart are locked straight away, so reopening the laptop doesn't put your email or bank on screen.",
    },
    {
      type: "feature",
      title: "4. Custom auto-lock timers and scheduled locking",
      text: "Set your own idle timer, or lock automatically on chosen days and times, for example during office hours on a shared desk.",
    },
    {
      type: "feature",
      title: "5. Screen Share Shield on autopilot",
      text: `Pro arms the shield by itself when a browser-based call or screen share starts, and masks tab titles and favicons. More on [hiding tabs while screen sharing](${site}/blog/how-to-hide-and-password-protect-tabs-during-screen-sharing).`,
    },
    {
      type: "feature",
      title: "6. Privacy Blur Shield rules",
      text: "Choose the blur level, which categories get masked and which sites follow which rules, so card numbers and emails stay hidden from people walking past.",
    },
    {
      type: "feature",
      title: "7. Stealth Mode",
      text: "Hides the visual traces of Locksy, so a locked tab looks like a page that failed to load instead of an obvious lock screen.",
    },
    {
      type: "feature",
      title: "8. Intruder photos",
      text: "After a wrong password, Locksy can take a webcam photo of whoever tried. Pro keeps up to 50. Your browser asks for camera permission the first time.",
    },
    {
      type: "feature",
      title: "9. Smart Sessions",
      text: "Decide how long the popup stays unlocked between uses, from Strict (always ask) up to 60 minutes. Removing a domain lock or turning off Stealth Mode always asks again.",
    },
    { type: "h2", text: "One more thing: your recovery key" },
    {
      type: "p",
      text: "If you haven't saved your **Master Recovery Key** yet, do it today. It's a 16-character key that resets a forgotten password, fully offline. Locksy only keeps a salted hash of your password on your own device, so nobody, including me, can send it back to you.",
    },
    { type: "button", label: "Read the Locksy guide", href: `${site}/guide` },
    {
      type: "p",
      text: "Questions, or a feature you wish Locksy had? Reply to this email and it comes straight to me.",
    },
  ],
}
