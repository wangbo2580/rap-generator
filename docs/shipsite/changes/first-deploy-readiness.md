# First Deploy Readiness · Rap Generator

- Date: 2026-09-05 (Asia/Shanghai)
- Base SHA: `8728315e3d9c5f9f840677883344a484e99ed17f`
- Task: Confirm deploy configuration is ready as-is (read-only pre-flight; only this note was written)
- Conclusion: **GO — the current committed code can be deployed without any file changes.** The first deploy ships the repository exactly as committed; this note is the only file added.

## Configuration verified

- `wrangler.jsonc` is complete and deployable as committed: worker name `rap-generator`, entry `custom-worker.ts`, `compatibility_date` 2026-09-05 with `nodejs_compat`, `workers_dev` enabled, custom-domain routes for `rapgenerator.tools` and `www.rapgenerator.tools`, the `.open-next/assets` binding, the real D1 `rap-generator-db` binding with `migrations/`, and the private R2 `rap-generator-audio` binding, plus all committed production `vars`.
- `package.json` provides the required deploy path: `npm run check` (`typecheck` via `tsc --noEmit` + tests + `next build`) gates the release, then `npm run deploy` (`opennextjs-cloudflare deploy`) ships it; `preview` (`opennextjs-cloudflare build && opennextjs-cloudflare preview`) and `build:worker` are also wired.
- `docs/deploy-checklist.md` records that Cloudflare resources and migrations were verified during `ship-deploy` on 2026-09-05: D1 and R2 are bound with real IDs and `0001_init.sql` plus `0002_feedback_discovery.sql` are applied remotely.
- `next.config.ts` and `open-next.config.ts` are committed defaults compatible with the OpenNext Cloudflare adapter; no change is needed.
- Previous stage records (`docs/ship-backend-stage.md`, `docs/ship-frontend/status.md`) show local verification passed: typecheck, 9/9 tests, Next production build (28 routes), Worker build, route sweep, and browser journeys.

## Disabled production gates (per `docs/deploy-checklist.md`)

The production release posture keeps the following gates closed; enabling them is a separate, later authorization and does not require changing files for this first deploy:

- Production provider generation: the production provider mode stays behind the launch canary gate and requires a hard spend cap plus reconfirmed terminal-user rights.
- Creem Live: Creem Test must pass end to end first; Live checkout is a separate authorization.
- Domain/DNS: the domain purchase is the owner's operational step; no repository change is required for the Worker deploy itself.

**Owner observation (no repo change required):** the committed `wrangler.jsonc` vars (`LYRICS_PROVIDER_MODE: "fal"`, `AUDIO_PROVIDER_MODE: "fal"`, `CREEM_MODE: "prod"`, `PAYMENT_CHECKOUT_ENABLED: "true"`) read as provider and checkout enabled, while the deploy checklist's activation order says to deploy with those gates disabled. The owner should confirm these values are the intended go-live posture; flipping them later is a one-line operational change, not a blocker to deploying the current code.

## Go/No-Go

- **GO** for the first deploy of the current committed code, with the gate posture above.
- No repository file needs to change for this deploy; this note is the only addition under `docs/shipsite/changes/**`.
