import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdminConfig } from "@/lib/supabase/config";

export function createAdminSupabaseClient() {
  const { url, secretKey, configured } = getSupabaseAdminConfig();
  if (!configured) return null;

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
