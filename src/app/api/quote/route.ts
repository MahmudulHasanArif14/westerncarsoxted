import { NextResponse } from "next/server";
import { esc, rateLimited, sendMail } from "@/lib/mail";

/** Quote request handler: validates, then emails via Microsoft Graph. */

const LIMITS = {
  name: 100,
  phone: 30,
  email: 200,
  service: 100,
  pickup: 300,
  destination: 300,
  date: 20,
  time: 10,
  passengers: 3,
  notes: 2000,
} as const;
type Key = keyof typeof LIMITS;

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please call us instead." },
      { status: 429 },
    );
  }

  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill this in. Pretend success.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const v = {} as Record<Key, string>;
  for (const k of Object.keys(LIMITS) as Key[]) {
    const val = typeof raw[k] === "string" ? (raw[k] as string).trim() : "";
    if (val.length > LIMITS[k]) {
      return NextResponse.json({ error: "A field is too long." }, { status: 400 });
    }
    v[k] = val;
  }
  if (!v.name || !v.phone || !v.pickup || !v.destination || !v.date) {
    return NextResponse.json(
      { error: "Please fill in the required fields." },
      { status: 400 },
    );
  }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) {
    return NextResponse.json({ error: "Email address looks wrong." }, { status: 400 });
  }

  const rows: [string, string][] = [
    ["Name", v.name],
    ["Phone", v.phone],
    ["Email", v.email || "-"],
    ["Service", v.service || "-"],
    ["Pickup", v.pickup],
    ["Destination", v.destination],
    ["Date / time", `${v.date} ${v.time}`.trim()],
    ["Passengers", v.passengers || "-"],
    ["Notes", v.notes || "-"],
  ];
  const html = `<table cellpadding="6">${rows
    .map(
      ([k, val]) =>
        `<tr><th align="left" valign="top">${k}</th><td>${esc(val).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>`;

  try {
    await sendMail({
      subject: `Website quote request from ${v.name}`,
      html,
      replyTo: v.email || undefined,
    });
  } catch (err) {
    console.error("[quote]", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "We could not send your request. Please call or WhatsApp us." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
