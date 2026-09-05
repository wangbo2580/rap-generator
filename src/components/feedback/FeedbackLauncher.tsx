"use client";

import { CheckCircle, ChatCircleDots, PaperPlaneTilt, X } from "@phosphor-icons/react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Category = "bug" | "result_quality" | "improvement" | "feature_request" | "service_request" | "praise_other";

const categories: Array<{ value: Category; label: string }> = [
  { value: "bug", label: "Something is broken" },
  { value: "result_quality", label: "Lyrics or audio missed the mark" },
  { value: "improvement", label: "An improvement idea" },
  { value: "feature_request", label: "A feature I need" },
  { value: "service_request", label: "A service I would use" },
  { value: "praise_other", label: "Something good or something else" },
];

const discoveryCategories: Category[] = ["improvement", "feature_request", "service_request"];

export function FeedbackLauncher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Category>("result_quality");
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");
  const [usageFrequency, setUsageFrequency] = useState("");
  const [valueSignal, setValueSignal] = useState("");
  const [followUpConsent, setFollowUpConsent] = useState(false);
  const [replyEmail, setReplyEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const hidden = pathname.startsWith("/admin/feedback");

  useEffect(() => {
    if (!open || hidden) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("select, button, textarea, input")?.focus();
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", escape);
    };
  }, [hidden, open]);

  if (hidden) return null;

  const close = () => {
    setOpen(false);
    setError("");
    if (submitted) {
      setSubmitted(false);
      setCategory("result_quality");
      setMessage("");
      setReason("");
      setUsageFrequency("");
      setValueSignal("");
      setFollowUpConsent(false);
      setReplyEmail("");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          category,
          message,
          reason: reason || null,
          usageFrequency: discoveryCategories.includes(category) ? usageFrequency || null : null,
          valueSignal: discoveryCategories.includes(category) ? valueSignal || null : null,
          followUpConsent,
          replyEmail: followUpConsent ? replyEmail || null : null,
          source: "site",
          pagePath: pathname,
          locale: navigator.language,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
        }),
      });
      const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      if (!response.ok) throw new Error(payload?.error?.message || "Feedback could not be saved.");
      setSubmitted(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Feedback could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button className="feedback-launcher" type="button" onClick={() => setOpen(true)} aria-label="Share feedback">
        <ChatCircleDots size={19} weight="fill" /> Feedback
      </button>
      {open ? <div className="feedback-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
        <section className="feedback-panel" role="dialog" aria-modal="true" aria-labelledby="feedback-title" ref={panelRef}>
          <button className="feedback-close" type="button" onClick={close} aria-label="Close feedback"><X size={20} /></button>
          {submitted ? <div className="feedback-success">
            <CheckCircle size={42} weight="fill" />
            <p className="plain-eyebrow">Feedback received</p>
            <h2 id="feedback-title">Thanks for helping shape the next verse.</h2>
            <p>We read every note. Sending an idea does not promise that it will be built, but it helps us decide what deserves the next round.</p>
            <button className="button button-primary" type="button" onClick={close}>Back to the music</button>
          </div> : <form onSubmit={submit}>
            <p className="plain-eyebrow">Help shape Rap Generator</p>
            <h2 id="feedback-title">What should sound better?</h2>
            <p className="feedback-intro">Report friction, ask for a feature, or tell us what would make the result worth coming back for.</p>

            <label htmlFor="feedback-category">What kind of feedback is this?</label>
            <select id="feedback-category" value={category} onChange={(event) => { setCategory(event.target.value as Category); setReason(""); }}>
              {categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>

            {category === "result_quality" ? <><label htmlFor="feedback-reason">What felt off?</label><select id="feedback-reason" value={reason} onChange={(event) => setReason(event.target.value)}><option value="">Choose if useful</option><option value="confusing">The flow was confusing</option><option value="slow">It felt too slow</option><option value="low_quality">The result felt low-quality</option><option value="missed_brief">It missed my brief</option><option value="other">Something else</option></select></> : null}

            <label htmlFor="feedback-message">Tell us what happened or what you need</label>
            <textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} maxLength={4000} required placeholder="For example: the hook was useful, but I needed a way to make the second verse more playful…" />
            <div className="feedback-character-count">{message.length.toLocaleString()} / 4,000</div>

            {discoveryCategories.includes(category) ? <div className="feedback-discovery-fields">
              <div><label htmlFor="feedback-frequency">How often would you use it?</label><select id="feedback-frequency" value={usageFrequency} onChange={(event) => setUsageFrequency(event.target.value)}><option value="">Optional</option><option value="once">Once for a specific track</option><option value="monthly">A few times a month</option><option value="weekly">Every week</option><option value="daily">Most days</option></select></div>
              <div><label htmlFor="feedback-value">How valuable would it be?</label><select id="feedback-value" value={valueSignal} onChange={(event) => setValueSignal(event.target.value)}><option value="">Optional</option><option value="nice_to_have">Nice to have</option><option value="regular_need">A regular need</option><option value="would_pay">I would pay for it</option></select></div>
            </div> : null}

            <label className="feedback-consent"><input type="checkbox" checked={followUpConsent} onChange={(event) => { setFollowUpConsent(event.target.checked); if (!event.target.checked) setReplyEmail(""); }} /><span><strong>You may contact me about this feedback</strong><small>Optional. We do not store a reply email unless you choose this.</small></span></label>
            {followUpConsent ? <><label htmlFor="feedback-email">Reply email</label><input id="feedback-email" type="email" value={replyEmail} onChange={(event) => setReplyEmail(event.target.value)} maxLength={254} placeholder="you@example.com" /></> : null}
            <p className="feedback-privacy">If you are signed in, the note is linked to your account. Do not paste lyrics, private details, or audio here.</p>
            <p className={`form-status ${error ? "error" : ""}`} role="status" aria-live="polite">{error}</p>
            <button className="button button-primary feedback-submit" type="submit" disabled={busy || message.trim().length < 10}>{busy ? "Sending…" : <><PaperPlaneTilt size={18} weight="fill" /> Send feedback</>}</button>
          </form>}
        </section>
      </div> : null}
    </>
  );
}
