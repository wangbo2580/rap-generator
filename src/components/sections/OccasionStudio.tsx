"use client";

import { useState } from "react";
import { LyricStudio } from "./LyricStudio";

const occasions = [
  {
    id: "birthday",
    label: "Birthday",
    placeholder: "A birthday rap for my adult friend Nia: Sunday pancakes, the blue spatula, and the card game she still loses…",
    briefNote: "Write a birthday rap for an adult, using the memories in the brief. Include a hook and verses. Keep it a rap track.",
  },
  {
    id: "tribute",
    label: "Tribute",
    placeholder: "A tribute rap for my adult coach Ren, who stayed after practice to fix my timing. Mention the empty gym and the spare water bottle…",
    briefNote: "Write an original tribute rap for the person in the brief. Appreciate a real moment. Do not impersonate them or a famous artist, and do not continue copyrighted lyrics.",
  },
  {
    id: "friends",
    label: "Friend group",
    placeholder: "A friend-group rap for a Thursday gaming night: the same noodles, the paused match, and the argument about whose turn it was…",
    briefNote: "Write a friend-group rap for a hangout, gaming night, trip, or group joke. Keep it playful, inside the off-limits list, and shaped as a rap with a hook and verses.",
  },
] as const;

export function OccasionStudio({ initialOccasion }: { initialOccasion?: string }) {
  const initial = occasions.some((item) => item.id === initialOccasion) ? initialOccasion as (typeof occasions)[number]["id"] : "birthday";
  const [occasion, setOccasion] = useState<(typeof occasions)[number]["id"]>(initial);
  const current = occasions.find((item) => item.id === occasion) ?? occasions[0];

  return (
    <>
      <div className="section-heading" style={{ padding: "12px 24px 0" }}>
        <p className="plain-eyebrow">Occasion</p>
        <div className="mode-switch task-switch" role="group" aria-label="Choose an occasion">
          {occasions.map((item) => (
            <button key={item.id} type="button" className={occasion === item.id ? "active" : ""} aria-pressed={occasion === item.id} onClick={() => setOccasion(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <LyricStudio key={current.id} direct storyPlaceholder={current.placeholder} briefNote={current.briefNote} />
    </>
  );
}
