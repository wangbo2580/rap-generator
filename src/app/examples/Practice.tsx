"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { trackEvent } from "@/lib/analytics";
import { useStarter } from "@/components/sections/StudioStarter";
import { StudioTask } from "@/components/sections/StudioTask";

const LyricStudio = dynamic(() => import("@/components/sections/LyricStudio").then(m => m.LyricStudio), {
  loading: () => <p role="status">Opening the song editor… Your pattern is still above.</p>,
});

const exercises = {
  "roommate-mix": ["Name two objects and a time. End the next line with a rhyme for that time.", "[Object], [object], quarter past four\n[Who] is [action] at the door"],
  "birthday-roast": ["Start with a harmless habit. Finish with the reason you love it.", "Always [habit], that’s your style\nBut you [kind gesture] and the whole room smiles"],
  "first-move": ["Write three short cues for three cuts. Read one cue per shot.", "[Action] on the left, [action] on the right\n[Final move] when the bass hits tonight"],
  "line-by-line": ["Repeat a short noun on the beat. Leave a breath before the rhyme.", "[Noun] by [noun], I pick up the pace\n[Action] / then I give it some space"],
} as const;

type Pattern = keyof typeof exercises;
type Offer = { id: Pattern; lines: string | null };
const OpenEditor = createContext<((offer: Offer) => void) | null>(null);

function Incoming({ offer, clear }: { offer: Offer; clear: () => void }) {
  const start = useStarter();
  const task = useContext(StudioTask);
  const [notice, setNotice] = useState("");
  function useLines() {
    if (!offer.lines) return;
    // An empty AI brief can hide an existing manual draft. Let the user see
    // that draft first so the normal replacement prompt checks the right field.
    if (task?.fields.get("source") === "ai") {
      setNotice("Choose I have lyrics below to check your existing text, then try Use these lines again.");
      return;
    }
    if (!start({ lyrics: offer.lines })) {
      setNotice("No changes made. Your pattern and editor are still separate.");
      return;
    }
    clear();
    trackEvent("example_lines_loaded", { sample_id: offer.id });
  }

  return (
    <div className="examples-offer">
      {offer.lines && <>
        <p>Check this copy before you put it in the editor.</p>
        <blockquote data-clarity-mask="true">{offer.lines}</blockquote>
        <div className="examples-actions">
          <button type="button" className="button button-primary" onClick={useLines}>Use these lines</button>
          <button type="button" className="button button-secondary" onClick={clear}>Keep editor as is</button>
        </div>
        <div role="status">{notice}</div>
      </>}
      <a href={"#pattern-" + offer.id} onClick={clear}>Back to my pattern ↑</a>
    </div>
  );
}

// Keep all four practice fields mounted while the shared text editor is open.
// Only a deliberate import uses the editor's existing draft and overwrite rules.
export function PracticeSession({ children }: { children: ReactNode }) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const [task] = useState(() => ({ id: "text", fields: new Map<string, unknown>() }));
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("continue") === "audio") {
      setReturning(true);
      document.getElementById("example-editor")?.scrollIntoView();
    }
  }, []);

  return (
    <OpenEditor.Provider value={setOffer}>
      <div className="examples-grid" id="patterns">{children}</div>
      <div id="example-editor" tabIndex={-1} data-clarity-mask="true">
        {(offer || returning) && <StudioTask.Provider value={task}>
          <h2>Song editor</h2>
          <p>Review your words here for free. This editor shares the Start from my text draft in this tab. Copy anything you need before signing in or leaving the page.</p>
          <LyricStudio direct variant="text-to-rap-song" starter={offer
            ? <Incoming key={offer.id + (offer.lines ? "-preview" : "")} offer={offer} clear={() => setOffer({ ...offer, lines: null })} />
            : <a href="#patterns">Back to patterns ↑</a>} />
        </StudioTask.Provider>}
      </div>
    </OpenEditor.Provider>
  );
}

export function Practice({ id }: { id: Pattern }) {
  const openEditor = useContext(OpenEditor);
  const [tip, template] = exercises[id];
  const [draft, setDraft] = useState<string>(template);
  const [message, setMessage] = useState("");
  const [choosing, setChoosing] = useState(false);

  function open(lines: string | null) {
    openEditor?.({ id, lines });
    setChoosing(false);
    trackEvent("example_editor_open", { sample_id: id, source: lines ? "preview" : "editor" });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setMessage("Copied. Paste the lines wherever you want to keep them.");
      trackEvent("example_lines_copied", { sample_id: id });
    } catch {
      setMessage("Copy blocked. Select your lines above and copy them manually, or preview them in the editor below.");
    }
  }

  return (
    <details id={"pattern-" + id} className="examples-practice" onToggle={event => {
      if (event.currentTarget.open) trackEvent("example_practice_open", { sample_id: id });
    }}>
      <summary>Try this pattern</summary>
      <label>{tip}
        <textarea rows={4} spellCheck={false} autoComplete="off" data-clarity-mask="true"
          value={draft} onChange={event => { setDraft(event.target.value); setMessage(""); }} />
      </label>
      <div className="examples-actions">
        <button type="button" className="button button-secondary" disabled={!draft.trim()} onClick={copy}>Copy my lines</button>
        <button type="button" className="button button-primary" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>Open the song editor</button>
      </div>
      <div role="status">{message}</div>
      {choosing && <div className="examples-choice">
        <p>Stay on this page. Your pattern remains here while you edit.</p>
        {draft.trim() && (draft.length <= 3500
          ? <a href="#example-editor" onClick={() => open(draft)}>Preview these lines</a>
          : <p>The editor fits 3,500 characters. Copy the full text before shortening it.</p>)}
        <a href="#example-editor" onClick={() => open(null)}>Open without these lines</a>
        <button type="button" onClick={() => setChoosing(false)}>Cancel</button>
      </div>}
    </details>
  );
}
