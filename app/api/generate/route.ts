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

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const customMode = Boolean(body.customMode);
  const instrumental = Boolean(body.instrumental);
  const model = String(body.model || "V4_5");
  // In simple mode `prompt` is a description; in custom mode it holds the lyrics.
  const prompt = String(body.prompt ?? "").trim();
  const style = String(body.style ?? "").trim();
  const title = String(body.title ?? "").trim();

  // Validation differs by mode (mirrors the Suno API's requirements).
  if (customMode) {
    if (!title) return NextResponse.json({ error: "Add a title for your song." }, { status: 400 });
    if (!style) return NextResponse.json({ error: "Add a music style (e.g. “acoustic indie-folk”)." }, { status: 400 });
    if (!instrumental && !prompt) {
      return NextResponse.json(
        { error: "Add lyrics, or switch on Instrumental." },
        { status: 400 }
      );
    }
  } else if (!prompt) {
    return NextResponse.json({ error: "Please describe the music you want to create." }, { status: 400 });
  }

  const payload: Record<string, unknown> = {
    customMode,
    instrumental,
    model,
    // Polling is used to fetch results, so this callback need not be reachable,
    // but the API requires the field to be present.
    callBackUrl: process.env.SUNO_CALLBACK_URL || "https://example.com/suno-callback",
  };
  // Omit prompt for instrumental custom songs (no lyrics).
  if (prompt) payload.prompt = prompt;
  if (customMode) {
    payload.style = style;
    payload.title = title;
  }

  let res: Response;
  try {
    res = await fetch(`${SUNO_BASE}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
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
