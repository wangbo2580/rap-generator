# Deploy-stage checklist

This is the production handoff checklist. Resource and migration states below were verified during `ship-deploy` on 2026-09-05.

## Before remote resources

- The MiniMax Music 2.6 and Qwen provider paths passed the owner-reviewed, cost-controlled bake-off.
- The provider-specific fal adapter uses bounded polling and private R2 ingestion; production provider mode remains disabled until the launch canary gate.
- Reconfirm current provider terms for the exact terminal-user rights sold before enabling paid generation.
- Verify Creem Test payloads against checkout, initial subscription payment, renewal, cancellation, refund, and dispute fixtures.
- Confirm the selected domain was actually purchased; no purchase is currently authorized or recorded.

## Cloudflare resources

- D1 `rap-generator-db` is bound with its real resource ID.
- Private R2 bucket `rap-generator-audio` is bound; lifecycle cleanup remains part of retention operations.
- `0001_init.sql` and `0002_feedback_discovery.sql` are applied remotely. A pre-`0002` SQL export is retained outside Git under `.wrangler-pre-migrations/`.
- Configure the maintenance endpoint with a protected scheduled invocation.

## Secrets and identifiers

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `RATE_LIMIT_SECRET`
- `FEEDBACK_ADMIN_EMAILS` as a server-only exact-email allowlist; default owner account is `wbo861496@gmail.com`
- `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, verified Test product IDs
- provider API key and callback secret after provider lock
- `MAINTENANCE_SECRET`

Do not store secrets in Git, documentation, frontend variables, or command output.

## Activation order

1. Deploy with provider and checkout gates disabled.
2. Verify auth, D1, private R2 download, account export/deletion, retention, quotas, and share expiry.
   Verify `/admin/feedback` with the allowed owner account, including 401/403/503 failure states and response headers.
3. Enable and verify the production provider canary with a hard spend cap.
4. Verify Creem Test end to end; only then consider the separate authorization for Live.
5. Run full funnel QA, legal/copy link QA, analytics consent QA, and rollback test.

Current release posture keeps provider generation and checkout disabled. No provider charge, Creem Live setting, domain purchase, or DNS change is included in this deployment.
