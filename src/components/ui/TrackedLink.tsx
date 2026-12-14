"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { HashLink } from "./HashLink";

export function TrackedLink({ href, children, className, eventName = "studio_link_click", location }: { href: string; children: ReactNode; className?: string; eventName?: string; location: string }) {
  return <HashLink href={href} className={className} onClick={() => trackEvent(eventName, { location, destination: href.split("?")[0] })}>{children}</HashLink>;
}
