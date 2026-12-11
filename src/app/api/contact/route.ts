// Contact form: checks the message, then emails it to you through Resend.
// Needs two settings (in .env.local locally, and in Vercel when online):
//   RESEND_API_KEY    — from resend.com → API Keys
//   CONTACT_TO_EMAIL  — where messages should arrive
// Optional: CONTACT_FROM_EMAIL, once you've verified your own domain in Resend.
//
// Defences, in order: same-site origin check, JSON-only, body size cap,
// honeypot, strict field checks, control-character stripping, per-visitor
// and site-wide rate limits, HTML escaping, and a timeout on the email call.

import { siteUrl } from "@/lib/site-url";

const MAX = { name: 100, email: 200, message: 5000 };
const MAX_BODY = 16 * 1024; // bytes: far more than any real message needs
const EMAIL = /^[^\s@<>"',;:\\()[\]]+@[^\s@<>"',;:\\()[\]]+\.[a-z]{2,}$/i;

// Rate limits: 5 messages per visitor per 10 minutes, and 60 per hour overall.
// (Kept in memory, so each server instance counts on its own: a speed bump
// against floods, backed by Resend's own sending limits.)
const WINDOW = 10 * 60_000;
const hits = new Map<string, number[]>();
let global: number[] = [];
function limited(ip: string) {
  const now = Date.now();
  global = global.filter((t) => now - t < 60 * 60_000);
  if (global.length >= 60) return true;
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= 5) return true;
  recent.push(now);
  hits.set(ip, recent);
  global.push(now);
  // forget visitors who have gone quiet, so the map can't grow without bound
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k);
  return false;
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Remove invisible control characters; single-line fields also lose line breaks
// (so nobody can smuggle extra email headers through the name or subject)
const clean = (s: string, multiline = false) => s.replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, "");

const fail = (error: string, status: number) => Response.json({ error }, { status });

// Only pages of this site may post here, not forms on other websites
function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin, new URL(siteUrl).origin]);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) allowed.add(`https://${host}`);
  if (process.env.NODE_ENV === "development") allowed.add(`http://${host}`);
  return allowed.has(origin);
}

export async function POST(request: Request) {
  if (!sameSite(request)) return fail("Forbidden.", 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return fail("Invalid request.", 415);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return fail("That message is too long.", 413);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail("That message is too long.", 413);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return fail("Invalid request.", 400);
  }

  // Bots fill the hidden "website" field; people never see it
  if (body.website) return Response.json({ ok: true });

  const { name: n, email: e, message: m } = body;
  if (typeof n !== "string" || typeof e !== "string" || typeof m !== "string") return fail("Please fill in every field.", 400);
  const name = clean(n).trim();
  const email = clean(e).trim();
  const message = clean(m, true).trim();
  if (!name || !email || !message) return fail("Please fill in every field.", 400);
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message)
    return fail("That message is a little too long.", 400);
  if (!EMAIL.test(email)) return fail("That email address doesn't look right.", 400);

  // Vercel sets x-real-ip itself; x-forwarded-for can be partly written by the visitor
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return fail("Too many messages. Please try again in a few minutes.", 429);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set.");
    return fail("The form isn't connected yet. Please reach out on LinkedIn.", 503);
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n— ${name} <${email}>`,
        html: `<p style="white-space:pre-wrap">${escape(message)}</p><p>— ${escape(name)} &lt;${escape(email)}&gt;</p>`,
      }),
    });
    if (!res.ok) {
      // log the status only: never the visitor's message or any key
      console.error("Contact form: Resend returned", res.status);
      return fail("Couldn't send right now. Please try again later.", 502);
    }
  } catch {
    console.error("Contact form: Resend did not answer in time.");
    return fail("Couldn't send right now. Please try again later.", 504);
  }
  return Response.json({ ok: true });
}
