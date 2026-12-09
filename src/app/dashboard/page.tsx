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

  const [properties, orders] = await Promise.all([
    listProperties(host.id),
    listOrders(host.id),
  ]);

  return (
    <HostDashboardClient
      host={host}
      initialProperties={properties}
      initialOrders={orders}
      checkoutUrls={{
        host: getCheckoutUrlForPlan("host"),
        conciergerie: getCheckoutUrlForPlan("conciergerie"),
        agence: getCheckoutUrlForPlan("agence"),
      }}
    />
  );
}
