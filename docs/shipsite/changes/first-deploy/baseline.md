# First-deploy baseline

- Pinned Base SHA: `9e0092c84b4a23cfc89fd0731b2f878cbbd8cd05`
- Recorded: first deploy of the repository
- Decision: this pinned SHA is the intended first-deploy state. No file changes are required.

## Verification against deploy configuration

- `wrangler.jsonc` is complete for a first production deploy: Worker `rap-generator` with `custom-worker.ts` entry, `nodejs_compat`, `workers_dev`, cron trigger, custom domains `rapgenerator.tools` and `www.rapgenerator.tools`, ASSETS binding to `.open-next/assets`, D1 binding `rap-generator-db` with a real database ID, and private R2 binding `AUDIO` (`rap-generator-audio`). Production variables are committed; secrets stay outside Git per `docs/deploy-checklist.md`.
- `package.json` provides the deploy path: `build:worker` and `deploy` via `@opennextjs/cloudflare`, plus `preview`, `check` (typecheck + tests + build), and local D1 migration scripts.
- `next.config.ts` and `open-next.config.ts` are the standard OpenNext-on-Cloudflare setup with hardening headers on `/admin/feedback` and `/api/admin/feedback`.
- `docs/deploy-checklist.md` records that remote D1 migrations (`0001_init.sql`, `0002_feedback_discovery.sql`) were applied and resources verified during `ship-deploy`; the activation order (gates disabled first, then canary, then Creem verification) is documented and requires no code change.
- `docs/ship-backend-stage.md` confirms the local verification gate passed: D1 migrations, TypeScript, tests, Next production build, Worker build, and a `GET /api/health` smoke check.
- `README.md` matches the current repository state and links to the same deploy gates.

## Conclusion

The repository at Base SHA `9e0092c84b4a23cfc89fd0731b2f878cbbd8cd05` already satisfies the first-deploy request. No application source, configuration, or dependency files are modified versus Base SHA. The runtime builds, previews, checks, and deploys the current code unchanged.
