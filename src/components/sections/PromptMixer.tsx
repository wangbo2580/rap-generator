"use client";

import { useDraftField } from "./StudioTask";

import { useState } from "react";
import { useStarter } from "@/components/sections/StudioStarter";
import styles from "@/components/sections/workshop.module.css";
import { buildPrompt, promptParts, type PromptChoice } from "@/lib/rap-starters";
import { trackEvent } from "@/lib/analytics";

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

  return <section className={styles.panel} aria-label="Prompt mixer">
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
  </section>;
}
