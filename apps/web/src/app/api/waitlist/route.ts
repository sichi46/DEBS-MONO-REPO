import { NextResponse } from "next/server";

/**
 * Receives waitlist sign-ups from the landing page and forwards them to a
 * Google Apps Script web app that appends a row to a Google Sheet.
 *
 * Vercel env vars (server-only, not NEXT_PUBLIC):
 *   WAITLIST_WEBHOOK_URL    - the Apps Script web app URL (ends in /exec)
 *   WAITLIST_WEBHOOK_SECRET - shared secret checked by the script
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Spam trap: real visitors never fill this hidden field.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name ?? "")
    .trim()
    .slice(0, 120);
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 200);
  const phone = String(body.phone ?? "")
    .trim()
    .slice(0, 30);
  const message = String(body.message ?? "")
    .trim()
    .slice(0, 1000);

  if (!name) {
    return NextResponse.json(
      { error: "Please enter your name." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const url = process.env.WAITLIST_WEBHOOK_URL;
  const secret = process.env.WAITLIST_WEBHOOK_SECRET;
  if (!url || !secret) {
    console.error(
      "Waitlist: WAITLIST_WEBHOOK_URL or WAITLIST_WEBHOOK_SECRET not set",
    );
    return NextResponse.json(
      { error: "The waitlist isn't open yet. Please try again soon." },
      { status: 503 },
    );
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        name,
        email,
        phone,
        message,
        submittedAt: new Date().toISOString(),
        source: "www.debsinsuranceapp.com",
      }),
    });
    const result = (await res.json().catch(() => ({}))) as { ok?: boolean };
    if (!res.ok || !result.ok) throw new Error(`Sheet responded ${res.status}`);
  } catch (err) {
    console.error("Waitlist forward failed:", err);
    return NextResponse.json(
      { error: "We couldn't save your details. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
