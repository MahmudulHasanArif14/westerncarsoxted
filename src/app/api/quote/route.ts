import { NextResponse } from "next/server";

/**
 * Quote / contact form handler. Sends the enquiry by email through the
 * Microsoft Graph sendMail endpoint using app-only (client credentials) auth.
 * Secrets are server-side environment variables only — see .env.example.
 */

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

// Best-effort per-instance rate limit: 5 requests per IP per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function graphToken() {
  const { MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET } = process.env;
  if (!MS_TENANT_ID || !MS_CLIENT_ID || !MS_CLIENT_SECRET) {
    throw new Error("Microsoft Graph is not configured");
  }
  const res = await fetch(
    `https://login.microsoftonline.com/${encodeURIComponent(MS_TENANT_ID)}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: MS_CLIENT_ID,
        client_secret: MS_CLIENT_SECRET,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
    },
  );
  if (!res.ok) throw new Error(`token request failed (${res.status})`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) {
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
    return NextResponse.json({ error: "Please fill in the required fields." }, { status: 400 });
  }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) {
    return NextResponse.json({ error: "Email address looks wrong." }, { status: 400 });
  }

  const sender = process.env.MS_SENDER_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL ?? sender;
  if (!sender || !to) {
    return NextResponse.json({ error: "Email is not configured." }, { status: 503 });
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
    .map(([k, val]) => `<tr><th align="left">${k}</th><td>${esc(val).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;

  try {
    const token = await graphToken();
    const res = await fetch(
      `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            subject: `Website quote request from ${v.name.replace(/[\r\n]/g, " ")}`,
            body: { contentType: "HTML", content: html },
            toRecipients: [{ emailAddress: { address: to } }],
            ...(v.email ? { replyTo: [{ emailAddress: { address: v.email } }] } : {}),
          },
          saveToSentItems: false,
        }),
      },
    );
    if (!res.ok) throw new Error(`sendMail failed (${res.status})`);
  } catch (err) {
    console.error("[quote]", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "We could not send your request. Please call or WhatsApp us." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
