"use client";

import { useState } from "react";
import { DissExample } from "./WritingExamples";
import { LyricStudio } from "./LyricStudio";
import { RoastPickup, RoastWorkshop } from "./StoryBars";

const angles = [
  { id: "diss", label: "Diss track", mode: "diss" as const, variant: "diss-track" as const, note: "Write one directed track around a harmless habit, with a hook and verses." },
  { id: "roast", label: "Short roast", mode: "roast" as const, variant: "standard" as const, note: "Write a shorter playful tease, then keep or expand the lines in the same editor." },
] as const;

export function DissRoastStudio({ initialAngle }: { initialAngle?: string }) {
  const initial = angles.some((item) => item.id === initialAngle) ? initialAngle as (typeof angles)[number]["id"] : "diss";
  const [angle, setAngle] = useState<(typeof angles)[number]["id"]>(initial);
  const current = angles.find((item) => item.id === angle) ?? angles[0];

  return (
    <>
      <div className="section-heading" style={{ padding: "12px 24px 0" }}>
        <p className="plain-eyebrow">Joke angle</p>
        <div className="mode-switch task-switch" role="group" aria-label="Choose diss or roast">
          {angles.map((item) => (
            <button key={item.id} type="button" className={angle === item.id ? "active" : ""} aria-pressed={angle === item.id} onClick={() => setAngle(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <p>{current.note}</p>
      </div>
      <LyricStudio
        key={current.id}
        direct
        compact={current.id === "roast"}
        defaultMode={current.mode}
        variant={current.variant}
        exercise={current.id === "diss" ? <><RoastPickup /><RoastWorkshop /></> : <RoastWorkshop />}
        starter={current.id === "diss" ? <DissExample /> : undefined}
        briefNote={current.id === "diss" ? "Write one directed diss track with a hook and verses. Aim at a harmless habit. Honor every off-limits topic in the brief." : "Write a short playful roast about one harmless habit. Keep the joke inside the off-limits list."}
      />
    </>
  );
}
