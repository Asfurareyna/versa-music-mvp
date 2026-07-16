"use client";

import { useEffect, useRef, useState } from "react";

type Track = {
  id: string;
  title: string;
  audioUrl: string;
  imageUrl: string;
  duration: number | null;
  tags: string;
};

type Phase = "idle" | "generating" | "done" | "error";

const MODELS = [
  { value: "V4_5", label: "V4.5 — balanced (recommended)" },
  { value: "V5", label: "V5 — newest" },
  { value: "V4", label: "V4 — faster" },
];

const TERMINAL_FAIL = new Set([
  "CREATE_TASK_FAILED",
  "GENERATE_AUDIO_FAILED",
  "CALLBACK_EXCEPTION",
  "SENSITIVE_WORD_ERROR",
]);

const MAX_POLLS = 60; // ~5 min at 5s intervals

export default function Home() {
  // simple mode
  const [prompt, setPrompt] = useState("");
  // custom mode
  const [custom, setCustom] = useState(false);
  const [title, setTitle] = useState("");
  const [style, setStyle] = useState("");
  const [lyrics, setLyrics] = useState("");
  // shared
  const [instrumental, setInstrumental] = useState(false);
  const [model, setModel] = useState("V4_5");

  const [phase, setPhase] = useState<Phase>("idle");
  const [statusLabel, setStatusLabel] = useState("");
  const [error, setError] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollCount = useRef(0);

  useEffect(() => {
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, []);

  function buildPayload() {
    if (custom) {
      return {
        customMode: true,
        title: title.trim(),
        style: style.trim(),
        prompt: instrumental ? "" : lyrics.trim(), // lyrics map to `prompt` in custom mode
        instrumental,
        model,
      };
    }
    return { customMode: false, prompt: prompt.trim(), instrumental, model };
  }

  function clientValidate(): string | null {
    if (custom) {
      if (!title.trim()) return "Add a title for your song.";
      if (!style.trim()) return "Add a music style (e.g. “acoustic indie-folk”).";
      if (!instrumental && !lyrics.trim()) return "Add lyrics, or switch on Instrumental.";
      return null;
    }
    if (!prompt.trim()) return "Describe the music you want.";
    return null;
  }

  async function runGeneration() {
    if (phase === "generating") return;
    const validationError = clientValidate();
    if (validationError) {
      setPhase("error");
      setError(validationError);
      return;
    }

    if (pollTimer.current) clearTimeout(pollTimer.current);
    pollCount.current = 0;
    setError("");
    setTracks([]);
    setPhase("generating");
    setStatusLabel("Sending your request…");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatusLabel("Composing your song… this usually takes 30–90 seconds.");
      poll(data.taskId);
    } catch (err) {
      setPhase("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  function poll(taskId: string) {
    pollCount.current += 1;
    if (pollCount.current > MAX_POLLS) {
      setPhase("error");
      setError("This is taking longer than expected. Please try again.");
      return;
    }

    pollTimer.current = setTimeout(
      async () => {
        try {
          const res = await fetch(`/api/status?taskId=${encodeURIComponent(taskId)}`, {
            cache: "no-store",
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Status check failed.");

          if (Array.isArray(data.tracks) && data.tracks.length > 0) setTracks(data.tracks);

          if (data.status === "SUCCESS") {
            setPhase("done");
            setStatusLabel("Done! Press play.");
            return;
          }
          if (TERMINAL_FAIL.has(data.status)) {
            setPhase("error");
            setError(
              data.status === "SENSITIVE_WORD_ERROR"
                ? "That request was blocked by the content filter. Try rephrasing."
                : data.errorMessage || "Generation failed. Please try again."
            );
            return;
          }
          if (data.status === "FIRST_SUCCESS" && data.tracks?.length) {
            setStatusLabel("Your song is ready to preview while it finishes…");
          }
          poll(taskId);
        } catch (err) {
          setPhase("error");
          setError(err instanceof Error ? err.message : "Status check failed.");
        }
      },
      pollCount.current === 1 ? 4000 : 5000
    );
  }

  async function shareTrack(track: Track) {
    const url = track.audioUrl;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: track.title, text: `Listen to “${track.title}” made with Versa`, url });
        return;
      } catch {
        /* user cancelled — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(track.id);
      setTimeout(() => setCopiedId((id) => (id === track.id ? null : id)), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  const busy = phase === "generating";

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col px-5 py-10">
      <header className="mb-8 text-center">
        <h1 className="bg-gradient-to-r from-fuchsia-400 to-indigo-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
          Versa
        </h1>
        <p className="mt-2 text-slate-400">Describe a song. Get a real one in about a minute.</p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runGeneration();
        }}
        className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur"
      >
        {/* Mode toggle */}
        <div className="mb-4 flex rounded-lg border border-white/10 bg-slate-950/40 p-1 text-sm">
          <button
            type="button"
            onClick={() => setCustom(false)}
            disabled={busy}
            className={`flex-1 rounded-md py-1.5 transition ${
              !custom ? "bg-fuchsia-500/80 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Quick
          </button>
          <button
            type="button"
            onClick={() => setCustom(true)}
            disabled={busy}
            className={`flex-1 rounded-md py-1.5 transition ${
              custom ? "bg-fuchsia-500/80 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Write my own lyrics
          </button>
        </div>

        {!custom ? (
          <>
            <label htmlFor="prompt" className="mb-2 block text-sm font-medium text-slate-300">
              What should the song be about?
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
              placeholder="An upbeat indie-folk birthday song for my mom Elena, who loves her garden and her dog Biscuit"
              rows={4}
              disabled={busy}
              className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/60 p-3 text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30 disabled:opacity-60"
            />
            <div className="mb-4 mt-1 text-right text-xs text-slate-500">{prompt.length}/500</div>
          </>
        ) : (
          <div className="space-y-3">
            <div>
              <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-300">
                Title
              </label>
              <input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 80))}
                placeholder="For Mom's 60th"
                disabled={busy}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30 disabled:opacity-60"
              />
            </div>
            <div>
              <label htmlFor="style" className="mb-1 block text-sm font-medium text-slate-300">
                Style
              </label>
              <input
                id="style"
                value={style}
                onChange={(e) => setStyle(e.target.value.slice(0, 200))}
                placeholder="acoustic indie-folk, warm, fingerpicked guitar"
                disabled={busy}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30 disabled:opacity-60"
              />
            </div>
            <div>
              <label htmlFor="lyrics" className="mb-1 block text-sm font-medium text-slate-300">
                Lyrics {instrumental && <span className="text-slate-500">(off for instrumental)</span>}
              </label>
              <textarea
                id="lyrics"
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value.slice(0, 3000))}
                placeholder={"[Verse]\nEvery morning in the garden light…\n\n[Chorus]\nHappy birthday, Mom…"}
                rows={5}
                disabled={busy || instrumental}
                className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/60 p-3 text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30 disabled:opacity-50"
              />
              <div className="mt-1 text-right text-xs text-slate-500">{lyrics.length}/3000</div>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={instrumental}
                onChange={(e) => setInstrumental(e.target.checked)}
                disabled={busy}
                className="h-4 w-4 accent-fuchsia-500"
              />
              Instrumental (no vocals)
            </label>

            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={busy}
              aria-label="Model version"
              className="rounded-lg border border-white/10 bg-slate-950/60 px-2 py-1.5 text-sm text-slate-200 focus:outline-none"
            >
              {MODELS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-2.5 font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Creating…" : "Create song"}
          </button>
        </div>
      </form>

      {/* Status */}
      {(busy || phase === "error") && (
        <div className="mt-6">
          {busy && (
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-fuchsia-400 border-t-transparent" />
              {statusLabel}
            </div>
          )}
          {phase === "error" && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {tracks.length > 0 && (
        <section className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Your songs</h2>
            <button
              type="button"
              onClick={runGeneration}
              disabled={busy}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              ↻ Regenerate
            </button>
          </div>

          {tracks.map((t) => (
            <article
              key={t.id}
              className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center"
            >
              {t.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.imageUrl} alt="" className="h-24 w-24 flex-shrink-0 rounded-xl object-cover" />
              ) : (
                <div className="h-24 w-24 flex-shrink-0 rounded-xl bg-gradient-to-br from-fuchsia-500/40 to-indigo-500/40" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-slate-100">{t.title}</h3>
                {t.tags && <p className="mb-2 truncate text-xs text-slate-400">{t.tags}</p>}
                <audio controls src={t.audioUrl} className="w-full">
                  Your browser does not support audio playback.
                </audio>
                <div className="mt-2 flex items-center gap-4">
                  <a
                    href={t.audioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="text-xs font-medium text-fuchsia-300 hover:text-fuchsia-200"
                  >
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => shareTrack(t)}
                    className="text-xs font-medium text-fuchsia-300 hover:text-fuchsia-200"
                  >
                    {copiedId === t.id ? "Link copied!" : "Share"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className="mt-auto pt-10 text-center text-xs text-slate-600">
        Prototype · powered by the Suno API · audio generated on demand
      </footer>
    </main>
  );
}
