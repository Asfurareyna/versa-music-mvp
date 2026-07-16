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
  const [prompt, setPrompt] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [model, setModel] = useState("V4_5");

  const [phase, setPhase] = useState<Phase>("idle");
  const [statusLabel, setStatusLabel] = useState("");
  const [error, setError] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);

  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollCount = useRef(0);

  useEffect(() => {
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, []);

  function reset() {
    if (pollTimer.current) clearTimeout(pollTimer.current);
    pollCount.current = 0;
    setError("");
    setTracks([]);
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || phase === "generating") return;
    reset();
    setPhase("generating");
    setStatusLabel("Sending your request…");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), instrumental, model, customMode: false }),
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

    pollTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/status?taskId=${encodeURIComponent(taskId)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Status check failed.");

        if (Array.isArray(data.tracks) && data.tracks.length > 0) {
          setTracks(data.tracks);
        }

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
        poll(taskId); // keep going
      } catch (err) {
        setPhase("error");
        setError(err instanceof Error ? err.message : "Status check failed.");
      }
    }, pollCount.current === 1 ? 4000 : 5000);
  }

  const busy = phase === "generating";

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col px-5 py-10">
      <header className="mb-8 text-center">
        <h1 className="bg-gradient-to-r from-fuchsia-400 to-indigo-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
          Versa
        </h1>
        <p className="mt-2 text-slate-400">
          Describe a song. Get a real one in about a minute.
        </p>
      </header>

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur"
      >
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            disabled={busy || !prompt.trim()}
            className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-2.5 font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Creating…" : "Create song"}
          </button>
        </div>
      </form>

      {/* Status */}
      {(busy || phase === "done" || phase === "error") && (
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
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Your songs
          </h2>
          {tracks.map((t) => (
            <article
              key={t.id}
              className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center"
            >
              {t.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={t.imageUrl}
                  alt=""
                  className="h-24 w-24 flex-shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="h-24 w-24 flex-shrink-0 rounded-xl bg-gradient-to-br from-fuchsia-500/40 to-indigo-500/40" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-slate-100">{t.title}</h3>
                {t.tags && <p className="mb-2 truncate text-xs text-slate-400">{t.tags}</p>}
                <audio controls src={t.audioUrl} className="w-full">
                  Your browser does not support audio playback.
                </audio>
                <a
                  href={t.audioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="mt-2 inline-block text-xs font-medium text-fuchsia-300 hover:text-fuchsia-200"
                >
                  Download / open
                </a>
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
