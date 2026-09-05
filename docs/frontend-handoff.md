# Frontend handoff

Backend state: `PROVIDER_INTEGRATION_LOCAL_PASS`. Frontend flow state: `FRONTEND_PROVIDER_FLOW_LOCAL_PASS`; the own-lyrics/AI-draft review, authenticated persistence and confirmation, credit choices, audio job polling, private playback, and download flow are wired locally.

Use the locked visual contract and copy under `D:\AILHJH\ReqMiningSEO\2026\202609\2026-09-04\ship-design` and `ship-copy`. The formal UI must preserve the approved warm-cream, deep-navy, orange-beat language, real friend-group scene, Verse/Hook lyric strip, and one dominant CTA.

The frontend may integrate the lyrics flow, project confirmation, usage/balance, auth, and disabled billing states. The fal adapters now exist server-side, but production modes remain disabled; the UI must not represent audio as live, claim unconditional provider rights, expose a working paid checkout, or substitute a fake audio result while those gates remain closed.

Implemented integration order:

1. Guest brief -> `/api/lyrics/generate` -> editable lyric result.
2. Sign-in/save -> project/version ownership.
3. Rewrite and confirm -> immutable version plus confirmed state.
4. Authenticated audio panel -> visible credit costs and truthful provider-disabled state in local/review environments.
5. Account, downloads, shares, billing, refund eligibility, export, and deletion.

Local verification passed with 15/15 tests, the Next.js production build, and the OpenNext Cloudflare worker build. Browser verification covered the own-lyrics editor and tab-scoped reload persistence. Google OAuth, production provider modes, Creem checkout, remote data, and deployment remain separate external gates and are not represented as live.

Audio boundary locked by the user on 2026-09-05:

- A completed result may be played, downloaded, shared, or used as the source context for a separately charged new version.
- Do not expose waveform editing, partial re-render, stems, track mixing, mastering, or edited-audio upload controls.
- Label the action `Create another version` or `Generate a new version`, never `Edit this audio` or `Change only this line`.
- Explain that precise post-production happens after MP3 export in a professional audio tool.
