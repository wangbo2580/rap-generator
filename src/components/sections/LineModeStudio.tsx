"use client";

import { useState, type ReactNode } from "react";
import { CoupletWorkshop } from "./CoupletWorkshop";
import { LyricStudio } from "./LyricStudio";
import { PromptMixer } from "./PromptMixer";
import { VerseWorkshop } from "./StoryBars";
import type { StudioVariant } from "@/lib/lyrics-brief";

const modes = [
  { id: "verse", label: "Verse", variant: "rap-verse" as StudioVariant, compact: false, exercise: <VerseWorkshop /> as ReactNode, starter: undefined as ReactNode, note: "Write 8, 16, or 24 bars that move one scene forward." },
  { id: "hook", label: "Hook", variant: "rap-hook" as StudioVariant, compact: true, exercise: undefined, starter: undefined, note: "Build a repeatable chorus around one phrase listeners can catch." },
  { id: "punchline", label: "Punchline", variant: "rap-lines" as StudioVariant, compact: true, exercise: <CoupletWorkshop battle />, starter: undefined, note: "Keep the setup and test a landing line that flips the meaning." },
  { id: "bars", label: "Bars", variant: "freestyle" as StudioVariant, compact: false, exercise: undefined, starter: undefined, note: "Draft 8, 16, or 24 bars from a topic and optional cue words." },
  { id: "next-line", label: "Next Line", variant: "rap-lines" as StudioVariant, compact: true, exercise: <CoupletWorkshop />, starter: undefined, note: "Keep your last line and find a second one that rhymes." },
  { id: "prompt", label: "Prompt", variant: "rap-lines" as StudioVariant, compact: true, exercise: undefined, starter: <PromptMixer />, note: "Mix a scene, mood, delivery, and rhyme starter, then write from it." },
] as const;

export function LineModeStudio({ initialMode }: { initialMode?: string }) {
  const initial = modes.some((item) => item.id === initialMode) ? initialMode as (typeof modes)[number]["id"] : "next-line";
  const [mode, setMode] = useState<(typeof modes)[number]["id"]>(initial);
  const current = modes.find((item) => item.id === mode) ?? modes[4];

  return (
    <>
      <div className="section-heading" style={{ padding: "12px 24px 0" }}>
        <p className="plain-eyebrow">Partial lyrics</p>
        <div className="mode-switch task-switch" role="group" aria-label="Choose a line-writing mode">
          {modes.map((item) => (
            <button key={item.id} type="button" className={mode === item.id ? "active" : ""} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <p>{current.note}</p>
      </div>
      <LyricStudio
        key={current.id}
        direct
        compact={current.compact}
        variant={current.variant}
        exercise={current.exercise}
        starter={current.starter}
        storyPlaceholder={current.id === "bars" ? "Your topic in one line: the first car, the night shift, a rival's new chain…" : undefined}
        briefNote={current.id === "bars" ? "Optional: add a few prompt words if you want the bars forced through specific objects." : current.id === "punchline" ? "Write short setup-and-payoff couplets. Land the flip on the final word." : undefined}
      />
    </>
  );
}
