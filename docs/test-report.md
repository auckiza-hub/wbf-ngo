# Vercel / Supabase validation

Validated locally on 2026-11-19:

- TypeScript and standard Next.js production build passed.
- 56 API regression tests passed using isolated SQLite fixtures.
- 16 PostgreSQL integration tests passed using PGlite, including migration repeatability, RLS, account workflows, inventory transactions, direct-upload completion, one-time capabilities, private downloads and staging cleanup.
- 8 Storage/client tests passed with mocked Storage HTTP responses, including an 8 MB direct browser upload, small JSON completion, size enforcement, private bucket settings and upload-failure handling.
- Live Supabase read-only connection test passed with 12 simultaneous queries and a reconnect after the idle timeout. Protocol pipelining is disabled after reproducing a concurrent-query stall through this transaction pooler.
- Built local server returned expected statuses for the homepage, login, admin, public API, unauthorized admin API, robots and sitemap. Public API returned 93 published entries.
- Browser smoke checks passed for desktop homepage/login/admin and the mobile homepage with no JavaScript exceptions or horizontal overflow. Third-party requests were blocked to isolate local rendering; this is not a full external-services acceptance test.
- Eleven original uploaded objects were exported with byte counts and SHA-256 checksums. All formats are supported by the new bucket configuration.
- Server credentials were absent from the generated client bundle. Local secrets and backups are ignored by Git and excluded from deployment.

Live Storage writes, signed URLs against the real bucket, file import and Vercel deployment remain pending. The owner requested code/deployment preparation only. `npm run deploy:check` currently stops with `Missing deployment variables: SUPABASE_SECRET_KEY`; after that key is configured, apply the new migration, set up/import Storage and repeat deployment readiness checks as described in [deployment.md](deployment.md).

Detailed local results are in ignored `outputs/vercel-*.log` and `outputs/vercel-*.json` files. Browser tests that create records must use a separate test Supabase project.
