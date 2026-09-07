import type { Metadata } from "next";

import { BillingSuccess } from "@/components/billing/BillingSuccess";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Payment status", robots: { index: false, follow: false } };

export default async function BillingSuccessPage({ searchParams }: { searchParams: Promise<{ request_id?: string }> }) {
  const values = await searchParams;
  return <PageShell><main className="info-page"><BillingSuccess requestId={values.request_id ?? null} /></main></PageShell>;
}
