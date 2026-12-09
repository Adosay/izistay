import { normalizeHostPlan, type HostPlan } from "@/lib/plans";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface CurrentHost {
  id: string;
  email: string;
  fullName: string;
  companyName: string;
  plan: HostPlan;
  role: "host" | "admin";
  mode: "supabase" | "local";
}

export async function getCurrentHost(): Promise<CurrentHost | null> {
  const pub = getSupabasePublicConfig();
  if (!pub.configured) {
    return {
      id: "local-demo-host",
      email: "demo@izistay.local",
      fullName: "Mode Démo Local",
      companyName: "IZISTAY Demo",
      plan: "conciergerie",
      role: "admin",
      mode: "local",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;

  const email = (user.email || "").trim().toLowerCase();
  const role: "host" | "admin" = user.app_metadata?.role === "admin" ? "admin" : "host";
  const displayName =
    typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : email.split("@")[0] || "Hôte IZISTAY";
  const companyName =
    typeof user.user_metadata?.company_name === "string"
      ? user.user_metadata.company_name.trim()
      : "";

  const admin = createAdminSupabaseClient();
  if (admin) {
    const { data: prof } = await admin
      .from("izistay_profiles")
      .select("plan, plan_status, plan_ends_at, full_name, company_name")
      .eq("id", user.id)
      .maybeSingle();

    if (prof) {
      const expired =
        prof.plan_ends_at && new Date(prof.plan_ends_at as string).getTime() <= Date.now();
      const activePlan =
        prof.plan_status === "active" && !expired ? normalizeHostPlan(prof.plan) : "free";

      return {
        id: user.id,
        email,
        fullName: (prof.full_name as string) || displayName,
        companyName: (prof.company_name as string) || companyName,
        plan: activePlan,
        role,
        mode: "supabase",
      };
    }

    // Auto-provisionne le profil à la première connexion (plan 'free' par défaut)
    await admin.from("izistay_profiles").upsert(
      {
        id: user.id,
        email,
        full_name: displayName,
        company_name: companyName,
        plan: "free",
        plan_status: "active",
      },
      { onConflict: "id" }
    );
  }

  return {
    id: user.id,
    email,
    fullName: displayName,
    companyName,
    plan: "free",
    role,
    mode: "supabase",
  };
}
