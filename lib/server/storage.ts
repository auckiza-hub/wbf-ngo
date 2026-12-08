import { createStorage } from "../../storage/supabase.mjs";
import { config } from "./env";
import { assert } from "./security";
export function storage() {
  assert(
    config.SUPABASE_URL &&
      (config.SUPABASE_SECRET_KEY || config.SUPABASE_SERVICE_ROLE_KEY),
    "File storage is not configured. Please contact the administrator.",
    503,
  );
  return createStorage(config);
}
