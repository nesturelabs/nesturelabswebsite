import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

function connect(url: string, key: string) {
  return createClient<Database>(url, key, {
    // Server-side only: no browser session to persist or refresh.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export type Db = ReturnType<typeof connect>;

let publicClient: Db | undefined;
let adminClient: Db | undefined;

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

/** Publishable key (role `anon`): limited by RLS to what the public website may read and submit. */
export function getPublicClient(): Db {
  if (publicClient) return publicClient;
  const url = readEnv("SUPABASE_URL");
  const key = readEnv("SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key) throw new Error("Supabase isn't configured: set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  publicClient = connect(url, key);
  return publicClient;
}

/** Secret key (role `service_role`): bypasses RLS, so only ever call this from admin server code. */
export function getAdminClient(): Db {
  if (adminClient) return adminClient;
  const url = readEnv("SUPABASE_URL");
  const key = readEnv("SUPABASE_SECRET_KEY");
  if (!url || !key) throw new Error("Supabase isn't configured: set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  adminClient = connect(url, key);
  return adminClient;
}

export function fail(context: string, error: { message: string }): never {
  throw new Error(`[db] ${context}: ${error.message}`);
}
