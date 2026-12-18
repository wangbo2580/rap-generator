export type StudioVariant =
  | "standard"
  | "lyrics-workshop"
  | "diss-track"
  | "guided-ai"
  | "song-structure"
  | "rap-lines"
  | "rap-hook"
  | "rap-verse"
  | "freestyle"
  | "rap-battle"
  | "text-to-rap-song";

export type LyricsBriefFields = {
  story: string;
  person?: string;
  details?: string;
  limits?: string;
  variant: StudioVariant;
  perspective?: string;
  delivery?: string;
  hookAnchor?: string;
  songShape?: string;
  energyArc?: string;
  lineCount?: string;
  rhymePattern?: string;
  punchlineDirection?: string;
  hookLength?: string;
  repeatStyle?: string;
  verseLength?: string;
  promptWords?: string;
  rhymeDifficulty?: string;
  battleRounds?: string;
  responderName?: string;
  responseStyle?: string;
  sourceUse?: string;
};

export function composeLyricsBrief(fields: LyricsBriefFields): string {
  const direction = fields.variant === "guided-ai" ? [
        fields.perspective ? `Point of view: ${fields.perspective}` : "",
        fields.delivery ? `Delivery: ${fields.delivery}` : "",
        fields.hookAnchor ? `Hook anchor or must-use phrase: ${fields.hookAnchor}` : "",
      ] : fields.variant === "song-structure" ? [
          fields.songShape ? `Song layout: ${fields.songShape}` : "",
          fields.energyArc ? `Energy arc: ${fields.energyArc}` : "",
          fields.hookAnchor ? `Hook idea or repeatable phrase: ${fields.hookAnchor}` : "",
        ] : fields.variant === "rap-lines" ? [
          fields.lineCount ? `Exact output length: ${fields.lineCount}` : "",
          fields.rhymePattern ? `Rhyme pattern: ${fields.rhymePattern}` : "",
          fields.punchlineDirection ? `Last-line payoff: ${fields.punchlineDirection}` : "",
        ] : fields.variant === "rap-hook" ? [
          fields.hookLength ? `Hook length: ${fields.hookLength}` : "",
          fields.repeatStyle ? `Repetition pattern: ${fields.repeatStyle}` : "",
          fields.hookAnchor ? `Must-use hook phrase: ${fields.hookAnchor}` : "",
        ] : fields.variant === "rap-verse" ? [
          fields.verseLength ? `Verse length: ${fields.verseLength}` : "",
          fields.rhymePattern ? `Rhyme scheme: ${fields.rhymePattern}` : "",
          fields.delivery ? `Flow direction: ${fields.delivery}` : "",
        ] : fields.variant === "freestyle" ? [
          fields.verseLength ? `Freestyle length: ${fields.verseLength}` : "",
          fields.rhymeDifficulty ? `Rhyme difficulty: ${fields.rhymeDifficulty}` : "",
          fields.promptWords ? `Prompt words to work in naturally: ${fields.promptWords}` : "",
        ] : fields.variant === "rap-battle" ? [
          fields.responderName ? `Second battler or reply voice: ${fields.responderName}` : "",
          fields.battleRounds ? `Battle format: ${fields.battleRounds}` : "",
          fields.responseStyle ? `Reply style: ${fields.responseStyle}` : "",
          "Write clearly labeled turns for both sides. Keep all attacks fictional, consensual, and focused on harmless behavior.",
        ] : fields.variant === "text-to-rap-song" ? [
          "Task: turn the supplied text into one original rap song with a hook and verses.",
          "Write new bars from the idea. Do not quote or continue copyrighted lyrics.",
          fields.sourceUse ? `How to use the source text: ${fields.sourceUse}` : "",
          fields.songShape ? `Song layout: ${fields.songShape}` : "",
          fields.energyArc ? `Energy arc: ${fields.energyArc}` : "",
        ] : [];

  return [
    fields.story,
    fields.person && fields.variant === "rap-battle" ? `Opening battler: ${fields.person}` : fields.person ? `Who it is for: ${fields.person}` : "",
    fields.details ? `Details to mention: ${fields.details}` : "",
    ...direction,
    fields.limits ? `Off-limits: ${fields.limits}` : "",
  ].filter(Boolean).join("\n");
}
