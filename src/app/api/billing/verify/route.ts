import { NextResponse } from "next/server";
import { getCurrentHost } from "@/lib/auth";
import {
  activateIziStayHostPlan,
  getChariowConfig,
  getChariowSaleStatus,
  inferIziStayPlan,
} from "@/lib/chariow";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const saleId = (searchParams.get("sale") || "").trim();
  const planHint = searchParams.get("plan") || undefined;

  if (!saleId || saleId === "{sale_id}" || !getChariowConfig().configured) {
    return NextResponse.json({ activated: false, plan: host.plan });
  }

  try {
    const check = await getChariowSaleStatus(saleId);
    if (check.paid) {
      const plan =
        inferIziStayPlan({
          metadataPlan: check.metadata.plan || planHint,
          productName: check.productName,
        }) || "conciergerie";
      await activateIziStayHostPlan({
        userId: host.id,
        plan,
        provider: "chariow",
        externalRef: saleId,
        durationDays: 30,
      });
      return NextResponse.json({ activated: true, plan });
    }
    return NextResponse.json({ activated: false, status: check.status, plan: host.plan });
  } catch (err) {
    return NextResponse.json(
      { activated: false, error: err instanceof Error ? err.message : "Vérification impossible" },
      { status: 500 }
    );
  }
}
