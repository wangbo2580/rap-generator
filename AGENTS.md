# Rap Generator project rules

- The authoritative product inputs are the approved Rap Generator PRD, Pricing, Compliance, Copy, and Design artifacts under `D:\AILHJH\ReqMiningSEO\2026\202609\2026-09-04\`.
- Keep provider integrations behind adapters. `LYRICS_PROVIDER_MODE` and `AUDIO_PROVIDER_MODE` remain `disabled` in committed Cloudflare configuration until the provider blind test and terminal-user relicensing review pass.
- Never enable `PAYMENT_CHECKOUT_ENABLED`, Creem production mode, remote migrations, domain/DNS, or deployment without the matching explicit Ship stage authorization.
- Credits are reserved before an audio job, settled only after a usable private R2 asset exists, and fully released for provider, safety, or asset failures. Every transition must be idempotent.
- Do not expose provider URLs as durable assets. R2 is private; downloads use short-lived authorization.
- Preserve the approved no-annual launch pricing and 18+ / no voice-cloning / no artist-impersonation boundaries.
- Read the relevant local Next.js guide under `node_modules/next/dist/docs/` before changing Next.js conventions.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
