"use client";

import { useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

const exercises = {
  "roommate-mix": ["Name two objects and a time. End the next line with a rhyme for that time.", "[Object], [object], quarter past four\n[Who] is [action] at the door"],
  "birthday-roast": ["Start with a harmless habit. Finish with the reason you love it.", "Always [habit], that’s your style\nBut you [kind gesture] and the whole room smiles"],
  "first-move": ["Write three short cues for three cuts. Read one cue per shot.", "[Action] on the left, [action] on the right\n[Final move] when the bass hits tonight"],
  "line-by-line": ["Repeat a short noun on the beat. Leave a breath before the rhyme.", "[Noun] by [noun], I pick up the pace\n[Action] / then I give it some space"],
} as const;

export function Practice({ id }: { id: keyof typeof exercises }) {
  const [tip, template] = exercises[id];
  const [draft, setDraft] = useState<string>(template);
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setMessage("Copied. Paste your lines in the song editor.");
      trackEvent("example_lines_copied", { sample_id: id });
    } catch {
      setMessage("Select your lines above and copy them manually.");
    }
  }

  return (
    <details className="examples-practice" onToggle={event => {
      if (event.currentTarget.open) trackEvent("example_practice_open", { sample_id: id });
    }}>
      <summary>Try this pattern</summary>
      <label>{tip}
        <textarea rows={4} spellCheck={false} autoComplete="off" data-clarity-mask="true"
          value={draft} onChange={event => { setDraft(event.target.value); setMessage(""); }} />
      </label>
      <button type="button" className="button button-secondary" disabled={!draft.trim()} onClick={copy}>Copy my lines</button>
      <div role="status">{message}</div>
      <Link href="/ai-rap-song-generator">Open the song editor</Link>
    </details>
  );
}
