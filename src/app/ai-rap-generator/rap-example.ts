import { composeLyricsBrief } from "@/lib/lyrics-brief";
import type { LyricsInput } from "@/server/lyrics";

const hookAnchor = "the drip finally quit";
const story = "At midnight I kneel on a towel on my kitchen floor to fix a leaky faucet. I give the wrench one slow turn and count to four, waiting for another drop. The kitchen stays quiet. I set the wrench down and pick up the damp towel. Tell it in first person, using I, and use the exact hook phrase in the chorus.";

export const rapExampleBriefNote = "Write one original rap with a hook and verses. The listener will edit it before any audio. Do not imitate a named artist or continue copyrighted lyrics.";

export type RapExampleDelivery = "conversational" | "punchy";

const sharedFormValues = {
  source: "ai",
  mode: "rap",
  perspective: "first-person",
  tone: "playful",
  clean: true,
  hookAnchor,
  person: "",
  details: "",
  limits: "",
} as const;

type RapExampleRefill = typeof sharedFormValues & { delivery: RapExampleDelivery };

// Capture input only. Do not use this as a public refill until both runs have been reviewed.
export function makeRapExampleCaptureRequest(delivery: RapExampleDelivery): Required<Omit<LyricsInput, "format">> {
  const { mode, perspective, tone, clean, person, details, limits } = sharedFormValues;
  const brief = composeLyricsBrief({
    story,
    variant: "guided-ai",
    perspective,
    delivery,
    hookAnchor,
    person,
    details,
    limits,
  });
  return { mode, brief: `${brief}\n${rapExampleBriefNote}`, tone, clean, structure: "standard" };
}

type Capture<D extends RapExampleDelivery> = {
  delivery: D;
  request: Required<Omit<LyricsInput, "format">>;
  evidence: {
    reference: string;
    provider: "fal";
    model: string;
    promptVersion: string;
    lyrics: string;
  };
  lines: readonly [string, string, string, string];
  // Read-aloud suggestions tied to the actual words, not measured audio timing.
  notes: { pauses: string; stresses: string; chorusEntry: string };
};

type VerifiedExample = {
  verse1StartLine: number; // One-based, shared by both four-line excerpts.
  comparison: readonly [Capture<"conversational">, Capture<"punchy">];
  draft: {
    source: RapExampleDelivery;
    sections: readonly [
      { label: "Verse 1"; text: string },
      { label: "Chorus"; text: string },
      { label: "Verse 2"; text: string },
    ];
  };
  refill: RapExampleRefill;
};

type RapExampleContent = {
  scene: { title: string; intro: string; story: string; hookAnchor: string };
  verified: VerifiedExample | null;
  deliveryAnswer: { question: string; answer: string };
  narratorLink: { label: string; href: "/ai-rap-lyrics-generator" };
};

export const rapExample: RapExampleContent = {
  scene: {
    title: "One story: fixing a leaky faucet at midnight",
    intro: "Give the rap AI generator one moment you can picture. Keep the narrator, the kitchen scene, and the hook phrase the same when you change the delivery.",
    story,
    hookAnchor,
  },
  verified: null,
  deliveryAnswer: {
    question: "Which rap delivery should I choose?",
    answer: "Start with Conversational if you want to tell the story as if you were talking to a friend. Try Punchy if you want to aim for shorter phrases. Read the verse into the chorus out loud and keep the delivery that makes the story easy to follow.",
  },
  narratorLink: {
    label: "Try a different narrator in the AI Rap Lyrics Generator",
    href: "/ai-rap-lyrics-generator",
  },
};
