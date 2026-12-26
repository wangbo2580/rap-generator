"use client";

import { DownloadSimple, LockKey, MusicNotes, SpinnerGap, Waveform } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { trackEvent, useToolMeasurement } from "@/lib/analytics";

type UsageTier = "standard";
type AudioJob = {
  id: string;
  status: "submitted" | "processing" | "completed" | "failed" | "refunded" | "canceled";
  asset_id?: string | null;
  error_code?: string | null;
  estimatedCredits?: number;
};

const tier = { id: "standard" as UsageTier, label: "Complete MP3", credits: 100, detail: "One full rap track for personal or commercial projects, subject to the Usage Rights terms" };

function jobMessage(job: AudioJob | null): string {
  if (!job) return "";
  if (job.status === "submitted") return "Your track is in the production queue.";
  if (job.status === "processing") return "The music model is arranging the beat, vocal, and mix.";
  if (job.status === "completed") return "Your complete track is ready.";
  if (job.status === "refunded") return "This render failed. Its reserved credits were returned.";
  if (job.status === "canceled") return "This render was canceled.";
  return "This render could not be completed.";
}

export function AudioFlow({
  projectId,
  versionId,
  style,
  balance,
  audioMode,
  showSongOffer,
  onBalanceRefresh,
}: {
  projectId: string;
  versionId: string;
  style: string;
  balance: number;
  audioMode: string;
  showSongOffer?: boolean;
  onBalanceRefresh: () => Promise<void>;
}) {
  const [job, setJob] = useState<AudioJob | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selected = tier;
  const providerEnabled = audioMode === "fal";
  const active = job?.status === "submitted" || job?.status === "processing";
  const storageKey = `rap-generator-job:${projectId}:${versionId}`;
  const tool = useToolMeasurement();
  const trackedJob = useRef<string | null>(null);
  const observeOutcome = useCallback((result: AudioJob) => {
    // Only jobs initiated by this mounted tool can complete a measured run.
    // A restored job or a repeated terminal poll is not a new result.
    if (trackedJob.current !== result.id) return;
    if (result.status === "completed" && result.asset_id) tool.finish();
    else if (result.status === "completed") tool.finish("missing_asset");
    else if (result.status === "failed" || result.status === "refunded") tool.finish("provider_error");
    else if (result.status === "canceled") tool.finish("canceled");
    else return;
    trackedJob.current = null;
  }, [tool]);

  useEffect(() => {
    const stored = sessionStorage.getItem(storageKey);
    if (stored) setJob({ id: stored, status: "submitted" });
  }, [storageKey]);

  useEffect(() => {
    if (!job?.id || !active) return;
    let polling = false;
    const poll = async () => {
      if (polling) return;
      polling = true;
      try {
        const response = await fetch(`/api/audio/jobs/${encodeURIComponent(job.id)}`, { cache: "no-store" });
        const payload = await response.json() as { job?: AudioJob; error?: { message?: string } };
        if (!response.ok || !payload.job) throw new Error(payload.error?.message || "Job status is temporarily unavailable.");
        setJob(payload.job);
        observeOutcome(payload.job);
        setMessage("");
        if (["completed", "failed", "refunded", "canceled"].includes(payload.job.status)) await onBalanceRefresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Job status is temporarily unavailable.");
      } finally {
        polling = false;
      }
    };
    void poll();
    const timer = window.setInterval(() => void poll(), 4_000);
    return () => window.clearInterval(timer);
  }, [active, job?.id, onBalanceRefresh, observeOutcome]);

  const generate = async () => {
    if (!providerEnabled || busy || active || balance < selected.credits) return;
    tool.start("audio", "cloud");
    let submitted = false;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/audio/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectId,
          lyricsVersionId: versionId,
          usageTier: selected.id,
          style,
          idempotencyKey: crypto.randomUUID(),
        }),
      });
      const payload = await response.json() as AudioJob & { error?: { message?: string } };
      if (!response.ok || !payload.id) throw new Error(payload.error?.message || "Audio could not be started.");
      const nextJob: AudioJob = { id: payload.id, status: payload.status, estimatedCredits: payload.estimatedCredits, asset_id: payload.asset_id };
      sessionStorage.setItem(storageKey, payload.id);
      trackedJob.current = payload.id;
      submitted = true;
      setJob(nextJob);
      trackEvent("audio_generate_start", { tier: selected.id });
      observeOutcome(nextJob);
      await onBalanceRefresh();
    } catch (error) {
      if (!submitted) tool.finish("provider_error");
      setMessage(error instanceof Error ? error.message : "Audio could not be started.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="audio-flow" aria-labelledby="audio-flow-title">
      <div className="audio-flow-heading">
        <div><span className="result-kicker">Complete song</span><h3 id="audio-flow-title">Put these bars on a beat.</h3></div>
        <span className="credit-balance">{balance.toLocaleString()} credits</span>
      </div>

      {!job ? <>
        <div className="license-options" aria-label="Audio delivery option">
          <div className="selected audio-license-summary">
            <span><strong>{selected.label}</strong><small>{selected.detail}</small></span><b>{selected.credits}</b>
          </div>
        </div>
        <div className="audio-action">
          <p><LockKey size={17} weight="fill" />One full render. Detailed editing happens after MP3 export.</p>
          <button className="button button-primary" type="button" onClick={generate}
            disabled={!providerEnabled || busy || balance < selected.credits}>
            {busy ? <><SpinnerGap className="spin" size={20} />Starting…</> : <><MusicNotes size={20} weight="fill" />Create full track · {selected.credits}</>}
          </button>
        </div>
        {!providerEnabled ? <p className="audio-note">Audio is safely disabled in this environment until the fal production mode is enabled.</p> : null}
        {providerEnabled && balance < selected.credits ? <p className="audio-note">You need {selected.credits - balance} more credits. {showSongOffer ? <a href="/pricing#studio-budget" target="_blank" rel="noopener" style={{ textDecoration: "underline" }} onClick={() => trackEvent("song_pricing_click", { source: "approved" })}>Compare plans · 600 credits for $4.99 once</a> : "See current options on the Pricing page."}</p> : null}
      </> : <div className={`audio-job audio-job-${job.status}`}>
        <div className="job-status"><span>{active ? <SpinnerGap className="spin" size={24} /> : <Waveform size={24} />}</span><div><strong>{jobMessage(job)}</strong>{job.error_code ? <small>Reference: {job.error_code}</small> : null}</div></div>
        {job.status === "completed" && job.asset_id ? <>
          <audio controls preload="metadata" onPlay={() => tool.next("play")} src={`/api/assets/${encodeURIComponent(job.asset_id)}`}>Your browser does not support audio playback.</audio>
          <a className="button button-light" href={`/api/assets/${encodeURIComponent(job.asset_id)}`} download data-shipsite-export="mp3" onClick={() => tool.next("download")}>
            <DownloadSimple size={19} />Download MP3
          </a>
        </> : null}
      </div>}
      <p className={`form-status ${message ? "error" : ""}`} role="status" aria-live="polite">{message}</p>
    </section>
  );
}
