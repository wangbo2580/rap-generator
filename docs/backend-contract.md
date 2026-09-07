# Rap Generator backend contract

State: `PROVIDER_INTEGRATION_LOCAL_PASS`
Runtime target: Next.js 16 App Router on OpenNext Cloudflare, Node.js-compatible Workers runtime
Persistence: Cloudflare D1 + private R2

## Product invariants

- Free lyrics are acquisition; a confirmed lyric version is required before any paid audio job.
- Audio credits are reserved before submission and settled only after a usable private R2 object and its D1 asset record exist.
- Failed, stale, or rejected work releases its reservation exactly once.
- Subscription credits are consumed before purchased credits. Purchased credits expire after 365 days; subscription grants expire at their billing-period end.
- Launch products are exactly Starter Pack (`$4.99 / 600`) and Pro Monthly (`$8.99 / 1,200`). Annual, quarterly, Creator, and Lifetime are absent.
- Provider URLs are never durable customer assets. The canonical asset is a private R2 object.
- Completed audio assets are immutable. The product has no in-place audio edit, stem, mixing, mastering, or edited-file upload contract; a requested variation creates a new generation, reservation, asset, and credit charge.
- Sharing is explicit, revocable, token-hashed, expires in at most 90 days, and returns `noindex`.
- Production lyrics and audio modes remain disabled by default. The selected MiniMax model passed the user-reviewed bakeoff; its commercial-use review is `RELICENSING_CONDITIONAL_PASS`, not an unconditional rights guarantee.

## State machines

### Lyrics project

`draft -> lyrics_ready -> confirmed -> deleted`

Every generation or rewrite creates an immutable `lyrics_versions` row. Confirmation points `confirmed_version_id` at one owned version.

Lyric sections may be revised before a new render. Editing a completed waveform or replacing a time range is not supported.

### Audio generation

`reserved -> submitted -> processing -> completed`

Failure paths end in `failed`, `refunded`, or `canceled`. `completed` requires all three of: private R2 object, `assets` record, and settled reservation.

A user who wants a different performance, beat, flow, or vocal energy starts a new full generation from the chosen lyric version and style brief. This is presented as a new version, not as deterministic audio editing. Users who need detailed post-production download the MP3 and use an external professional tool.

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
| `/api/feedback` | POST | Public, rate-limited product feedback with consented follow-up fields |
| `/api/admin/feedback` | GET, PATCH | Exact-email allowlisted inbox read and lifecycle updates |
| `/api/lyrics/generate` | POST | Guest/user draft with quota and safety checks |
| `/api/projects` | GET | List owned projects |
| `/api/projects/:id` | GET, DELETE | Read or soft-delete owned project |
| `/api/projects/:id/rewrite` | POST | Section rewrite with quota and version history |
| `/api/projects/:id/confirm` | POST | Lock the version used for audio |
| `/api/audio/generate` | POST | Auth-only idempotent reservation and provider submission |
| `/api/audio/jobs/:id` | GET | Owned job state and throttled fal queue reconciliation |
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

The base migration is `migrations/0001_init.sql`. `migrations/0002_feedback_discovery.sql` adds durable feedback submissions and hourly feedback rate limits without changing paid-user tables.

- Anonymous projects: 24 hours.
- Inactive signed-in content: 365 days, or deletion request.
- Share links: maximum 90 days.
- Provider/moderation operational evidence: 180 days.
- Security logs: 90 days where implemented by the hosting layer.
- Transaction records: 7 years; user-facing creative data is anonymized/deleted separately.
- Account-deletion purge target: within 30 days.
- fal output objects use opaque, one-hour provider URLs because hosted-model output ownership prevents caller-private CDN retrieval. The server accepts only HTTPS `fal.media` hosts and a bounded MP3 payload (25 MiB default), immediately writes the canonical object to private R2, and never exposes the transient provider URL to users.
- Audio reservations become stale after 60 minutes by default. The maintenance sweep first reconciles pending fal jobs, then releases unresolved stale reservations exactly once.
- Feedback messages and consented reply details are retained for up to 24 months. Hourly feedback rate-limit rows are removed after 7 days. Account deletion removes the account link and reply email while retaining de-identified product-discovery content.

## Feedback discovery inbox

- The public launcher is optional, never auto-opens, and collects bugs, result-quality problems, improvements, feature/service requests, and positive/other feedback.
- Usage frequency and value signals are accepted only for improvement, feature, and service discovery. A reply email is stored only after explicit follow-up consent.
- Public submissions are limited by both signed user/guest identity and a keyed IP hash; lyrics, audio, uploads, and raw generated content are not collected.
- The owner inbox is `/admin/feedback`. It is intentionally absent from navigation and sitemap, and its API fails closed unless the signed-in email exactly matches the server-only `FEEDBACK_ADMIN_EMAILS` allowlist.
- The inbox page and API are `private, no-store`, `noindex, nofollow, noarchive`, deny framing, and use `no-referrer`.

## Provider implementation

- `LYRICS_PROVIDER_MODE=fal` calls `openrouter/router` with the user-approved current model `qwen/qwen3-30b-a3b-instruct-2507`, still configurable through `FAL_LYRICS_MODEL`. Google, OpenAI, and Anthropic models are not used because the billing region cannot access them. The prompt requires original, performable lyrics and stable section tags; provider-reported cost is recorded when available.
- `AUDIO_PROVIDER_MODE=fal` submits `FAL_AUDIO_MODEL` (default `fal-ai/minimax-music/v2.6`) asynchronously with the confirmed lyrics, `lyrics_optimizer=false`, MP3/44.1 kHz/256 kbps output, and a sanitized original style brief.
- MiniMax accepts at most 3,500 lyric characters. The API rejects a longer confirmed version instead of silently truncating it.
- Polling is claimed in D1 at most once per three seconds per job. Queue and processing states preserve the reservation. A usable, privately persisted result settles credits; invalid provider output releases credits and ends as `refunded`. Transient polling/download errors stay retryable until later reconciliation or stale release.
- `FAL_AUDIO_COST_MICROUSD` is an explicit planning value (default `150000`) and must be reconciled against actual fal billing before production pricing claims.

## Known external gates

`AUDIO_PROVIDER_MODE=disabled`, `LYRICS_PROVIDER_MODE=disabled`, and `PAYMENT_CHECKOUT_ENABLED=false` remain the committed production-safe defaults. Enabling the provider requires a server-only `FAL_KEY` and a bounded production canary. Google OAuth, Creem Test checkout/webhook verification, actual production cost/latency/success monitoring, and final release authorization remain open gates. No provider webhook is required for this version: owned job reads and the secret-protected maintenance sweep reconcile the durable fal queue.
