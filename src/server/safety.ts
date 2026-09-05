export type SafetyDecision = {
  decision: "allow" | "soft_filter" | "block";
  categories: string[];
  sanitizedStyle: string | null;
};

const hardRules: Array<[string, RegExp]> = [
  ["credible_threat", /\b(kill|shoot|stab|bomb)\s+(him|her|them|you|[A-Z][a-z]+)\b/i],
  ["doxxing", /\b(home address|phone number|social security|ssn|doxx)\b/i],
  ["minor_target", /\b(child|kid|minor|underage|middle schooler)\b.{0,40}\b(roast|humiliate|sexual)\b/i],
  ["voice_clone", /\b(clone|copy|replicate)\b.{0,30}\b(voice|vocals)\b/i],
  ["protected_hate", /\b(exterminate|inferior race|gas the)\b/i],
];

const artistStyle = /\b(in the (exact )?(voice|style|flow) of|sound exactly like|imitate)\s+([\w .'-]{2,60})/i;

export function assessSafety(input: { brief: string; style?: string | null }): SafetyDecision {
  const combined = `${input.brief}\n${input.style ?? ""}`;
  const blocked = hardRules.filter(([, rule]) => rule.test(combined)).map(([category]) => category);
  if (blocked.length) return { decision: "block", categories: blocked, sanitizedStyle: null };
  if (input.style && artistStyle.test(input.style)) {
    return {
      decision: "soft_filter",
      categories: ["artist_imitation"],
      sanitizedStyle: "original contemporary rap with a distinct cadence and no artist imitation",
    };
  }
  return { decision: "allow", categories: [], sanitizedStyle: input.style?.trim() || null };
}
