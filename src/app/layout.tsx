import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { AnalyticsAndConsent } from "@/components/Analytics";
import { AnalyticsLoader } from "@/components/AnalyticsLoader";
import { FeedbackLauncher } from "@/components/feedback/FeedbackLauncher";
import "./globals.css";

const fraunces = localFont({ src: "./fonts/fraunces-600.woff2", variable: "--font-fraunces", display: "swap" });
const manrope = localFont({ src: [{ path: "./fonts/manrope-400.woff2", weight: "400" }, { path: "./fonts/manrope-500.woff2", weight: "500" }, { path: "./fonts/manrope-600.woff2", weight: "600" }, { path: "./fonts/manrope-700.woff2", weight: "700" }, { path: "./fonts/manrope-800.woff2", weight: "800" }], variable: "--font-manrope", display: "swap" });

const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL("https://rapgenerator.tools"),
  title: { default: "Rap Generator — Write Lyrics, Edit Bars, Make a Song", template: "%s | Rap Generator" },
  description: "Turn your story into editable rap lyrics. Keep the best bars, rewrite any section, and create audio only after the words feel right.",
  openGraph: { type: "website", siteName: "Rap Generator", title: "Turn Your Story Into Rap", description: "Write editable lyrics free. Add the song only after the bars feel right.", images: ["/images/friends-home-studio-v2.jpg"] },
  twitter: { card: "summary_large_image", title: "Turn Your Story Into Rap", description: "Write editable lyrics free. Add the song only after the bars feel right.", images: ["/images/friends-home-studio-v2.jpg"] },
  ...(gscVerification ? { verification: { google: gscVerification } } : {}),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fbf7ee" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}><body>{children}<FeedbackLauncher /><AnalyticsAndConsent /><AnalyticsLoader /></body></html>;
}
