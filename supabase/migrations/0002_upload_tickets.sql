-- Temporary upload capabilities are private application infrastructure.
CREATE TABLE wbf_internal.upload_tickets (
  id text PRIMARY KEY,
  token_hash text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('media','partnerships')),
  owner_id text,
  field text NOT NULL,
  name text NOT NULL,
  mime text NOT NULL,
  size integer NOT NULL CHECK (size > 0 AND size <= 10485760),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','consumed')),
  expires_at bigint NOT NULL,
  cleanup_after bigint NOT NULL
);
CREATE INDEX upload_tickets_cleanup ON wbf_internal.upload_tickets(cleanup_after);
REVOKE ALL ON wbf_internal.upload_tickets FROM PUBLIC, anon, authenticated;
ALTER TABLE wbf_internal.upload_tickets ENABLE ROW LEVEL SECURITY;
