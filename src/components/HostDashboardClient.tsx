"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bot,
  Check,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  Home,
  LogOut,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  QrCode,
  Smartphone,
  Sparkles,
  Trash2,
  TrendingUp,
  Wand2,
  X,
} from "lucide-react";
import type { CurrentHost } from "@/lib/auth";
import { HOST_PLANS } from "@/lib/plans";
import type { ExtraOrder, Property } from "@/lib/types";

const WHATSAPP_CLOSING_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER || "221778771818"
).replace(/\D/g, "");

const BILLING_COUNTRIES = [
  { code: "SN", flag: "🇸🇳", label: "Sénégal", dial: "+221", placeholder: "77 123 45 67" },
  { code: "CI", flag: "🇨🇮", label: "Côte d'Ivoire", dial: "+225", placeholder: "07 12 34 56 78" },
  { code: "MA", flag: "🇲🇦", label: "Maroc", dial: "+212", placeholder: "6 12 34 56 78" },
  { code: "FR", flag: "🇫🇷", label: "France", dial: "+33", placeholder: "6 12 34 56 78" },
  { code: "HT", flag: "🇭🇹", label: "Haïti", dial: "+509", placeholder: "40 25 98 41" },
  { code: "BJ", flag: "🇧🇯", label: "Bénin", dial: "+229", placeholder: "01 97 12 34 56" },
  { code: "CM", flag: "🇨🇲", label: "Cameroun", dial: "+237", placeholder: "6 70 12 34 56" },
  { code: "OTHER", flag: "🌍", label: "Autre", dial: "+", placeholder: "+32 470 12 34 56" },
] as const;

export function HostDashboardClient({
  host,
  initialProperties,
  initialOrders,
  initialCountry,
  checkoutUrls,
}: {
  host: CurrentHost;
  initialProperties: Property[];
  initialOrders: ExtraOrder[];
  initialCountry?: string | null;
  checkoutUrls: {
    host: string | null;
    conciergerie: string | null;
    agence: string | null;
  };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [orders, setOrders] = useState<ExtraOrder[]>(initialOrders);
  const [showCreate, setShowCreate] = useState(false);
  const [showPlans, setShowPlans] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [billingBusy, setBillingBusy] = useState<string | null>(null);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [billingCountry, setBillingCountry] = useState<string>(() => {
    const known = new Set<string>(BILLING_COUNTRIES.map((c) => c.code));
    const init = (initialCountry || "").toUpperCase();
    return known.has(init) ? init : "SN";
  });
  const [billingPhone, setBillingPhone] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem("izistay_billing_phone") || "";
    } catch {
      return "";
    }
  });
  const [phoneMissingPulse, setPhoneMissingPulse] = useState(false);
  const [paymentBanner, setPaymentBanner] = useState<string | null>(null);

  const planDef = HOST_PLANS[host.plan];
  const activeCountryMeta =
    BILLING_COUNTRIES.find((c) => c.code === billingCountry) || BILLING_COUNTRIES[0];

  useEffect(() => {
    const paymentState = searchParams.get("payment");
    if (paymentState !== "return") return;
    const sale = searchParams.get("sale") || "";
    const planParam = searchParams.get("plan") || "";
    if (!sale) return;

    void (async () => {
      try {
        const res = await fetch(
          `/api/billing/verify?sale=${encodeURIComponent(sale)}&plan=${encodeURIComponent(planParam)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as { activated?: boolean; plan?: string };
        if (data.activated) {
          setPaymentBanner(
            `Paiement confirmé ! Votre plan IZISTAY ${(data.plan || planParam).toUpperCase()} est maintenant actif.`
          );
          router.refresh();
        }
      } catch {
        // ignore
      }
    })();
  }, [searchParams, router]);

  async function startCheckout(
    plan: "host" | "conciergerie" | "agence",
    method: "card" | "mobile_money"
  ) {
    const digits = billingPhone.replace(/\D/g, "");
    if (digits.length < 7) {
      setPhoneMissingPulse(true);
      setBillingError(
        `Indique ton vrai numéro de téléphone (${activeCountryMeta.dial} ${activeCountryMeta.placeholder}) ci-dessous avant de lancer le paiement sécurisé.`
      );
      return;
    }
    setPhoneMissingPulse(false);
    try {
      window.localStorage.setItem("izistay_billing_phone", billingPhone.trim());
    } catch {
      // ignore storage errors
    }

    setBillingBusy(`${plan}:${method}`);
    setBillingError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          method,
          customerPhone: billingPhone.trim(),
          customerCountry: billingCountry === "OTHER" ? undefined : billingCountry,
        }),
      });
      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setBillingError(
        data.error ||
          "Paiement automatique indisponible — utilisez le bouton WhatsApp Express ci-dessous."
      );
    } catch {
      setBillingError("Erreur réseau. Réessayez ou cliquez sur WhatsApp Express.");
    } finally {
      setBillingBusy(null);
    }
  }

  // Create form state
  const [rawListingText, setRawListingText] = useState("");
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    city: "Paris",
    country: "France",
    hostName: host.companyName || host.fullName || "",
    hostPhone: "",
    wifiName: "",
    wifiPassword: "",
    checkInTime: "15h00",
    checkOutTime: "11h00",
    accessInstructions: "",
    appliancesGuide: "",
    parkingInfo: "",
    currency: "EUR" as "EUR" | "USD" | "XOF",
  });

  const totalViews = properties.reduce((s, p) => s + p.viewsCount, 0);
  const totalChats = properties.reduce((s, p) => s + p.chatsCount, 0);
  const confirmedExtrasEur = orders
    .filter((o) => o.status === "confirmed")
    .reduce((s, o) => s + o.price, 0);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth");
    router.refresh();
  }

  async function handleAutoImport() {
    if (rawListingText.trim().length < 15) return;
    setImporting(true);
    try {
      const res = await fetch("/api/properties/import-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawListingText }),
      });
      const data = (await res.json()) as { parsed?: Partial<Property> };
      if (data.parsed) {
        setForm((prev) => ({
          ...prev,
          name: data.parsed?.name || prev.name,
          city: data.parsed?.city || prev.city,
          country: data.parsed?.country || prev.country,
          wifiName: data.parsed?.wifiName || prev.wifiName,
          checkInTime: data.parsed?.checkInTime || prev.checkInTime,
          checkOutTime: data.parsed?.checkOutTime || prev.checkOutTime,
          appliancesGuide: data.parsed?.appliancesGuide || prev.appliancesGuide,
        }));
      }
    } finally {
      setImporting(false);
    }
  }

  async function handleCreateProperty(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || saving) return;
    setSaving(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { property?: Property; error?: string; code?: string };
      if (!res.ok) {
        setCreateError(data.error || "Erreur lors de la création.");
        if (data.code === "PLAN_LIMIT_REACHED") {
          setShowPlans(true);
        }
        return;
      }
      if (data.property) {
        setProperties((prev) => [data.property!, ...prev]);
        setShowCreate(false);
        setRawListingText("");
        setForm({
          name: "",
          city: "Paris",
          country: "France",
          hostName: host.companyName || host.fullName || "",
          hostPhone: "",
          wifiName: "",
          wifiPassword: "",
          checkInTime: "15h00",
          checkOutTime: "11h00",
          accessInstructions: "",
          appliancesGuide: "",
          parkingInfo: "",
          currency: "EUR",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slug: string) {
    if (!window.confirm("Supprimer ce logement ?")) return;
    const res = await fetch(`/api/properties/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProperties((prev) => prev.filter((p) => p.slug !== slug));
    }
  }

  async function handleOrderStatus(orderId: string, status: ExtraOrder["status"]) {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    }
  }

  async function copyOutreachDm(prop: Property) {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://izistay.app";
    const url = `${origin}/stay/${prop.slug}`;
    const dm = `Bonjour ! J'ai vu votre logement "${prop.name}" (${prop.city}) et j'ai préparé un concierge IA multilingue gratuit pour répondre 24h/24 à vos voyageurs (Wi-Fi 1 clic, accès, bonnes adresses + vente de départs tardifs à 25 €).\n\nTestez votre démo live ici en 10 secondes : ${url}\n\nSi ça vous plaît, je vous génère l'affiche QR code imprimable gratuitement !`;
    try {
      await navigator.clipboard.writeText(dm);
      setCopiedId(prop.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-[#060D1F] pb-16 text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#060D1F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400 font-black text-[#061024] text-xs">
                IZ
              </div>
              <span className="text-sm font-black text-white">IZISTAY</span>
            </Link>
            <span className="text-xs text-zinc-500">/</span>
            <span className="text-xs font-bold text-emerald-300 truncate max-w-[160px] sm:max-w-none">
              {host.companyName || host.fullName}
            </span>
            <button
              type="button"
              onClick={() => setShowPlans(true)}
              className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-300 hover:bg-amber-400/20 transition"
            >
              <Crown className="h-3 w-3" />
              <span>
                {planDef.name} ({properties.length}/{planDef.maxProperties})
              </span>
            </button>
            {host.role === "admin" && (
              <Link
                href="/admin"
                className="rounded-full border border-emerald-400/40 bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-emerald-300 hover:bg-emerald-400/25 transition"
              >
                🛡️ Admin →
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setShowCreate(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-black text-[#061024] hover:bg-emerald-300 transition shadow-lg shadow-emerald-500/20"
            >
              <Plus className="h-4 w-4" />
              <span>Nouveau logement</span>
            </button>
            {host.mode === "supabase" ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                title="Déconnexion"
                className="rounded-xl border border-white/15 bg-white/5 p-2 text-zinc-300 hover:text-white hover:bg-white/10 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/auth"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300 hover:text-white transition"
              >
                Auth
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pt-6 sm:px-6">
        {paymentBanner && (
          <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-100 flex items-center justify-between gap-2">
            <span>✓ {paymentBanner}</span>
            <button
              type="button"
              onClick={() => setPaymentBanner(null)}
              className="text-emerald-200 hover:text-white"
            >
              ✕
            </button>
          </div>
        )}

        {host.mode === "local" && (
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.07] px-4 py-3 text-xs text-emerald-100 flex flex-wrap items-center justify-between gap-2">
            <span>
              ⚡ <strong>Mode Local prêt pour Supabase Cloud</strong> : dès que tu crées ton projet
              Supabase indépendant <strong>izistay</strong> et ajoutes les 3 clés dans{" "}
              <code>.env.local</code>, les comptes hôtes multi-clients + la BDD Cloud s&apos;activent
              automatiquement.
            </span>
          </div>
        )}

        {/* KPIs */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              icon: Home,
              label: `Logements (${planDef.name})`,
              value: `${properties.length} / ${planDef.maxProperties}`,
              color: "text-white",
            },
            {
              icon: MessageSquare,
              label: "Scans / Vues voyageurs",
              value: String(totalViews),
              color: "text-emerald-400",
            },
            {
              icon: Bot,
              label: "Questions résolues par IA",
              value: String(totalChats),
              color: "text-sky-400",
            },
            {
              icon: TrendingUp,
              label: "Extras confirmés",
              value: `${confirmedExtrasEur} €`,
              color: "text-amber-300",
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-white/10 bg-[#0D1B38] p-4 space-y-1.5"
            >
              <kpi.icon className="h-4 w-4 text-zinc-400" />
              <p className={`text-2xl font-black ${kpi.color}`}>{kpi.value}</p>
              <p className="text-[11px] text-zinc-400">{kpi.label}</p>
            </div>
          ))}
        </section>

        {/* Properties Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-white">Vos logements & Concierges IA</h2>
            <p className="text-xs text-zinc-400">
              Astuce prospection : créez une démo pour une conciergerie puis cliquez sur « Copier DM » !
            </p>
          </div>

          {properties.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-400/35 bg-[#0D1B38] p-8 text-center space-y-3">
              <p className="text-sm font-bold text-white">Aucun logement créé pour le moment</p>
              <p className="text-xs text-zinc-400">
                Collez une annonce Airbnb et créez votre premier Concierge IA + QR code en 60 secondes.
              </p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-black text-[#061024]"
              >
                <Plus className="h-4 w-4" />
                <span>Créer mon premier logement</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1B38] p-5 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          {prop.city}, {prop.country}
                        </p>
                        <h3 className="text-base font-black text-white">{prop.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDelete(prop.slug)}
                        title="Supprimer"
                        className="rounded-lg border border-white/10 p-1.5 text-zinc-500 hover:border-red-400/40 hover:text-red-300 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-3 text-[11px] text-zinc-400">
                      <span>
                        Wi-Fi : <strong className="text-zinc-200">{prop.wifiName}</strong>
                      </span>
                      <span>• {prop.viewsCount} vues</span>
                      <span>• {prop.chatsCount} chats IA</span>
                      <span>• {prop.extras.filter((e) => e.enabled).length} extras</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                    <Link
                      href={`/stay/${prop.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-black text-[#061024] hover:bg-emerald-300 transition"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Vue Voyageur</span>
                    </Link>
                    <Link
                      href={`/dashboard/edit/${prop.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Éditer & Extras</span>
                    </Link>
                    <Link
                      href={`/dashboard/qr/${prop.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>QR PDF</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => void copyOutreachDm(prop)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/20 transition"
                    >
                      {copiedId === prop.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>DM copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copier DM</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Extra Orders */}
        <section className="space-y-4">
          <h2 className="text-lg font-black text-white">Demandes d&apos;Extras reçues</h2>
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D1B38] p-6 text-xs text-zinc-400">
              Aucune demande d&apos;extra pour le moment. Testez depuis une vue voyageur !
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D1B38] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-white">{ord.extraTitle}</span>
                      <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                        {ord.price} {ord.currency}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          ord.status === "confirmed"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : ord.status === "declined"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-amber-500/20 text-amber-200"
                        }`}
                      >
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {ord.propertyName} · Voyageur :{" "}
                      <strong className="text-zinc-200">{ord.guestName}</strong> ({ord.guestContact})
                      {ord.preferredTime ? ` · ${ord.preferredTime}` : ""}
                    </p>
                    {ord.note && <p className="text-[11px] italic text-zinc-400">« {ord.note} »</p>}
                  </div>

                  {ord.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleOrderStatus(ord.id, "confirmed")}
                        className="rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-black text-[#061024] hover:bg-emerald-300 transition"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleOrderStatus(ord.id, "declined")}
                        className="rounded-xl border border-white/15 px-3 py-1.5 text-xs font-bold text-zinc-300 hover:border-red-400/50 hover:text-red-300 transition"
                      >
                        Refuser
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Plans & Upgrade Modal */}
      {showPlans && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setShowPlans(false)}
        >
          <div
            className="w-full max-w-3xl rounded-3xl border border-amber-400/35 bg-[#0A1530] p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Abonnements IZISTAY (€ / $)
                </p>
                <h3 className="text-lg font-black text-white">
                  Passez au niveau supérieur pour gérer plus de logements
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPlans(false)}
                className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {billingError && (
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                ⚠️ {billingError}
              </div>
            )}

            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] px-3.5 py-2 text-[11px] text-zinc-300">
              🔒 Paiement 100 % automatique via notre partenaire sécurisé <strong>Chariow (boutique Adosay)</strong> — activation instantanée 24h/24 (Carte bancaire, Wave, Orange Money, MTN).
            </div>

            <div
              className={`rounded-2xl border bg-[#060D1F] p-3.5 space-y-3 transition ${
                phoneMissingPulse ? "border-amber-400/80 ring-1 ring-amber-400/40" : "border-white/10"
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-zinc-300 mr-1">
                  1. Pays :
                </span>
                {BILLING_COUNTRIES.map((c) => {
                  const active = billingCountry === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setBillingCountry(c.code)}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                        active
                          ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                          : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {c.flag} {c.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs text-zinc-200 font-semibold">
                  2. Votre numéro de téléphone / Mobile Money <span className="text-amber-300">*</span> :
                </label>
                <div className="flex items-center gap-1.5 w-full sm:w-72">
                  <span className="rounded-xl border border-white/15 bg-[#0D1B38] px-2.5 py-1.5 text-xs font-bold text-emerald-300">
                    {activeCountryMeta.dial}
                  </span>
                  <input
                    type="tel"
                    value={billingPhone}
                    onChange={(e) => {
                      setBillingPhone(e.target.value);
                      if (phoneMissingPulse) setPhoneMissingPulse(false);
                    }}
                    placeholder={activeCountryMeta.placeholder}
                    className="flex-1 rounded-xl border border-white/15 bg-[#0D1B38] px-3 py-1.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(["host", "conciergerie", "agence"] as const).map((pid) => {
                const p = HOST_PLANS[pid];
                const staticUrl = checkoutUrls[pid];
                const isCurrent = host.plan === pid;
                const waText = `Bonjour IZISTAY ! Je souhaite activer le plan ${p.name} (${p.priceEur} € / ${p.priceXof.toLocaleString("fr-FR")} FCFA par mois) pour mon compte ${host.email}.`;
                const waHref = `https://wa.me/${WHATSAPP_CLOSING_NUMBER}?text=${encodeURIComponent(waText)}`;
                return (
                  <div
                    key={pid}
                    className={`rounded-2xl border p-4 space-y-3 flex flex-col justify-between ${
                      pid === "conciergerie"
                        ? "border-emerald-400/60 bg-[#12264D]/80"
                        : "border-white/10 bg-[#0D1B38]"
                    }`}
                  >
                    <div className="space-y-2">
                      <h4 className="text-sm font-black text-white">{p.name}</h4>
                      <div>
                        <p className="text-2xl font-black text-emerald-400">
                          {p.priceEur} €{" "}
                          <span className="text-xs font-normal text-zinc-400">/ mois</span>
                        </p>
                        <p className="text-[11px] font-semibold text-amber-300">
                          ≈ {p.priceXof.toLocaleString("fr-FR")} FCFA / mois
                        </p>
                      </div>
                      <ul className="space-y-1 text-xs text-zinc-300">
                        <li>✓ Jusqu&apos;à {p.maxProperties} logements</li>
                        <li>✓ Concierge IA illimité</li>
                        <li>✓ Extras payants activés</li>
                        {p.whiteLabel && <li>✓ Marque blanche (sans badge IZISTAY)</li>}
                      </ul>
                    </div>

                    {isCurrent ? (
                      <span className="block rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2 text-center text-xs font-bold text-emerald-300">
                        Plan actif
                      </span>
                    ) : (
                      <div className="space-y-2">
                        <button
                          type="button"
                          disabled={billingBusy !== null}
                          onClick={() => void startCheckout(pid, "card")}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-400 py-2.5 text-xs font-black text-[#061024] hover:bg-emerald-300 transition disabled:opacity-50"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>
                            {billingBusy === `${pid}:card`
                              ? "Redirection…"
                              : `Carte bancaire (${p.priceEur} €)`}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={billingBusy !== null}
                          onClick={() => void startCheckout(pid, "mobile_money")}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-[11px] font-bold text-zinc-200 hover:bg-white/10 transition disabled:opacity-50"
                        >
                          <Smartphone className="h-3.5 w-3.5 text-sky-400" />
                          <span>
                            {billingBusy === `${pid}:mobile_money`
                              ? "Redirection…"
                              : "Wave / Orange Money"}
                          </span>
                        </button>
                        {staticUrl && (
                          <a
                            href={staticUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-center text-[10px] text-zinc-400 underline hover:text-white"
                          >
                            Lien de paiement direct →
                          </a>
                        )}
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 py-1.5 text-[11px] font-bold text-[#4ADE80] hover:bg-[#25D366]/20 transition"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Activation WhatsApp (2 min)</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Create Property Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="my-auto w-full max-w-2xl rounded-3xl border border-emerald-400/35 bg-[#0A1530] p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Création rapide (60 secondes)
                </p>
                <h3 className="text-lg font-black text-white">Créer un Concierge IA Airbnb</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createError && (
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                ⚠️ {createError}
              </div>
            )}

            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-4 space-y-2.5">
              <label className="block text-xs font-bold text-emerald-300">
                ⚡ Option Magique : collez la description Airbnb pour pré-remplir automatiquement
              </label>
              <textarea
                rows={3}
                value={rawListingText}
                onChange={(e) => setRawListingText(e.target.value)}
                placeholder="Collez ici le titre et la description d'une annonce Airbnb..."
                className="w-full rounded-xl border border-white/15 bg-[#060D1F] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={importing || rawListingText.trim().length < 15}
                onClick={() => void handleAutoImport()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-black text-[#061024] hover:bg-emerald-300 transition disabled:opacity-40"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>{importing ? "Analyse en cours…" : "Auto-remplir avec l'IA"}</span>
              </button>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nom du logement *"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Ville (ex: Paris, Lyon, Marrakech, Dakar)"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.hostName}
                  onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                  placeholder="Nom de l'hôte / Conciergerie"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.hostPhone}
                  onChange={(e) => setForm({ ...form, hostPhone: e.target.value })}
                  placeholder="WhatsApp Hôte (ex: +33612345678)"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.wifiName}
                  onChange={(e) => setForm({ ...form, wifiName: e.target.value })}
                  placeholder="Nom réseau Wi-Fi"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.wifiPassword}
                  onChange={(e) => setForm({ ...form, wifiPassword: e.target.value })}
                  placeholder="Mot de passe Wi-Fi"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.checkInTime}
                  onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
                  placeholder="Heure d'arrivée (ex: 15h00)"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.checkOutTime}
                  onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
                  placeholder="Heure de départ (ex: 11h00)"
                  className="rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <textarea
                rows={2}
                value={form.accessInstructions}
                onChange={(e) => setForm({ ...form, accessInstructions: e.target.value })}
                placeholder="Instructions d'accès / boîte à clés / digicode"
                className="w-full rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
              <textarea
                rows={3}
                value={form.appliancesGuide}
                onChange={(e) => setForm({ ...form, appliancesGuide: e.target.value })}
                placeholder="Mode d'emploi équipements (clim, chauffage, TV, machine à café...)"
                className="w-full rounded-xl border border-white/15 bg-[#060D1F] px-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-emerald-400 py-3 text-sm font-black text-[#061024] hover:bg-emerald-300 transition disabled:opacity-50"
              >
                {saving ? "Création…" : "Créer le Concierge IA & le QR Code →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
