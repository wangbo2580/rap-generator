# Rap Generator

Independent implementation workspace for `rapgenerator.tools`.

Current state: `SHIP_FRONTEND_LOCAL_PASS`. The responsive P0 frontend, local fixture-backed lyric flow, SEO routes, policy pages, and consent-aware analytics shell are locally verified. Production provider calls, Creem checkout, remote Cloudflare resources, DNS, and deployment remain disabled.

## Local verification

```bash
npm install
npm run db:migrate:local
npm run check
```

The local fixture modes are allowed only in `.dev.vars`; committed production variables stay `disabled`.

Frontend verification is in [`docs/ship-frontend/status.md`](docs/ship-frontend/status.md) and [`design-qa.md`](design-qa.md). Backend contracts remain in [`docs/backend-contract.md`](docs/backend-contract.md) and deployment gates in [`docs/deploy-checklist.md`](docs/deploy-checklist.md).
