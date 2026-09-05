export type SampleTrack = {
  id: string;
  title: string;
  useCase: string;
  style: string;
  src: string;
  excerpt: string;
};

export const sampleTracks: SampleTrack[] = [
  {
    id: "roommate-mix",
    title: "The Roommate Mix",
    useCase: "Inside jokes",
    style: "Playful boom-bap · 94 BPM",
    src: "/audio-samples/roommate-mix.mp3",
    excerpt: "Blue mug, Tuesday slice, alarm at six — three little clues in the roommate mix.",
  },
  {
    id: "birthday-roast",
    title: "Worth the Wait",
    useCase: "Birthday roast",
    style: "Clean party rap · 105 BPM",
    src: "/audio-samples/birthday-roast.mp3",
    excerpt: "Late to the party, worth waiting for — we saved you a slice anyway.",
  },
  {
    id: "first-move",
    title: "Make the First Move",
    useCase: "Short video",
    style: "High-energy social rap · 120 BPM",
    src: "/audio-samples/first-move.mp3",
    excerpt: "Fresh idea, fast beat, right in the groove.",
  },
  {
    id: "line-by-line",
    title: "Line by Line",
    useCase: "Fast flow",
    style: "Modern trap · 148 BPM",
    src: "/audio-samples/line-by-line.mp3",
    excerpt: "Build it line by line — make the rhythm mine.",
  },
];

export const featuredSample = sampleTracks[0];
