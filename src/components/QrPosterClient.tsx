"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Wifi } from "lucide-react";
import type { Property } from "@/lib/types";

export function QrPosterClient({
  property,
  qrSvg,
  stayUrl,
}: {
  property: Property;
  qrSvg: string;
  stayUrl: string;
}) {
  return (
    <div className="min-h-screen bg-[#070E0C] py-8 px-4 text-zinc-100">
      <div className="no-print mx-auto mb-6 flex max-w-2xl flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Retour au Dashboard</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-black text-[#06130E] hover:bg-emerald-300 transition shadow-lg shadow-emerald-500/20"
        >
          <Printer className="h-4 w-4" />
          <span>Imprimer / Enregistrer en PDF</span>
        </button>
      </div>

      {/* Printable A4 / A5 Luxury Poster */}
      <div className="mx-auto max-w-xl rounded-3xl border-4 border-[#0F3D2E] bg-[#FAF8F4] p-8 sm:p-10 text-[#0B1512] shadow-2xl">
        <div className="text-center space-y-2 border-b border-[#0F3D2E]/15 pb-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#0F3D2E]">
            {property.brandName || "WELCOME · BIENVENUE"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0B1512]">
            {property.name}
          </h1>
          <p className="text-xs font-medium text-zinc-600">
            {property.city}, {property.country}
          </p>
        </div>

        <div className="my-8 flex flex-col items-center space-y-4">
          <p className="text-center text-sm font-bold text-[#0F3D2E]">
            Scannez pour le Wi-Fi, le Guide & votre Concierge IA 24/7
            <span className="block text-xs font-normal text-zinc-500 mt-0.5">
              Scan for 1-Tap Wi-Fi, House Guide & 24/7 Multilingual AI Concierge
            </span>
          </p>

          <div
            className="rounded-2xl border-2 border-[#0F3D2E]/20 bg-white p-4 shadow-sm"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />

          <p className="text-[11px] font-mono text-zinc-500 break-all">{stayUrl}</p>
        </div>

        <div className="rounded-2xl border border-[#0F3D2E]/15 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3D2E] text-white">
              <Wifi className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Wi-Fi Direct
              </p>
              <p className="text-sm font-black text-[#0B1512]">{property.wifiName}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Mot de passe / Password
            </p>
            <p className="text-sm font-mono font-bold text-[#0F3D2E]">{property.wifiPassword}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-[11px] text-zinc-500 border-t border-[#0F3D2E]/10 pt-4">
          <span>
            Check-out : <strong className="text-[#0B1512]">{property.checkOutTime}</strong>
          </span>
          {!property.whiteLabel && (
            <span>
              Powered by <strong className="text-[#0F3D2E]">IZISTAY</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
