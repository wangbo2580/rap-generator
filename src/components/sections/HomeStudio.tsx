"use client";

import { useState } from "react";
import { LyricStudio } from "./LyricStudio";
import type { StudioVariant } from "@/lib/lyrics-brief";

const tasks = [
  { id: "lyrics", label: "Write lyrics", variant: "guided-ai" as StudioVariant, note: "Direct the narrator, delivery, and hook phrase, then edit every bar." },
  { id: "song", label: "Plan a full song", variant: "song-structure" as StudioVariant, note: "Choose the section order and energy, then keep the hook returning." },
  { id: "text", label: "Start from my text", variant: "text-to-rap-song" as StudioVariant, note: "Paste notes or finished lines and turn them into an original rap song." },
] as const;

export function HomeStudio({ initialTask }: { initialTask?: string }) {
  const initial = tasks.some((item) => item.id === initialTask) ? initialTask as (typeof tasks)[number]["id"] : "lyrics";
  const [task, setTask] = useState<(typeof tasks)[number]["id"]>(initial);
  const current = tasks.find((item) => item.id === task) ?? tasks[0];

  return (
    <>
      <div className="section-heading" style={{ padding: "0 24px 8px" }}>
        <p className="plain-eyebrow">Choose the writing job</p>
        <div className="mode-switch task-switch" role="group" aria-label="Choose a rap writing task">
          {tasks.map((item) => (
            <button key={item.id} type="button" className={task === item.id ? "active" : ""} aria-pressed={task === item.id} onClick={() => setTask(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <p>{current.note}</p>
      </div>
      <LyricStudio key={current.id} variant={current.variant} />
    </>
  );
}
