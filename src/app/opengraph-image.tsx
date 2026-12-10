import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "IZISTAY — Concierge IA 24/7 & Livret d'Accueil QR Code pour Airbnb";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #070E0C 0%, #0D261E 55%, #07120E 100%)",
          color: "#F4F7F5",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "16px",
              background: "#34D399",
              color: "#06130E",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: "26px",
            }}
          >
            IZ
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "30px", fontWeight: 900, letterSpacing: "-0.02em" }}>
              IZISTAY
            </span>
            <span style={{ fontSize: "15px", color: "#FCD34D", fontWeight: 700 }}>
              AI AIRBNB CONCIERGE & QR GUIDEBOOK
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Votre Concierge IA multilingue 24h/24 dans chaque logement Airbnb.
          </div>
          <div style={{ fontSize: "24px", color: "#CBD5E1", lineHeight: 1.35 }}>
            QR Code Wi-Fi 1 clic · 6+ langues automatiques · Vente d&apos;Extras (départ tardif,
            transfert aéroport) · Affiche PDF prête à encadrer.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#6EE7B7",
            fontWeight: 700,
          }}
        >
          <span>-80% de messages répétitifs · +150 €/mois d&apos;extras</span>
          <span style={{ color: "#FFFFFF" }}>izistay.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
