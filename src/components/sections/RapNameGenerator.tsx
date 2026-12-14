"use client";

import { ArrowRight, Copy, Shuffle } from "@phosphor-icons/react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { trackEvent, useToolMeasurement } from "@/lib/analytics";

const prefixes = ["Midnight", "Northside", "Golden", "True", "Pocket", "Rooftop", "Static", "Velvet"];
const nouns = ["Cadence", "Chapter", "Signal", "Echo", "Story", "Tempo", "Cipher", "Verse"];

function hash(input: string): number { let value = 0; for (const char of input) value = (value * 31 + char.charCodeAt(0)) >>> 0; return value; }

export function RapNameGenerator() {
  const [traits, setTraits] = useState("");
  const [theme, setTheme] = useState("");
  const [seed, setSeed] = useState(0);
  const [ready, setReady] = useState(false);
  const tool = useToolMeasurement();
  const names = useMemo(() => { const base = hash(`${traits}|${theme}|${seed}`); return Array.from({ length: 6 }, (_, i) => ({ name: `${prefixes[(base + i * 3) % prefixes.length]} ${nouns[(base + i * 5) % nouns.length]}`, persona: `${traits || "Confident"} energy with ${theme || "story-first"} bars.` })); }, [traits, theme, seed]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (traits.trim().length < 3) return;
    tool.start("rap_name", "device");
    setReady(true);
    setSeed((value) => value + 1);
  };
  useEffect(() => {
    // A new submitted seed has committed its six results. Typing and mounting
    // do not start a run; repeated effects cannot finish one a second time.
    if (ready && seed > 0) tool.finish();
  }, [ready, seed, tool]);
  const copyName = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      tool.next("download");
      trackEvent("export", { mode: "rap_name", format: "clipboard" });
      trackEvent("copy_result_click", { mode: "rap_name" });
    } catch {
      // A denied clipboard permission is not a successful export.
    }
  };
  return <section className="name-tool" id="name-tool"><form onSubmit={submit} onChangeCapture={() => tool.changed("another")}><p className="plain-eyebrow">Build your persona</p><h2>Find a name that sounds like your story.</h2><label htmlFor="traits">Your sound or personality</label><input id="traits" value={traits} onChange={(event) => setTraits(event.target.value)} placeholder="Warm, funny, quick with wordplay" required /><label htmlFor="theme">A favorite theme</label><input id="theme" value={theme} onChange={(event) => setTheme(event.target.value)} placeholder="Late nights, city lights, old friends" /><button className="button button-primary" type="submit"><Shuffle size={20} />Generate my rap names</button><p>Avoid entering a legal name or private detail you do not want in the result.</p></form>{ready ? <div className="name-results" aria-live="polite">{names.map((item) => <article key={item.name}><div><strong>{item.name}</strong><p>{item.persona}</p></div><button type="button" aria-label={`Copy ${item.name}`} onClick={() => void copyName(item.name)}><Copy size={20} /></button></article>)}<Link href={`/?rapName=${encodeURIComponent(names[0].name)}#studio`} onClick={() => tool.next("play")}>Use a name in my rap <ArrowRight size={17} /></Link></div> : <div className="name-empty"><span>01</span><strong>Your name set will appear here.</strong><p>Six names, each with a one-line persona and a path into a lyric project.</p></div>}</section>;
}
