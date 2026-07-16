import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUNO_BASE = "https://api.sunoapi.org/api/v1";

type SunoTrack = {
  id?: string;
  title?: string;
  audioUrl?: string;
  streamAudioUrl?: string;
  imageUrl?: string;
  duration?: number;
  tags?: string;
};

export async function GET(req: Request) {
  const key = process.env.SUNO_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "Server is missing SUNO_API_KEY." }, { status: 500 });
  }

  const { searchParams } = new URL(req.url);
  const taskId = searchParams.get("taskId");
  if (!taskId) {
    return NextResponse.json({ error: "Missing taskId." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch(`${SUNO_BASE}/generate/record-info?taskId=${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the Suno API." }, { status: 502 });
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.code !== 200) {
    return NextResponse.json(
      { error: data?.msg || `Status check failed (HTTP ${res.status}).` },
      { status: 502 }
    );
  }

  const d = data.data ?? {};
  const rawTracks: SunoTrack[] = d?.response?.sunoData ?? [];
  const tracks = rawTracks
    .map((t) => ({
      id: t.id ?? "",
      title: t.title ?? "Untitled",
      // streamAudioUrl is available earlier (FIRST_SUCCESS); audioUrl at SUCCESS.
      audioUrl: t.audioUrl || t.streamAudioUrl || "",
      imageUrl: t.imageUrl ?? "",
      duration: typeof t.duration === "number" ? t.duration : null,
      tags: t.tags ?? "",
    }))
    .filter((t) => t.audioUrl);

  return NextResponse.json({
    status: d.status ?? "PENDING",
    tracks,
    errorMessage: d.errorMessage ?? null,
  });
}
