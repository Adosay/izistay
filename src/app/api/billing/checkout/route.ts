import { NextResponse } from "next/server";
import { getCurrentHost } from "@/lib/auth";
import {
  createIziStayChariowCheckout,
  getChariowConfig,
  recordIziStayPayment,
  type PaidHostPlan,
} from "@/lib/chariow";
import { getCheckoutUrlForPlan, HOST_PLANS } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    plan?: PaidHostPlan;
    method?: "card" | "mobile_money";
    customerPhone?: string;
    customerCountry?: string;
  };

  const plan: PaidHostPlan =
    body.plan === "agence"
      ? "agence"
      : body.plan === "host"
      ? "host"
      : "conciergerie";
  const method: "card" | "mobile_money" =
    body.method === "mobile_money" ? "mobile_money" : "card";

  const phoneDigits = (body.customerPhone || "").replace(/\D/g, "");
  if (phoneDigits.length < 7) {
    return NextResponse.json(
      {
        error:
          "Merci d'indiquer ton vrai numéro de téléphone (au moins 7 chiffres) avant de lancer le paiement sécurisé.",
      },
      { status: 400 }
    );
  }

  const vercelCountry = (req.headers.get("x-vercel-ip-country") || "").trim().toUpperCase();
  const customerCountry = (body.customerCountry || vercelCountry || "").trim().toUpperCase() || null;

  // 1. Si Chariow API configurée → Checkout dynamique avec webhook auto 30 jours
  const chariow = getChariowConfig();
  if (chariow.configured) {
    try {
      const origin = (
        process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin
      ).replace(/\/$/, "");
      const redirectUrl = `${origin}/dashboard?payment=return&plan=${plan}&sale={sale_id}`;
      const forwarded = req.headers.get("x-forwarded-for") || "";
      const customerIp =
        forwarded.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || null;

      const session = await createIziStayChariowCheckout({
        userId: host.id,
        userEmail: host.email,
        userName: host.companyName || host.fullName,
        plan,
        method,
        customerPhone: body.customerPhone,
        customerCountry,
        customerIp,
        redirectUrl,
      });

      await recordIziStayPayment({
        userId: host.id,
        plan,
        amountEur: HOST_PLANS[plan].priceEur,
        provider: `chariow:${method}`,
        externalRef: session.saleId,
        status: "pending",
      });

      return NextResponse.json({
        status: "redirect",
        provider: "chariow",
        saleId: session.saleId,
        checkoutUrl: session.checkoutUrl,
      });
    } catch (err) {
      const staticUrl = getCheckoutUrlForPlan(plan);
      if (staticUrl) {
        return NextResponse.json({
          status: "redirect",
          provider: "external_link",
          checkoutUrl: staticUrl,
        });
      }
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Impossible d'ouvrir le paiement Chariow. Utilise l'activation WhatsApp Express.",
        },
        { status: 502 }
      );
    }
  }

  // 2. Sinon, lien de paiement statique (Polar / LemonSqueezy / Stripe Payment Link / Chariow)
  const staticUrl = getCheckoutUrlForPlan(plan);
  if (staticUrl) {
    return NextResponse.json({
      status: "redirect",
      provider: "external_link",
      checkoutUrl: staticUrl,
    });
  }

  return NextResponse.json(
    {
      error:
        "Paiement automatique en cours d'activation. Cliquez sur WhatsApp Express ci-dessous pour une activation immédiate en 2 minutes.",
    },
    { status: 503 }
  );
}
