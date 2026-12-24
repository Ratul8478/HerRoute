# Feature 05: Verified Safe Points Network — Task List

## Phase 1: Foundation (database + types)
- [ ] Task 1: Create migration `0007_partner_safe_points_network.sql` (up + down)
- [ ] Task 2: Update `src/types/database.types.ts` with new tables + extended local_resources

### Checkpoint: Foundation
- [ ] pnpm typecheck passes

## Phase 2: Server actions + validation + seed data
- [ ] Task 3: Create `src/features/map/partner-schemas.ts` (zod schemas)
- [ ] Task 4: Create `src/features/map/partner-types.ts` (TS types)
- [ ] Task 5: Create `src/features/map/partner-actions.ts` (server actions)
- [ ] Task 6: Add verified safe point seed data to `src/features/map/seedData.ts`

### Checkpoint: Server actions
- [ ] pnpm typecheck passes
- [ ] pnpm test passes (existing tests still green)

## Phase 3: Client UI (registration + admin approval + map integration)
- [ ] Task 7: Create partner registration page + form component (`/partner-register`)
- [ ] Task 8: Create admin partners approval page/component
- [ ] Task 9: Integrate verified safe points into explore map page + ResourceCard badge
- [ ] Task 10: Add AppShell nav entry for partner registration

### Checkpoint: UI
- [ ] pnpm typecheck passes

## Phase 4: Tests + i18n + final verification
- [ ] Task 11: Add i18n strings (bn/hi/en) to new UI components
- [ ] Task 12: Create `tests/unit/partner-safe-points.test.ts`
- [ ] Task 13: Run pnpm typecheck + pnpm test, fix any failures

### Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] Ready for review
