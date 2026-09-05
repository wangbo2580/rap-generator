"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

export function TrackedLink({ href, children, className, eventName = "cta_click", location }: { href: string; children: ReactNode; className?: string; eventName?: string; location: string }) {
  return <Link href={href} className={className} onClick={() => trackEvent(eventName, { location, destination: href })}>{children}</Link>;
}
