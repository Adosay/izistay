import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentHost } from "@/lib/auth";
import { getCheckoutUrlForPlan } from "@/lib/plans";
import { listOrders, listProperties } from "@/lib/store";
import { HostDashboardClient } from "@/components/HostDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const host = await getCurrentHost();
  if (!host) {
    redirect("/auth");
  }

  const hdrs = await headers();
  const initialCountry = (hdrs.get("x-vercel-ip-country") || "").trim().toUpperCase() || null;

  const [properties, orders] = await Promise.all([
    listProperties(host.id),
    listOrders(host.id),
  ]);

  return (
    <Suspense fallback={<div className="p-8 text-xs text-zinc-400">Chargement…</div>}>
      <HostDashboardClient
        host={host}
        initialProperties={properties}
        initialOrders={orders}
        initialCountry={initialCountry}
        checkoutUrls={{
          host: getCheckoutUrlForPlan("host"),
          conciergerie: getCheckoutUrlForPlan("conciergerie"),
          agence: getCheckoutUrlForPlan("agence"),
        }}
      />
    </Suspense>
  );
}
