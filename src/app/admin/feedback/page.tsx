import type { Metadata } from "next";

import { FeedbackInbox } from "@/components/feedback/FeedbackInbox";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Feedback Inbox",
  description: "Internal Rap Generator feedback triage.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noarchive: true } },
};

const sampleItems = [{
  id: "sample-feedback-1", category: "feature_request", message: "Let me save two hook options before I choose which one becomes the song.", reason: null,
  usage_frequency: "weekly", value_signal: "would_pay", follow_up_consent: 1 as const, reply_email: "listener@example.test", follow_up_state: "pending",
  source: "lyrics_result", page_path: "/", plan: "free", locale: "en-US", viewport: "390x844", task_id: null, result_id: null,
  status: "new" as const, created_at: "2026-09-05T10:30:00.000Z", updated_at: "2026-09-05T10:30:00.000Z",
}, {
  id: "sample-feedback-2", category: "result_quality", message: "The first verse was strong, but the hook did not repeat the key phrase from my brief.", reason: "missed_brief",
  usage_frequency: null, value_signal: null, follow_up_consent: 0 as const, reply_email: null, follow_up_state: "none",
  source: "lyrics_result", page_path: "/rap-lyrics-generator", plan: "guest", locale: "en-GB", viewport: "1440x900", task_id: null, result_id: null,
  status: "reviewed" as const, created_at: "2026-09-05T09:10:00.000Z", updated_at: "2026-09-05T09:20:00.000Z",
}];

export default async function FeedbackInboxPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = process.env.NODE_ENV === "development" && (await searchParams).preview === "1";
  return <FeedbackInbox previewItems={preview ? sampleItems : null} />;
}
