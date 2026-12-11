"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Car,
  Check,
  Clock,
  Copy,
  KeyRound,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";
import type { ExtraItem, GuestLang, Property } from "@/lib/types";

const LANG_OPTIONS: Array<{ code: GuestLang; flag: string; label: string }> = [
  { code: "fr", flag: "🇫🇷", label: "FR" },
  { code: "en", flag: "🇬🇧", label: "EN" },
  { code: "es", flag: "🇪🇸", label: "ES" },
  { code: "de", flag: "🇩🇪", label: "DE" },
  { code: "it", flag: "🇮🇹", label: "IT" },
  { code: "ar", flag: "🇸🇦", label: "AR" },
];

const UI_COPY: Record<
  GuestLang,
  {
    badge: string;
    wifi: string;
    copied: string;
    copyPassword: string;
    checkIn: string;
    checkOut: string;
    hostContact: string;
    aiTitle: string;
    aiPlaceholder: string;
    quickPrompts: string[];
    extrasTitle: string;
    extrasSubtitle: string;
    requestBtn: string;
    guideTitle: string;
    appliances: string;
    parking: string;
    rules: string;
    localTitle: string;
    modalTitle: string;
    submitExtra: string;
    extraSuccess: string;
  }
> = {
  fr: {
    badge: "Concierge IA 24/7",
    wifi: "Wi-Fi",
    copied: "Copié !",
    copyPassword: "Copier le mot de passe",
    checkIn: "Arrivée & Clés",
    checkOut: "Départ",
    hostContact: "Contacter l'hôte",
    aiTitle: "Posez n'importe quelle question au Concierge IA",
    aiPlaceholder: "Ex : Comment marche la clim ? Bon resto à côté ?",
    quickPrompts: [
      "Code Wi-Fi ?",
      "Comment entrer / clés ?",
      "Guide clim & café",
      "Bon resto proche ?",
      "Départ tardif possible ?",
    ],
    extrasTitle: "Services & Extras du séjour",
    extrasSubtitle: "Réservez en 1 clic — confirmation rapide par votre hôte.",
    requestBtn: "Réserver",
    guideTitle: "Guide complet du logement",
    appliances: "Équipements & Mode d'emploi",
    parking: "Parking & Transports",
    rules: "Règlement intérieur",
    localTitle: "Nos meilleures adresses autour",
    modalTitle: "Demander cette option",
    submitExtra: "Envoyer ma demande →",
    extraSuccess: "Demande envoyée ! Votre hôte va vous confirmer très vite.",
  },
  en: {
    badge: "24/7 AI Concierge",
    wifi: "Wi-Fi",
    copied: "Copied!",
    copyPassword: "Copy password",
    checkIn: "Check-in & Keys",
    checkOut: "Check-out",
    hostContact: "Message Host",
    aiTitle: "Ask your 24/7 AI Concierge anything",
    aiPlaceholder: "e.g., How does the AC work? Best nearby restaurant?",
    quickPrompts: [
      "Wi-Fi password?",
      "Check-in & keys?",
      "AC & coffee guide",
      "Best restaurant nearby?",
      "Late check-out?",
    ],
    extrasTitle: "Stay Extras & Upgrades",
    extrasSubtitle: "Request in 1 tap — fast confirmation from your host.",
    requestBtn: "Request",
    guideTitle: "Complete House Guide",
    appliances: "Appliances & How-to",
    parking: "Parking & Transit",
    rules: "House Rules",
    localTitle: "Our Favorite Local Spots",
    modalTitle: "Request this extra",
    submitExtra: "Send request →",
    extraSuccess: "Request sent! Your host will confirm shortly.",
  },
  es: {
    badge: "Conserje IA 24/7",
    wifi: "Wi-Fi",
    copied: "¡Copiado!",
    copyPassword: "Copiar contraseña",
    checkIn: "Llegada y llaves",
    checkOut: "Salida",
    hostContact: "Contactar anfitrión",
    aiTitle: "Pregunta al Conserje IA 24/7",
    aiPlaceholder: "Ej: ¿Cómo funciona el aire acondicionado?",
    quickPrompts: ["¿Contraseña Wi-Fi?", "¿Llegada y llaves?", "¿Restaurantes cerca?", "¿Salida tardía?"],
    extrasTitle: "Servicios Extras",
    extrasSubtitle: "Reserva en 1 clic con confirmación rápida.",
    requestBtn: "Solicitar",
    guideTitle: "Guía de la casa",
    appliances: "Electrodomésticos",
    parking: "Parking y Transporte",
    rules: "Normas de la casa",
    localTitle: "Recomendaciones locales",
    modalTitle: "Solicitar servicio",
    submitExtra: "Enviar solicitud →",
    extraSuccess: "¡Solicitud enviada! Tu anfitrión te confirmará pronto.",
  },
  de: {
    badge: "24/7 KI-Concierge",
    wifi: "WLAN",
    copied: "Kopiert!",
    copyPassword: "Passwort kopieren",
    checkIn: "Check-in & Schlüssel",
    checkOut: "Check-out",
    hostContact: "Gastgeber kontaktieren",
    aiTitle: "Frag deinen 24/7 KI-Concierge",
    aiPlaceholder: "z. B. Wie funktioniert die Klimaanlage?",
    quickPrompts: ["WLAN-Passwort?", "Check-in?", "Restaurants in der Nähe?", "Später Check-out?"],
    extrasTitle: "Extras & Services",
    extrasSubtitle: "Mit 1 Klick anfragen.",
    requestBtn: "Anfragen",
    guideTitle: "Hausguide",
    appliances: "Geräte & Hinweise",
    parking: "Parken & Transport",
    rules: "Hausregeln",
    localTitle: "Lokale Tipps",
    modalTitle: "Extra anfragen",
    submitExtra: "Anfrage senden →",
    extraSuccess: "Anfrage gesendet!",
  },
  it: {
    badge: "Concierge IA 24/7",
    wifi: "Wi-Fi",
    copied: "Copiato!",
    copyPassword: "Copia password",
    checkIn: "Check-in e Chiavi",
    checkOut: "Check-out",
    hostContact: "Contatta l'host",
    aiTitle: "Chiedi al Concierge IA 24/7",
    aiPlaceholder: "Es. Come funziona l'aria condizionata?",
    quickPrompts: ["Password Wi-Fi?", "Come entrare?", "Ristoranti vicini?", "Late check-out?"],
    extrasTitle: "Servizi Extra",
    extrasSubtitle: "Richiedi in 1 clic.",
    requestBtn: "Richiedi",
    guideTitle: "Guida dell'alloggio",
    appliances: "Elettrodomestici",
    parking: "Parcheggio e Trasporti",
    rules: "Regole della casa",
    localTitle: "Consigli locali",
    modalTitle: "Richiedi servizio",
    submitExtra: "Invia richiesta →",
    extraSuccess: "Richiesta inviata!",
  },
  ar: {
    badge: "مساعد ذكي 24/7",
    wifi: "واي فاي",
    copied: "تم النسخ!",
    copyPassword: "نسخ كلمة المرور",
    checkIn: "تسجيل الدخول والمفاتيح",
    checkOut: "المغادرة",
    hostContact: "تواصل مع المضيف",
    aiTitle: "اسأل المساعد الذكي في أي وقت",
    aiPlaceholder: "مثال: ما هي كلمة سر الواي فاي؟",
    quickPrompts: ["كلمة سر الواي فاي؟", "تعليمات الدخول؟", "أقرب مطعم؟", "مغادرة متأخرة؟"],
    extrasTitle: "خدمات إضافية",
    extrasSubtitle: "اطلب بنقرة واحدة.",
    requestBtn: "طلب",
    guideTitle: "دليل الشقة",
    appliances: "الأجهزة والتعليمات",
    parking: "المواقف والمواصلات",
    rules: "قواعد المنزل",
    localTitle: "أفضل الأماكن القريبة",
    modalTitle: "طلب هذه الخدمة",
    submitExtra: "إرسال الطلب",
    extraSuccess: "تم إرسال طلبك بنجاح!",
  },
};

function formatPrice(amount: number, currency: ExtraItem["currency"]): string {
  if (currency === "XOF") return `${amount.toLocaleString("fr-FR")} FCFA`;
  if (currency === "USD") return `$${amount}`;
  return `${amount} €`;
}

function buildWhatsAppLink(phone: string, text: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function GuestConciergeClient({ property }: { property: Property }) {
  const [lang, setLang] = useState<GuestLang>("fr");
  const [copiedWifi, setCopiedWifi] = useState(false);
  const [expandedCard, setExpandedCard] = useState<"checkin" | "checkout" | null>(null);

  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([
    {
      role: "assistant",
      content: property.welcomeMessage,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);

  const [selectedExtra, setSelectedExtra] = useState<ExtraItem | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestContact, setGuestContact] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [guestNote, setGuestNote] = useState("");
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderSuccessWa, setOrderSuccessWa] = useState<string | null>(null);
  const [orderDone, setOrderDone] = useState(false);

  const copy = UI_COPY[lang];
  const isRtl = lang === "ar";
  const enabledExtras = useMemo(
    () => property.extras.filter((e) => e.enabled),
    [property.extras]
  );

  const hostWaUrl = buildWhatsAppLink(
    property.hostPhone,
    `Bonjour ${property.hostName}, je séjourne à ${property.name}.`
  );

  async function handleCopyWifi() {
    try {
      await navigator.clipboard.writeText(property.wifiPassword);
      setCopiedWifi(true);
      setTimeout(() => setCopiedWifi(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || chatBusy) return;

    const nextMessages = [...messages, { role: "user" as const, content: clean }];
    setMessages(nextMessages);
    setChatInput("");
    setChatBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: property.slug,
          message: clean,
          lang,
          history: nextMessages.slice(-6),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || data.error || "Désolé, réessayez dans un instant.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Erreur réseau. Réessayez dans un instant." },
      ]);
    } finally {
      setChatBusy(false);
    }
  }

  async function submitExtraOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedExtra || orderBusy) return;
    setOrderBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: property.slug,
          extraId: selectedExtra.id,
          guestName,
          guestContact,
          preferredTime,
          note: guestNote,
        }),
      });
      if (res.ok) {
        const waMsg = `Bonjour ${property.hostName} ! Je souhaite réserver l'extra "${selectedExtra.title}" (${formatPrice(selectedExtra.price, selectedExtra.currency)}) pour ${property.name}. Nom : ${guestName}${preferredTime ? ` | Horaire : ${preferredTime}` : ""}${guestNote ? ` | Note : ${guestNote}` : ""}`;
        setOrderSuccessWa(buildWhatsAppLink(property.hostPhone, waMsg));
        setOrderDone(true);
      }
    } finally {
      setOrderBusy(false);
    }
  }

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[#070E0C] pb-16 text-zinc-100">
      {/* Top Language & Brand Bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070E0C]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 truncate">
              {property.brandName || "IZISTAY"} · {property.city}
            </p>
            <h1 className="text-sm font-black text-white truncate">{property.name}</h1>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto">
            {LANG_OPTIONS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  lang === l.code
                    ? "bg-emerald-400 text-[#06130E]"
                    : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                }`}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-5 px-4 pt-5">
        {/* Welcome Hero Card */}
        <section className="rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-[#0F241C] via-[#0B1713] to-[#09110E] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{copy.badge}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              {property.city}, {property.country}
            </span>
          </div>
          <h2 className="text-xl font-black text-white">{property.name}</h2>
          <p className="text-xs leading-relaxed text-zinc-300">{property.welcomeMessage}</p>
        </section>

        {/* 4 Quick-Access Cards */}
        <section className="grid grid-cols-2 gap-3">
          {/* Wi-Fi */}
          <button
            type="button"
            onClick={handleCopyWifi}
            className="rounded-2xl border border-emerald-400/35 bg-[#0D1A15] p-4 text-left space-y-1.5 hover:border-emerald-400 transition"
          >
            <div className="flex items-center justify-between">
              <Wifi className="h-5 w-5 text-emerald-400" />
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                {copiedWifi ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedWifi ? copy.copied : "1 clic"}
              </span>
            </div>
            <p className="text-xs font-bold text-zinc-400">{copy.wifi}</p>
            <p className="text-xs font-black text-white truncate">{property.wifiName}</p>
            <p className="text-[11px] font-mono text-emerald-300 truncate">
              {property.wifiPassword}
            </p>
          </button>

          {/* Check-in */}
          <button
            type="button"
            onClick={() => setExpandedCard(expandedCard === "checkin" ? null : "checkin")}
            className={`rounded-2xl border p-4 text-left space-y-1.5 transition ${
              expandedCard === "checkin"
                ? "border-amber-400/60 bg-amber-500/10"
                : "border-white/10 bg-[#0D1714] hover:border-white/25"
            }`}
          >
            <KeyRound className="h-5 w-5 text-amber-300" />
            <p className="text-xs font-bold text-zinc-400">{copy.checkIn}</p>
            <p className="text-xs font-black text-white line-clamp-2">{property.checkInTime}</p>
          </button>

          {/* Check-out */}
          <button
            type="button"
            onClick={() => setExpandedCard(expandedCard === "checkout" ? null : "checkout")}
            className={`rounded-2xl border p-4 text-left space-y-1.5 transition ${
              expandedCard === "checkout"
                ? "border-amber-400/60 bg-amber-500/10"
                : "border-white/10 bg-[#0D1714] hover:border-white/25"
            }`}
          >
            <Clock className="h-5 w-5 text-sky-400" />
            <p className="text-xs font-bold text-zinc-400">{copy.checkOut}</p>
            <p className="text-xs font-black text-white">{property.checkOutTime}</p>
          </button>

          {/* Host WhatsApp */}
          {hostWaUrl ? (
            <a
              href={hostWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-[#25D366]/35 bg-[#25D366]/10 p-4 text-left space-y-1.5 hover:bg-[#25D366]/15 transition"
            >
              <MessageCircle className="h-5 w-5 text-[#25D366]" />
              <p className="text-xs font-bold text-emerald-200">{copy.hostContact}</p>
              <p className="text-xs font-black text-white truncate">{property.hostName}</p>
            </a>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#0D1714] p-4 space-y-1.5">
              <MessageCircle className="h-5 w-5 text-zinc-400" />
              <p className="text-xs font-bold text-zinc-400">{copy.hostContact}</p>
              <p className="text-xs font-black text-white truncate">{property.hostName}</p>
            </div>
          )}
        </section>

        {/* Expanded Check-in / Check-out instructions */}
        {expandedCard && (
          <div className="rounded-2xl border border-amber-400/40 bg-[#141C18] p-4 text-xs leading-relaxed text-zinc-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="font-bold text-amber-300">
                {expandedCard === "checkin" ? copy.checkIn : copy.checkOut}
              </p>
              <button
                type="button"
                onClick={() => setExpandedCard(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="whitespace-pre-line">
              {expandedCard === "checkin"
                ? property.accessInstructions
                : property.checkOutInstructions}
            </p>
          </div>
        )}

        {/* 24/7 AI Concierge Chat */}
        <section className="rounded-3xl border border-emerald-400/30 bg-[#0C1613] p-4 space-y-3 shadow-xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400 text-[#06130E]">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-black text-white">{copy.aiTitle}</h3>
              <p className="text-[10px] text-emerald-300">● En ligne · Réponse instantanée</p>
            </div>
          </div>

          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto rounded-tr-sm bg-emerald-400 text-[#06130E] font-semibold"
                    : "mr-auto rounded-tl-sm border border-white/10 bg-white/[0.04] text-zinc-200"
                }`}
              >
                {m.content}
              </div>
            ))}
            {chatBusy && (
              <div className="mr-auto rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-zinc-400">
                …
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex flex-wrap gap-1.5">
            {copy.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={chatBusy}
                onClick={() => void sendMessage(prompt)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-emerald-400/50 hover:text-white transition"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(chatInput);
            }}
            className="flex items-center gap-2 pt-1"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={copy.aiPlaceholder}
              className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={chatBusy || !chatInput.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-[#06130E] hover:bg-emerald-300 transition disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>

        {/* Paid Stay Extras */}
        {enabledExtras.length > 0 && (
          <section className="rounded-3xl border border-amber-400/30 bg-[#121914] p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-black text-white">{copy.extrasTitle}</h3>
              <p className="text-xs text-zinc-400">{copy.extrasSubtitle}</p>
            </div>
            <div className="space-y-2.5">
              {enabledExtras.map((extra) => (
                <div
                  key={extra.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0A110E] p-3.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-bold text-white">{extra.title}</p>
                    <p className="text-[11px] text-zinc-400 line-clamp-2">{extra.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedExtra(extra);
                      setOrderDone(false);
                      setOrderSuccessWa(null);
                    }}
                    className="shrink-0 rounded-xl bg-amber-400 px-3 py-2 text-xs font-black text-[#0A110E] hover:bg-amber-300 transition"
                  >
                    {formatPrice(extra.price, extra.currency)} · {copy.requestBtn}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* House Guide */}
        <section className="rounded-3xl border border-white/10 bg-[#0D1714] p-5 space-y-4">
          <h3 className="text-sm font-black text-white">{copy.guideTitle}</h3>

          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {copy.appliances}
            </p>
            <p className="whitespace-pre-line text-xs leading-relaxed text-zinc-300">
              {property.appliancesGuide}
            </p>
          </div>

          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Car className="h-3.5 w-3.5" /> {copy.parking}
            </p>
            <p className="text-xs leading-relaxed text-zinc-300">{property.parkingInfo}</p>
          </div>

          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> {copy.rules}
            </p>
            <ul className="space-y-1 text-xs text-zinc-300">
              {property.houseRules.map((rule, i) => (
                <li key={i}>• {rule}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Custom Host Sections (Rubriques personnalisées du concierge) */}
        {property.customSections && property.customSections.length > 0 && (
          <section className="space-y-3">
            {property.customSections
              .filter((s) => s.title.trim() && s.content.trim())
              .map((sec) => (
                <div
                  key={sec.id}
                  className="rounded-3xl border border-emerald-400/20 bg-[#0D1814] p-5 space-y-2"
                >
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <span>{sec.icon || "📌"}</span>
                    <span>{sec.title}</span>
                  </h3>
                  <p className="whitespace-pre-line text-xs leading-relaxed text-zinc-300">
                    {sec.content}
                  </p>
                </div>
              ))}
          </section>
        )}

        {/* Local Tips */}
        {property.localTips.length > 0 && (
          <section className="rounded-3xl border border-white/10 bg-[#0D1714] p-5 space-y-3">
            <h3 className="text-sm font-black text-white">{copy.localTitle}</h3>
            <div className="space-y-2.5">
              {property.localTips.map((tip) => (
                <div
                  key={tip.id}
                  className="rounded-xl border border-white/5 bg-[#08100D] p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-white">{tip.name}</p>
                    <span className="text-[10px] font-semibold text-emerald-300">
                      {tip.distance}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">{tip.note}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Viral SaaS Footer (hidden on White-Label Conciergerie plans) */}
        {!property.whiteLabel && (
          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-zinc-400 hover:border-emerald-400/40 hover:text-emerald-300 transition"
            >
              <span>Propulsé par</span>
              <strong className="text-white">IZISTAY</strong>
              <span>· Créez votre Concierge IA Airbnb →</span>
            </Link>
          </div>
        )}
      </main>

      {/* Extra Booking Modal */}
      {selectedExtra && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedExtra(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-amber-400/40 bg-[#0B1411] p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {copy.modalTitle}
                </p>
                <h3 className="text-base font-black text-white">
                  {selectedExtra.title} — {formatPrice(selectedExtra.price, selectedExtra.currency)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExtra(null)}
                className="rounded-lg border border-white/10 p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderDone ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                  ✓ {copy.extraSuccess}
                </div>
                {orderSuccessWa && (
                  <a
                    href={orderSuccessWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-xs font-black text-[#06130E]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Confirmer aussi sur WhatsApp →</span>
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={submitExtraOrder} className="space-y-3">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Votre prénom & nom"
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={guestContact}
                  onChange={(e) => setGuestContact(e.target.value)}
                  placeholder="Votre WhatsApp ou Email"
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  placeholder="Date / heure souhaitée (ex: Dimanche 13h00)"
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={guestNote}
                  onChange={(e) => setGuestNote(e.target.value)}
                  placeholder="Précision facultative (n° de vol, nb de personnes...)"
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={orderBusy}
                  className="w-full rounded-xl bg-amber-400 py-3 text-xs font-black text-[#0A110E] hover:bg-amber-300 transition disabled:opacity-50"
                >
                  {orderBusy ? "Envoi…" : copy.submitExtra}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
