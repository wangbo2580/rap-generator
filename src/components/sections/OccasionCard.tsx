"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { canWrite, labelParts, samples, tributeChecks, writeCard, type Details, type Occasion } from "@/lib/occasion-card";
import { useDraftField } from "./StudioTask";
import { useStarter } from "./StudioStarter";
import styles from "./occasion-card.module.css";

const titles = {
  birthday: "Try a four-line birthday toast",
  tribute: "Thank someone in four lines",
  friends: "Split a verse between two friends",
};

export function OccasionCard({ mode }: { mode: Occasion }) {
  const group = mode === "friends";
  const [details, setDetails] = useDraftField("card.details", samples[mode]);
  const [playful, setPlayful] = useDraftField("card.playful", false);
  const [swapped, setSwapped] = useDraftField("card.swap", false);
  const [edits, setEdits] = useDraftField<Partial<Record<"first" | "second", string>>>("card.edits", {});
  const [message, say] = useState("");
  const start = useStarter();
  const key = playful ? "second" : "first";
  const ready = canWrite(details, group);
  const text = edits[key] ?? (ready ? writeCard(mode, details, playful) : "");
  const checks = tributeChecks(text, details);
  const parts = group ? labelParts(text, details, swapped) : text;
  const usable = ready && !!text.trim() && (mode !== "tribute" || (checks.name && checks.memory));

  function change(field: keyof Details, value: string) {
    if (Object.keys(edits).length && !window.confirm("Change the details and rebuild all versions of this card? Your manual edits to this card will be replaced.")) return;
    setEdits({});
    setDetails({ ...details, [field]: value });
    say("");
  }

  function input(field: keyof Details, label: string) {
    return <label>{label}
      <input value={details[field]} maxLength={field === "memory" ? 130 : 36}
        autoComplete="off" onChange={event => change(field, event.target.value)} />
    </label>;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(parts);
      say(group ? "Copied both reading parts." : "Copied your lines.");
      trackEvent("copy_result_click", { mode });
    } catch {
      say("Copy blocked. Select the lines above and copy them manually.");
    }
  }

  return <section className={styles.card} aria-labelledby="card-title" data-clarity-mask="true">
    <div className={styles.heading}>
      <h2 id="card-title">{titles[mode]}</h2>
      <a href="#draft-form">Skip to full lyrics ↓</a>
    </div>
    <p>Replace the sample details with your own. This quick template works here without an AI request.</p>
    <div className={styles.fields}>
      {input("name", group ? "Reader one" : mode === "tribute" ? "How you address them" : "Birthday name")}
      {group && input("partner", "Reader two")}
      {input("memory", group ? "A line that starts with “We”" : "One memory in your own words")}
    </div>
    {!ready && <p role="alert">{group ? "Enter two different reader names and a shared memory." : "Enter a name and a memory to see the lines."}</p>}
    {mode === "birthday" && <div className={styles.tones} role="group" aria-label="Birthday tone">
      {["Warm", "Playful"].map((label, i) => <button type="button" key={label} aria-pressed={playful === !!i}
        onClick={() => {
          setPlayful(!!i);
          say("");
          trackEvent("occasion_tone", { mode, variant: i ? "playful" : "warm" });
        }}>{label}</button>)}
    </div>}
    <label>{group ? "Edit the verse without names" : "Edit your lines"}
      <textarea value={text} rows={4} maxLength={1200} disabled={!ready}
        onChange={event => { setEdits({ ...edits, [key]: event.target.value }); say(""); }} />
    </label>
    {mode === "birthday" && <p>Your edits stay with each tone. Changing a detail rebuilds both versions.</p>}
    {mode === "tribute" && ready && <p role="status">
      {checks.name ? "Opening name matches." : "Start line one with the exact name above."}{" "}
      {checks.memory ? "Memory matches." : "Keep the original memory on a line of its own."}
    </p>}
    {group && ready && <div className={styles.parts}>
      <button type="button" onClick={() => {
        setSwapped(!swapped);
        say("");
        trackEvent("occasion_swap", { mode });
      }}>Swap readers</button>
      <pre aria-live="polite">{parts}</pre>
      <p>Copy includes reader names. The editor gets just the lyrics.</p>
    </div>}
    <div className={styles.actions}>
      <button type="button" className="button button-primary" disabled={!usable} onClick={copy}>{group ? "Copy reading parts" : "Copy my lines"}</button>
      <button type="button" className="button button-secondary" disabled={!usable} onClick={() => {
        say("");
        if (start({ lyrics: text })) trackEvent("occasion_loaded", { mode });
      }}>Use in lyric editor</button>
    </div>
    <div role="status">{message}</div>
  </section>;
}