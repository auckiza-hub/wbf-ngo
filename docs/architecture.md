# Architecture and security decisions

## Runtime

The application runs standard Next.js App Router on Vercel Node 22. Server-rendered pages and API handlers query Supabase PostgreSQL directly through its transaction pooler. Each warm Node instance has one lazy connection with prepared statements and protocol pipelining disabled, bounded query/queue timeouts, strict TLS certificate verification and the Supabase root CA. Public CMS content is rendered from the database; `GET /api/public` includes only published content.

All records use one PostgreSQL provider. There is no local database fallback. Drizzle describes the PostgreSQL schema; immutable, checksummed SQL migrations run explicitly before deployment, never during the build. Existing password hashes, sessions and app permissions are preserved.

Uploads go directly from the browser to a private Supabase Storage staging path using a signed upload URL. The completion request contains text fields and one-time opaque upload tickets. The server checks expiry, purpose, account ownership, declared size and file signature, then stores validated bytes under a separate permanent key. This preserves the 8 MB media and 10 MiB partnership limits without sending those bodies through Vercel functions. PostgreSQL stores metadata and access rules. Downloads require the app's permission check before a 60-second signed Storage redirect; private responses are never cached. Daily authenticated cleanup removes abandoned/consumed staging objects after their two-hour upload URL lifetime.

## Relational model

27 tables separate users, hashed sessions, tokens, roles, permissions, memberships, role grants, organization settings, content, content revisions, applications, application history, contacts, donations, payment orders, payment transactions, receipts, webhook identifiers, notifications, media, audit logs, rate limits, store orders, line items, store checkouts, registration requests and appointments. `db/schema.ts` defines PostgreSQL. The private `wbf_internal` schema holds the migration ledger and temporary upload tickets. PostgreSQL migrations include equivalent account and stock guards, row locks for inventory and RLS denying direct browser access.

Programs, categories, pages, posts, team, partners, jobs, events, galleries, reports, metrics and products share `content`: a discriminated kind with safe typed common fields and JSON for kind-specific details. This is an intentional CMS design, not a claim that each conceptual entity has its own normalized table. CMS revisions retain old snapshots; published lists sort by display order. Financial entities are separated and constrained by unique provider IDs; application deduplication uses a unique member/type/opportunity key.

## Authentication and authorization

Passwords use bcrypt cost 12 (12–72 UTF-8 bytes). Session cookies are HttpOnly, SameSite=Lax and Secure under HTTPS. Only a SHA-256 digest of each random session token is stored. Sessions expire after seven days. Password changes/reset and role changes revoke sessions. Email verification expires in 24 hours; reset tokens expire in one hour.

All mutations except signed provider webhooks and secret-protected bootstrap require the request Origin to match the site origin. Each sensitive handler checks session ownership or a named permission. Public registration collects Volunteer, Internship or Apprenticeship, assigns an inactive permanent Student base identity and queues admin review. Approval generates login credentials and activates the same account; a successful login is required afterward. Admins grant Member/Volunteer/Internship/Apprenticeship access on that same account; these flags never confer administration. Admin-provisioned employees have a unique Employee ID and log in with ID + password. Account identity is immutable and role assignment constraints are enforced by the API and database. No frontend-only role checks protect data. Login, registration and public writes use database-backed rate limits. On Vercel, rate limiting uses the platform's forwarded client-IP header; local development uses a shared local bucket.

Application notes, donor details, addresses, private media, staff settings and exports are not present in public content. Member history omits internal notes. SQL values are bound parameters. CSV cells beginning with formula markers are neutralized. Plain text rendering prevents stored HTML execution. Media allowlists format signatures and size; no SVG/executable upload is accepted, and files are served from the separate Supabase Storage origin.

## Payment integrity

Razorpay order creation happens on the server. Amounts are integer paise, bounded and tied to the authenticated donor. The signature over order ID/payment ID is checked, then the server fetches captured provider state and checks amount/currency. Webhooks use raw-body HMAC verification. Unique webhook IDs, transaction IDs and donation receipt constraints make repeated capture events idempotent. Late failures cannot downgrade paid records. Fully refunded payments do not expose a paid acknowledgement.

Sandbox key prefixes and explicit configuration keep live payments off. There is no client-only success state and no manual “mark paid” endpoint. Tests verify these transitions without contacting a payment provider.

## Boundaries

The application uses its existing bcrypt and session-based accounts, not Supabase Auth. Database RLS and grants deny direct browser access to the application tables. Only server-side credentials can operate on private Storage; public/publishable keys cannot replace the server secret. Runtime credentials never appear in `NEXT_PUBLIC_` variables.

Operational backups, malware scanning beyond format/signature validation, outbox scheduling and organization-approved legal policies remain deployment responsibilities. Cart drafts, interface preferences and bundled static images are not new database records; completed submissions and administrative changes are persisted in Supabase.
