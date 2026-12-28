"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { StudioTask, useStudioTask } from "./StudioTask";
import { DissExample } from "./WritingExamples";
import { LyricStudio } from "./LyricStudio";
import { RoastPickup, RoastWorkshop } from "./StoryBars";

const angles = [
  { id: "diss", label: "Diss track", mode: "diss" as const, variant: "diss-track" as const, note: "Write one directed track around a harmless habit, with a hook and verses." },
  { id: "roast", label: "Short roast", mode: "roast" as const, variant: "standard" as const, note: "Copy four playful lines or send them to Diss track. Switch back here to keep editing your joke." },
] as const;

export function DissRoastStudio() {
  const { id: angle, select: setAngle, draft } = useStudioTask(angles, "diss");
  const current = angles.find((item) => item.id === angle) ?? angles[0];
  const [review, setReview] = useState<string>();

  function reviewInDiss(text: string) {
    // The other task may hold an unmounted draft or a saved session. Ask
    // before touching the selection, fragment, destination or old pickup.
    const switching = angle === "roast";
    const existing = ["lyricsText", "result", "otherSource", "story", "person", "details", "limits"]
      .some(key => draft.fields.get(key));
    if ((switching || existing) && !window.confirm(
      "Open these bars in Diss track? This replaces any lyrics under “I have lyrics” there. Your joke and AI brief will stay on this page."
    )) return false;
    setReview(text);
    if (switching) setAngle("diss");
    return true;
  }

  return (
    <StudioTask.Provider value={draft}>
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
        approvedReview={angle === "diss" && review ? { lyrics: review, onLoaded() {
          setReview(undefined);
          trackEvent("starter_loaded", { variant: "diss-track", source: "edit" });
          trackEvent("roast_loaded", { mode: "diss" });
        } } : undefined}
        exercise={<>{current.id === "diss" && <RoastPickup onReview={reviewInDiss} />}<RoastWorkshop onReview={reviewInDiss} /></>}
        starter={current.id === "diss" ? <DissExample /> : undefined}
        briefNote={current.id === "diss" ? "Write one directed diss track with a hook and verses. Aim at a harmless habit. Honor every off-limits topic in the brief." : "Write a short playful roast about one harmless habit. Leave out every topic on your off-limits list."}
      />
    </StudioTask.Provider>
  );
}
