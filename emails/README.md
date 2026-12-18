# Locksy customers & email

Email Locksy customers from Polar through [Resend](https://resend.com), from the **admin panel** at `/admin` or from the command line. Both share the same engine and the same history in Upstash, so nobody gets the same campaign twice.

```
app/admin/                  admin panel (password login)
lib/admin-auth.ts           login, session cookie, rate limiting
lib/email/engine.mjs        customers, segments, rendering, sending (shared)
lib/email/store.mjs         Upstash state: sent history, unsubscribes, exclusions, templates, activity
lib/email/polar.mjs         Polar customers + orders API
lib/email/layout.mjs        email HTML/text layout
lib/email/markdown.mjs      text format for templates written in the panel
emails/campaigns/*.mjs      built-in emails (index.mjs lists them)
scripts/send-campaign.mjs   CLI
```

## Setup

`.env.local` (and the same values on Vercel → Settings → Environment Variables):

| Variable | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Panel password, 12+ chars. `/admin` returns 404 until this and the next one are set. |
| `ADMIN_SESSION_SECRET` | 32+ random chars, signs the login cookie. Changing it signs everyone out. |
| `POLAR_ACCESS_TOKEN` | Polar → Settings → Developers → Organization Access Token. `customers:read`; add `orders:read` to see products, revenue and refunds. |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | Already used for blog views. Stores all campaign state. |
| `UNSUBSCRIBE_SECRET` | 32+ random chars. **Must be identical locally and on Vercel**, or unsubscribe links break. |
| `RESEND_API_KEY` | resend.com API key, with `locksy.dev` verified (SPF + DKIM). |
| `EMAIL_FROM` | e.g. `"Vansh from Locksy <updates@locksy.dev>"` |
| `EMAIL_REPLY_TO` | Optional, defaults to `support@locksy.dev` |
| `EMAIL_POSTAL_ADDRESS` | Footer address, required by CAN-SPAM for US recipients. |

Generate secrets with:
```
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Admin panel (`/admin`)

- **Overview:** setup checklist, customer counts, new customers per month, how far each campaign has reached, and a shortcut to welcome new customers who haven't had the welcome email.
- **Customers:** live list from Polar with search, filters (new / older / never emailed / unsubscribed / excluded / refunded), what each person has received, bulk exclude or unsubscribe, **Email selected**, and CSV export.
- **Send:** pick a campaign and audience (segment, "new" window in days, product, or hand-picked customers). It shows exactly how many will receive it and why others are skipped, previews the email, sends a test, then sends after you type the count to confirm. Sends go out in batches of up to 100 with a per-run cap.
- **Templates:** write new emails in a simple text format with a live preview, or copy a built-in email to edit it. Mark one as a draft to block sending.
- **Suppression:** excluded addresses (your own and test accounts) and unsubscribes.
- **Activity:** every send, test and template change, from the panel or the CLI.

"New customer" means joined in the last 30 days by default (`NEW_CUSTOMER_DAYS` in `lib/email/engine.mjs`).

## CLI

```powershell
npm run email:list                                              # setup check, campaigns, audience
npm run email:preview                                           # HTML previews into emails/.preview/
npm run email:send -- --campaign welcome --segment new          # dry run
npm run email:send -- --campaign welcome --test you@gmail.com   # one test email
npm run email:send -- --campaign welcome --segment new --confirm
npm run email:exclude                                           # push emails/excluded.txt to Upstash
```

Segments: `all`, `new`, `older`, `never-emailed` (`--days 14` changes the "new" window). `--csv` uses a Polar export instead of the API.

## Writing emails

**In the panel (Templates tab)**, the body uses:

```
{{greeting}}                     → "Hi Alex," or "Hi there,"
## Heading
### Card title [Pro]             → card; next paragraph is its text, [Pro] is a badge
- list item
[[Button label]](https://www.locksy.dev/...)
> small grey note
---                              → divider
**bold** and [link](https://...)
```

**Built-in emails** are files in `emails/campaigns/`; add new ones to `index.mjs`.

Check feature claims against the released extension (`D:\Locksy Extension`, `main` branch: `README.md`, `docs/CHANGELOG.md`). Don't announce anything that's only on an unreleased branch; `teams-business` stays a draft until 3.8.0 ships.

## Unsubscribes

- Footer link → `/unsubscribe` → **Confirm** stores the address in Upstash. Opening the page alone changes nothing, so email link scanners can't unsubscribe people.
- Gmail/Yahoo's built-in Unsubscribe button → one-click `POST /api/unsubscribe` (RFC 8058).
- If someone replies asking to stop, add them in the Suppression tab.
