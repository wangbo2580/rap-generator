"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { initialCues, nextCues, practiceVerse } from "@/lib/freestyle";
import { useStarter } from "@/components/sections/StudioStarter";
import styles from "@/components/sections/workshop.module.css";
import timer from "./timer.module.css";

export function FreestylePractice() {
  const start = useStarter();
  const [words, setWords] = useState(initialCues);
  const [seconds, setSeconds] = useState(8);
  const [remaining, setRemaining] = useState(seconds);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "done">("idle");
  const [skipped, setSkipped] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const running = status === "running";
  const active = running || status === "paused";
  const verse = practiceVerse(words);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      if (remaining > 1) setRemaining(remaining - 1);
      else if (index < 3) {
        setIndex(index + 1);
        setRemaining(seconds);
      } else {
        setStatus("done");
        if (document.fullscreenElement === panel.current) void document.exitFullscreen();
        setExpanded(false);
        setRemaining(0);
        trackEvent("freestyle_round_complete", { variant: String(seconds) });
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [running, index, remaining, seconds]);

  useEffect(() => {
    function sync() { setExpanded(document.fullscreenElement === panel.current); }
    function escape(event: KeyboardEvent) { if (event.key === "Escape") setExpanded(false); }
    function pause() { if (document.hidden) setStatus(s => s === "running" ? "paused" : s); }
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

  function play() {
    if (!active) {
      setIndex(0);
      setSkipped([]);
      setWords(nextCues(words));
      setRemaining(seconds);
      trackEvent("freestyle_round_start", { variant: String(seconds) });
    }
    setStatus(running ? "paused" : "running");
  }

  return <section className={styles.panel} aria-label="Freestyle word generator">
    <div className={timer.stage} data-expanded={expanded} ref={panel}>
      <div className={styles.row}>
        <label>Time per word
          <select value={seconds} disabled={active} onChange={event => {
            setSeconds(Number(event.target.value));
            setRemaining(Number(event.target.value));
          }}>{[4, 8, 12, 16].map(n => <option key={n} value={n}>{n} seconds</option>)}</select>
        </label>
        <button className={timer.expand} onClick={toggleSize}>{expanded ? "Exit full screen" : "Full screen"}</button>
      </div>
      <div className={timer.display} aria-live="polite">
        <span>{status === "done" ? "Round complete" : "Word " + (index + 1) + " of 4"}</span>
        <strong>{words[index]}</strong>
      </div>
      <progress aria-label="Time left" value={remaining} max={seconds} />
      <div className={timer.clock}>{status === "done" ? words.join(" → ") : remaining + "s" + (status === "paused" ? " · Paused" : "")}</div>
      <div className={styles.actions}>
        <button className={styles.primary} onClick={play}>{running ? "Pause" : status === "paused" ? "Resume" : status === "done" ? "New round" : "Start random round"}</button>
        {status !== "done" && <button onClick={() => {
          if (active) setSkipped(prev => [...prev, words[index]]);
          setWords(nextCues(words, index));
          setRemaining(seconds);
        }}>Skip word</button>}
        {!active && <button onClick={() => {
          setSkipped([]);
          setIndex(0);
          setRemaining(seconds);
          setStatus("running");
          trackEvent("freestyle_round_start", { variant: String(seconds) });
        }}>{status === "done" ? "Replay these cues" : "Practice displayed cues"}</button>}
        {active && <button onClick={() => { setIndex(0); setStatus("idle"); setRemaining(seconds); }}>Stop</button>}
      </div>
    </div>
    {!active && <>
      {skipped.length > 0 && <p>Skipped this round · {skipped.join(" → ")}</p>}
      <p>Say two bars for each word. Use the second bar to lead into the next scene. Skipping replaces the current word and resets its clock.</p>
      <details key={words.join("-")} className={timer.guide} open={status === "done"}>
        <summary>Read aloud · {words.join(" → ")}</summary>
        <p>{verse}</p>
        <small>This practice pattern uses your four cues on lines 1, 3, 5 and 7. Swap the second rhyme, then try it from memory.</small>
      </details>
      <div className={styles.actions}>
        <button onClick={() => start({ lyrics: verse })}>Edit the eight bars</button>
        <button onClick={() => start({
          story: "After my diner shift I find the courage to perform again. Tell the journey through the four cues.",
          cues: words.join(", "), bars: "8 bars",
        })}>Write with these four words</button>
      </div>
    </>}
  </section>;
}
