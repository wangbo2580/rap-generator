"use client";

import { Check, ClipboardText, LockKey, SpinnerGap } from "@phosphor-icons/react";
import { FormEvent, useState } from "react";

import { trackEvent } from "@/lib/analytics";
import { BeatEyebrow } from "@/components/ui/BeatEyebrow";

type Mode = "rap" | "diss" | "roast";
type Result = { projectId: string; versionId: string; lyrics: string; safety: string };

const modeCopy: Record<Mode, { label: string; question: string; placeholder: string }> = {
  rap: { label: "Rap", question: "What should the rap be about?", placeholder: "A late-night rooftop reunion with the same friends after everyone moved to different cities…" },
  diss: { label: "Diss", question: "What happened, and who is the playful diss for?", placeholder: "My friend always says he will carry the team, then disappears as soon as the match starts…" },
  roast: { label: "Roast", question: "What friendly habit should the roast play with?", placeholder: "My roommate labels every snack as meal prep but orders pizza before midnight…" },
};

function responseMessage(code: string | undefined): string {
  if (code === "DAILY_DRAFT_LIMIT") return "Today’s free lyric draft is already used on this device.";
  if (code === "CONTENT_BLOCKED") return "That request crosses a safety boundary. Remove threats, private information, hate, or non-consensual targeting.";
  if (code === "LYRICS_PROVIDER_NOT_SELECTED") return "The lyric engine is still being connected. Your brief has not been charged or shared.";
  return "The draft could not be created. Your input is still here—please try again.";
}

export function LyricStudio({ defaultMode = "rap", compact = false }: { defaultMode?: Mode; compact?: boolean }) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [story, setStory] = useState("");
  const [person, setPerson] = useState("");
  const [details, setDetails] = useState("");
  const [limits, setLimits] = useState("");
  const [tone, setTone] = useState("playful");
  const [clean, setClean] = useState(true);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (story.trim().length < 20) { setMessage("Add at least one real detail so the bars have something to work with."); setState("error"); return; }
    setState("loading"); setMessage("");
    trackEvent("tool_submit", { mode, page: window.location.pathname });
    const brief = [story, person ? `Who it is for: ${person}` : "", details ? `Details to mention: ${details}` : "", limits ? `Off-limits: ${limits}` : ""].filter(Boolean).join("\n");
    try {
      const response = await fetch("/api/lyrics/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode, brief, tone, clean, structure: compact ? "short" : "standard" }) });
      const payload = await response.json() as Result & { error?: { code?: string } };
      if (!response.ok) throw new Error(payload.error?.code ?? "GENERATION_FAILED");
      setResult(payload); setState("ready");
      trackEvent("tool_result_view", { mode, page: window.location.pathname });
      window.setTimeout(() => document.querySelector("#lyric-result")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    } catch (error) { setMessage(responseMessage(error instanceof Error ? error.message : undefined)); setState("error"); }
  };

  const copy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.lyrics);
    setCopied(true); trackEvent("copy_result_click", { mode, page: window.location.pathname });
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className={`studio-section${compact ? " studio-compact" : ""}`} id="studio">
      <div className="section-heading"><BeatEyebrow from="Start with the truth" to="Shape the bars" centered /><h2>Start with the moment everyone remembers.</h2><p>The better the context, the more the bars sound like your story.</p></div>
      <div className="studio-shell">
        <form className="story-form" onSubmit={submit}>
          <div className="mode-switch" role="group" aria-label="Choose a writing mode">{(Object.keys(modeCopy) as Mode[]).map((item) => <button key={item} type="button" className={mode === item ? "active" : ""} aria-pressed={mode === item} onClick={() => setMode(item)}>{modeCopy[item].label}</button>)}</div>
          <label htmlFor="story">{modeCopy[mode].question}</label>
          <textarea id="story" value={story} onChange={(event) => setStory(event.target.value)} placeholder={modeCopy[mode].placeholder} maxLength={6000} required />
          <div className="field-grid">
            <div><label htmlFor="person">Who is it for?</label><input id="person" value={person} onChange={(event) => setPerson(event.target.value)} placeholder="Name or nickname, with permission" /></div>
            <div><label htmlFor="details">Details or inside jokes</label><input id="details" value={details} onChange={(event) => setDetails(event.target.value)} placeholder="The little things your people know" /></div>
            <div><label htmlFor="limits">What is off-limits?</label><input id="limits" value={limits} onChange={(event) => setLimits(event.target.value)} placeholder="Sensitive topics to avoid" /></div>
            <div><label htmlFor="tone">Tone</label><select id="tone" value={tone} onChange={(event) => setTone(event.target.value)}><option value="playful">Playful</option><option value="confident">Confident</option><option value="emotional">Emotional</option><option value="competitive">Competitive</option></select></div>
          </div>
          <label className="clean-toggle"><input type="checkbox" checked={clean} onChange={(event) => setClean(event.target.checked)} /><span><strong>Keep it clean</strong><small>Turn off only if everyone involved is comfortable with explicit language.</small></span></label>
          <div className="form-footer"><p><LockKey size={17} weight="fill" aria-hidden="true" />Your draft is private by default.</p><button className="button button-primary" type="submit" disabled={state === "loading"}>{state === "loading" ? <><SpinnerGap className="spin" size={20} />Writing bars…</> : `Write My ${modeCopy[mode].label} — Free`}</button></div>
          <p className={`form-status ${state === "error" ? "error" : ""}`} role="status" aria-live="polite">{message}</p>
        </form>
        {result ? <article className="lyric-result" id="lyric-result"><div className="result-top"><div><span className="result-kicker">AI-assisted draft</span><h3>Your first bars are ready.</h3></div><button type="button" className="icon-button" onClick={copy}>{copied ? <Check size={21} weight="bold" /> : <ClipboardText size={21} />}<span>{copied ? "Copied" : "Copy"}</span></button></div><textarea aria-label="Editable generated lyrics" value={result.lyrics} onChange={(event) => setResult({ ...result, lyrics: event.target.value })} /><div className="result-next"><div><strong>Keep the good lines. Edit the rest.</strong><p>Audio stays locked until you sign in, approve the lyrics, and see the exact credit and rights option.</p></div><span className="locked-audio"><LockKey size={18} weight="fill" />Audio not enabled yet</span></div></article> : null}
      </div>
    </section>
  );
}
