# Locksy email campaigns

Send product updates to Locksy Pro customers exported from Polar, through [Resend](https://resend.com).

```
emails/
  campaigns/*.mjs        one file per email (committed)
  polar-customers.csv    optional Polar export, fallback when POLAR_ACCESS_TOKEN isn't set (git-ignored, PII)
  excluded.txt           addresses never to email, e.g. your own test accounts (git-ignored)
  unsubscribed.txt       manual opt-outs, one per line (git-ignored)
  .sent/<id>.jsonl       who received each campaign, used to resume (git-ignored)
  .preview/<id>.html     rendered previews (git-ignored)
scripts/send-campaign.mjs   the CLI
scripts/email/              Polar API client, CSV parser, layout, Resend client, unsubscribe signing
```

## One-time setup

1. **Resend:** create an account, add and verify the `locksy.dev` domain (SPF + DKIM DNS records), then create an API key.
2. **Secret:** generate one and use the same value locally and on Vercel:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```
3. **`.env.local`:**
   ```
   RESEND_API_KEY=re_...
   EMAIL_FROM="Vansh from Locksy <updates@locksy.dev>"
   EMAIL_REPLY_TO=support@locksy.dev
   UNSUBSCRIBE_SECRET=<secret>
   EMAIL_POSTAL_ADDRESS="Locksy, <street>, <city> <postcode>, India"
   ```
   `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (already used for blog views) store unsubscribes.

   **Live customer list (recommended):** in Polar go to Settings > Developers, create an Organization Access Token with only the `customers:read` scope, and add it:
   ```
   POLAR_ACCESS_TOKEN=polar_oat_...
   ```
   Every command then fetches the current customers from the Polar API, so new buyers are included automatically. Without the token, the newest CSV in `emails/` is used. Pass `--csv` to force the CSV even when a token is set.
4. **Vercel:** add `UNSUBSCRIBE_SECRET` and deploy, so `/unsubscribe` links verify. Upstash vars must be set there too.

## Sending a campaign

```powershell
# 1. Only if POLAR_ACCESS_TOKEN isn't set: put the latest Polar export in emails/
# Copy-Item "$env:USERPROFILE\Downloads\polar-customers.csv" emails\polar-customers.csv

# 2. See campaigns and audience counts
npm run email:list

# 3. Render previews into emails/.preview/ and open them in a browser
npm run email:preview

# 4. Send yourself a test
npm run email:send -- --campaign whats-new-3-7-5 --test you@gmail.com

# 5. Dry run: shows who would get it, sends nothing
npm run email:send -- --campaign whats-new-3-7-5

# 6. Send for real
npm run email:send -- --campaign whats-new-3-7-5 --confirm
```

Each run sends at most `--limit` emails (default 100, the Resend free daily cap). If the limit or the daily quota is hit, run the same command the next day. Addresses already in `.sent/<id>.jsonl` are skipped, and the Resend idempotency key stops duplicates if a request is retried.

The sender refuses to `--confirm` when it can't read the Upstash unsubscribe list, and when the campaign is `ready: false` (unless `--allow-draft`).

## Writing a new campaign

Copy an existing file in `campaigns/` and change `id`, `subject`, `preheader` and `blocks`. Block types are documented at the top of `scripts/email/layout.mjs`. Text supports `**bold**` and `[label](https://...)`; locksy.dev links get UTM tags automatically.

Before writing feature claims, check them against the released extension (`D:\Locksy Extension`, `main` branch: `README.md` and `docs/CHANGELOG.md`). Don't announce anything that's only on an unreleased branch.

## Unsubscribes

- Footer link → `/unsubscribe` page → **Confirm** button stores the address in the Upstash set `email:unsubscribed`. Opening the page alone changes nothing, so link scanners can't unsubscribe people.
- Gmail/Yahoo "Unsubscribe" button → RFC 8058 one-click `POST /api/unsubscribe`.
- People who reply asking to stop: add them to `emails/unsubscribed.txt`.
