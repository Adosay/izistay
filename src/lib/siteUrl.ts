export function getCanonicalSiteUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (configured && !configured.includes("localhost")) {
    return configured.replace(/\/$/, "");
  }
  return "https://izistay.vercel.app";
}
