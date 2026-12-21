"use client";

import { useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

const checks = [
  "I wrote the lyrics and story or have permission to use them for this project.",
  "I checked the recording for copied lines, imitation voices and implied endorsements.",
  "I reviewed the destination’s rules for AI audio, disclosure and monetization.",
];

export function ReleaseCheck() {
  const [done, setDone] = useState(checks.map(() => false));
  const remaining = done.filter(value => !value).length;
  return (
    <>
      <p>For a birthday video, check permission to share private details. For a sponsored clip, also check the client’s requirements for exclusive rights. This license is non-exclusive.</p>
      {checks.map((item, index) => (
        <label key={item} style={{ display: "flex", gap: 12, padding: "10px 0", lineHeight: 1.55 }}>
          <input type="checkbox" checked={done[index]} style={{ width: 20, height: 20, flexShrink: 0 }} onChange={event => {
            const next = done.slice();
            next[index] = event.target.checked;
            setDone(next);
            if (next.every(Boolean)) trackEvent("release_check_complete");
          }} />
          {item}
        </label>
      ))}
      <p role="status">{remaining ? `${remaining} of 3 items left to review.` : "Checklist complete. Keep your permissions and the final file together. This checklist does not grant clearance."}</p>
      <p>Review the <Link href="/terms">Terms</Link> and <Link href="/acceptable-use">Acceptable Use Policy</Link> or <Link href="/contact">ask about a specific use</Link>.</p>
    </>
  );
}
