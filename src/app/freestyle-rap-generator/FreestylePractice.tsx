"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { nextCues, practiceVerse, retrySet } from "@/lib/freestyle";
import { freshRound, readRound, saveRound, promptKey, roundKey, type PracticeRound } from "@/lib/practice-round";
import { useStarter } from "@/components/sections/StudioStarter";
import styles from "@/components/sections/workshop.module.css";
import timer from "./timer.module.css";

export function FreestylePractice({ inline }: { inline?: string[] }) {
  const start = useStarter();
  const [round, setRound] = useState(() => freshRound(inline));
  const [incoming, setIncoming] = useState<string[] | null>(null);
  const [canRestore, setCanRestore] = useState<boolean | null>(null);
  const { words, seconds, remaining, index, status, mode, skipped, waiting } = round;
  const [expanded, setExpanded] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const running = status === "running";
  const active = running || status === "paused";
  const readyFromPrompt = mode === "prompt" && status === "idle";
  const verse = practiceVerse(words);
  const missed = [...new Set([...waiting, ...skipped])];
  const retry = retrySet(missed, words);

  useEffect(() => {
    if (inline) return;
    try {
      const now = Date.now();
      const saved = readRound(sessionStorage.getItem(roundKey), now);
      const offer = readRound(sessionStorage.getItem(promptKey), now);
      if (saved) setRound(saved);
      if (offer?.mode === "prompt") setIncoming(offer.words);
      setCanRestore(true);
    } catch {
      setCanRestore(false);
    }
  }, [inline]);

  useEffect(() => {
    if (!canRestore) return;
    try {
      sessionStorage.setItem(roundKey, saveRound(round, Date.now()));
    } catch {
      setCanRestore(false);
    }
  }, [canRestore, round]);

  function resolveOffer(accept: boolean) {
    if (!incoming) return;
    if (accept) setRound(freshRound(incoming, seconds));
    setIncoming(null);
    try { sessionStorage.removeItem(promptKey); } catch { setCanRestore(false); }
    trackEvent(accept ? "freestyle_prompt_loaded" : "freestyle_prompt_declined", { source: "prompt" });
  }

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      if (remaining > 1) setRound({ ...round, remaining: remaining - 1 });
      else if (index < 3) {
        setRound({ ...round, index: index + 1, remaining: seconds });
      } else {
        setRound({ ...round, status: "done", remaining: 0 });
        if (document.fullscreenElement === panel.current) void document.exitFullscreen();
        setExpanded(false);
        trackEvent("freestyle_round_complete", { variant: String(seconds), mode, retry: mode === "replay" || mode === "skipped" });
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [running, index, remaining, seconds, mode, round]);

  useEffect(() => {
    function sync() { setExpanded(document.fullscreenElement === panel.current); }
    function escape(event: KeyboardEvent) { if (event.key === "Escape") setExpanded(false); }
    function pause() { if (document.hidden) setRound(r => r.status === "running" ? { ...r, status: "paused" } : r); }
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", escape);
    document.addEventListener("visibilitychange", pause);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("visibilitychange", pause);
    };
  }, []);

  function toggleSize() {
    if (expanded) {
      if (document.fullscreenElement === panel.current) void document.exitFullscreen();
      setExpanded(false);
    } else {
      setExpanded(true);
      // The fixed panel also works on mobile browsers without Fullscreen API support.
      if (document.fullscreenEnabled) void panel.current?.requestFullscreen().catch(() => setExpanded(true));
    }
  }

  function begin(kind: PracticeRound["mode"]) {
    const cues = kind === "random" ? nextCues(words) : kind === "skipped" ? retry.words : words;
    setRound({
      ...freshRound(cues, seconds), mode: kind, status: "running",
      waiting: kind === "skipped" ? retry.waiting : kind === "random" ? [] : missed,
    });
    trackEvent("freestyle_round_start", { variant: String(seconds), mode: kind, retry: kind === "replay" || kind === "skipped" });
  }

  return <section className={styles.panel} id="freestyle-timer" aria-label="Freestyle word generator">
    {incoming && <div className={timer.offer}>
      <b>Four words from Prompt</b>
      <p>{incoming.join(" → ")}</p>
      <p>Load these in place of the current round and skipped list? Your writing stays untouched.</p>
      <div className={styles.actions}>
        <button className={styles.primary} onClick={() => resolveOffer(true)}>Load four cues</button>
        <button onClick={() => resolveOffer(false)}>Keep current round</button>
      </div>
    </div>}
    <div className={timer.stage} data-expanded={expanded} ref={panel}>
      <div className={styles.row}>
        <label>Time per word
          <select value={seconds} disabled={active} onChange={event => {
            setRound({ ...round, seconds: Number(event.target.value), remaining: Number(event.target.value) });
          }}>{[4, 8, 12, 16].map(n => <option key={n} value={n}>{n} seconds</option>)}</select>
        </label>
        <button className={timer.expand} onClick={toggleSize}>{expanded ? "Exit full screen" : "Full screen"}</button>
      </div>
      <div className={timer.display} aria-live="polite">
        <span>{status === "done" ? "Round complete" : "Word " + (index + 1) + " of 4"}</span>
        <strong>{words[index]}</strong>
      </div>
      <progress aria-label="Time left" value={remaining} max={seconds} />
      <div className={timer.clock}>{status === "done" || readyFromPrompt ? words.join(" → ") : remaining + "s" + (status === "paused" ? " · Paused" : "")}</div>
      <div className={styles.actions}>
        {readyFromPrompt && <button className={styles.primary} onClick={() => begin("prompt")}>Practice displayed cues</button>}
        <button className={readyFromPrompt ? undefined : styles.primary} onClick={() => {
          if (active) setRound({ ...round, status: running ? "paused" : "running" });
          else begin("random");
        }}>{running ? "Pause" : status === "paused" ? "Resume" : status === "done" ? "New round" : "Start random round"}</button>
        {status !== "done" && <button onClick={() => {
          setRound({ ...round, words: nextCues(words, index), remaining: seconds,
            skipped: active ? [...new Set([...skipped, words[index]])] : skipped });
        }}>Skip word</button>}
        {!active && !readyFromPrompt && <button onClick={() => begin(status === "done" ? "replay" : "displayed")}>
          {status === "done" ? "Replay these cues" : "Practice displayed cues"}
        </button>}
        {active && <button onClick={() => setRound({ ...round, index: 0, status: "idle", remaining: seconds })}>Stop</button>}
      </div>
    </div>
    {canRestore === false && <p role="status">Keep this page open. This browser cannot restore the timer after a reload.</p>}
    {!active && <>
      {skipped.length > 0 && <p>Skipped this round · {skipped.join(" → ")}</p>}
      {missed.length > 0 && <div className={timer.offer}>
        <b>Try the words you skipped first</b>
        <p>{retry.words.join(" → ")}</p>
        {retry.waiting.length > 0 && <p>Still to practice · {retry.waiting.join(" → ")}</p>}
        <div className={styles.actions}>
          <button className={styles.primary} onClick={() => begin("skipped")}>Practice skipped words</button>
        </div>
        <small>{missed.length < 4 ? "The remaining slots repeat cues from this round. " : ""}A new random round clears the list.</small>
      </div>}
      <p>Say two bars for each word. Use the second bar to lead into the next scene. Skipping replaces the current word and resets its clock.</p>
      <details key={words.join("-")} className={timer.guide} open={status === "done"}>
        <summary>Read aloud · {words.join(" → ")}</summary>
        <p>{verse}</p>
        <small>This practice pattern uses your four cues on lines 1, 3, 5 and 7. Swap the second rhyme, then try it from memory.</small>
      </details>
      {!inline && <div className={styles.actions}>
        <button onClick={() => start({ lyrics: verse })}>Edit the eight bars</button>
        <button onClick={() => start({
          story: "After my diner shift I find the courage to perform again. Tell the journey through the four cues.",
          cues: words.join(", "), bars: "8 bars",
        })}>Write with these four words</button>
      </div>}
    </>}
  </section>;
}
