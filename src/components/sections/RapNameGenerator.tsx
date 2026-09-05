"use client";

import { ArrowRight, Copy, Shuffle } from "@phosphor-icons/react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const prefixes = ["Midnight", "Northside", "Golden", "True", "Pocket", "Rooftop", "Static", "Velvet"];
const nouns = ["Cadence", "Chapter", "Signal", "Echo", "Story", "Tempo", "Cipher", "Verse"];

function hash(input: string): number { let value = 0; for (const char of input) value = (value * 31 + char.charCodeAt(0)) >>> 0; return value; }

export function RapNameGenerator() {
  const [traits, setTraits] = useState("");
  const [theme, setTheme] = useState("");
  const [seed, setSeed] = useState(0);
  const [ready, setReady] = useState(false);
  const names = useMemo(() => { const base = hash(`${traits}|${theme}|${seed}`); return Array.from({ length: 6 }, (_, i) => ({ name: `${prefixes[(base + i * 3) % prefixes.length]} ${nouns[(base + i * 5) % nouns.length]}`, persona: `${traits || "Confident"} energy with ${theme || "story-first"} bars.` })); }, [traits, theme, seed]);
  const submit = (event: FormEvent) => { event.preventDefault(); if (traits.trim().length < 3) return; setReady(true); setSeed((value) => value + 1); trackEvent("tool_submit", { mode: "rap_name", page: "/rap-name-generator" }); };
  return <section className="name-tool" id="name-tool"><form onSubmit={submit}><p className="plain-eyebrow">Build your persona</p><h2>Find a name that sounds like your story.</h2><label htmlFor="traits">Your sound or personality</label><input id="traits" value={traits} onChange={(event) => setTraits(event.target.value)} placeholder="Warm, funny, quick with wordplay" required /><label htmlFor="theme">A favorite theme</label><input id="theme" value={theme} onChange={(event) => setTheme(event.target.value)} placeholder="Late nights, city lights, old friends" /><button className="button button-primary" type="submit"><Shuffle size={20} />Generate my rap names</button><p>Avoid entering a legal name or private detail you do not want in the result.</p></form>{ready ? <div className="name-results" aria-live="polite">{names.map((item) => <article key={item.name}><div><strong>{item.name}</strong><p>{item.persona}</p></div><button type="button" aria-label={`Copy ${item.name}`} onClick={() => { void navigator.clipboard.writeText(item.name); trackEvent("copy_result_click", { mode: "rap_name" }); }}><Copy size={20} /></button></article>)}<Link href={`/?rapName=${encodeURIComponent(names[0].name)}#studio`}>Use a name in my rap <ArrowRight size={17} /></Link></div> : <div className="name-empty"><span>01</span><strong>Your name set will appear here.</strong><p>Six names, each with a one-line persona and a path into a lyric project.</p></div>}</section>;
}
