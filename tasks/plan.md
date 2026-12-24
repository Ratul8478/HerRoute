# Implementation Plan: Feature 05 — Nearby Safe Places / Verified Safe Points Network

## Overview
Build a partner registration, verification, and approval system for "Verified Safe Points" (pharmacies, shops, hospitals, colleges, verified organisations, transport facilities). Only verified + ACTIVE partners receive the "Verified Safe Point" designation and appear on the map/nearby lists. Includes server actions, DB tables, RLS, client UI for partner registration and admin approval, Bengali/Hindi/English i18n, tests.

## Architecture Decisions
- **New tables**: `partner_registrations`, `partner_verifications`, `partner_approvals`; extend `local_resources` with `partner_registration_id` + `operating_hours`.
- **Designation rule**: A local_resource is a "Verified Safe Point" only when linked to a partner_registration with status='approved' (and not suspended). The `get_nearby_resources` RPC already filters `verified_by_team=true`; new RPC `get_nearby_verified_safe_points` filters approved partners.
- **Server actions** follow existing pattern: zod validation → ActionResult → Supabase with mock in-memory fallback.
- **RBAC**: registration open to authenticated users; verify/approve/suspend restricted to moderator+ via `ensureAdminOrModerator`.
- **i18n**: inline `t()` maps keyed by `AppLang` ("bn" | "hi" | "en"), matching the existing `SHELL_I18N` inline-translation pattern in AppShell.
- **Tests**: vitest unit tests for the new server actions using the mock fallback path.

## Task List

### Phase 1: Foundation (database + types)
- [ ] Task 1: Create migration `0007_partner_safe_points_network.sql` (up + down)
- [ ] Task 2: Update `src/types/database.types.ts` with new tables + extended local_resources

### Checkpoint: Foundation
- [ ] pnpm typecheck passes

### Phase 2: Server actions + validation + seed data
- [ ] Task 3: Create `src/features/map/partner-schemas.ts` (zod schemas)
- [ ] Task 4: Create `src/features/map/partner-types.ts` (TS types)
- [ ] Task 5: Create `src/features/map/partner-actions.ts` (registerPartner, verifyPartner, approvePartner, suspendPartner, getVerifiedSafePoints, getPartnerById)
- [ ] Task 6: Add verified safe point seed data to `src/features/map/seedData.ts`

### Checkpoint: Server actions
- [ ] pnpm typecheck passes
- [ ] pnpm test passes (existing tests still green)

### Phase 3: Client UI (registration + admin approval + map integration)
- [ ] Task 7: Create partner registration page + form component (`/partner-register`)
- [ ] Task 8: Create admin partners approval page/component
- [ ] Task 9: Integrate verified safe points into explore map page + ResourceCard badge
- [ ] Task 10: Add AppShell nav entry for partner registration

### Checkpoint: UI
- [ ] pnpm typecheck passes

### Phase 4: Tests + i18n + final verification
- [ ] Task 11: Add i18n strings (bn/hi/en) to new UI components
- [ ] Task 12: Create `tests/unit/partner-safe-points.test.ts`
- [ ] Task 13: Run pnpm typecheck + pnpm test, fix any failures

### Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] Ready for review

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| PostGIS not available in test env | High | Server actions use Supabase RPC with try/catch fallback to mock data; tests exercise mock path |
| database.types.ts out of sync with migration | Medium | Add new tables to types manually to match migration exactly |
| Mock store not reset between tests | Medium | Export `__resetMockPartners` test helper, call in beforeEach |

## Open Questions
- None; proceeding with plan above.