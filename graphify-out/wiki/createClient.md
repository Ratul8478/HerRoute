# createClient

> 24 nodes

## Key Concepts

- **createClient()** (49 connections) — `src/lib/supabase/server.ts`
- **admin/actions.ts** (40 connections) — `src/features/admin/actions.ts`
- **admin.test.ts** (11 connections) — `tests/unit/admin.test.ts`
- **performModerationActionAction()** (10 connections) — `src/features/admin/actions.ts`
- **checkUserRoleAction()** (8 connections) — `src/features/admin/actions.ts`
- **getAdminOverviewStatsAction()** (8 connections) — `src/features/admin/actions.ts`
- **getAuditLogsAction()** (8 connections) — `src/features/admin/actions.ts`
- **admin/schemas.ts** (8 connections) — `src/features/admin/schemas.ts`
- **getModerationQueueAction()** (7 connections) — `src/features/admin/actions.ts`
- **ensureAdminOrModerator()** (6 connections) — `src/features/admin/actions.ts`
- **AdminConsolePage()** (5 connections) — `src/app/admin/page.tsx`
- **getAllReportsForModerationAction()** (5 connections) — `src/features/reports/actions.ts`
- **updateReportStatusByModerator()** (4 connections) — `src/features/reports/actions.ts`
- **recordAuditLogAction()** (3 connections) — `src/features/admin/actions.ts`
- **__resetMockModeration()** (3 connections) — `src/features/admin/actions.ts`
- **GetAuditLogsQueryInput** (2 connections) — `src/features/admin/schemas.ts`
- **GetModerationQueueQueryInput** (2 connections) — `src/features/admin/schemas.ts`
- **PerformModerationInput** (2 connections) — `src/features/admin/schemas.ts`
- **ModerationRecord** (2 connections) — `src/features/admin/types.ts`
- **getAuditLogsQuerySchema** (2 connections) — `src/features/admin/schemas.ts`
- **getModerationQueueQuerySchema** (2 connections) — `src/features/admin/schemas.ts`
- **performModerationSchema** (2 connections) — `src/features/admin/schemas.ts`
- **mockAuditLogsStore** (1 connections) — `src/features/admin/actions.ts`
- **mockModerationStore** (1 connections) — `src/features/admin/actions.ts`

## Relationships

- [reports/actions.ts](reports-actions.ts.md) (17 shared connections)
- [admin/page.tsx](admin-page.tsx.md) (15 shared connections)
- [auth/actions.ts](auth-actions.ts.md) (11 shared connections)
- [contacts/actions.ts](contacts-actions.ts.md) (8 shared connections)
- [profile/actions.ts](profile-actions.ts.md) (8 shared connections)
- [trips/actions.ts](trips-actions.ts.md) (7 shared connections)
- [react](react.md) (6 shared connections)
- [getAuthenticatedUser](getAuthenticatedUser.md) (5 shared connections)
- [map/actions.ts](map-actions.ts.md) (5 shared connections)
- [next](next.md) (1 shared connections)
- [database.types.ts](database.types.ts.md) (1 shared connections)
- [trips/types.ts](trips-types.ts.md) (1 shared connections)

## Source Files

- `src/app/admin/page.tsx`
- `src/features/admin/actions.ts`
- `src/features/admin/schemas.ts`
- `src/features/admin/types.ts`
- `src/features/reports/actions.ts`
- `src/lib/supabase/server.ts`
- `tests/unit/admin.test.ts`

## Audit Trail

- EXTRACTED: 138 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*