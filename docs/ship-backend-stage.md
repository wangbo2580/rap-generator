# Ship Backend Stage · Rap Generator

- Started: 2026-09-05 (Asia/Shanghai)
- State: `COMPLETE / SHIP_BACKEND_LOCAL_PASS`
- Prerequisites: approved PRD, Pricing, Compliance, Copy, and locked Design.
- Allowed: D1/R2 contracts, auth, quotas, credit ledger, provider-neutral generation, Creem integration behind a disabled gate, retention/account APIs, tests.
- Forbidden: production provider, paid calls, Creem Live, real checkout, remote migration, domain/DNS, deployment, frontend implementation.
- External blockers: provider blind test and terminal-user relicensing remain `DATA_INSUFFICIENT / PRE_RELEASE_BLOCKER`.
- Verification: local D1 migration (including idempotent second run), TypeScript, 9 tests (2 real D1 integration tests), Next production build, OpenNext Cloudflare Worker build, and Worker runtime smoke (`GET /api/health` -> 200) passed.
- External effects: none. No remote resource, paid provider call, checkout activation, domain/DNS change, or deployment occurred.
- Next gate: explicit start of `ship-frontend`.
