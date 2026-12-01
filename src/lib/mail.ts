import "server-only";

/**
 * Microsoft Graph mail helper (app-only / client credentials).
 * Reads MS_GRAPH_TENANT_ID, MS_GRAPH_CLIENT_ID, MS_GRAPH_CLIENT_SECRET,
 * MS_GRAPH_SENDER and CONTACT_TO_EMAIL from the server environment.
 */

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function graphToken() {
  const {
    MS_GRAPH_TENANT_ID: tenant,
    MS_GRAPH_CLIENT_ID: id,
    MS_GRAPH_CLIENT_SECRET: secret,
  } = process.env;
  if (!tenant || !id || !secret) {
    throw new Error("Microsoft Graph is not configured");
  }
  const res = await fetch(
    `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: id,
        client_secret: secret,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
    },
  );
  if (!res.ok) throw new Error(`token request failed (${res.status})`);
  return ((await res.json()) as { access_token: string }).access_token;
}

/** Sends an HTML email via Microsoft Graph. Throws on failure. */
export async function sendMail(opts: {
  subject: string;
  html: string;
  replyTo?: string;
}) {
  const sender = process.env.MS_GRAPH_SENDER;
  const to = process.env.CONTACT_TO_EMAIL || sender;
  if (!sender || !to) throw new Error("Email is not configured");
  const token = await graphToken();
  const res = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          subject: opts.subject.replace(/[\r\n]/g, " "),
          body: { contentType: "HTML", content: opts.html },
          toRecipients: [{ emailAddress: { address: to } }],
          ...(opts.replyTo
            ? { replyTo: [{ emailAddress: { address: opts.replyTo } }] }
            : {}),
        },
        saveToSentItems: false,
      }),
    },
  );
  if (!res.ok) throw new Error(`sendMail failed (${res.status})`);
}

const hits = new Map<string, number[]>();
/** Best-effort per-instance rate limit: 5 requests per IP per 10 minutes. */
export function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}
