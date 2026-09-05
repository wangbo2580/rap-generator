"use client";

import { CheckCircle, MagnifyingGlass, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";

type Status = "new" | "reviewed" | "planned" | "shipped" | "declined" | "resolved" | "closed";
type Item = {
  id: string; category: string; message: string; reason: string | null; usage_frequency: string | null; value_signal: string | null;
  follow_up_consent: 0 | 1; reply_email: string | null; follow_up_state: string; source: string; page_path: string; plan: string;
  locale: string | null; viewport: string | null; task_id: string | null; result_id: string | null; status: Status; created_at: string; updated_at: string;
};

const statuses: Status[] = ["new", "reviewed", "planned", "shipped", "declined", "resolved", "closed"];
const categoryLabels: Record<string, string> = {
  bug: "Bug", result_quality: "Result quality", improvement: "Improvement", feature_request: "Feature", service_request: "Service", praise_other: "Praise / other",
};

export function FeedbackInbox({ previewItems = null }: { previewItems?: Item[] | null }) {
  const [items, setItems] = useState<Item[]>(previewItems ?? []);
  const [loading, setLoading] = useState(previewItems === null);
  const [accessError, setAccessError] = useState<{ status: number; message: string } | null>(null);
  const [saveError, setSaveError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dataMode, setDataMode] = useState<"sample" | "local" | "live">(previewItems ? "sample" : "live");

  useEffect(() => {
    if (previewItems) return;
    let cancelled = false;
    void fetch("/api/admin/feedback", { cache: "no-store" }).then(async (response) => {
      const payload = await response.json().catch(() => null) as { items?: Item[]; dataMode?: "local" | "live"; error?: { message?: string } } | null;
      if (!response.ok) throw Object.assign(new Error(payload?.error?.message || "The inbox could not be loaded."), { status: response.status });
      if (!cancelled) {
        setItems(payload?.items ?? []);
        setDataMode(payload?.dataMode === "local" ? "local" : "live");
      }
    }).catch((error: Error & { status?: number }) => {
      if (!cancelled) setAccessError({ status: error.status ?? 500, message: error.message });
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [previewItems]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (!needle) return true;
      return [item.message, item.category, item.page_path, item.reply_email ?? ""].some((value) => value.toLowerCase().includes(needle));
    });
  }, [categoryFilter, items, search, statusFilter]);

  const counts = useMemo(() => ({
    total: items.length,
    new: items.filter((item) => item.status === "new").length,
    ideas: items.filter((item) => ["improvement", "feature_request"].includes(item.category)).length,
    services: items.filter((item) => item.category === "service_request").length,
    followUp: items.filter((item) => item.follow_up_consent === 1).length,
  }), [items]);

  const updateStatus = async (id: string, status: Status) => {
    const previous = items.find((item) => item.id === id)?.status;
    setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    setSaveError("");
    if (previewItems) return;
    try {
      const response = await fetch("/api/admin/feedback", {
        method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, status }),
      });
      const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      if (!response.ok) throw new Error(payload?.error?.message || "Status could not be saved.");
    } catch (error) {
      if (previous) setItems((current) => current.map((item) => item.id === id ? { ...item, status: previous } : item));
      setSaveError(error instanceof Error ? error.message : "Status could not be saved.");
    }
  };

  if (loading) return <main className="feedback-inbox-page"><div className="inbox-state">Loading the feedback inbox…</div></main>;
  if (accessError) return <main className="feedback-inbox-page"><div className="inbox-state inbox-error"><WarningCircle size={34} /><h1>Inbox unavailable</h1><p>{accessError.message}</p>{accessError.status === 401 ? <a className="button button-primary" href="/api/auth/login?returnTo=%2Fadmin%2Ffeedback">Sign in to the owner account</a> : null}<small>HTTP {accessError.status}</small></div></main>;

  return <main className="feedback-inbox-page">
    <header className="inbox-header"><div><p className="plain-eyebrow">Internal product discovery</p><h1>Feedback Inbox</h1><p>Newest 200 notes. Triage patterns without opening D1.</p></div><span className={`inbox-data-mode ${dataMode}`}>{dataMode === "sample" ? "Development sample data" : dataMode === "local" ? "Local D1 data" : "Live D1 data"}</span></header>
    <section className="inbox-counts" aria-label="Feedback counts">{Object.entries(counts).map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label === "followUp" ? "follow-up" : label}</span></div>)}</section>
    <section className="inbox-tools" aria-label="Filter feedback">
      <label className="inbox-search"><MagnifyingGlass size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search message, page, category or consented email" aria-label="Search feedback" /></label>
      <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select>
      <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
    </section>
    {saveError ? <p className="inbox-save-error" role="status"><WarningCircle size={17} />{saveError}</p> : null}
    <section className="feedback-list" aria-live="polite">
      {visible.length === 0 ? <div className="inbox-empty"><CheckCircle size={34} /><h2>No feedback matches this view.</h2><p>Clear the search or change a filter.</p></div> : visible.map((item) => <article className="feedback-card" key={item.id}>
        <div className="feedback-card-top"><div><span className={`feedback-category category-${item.category}`}>{categoryLabels[item.category] ?? item.category}</span><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time></div><select value={item.status} onChange={(event) => void updateStatus(item.id, event.target.value as Status)} aria-label={`Status for ${item.id}`}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></div>
        <p className="feedback-message">{item.message}</p>
        {item.reason || item.usage_frequency || item.value_signal ? <div className="feedback-signals">{item.reason ? <span>Reason: {item.reason.replaceAll("_", " ")}</span> : null}{item.usage_frequency ? <span>Frequency: {item.usage_frequency}</span> : null}{item.value_signal ? <span>Value: {item.value_signal.replaceAll("_", " ")}</span> : null}</div> : null}
        <div className="feedback-context"><span>{item.page_path}</span><span>{item.plan}</span>{item.locale ? <span>{item.locale}</span> : null}{item.viewport ? <span>{item.viewport}</span> : null}<span>{item.source}</span></div>
        {item.follow_up_consent === 1 ? <div className="feedback-follow-up"><strong>Follow-up allowed</strong><span>{item.reply_email || "No reply email provided"}</span></div> : null}
      </article>)}
    </section>
  </main>;
}
