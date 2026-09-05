# Deploy-stage checklist (not authorized in ship-backend)

This is a handoff checklist, not a record of completed production work.

## Before remote resources

- Provider blind test passes the PRD sample set for quality, latency, success rate, and real cost.
- Written/current provider terms allow the exact terminal-user rights sold for standard, distribution, and sync tiers.
- Replace the fixture adapter with a provider-specific adapter plus signed callback or bounded polling.
- Verify Creem Test payloads against checkout, initial subscription payment, renewal, cancellation, refund, and dispute fixtures.
- Confirm the selected domain was actually purchased; no purchase is currently authorized or recorded.

## Cloudflare resources

- Create the real D1 database and replace the all-zero placeholder ID in `wrangler.jsonc`.
- Create a private R2 bucket and configure lifecycle cleanup for deleted/orphaned objects.
- Apply `migrations/0001_init.sql` remotely only after explicit `ship-deploy` authorization and a backup/rollback plan.
- Configure the maintenance endpoint with a protected scheduled invocation.

## Secrets and identifiers

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `RATE_LIMIT_SECRET`
- `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, verified Test product IDs
- provider API key and callback secret after provider lock
- `MAINTENANCE_SECRET`

Do not store secrets in Git, documentation, frontend variables, or command output.

## Activation order

1. Deploy with provider and checkout gates disabled.
2. Verify auth, D1, private R2 download, account export/deletion, retention, quotas, and share expiry.
3. Enable and verify the production provider canary with a hard spend cap.
4. Verify Creem Test end to end; only then consider the separate authorization for Live.
5. Run full funnel QA, legal/copy link QA, analytics consent QA, and rollback test.

No remote database, R2 bucket, provider charge, Creem Live setting, domain, DNS, or deployment was changed during `ship-backend`.
