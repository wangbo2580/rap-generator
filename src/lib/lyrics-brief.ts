export type StudioVariant = "standard" | "guided-ai" | "song-structure";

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
};

export function composeLyricsBrief(fields: LyricsBriefFields): string {
  const direction = fields.variant === "guided-ai"
    ? [
        fields.perspective ? `Point of view: ${fields.perspective}` : "",
        fields.delivery ? `Delivery: ${fields.delivery}` : "",
        fields.hookAnchor ? `Hook anchor or must-use phrase: ${fields.hookAnchor}` : "",
      ]
    : fields.variant === "song-structure"
      ? [
          fields.songShape ? `Song layout: ${fields.songShape}` : "",
          fields.energyArc ? `Energy arc: ${fields.energyArc}` : "",
          fields.hookAnchor ? `Hook idea or repeatable phrase: ${fields.hookAnchor}` : "",
        ]
      : [];

  return [
    fields.story,
    fields.person ? `Who it is for: ${fields.person}` : "",
    fields.details ? `Details to mention: ${fields.details}` : "",
    ...direction,
    fields.limits ? `Off-limits: ${fields.limits}` : "",
  ].filter(Boolean).join("\n");
}
