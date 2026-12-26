"use client";

import { StudioTask, useStudioTask } from "./StudioTask";
import { LyricStudio } from "./LyricStudio";
import type { StudioVariant } from "@/lib/lyrics-brief";

const tasks = [
  { id: "lyrics", label: "Write lyrics", variant: "guided-ai" as StudioVariant, note: "Direct the narrator, delivery, and hook phrase, then edit every bar." },
  { id: "song", label: "Plan a full song", variant: "song-structure" as StudioVariant, note: "Choose the section order and energy, then keep the hook returning." },
  { id: "text", label: "Start from my text", variant: "text-to-rap-song" as StudioVariant, note: "Paste notes or finished lines and turn them into an original rap song." },
] as const;

export function HomeStudio() {
  const { id: task, select: setTask, draft } = useStudioTask(tasks, "lyrics");
  const current = tasks.find((item) => item.id === task) ?? tasks[0];

  return (
    <StudioTask.Provider value={draft}>
      <div id="writing-job" className="section-heading" style={{ scrollMarginTop:100, padding: "0 24px 8px" }}>
        <p className="plain-eyebrow">Choose the writing job</p>
        <div className="mode-switch task-switch" role="group" aria-label="Choose a rap writing task">
          {tasks.map((item) => (
            <button id={"write-" + item.id} style={{scrollMarginTop:120}} key={item.id} type="button" className={task === item.id ? "active" : ""} aria-pressed={task === item.id} onClick={() => setTask(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <p>{current.note}</p>
      </div>
      <LyricStudio key={current.id} variant={current.variant} />
    </StudioTask.Provider>
  );
}
