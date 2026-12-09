import { redirect } from "next/navigation";
import { getCurrentHost } from "@/lib/auth";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { AuthClient } from "@/components/AuthClient";

export const dynamic = "force-dynamic";

export default async function AuthPage() {
  const { configured } = getSupabasePublicConfig();
  if (configured) {
    const host = await getCurrentHost();
    if (host) {
      redirect("/dashboard");
    }
  }
  return <AuthClient supabaseConfigured={configured} />;
}
