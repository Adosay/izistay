import type { GuestLang, Property } from "@/lib/types";

const LANG_NAMES: Record<GuestLang, string> = {
  fr: "French",
  en: "English",
  es: "Spanish",
  de: "German",
  it: "Italian",
  ar: "Arabic",
};

function buildPropertyContext(property: Property): string {
  const tips = property.localTips
    .map((t) => `- [${t.category}] ${t.name} (${t.distance}): ${t.note}`)
    .join("\n");
  const customSections = (property.customSections || [])
    .filter((s) => s.title.trim() && s.content.trim())
    .map((s) => `### ${s.icon ? `${s.icon} ` : ""}${s.title}\n${s.content}`)
    .join("\n\n");
  const extras = property.extras
    .filter((e) => e.enabled)
    .map((e) => `- ${e.title} (${e.price} ${e.currency}): ${e.description}`)
    .join("\n");

  return [
    `PROPERTY: ${property.name} (${property.city}, ${property.country})`,
    `ADDRESS HINT: ${property.addressHint || "N/A"}`,
    `HOST: ${property.hostName} (Phone/WhatsApp: ${property.hostPhone || "N/A"})`,
    `WIFI: Network="${property.wifiName}", Password="${property.wifiPassword}"`,
    `CHECK-IN: ${property.checkInTime}`,
    `ACCESS / KEYS: ${property.accessInstructions}`,
    `CHECK-OUT: ${property.checkOutTime}`,
    `CHECK-OUT INSTRUCTIONS: ${property.checkOutInstructions}`,
    `APPLIANCES & HOME GUIDE:\n${property.appliancesGuide}`,
    `PARKING & TRANSPORT: ${property.parkingInfo}`,
    `HOUSE RULES:\n${property.houseRules.map((r) => `- ${r}`).join("\n")}`,
    customSections ? `ADDITIONAL HOST SECTIONS:\n${customSections}` : "",
    tips ? `LOCAL RECOMMENDATIONS:\n${tips}` : "",
    extras ? `AVAILABLE PAID EXTRAS:\n${extras}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function deterministicConciergeReply(
  property: Property,
  question: string,
  lang: GuestLang
): string {
  const q = question.toLowerCase();
  const isFr = lang === "fr";
  const isEs = lang === "es";

  if (/wifi|wi-fi|internet|mot de passe|password|réseau|network|clave/.test(q)) {
    if (isFr) {
      return `Voici les accès Wi-Fi de **${property.name}** :\n• Réseau : **${property.wifiName}**\n• Mot de passe : **${property.wifiPassword}**\n\nVous pouvez aussi le copier en 1 clic depuis la carte Wi-Fi juste au-dessus.`;
    }
    if (isEs) {
      return `Aquí tienes el Wi-Fi de **${property.name}**:\n• Red: **${property.wifiName}**\n• Contraseña: **${property.wifiPassword}**`;
    }
    return `Here is the Wi-Fi for **${property.name}**:\n• Network: **${property.wifiName}**\n• Password: **${property.wifiPassword}**\n\nYou can also tap the Wi-Fi card above to copy it in one click.`;
  }

  if (/check.?in|arriv|clé|cle|key|boite|boîte|code|porte|door|entrer|access/.test(q)) {
    if (isFr) {
      return `**Arrivée (${property.checkInTime}) :**\n${property.accessInstructions}`;
    }
    return `**Check-in (${property.checkInTime}):**\n${property.accessInstructions}`;
  }

  if (/check.?out|départ|depart|partir|quitter|leave|tardif|late/.test(q)) {
    const lateExtra = property.extras.find(
      (e) => e.enabled && /tardif|late|check.?out/i.test(e.title)
    );
    const extraHint = lateExtra
      ? isFr
        ? `\n\n💡 Besoin de plus de temps ? Vous pouvez réserver **${lateExtra.title}** (${lateExtra.price} ${lateExtra.currency}) directement dans la section **Extras** ci-dessous.`
        : `\n\n💡 Need more time? You can request **${lateExtra.title}** (${lateExtra.price} ${lateExtra.currency}) directly in the **Extras** section below.`
      : "";
    if (isFr) {
      return `**Départ prévu à ${property.checkOutTime} :**\n${property.checkOutInstructions}${extraHint}`;
    }
    return `**Check-out is at ${property.checkOutTime}:**\n${property.checkOutInstructions}${extraHint}`;
  }

  if (/clim|chauffage|ac|air|tv|télé|tele|café|cafe|coffee|machine|lave|wash|appareil|fridge|four/.test(q)) {
    if (isFr) {
      return `**Guide des équipements :**\n${property.appliancesGuide}`;
    }
    return `**Home & Appliances Guide:**\n${property.appliancesGuide}`;
  }

  if (/park|voiture|car|métro|metro|bus|aéroport|aeroport|airport|taxi|chauffeur|uber|transfer/.test(q)) {
    const transferExtra = property.extras.find(
      (e) => e.enabled && /aéroport|airport|transfer|chauffeur/i.test(e.title)
    );
    const extraLine = transferExtra
      ? isFr
        ? `\n\n🚘 Option disponible : **${transferExtra.title}** (${transferExtra.price} ${transferExtra.currency}) dans la section Extras.`
        : `\n\n🚘 Available extra: **${transferExtra.title}** (${transferExtra.price} ${transferExtra.currency}) in the Extras section.`
      : "";
    if (isFr) {
      return `**Parking & Transports :**\n${property.parkingInfo}${extraLine}`;
    }
    return `**Parking & Transport:**\n${property.parkingInfo}${extraLine}`;
  }

  if (/resto|restaurant|manger|eat|food|café|supermarch|course|shop|boulangerie|adresse|voir|visiter|plage|beach/.test(q)) {
    if (property.localTips.length > 0) {
      const list = property.localTips
        .map((t) => `• **${t.name}** (${t.distance}) — ${t.note}`)
        .join("\n");
      return isFr
        ? `Voici les meilleures adresses autour de **${property.name}** :\n${list}`
        : `Here are our top local recommendations near **${property.name}**:\n${list}`;
    }
  }

  if (/règle|regle|rule|fumer|smoke|fête|fete|party|animal|pet|bruit|noise/.test(q)) {
    const rules = property.houseRules.map((r) => `• ${r}`).join("\n");
    return isFr
      ? `**Règlement du logement :**\n${rules}`
      : `**House Rules:**\n${rules}`;
  }

  if (/extra|option|service|ménage|menage|clean|prix|price/.test(q)) {
    const enabled = property.extras.filter((e) => e.enabled);
    if (enabled.length > 0) {
      const list = enabled
        .map((e) => `• **${e.title}** — ${e.price} ${e.currency} (${e.description})`)
        .join("\n");
      return isFr
        ? `Voici les services disponibles pendant votre séjour (réservables en 1 clic ci-dessous) :\n${list}`
        : `Available stay extras (bookable in 1 click below):\n${list}`;
    }
  }

  // Match sur les rubriques personnalisées ajoutées par le concierge
  for (const sec of property.customSections || []) {
    const titleWords = sec.title
      .toLowerCase()
      .split(/[^a-zà-ÿ0-9]+/i)
      .filter((w) => w.length >= 4);
    if (titleWords.some((w) => q.includes(w))) {
      return `${sec.icon ? `${sec.icon} ` : ""}**${sec.title} :**\n${sec.content}`;
    }
  }

  const contact = property.hostPhone ? ` (${property.hostPhone})` : "";
  if (isFr) {
    return `Je suis votre concierge IA pour **${property.name}** (${property.city}). Je peux vous aider instantanément sur le **Wi-Fi**, les **codes d'accès**, les **équipements (clim, TV, café)**, le **parking**, les **bonnes adresses** ou un **départ tardif**.\n\nPour une demande urgente ou spécifique, vous pouvez joindre **${property.hostName}**${contact} via le bouton WhatsApp en haut de page.`;
  }
  return `I'm your 24/7 AI concierge for **${property.name}** (${property.city}). Ask me anything about **Wi-Fi**, **check-in/out**, **appliances**, **parking**, **local restaurants**, or **late check-out**.\n\nFor urgent requests, you can message **${property.hostName}**${contact} via the WhatsApp button above.`;
}

export async function generateConciergeReply(params: {
  property: Property;
  message: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  lang: GuestLang;
}): Promise<{ reply: string; mode: "llm" | "grounded_local" }> {
  const apiKey = (
    process.env.LLM_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    ""
  ).trim();
  const provider = (process.env.LLM_PROVIDER || "openai").trim().toLowerCase();
  const model = (
    process.env.LLM_MODEL ||
    (provider === "groq"
      ? "llama-3.1-8b-instant"
      : provider === "gemini"
      ? "gemini-2.0-flash"
      : "gpt-4o-mini")
  ).trim();

  const systemPrompt = [
    `You are the warm, concise, 5-star hospitality AI concierge for "${params.property.name}" (${params.property.city}).`,
    `ALWAYS reply in ${LANG_NAMES[params.lang] || "French"} (or match the guest's language if they write in another language).`,
    `Use ONLY the verified property facts below. Never invent door codes, Wi-Fi passwords, or prices that are not in the facts.`,
    `When relevant (late check-out, airport transfer, extra cleaning), politely mention the matching paid Extra from the list.`,
    `Keep answers under 120 words, structured with short bullets when helpful.`,
    `\n--- VERIFIED PROPERTY FACTS ---\n${buildPropertyContext(params.property)}`,
  ].join("\n");

  if (apiKey && provider === "gemini") {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...(params.history || []).slice(-6).map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content.slice(0, 600) }],
            })),
            { role: "user", parts: [{ text: params.message.slice(0, 600) }] },
          ],
          generationConfig: { temperature: 0.3, maxOutputTokens: 320 },
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { reply: text, mode: "llm" };
      }
    } catch {
      // Fallback to grounded local responder
    }
  }

  if (apiKey && (provider === "openai" || provider === "groq")) {
    try {
      const endpoint =
        provider === "groq"
          ? "https://api.groq.com/openai/v1/chat/completions"
          : "https://api.openai.com/v1/chat/completions";

      const recentHistory = (params.history || []).slice(-6).map((m) => ({
        role: m.role,
        content: m.content.slice(0, 600),
      }));

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 320,
          messages: [
            { role: "system", content: systemPrompt },
            ...recentHistory,
            { role: "user", content: params.message.slice(0, 600) },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { reply: text, mode: "llm" };
        }
      }
    } catch {
      // Fallback to grounded local responder
    }
  }

  return {
    reply: deterministicConciergeReply(params.property, params.message, params.lang),
    mode: "grounded_local",
  };
}

/**
 * Extrait automatiquement les informations structurées d'un texte d'annonce Airbnb collé par l'hôte.
 */
export function parseAirbnbListingText(rawText: string): Partial<Property> {
  const clean = rawText.replace(/\r/g, "").trim();
  const lines = clean
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = lines[0] || "Mon Appartement";
  const name = firstLine.length <= 70 ? firstLine : firstLine.slice(0, 67) + "...";

  const cityMatch =
    clean.match(/\b(Paris|Lyon|Marseille|Bordeaux|Nice|Toulouse|Lille|Montréal|Bruxelles|Genève|Marrakech|Casablanca|Dakar|Saly|Abidjan|Lisbonne|Barcelone|Madrid|London|Miami|New York)\b/i);
  const city = cityMatch ? cityMatch[1] : "Paris";

  const checkInMatch = clean.match(/arriv[ée]e[^0-9]*(\d{1,2}[h:]\d{0,2})/i) ||
    clean.match(/check[- ]?in[^0-9]*(\d{1,2}[:h]\d{0,2}\s?(?:am|pm)?)/i);
  const checkOutMatch = clean.match(/d[ée]part[^0-9]*(\d{1,2}[h:]\d{0,2})/i) ||
    clean.match(/check[- ]?out[^0-9]*(\d{1,2}[:h]\d{0,2}\s?(?:am|pm)?)/i);

  const wifiMatch = clean.match(/wi-?fi[^:\n]*:\s*([^\n]+)/i);
  const rules: string[] = [];
  if (/non[- ]?fumeur|no smoking/i.test(clean)) rules.push("Logement non-fumeur.");
  if (/pas de f[êe]te|no part/i.test(clean)) rules.push("Pas de fêtes ni d'événements.");
  if (/calme|quiet/i.test(clean)) rules.push("Respect du calme après 22h00.");
  if (/animaux interdits|no pets/i.test(clean)) rules.push("Animaux non admis.");

  const appliancesLines: string[] = [];
  if (/clim|air condition/i.test(clean)) appliancesLines.push("• Climatisation disponible dans le logement.");
  if (/nespresso|caf[ée]|coffee/i.test(clean)) appliancesLines.push("• Machine à café à disposition dans la cuisine.");
  if (/lave[- ]?linge|washing machine/i.test(clean)) appliancesLines.push("• Lave-linge disponible pour votre séjour.");
  if (/netflix|smart tv|t[ée]l[ée]vision/i.test(clean)) appliancesLines.push("• Smart TV / Wi-Fi haut débit inclus.");
  if (/piscine|pool/i.test(clean)) appliancesLines.push("• Accès piscine selon horaires de la résidence.");

  return {
    name,
    city,
    country:
      /Dakar|Saly/i.test(city)
        ? "Sénégal"
        : /Abidjan/i.test(city)
        ? "Côte d'Ivoire"
        : /Marrakech|Casablanca/i.test(city)
        ? "Maroc"
        : /Montr[ée]al/i.test(city)
        ? "Canada"
        : /Bruxelles/i.test(city)
        ? "Belgique"
        : /Gen[èe]ve/i.test(city)
        ? "Suisse"
        : "France",
    welcomeMessage: `Bienvenue à ${name} (${city}) ! Retrouvez toutes les infos essentielles et posez vos questions à votre concierge IA 24h/24.`,
    wifiName: wifiMatch ? wifiMatch[1].trim().slice(0, 40) : `${name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12) || "Stay"}_WiFi`,
    checkInTime: checkInMatch ? checkInMatch[1] : "15h00",
    checkOutTime: checkOutMatch ? checkOutMatch[1] : "11h00",
    appliancesGuide:
      appliancesLines.length > 0
        ? appliancesLines.join("\n")
        : clean.slice(0, 350),
    houseRules: rules.length > 0 ? rules : ["Logement non-fumeur.", "Calme après 22h00."],
  };
}
