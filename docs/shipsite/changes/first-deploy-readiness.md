# First Deploy Readiness Report

- Task: Audit first-deploy readiness of current code
- Base SHA: 9e0092c84b4a23cfc89fd0731b2f878cbbd8cd05
- Scope: read-only audit; no application, configuration, or infrastructure files were modified

## Verdict

The repository's current code at the pinned base SHA is deployable without modification. No placeholder code, disabled-mode patch, or configuration edit is required for the first deploy; the Change ships the existing code as-is.

## Findings

### Build and deploy scripts are wired

- `package.json` defines the full path: `npm run check` (`typecheck` + `test` + `build`) passes before `npm run build:worker` (`opennextjs-cloudflare build`) and `npm run deploy` (`opennextjs-cloudflare deploy`).
- `npm run preview` builds and previews via `opennextjs-cloudflare` for pre-deploy verification.
- The deploy command path is: `npm run check` -> `opennextjs-cloudflare deploy`.

### OpenNext/Cloudflare configuration is complete

- `open-next.config.ts` uses the standard `defineCloudflareConfig()` with no custom overrides.
- `wrangler.jsonc` declares the Worker entry (`custom-worker.ts`), `nodejs_compat`, assets directory `.open-next/assets` with the `ASSETS` binding, D1 binding `rap-generator-db` with a real resource ID, private R2 binding `rap-generator-audio`, cron trigger, and the `rapgenerator.tools` / `www.rapgenerator.tools` custom domains.
- Production environment vars (provider modes, Creem products, quotas, feedback allowlist) are already committed in `wrangler.jsonc`; nothing needs to be filled in at deploy time.

### Documentation state

- `docs/deploy-checklist.md` records that D1 migrations `0001_init.sql` and `0002_feedback_discovery.sql` were applied remotely during the 2026-09-05 ship-deploy verification, and R2 is bound.
- `docs/ship-frontend/status.md` records local verification as passing (`typecheck`, `test` 9/9, `build` 28 routes, `build:worker`, route sweep, browser journeys).

## Blockers

No code or configuration blockers. The remaining items are operational/process gates documented outside the code, not changes to make:

1. Separate owner authorization for the actual deployment itself (`docs/ship-frontend/release-gates.md` gate 7) — this Change provides it by approving the first deploy of the current code.
2. Cloudflare secrets must exist in the environment at deploy time (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `RATE_LIMIT_SECRET`, `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, `MAINTENANCE_SECRET`, provider keys). These are runtime secrets, not repository changes.
3. Provider canary spend cap, Creem Test E2E, cookie/policy scans, and rollback test remain part of the activation order in `docs/deploy-checklist.md` and can be verified post-deploy.

## Conclusion

Ready. The current source passes checks as-is and goes live unchanged on the first deploy.
