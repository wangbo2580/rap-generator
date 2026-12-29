"use client";

import { Copy, Shuffle } from "@phosphor-icons/react";
import { FormEvent, useEffect, useState } from "react";
import { trackEvent, useToolMeasurement } from "@/lib/analytics";
import { introFor } from "@/lib/line-edits";
import { nameSet } from "@/lib/rap-starters";
import { useStarter } from "./StudioStarter";
import styles from "./names.module.css";

export function RapNameGenerator() {
  const [traits, setTraits] = useState("");
  const [theme, setTheme] = useState("");
  const [seed, setSeed] = useState(0);
  const [names, setNames] = useState<ReturnType<typeof nameSet>>([]);
  const [notice, setNotice] = useState("");
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(1);
  const [pattern, setPattern] = useState("Last bus home, {name} at the window.");
  const ready = names.length > 0;
  const tool = useToolMeasurement();
  const start = useStarter();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (traits.trim().length < 3) return;
    tool.start("rap_name", "device");
    setFirst(0);setSecond(1);
    setNames(nameSet(traits, theme, seed + 1));
    setSeed(value => value + 1);
    setNotice("");
  };
  useEffect(() => {
    if (ready && seed > 0) tool.finish();
  }, [ready, seed, tool]);

  const copyName = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setNotice("Copied " + name);
      tool.next("download");
      trackEvent("export", { mode: "rap_name", format: "clipboard" });
      trackEvent("copy_result_click", { mode: "rap_name" });
    } catch {
      setNotice("Select the name and copy it manually.");
    }
  };

  return <section className={styles.tool} id="name-tool" data-clarity-mask="true">
    <form onSubmit={submit} onChangeCapture={() => tool.changed("another")}>
      <p className="plain-eyebrow">Build your persona</p>
      <h2>Find a name that sounds like your story.</h2>
      <label htmlFor="traits">Your sound or personality</label>
      <input id="traits" value={traits} onChange={event => setTraits(event.target.value)}
        placeholder="Warm, funny, quick with wordplay" required minLength={3} maxLength={70} />
      <label htmlFor="theme">A favorite theme</label>
      <input id="theme" value={theme} onChange={event => setTheme(event.target.value)}
        placeholder="Late nights, city lights, old friends" maxLength={70} />
      <button className="button button-primary" type="submit" disabled={traits.trim().length < 3}>
        <Shuffle size={20} />Generate my rap names
      </button>
      <p>Use at least three characters for your sound. Leave out legal names and private details.</p>
    </form>
    {ready ? <div className={styles.results} aria-live="polite">
      <div role="status">{notice || "Pick an intro to edit below."}</div>
      <div className={styles.compare}>
        <h3>Try two names in the same line</h3>
        <label>Shared intro
          <input value={pattern} maxLength={200} onChange={e=>setPattern(e.target.value)} />
        </label>
        <p>Place {"{name}"} once. Write at least 20 characters including the name. Say both versions aloud.</p>
        <div className={styles.options}>
          {[first,second].map((index,i)=>{
            const line=introFor(names[index].name,pattern);
            return <div key={i}>
              <label>Name {i ? "B" : "A"}
                <select value={index} onChange={e=>{
                  (i ? setSecond : setFirst)(Number(e.target.value));
                  trackEvent("name_compared",{mode:"rap_name"});
                }}>
                  {names.map((item,n)=><option key={n} value={n} disabled={n===(i?first:second)}>{item.name}</option>)}
                </select>
              </label>
              <p aria-live="polite">{line || "Check the name marker and line length."}</p>
              <div><button type="button" disabled={!line} onClick={()=>{
                if(line && start({lyrics:line})){
                  tool.next("play");trackEvent("name_intro_loaded",{mode:"rap_name",variant:"shared"});
                }
              }}>Edit version {i ? "B" : "A"}</button></div>
            </div>
          })}
        </div>
      </div>
      {names.map(item => <article key={item.name}>
        <strong>{item.name}</strong>
        <small>{item.persona}</small>
        <p>{item.intro}</p>
        <div>
          <button type="button" onClick={() => {
            if (start({ lyrics: item.intro })) {
              tool.next("play");
              trackEvent("name_intro_loaded", { mode: "rap_name" });
            }
          }}>Edit intro</button>
          <button type="button" aria-label={`Copy ${item.name}`} onClick={() => void copyName(item.name)}>
            <Copy size={17} /> Copy name
          </button>
        </div>
      </article>)}
    </div> : <div className="name-empty"><span>01</span><strong>Your name set will appear here.</strong>
      <p>Compare six personas and read each two-line intro aloud before you choose.</p></div>}
  </section>;
}
