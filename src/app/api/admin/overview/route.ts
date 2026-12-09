import { NextResponse } from "next/server";
import { getCurrentHost } from "@/lib/auth";
import { HOST_PLANS, normalizeHostPlan, type HostPlan } from "@/lib/plans";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { listOrders, listProperties } from "@/lib/store";

export const dynamic = "force-dynamic";

export interface AdminHostRow {
  id: string;
  email: string;
  fullName: string;
  companyName: string;
  plan: HostPlan;
  planStatus: string;
  planEndsAt: string | null;
  billingProvider: string | null;
  propertiesCount: number;
  viewsCount: number;
  chatsCount: number;
  createdAt: string;
}

export async function GET() {
  const current = await getCurrentHost();
  if (!current || current.role !== "admin") {
    return NextResponse.json(
      { error: "Accès réservé aux administrateurs." },
      { status: 403 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    const [properties, orders] = await Promise.all([listProperties(), listOrders()]);
    const totalViews = properties.reduce((s, p) => s + p.viewsCount, 0);
    const totalChats = properties.reduce((s, p) => s + p.chatsCount, 0);
    return NextResponse.json({
      mode: "local",
      stats: {
        totalHosts: 1,
        paidHosts: 1,
        mrrEur: 0,
        totalProperties: properties.length,
        totalViews,
        totalChats,
        totalOrders: orders.length,
        confirmedExtrasEur: orders
          .filter((o) => o.status === "confirmed")
          .reduce((s, o) => s + o.price, 0),
      },
      hosts: [
        {
          id: current.id,
          email: current.email,
          fullName: current.fullName,
          companyName: current.companyName,
          plan: current.plan,
          planStatus: "active",
          planEndsAt: null,
          billingProvider: "local",
          propertiesCount: properties.length,
          viewsCount: totalViews,
          chatsCount: totalChats,
          createdAt: new Date().toISOString(),
        },
      ],
      properties: properties.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        city: p.city,
        country: p.country,
        ownerEmail: current.email,
        viewsCount: p.viewsCount,
        chatsCount: p.chatsCount,
        createdAt: p.createdAt,
      })),
    });
  }

  const [profilesRes, propsRes, ordersRes, authRes] = await Promise.all([
    admin
      .from("izistay_profiles")
      .select("id, email, full_name, company_name, plan, plan_status, plan_ends_at, billing_provider, created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("izistay_properties")
      .select("id, owner_id, slug, name, city, country, views_count, chats_count, created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("izistay_extra_orders")
      .select("id, price, status")
      .limit(1000),
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  const props = (propsRes.data || []) as Array<Record<string, unknown>>;
  const orders = (ordersRes.data || []) as Array<Record<string, unknown>>;
  const profiles = (profilesRes.data || []) as Array<Record<string, unknown>>;
  const authUsers = authRes.data?.users || [];

  const profileById = new Map<string, Record<string, unknown>>();
  for (const pr of profiles) profileById.set(String(pr.id), pr);

  const statsByOwner = new Map<string, { count: number; views: number; chats: number }>();
  for (const p of props) {
    const oid = String(p.owner_id || "");
    const cur = statsByOwner.get(oid) || { count: 0, views: 0, chats: 0 };
    cur.count += 1;
    cur.views += Number(p.views_count || 0);
    cur.chats += Number(p.chats_count || 0);
    statsByOwner.set(oid, cur);
  }

  const emailById = new Map<string, string>();
  const hosts: AdminHostRow[] = [];

  for (const u of authUsers) {
    const email = (u.email || "").trim().toLowerCase();
    emailById.set(u.id, email);
    const pr = profileById.get(u.id);
    const st = statsByOwner.get(u.id) || { count: 0, views: 0, chats: 0 };
    const meta = (u.user_metadata || {}) as Record<string, unknown>;
    hosts.push({
      id: u.id,
      email,
      fullName: String(pr?.full_name || meta.full_name || email.split("@")[0] || "Hôte"),
      companyName: String(pr?.company_name || meta.company_name || ""),
      plan: normalizeHostPlan(pr?.plan as string | undefined),
      planStatus: String(pr?.plan_status || "active"),
      planEndsAt: pr?.plan_ends_at ? String(pr.plan_ends_at) : null,
      billingProvider: pr?.billing_provider ? String(pr.billing_provider) : null,
      propertiesCount: st.count,
      viewsCount: st.views,
      chatsCount: st.chats,
      createdAt: String(pr?.created_at || u.created_at || new Date().toISOString()),
    });
  }

  hosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const paidHosts = hosts.filter((h) => h.plan !== "free" && h.planStatus === "active");
  const mrrEur = paidHosts.reduce((sum, h) => {
    if (h.billingProvider === "admin_owner") return sum;
    return sum + HOST_PLANS[h.plan].priceEur;
  }, 0);

  return NextResponse.json({
    mode: "supabase",
    stats: {
      totalHosts: hosts.length,
      paidHosts: paidHosts.length,
      mrrEur,
      totalProperties: props.length,
      totalViews: props.reduce((s, p) => s + Number(p.views_count || 0), 0),
      totalChats: props.reduce((s, p) => s + Number(p.chats_count || 0), 0),
      totalOrders: orders.length,
      confirmedExtrasEur: orders
        .filter((o) => o.status === "confirmed")
        .reduce((s, o) => s + Number(o.price || 0), 0),
    },
    hosts,
    properties: props.map((p) => ({
      id: String(p.id),
      slug: String(p.slug),
      name: String(p.name || ""),
      city: String(p.city || ""),
      country: String(p.country || ""),
      ownerEmail: emailById.get(String(p.owner_id || "")) || "—",
      viewsCount: Number(p.views_count || 0),
      chatsCount: Number(p.chats_count || 0),
      createdAt: String(p.created_at || ""),
    })),
  });
}

export async function PATCH(req: Request) {
  const current = await getCurrentHost();
  if (!current || current.role !== "admin") {
    return NextResponse.json(
      { error: "Accès réservé aux administrateurs." },
      { status: 403 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase non configuré." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    userId?: string;
    email?: string;
    fullName?: string;
    companyName?: string;
    plan?: HostPlan;
    durationDays?: number | null; // null = illimité, 7 = essai, 30 = mensuel
  };

  if (!body.userId || !body.plan) {
    return NextResponse.json({ error: "userId et plan requis." }, { status: 400 });
  }

  const cleanPlan = normalizeHostPlan(body.plan);
  const endsAt =
    cleanPlan === "free" || !body.durationDays
      ? null
      : new Date(Date.now() + body.durationDays * 24 * 3600 * 1000).toISOString();

  const { data, error } = await admin
    .from("izistay_profiles")
    .upsert(
      {
        id: body.userId,
        email: (body.email || "").trim().toLowerCase(),
        full_name: (body.fullName || "").trim(),
        company_name: (body.companyName || "").trim(),
        plan: cleanPlan,
        plan_status: "active",
        plan_ends_at: endsAt,
        billing_provider: cleanPlan === "free" ? null : "manual_admin",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Impossible de mettre à jour le plan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, profile: data });
}
