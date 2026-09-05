"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Image from "next/image";

export function BeatEyebrow({ from = "Real moments", to = "Real bars", centered = false }: { from?: string; to?: string; centered?: boolean }) {
  return <p className={`eyebrow${centered ? " eyebrow-centered" : ""}`}><span>{from}</span><ArrowRight size={15} weight="bold" aria-hidden="true" /><span>{to}</span><Image src="/images/rap-bars-mark.png" alt="" width={44} height={44} /></p>;
}
