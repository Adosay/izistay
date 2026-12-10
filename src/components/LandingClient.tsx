"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  Clock,
  Globe2,
  QrCode,
  Sparkles,
  TrendingUp,
  Wifi,
} from "lucide-react";

type Lang = "fr" | "en";

const PLANS = [
  {
    id: "free",
    nameFr: "Découverte",
    nameEn: "Starter Free",
    priceEur: "0 €",
    priceUsd: "$0",
    periodFr: "/ mois",
    periodEn: "/ month",
    highlight: false,
    featuresFr: [
      "1 logement actif",
      "Livret digital + QR Code imprimable",
      "20 réponses Concierge IA / mois",
      "Badge « Propulsé par IZISTAY »",
    ],
    featuresEn: [
      "1 active property",
      "Digital guidebook + printable QR Code",
      "20 AI Concierge replies / month",
      "\"Powered by IZISTAY\" badge",
    ],
  },
  {
    id: "host",
    nameFr: "Host",
    nameEn: "Host",
    priceEur: "19 €",
    priceUsd: "$19",
    periodFr: "/ mois",
    periodEn: "/ month",
    highlight: false,
    featuresFr: [
      "Jusqu'à 3 logements",
      "Concierge IA multilingue illimité",
      "Vente d'Extras (départ tardif, transferts)",
      "Affiche QR PDF haute définition sans pub",
    ],
    featuresEn: [
      "Up to 3 properties",
      "Unlimited multilingual AI Concierge",
      "Paid Upsell Extras (late check-out, airport)",
      "HD printable QR poster without watermark",
    ],
  },
  {
    id: "conciergerie",
    nameFr: "Conciergerie",
    nameEn: "Concierge Pro",
    priceEur: "49 €",
    priceUsd: "$49",
    periodFr: "/ mois",
    periodEn: "/ month",
    highlight: true,
    badgeFr: "Le plus populaire",
    badgeEn: "Most Popular",
    featuresFr: [
      "Jusqu'à 15 logements",
      "Marque blanche (votre logo & nom)",
      "Import annonce Airbnb en 30 secondes",
      "Alertes demandes Extras WhatsApp & Email",
      "Statistiques questions voyageurs",
    ],
    featuresEn: [
      "Up to 15 properties",
      "White-label branding (your logo & brand)",
      "30-second Airbnb listing auto-import",
      "Instant WhatsApp & Email extra alerts",
      "Guest question analytics",
    ],
  },
  {
    id: "agence",
    nameFr: "Agence",
    nameEn: "Agency",
    priceEur: "99 €",
    priceUsd: "$99",
    periodFr: "/ mois",
    periodEn: "/ month",
    highlight: false,
    featuresFr: [
      "Jusqu'à 50 logements",
      "Multi-utilisateurs & marque blanche complète",
      "Domaine personnalisé",
      "Support prioritaire WhatsApp",
    ],
    featuresEn: [
      "Up to 50 properties",
      "Team seats & full white-label",
      "Custom domain",
      "Priority WhatsApp support",
    ],
  },
];

export function LandingClient() {
  const [lang, setLang] = useState<Lang>("fr");
  const isFr = lang === "fr";
  const t = (fr: string, en: string) => (isFr ? fr : en);

  return (
    <div className="min-h-screen bg-[#070E0C] text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070E0C]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-[#05110D] font-black shadow-lg shadow-emerald-500/20">
              IZ
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-white">IZISTAY</span>
              <span className="ml-1.5 hidden sm:inline-block rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                AI Concierge
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-zinc-300">
            <a href="#features" className="hover:text-white transition">
              {t("Fonctionnalités", "Features")}
            </a>
            <a href="#demos" className="hover:text-white transition">
              {t("Démos en direct", "Live Demos")}
            </a>
            <a href="#pricing" className="hover:text-white transition">
              {t("Tarifs", "Pricing")}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLang(isFr ? "en" : "fr")}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
            >
              {isFr ? "🇬🇧 EN" : "🇫🇷 FR"}
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-black text-[#06130E] hover:bg-emerald-300 transition shadow-lg shadow-emerald-500/20"
            >
              <span>{t("Espace Hôte", "Host Dashboard")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.16),transparent_60%)]" />
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {t(
                    "Conçu pour les hôtes Airbnb & conciergeries courte durée",
                    "Built for Airbnb hosts & short-term rental concierges"
                  )}
                </span>
              </div>

              <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
                {t(
                  "Votre Concierge IA multilingue 24h/24 dans chaque logement Airbnb.",
                  "Your 24/7 Multilingual AI Concierge inside every Airbnb."
                )}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                {t(
                  "Un simple QR code dans l'appartement : vos voyageurs copient le Wi-Fi en 1 clic, posent leurs questions dans leur langue (FR, EN, ES, DE, AR…) et réservent vos extras rentables (départ tardif, transfert aéroport, ménage).",
                  "One framed QR code in your rental: guests copy Wi-Fi in 1 tap, chat in their own language (EN, FR, ES, DE, AR…), and book profitable stay extras (late check-out, airport transfer, cleaning)."
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3.5 text-sm font-black text-[#06130E] hover:bg-emerald-300 transition shadow-xl shadow-emerald-500/20"
                >
                  <span>{t("Créer mon concierge gratuit (60s)", "Create my free concierge (60s)")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/stay/loft-marais-paris"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-bold text-white hover:border-emerald-400/50 hover:bg-white/10 transition"
                >
                  <QrCode className="h-4 w-4 text-emerald-400" />
                  <span>{t("Tester la vue Voyageur →", "Try Live Guest View →")}</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-xl font-black text-emerald-400">-80%</p>
                  <p className="text-[11px] text-zinc-400">
                    {t("de messages répétitifs", "repetitive guest messages")}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-black text-amber-300">+150 €</p>
                  <p className="text-[11px] text-zinc-400">
                    {t("d'extras / logement / mois", "upsell extras / listing / mo")}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-black text-white">60 sec</p>
                  <p className="text-[11px] text-zinc-400">
                    {t("pour générer le QR PDF", "to print your QR poster")}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Phone Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm rounded-[2rem] border border-white/15 bg-[#0E1916] p-4 shadow-2xl shadow-emerald-950/60">
                <div className="rounded-[1.5rem] border border-white/10 bg-[#08100E] p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        IZISTAY · PARIS 3ᵉ
                      </p>
                      <h3 className="text-sm font-black text-white">Loft Lumière — Le Marais</h3>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                      ● IA 24/7
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                      <Wifi className="h-4 w-4 text-emerald-400 mb-1" />
                      <p className="text-[11px] font-bold text-white">Wi-Fi Fibre 5G</p>
                      <p className="text-[10px] text-zinc-400">Copier en 1 clic</p>
                    </div>
                    <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-2.5">
                      <Clock className="h-4 w-4 text-amber-300 mb-1" />
                      <p className="text-[11px] font-bold text-white">Départ tardif 13h</p>
                      <p className="text-[10px] text-amber-200">+25 € · 1 clic</p>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl border border-white/10 bg-[#0D1714] p-3 text-xs">
                    <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-emerald-500/20 px-3 py-2 text-emerald-100">
                      Hi! How do I turn on the AC and can we check out at 1pm?
                    </div>
                    <div className="mr-auto max-w-[92%] rounded-xl rounded-tl-sm bg-white/5 px-3 py-2 text-zinc-200">
                      Hello! Use the white remote on the living room wall (21°C recommended). For a{" "}
                      <strong className="text-amber-300">1:00 PM Late Check-out (25 €)</strong>, tap
                      the Extras button below — instant request!
                    </div>
                  </div>

                  <Link
                    href="/stay/loft-marais-paris"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-2.5 text-xs font-black text-[#06130E] hover:bg-emerald-300 transition"
                  >
                    <span>{t("Ouvrir cette démo interactive →", "Open this live demo →")}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-white/10 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t("Pourquoi les conciergeries adoptent IZISTAY", "Why hosts & concierges switch to IZISTAY")}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {t(
                "Moins de support à 23h. Plus d'avis 5★ et plus de revenus par séjour.",
                "Less 11 PM support. More 5★ reviews and more revenue per stay."
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Bot,
                title: t("Concierge IA fiable", "Grounded AI Concierge"),
                desc: t(
                  "Répond uniquement à partir des vraies infos de votre logement : zéro code inventé, zéro stress.",
                  "Answers strictly from your verified property facts — zero hallucinated codes or rules."
                ),
              },
              {
                icon: Globe2,
                title: t("Multilingue instantané", "Instant Multilingual"),
                desc: t(
                  "Vous remplissez en français, vos voyageurs américains, espagnols, allemands ou arabes lisent dans leur langue.",
                  "Enter details once in French or English — international guests read and chat in their native language."
                ),
              },
              {
                icon: TrendingUp,
                title: t("Boutique d'Extras 1 clic", "1-Click Upsell Extras"),
                desc: t(
                  "Un seul départ tardif à 25 € rembourse déjà tout votre abonnement mensuel IZISTAY.",
                  "Just one 25 € late check-out pays for your entire monthly IZISTAY subscription."
                ),
              },
              {
                icon: QrCode,
                title: t("Affiche QR PDF prête", "Print-Ready QR Poster"),
                desc: t(
                  "Imprimez une affiche élégante avec QR code haute définition à encadrer dans l'entrée en 1 clic.",
                  "Generate a luxury framed QR code welcome sheet ready to print in 1 click."
                ),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#0D1714] p-5 space-y-3"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs leading-relaxed text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Demos */}
      <section id="demos" className="border-t border-white/10 py-14 bg-[#0A1310]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {t("Exemples prêts à tester", "Ready-to-test examples")}
              </p>
              <h2 className="text-2xl font-black text-white">
                {t("Testez l'expérience exacte de vos voyageurs", "Test the exact guest experience")}
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
            >
              {t("Ou créez votre propre logement en 60s →", "Or create your own listing in 60s →")}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[
              {
                slug: "loft-marais-paris",
                tag: "🇫🇷 Paris 3ᵉ · Europe",
                title: "Loft Lumière — Le Marais",
                desc: t(
                  "Appartement parisien avec arrivée autonome boîte à clés, guide Nespresso/clim et départ tardif à 25 €.",
                  "Parisian loft with self check-in lockbox, Nespresso/AC guide and 25 € late check-out."
                ),
              },
              {
                slug: "villa-teranga-dakar",
                tag: "🇸🇳 Almadies, Dakar · Resort",
                title: "Villa Teranga — Almadies",
                desc: t(
                  "Villa avec piscine, transfert aéroport AIBD à 45 €, cuisinière privée et guide quartier.",
                  "Private pool villa with 45 € AIBD airport transfer, private chef option and local tips."
                ),
              },
            ].map((demo) => (
              <div
                key={demo.slug}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0F1B17] p-6 space-y-4"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                    {demo.tag}
                  </span>
                  <h3 className="text-lg font-black text-white">{demo.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{demo.desc}</p>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Link
                    href={`/stay/${demo.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-black text-[#06130E] hover:bg-emerald-300 transition"
                  >
                    <span>{t("Ouvrir le Concierge IA →", "Open AI Concierge →")}</span>
                  </Link>
                  <Link
                    href={`/dashboard/qr/${demo.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>{t("Voir l'affiche QR PDF", "View QR Poster")}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-white/10 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t("Tarifs simples & rentables", "Simple, high-ROI pricing")}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {t(
                "Rentabilisé dès le premier départ tardif vendu",
                "Pays for itself on your very first late check-out"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              {t(
                "Sans engagement. Commencez gratuitement avec 1 logement, puis passez à la vitesse supérieure.",
                "No lock-in. Start free with 1 listing and upgrade anytime."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 space-y-6 ${
                  plan.highlight
                    ? "border-emerald-400/70 bg-gradient-to-b from-emerald-950/60 to-[#0D1714] shadow-xl shadow-emerald-900/30"
                    : "border-white/10 bg-[#0D1714]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-black text-white">
                      {isFr ? plan.nameFr : plan.nameEn}
                    </h3>
                    {plan.highlight && (
                      <span className="rounded-full bg-emerald-400 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#06130E]">
                        {isFr ? plan.badgeFr : plan.badgeEn}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">
                      {isFr ? plan.priceEur : plan.priceUsd}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {isFr ? plan.periodFr : plan.periodEn}
                    </span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-zinc-300">
                    {(isFr ? plan.featuresFr : plan.featuresEn).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/dashboard"
                  className={`block w-full rounded-xl py-2.5 text-center text-xs font-black transition ${
                    plan.highlight
                      ? "bg-emerald-400 text-[#06130E] hover:bg-emerald-300"
                      : "border border-white/15 bg-white/5 text-white hover:border-emerald-400/50 hover:bg-white/10"
                  }`}
                >
                  {t("Commencer maintenant →", "Get started →")}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SEO */}
      <section className="border-t border-white/10 py-14 bg-[#0A1310]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t("Questions fréquentes", "Frequently Asked Questions")}
            </p>
            <h2 className="text-2xl font-black text-white">
              {t(
                "Tout savoir sur le Concierge IA & livret d'accueil QR Code IZISTAY",
                "Everything about IZISTAY AI Concierge & QR Welcome Book"
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                q: t(
                  "Comment fonctionne le Concierge IA Airbnb IZISTAY ?",
                  "How does the IZISTAY Airbnb AI Concierge work?"
                ),
                a: t(
                  "Vous renseignez votre logement en 60 secondes (ou en collant votre annonce Airbnb). IZISTAY génère une affiche QR code PDF : vos voyageurs la scannent, copient le Wi-Fi en 1 clic et discutent 24h/24 dans leur langue.",
                  "Add your listing details in 60 seconds (or paste your Airbnb listing). IZISTAY generates a print-ready QR poster: guests scan it for 1-tap Wi-Fi and 24/7 multilingual chat."
                ),
              },
              {
                q: t(
                  "Les voyageurs doivent-ils télécharger une application ?",
                  "Do guests need to download an app?"
                ),
                a: t(
                  "Non, zéro téléchargement et zéro compte à créer. Un simple scan avec l'appareil photo du téléphone ouvre instantanément le livret et le Concierge IA.",
                  "No app download or sign-up required. Scanning the QR code with any phone camera opens the guidebook instantly."
                ),
              },
              {
                q: t(
                  "Comment rentabiliser IZISTAY grâce aux extras ?",
                  "How do paid stay extras pay for IZISTAY?"
                ),
                a: t(
                  "Proposez vos propres options payantes (départ tardif à 25 €, transfert aéroport, ménage extra, lit bébé). Un seul départ tardif vendu rembourse déjà votre abonnement mensuel.",
                  "Offer your own upsells (25 € late check-out, airport pickup, extra cleaning). Just one late check-out pays for the entire month."
                ),
              },
              {
                q: t(
                  "Le mode marque blanche est-il inclus pour les conciergeries ?",
                  "Is white-label branding available for concierges?"
                ),
                a: t(
                  "Oui, dès le plan Conciergerie (49 €/mois jusqu'à 15 logements), vous affichez votre propre marque et masquez le badge IZISTAY sur la vue voyageur et l'affiche QR PDF.",
                  "Yes, starting on Concierge Pro ($49/mo for up to 15 listings), you showcase your own brand and remove the IZISTAY badge."
                ),
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-white/10 bg-[#0F1B17] p-5 space-y-2"
              >
                <h3 className="text-sm font-black text-white">{item.q}</h3>
                <p className="text-xs leading-relaxed text-zinc-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">
        <p>© {new Date().getFullYear()} IZISTAY — Concierge IA & Livret d&apos;Accueil Airbnb.</p>
      </footer>
    </div>
  );
}
