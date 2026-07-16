import { NextResponse } from "next/server";

// Runs server-side only. The Suno key never reaches the browser.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUNO_BASE = "https://api.sunoapi.org/api/v1";

export async function POST(req: Request) {
  const key = process.env.SUNO_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Server is missing SUNO_API_KEY. Set it in .env (local) and in Netlify (deployed)." },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const prompt = String((body as any).prompt ?? "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "Please describe the music you want to create." }, { status: 400 });
  }

  const customMode = Boolean((body as any).customMode);
  const payload: Record<string, unknown> = {
    prompt,
    customMode,
    instrumental: Boolean((body as any).instrumental),
    model: String((body as any).model || "V4_5"),
    // Polling is used to fetch results, so this callback need not be reachable,
    // but the API requires the field to be present.
    callBackUrl: process.env.SUNO_CALLBACK_URL || "https://example.com/suno-callback",
  };

  // In custom mode, style + title are required by the Suno API.
  if (customMode) {
    if ((body as any).style) payload.style = String((body as any).style);
    if ((body as any).title) payload.title = String((body as any).title);
  }

  let res: Response;
  try {
    res = await fetch(`${SUNO_BASE}/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the Suno API. Try again." }, { status: 502 });
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.code !== 200 || !data?.data?.taskId) {
    const msg = data?.msg || `Generation request failed (HTTP ${res.status}).`;
    return NextResponse.json({ error: msg }, { status: 502 });
  }

  return NextResponse.json({ taskId: data.data.taskId });
}
