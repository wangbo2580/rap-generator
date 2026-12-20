"use client";

import { createContext, useContext } from "react";

export type Starter = {
  story: string;
  hook?: string;
  person?: string;
  details?: string;
  limits?: string;
  tone?: string;
  responder?: string;
  cues?: string;
  bars?: string;
  rounds?: string;
} | { lyrics: string };

export const StarterContext = createContext<((starter: Starter) => boolean) | null>(null);

export function useStarter() {
  const start = useContext(StarterContext);
  if (!start) throw new Error("Starter requires LyricStudio");
  return start;
}
