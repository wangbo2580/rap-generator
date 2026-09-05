"use client";

import { DownloadSimple, LockKey, MusicNotes, SpinnerGap, Waveform } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { trackEvent } from "@/lib/analytics";

type UsageTier = "standard" | "distribution" | "sync";
type AudioJob = {
  id: string;
  status: "submitted" | "processing" | "completed" | "failed" | "refunded" | "canceled";
  asset_id?: string | null;
  error_code?: string | null;
  estimatedCredits?: number;
};

const tiers: Array<{ id: UsageTier; label: string; credits: number; detail: string }> = [
  { id: "standard", label: "Personal", credits: 100, detail: "Private listening and personal sharing" },
  { id: "distribution", label: "Distribution", credits: 110, detail: "Publish through your own channels" },
  { id: "sync", label: "Commercial sync", credits: 270, detail: "Use with monetized visual content" },
];

function jobMessage(job: AudioJob | null): string {
  if (!job) return "";
  if (job.status === "submitted") return "Your track is in the production queue.";
  if (job.status === "processing") return "MiniMax is arranging the beat, vocal, and mix.";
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
  onBalanceRefresh,
}: {
  projectId: string;
  versionId: string;
  style: string;
  balance: number;
  audioMode: string;
  onBalanceRefresh: () => Promise<void>;
}) {
  const [tier, setTier] = useState<UsageTier>("standard");
  const [job, setJob] = useState<AudioJob | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selected = tiers.find((item) => item.id === tier)!;
  const providerEnabled = audioMode === "fal";
  const active = job?.status === "submitted" || job?.status === "processing";
  const storageKey = `rap-generator-job:${projectId}:${versionId}`;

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
  }, [active, job?.id, onBalanceRefresh]);

  const generate = async () => {
    if (!providerEnabled || busy || active || balance < selected.credits) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/audio/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectId,
          lyricsVersionId: versionId,
          usageTier: tier,
          style,
          idempotencyKey: crypto.randomUUID(),
        }),
      });
      const payload = await response.json() as AudioJob & { error?: { message?: string } };
      if (!response.ok || !payload.id) throw new Error(payload.error?.message || "Audio could not be started.");
      const nextJob: AudioJob = { id: payload.id, status: payload.status, estimatedCredits: payload.estimatedCredits };
      sessionStorage.setItem(storageKey, payload.id);
      setJob(nextJob);
      trackEvent("audio_generate_start", { tier, projectId });
      await onBalanceRefresh();
    } catch (error) {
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
        <div className="license-options" role="radiogroup" aria-label="Choose audio usage">
          {tiers.map((item) => <label className={tier === item.id ? "selected" : ""} key={item.id}>
            <input type="radio" name="usage-tier" value={item.id} checked={tier === item.id} onChange={() => setTier(item.id)} />
            <span><strong>{item.label}</strong><small>{item.detail}</small></span><b>{item.credits}</b>
          </label>)}
        </div>
        <div className="audio-action">
          <p><LockKey size={17} weight="fill" />One full render. Detailed editing happens after MP3 export.</p>
          <button className="button button-primary" type="button" onClick={generate}
            disabled={!providerEnabled || busy || balance < selected.credits}>
            {busy ? <><SpinnerGap className="spin" size={20} />Starting…</> : <><MusicNotes size={20} weight="fill" />Create full track · {selected.credits}</>}
          </button>
        </div>
        {!providerEnabled ? <p className="audio-note">Audio is safely disabled in this environment until the fal production mode is enabled.</p> : null}
        {providerEnabled && balance < selected.credits ? <p className="audio-note">You need {selected.credits - balance} more credits. Purchasing opens after Creem verification.</p> : null}
      </> : <div className={`audio-job audio-job-${job.status}`}>
        <div className="job-status"><span>{active ? <SpinnerGap className="spin" size={24} /> : <Waveform size={24} />}</span><div><strong>{jobMessage(job)}</strong>{job.error_code ? <small>Reference: {job.error_code}</small> : null}</div></div>
        {job.status === "completed" && job.asset_id ? <>
          <audio controls preload="metadata" src={`/api/assets/${encodeURIComponent(job.asset_id)}`}>Your browser does not support audio playback.</audio>
          <a className="button button-light" href={`/api/assets/${encodeURIComponent(job.asset_id)}`} download>
            <DownloadSimple size={19} />Download MP3
          </a>
        </> : null}
      </div>}
      <p className={`form-status ${message ? "error" : ""}`} role="status" aria-live="polite">{message}</p>
    </section>
  );
}
