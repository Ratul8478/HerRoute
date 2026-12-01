# HerRoute Offline-First Safety Architecture

## 1. Problem Statement
Women traveling across India (railways, highways, rural stretches, metro tunnels, basements) frequently experience zero mobile data or intermittent 2G/3G connectivity. Previously, critical safety flows in HerRoute failed offline because:
- `EmergencySosSender` and `NearestStationsList` depended on Next.js Server Actions (`Next-Action` RPC), which fail without internet.
- `public/sw.js` precached `/trip-dossier` (a protected route returning 307 to `/login` when unauthenticated), risking `cache.addAll()` failure during Service Worker installation.
- `/offline` lacked personal Trusted Contacts, Medical Profile, Deterrent Toolkit (Siren, Fake Call, Stealth Disguise), Nearest Safe Hubs, and an offline action queue.

## 2. Design Principles (Karpathy + Gravitas)
1. **Zero-Server Critical Path**: SOS message generation, `tel:`/`sms:` URI construction, GPS acquisition, Haversine nearest-station lookup, Audio Siren, Fake Call, and Stealth Disguise run 100% client-side with zero network calls.
2. **Security Boundary Preserved**: Service Worker Cache Storage (`sw.js`) NEVER caches authenticated/PII routes (`SENSITIVE_PREFIXES`) or auth cookies/tokens. Personal emergency-readiness data (Trusted Contacts' names/phones, Medical Card, Last Known GPS, Active Trip summary) lives strictly in browser **IndexedDB** (`herroute-offline-vault`).
3. **Graceful Degradation + Auto-Sync**: Check-in confirmations and incident reports submitted offline are queued in IndexedDB (`outbox` store) with timestamps and GPS coordinates, and automatically flushed when `navigator.onLine` returns.
4. **Simplicity First**: Native `indexedDB` wrapper (no external dependencies) with clean `localStorage` fallback for environments where IndexedDB is restricted.

## 3. System Architecture

```
+-------------------------------------------------------------------+
|                        Browser / PWA Client                       |
|                                                                   |
|  +------------------+    +-------------------------------------+  |
|  | public/sw.js     |    | IndexedDB: herroute-offline-vault   |  |
|  | - Safe precache  |    | - vault_data: contacts, medical,    |  |
|  |   (per-URL check)|    |   lastGps, activeTrip               |  |
|  | - Static cache   |    | - outbox: queued check-ins/reports  |  |
|  +--------+---------+    +------------------+------------------+  |
|           |                                 |                     |
|           v                                 v                     |
|  +-------------------------------------------------------------+  |
|  | Offline Core (src/lib/offline/)                             |  |
|  | - sos.ts: Client-side SOS builder + sms:/wa.me URI          |  |
|  | - vault.ts: Read/write Trusted Contacts, Medical, GPS       |  |
|  | - outbox.ts: Queue & flush offline check-ins / reports      |  |
|  +-------------------------------------------------------------+  |
|           |                                 |                     |
|           v                                 v                     |
|  +----------------------+    +---------------------------------+  |
|  | /offline Hub         |    | AppShell + Online Components    |  |
|  | - 1-tap 112/1090/181 |    | - OfflineStatusBanner           |  |
|  | - Smart SMS SOS      |    | - Auto-sync on 'online' event   |  |
|  | - Siren/FakeCall/Mask|    | - EmergencySosSender (fallback) |  |
|  | - Nearest Safe Hubs  |    | - NearestStationsList (fallback)|  |
|  | - Offline Outbox     |    +---------------------------------+  |
|  +----------------------+                                         |
+-------------------------------------------------------------------+
```

## 4. Verification Criteria
- `src/lib/offline/sos.ts`, `vault.ts`, `outbox.ts` pass unit tests in `tests/unit/offline_vault.test.ts`.
- `public/sw.js` precaches only public, non-redirecting URLs and handles per-URL failures gracefully.
- `EmergencySosSender` and `NearestStationsList` succeed when offline (no server action required).
- `pnpm typecheck`, `pnpm test`, and `pnpm build` pass with zero errors.
- `graphify-out/` is updated so any IDE/agent can query the offline architecture.
