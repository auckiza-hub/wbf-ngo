# Vercel deployment

## What goes where

- **Vercel:** Next.js website, API handlers, static assets and scheduled cleanup.
- **Supabase PostgreSQL:** accounts, sessions, roles, CMS edits, submissions, appointments, orders, payments, media metadata and other persistent application records.
- **Supabase Storage:** uploaded images, PDFs and partnership documents in the private `wbf-files` bucket.
- Bundled files under `public/` deploy with the website. Temporary shopping-bag/UI preferences may remain in the browser until a submission is completed.

The current workspace points to `wdnftqhhnmoqubjlmsmi` (Seoul). On 10 December 2026, the historical 402-record backup and current local PGlite data were merged into 412 records across 27 application tables, preserving historical revisions. All three SQL migrations were applied and every imported row was verified. All 11 uploaded objects (9,587,611 bytes) were copied to the private `wbf-files` bucket and checksum-verified; all 10 database-referenced media files passed the storage check. The source backups remain under ignored `outputs/`. Vercel publication is pending. The production build, 16 PostgreSQL tests, 8 Storage tests, and 28 runtime checks passed. A signed 5 MiB private upload and authenticated download were checksum-verified, with anonymous access denied. For the local production preview, use `http://localhost:5173` so the request origin matches Next.js.

## 1. Supabase configuration and verification

Use Node 22. The current `.env.local` already contains the working database connection and Storage server key. Preserve it. In a new checkout, copy `.env.example` to `.env.local` and fill the variables.

For a new environment, obtain a server secret key from Supabase **Settings → API Keys** and set `SUPABASE_SECRET_KEY`. A legacy `SUPABASE_SERVICE_ROLE_KEY` is also supported. The publishable key and database password do not replace this Storage credential. Keep secrets out of chat, Git and frontend variables.

```sh
npm ci
npm run db:migrate
npm run storage:setup
npm run storage:import
npm run storage:check
npm run deploy:check
npm run typecheck
npm run build
```

`db:migrate` applies only pending, checksummed SQL migrations. It includes the new private upload-ticket table and preserves existing records. `storage:setup` creates/configures a private bucket with a 10 MiB ceiling and the application's allowed formats. `storage:import` reads the local backup, verifies each source checksum, copies missing objects, downloads and verifies the result, and refuses to overwrite different destination bytes. It is resumable. Keep the backup after successful migration. To restore a relocated backup, run `npm run storage:import -- /absolute/path/manifest.json`.

The build does not migrate or seed the database. Do not put a migration command in Vercel's build command.

## 2. Import into Vercel

Push the app source to your Git repository, then use **Vercel → Add New → Project → Import**. This workspace's Git root is `wbf/`: if your repository starts at that directory, choose root `.`; if your repository contains the parent `WBF/` layout, choose root `wbf`.

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Node.js version | 22.x |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | Leave Next.js default; do not enter `dist` |
| Function region | Singapore (`sin1`), declared in `vercel.json` |

Add these **server environment variables** under Project Settings → Environment Variables. Copy their values from `.env.local`; the file itself is excluded from deployment.

| Variable | Value / purpose |
| --- | --- |
| `DATABASE_URL` | Supabase transaction-pooler URI on port 6543; username `postgres.wdnftqhhnmoqubjlmsmi`; password must be URL-encoded |
| `SUPABASE_URL` | `https://wdnftqhhnmoqubjlmsmi.supabase.co` |
| `SUPABASE_SECRET_KEY` | Server secret from Supabase API Keys |
| `SUPABASE_STORAGE_BUCKET` | `wbf-files` |
| `CRON_SECRET` | Existing random value in `.env.local`; authorizes daily staging cleanup |

`APP_URL` can be set to the final HTTPS custom domain for social metadata. Otherwise the Vercel project domain is used.

`DATABASE_MIGRATION_URL` is optional for local migration tools and not needed in Vercel. `SETUP_TOKEN` is only for bootstrapping an empty installation; the existing administrator is already migrated. Do not create a replacement account.

Set production values for **Production**. Use a separate Supabase test project for Preview/Development: sharing production credentials means preview writes also modify production data. Do not attach production secrets to untrusted pull-request previews.

Optional integrations keep their existing variables: `RAZORPAY_TEST_ENABLED`, `STORE_PAYMENTS_ENABLED`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` and `CONTACT_NOTIFICATION_EMAIL`. Payment and email functionality remains disabled/queued until configured.

Click **Deploy** after the local checks pass. The CLI alternative, from the app root, is `npx vercel` followed by `npx vercel --prod` after linking the correct project and configuring its variables. No CLI token or deployment has been created by this migration.

## 3. Check the deployed app

Open the homepage, sign in to `/admin/` using the existing account, create a clearly named test record, reload and confirm it is retained. Upload a public image and a private PDF. Verify public delivery, signed-in private delivery and signed-out denial. Test a file above 4.5 MB but within the app limit to confirm direct Storage uploads. Remove test records through the app when finished.

Add your domain in Vercel and follow its DNS instructions. Point payment webhooks at the final HTTPS domain: `/api/payments/webhook` and `/api/store/payments/webhook`. Configure your email sender separately.

`vercel.json` schedules `/api/cron/uploads` daily at 03:00 UTC. Vercel sends `CRON_SECRET` as a bearer token. This removes up to 1,000 expired staging objects per run, after signed upload URLs expire. You can also run `npm run storage:cleanup` locally; monitor failures/backlogs and increase scheduling if traffic warrants it.

## Upload behavior

Vercel functions have a [4.5 MB request/response body limit](https://vercel.com/docs/functions/limitations). Browser uploads therefore use [signed Supabase Storage upload URLs](https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl). Completion requests contain only fields and opaque one-time tickets. The API enforces account permissions, expiry, purpose, size and file signature before publishing an object under a separate final key. Downloads redirect to a signed Storage URL lasting 60 seconds after the app checks access. The bucket remains private; do not add anonymous write policies or make it public.

## Recovery and local state

Old hosting configuration and original local state are archived under ignored `outputs/previous-hosting/`; they are not runtime dependencies and are excluded from Vercel deployment. Existing externally hosted resources have not been remotely deleted. SQL and file backups are private data, excluded by `.gitignore` and `.vercelignore`.
