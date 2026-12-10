# Supabase setup

Production and the current local configuration use Supabase PostgreSQL. PGlite remains available only for isolated local development and tests. The app connects from the Vercel Node runtime to the transaction pooler with strict TLS and prepared statements disabled. Uploaded bytes use private Supabase Storage; table metadata alone does not migrate files.

Follow [the deployment guide](deployment.md) for the exact variables, migration/import commands and Vercel settings. Project `wdnftqhhnmoqubjlmsmi` received the verified 412-record, 27-table migration on 10 December 2026. All three migrations, including `0002_upload_tickets.sql`, are applied. All 11 backed-up files are verified in private Supabase Storage. Do not reimport account data or edit applied migration files. Vercel publication remains pending.

- Schema: `db/schema.ts`.
- PostgreSQL migrations: `supabase/migrations/`.
- Migration ledger and upload capabilities: private `wbf_internal` schema.
- Generate future schema changes: `npm run db:generate`; inspect SQL before applying.
- Apply pending migrations: `npm run db:migrate`.
- Read-only database check: `npm run supabase:check`.
- Bucket setup: `npm run storage:setup`.
- Verified old-file import: `npm run storage:import`.
- Read-only referenced-file check: `npm run storage:check`.
- Abandoned upload cleanup: `npm run storage:cleanup`.

All application tables have RLS enabled with browser-role access revoked. The app's existing bcrypt accounts and permission checks remain authoritative; Supabase Auth is not used. Never expose `DATABASE_URL` or the Storage server secret through a `NEXT_PUBLIC_` variable.
