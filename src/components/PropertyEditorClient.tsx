"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ExternalLink, Plus, QrCode, Save, Trash2 } from "lucide-react";
import type { CustomSection, ExtraItem, LocalTip, Property } from "@/lib/types";

const SECTION_PRESETS: Array<{ icon: string; title: string; placeholder: string }> = [
  { icon: "🏊", title: "Piscine & Spa", placeholder: "Horaires d'ouverture, code portillon, serviettes…" },
  { icon: "🗑️", title: "Poubelles & Tri sélectif", placeholder: "Emplacement du local poubelles, bacs de tri…" },
  { icon: "🏥", title: "Urgences & Médecin", placeholder: "Numéros d'urgence, pharmacie de garde, clinique proche…" },
  { icon: "📺", title: "TV, Netflix & Box", placeholder: "Comment allumer la TV, accès Netflix/YouTube/IPTV…" },
  { icon: "👶", title: "Équipements Bébé", placeholder: "Lit parapluie, chaise haute, baignoire bébé…" },
  { icon: "🚕", title: "Taxis & Chauffeurs", placeholder: "Contacts taxis fiables, tarifs moyens aéroport…" },
];

export function PropertyEditorClient({
  property,
  canWhiteLabel,
}: {
  property: Property;
  canWhiteLabel: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: property.name,
    city: property.city,
    country: property.country,
    addressHint: property.addressHint,
    hostName: property.hostName,
    hostPhone: property.hostPhone,
    brandName: property.brandName || "",
    whiteLabel: property.whiteLabel,
    currency: property.currency,
    welcomeMessage: property.welcomeMessage,
    wifiName: property.wifiName,
    wifiPassword: property.wifiPassword,
    checkInTime: property.checkInTime,
    checkOutTime: property.checkOutTime,
    accessInstructions: property.accessInstructions,
    checkOutInstructions: property.checkOutInstructions,
    appliancesGuide: property.appliancesGuide,
    parkingInfo: property.parkingInfo,
    houseRulesText: property.houseRules.join("\n"),
  });

  const [extras, setExtras] = useState<ExtraItem[]>(property.extras);
  const [localTips, setLocalTips] = useState<LocalTip[]>(property.localTips);
  const [customSections, setCustomSections] = useState<CustomSection[]>(
    property.customSections || []
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function addCustomSection(preset?: { icon: string; title: string; placeholder?: string }) {
    setCustomSections((prev) => [
      ...prev,
      {
        id: `sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        icon: preset?.icon || "📌",
        title: preset?.title || "",
        content: "",
      },
    ]);
  }

  function moveCustomSection(index: number, delta: -1 | 1) {
    setCustomSections((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function addExtra() {
    setExtras((prev) => [
      ...prev,
      {
        id: `ext-${Date.now().toString(36)}`,
        title: "Nouvelle option (ex: Lit bébé)",
        description: "Installé dans la chambre avant votre arrivée.",
        price: form.currency === "XOF" ? 10000 : 20,
        currency: form.currency,
        icon: "sparkles",
        enabled: true,
      },
    ]);
  }

  function addLocalTip() {
    setLocalTips((prev) => [
      ...prev,
      {
        id: `tip-${Date.now().toString(36)}`,
        category: "restaurant",
        name: "",
        distance: "5 min à pied",
        note: "",
      },
    ]);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/properties/${encodeURIComponent(property.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          city: form.city,
          country: form.country,
          addressHint: form.addressHint,
          hostName: form.hostName,
          hostPhone: form.hostPhone,
          brandName: form.brandName || undefined,
          whiteLabel: canWhiteLabel ? form.whiteLabel : false,
          currency: form.currency,
          welcomeMessage: form.welcomeMessage,
          wifiName: form.wifiName,
          wifiPassword: form.wifiPassword,
          checkInTime: form.checkInTime,
          checkOutTime: form.checkOutTime,
          accessInstructions: form.accessInstructions,
          checkOutInstructions: form.checkOutInstructions,
          appliancesGuide: form.appliancesGuide,
          parkingInfo: form.parkingInfo,
          houseRules: form.houseRulesText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          extras: extras.filter((ex) => ex.title.trim()),
          localTips: localTips.filter((t) => t.name.trim()),
          customSections: customSections
            .map((s) => ({
              ...s,
              icon: s.icon.trim() || "📌",
              title: s.title.trim(),
              content: s.content.trim(),
            }))
            .filter((s) => s.title && s.content),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Erreur lors de l'enregistrement.");
        return;
      }
      setSavedMsg("Modifications enregistrées ! Le Concierge IA est mis à jour en direct.");
      router.refresh();
    } catch {
      setErrorMsg("Erreur réseau.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070E0C] pb-16 text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070E0C]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>
            <h1 className="text-sm font-black text-white truncate">Éditer · {property.name}</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/stay/${property.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Aperçu</span>
            </Link>
            <Link
              href={`/dashboard/qr/${property.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>QR PDF</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <form onSubmit={handleSave} className="space-y-6">
          {savedMsg && (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200 flex items-center gap-2">
              <Check className="h-4 w-4" />
              <span>{savedMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-200">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* 1. Identité & Hôte */}
          <section className="rounded-2xl border border-white/10 bg-[#0D1714] p-5 space-y-4">
            <h2 className="text-sm font-black text-white">1. Identité & Marque</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Nom du logement</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Nom de marque / Conciergerie</label>
                <input
                  type="text"
                  value={form.brandName}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  placeholder="Ex: Atelier Marais Conciergerie"
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Ville</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Pays</label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Nom Hôte affiché</label>
                <input
                  type="text"
                  value={form.hostName}
                  onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">WhatsApp Hôte</label>
                <input
                  type="text"
                  value={form.hostPhone}
                  onChange={(e) => setForm({ ...form, hostPhone: e.target.value })}
                  placeholder="+33612345678"
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Message de bienvenue</label>
              <textarea
                rows={2}
                value={form.welcomeMessage}
                onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-zinc-300">
              <input
                type="checkbox"
                disabled={!canWhiteLabel}
                checked={canWhiteLabel ? form.whiteLabel : false}
                onChange={(e) => setForm({ ...form, whiteLabel: e.target.checked })}
                className="h-4 w-4 rounded accent-emerald-400"
              />
              <span>
                Masquer le badge « Propulsé par IZISTAY » (Marque blanche — Plan Conciergerie / Agence)
              </span>
            </label>
          </section>

          {/* 2. Wi-Fi & Accès */}
          <section className="rounded-2xl border border-white/10 bg-[#0D1714] p-5 space-y-4">
            <h2 className="text-sm font-black text-white">2. Wi-Fi, Arrivée & Départ</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Réseau Wi-Fi</label>
                <input
                  type="text"
                  value={form.wifiName}
                  onChange={(e) => setForm({ ...form, wifiName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Mot de passe Wi-Fi</label>
                <input
                  type="text"
                  value={form.wifiPassword}
                  onChange={(e) => setForm({ ...form, wifiPassword: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Horaires Arrivée</label>
                <input
                  type="text"
                  value={form.checkInTime}
                  onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Heure Départ</label>
                <input
                  type="text"
                  value={form.checkOutTime}
                  onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Instructions d&apos;accès / Codes clés</label>
              <textarea
                rows={3}
                value={form.accessInstructions}
                onChange={(e) => setForm({ ...form, accessInstructions: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Instructions Départ (Check-out)</label>
              <textarea
                rows={2}
                value={form.checkOutInstructions}
                onChange={(e) => setForm({ ...form, checkOutInstructions: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Guide équipements (clim, TV, café, lave-linge…)</label>
              <textarea
                rows={4}
                value={form.appliancesGuide}
                onChange={(e) => setForm({ ...form, appliancesGuide: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Parking & Transports</label>
              <textarea
                rows={2}
                value={form.parkingInfo}
                onChange={(e) => setForm({ ...form, parkingInfo: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Règlement intérieur (1 règle par ligne)</label>
              <textarea
                rows={3}
                value={form.houseRulesText}
                onChange={(e) => setForm({ ...form, houseRulesText: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </section>

          {/* 3. Boutique d'Extras payants */}
          <section className="rounded-2xl border border-amber-400/30 bg-[#121914] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-black text-white">3. Boutique d&apos;Extras payants (Upsell)</h2>
                <p className="text-[11px] text-zinc-400">
                  Départ tardif, chauffeur aéroport, ménage, lit bébé…
                </p>
              </div>
              <button
                type="button"
                onClick={addExtra}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-[#0A110E] hover:bg-amber-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Ajouter un Extra</span>
              </button>
            </div>

            <div className="space-y-3">
              {extras.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-white/10 bg-[#0A110E] p-3.5 space-y-2.5"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={ex.title}
                      onChange={(e) =>
                        setExtras((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                      placeholder="Titre de l'extra"
                      className="sm:col-span-6 rounded-lg border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      value={ex.price}
                      onChange={(e) =>
                        setExtras((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, price: Number(e.target.value) || 0 } : item
                          )
                        )
                      }
                      className="sm:col-span-2 rounded-lg border border-white/15 bg-[#070E0C] px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={ex.currency}
                      onChange={(e) =>
                        setExtras((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, currency: e.target.value as ExtraItem["currency"] }
                              : item
                          )
                        )
                      }
                      className="sm:col-span-2 rounded-lg border border-white/15 bg-[#070E0C] px-2 py-2 text-xs text-white"
                    >
                      <option value="EUR">EUR (€)</option>
                      <option value="USD">USD ($)</option>
                      <option value="XOF">FCFA</option>
                    </select>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <label className="text-[11px] text-zinc-400 flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={ex.enabled}
                          onChange={(e) =>
                            setExtras((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, enabled: e.target.checked } : item
                              )
                            )
                          }
                          className="accent-emerald-400"
                        />
                        Actif
                      </label>
                      <button
                        type="button"
                        onClick={() => setExtras((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg border border-white/10 p-1.5 text-zinc-500 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={ex.description}
                    onChange={(e) =>
                      setExtras((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Courte description"
                    className="w-full rounded-lg border border-white/10 bg-[#070E0C] px-3 py-1.5 text-xs text-zinc-300"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 4. Bonnes adresses */}
          <section className="rounded-2xl border border-white/10 bg-[#0D1714] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white">4. Bonnes adresses autour</h2>
              <button
                type="button"
                onClick={addLocalTip}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Ajouter une adresse</span>
              </button>
            </div>
            <div className="space-y-2.5">
              {localTips.map((tip, idx) => (
                <div
                  key={tip.id}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-[#070E0C] p-3 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={tip.name}
                    onChange={(e) =>
                      setLocalTips((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                      )
                    }
                    placeholder="Nom (ex: Boulangerie Paul)"
                    className="sm:col-span-4 rounded-lg border border-white/15 bg-[#0D1714] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={tip.distance}
                    onChange={(e) =>
                      setLocalTips((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, distance: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Distance (3 min à pied)"
                    className="sm:col-span-3 rounded-lg border border-white/15 bg-[#0D1714] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={tip.note}
                    onChange={(e) =>
                      setLocalTips((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, note: e.target.value } : item))
                      )
                    }
                    placeholder="Conseil court"
                    className="sm:col-span-4 rounded-lg border border-white/15 bg-[#0D1714] px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setLocalTips((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 flex items-center justify-center rounded-lg border border-white/10 text-zinc-500 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Rubriques personnalisées (Livret + Concierge IA) */}
          <section className="rounded-2xl border border-emerald-400/30 bg-[#0D1A15] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-black text-white">
                  5. Rubriques personnalisées (Livret & Concierge IA)
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Ajoutez autant de rubriques que vous voulez : elles s&apos;affichent dans le livret
                  voyageur ET votre Concierge IA les apprend immédiatement dans toutes les langues.
                </p>
              </div>
              <button
                type="button"
                onClick={() => addCustomSection()}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-black text-[#06130E] hover:bg-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nouvelle rubrique</span>
              </button>
            </div>

            {/* Modèles rapides 1 clic */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-zinc-400 mr-1">Ajout rapide :</span>
              {SECTION_PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => addCustomSection(preset)}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-emerald-400/50 hover:text-white transition"
                >
                  {preset.icon} + {preset.title}
                </button>
              ))}
            </div>

            {customSections.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 bg-[#070E0C]/60 p-4 text-xs text-zinc-400">
                Aucune rubrique personnalisée pour le moment. Cliquez sur un bouton ci-dessus (ex:
                Piscine, Poubelles, Urgences, TV…) ou « Nouvelle rubrique ».
              </p>
            ) : (
              <div className="space-y-3">
                {customSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-white/10 bg-[#070E0C] p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={sec.icon}
                        onChange={(e) =>
                          setCustomSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, icon: e.target.value.slice(0, 4) } : item
                            )
                          )
                        }
                        title="Emoji / icône"
                        className="w-14 rounded-lg border border-white/15 bg-[#0D1714] px-2 py-1.5 text-center text-sm"
                      />
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) =>
                          setCustomSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Titre de la rubrique (ex: Piscine & Spa, Poubelles, Urgences…)"
                        className="flex-1 min-w-[180px] rounded-lg border border-white/15 bg-[#0D1714] px-3 py-1.5 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveCustomSection(idx, -1)}
                          title="Monter"
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === customSections.length - 1}
                          onClick={() => moveCustomSection(idx, 1)}
                          title="Descendre"
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCustomSections((prev) => prev.filter((_, i) => i !== idx))
                          }
                          title="Supprimer cette rubrique"
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-500 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={sec.content}
                      onChange={(e) =>
                        setCustomSections((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, content: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Rédigez les informations détaillées de cette rubrique (codes, horaires, consignes, numéros utiles…)"
                      className="w-full rounded-lg border border-white/10 bg-[#0D1714] px-3 py-2 text-xs text-zinc-200 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 py-3.5 text-sm font-black text-[#06130E] hover:bg-emerald-300 transition shadow-xl shadow-emerald-500/20 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Enregistrement…" : "Enregistrer toutes les modifications"}</span>
          </button>
        </form>
      </main>
    </div>
  );
}
