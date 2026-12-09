import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export function createBrowserSupabaseClient() {
  const { url, publishableKey, configured } = getSupabasePublicConfig();
  if (!configured) {
    throw new Error("Supabase n'est pas encore configuré.");
  }
  return createBrowserClient(url, publishableKey);
}
