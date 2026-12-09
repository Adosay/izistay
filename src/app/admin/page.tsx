import { redirect } from "next/navigation";
import { getCurrentHost } from "@/lib/auth";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const host = await getCurrentHost();
  if (!host) {
    redirect("/auth");
  }
  if (host.role !== "admin") {
    redirect("/dashboard");
  }
  return <AdminClient adminEmail={host.email} />;
}
