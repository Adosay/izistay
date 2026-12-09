import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IZISTAY — Concierge IA 24/7 & Livret d'Accueil QR Code pour Airbnb",
  description:
    "Transformez chaque logement Airbnb en expérience 5 étoiles : QR code Wi-Fi 1 clic, concierge IA multilingue 24h/24 et vente d'extras (départ tardif, transfert aéroport).",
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
