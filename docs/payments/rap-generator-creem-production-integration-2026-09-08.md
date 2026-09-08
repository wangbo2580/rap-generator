# Rap Generator - Creem production integration

- Integration date: 2026-09-08
- Current state: `PRODUCTION_CHECKOUT_READY / FIRST_REAL_PAYMENT_PENDING`
- Secrets: intentionally omitted from this record

| Field | Value |
|---|---|
| Store approval evidence | Creem production dashboard verified on 2026-09-08; production products, API key, and webhook were created in the approved Store |
| Site origin | `https://rapgenerator.tools` |
| Success path | `/billing/success` (`noindex`) |
| Webhook path | `/api/webhooks/creem` |
| Account path | `/account` (`noindex`) |
| Auth provider | Google OAuth with server-side session cookies |
| Database and migration | Cloudflare D1 `rap-generator-db`; migrations `0001_init.sql` and `0002_feedback_discovery.sql` applied |
| Deployment target | Cloudflare Worker `rap-generator` with custom domains `rapgenerator.tools` and `www.rapgenerator.tools` |
| Starter plan | `starter`; USD 4.99 one-time; 600 credits; purchased credits expire after 365 days |
| Pro plan | `pro_monthly`; USD 8.99 monthly; 1,200 credits per paid billing cycle; no rollover |
| Annual / quarterly / lifetime | Not offered at launch |
| Test product IDs | Starter `prod_b3OwzT2vQhWmZCTygtvI6`; Pro Monthly `prod_2vYpfhZl18eRBwW4Reb1ah` (isolated test Worker only) |
| Production product IDs | Starter `prod_60mwSGSBqn8Ntp1KB0ESBg`; Pro Monthly `prod_1nLCFpiOOHE5lh6Qx1ru3S` |
| Production secrets | `CREEM_API_KEY` and `CREEM_WEBHOOK_SECRET` stored as Cloudflare encrypted secrets; values intentionally omitted |
| Production tuple | `CREEM_MODE=prod`; API base `https://api.creem.io`; production key; production webhook secret; both production product IDs; `APP_ORIGIN=https://rapgenerator.tools`; checkout flag enabled only after gates pass |
| Test status | Creem Test Mode Starter and Pro Monthly checkouts completed with the official test card; webhook entitlement state verified in isolated D1; no real charge |
| Production deployment/version | Cloudflare Worker version `56dbba49-4eda-4f69-86c6-9f50bfaa6c40` |
| First real payment status | `PENDING`; production checkout pages were opened without submitting payment; no real charge was authorized or attempted |

## Production product mapping

| Plan key | Product name | Billing type | Amount | Entitlement |
|---|---|---|---:|---|
| `starter` | Rap Generator Starter Pack | One-time | USD 4.99 | Grant 600 purchased credits once; expire 365 days after grant |
| `pro_monthly` | Rap Generator Pro Monthly | Recurring monthly | USD 8.99 | Grant 1,200 subscription credits on every verified paid billing cycle; expire at cycle end |

## Required production events

- `checkout.completed`
- `subscription.active`
- `subscription.paid`
- `subscription.scheduled_cancel`
- `subscription.past_due`
- `subscription.canceled`
- `subscription.expired`
- `subscription.paused`
- `subscription.update`
- `refund.created`
- `dispute.created`

## Gates and rollback

1. Keep `PAYMENT_CHECKOUT_ENABLED=false` until code/security/build checks pass and both product IDs plus secrets belong to the same production Store. This gate passed on 2026-09-08 before the flag was enabled.
2. An authenticated no-charge checkout must show the correct live product, amount, billing shape, site origin, and success URL.
3. The production webhook must return 2xx for a signed dashboard test and 401 for an unsigned request.
4. A checkout redirect or query string never grants credits; only verified provider state and signed events may change entitlements.
5. Emergency rollback: set `PAYMENT_CHECKOUT_ENABLED=false` and redeploy. Do not delete payment records or revoke the active key without separate authorization.

## Evidence log

- 2026-09-08: repository preflight found an existing provider-neutral order/subscription/credit ledger, Checkout, raw-body webhook verification, Reconcile, and Customer Portal routes.
- 2026-09-08: Cloudflare secret inventory did not contain `CREEM_API_KEY` or `CREEM_WEBHOOK_SECRET`; production product IDs remained placeholders and checkout remained disabled.
- 2026-09-08: Cloudflare reported no pending D1 migrations.
- 2026-09-08: isolated Test Mode Worker `rap-generator-creem-test` used D1 `rap-generator-creem-test-db` and R2 `rap-generator-creem-test-audio`; it did not touch production entitlements.
- 2026-09-08: Starter Test Mode checkout completed and granted exactly 600 purchased credits.
- 2026-09-08: Pro Monthly Test Mode checkout completed and granted 1,200 subscription credits; the test account showed 1,800 total credits and an active subscription after both purchases.
- 2026-09-08: unsigned webhook request returned HTTP 401; checkout success navigation alone did not grant credits.
- 2026-09-08: production webhook endpoint configured as `https://rapgenerator.tools/api/webhooks/creem` for checkout, subscription, refund, and dispute lifecycle events.
- 2026-09-08: production Creem API key and webhook signing secret stored as Cloudflare secrets; secret-bearing version `6067fa39` promoted to 100% before application deployment.
- 2026-09-08: automated TypeScript, contract/D1, build, and diff checks passed; OpenNext emitted only the existing Next.js middleware deprecation warning.
- 2026-09-08: production Worker version `56dbba49-4eda-4f69-86c6-9f50bfaa6c40` deployed to both custom domains with `CREEM_MODE=prod` and checkout enabled.
- 2026-09-08: live health returned HTTP 200 with authentication configured and checkout enabled; unsigned production webhook returned HTTP 401.
- 2026-09-08: an authenticated Starter request opened Creem production checkout for `Starter Pack`, USD 4.99 one-time; an authenticated Pro request opened `Pro Monthly`, USD 8.99/month with 1,200 monthly credits. Neither checkout was submitted.
