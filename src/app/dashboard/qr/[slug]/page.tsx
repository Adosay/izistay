import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getPropertyBySlug } from "@/lib/store";
import { QrPosterClient } from "@/components/QrPosterClient";

export const dynamic = "force-dynamic";

export default async function QrPosterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) {
    notFound();
  }

  const hdrs = await headers();
  const host = hdrs.get("host") || "localhost:3001";
  const proto = host.includes("localhost") ? "http" : "https";
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || `${proto}://${host}`).replace(/\/$/, "");
  const stayUrl = `${baseUrl}/stay/${property.slug}`;

  const qrSvg = await QRCode.toString(stayUrl, {
    type: "svg",
    width: 240,
    margin: 1,
    color: {
      dark: "#0B1512",
      light: "#FFFFFF",
    },
  });

  return <QrPosterClient property={property} qrSvg={qrSvg} stayUrl={stayUrl} />;
}
