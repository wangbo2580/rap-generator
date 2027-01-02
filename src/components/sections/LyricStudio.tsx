"use client";

import { Check, ClipboardText, LockKey, MagicWand, PencilSimpleLine, ShieldCheck, SignIn, SpinnerGap } from "@phosphor-icons/react";
import { LineReview } from "./LineReview";
import { SongOrder } from "./SongOrder";
import { EndingEdit } from "./EndingEdit";
import { DraftReview } from "./DraftReview";
import { StudioTask, useDraftField } from "./StudioTask";
import { useContext, FormEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { trackEvent, useToolMeasurement } from "@/lib/analytics";
import { composeLyricsBrief, type StudioVariant } from "@/lib/lyrics-brief";
import { StarterContext, type Starter } from "./StudioStarter";
import { AudioFlow } from "@/components/sections/AudioFlow";
import { BeatEyebrow } from "@/components/ui/BeatEyebrow";

type Mode = "rap" | "diss" | "roast";
type Source = "ai" | "own";
type Result = { projectId: string; versionId: string; lyrics: string; safety: string };
type User = { id: string; email: string; name: string | null; credits: number };
type Health = { provider: { lyrics: string; audio: string }; authConfigured: boolean; paymentCheckoutEnabled: boolean };

const beatOptions = ["Modern hip-hop", "Boom bap", "Trap", "Lo-fi hip-hop"];
const sharedKey = "rap-generator-studio-v1";
const modeCopy: Record<Mode, { label: string; question: string; placeholder: string }> = {
  rap: { label: "Rap", question: "What should the rap be about?", placeholder: "A late-night rooftop reunion with the same friends after everyone moved to different cities…" },
  diss: { label: "Diss", question: "What happened, and who is the playful diss for?", placeholder: "My friend always says he will carry the team, then disappears as soon as the match starts…" },
  roast: { label: "Roast", question: "What friendly habit should the roast play with?", placeholder: "My roommate labels every snack as meal prep but orders pizza before midnight…" },
};

function responseMessage(code: string | undefined): string {
  if (code === "DAILY_DRAFT_LIMIT") return "Today’s free AI lyric draft is already used on this device.";
  if (code === "CONTENT_BLOCKED") return "Remove threats, private information, hate, or non-consensual targeting.";
  if (code === "LYRICS_PROVIDER_NOT_SELECTED" || code === "LYRICS_PROVIDER_UNAVAILABLE") return "The lyric engine is temporarily unavailable. Your brief is still here.";
  if (code === "AUTH_REQUIRED") return "Sign in before saving and approving lyrics.";
  return "That step could not be completed. Your lyrics are still here—please try again.";
}

async function errorCode(response: Response): Promise<string> {
  const payload = await response.json().catch(() => null) as { error?: { code?: string } } | null;
  return payload?.error?.code ?? "REQUEST_FAILED";
}

export type StudioRefill = {
  label: string;
  hint: string;
  values: {
    source: "ai";
    mode: Mode;
    story: string;
    person: string;
    details: string;
    limits: string;
    tone: string;
    clean: boolean;
    perspective: string;
    delivery: string;
    hookAnchor: string;
  };
};

type LyricStudioProps = {
  defaultMode?: Mode;
  compact?: boolean;
  direct?: boolean;
  variant?: StudioVariant;
  storyPlaceholder?: string;
  briefNote?: string;
  approvedReview?: { lyrics: string; onLoaded: () => void };
  exercise?: ReactNode;
  starter?: ReactNode;
  refill?: StudioRefill;
  children?: ReactNode;
};

export function LyricStudio({ defaultMode = "rap", compact = false, direct = false, variant = "standard", storyPlaceholder, briefNote, approvedReview, exercise, starter, refill, children }: LyricStudioProps) {
  const song = variant === "song-structure" || variant === "text-to-rap-song";
  const [beat, setBeat] = useDraftField("beat", "Modern hip-hop");
  const task = useContext(StudioTask);
  const canReview = task && ["lyrics", "text", "song"].includes(task.id);
  const legacyKey = starter || variant !== "standard" ? sharedKey + "-" + variant : sharedKey;
  // Keep existing unique/default drafts. Split previously shared keys on the merged pages.
  const storageKey = task && ["punchline", "prompt", "bars", "roast", "tribute", "friends"].includes(task.id)
    ? sharedKey + "-task-" + task.id : legacyKey;
  const storyRef = useRef<HTMLTextAreaElement>(null);
  const [source, setSource] = useDraftField<Source>("source", variant === "text-to-rap-song" ? "own" : "ai");
  const [mode, setMode] = useDraftField<Mode>("mode", defaultMode);
  const [story, setStory] = useDraftField("story", "");
  const [person, setPerson] = useDraftField("person", "");
  const [details, setDetails] = useDraftField("details", "");
  const [limits, setLimits] = useDraftField("limits", "");
  const [tone, setTone] = useDraftField("tone", "playful");
  const [clean, setClean] = useDraftField("clean", true);
  const [perspective, setPerspective] = useDraftField("perspective", "first-person");
  const [delivery, setDelivery] = useDraftField("delivery", "conversational");
  const [hookAnchor, setHookAnchor] = useDraftField("hookAnchor", "");
  const [songShape, setSongShape] = useDraftField("songShape", "hook, verse 1, hook, verse 2, hook");
  const [energyArc, setEnergyArc] = useDraftField("energyArc", "build from reflective to confident");
  const [lineCount, setLineCount] = useDraftField("lineCount", "4 lines");
  const [rhymePattern, setRhymePattern] = useDraftField("rhymePattern", "rhyming couplets");
  const [punchlineDirection, setPunchlineDirection] = useDraftField("punchlineDirection", "finish with the strongest image");
  const [hookLength, setHookLength] = useDraftField("hookLength", "4-line chorus");
  const [repeatStyle, setRepeatStyle] = useDraftField("repeatStyle", "repeat the anchor at the start and finish");
  const [verseLength, setVerseLength] = useDraftField("verseLength", "16 bars");
  const [promptWords, setPromptWords] = useDraftField("promptWords", "");
  const [rhymeDifficulty, setRhymeDifficulty] = useDraftField("rhymeDifficulty", "approachable");
  const [battleRounds, setBattleRounds] = useDraftField("battleRounds", "one round each");
  const [responderName, setResponderName] = useDraftField("responderName", "");
  const [responseStyle, setResponseStyle] = useDraftField("responseStyle", "witty comeback");
  const [sourceUse, setSourceUse] = useDraftField("sourceUse", "use the text as story material and write original bars");
  const [lyricsText, setLyricsText] = useDraftField("lyricsText", "");
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useDraftField<Result | null>("result", null);
  const [confirmedVersionId, setConfirmedVersionId] = useDraftField<string | null>("confirmedVersionId", null);
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const tool = useToolMeasurement();

  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) throw new Error("AUTH_STATUS_UNAVAILABLE");
      const payload = await response.json() as { user: User | null };
      setUser(payload.user);
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = sessionStorage.getItem(storageKey); } catch { /* Memory only. */ }
    if (stored) {
      try {
        const value = JSON.parse(stored) as { beat?: string; tone?: string; source?: Source; mode?: Mode; lyricsText?: string; result?: Result | null; confirmedVersionId?: string | null };
        if (song && value.beat && beatOptions.includes(value.beat)) setBeat(value.beat);
        if (song && value.tone && ["playful", "confident", "emotional", "competitive"].includes(value.tone)) setTone(value.tone);
        if (value.source === "ai" || value.source === "own") setSource(value.source);
        if (value.mode && modeCopy[value.mode]) setMode(value.mode);
        if (typeof value.lyricsText === "string") setLyricsText(value.lyricsText.slice(0, 3500));
        if (value.result && typeof value.result.lyrics === "string") {
          setResult(value.result);
          setState("ready");
        }
        if (typeof value.confirmedVersionId === "string") setConfirmedVersionId(value.confirmedVersionId);
      } catch {
        try { sessionStorage.removeItem(storageKey); } catch { /* Memory only. */ }
      }
    }
    setHydrated(true);
    void refreshUser();
    void fetch("/api/health", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("HEALTH_UNAVAILABLE")))
      .then((payload) => setHealth(payload as Health))
      .catch(() => setHealth(null));
  }, [refreshUser, storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (!lyricsText && !result) {
        sessionStorage.removeItem(storageKey);
        return;
      }
      sessionStorage.setItem(storageKey, JSON.stringify({ source, mode, lyricsText, result, confirmedVersionId, ...(song ? { tone, beat } : {}) }));
    } catch { /* In-memory edits still work when storage is unavailable. */ }
  }, [confirmedVersionId, hydrated, lyricsText, mode, result, source, storageKey, song, tone, beat]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setConfirmedVersionId(null);
    if (source === "own") {
      const lyrics = lyricsText.trim();
      if (lyrics.length < 20 || lyrics.length > 3500) {
        setMessage("Use between 20 and 3,500 characters so the complete lyrics fit the music model.");
        setState("error");
        return;
      }
      tool.start(mode, "device");
      setResult({ projectId: "", versionId: "", lyrics, safety: "allowed" });
      setLyricsText(lyrics);
      setState("ready");
      tool.finish();
      window.setTimeout(() => document.querySelector("#lyric-result")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
      return;
    }
    if (story.trim().length < 20) {
      setMessage("Add at least one real detail so the bars have something to work with.");
      setState("error");
      return;
    }
    setState("loading");
    tool.start(mode, "cloud");
    const format = song ? (songShape.startsWith("intro") ? "song-short" : songShape.startsWith("verse") ? "song-verse" : "song-hook")
      : variant === "lyrics-workshop" ? "lyrics-" + parseInt(verseLength)
      : variant === "rap-battle" ? (battleRounds === "one round each" ? "battle-1" : "battle-2")
      : variant === "diss-track" ? "diss-track"
      : starter && variant === "freestyle" ? "practice-" + parseInt(verseLength)
      : undefined;
    const brief = [
      composeLyricsBrief({
        story, person, details, limits, variant, perspective, delivery, hookAnchor, songShape, energyArc,
        lineCount, rhymePattern, punchlineDirection, hookLength, repeatStyle, verseLength, promptWords,
        rhymeDifficulty, battleRounds, responderName, responseStyle, sourceUse,
      }),
      briefNote?.trim() ?? "",
    ].filter(Boolean).join("\n");
    if (song && brief.length > 6000) {
      tool.finish("limit");
      setMessage("Shorten your notes or extra details by " + (brief.length - 6000) + " characters to fit the song brief.");
      setState("error");
      return;
    }
    try {
      const response = await fetch("/api/lyrics/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, brief, tone, clean, format, structure: compact ? "short" : "standard" }),
      });
      if (!response.ok) throw new Error(await errorCode(response));
      const payload = await response.json() as Result;
      if (typeof payload?.lyrics !== "string" || !payload.lyrics.trim()) throw new Error("REQUEST_FAILED");
      setResult(payload);
      setLyricsText(payload.lyrics);
      setState("ready");
      tool.finish();
      window.setTimeout(() => document.querySelector("#lyric-result")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    } catch (error) {
      const code = error instanceof Error ? error.message : undefined;
      const reason = code === "DAILY_DRAFT_LIMIT" ? "limit" : code === "CONTENT_BLOCKED" ? "content_blocked" : "provider_error";
      tool.finish(reason);
      setMessage(responseMessage(code));
      setState("error");
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(lyricsText);
    setCopied(true);
    tool.next("download");
    trackEvent("export", { mode, format: "clipboard" });
    trackEvent("copy_result_click", { mode, page: window.location.pathname });
    window.setTimeout(() => setCopied(false), 1800);
  };

  const approve = async () => {
    if (!user || !result) return;
    tool.next("play");
    const lyrics = lyricsText.trim();
    if (lyrics.length < 20 || lyrics.length > 3500) {
      setMessage("Use between 20 and 3,500 characters before approving audio.");
      setState("error");
      return;
    }
    setState("loading");
    setMessage("");
    try {
      let saved: Result;
      if (!result.projectId || !result.versionId) {
        const response = await fetch("/api/lyrics/manual", {
          method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode, lyrics }),
        });
        if (!response.ok) throw new Error(await errorCode(response));
        saved = await response.json() as Result;
      } else if (lyrics !== result.lyrics) {
        const response = await fetch(`/api/projects/${encodeURIComponent(result.projectId)}`, {
          method: "PATCH", headers: { "content-type": "application/json" },
          body: JSON.stringify({ parentVersionId: result.versionId, lyrics }),
        });
        if (!response.ok) throw new Error(await errorCode(response));
        saved = { ...result, ...(await response.json() as { versionId: string; lyrics: string }) };
      } else {
        saved = result;
      }
      const confirm = await fetch(`/api/projects/${encodeURIComponent(saved.projectId)}/confirm`, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ versionId: saved.versionId }),
      });
      if (!confirm.ok) throw new Error(await errorCode(confirm));
      setResult(saved);
      setLyricsText(saved.lyrics);
      setConfirmedVersionId(saved.versionId);
      setState("ready");
      setMessage("Lyrics saved and approved. Choose the usage you need before creating audio.");
      trackEvent("lyrics_confirm", { mode, source });
      await refreshUser();
    } catch (error) {
      setMessage(responseMessage(error instanceof Error ? error.message : undefined));
      setState("error");
    }
  };

  type SourceDraft = { lyrics: string; result: Result | null; confirmed: string | null };
  const [otherSource, rememberSource] = useDraftField<SourceDraft | null>("otherSource", null);
  // A handoff is approved before switching tasks. Wait for the destination's
  // stored draft to load so it cannot overwrite the new text on remount.
  useEffect(() => {
    if (!approvedReview || !hydrated || state === "loading") return;
    if (source === "ai") rememberSource({ lyrics: lyricsText, result, confirmed: confirmedVersionId });
    setSource("own");
    setMode(defaultMode);
    setLyricsText(approvedReview.lyrics);
    setResult(null);
    setConfirmedVersionId(null);
    setState("idle");
    setMessage("");
    approvedReview.onLoaded();
    requestAnimationFrame(() => {
      const field = document.getElementById("own-lyrics");
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
    });
  }, [approvedReview, hydrated, state, source, lyricsText, result, confirmedVersionId, defaultMode, rememberSource, setSource, setMode, setLyricsText, setResult, setConfirmedVersionId]);

  const switchSource = (next: Source) => {
    if (next === source || state === "loading") return;
    rememberSource({ lyrics: lyricsText, result, confirmed: confirmedVersionId });
    tool.changed("another");
    setSource(next);
    setResult(otherSource?.result ?? null);
    setLyricsText(otherSource?.lyrics ?? "");
    setConfirmedVersionId(otherSource?.confirmed ?? null);
    setState(otherSource?.result ? "ready" : "idle");
    setMessage("");
  };

  const loadExample = () => {
    if (!refill || !hydrated || state === "loading") return;
    const values = refill.values;
    if (source !== values.source) {
      switchSource(values.source);
    } else {
      tool.changed("another");
      setMessage("");
      setState(result ? "ready" : "idle");
    }
    setMode(values.mode);
    setStory(values.story);
    setPerson(values.person);
    setDetails(values.details);
    setLimits(values.limits);
    setTone(values.tone);
    setClean(values.clean);
    setPerspective(values.perspective);
    setDelivery(values.delivery);
    setHookAnchor(values.hookAnchor);

    // The story field mounts after a switch from the manual lyrics form.
    window.requestAnimationFrame(() => {
      const field = storyRef.current;
      if (!field) return;
      field.focus({ preventScroll: true });
      field.setSelectionRange(0, 0);
      field.scrollTop = 0;
      field.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };

  const editLyrics = (value: string) => {
    setLyricsText(value);
    if (confirmedVersionId && value !== result?.lyrics) setConfirmedVersionId(null);
  };

  const start = (value: Starter) => {
    if (!hydrated || state === "loading") return false;
    if ((lyricsText.trim() || story.trim() || person || details || limits || responderName || promptWords || (song && hookAnchor)) &&
        !window.confirm("Replace the current draft and brief in this tab?")) return false;
    const manual = "lyrics" in value;
    setSource(manual ? "own" : "ai");
    setMode(defaultMode);
    setMessage("");
    setResult(null);
    setConfirmedVersionId(null);
    setState("idle");
    setLyricsText(manual ? value.lyrics : "");
    setStory(manual ? "" : value.story);
    if (song) setHookAnchor(manual ? "" : value.hook ?? "");
    setPerson(manual ? "" : value.person ?? "");
    setDetails(manual ? "" : value.details ?? "");
    setLimits(manual ? "" : value.limits ?? "");
    setTone(manual ? "playful" : value.tone ?? "playful");
    setPromptWords(manual ? "" : value.cues ?? "");
    setResponderName(manual ? "" : value.responder ?? "");
    setVerseLength(manual ? "16 bars" : value.bars ?? "8 bars");
    setBattleRounds(manual ? "one round each" : value.rounds ?? "one round each");
    setClean(true);
    trackEvent("starter_loaded", { variant, source: manual ? "edit" : "brief" });
    requestAnimationFrame(() => {
      const field = document.getElementById(manual ? "own-lyrics" : "story");
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
    });
    return true;
  };

  const returnPath = starter && typeof window !== "undefined" ? window.location.pathname : "/";
  const loginHref = `/api/auth/login?returnTo=${encodeURIComponent(returnPath + (starter ? "?continue=audio#lyric-result" : "?continue=audio#studio"))}`;

  const studio = (
    <section className={`studio-section${compact ? " studio-compact" : ""}${direct ? " studio-direct" : ""}`} id="studio">
      {!direct ? <div className="section-heading"><BeatEyebrow from="Start with the truth" to="Shape the bars" centered /><h2>Start with one real moment.</h2><p>Tell us what happened—or paste your lyrics. You approve every word before audio.</p></div> : null}
      <div className="studio-shell">
        {exercise && <StarterContext.Provider value={start}>{exercise}</StarterContext.Provider>}
        {starter && <StarterContext.Provider value={start}>{starter}</StarterContext.Provider>}
        <form id="draft-form" className="story-form" onSubmit={submit} onChangeCapture={(event) => {
          const target = event.target;
          tool.changed(target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && target.type !== "checkbox") ? "another" : "adjust");
        }}>
          <div className="source-switch" role="group" aria-label="Choose how to start">
            <button type="button" className={source === "ai" ? "active" : ""} aria-pressed={source === "ai"} onClick={() => switchSource("ai")}><MagicWand size={18} />AI writes a draft</button>
            <button type="button" className={source === "own" ? "active" : ""} aria-pressed={source === "own"} onClick={() => switchSource("own")}><PencilSimpleLine size={18} />I have lyrics</button>
          </div>
          {song && source === "own" && <p className="song-hint">Review keeps your words. Choose AI drafting only if you want new lines.</p>}
          {!starter && <div className="mode-switch" role="group" aria-label="Choose a writing mode">{(Object.keys(modeCopy) as Mode[]).map((item) => <button key={item} type="button" className={mode === item ? "active" : ""} aria-pressed={mode === item} onClick={() => { if (item !== mode) tool.changed("adjust"); setMode(item); }}>{modeCopy[item].label}</button>)}</div>}

          {source === "ai" ? <>
            <label htmlFor="story">{song ? (variant === "text-to-rap-song" ? "Your notes or unfinished lines" : "Tell the story behind your song") : variant === "rap-battle" ? "What are the two sides arguing about?" : variant === "freestyle" ? "Theme — what happens in your story? (at least 20 characters)" : modeCopy[mode].question}</label>
            <textarea ref={storyRef} id="story" value={story} onChange={(event) => setStory(event.target.value)} placeholder={storyPlaceholder ?? modeCopy[mode].placeholder} maxLength={6000} required />
            {variant === "lyrics-workshop" && <fieldset className="direction-fields">
              <legend>Verse and hook</legend>
              <label htmlFor="lyrics-length">Verse length before the four-line hook</label>
              <select id="lyrics-length" value={verseLength} onChange={event => setVerseLength(event.target.value)}>
                <option value="8 bars">8 bars</option><option value="16 bars">16 bars</option>
              </select>
            </fieldset>}
            {variant === "freestyle" ? <fieldset className="direction-fields" style={{ minWidth: 0 }}>
              <legend>Set up your freestyle drill</legend>
              <p>Enter four prompt words in the order you want to use them. Choose 8 bars for two bars per cue, or give each connection more room with 16 or 24 bars.</p>
              <label htmlFor="prompt-words">Cue words (comma-separated)</label><input id="prompt-words" value={promptWords} onChange={(event) => setPromptWords(event.target.value)} placeholder="receipt, subway, sunrise, mic" maxLength={180} />
              <div className="field-grid">
                <div><label htmlFor="freestyle-length">Practice length</label><select id="freestyle-length" value={verseLength} onChange={(event) => setVerseLength(event.target.value)}><option value="8 bars">8 bars</option><option value="16 bars">16 bars</option><option value="24 bars">24 bars</option></select></div>
                <div><label htmlFor="rhyme-difficulty">Rhyme difficulty</label><select id="rhyme-difficulty" value={rhymeDifficulty} onChange={(event) => setRhymeDifficulty(event.target.value)}><option value="approachable">Approachable</option><option value="mixed internal rhymes">Intermediate</option><option value="dense multisyllabic rhymes">Advanced</option></select></div>
              </div>
            </fieldset> : null}
            <div className="field-grid">
              <div><label htmlFor="person">{variant === "rap-battle" ? "Who opens the battle?" : "Who is it for?"}</label><input id="person" value={person} onChange={(event) => setPerson(event.target.value)} placeholder="Name or nickname, with permission" /></div>
              <div><label htmlFor="details">Details or inside jokes</label><input id="details" value={details} onChange={(event) => setDetails(event.target.value)} placeholder="The little things your people know" /></div>
              <div><label htmlFor="limits">What is off-limits?</label><input id="limits" value={limits} onChange={(event) => setLimits(event.target.value)} placeholder="Sensitive topics to avoid" /></div>
              <div><label htmlFor="tone">Tone</label><select id="tone" value={tone} onChange={(event) => setTone(event.target.value)}><option value="playful">Playful</option><option value="confident">Confident</option><option value="emotional">Emotional</option><option value="competitive">Competitive</option></select></div>
            </div>
            {variant === "guided-ai" ? <fieldset className="direction-fields">
              <legend>Direct the AI draft</legend>
              <p>These choices change the voice and hook direction; they are not decorative filters.</p>
              <div className="field-grid">
                <div><label htmlFor="perspective">Point of view</label><select id="perspective" value={perspective} onChange={(event) => setPerspective(event.target.value)}><option value="first-person">First person — I / we</option><option value="direct-address">Direct address — you</option><option value="storyteller">Storyteller — third person</option></select></div>
                <div><label htmlFor="delivery">Delivery</label><select id="delivery" value={delivery} onChange={(event) => setDelivery(event.target.value)}><option value="conversational">Conversational</option><option value="punchy">Punchy</option><option value="melodic">Melodic</option><option value="steady">Steady</option></select></div>
              </div>
              <label htmlFor="ai-hook-anchor">Hook anchor or must-use phrase</label>
              <input id="ai-hook-anchor" value={hookAnchor} onChange={(event) => setHookAnchor(event.target.value)} placeholder="A short phrase the hook should revolve around" maxLength={160} />
            </fieldset> : null}
            {variant === "song-structure" ? <fieldset className="direction-fields">
              <legend>Shape the whole song</legend>
              <p>Choose how the sections repeat so the result reads like one song, not unrelated bars.</p>
              <div className="field-grid">
                <div><label htmlFor="song-shape">Song layout</label><select id="song-shape" value={songShape} onChange={(event) => setSongShape(event.target.value)}><option value="hook, verse 1, hook, verse 2, hook">Hook + two verses</option><option value="verse 1, hook, verse 2, hook">Verse-first + two hooks</option><option value="intro, hook, verse, hook, outro">Short song with intro and outro</option></select></div>
                <div><label htmlFor="energy-arc">Energy arc</label><select id="energy-arc" value={energyArc} onChange={(event) => setEnergyArc(event.target.value)}><option value="build from reflective to confident">Build</option><option value="stay high-energy throughout">High throughout</option><option value="start bold, finish reflective">Turn reflective</option></select></div>
              </div>
              <label htmlFor="song-hook-anchor">Hook idea or repeatable phrase</label>
              <input id="song-hook-anchor" value={hookAnchor} onChange={(event) => setHookAnchor(event.target.value)} placeholder="The line or idea listeners should remember" maxLength={160} />
            </fieldset> : null}
            {variant === "rap-lines" ? <fieldset className="direction-fields">
              <legend>Shape these rap lines</legend>
              <p>Choose an exact size and rhyme pattern so the result is a usable set of bars, not a full song.</p>
              <div className="field-grid">
                <div><label htmlFor="line-count">Number of lines</label><select id="line-count" value={lineCount} onChange={(event) => setLineCount(event.target.value)}><option value="2 lines">2 lines</option><option value="4 lines">4 lines</option><option value="8 lines">8 lines</option></select></div>
                <div><label htmlFor="line-rhyme">Rhyme pattern</label><select id="line-rhyme" value={rhymePattern} onChange={(event) => setRhymePattern(event.target.value)}><option value="rhyming couplets">Couplets — AABB</option><option value="alternating rhyme">Alternating — ABAB</option><option value="flexible internal rhymes">Flexible internal rhymes</option></select></div>
              </div>
              <label htmlFor="line-payoff">Last-line payoff</label><select id="line-payoff" value={punchlineDirection} onChange={(event) => setPunchlineDirection(event.target.value)}><option value="finish with the strongest image">Strongest image</option><option value="finish with a clean punchline">Clean punchline</option><option value="finish with an open-ended setup">Open-ended setup</option></select>
            </fieldset> : null}
            {variant === "rap-hook" ? <fieldset className="direction-fields">
              <legend>Build a repeatable rap hook</legend>
              <p>Set the chorus length and repetition before the draft so the hook stays memorable and easy to edit.</p>
              <div className="field-grid">
                <div><label htmlFor="hook-length">Hook length</label><select id="hook-length" value={hookLength} onChange={(event) => setHookLength(event.target.value)}><option value="2-line refrain">2-line refrain</option><option value="4-line chorus">4-line chorus</option><option value="8-line hook">8-line hook</option></select></div>
                <div><label htmlFor="repeat-style">Repetition</label><select id="repeat-style" value={repeatStyle} onChange={(event) => setRepeatStyle(event.target.value)}><option value="repeat the anchor at the start and finish">Anchor first and last</option><option value="repeat the anchor every other line">Anchor every other line</option><option value="use one final repeated tag">Final repeated tag</option></select></div>
              </div>
              <label htmlFor="hook-phrase">Must-use phrase</label><input id="hook-phrase" value={hookAnchor} onChange={(event) => setHookAnchor(event.target.value)} placeholder="The short phrase listeners should remember" maxLength={160} />
            </fieldset> : null}
            {variant === "rap-verse" ? <fieldset className="direction-fields">
              <legend>Direct one complete rap verse</legend>
              <p>Choose the bar count, rhyme scheme, and flow for a verse that develops one idea from setup to finish.</p>
              <div className="field-grid">
                <div><label htmlFor="verse-length">Verse length</label><select id="verse-length" value={verseLength} onChange={(event) => setVerseLength(event.target.value)}><option value="8 bars">8 bars</option><option value="16 bars">16 bars</option><option value="24 bars">24 bars</option></select></div>
                <div><label htmlFor="verse-rhyme">Rhyme scheme</label><select id="verse-rhyme" value={rhymePattern} onChange={(event) => setRhymePattern(event.target.value)}><option value="rhyming couplets">Couplets — AABB</option><option value="alternating rhyme">Alternating — ABAB</option><option value="multisyllabic internal rhymes">Internal and multisyllabic</option></select></div>
                <div><label htmlFor="verse-flow">Flow direction</label><select id="verse-flow" value={delivery} onChange={(event) => setDelivery(event.target.value)}><option value="conversational">Conversational</option><option value="punchy">Punchy</option><option value="melodic">Melodic</option><option value="steady">Steady</option></select></div>
              </div>
            </fieldset> : null}
            {variant === "text-to-rap-song" ? <fieldset className="direction-fields">
              <legend>Turn your text into a rap song</legend>
              <p>Paste notes, a story, or lines you wrote. The draft is an original rap song you edit before any audio.</p>
              <label htmlFor="source-use">How the AI may use your text</label>
              <select id="source-use" value={sourceUse} onChange={(event) => setSourceUse(event.target.value)}>
                <option value="use the text as story material and write original bars">Story only — write original bars</option>
                <option value="keep short phrases the user wrote when they fit the hook">Keep my own phrases when they fit</option>
                <option value="follow the user's section notes and write new lines around them">Follow my section notes</option>
              </select>
              <div className="field-grid">
                <div><label htmlFor="text-song-shape">Song layout</label><select id="text-song-shape" value={songShape} onChange={(event) => setSongShape(event.target.value)}><option value="hook, verse 1, hook, verse 2, hook">Hook + two verses</option><option value="verse 1, hook, verse 2, hook">Verse-first + two hooks</option><option value="intro, hook, verse, hook, outro">Short song with intro and outro</option></select></div>
                <div><label htmlFor="text-energy-arc">Energy arc</label><select id="text-energy-arc" value={energyArc} onChange={(event) => setEnergyArc(event.target.value)}><option value="build from reflective to confident">Build</option><option value="stay high-energy throughout">High throughout</option><option value="start bold, finish reflective">Turn reflective</option></select></div>
              </div>
            </fieldset> : null}
            {variant === "rap-battle" ? <fieldset className="direction-fields">
              <legend>Set up a two-sided rap battle</legend>
              <p>Create labeled turns for both sides. Keep the exchange fictional or consensual and focus on harmless habits—not identity or private life.</p>
              <div className="field-grid">
                <div><label htmlFor="responder-name">Who answers back?</label><input id="responder-name" value={responderName} onChange={(event) => setResponderName(event.target.value)} placeholder="A nickname or fictional rival" maxLength={100} /></div>
                <div><label htmlFor="battle-rounds">Rounds</label><select id="battle-rounds" value={battleRounds} onChange={(event) => setBattleRounds(event.target.value)}><option value="one round each">1 round each</option><option value="two short rounds each">2 short rounds each</option></select></div>
                <div><label htmlFor="response-style">Comeback style</label><select id="response-style" value={responseStyle} onChange={(event) => setResponseStyle(event.target.value)}><option value="witty comeback">Witty comeback</option><option value="competitive rebuttal">Competitive rebuttal</option><option value="playful reversal">Playful reversal</option></select></div>
              </div>
            </fieldset> : null}
            <label className="clean-toggle"><input type="checkbox" checked={clean} onChange={(event) => setClean(event.target.checked)} /><span><strong>Keep the language clean</strong><small>Turn this off only to allow profanity. Sexual or NSFW content is never allowed.</small></span></label>
          </> : <>
            <label htmlFor="own-lyrics">Paste or write your complete lyrics</label>
            <textarea id="own-lyrics" className="manual-lyrics" value={lyricsText} onChange={(event) => editLyrics(event.target.value)} placeholder={'[Verse 1]\nWrite your bars here…\n\n[Hook]\nAdd the line people remember…'} maxLength={3500} required />
            <div className="manual-meta"><span>Section tags help the arrangement: [Verse], [Hook], [Bridge], [Outro]</span><b>{lyricsText.length.toLocaleString()} / 3,500</b></div>
            {canReview && !result && <DraftReview text={lyricsText} target="own-lyrics" credits={user?.credits} />}
          {canReview && !result && state !== "loading" && <EndingEdit text={lyricsText} edit={editLyrics} />}
          {canReview && !result && state !== "loading" && <SongOrder text={lyricsText} edit={editLyrics} />}
          {canReview && !result && state !== "loading" && <LineReview text={lyricsText} edit={editLyrics} />}
            <label htmlFor="manual-tone">Sound direction</label><select id="manual-tone" value={tone} onChange={(event) => setTone(event.target.value)}><option value="playful">Playful</option><option value="confident">Confident</option><option value="emotional">Emotional</option><option value="competitive">Competitive</option></select>
          </>}

          <aside className="creation-safety-note"><ShieldCheck size={19} weight="fill" /><span><strong>Keep it original and safe.</strong> No NSFW or sexually explicit content, threats, harassment, private data, self-harm promotion, extremist propaganda, voice cloning, artist impersonation, or copyrighted lyric continuation.</span></aside>

          {song && <>
            <label htmlFor="song-beat">Beat style for the MP3</label>
            <select id="song-beat" value={beat} onChange={e => setBeat(e.target.value)}>
              {beatOptions.map(option => <option key={option}>{option}</option>)}
            </select>
            <p className="song-hint">Review lyrics free. A full track with vocals and a beat costs 100 credits. <a href="/pricing#studio-budget" target="_blank" rel="noopener" onClick={() => trackEvent("song_pricing_click", { variant, source })}>$4.99 for 600 credits ↗</a> · One-time purchase.</p>
          </>}
          <div className="form-footer"><p><LockKey size={17} weight="fill" aria-hidden="true" />Your draft is private by default.</p><button className="button button-primary" type="submit" disabled={state === "loading"}>{state === "loading" ? <><SpinnerGap className="spin" size={20} />Working…</> : source === "ai" && variant === "rap-battle" ? "Write Both Sides — Free" : source === "ai" ? `Write My ${modeCopy[mode].label} — Free` : "Review My Lyrics"}</button></div>
          <p className={`form-status ${state === "error" ? "error" : ""}`} role="status" aria-live="polite">{message}</p>
        </form>

        {result ? <article className="lyric-result" id="lyric-result">
          <div className="result-top"><div><span className="result-kicker">{source === "ai" ? "AI-assisted draft" : "Your lyrics"}</span><h3>Keep the lines that sound like you.</h3></div><button type="button" className="icon-button" onClick={copy}>{copied ? <Check size={21} weight="bold" /> : <ClipboardText size={21} />}<span>{copied ? "Copied" : "Copy"}</span></button></div>
          <textarea id="editable-result" aria-label="Editable lyrics" value={lyricsText} onFocus={() => tool.next("play")} onChange={(event) => editLyrics(event.target.value)} maxLength={3500} />
          {canReview && <DraftReview text={lyricsText} target="editable-result" credits={user?.credits} />}
          {canReview && state !== "loading" && <EndingEdit text={lyricsText} edit={editLyrics} />}
          {canReview && state !== "loading" && <SongOrder text={lyricsText} edit={editLyrics} />}
          {canReview && state !== "loading" && <LineReview original={result.lyrics} key={result.versionId} text={lyricsText} edit={editLyrics} />}
          <div className="lyric-count"><span>Edits are saved as a new version when you approve.</span><b>{lyricsText.length.toLocaleString()} / 3,500</b></div>

          {!confirmedVersionId ? <div className="result-next"><div><strong>Approve the words before the music.</strong><p>Your guest draft stays in this tab through sign-in. The server claims it only from the signed guest cookie.</p></div>
            {!authChecked ? <span className="locked-audio"><SpinnerGap className="spin" size={18} />Checking account…</span>
              : user ? <button className="button button-light" type="button" onClick={approve} disabled={state === "loading"}>{state === "loading" ? "Saving…" : "Save & approve lyrics"}</button>
                : health?.authConfigured ? <a className="button button-light" href={loginHref}><SignIn size={18} />Sign in to continue</a>
                  : <span className="locked-audio"><LockKey size={18} weight="fill" />Sign-in configuration pending</span>}
          </div> : null}

          {confirmedVersionId && user && result.projectId ? <AudioFlow
            projectId={result.projectId}
            versionId={confirmedVersionId}
            style={`${song ? beat + ", " : ""}${tone} original rap; clear vocal; use the confirmed lyrics exactly`}
            showSongOffer={song}
            balance={user.credits}
            audioMode={health?.provider.audio ?? "disabled"}
            onBalanceRefresh={refreshUser}
          /> : null}
        </article> : null}
      </div>
    </section>
  );

  if (!refill) return studio;

  return (
    <>
      {studio}
      {children}
      <div className="studio-refill">
        <p>{refill.hint}</p>
        <button type="button" className="button button-primary" onClick={loadExample} disabled={!hydrated || state === "loading"}>
          {refill.label}
        </button>
      </div>
    </>
  );
}
