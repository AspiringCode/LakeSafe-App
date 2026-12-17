# LakeSafe feedback backend-AI generated Readme

The app's Feedback screen POSTs to a small Cloudflare Worker. The Worker validates each message, applies abuse limits and stores it in a private Cloudflare D1 (SQLite) database. The app reports success only after the Worker confirms the message was stored.

```
App ──HTTPS POST /feedback──▶ Worker (src/handler.js) ──▶ D1 table `feedback`
```

**Why this design:** no backend existed before, so this is the simplest option with durable storage. It runs on Cloudflare's free tier, needs no server to maintain, and keeps no credentials in the app. People review feedback with their own Cloudflare login, so the public endpoint needs no admin interface and no extra authentication.

## What is stored

| Column | Notes |
|---|---|
| `id` | Random UUID from the app; used as an idempotency key, so a retry is never stored twice |
| `created_at` | UTC time (ISO 8601) |
| `message` | 10–2000 characters, with control and invisible characters removed |
| `topic` | Optional: App idea / Content request / Problem report / Other |
| `audience`, `platform`, `app_version` | Context the app sends automatically |
| `ip_hash` | Salted SHA-256 of the client IP (an IPv6 /64 counts as one client); used only for rate limiting. Raw IPs are never stored |
| `status` | `new`, `reviewed` or `archived` |

The app never asks for a name or email address.

## Abuse controls

- **Request checks:** JSON only, with an 8 KB body cap that holds even when Content-Length is missing. Fields are validated against the same rules the app uses (`src/shared/feedbackRules.js`).
- **Rate limits:** at most `RATE_LIMIT_PER_HOUR` messages per client per hour (default 5), and `DAILY_LIMIT` messages in total per 24 hours (default 300). The limit check and the insert run as one SQL statement, so bursts of parallel requests can't exceed the caps.
- **Honeypot:** a `website` field is accepted with a normal response but never stored.
- **No browser access:** there are no CORS headers, so other websites can't post from a visitor's browser. Error responses never include internal details.
- **Fails closed:** if the `IP_HASH_SALT` secret is missing, every submission is refused.

## Deploy (one-time)

Run this in **PowerShell** from the Expo app root. Use a Cloudflare account with permission to create the Worker and its D1 database.

```powershell
Push-Location server/feedback
npx --yes wrangler@4 login
npx --yes wrangler@4 d1 create lakesafe-feedback
```

Copy the database ID from the output. For a database that already exists, get its ID with `npx --yes wrangler@4 d1 info lakesafe-feedback`.

```powershell
$databaseId = [Guid]::Parse((Read-Host 'Paste the D1 database ID')).ToString()
$configPath = '.\wrangler.toml'
$config = Get-Content -Raw -LiteralPath $configPath
if ($config -notmatch 'REPLACE_WITH_D1_DATABASE_ID') { throw 'wrangler.toml already has a database ID. Check the binding before proceeding.' }
$config.Replace('REPLACE_WITH_D1_DATABASE_ID', $databaseId) | Set-Content -Encoding utf8 -LiteralPath $configPath

npx --yes wrangler@4 d1 execute lakesafe-feedback --remote --file=schema.sql
if ($LASTEXITCODE) { throw 'D1 schema installation failed' }

npx --yes wrangler@4 deploy
if ($LASTEXITCODE) { throw 'Worker deployment failed' }

node -p "require('node:crypto').randomBytes(32).toString('hex')" | npx --yes wrangler@4 secret put IP_HASH_SALT
if ($LASTEXITCODE) { throw 'Secret upload failed' }

$workerUrl = (Read-Host 'Paste the deployed HTTPS Worker base URL').TrimEnd('/')
if ($workerUrl -notmatch '^https://[^/]+$') { throw 'Use the HTTPS base URL without /feedback' }
Invoke-RestMethod "$workerUrl/health"
Pop-Location
```

The health check should return `ok: true`. Configure the URL for local Expo and the production EAS profile, then send a test message from the app. Confirm it appears in D1 using the review query below.

```powershell
$feedbackUrl = "$workerUrl/feedback"
if (Test-Path .env) {
  $entries = @(Get-Content .env | Where-Object { $_ -notmatch '^\s*(export\s+)?EXPO_PUBLIC_FEEDBACK_URL\s*=' })
} else {
  $entries = @()
}
@($entries + "EXPO_PUBLIC_FEEDBACK_URL=$feedbackUrl") | Set-Content -Encoding utf8 .env
npx --yes eas-cli@latest env:set --environment production --name EXPO_PUBLIC_FEEDBACK_URL --value $feedbackUrl --visibility plaintext
```

The URL is public app configuration. Keep the generated salt in Cloudflare.

**Environment variables and secrets**

| Name | Kind | Where |
|---|---|---|
| `IP_HASH_SALT` | Secret (at least 16 characters) | `wrangler secret put` |
| `RATE_LIMIT_PER_HOUR`, `DAILY_LIMIT` | Plain variables | `wrangler.toml` `[vars]` |
| `DB` | D1 binding | `wrangler.toml` |
| `EXPO_PUBLIC_FEEDBACK_URL` | Public app config | app `.env` or EAS env |

If `EXPO_PUBLIC_FEEDBACK_URL` isn't set, the app shows "Feedback sending is not set up" and keeps the message on screen.

## Review feedback

In the dashboard, open **Cloudflare → Storage & Databases → D1 → lakesafe-feedback → Console**. From the command line:

```bash
# New messages
npx wrangler@4 d1 execute lakesafe-feedback --remote --command \
  "SELECT id, created_at, topic, audience, message FROM feedback WHERE status='new' ORDER BY created_at DESC LIMIT 50"

# Mark one reviewed
npx wrangler@4 d1 execute lakesafe-feedback --remote --command "UPDATE feedback SET status='reviewed' WHERE id='<id>'"

```

The Worker runs a daily cleanup at 03:00 UTC and deletes all records that have reached 365 days of age, including unreviewed messages. The same cleanup removes the stored rate-limit hashes.

Only people with access to the Cloudflare account can read feedback, so keep that account's membership small and turn on two-factor authentication.

## Local development and tests

```bash
npm test                                         # from the app root; includes server tests against real SQLite
node --no-warnings server/feedback/dev-server.mjs 8787
EXPO_PUBLIC_FEEDBACK_URL=http://10.0.2.2:8787/feedback npx expo start   # Android emulator
EXPO_PUBLIC_FEEDBACK_URL=http://localhost:8787/feedback npx expo start  # iOS simulator
```

`dev-server.mjs` runs the same handler and schema against `local-feedback.sqlite` (gitignored), using Node 22+'s built-in `node:sqlite`. `npx wrangler@4 dev` also works once `wrangler.toml` has a database id.
