"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { HashLink } from "./HashLink";

export function TrackedLink({ href, children, className, eventName = "cta_click", location }: { href: string; children: ReactNode; className?: string; eventName?: string; location: string }) {
  return <HashLink href={href} className={className} onClick={() => trackEvent(eventName, { location, destination: href })}>{children}</HashLink>;
}
