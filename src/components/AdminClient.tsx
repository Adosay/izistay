"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Building2,
  Check,
  Copy,
  ExternalLink,
  Megaphone,
  QrCode,
  RefreshCw,
  Search,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";
import type { HostPlan } from "@/lib/plans";

interface AdminHost {
  id: string;
  email: string;
  fullName: string;
  companyName: string;
  plan: HostPlan;
  planStatus: string;
  planEndsAt: string | null;
  billingProvider: string | null;
  propertiesCount: number;
  viewsCount: number;
  chatsCount: number;
  createdAt: string;
}

interface AdminProperty {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  ownerEmail: string;
  viewsCount: number;
  chatsCount: number;
  createdAt: string;
}

interface AdminOverviewData {
  mode: "supabase" | "local";
  stats: {
    totalHosts: number;
    paidHosts: number;
    mrrEur: number;
    totalProperties: number;
    totalViews: number;
    totalChats: number;
    totalOrders: number;
    confirmedExtrasEur: number;
  };
  hosts: AdminHost[];
  properties: AdminProperty[];
}

const PLAN_BADGES: Record<HostPlan, string> = {
  free: "border-white/15 bg-white/5 text-zinc-300",
  host: "border-sky-400/40 bg-sky-500/15 text-sky-300",
  conciergerie: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  agence: "border-amber-400/40 bg-amber-400/15 text-amber-300",
};

export function AdminClient({ adminEmail }: { adminEmail: string }) {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | HostPlan>("all");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  async function copyScript(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScript(key);
      setTimeout(() => setCopiedScript(null), 2200);
    } catch {
      // ignore
    }
  }

  async function loadOverview() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = (await res.json()) as AdminOverviewData & { error?: string };
      if (!res.ok) {
        setError(json.error || "Impossible de charger le tableau de bord Admin.");
        return;
      }
      setData(json);
    } catch {
      setError("Erreur réseau lors du chargement.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOverview();
  }, []);

  const filteredHosts = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.hosts.filter((h) => {
      if (planFilter !== "all" && h.plan !== planFilter) return false;
      if (!q) return true;
      return (
        h.email.toLowerCase().includes(q) ||
        h.fullName.toLowerCase().includes(q) ||
        h.companyName.toLowerCase().includes(q)
      );
    });
  }, [data, query, planFilter]);

  async function changeHostPlan(
    host: AdminHost,
    newPlan: HostPlan,
    durationDays: number | null
  ) {
    setBusyUserId(host.id);
    setToast(null);
    try {
      const res = await fetch("/api/admin/overview", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: host.id,
          email: host.email,
          fullName: host.fullName,
          companyName: host.companyName,
          plan: newPlan,
          durationDays,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setToast(`⚠️ ${json.error || "Erreur mise à jour"}`);
        return;
      }
      const durLabel =
        newPlan === "free"
          ? ""
          : durationDays
          ? ` (${durationDays} jours)`
          : " (illimité)";
      setToast(`✓ ${host.email} passé en plan ${newPlan.toUpperCase()}${durLabel}`);
      await loadOverview();
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#070E0C] pb-16 text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070E0C]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              <h1 className="text-sm font-black text-white">IZISTAY · Super Admin</h1>
            </div>
            <span className="hidden sm:inline text-xs text-zinc-500">({adminEmail})</span>
          </div>

          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10 transition disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pt-6 sm:px-6">
        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-xs text-red-200">
            ⚠️ {error}
          </div>
        )}
        {toast && (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
            {toast}
          </div>
        )}

        {/* KPIs */}
        {data && (
          <>
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[
                {
                  icon: Users,
                  label: "Comptes Hôtes",
                  value: String(data.stats.totalHosts),
                  sub: `${data.stats.paidHosts} payants/actifs`,
                  color: "text-white",
                },
                {
                  icon: TrendingUp,
                  label: "MRR estimé",
                  value: `${data.stats.mrrEur} €`,
                  sub: "/ mois (hors admin)",
                  color: "text-amber-300",
                },
                {
                  icon: Building2,
                  label: "Logements créés",
                  value: String(data.stats.totalProperties),
                  sub: `${data.stats.totalViews} vues voyageurs`,
                  color: "text-emerald-400",
                },
                {
                  icon: Bot,
                  label: "Conversations IA",
                  value: String(data.stats.totalChats),
                  sub: "questions résolues",
                  color: "text-sky-400",
                },
                {
                  icon: TrendingUp,
                  label: "Extras confirmés",
                  value: `${data.stats.confirmedExtrasEur} €`,
                  sub: `${data.stats.totalOrders} demandes`,
                  color: "text-emerald-300",
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-white/10 bg-[#0D1714] p-4 space-y-1"
                >
                  <kpi.icon className="h-4 w-4 text-zinc-400" />
                  <p className={`text-2xl font-black ${kpi.color}`}>{kpi.value}</p>
                  <p className="text-[11px] font-bold text-zinc-300">{kpi.label}</p>
                  <p className="text-[10px] text-zinc-500">{kpi.sub}</p>
                </div>
              ))}
            </section>

            {/* Gestion des Hôtes & Plans */}
            <section className="rounded-3xl border border-white/10 bg-[#0D1714] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-white">
                    Gestion des Hôtes & Conciergeries ({filteredHosts.length})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Active un essai 7 jours, un abonnement 30 jours ou un plan Agence en 1 clic.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Rechercher nom, société, email…"
                      className="rounded-xl border border-white/15 bg-[#070E0C] pl-8 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none w-60"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    {(["all", "free", "host", "conciergerie", "agence"] as const).map((pf) => (
                      <button
                        key={pf}
                        type="button"
                        onClick={() => setPlanFilter(pf)}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                          planFilter === pf
                            ? "bg-emerald-400 text-[#06130E]"
                            : "border border-white/10 bg-white/5 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {pf === "all" ? "Tous" : pf.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredHosts.map((h) => {
                  const isBusy = busyUserId === h.id;
                  return (
                    <div
                      key={h.id}
                      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#08100D] p-4 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-black text-white">{h.fullName}</span>
                          {h.companyName && (
                            <span className="text-[11px] text-emerald-300 font-semibold">
                              · {h.companyName}
                            </span>
                          )}
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-black uppercase ${PLAN_BADGES[h.plan]}`}
                          >
                            {h.plan}
                          </span>
                          {h.planEndsAt && (
                            <span className="text-[10px] text-zinc-400">
                              fin {new Date(h.planEndsAt).toLocaleDateString("fr-FR")}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 truncate">
                          {h.email} · {h.propertiesCount} logement(s) · {h.viewsCount} vues ·{" "}
                          {h.chatsCount} chats IA · inscrit le{" "}
                          {new Date(h.createdAt).toLocaleDateString("fr-FR")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void changeHostPlan(h, "free", null)}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-bold text-zinc-300 hover:bg-white/10 disabled:opacity-40"
                        >
                          Free
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void changeHostPlan(h, "host", 30)}
                          className="rounded-lg border border-sky-400/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-bold text-sky-300 hover:bg-sky-500/20 disabled:opacity-40"
                        >
                          Host 30j
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void changeHostPlan(h, "conciergerie", 7)}
                          className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40"
                        >
                          Essai 7j
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void changeHostPlan(h, "conciergerie", 30)}
                          className="rounded-lg bg-emerald-400 px-2.5 py-1.5 text-[11px] font-black text-[#06130E] hover:bg-emerald-300 disabled:opacity-40"
                        >
                          Conciergerie 30j
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void changeHostPlan(h, "agence", null)}
                          className="rounded-lg border border-amber-400/45 bg-amber-400/15 px-2.5 py-1.5 text-[11px] font-black text-amber-300 hover:bg-amber-400/25 disabled:opacity-40"
                        >
                          Agence ∞
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Kit Prospection 0€ pub — Vendre aujourd'hui */}
            <section className="rounded-3xl border border-amber-400/30 bg-[#121914] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-amber-300" />
                <div>
                  <h2 className="text-base font-black text-white">
                    Kit Prospection (Vendre aujourd&apos;hui sans budget pub)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Copiez un message prêt à envoyer sur Instagram / WhatsApp / Email à 20 conciergeries par jour.
                  </p>
                </div>
              </div>

              {(() => {
                const origin =
                  typeof window !== "undefined" ? window.location.origin : "https://izistay.vercel.app";
                const sampleSlug = data.properties[0]?.slug || "loft-marais-paris";
                const demoUrl = `${origin}/stay/${sampleSlug}`;
                const scripts = [
                  {
                    id: "ig_fr",
                    title: "DM Instagram — Conciergerie France / Europe (49 €/mois)",
                    body: `Bonjour ! Je vois que vous gérez plusieurs logements courte durée.\n\nJ'ai développé IZISTAY : un QR code à poser dans chaque appart qui donne aux voyageurs le Wi-Fi en 1 clic, un Concierge IA 24h/24 dans leur langue (FR/EN/ES/DE/AR) et la réservation de départs tardifs à 25 € (1 seul départ tardif rembourse tout l'abonnement).\n\nTestez une démo live en 10 secondes ici : ${demoUrl}\n\nSi vous voulez, je crée gratuitement la démo d'un de vos logements aujourd'hui !`,
                  },
                  {
                    id: "wa_sn",
                    title: "WhatsApp — Résidences meublées Dakar / Saly / Marrakech",
                    body: `Salam / Bonjour ! Je travaille avec des résidences et villas meublées pour automatiser l'accueil des voyageurs (diaspora & touristes).\n\nAvec un QR code dans l'appartement, vos clients ont le Wi-Fi en 1 clic, un concierge IA 24h/24 qui répond dans leur langue, et un bouton pour commander directement vos extras (transfert aéroport, départ tardif, ménage).\n\nRegardez la démo sur téléphone : ${demoUrl}\n\nJe peux vous offrir 7 jours d'essai gratuit sur votre premier logement si ça vous intéresse.`,
                  },
                  {
                    id: "email_ag",
                    title: "Email froid — Agence / Conciergerie (10+ logements)",
                    body: `Objet : -80% de messages voyageurs + départs tardifs automatiques\n\nBonjour,\n\nVos équipes répondent probablement chaque semaine aux mêmes questions (code Wi-Fi, boîte à clés, climatisation, restaurants, heure de départ).\n\nNous avons créé IZISTAY : un livret d'accueil digital + Concierge IA multilingue 24h/24 accessible par simple QR code (sans application à télécharger) + boutique d'extras intégrée (late check-out, transfert aéroport).\n\nAperçu en direct (10 sec) : ${demoUrl}\n\nSouhaitez-vous que je vous prépare gratuitement un QR code de test aux couleurs de votre conciergerie pour l'un de vos logements ?\n\nBien cordialement,\nSadikh — IZISTAY`,
                  },
                ];
                return (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                    {scripts.map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#08100D] p-4 space-y-3"
                      >
                        <div className="space-y-2">
                          <p className="text-xs font-black text-amber-300">{s.title}</p>
                          <p className="whitespace-pre-line text-[11px] leading-relaxed text-zinc-300 line-clamp-6">
                            {s.body}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyScript(s.id, s.body)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-black text-[#0A110E] hover:bg-amber-300 transition"
                        >
                          {copiedScript === s.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Message copié !</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copier ce script</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </section>

            {/* Tous les logements de la plateforme */}
            <section className="rounded-3xl border border-white/10 bg-[#0D1714] p-5 space-y-4">
              <h2 className="text-base font-black text-white">
                Tous les logements IZISTAY ({data.properties.length})
              </h2>
              {data.properties.length === 0 ? (
                <p className="text-xs text-zinc-400">Aucun logement enregistré pour l&apos;instant.</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {data.properties.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#08100D] p-3.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-black text-white truncate">{p.name}</p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {p.city}, {p.country} · {p.ownerEmail}
                        </p>
                        <p className="text-[10px] text-emerald-300">
                          {p.viewsCount} vues · {p.chatsCount} chats IA
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Link
                          href={`/stay/${p.slug}`}
                          target="_blank"
                          className="rounded-lg bg-emerald-400/15 border border-emerald-400/35 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-400/25 inline-flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Voir</span>
                        </Link>
                        <Link
                          href={`/dashboard/qr/${p.slug}`}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-bold text-zinc-300 hover:bg-white/10 inline-flex items-center gap-1"
                        >
                          <QrCode className="h-3 w-3" />
                          <span>QR</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
