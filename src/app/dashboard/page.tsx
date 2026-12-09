import { listOrders, listProperties } from "@/lib/store";
import { HostDashboardClient } from "@/components/HostDashboardClient";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const properties = listProperties();
  const orders = listOrders();
  return (
    <HostDashboardClient initialProperties={properties} initialOrders={orders} />
  );
}
