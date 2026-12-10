import { LandingClient } from "@/components/LandingClient";
import { getCanonicalSiteUrl } from "@/lib/siteUrl";

const SITE_URL = getCanonicalSiteUrl();

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "IZISTAY",
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
      },
      {
        "@type": "SoftwareApplication",
        name: "IZISTAY — Concierge IA Airbnb & Livret d'Accueil QR Code",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        description:
          "Concierge IA multilingue 24h/24 et livret d'accueil digital QR Code pour hôtes Airbnb et conciergeries courte durée.",
        offers: [
          { "@type": "Offer", name: "Découverte", price: "0", priceCurrency: "EUR" },
          { "@type": "Offer", name: "Host", price: "19", priceCurrency: "EUR" },
          { "@type": "Offer", name: "Conciergerie", price: "49", priceCurrency: "EUR" },
          { "@type": "Offer", name: "Agence", price: "99", priceCurrency: "EUR" },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Comment fonctionne le Concierge IA Airbnb IZISTAY ?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Vous renseignez les informations de votre logement en 60 secondes (ou en collant votre annonce Airbnb). IZISTAY génère une affiche QR code PDF à poser dans l'appartement : vos voyageurs la scannent sans application, accèdent au Wi-Fi en 1 clic et posent leurs questions 24h/24 dans leur langue.",
            },
          },
          {
            "@type": "Question",
            name: "Les voyageurs doivent-ils télécharger une application ?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Non, aucun téléchargement ni inscription n'est nécessaire. Un simple scan du QR code avec l'appareil photo du téléphone ouvre instantanément le livret d'accueil et le Concierge IA.",
            },
          },
          {
            "@type": "Question",
            name: "Comment rentabiliser IZISTAY grâce aux extras ?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Vous activez vos propres services payants (départ tardif à 25 €, transfert aéroport, ménage supplémentaire, lit bébé). Un seul départ tardif vendu dans le mois rembourse déjà l'abonnement.",
            },
          },
          {
            "@type": "Question",
            name: "IZISTAY est-il disponible en marque blanche pour les conciergeries ?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Oui, dès le plan Conciergerie (49 €/mois pour jusqu'à 15 logements), vous affichez le nom de votre conciergerie et pouvez masquer le badge IZISTAY sur la vue voyageur et l'affiche QR PDF.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingClient />
    </>
  );
}
