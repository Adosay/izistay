import { notFound } from "next/navigation";
import { getPropertyBySlug, incrementPropertyViews } from "@/lib/store";
import { GuestConciergeClient } from "@/components/GuestConciergeClient";

export const dynamic = "force-dynamic";

export default async function StayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) {
    notFound();
  }
  await incrementPropertyViews(property.slug);

  return <GuestConciergeClient property={property} />;
}
