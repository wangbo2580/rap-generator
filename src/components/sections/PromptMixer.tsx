"use client";

import { useDraftField } from "./StudioTask";

import { useState } from "react";
import { useStarter } from "@/components/sections/StudioStarter";
import styles from "@/components/sections/workshop.module.css";
import { buildPrompt, promptParts, type PromptChoice } from "@/lib/rap-starters";
import { trackEvent } from "@/lib/analytics";
import { cueChoices, cueError, cueLevels } from "@/lib/freestyle";
import { freshRound, promptKey, saveRound } from "@/lib/practice-round";
import { FreestylePractice } from "@/app/freestyle-rap-generator/FreestylePractice";

export function PromptMixer() {
  const start = useStarter();
  const [choice, setChoice] = useDraftField<PromptChoice>("PromptMixer.choice", { Scene: 0, Mood: 0, Delivery: 0, Rhyme: 0 });
  const [message, setMessage] = useState("");
  const prompt = buildPrompt(choice);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage("Prompt copied.");
      trackEvent("copy_result_click", { mode: "rap_prompt" });
    } catch {
      setMessage("Select the prompt above and copy it manually.");
    }
  }

  return <><section className={styles.panel} aria-label="Prompt mixer">
    <h2 id="prompt-mixer">Build a four-bar prompt</h2>
    <p>Change one ingredient at a time. Keep the scene and try a different ending.</p>
    <div className={styles.grid}>
      {(Object.keys(promptParts) as (keyof PromptChoice)[]).map(key =>
        <label key={key}>{key}
          <select value={choice[key]} onChange={event => {
            setChoice({ ...choice, [key]: Number(event.target.value) });
            setMessage("");
            trackEvent("prompt_part_changed", { variant: key.toLowerCase() });
          }}>
            {promptParts[key].map((text, i) => <option key={text} value={i}>{text}</option>)}
          </select>
        </label>)}
    </div>
    <p aria-live="polite">{prompt}</p>
    <div className={styles.actions}>
      <button className={styles.primary} onClick={() => {
        if (start({ story: prompt })) trackEvent("prompt_loaded", { mode: "rap_prompt" });
      }}>Use prompt in editor</button>
      <button onClick={copy}>Copy prompt</button>
      <span role="status">{message}</span>
    </div>
  </section>
    <PromptDrill />
  </>;
}

function PromptDrill() {
  const [level, setLevel] = useDraftField("PromptDrill.level", 0);
  const [words, setWords] = useDraftField("PromptDrill.words", cueLevels[0].words);
  const [inline, setInline] = useState<string[] | null>(null);
  const error = cueError(words);

  function openTimer() {
    if (error) return;
    if (inline && !window.confirm("Replace the practice round below, including skipped words?")) return;
    let tab: Window | null = null;
    try {
      // A separate tab keeps all six writing modes intact, even when Back would reload.
      // Only the four built-in word choices travel. Never serialize the writing form.
      sessionStorage.getItem(promptKey);
      tab = window.open("about:blank", "_blank");
      if (!tab) throw new Error("Tab blocked");
      tab.opener = null;
      tab.sessionStorage.setItem(promptKey, saveRound(freshRound(words), Date.now()));
      tab.location.replace(new URL("/freestyle-rap-generator#freestyle-timer", location.origin).href);
      setInline(null);
      trackEvent("freestyle_prompt_sent", { source: "prompt", tier: cueLevels[level].label.toLowerCase() });
    } catch {
      tab?.close();
      setInline([...words]);
      trackEvent("freestyle_prompt_loaded", { source: "inline", tier: cueLevels[level].label.toLowerCase() });
    }
  }

  return <>
    <section className={styles.panel} aria-label="Freestyle prompts">
      <h2>Pick four words for freestyle</h2>
      <p>Choose a difficulty to load a set. Adjust any word before you practice.</p>
      <div className={styles.actions} role="group" aria-label="Cue difficulty">
        {cueLevels.map(({ label, words: preset }, i) =>
          <button key={label} aria-pressed={level === i} onClick={() => {
            setLevel(i);
            setWords(preset);
          }}>{label}</button>)}
      </div>
      <p>{cueLevels[level].hint}</p>
      <div className={styles.grid}>
        {words.map((word, i) => <label key={i}>Cue {i + 1}
          <select value={word} onChange={event => setWords(words.map((w, j) => i === j ? event.target.value : w))}>
            <option value="">Choose a word</option>
            {cueChoices.map(cue => <option key={cue}>{cue}</option>)}
          </select>
        </label>)}
      </div>
      <p role="status">{error || words.join(" → ")}</p>
      <div className={styles.actions}>
        <button className={styles.primary} disabled={!!error} onClick={openTimer}>Open in Freestyle</button>
        <small>Opens a new tab for review. Your draft stays here.</small>
      </div>
    </section>
    {inline && <>
      <p role="status">A separate practice tab is unavailable. Practice here before switching modes or reloading.</p>
      <FreestylePractice key={inline.join("-")} inline={inline} />
    </>}
  </>;
}
