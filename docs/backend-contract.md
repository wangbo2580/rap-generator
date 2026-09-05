# Rap Generator backend contract

State: `SHIP_BACKEND_LOCAL_PASS`
Runtime target: Next.js 16 App Router on OpenNext Cloudflare, Node.js-compatible Workers runtime
Persistence: Cloudflare D1 + private R2

## Product invariants

- Free lyrics are acquisition; a confirmed lyric version is required before any paid audio job.
- Audio credits are reserved before submission and settled only after a usable private R2 object and its D1 asset record exist.
- Failed, stale, or rejected work releases its reservation exactly once.
- Subscription credits are consumed before purchased credits. Purchased credits expire after 365 days; subscription grants expire at their billing-period end.
- Launch products are exactly Starter Pack (`$4.99 / 600`) and Pro Monthly (`$8.99 / 1,200`). Annual, quarterly, Creator, and Lifetime are absent.
- Provider URLs are never durable customer assets. The canonical asset is a private R2 object.
- Sharing is explicit, revocable, token-hashed, expires in at most 90 days, and returns `noindex`.
- Production lyrics and audio providers remain disabled until the approved blind test and terminal-user relicensing review pass.

## State machines

### Lyrics project

`draft -> lyrics_ready -> confirmed -> deleted`

Every generation or rewrite creates an immutable `lyrics_versions` row. Confirmation points `confirmed_version_id` at one owned version.

### Audio generation

`reserved -> submitted -> processing -> completed`

Failure paths end in `failed`, `refunded`, or `canceled`. `completed` requires all three of: private R2 object, `assets` record, and settled reservation.

### Credits

`credit_grants` is the balance source; `credit_ledger` is the immutable audit trail. A reservation has allocation rows per grant and transitions once from `reserved` to either `settled` or `released`. Database checks prevent negative balances.

### Billing

- Starter: one `orders` record and one 365-day purchase grant.
- Pro: one `subscriptions` record plus one `subscription_payments` and one period-scoped grant per paid period.
- Webhook event IDs, checkout request IDs, provider IDs, grant source IDs, and ledger keys are idempotency boundaries.
- Refunds revoke only unused credits belonging to the matching order or subscription period. First purchase/first subscription payment uses the approved 7-day-unused window; renewal uses 48 hours unused.

## HTTP surface

| Route | Method | Contract |
|---|---|---|
| `/api/health` | GET | Local health and binding check |
| `/api/auth/login` | GET | Start Google OAuth with signed state |
| `/api/auth/callback/google` | GET | Verify state/code and create signed session |
| `/api/auth/me` | GET | Current authenticated user |
| `/api/auth/logout` | POST | Clear session |
| `/api/lyrics/generate` | POST | Guest/user draft with quota and safety checks |
| `/api/projects` | GET | List owned projects |
| `/api/projects/:id` | GET, DELETE | Read or soft-delete owned project |
| `/api/projects/:id/rewrite` | POST | Section rewrite with quota and version history |
| `/api/projects/:id/confirm` | POST | Lock the version used for audio |
| `/api/audio/generate` | POST | Auth-only idempotent reservation and provider submission |
| `/api/audio/jobs/:id` | GET | Owned job state |
| `/api/assets/:id` | GET | Authenticated private object download |
| `/api/assets/:id/share` | POST, DELETE | Create/revoke expiring public token |
| `/api/share/:token` | GET | Expiring shared asset, always `noindex` |
| `/api/usage` | GET | Quotas, available balance, approved credit costs |
| `/api/checkout/creem` | POST | Disabled by default; Starter/Pro Test checkout only |
| `/api/webhooks/creem` | POST | Raw-body HMAC verification and idempotent billing events |
| `/api/billing/portal` | POST | Authenticated Creem portal link |
| `/api/billing/refund-eligibility` | GET | Policy window plus unused-credit check |
| `/api/account/export` | GET | User data export |
| `/api/account` | DELETE | Queue deletion and revoke shares |
| `/api/internal/retention` | POST | Secret-protected retention sweep |

## Storage and retention

The migration is `migrations/0001_init.sql`. It creates 18 tables covering identity, quotas, lyric versions, assets/jobs, grants/reservations/ledger, orders/subscriptions/payments, webhooks, moderation, shares, and consent.

- Anonymous projects: 24 hours.
- Inactive signed-in content: 365 days, or deletion request.
- Share links: maximum 90 days.
- Provider/moderation operational evidence: 180 days.
- Security logs: 90 days where implemented by the hosting layer.
- Transaction records: 7 years; user-facing creative data is anonymized/deleted separately.
- Account-deletion purge target: within 30 days.

## Known external gates

`AUDIO_PROVIDER_MODE=disabled`, `LYRICS_PROVIDER_MODE=disabled`, and `PAYMENT_CHECKOUT_ENABLED=false` are the committed defaults. The local fixture adapter returns deterministic lyrics and does not fabricate a completed audio file. Provider callback shapes, commercial-use/relicensing terms, actual per-song cost/latency/success rate, and Creem Test webhook payloads remain pre-release verification work.
