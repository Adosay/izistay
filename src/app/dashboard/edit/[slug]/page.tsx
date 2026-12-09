import { notFound, redirect } from "next/navigation";
import { getCurrentHost } from "@/lib/auth";
import { HOST_PLANS } from "@/lib/plans";
import { getPropertyBySlug } from "@/lib/store";
import { PropertyEditorClient } from "@/components/PropertyEditorClient";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const host = await getCurrentHost();
  if (!host) {
    redirect("/auth");
  }
  const { slug } = await params;
  const property = await getPropertyBySlug(slug, host.id);
  if (!property) {
    notFound();
  }

  return (
    <PropertyEditorClient
      property={property}
      canWhiteLabel={HOST_PLANS[host.plan].whiteLabel}
    />
  );
}
