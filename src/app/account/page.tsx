import type { Metadata } from "next";

import { AccountPanel } from "@/components/account/AccountPanel";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Account", description: "Manage Rap Generator credits, billing and account data.", robots: { index: false, follow: false } };

export default function AccountPage() {
  return <PageShell><main className="info-page account-page"><header className="info-hero"><p className="plain-eyebrow">Account</p><h1>Credits, billing and privacy.</h1><div className="info-intro"><p>Manage the practical details behind your tracks without hunting through the studio.</p></div></header><AccountPanel /></main></PageShell>;
}
