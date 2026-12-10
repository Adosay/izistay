import type { Metadata } from "next";
import { getCanonicalSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

const SITE_URL = getCanonicalSiteUrl();
const GOOGLE_VERIFICATION = (
  process.env.GOOGLE_SITE_VERIFICATION ||
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  ""
).trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IZISTAY — Concierge IA Airbnb 24/7 & Livret d'Accueil Digital QR Code",
    template: "%s | IZISTAY",
  },
  description:
    "Créez votre livret d'accueil digital QR Code et Concierge IA multilingue 24h/24 pour Airbnb et conciergeries courte durée. Wi-Fi 1 clic, -80% de messages et vente d'extras (départ tardif, transfert aéroport).",
  keywords: [
    "IZISTAY",
    "concierge IA Airbnb",
    "livret d'accueil digital Airbnb",
    "QR code Airbnb Wi-Fi",
    "conciergerie Airbnb IA",
    "guide voyageur location courte durée",
    "AI Airbnb concierge",
    "digital welcome book QR code",
    "late check-out upsell Airbnb",
  ],
  authors: [{ name: "IZISTAY" }],
  creator: "IZISTAY",
  publisher: "IZISTAY",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    siteName: "IZISTAY",
    title: "IZISTAY — Concierge IA 24/7 & Livret d'Accueil QR Code pour Airbnb",
    description:
      "Un simple QR code dans votre logement : Wi-Fi en 1 clic, Concierge IA multilingue 24h/24 et boutique d'extras (départ tardif, transfert aéroport).",
  },
  twitter: {
    card: "summary_large_image",
    title: "IZISTAY — Concierge IA Airbnb 24/7 & Livret QR Code",
    description:
      "Réduisez de 80 % vos messages voyageurs et encaissez des extras automatiques sur chaque séjour Airbnb.",
  },
  ...(GOOGLE_VERIFICATION
    ? { verification: { google: GOOGLE_VERIFICATION } }
    : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased selection:bg-emerald-500/30 selection:text-emerald-100">
        {children}
      </body>
    </html>
  );
}
