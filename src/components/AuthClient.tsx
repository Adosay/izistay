"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, Sparkles, User } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function AuthClient({ supabaseConfigured }: { supabaseConfigured: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabaseConfigured) {
      router.push("/dashboard");
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);

    try {
      const supabase = createBrowserSupabaseClient();
      if (mode === "register") {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            password,
            fullName: fullName.trim(),
            companyName: companyName.trim(),
          }),
        });
        const regData = (await regRes.json().catch(() => ({}))) as { error?: string };
        if (!regRes.ok) {
          setError(regData.error || "Impossible de créer le compte.");
          return;
        }
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        router.push("/dashboard");
        router.refresh();
        return;
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError("Email ou mot de passe incorrect.");
          return;
        }
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Erreur réseau. Réessaie dans un instant.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070E0C] flex flex-col items-center justify-center p-4 text-zinc-100">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 font-black text-[#06130E]">
              IZ
            </div>
            <span className="text-lg font-black text-white">IZISTAY</span>
          </Link>
          <h1 className="text-2xl font-black text-white">
            {mode === "register" ? "Créez votre compte Hôte" : "Connexion Espace Hôte"}
          </h1>
          <p className="text-xs text-zinc-400">
            1 logement gratuit à vie · Concierge IA multilingue & QR code PDF en 60 secondes.
          </p>
        </div>

        {!supabaseConfigured && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-2">
            <p className="font-bold">Mode Démo Local actif</p>
            <p>
              Supabase n&apos;est pas encore branché dans <code>.env.local</code>. Vous pouvez
              accéder directement au Dashboard pour tester toutes les fonctionnalités.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-black text-[#06130E]"
            >
              <span>Ouvrir le Dashboard Démo →</span>
            </Link>
          </div>
        )}

        <div className="rounded-3xl border border-white/10 bg-[#0D1714] p-6 space-y-5 shadow-2xl">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#070E0C] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === "register"
                  ? "bg-emerald-400 text-[#06130E]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Inscription gratuite
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === "login"
                  ? "bg-emerald-400 text-[#06130E]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Se connecter
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
              ⚠️ {error}
            </div>
          )}
          {info && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
              ✓ {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Votre prénom & nom"
                    className="w-full rounded-xl border border-white/15 bg-[#070E0C] pl-10 pr-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="relative">
                  <Sparkles className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Nom de votre conciergerie (facultatif)"
                    className="w-full rounded-xl border border-white/15 bg-[#070E0C] pl-10 pr-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] pl-10 pr-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe (6 caractères min.)"
                className="w-full rounded-xl border border-white/15 bg-[#070E0C] pl-10 pr-3.5 py-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-xs font-black text-[#06130E] hover:bg-emerald-300 transition disabled:opacity-50"
            >
              <span>
                {busy
                  ? "Patientez…"
                  : mode === "register"
                  ? "Créer mon espace Hôte gratuit"
                  : "Accéder à mon espace Hôte"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
