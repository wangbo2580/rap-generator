# Rap Generator

Independent implementation workspace for `rapgenerator.tools`.

Current state: `FEEDBACK_DISCOVERY_INBOX_LOCAL_VERIFIED`. The responsive P0 frontend, Qwen lyric adapter, asynchronous MiniMax Music 2.6 audio flow, and product-discovery feedback loop are implemented locally. Users can review AI-assisted lyrics or bring their own, persist immutable edits after sign-in, confirm the exact version, see credit costs, submit one audio job, and retrieve the completed MP3 from private R2. The optional feedback launcher stores validated, rate-limited notes in D1; the unlinked `/admin/feedback` inbox requires the server-only owner email allowlist. Production provider modes, Google sign-in configuration, Creem checkout, remote feedback migration, DNS, and a production release remain disabled until their separate gates are approved.

## Local verification

```bash
npm install
npm run db:migrate:local
npm run check
```

The local fixture modes are allowed only in `.dev.vars`; committed production variables stay `disabled`.

Frontend verification is in [`docs/ship-frontend/status.md`](docs/ship-frontend/status.md) and [`design-qa.md`](design-qa.md). Backend contracts remain in [`docs/backend-contract.md`](docs/backend-contract.md) and deployment gates in [`docs/deploy-checklist.md`](docs/deploy-checklist.md).
