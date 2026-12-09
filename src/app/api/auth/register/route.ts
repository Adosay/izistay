import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase n'est pas configuré côté serveur." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    fullName?: string;
    companyName?: string;
  };

  const email = (body.email || "").trim().toLowerCase();
  const password = (body.password || "").trim();
  const fullName = (body.fullName || "").trim();
  const companyName = (body.companyName || "").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Le mot de passe doit contenir au moins 6 caractères." },
      { status: 400 }
    );
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName || email.split("@")[0],
      company_name: companyName,
    },
  });

  if (error || !data.user) {
    const msg = error?.message || "Impossible de créer le compte.";
    const alreadyExists = /already|registered|exists/i.test(msg);
    return NextResponse.json(
      {
        error: alreadyExists
          ? "Un compte existe déjà avec cet email. Connecte-toi directement."
          : msg,
      },
      { status: alreadyExists ? 409 : 400 }
    );
  }

  await admin.from("izistay_profiles").upsert(
    {
      id: data.user.id,
      email,
      full_name: fullName || email.split("@")[0],
      company_name: companyName,
      plan: "free",
      plan_status: "active",
    },
    { onConflict: "id" }
  );

  return NextResponse.json({ ok: true, userId: data.user.id }, { status: 201 });
}
