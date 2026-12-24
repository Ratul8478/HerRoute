# SafeHer Travel (HerRoute) — Site Constitution

## 1. Core Identity
- **Project Name:** SafeHer Travel (HerRoute)
- **Stitch Project ID:** `6948824302778902276`
- **Mission:** Provide an effortless, Kolkata & West Bengal-first (with Pan-India coverage) women's travel safety companion featuring 1-tap SOS, live safe-zone mapping, trusted circle check-ins, and an offline pocket safety card.
- **Target Audience:** Women travelers across Kolkata, West Bengal, and India—including solo commuters, students, first-time smartphone users, and daily transit riders.
- **Voice:** Calm, trustworthy, non-alarmist, crystal-clear, and accessible in `বাংলা`, `हिन्दी`, and `English`.

## 2. Visual Language
- **Primary Vibe:** Editorial Minimalism ("Silk & Slate")
- **Secondary Vibe:** Soft Tactility (warm alabaster surfaces, hairline borders, diffused slate shadows)
- **Tertiary Vibe:** Accessible 1-Tap Utility (high-contrast large touch targets, voice-guided Easy Mode)

## 3. Architecture & File Structure
- **Stitch Staging:** `.stitch/designs/{page}.html` and `.stitch/designs/{page}.png`
- **Static Preview Output:** `site/public/{page}.html`
- **Next.js Production App:** `src/app/` (integrated reference)
- **Navigation Strategy:** Top sticky header (`HerRoute` mark, `112` quick-dial pill, language switcher) + bottom floating 5-tab mobile dock (`Home`, `Map`, `SOS` elevated center button, `Travel`, `Account`).

## 4. Live Sitemap
- [x] `home.html` — Mobile-first Safe Travel Home (Kolkata/West Bengal default, Easy Mode 1-tap grid, Listen voice toggle, `বাংলা / हिन्दी / EN`, Safe Zone status, 5-tab floating dock with prominent center SOS)
- [x] `explore.html` — Kolkata & West Bengal Live Safety Map (current GPS lock, nearest Police Desk / 24/7 Hospital / Safe Point cards, radius filter)
- [ ] `emergency.html` — 112 SOS & GPS Location Dispatch (one-tap nearest Police/Hospital/Family share, photo evidence snapshot, deterrent utilities)
- [ ] `trip-dossier.html` — Digital Pocket Safety Card (non-PAN SafeHer ID card with QR, emergency contacts, blood group, quick print/offline access)
- [ ] `journey.html` — Active Ride & Arrival Check-In Tracker (live cab/auto/metro route share & 1-tap "I Am Safe" check-in)

## 5. Roadmap (Backlog)
### High Priority
- Build `home.html` mobile safety home screen with Kolkata Safe Zone status, `বাংলা / हिन्दी / EN` switcher, Easy Mode 4-tile grid, and elevated center SOS dock.
- Build `explore.html` live safety map centered on user's current Kolkata location with 2km/5km/10km safe-point filters.
- Build `emergency.html` SOS dispatch view with automatic nearest Police, Hospital, and Family alert preview.

### Medium Priority
- Build `trip-dossier.html` digital pocket safety card view.
- Build `journey.html` live ride & check-in tracker.

### Low Priority
- Desktop landing atlas (`index.html`) matching the Stitch "Silk & Slate" system.

## 6. Creative Freedom
- Offline Mesh / Low-Signal Mode status card for Kolkata Metro & suburban rail dead zones.
- Trusted Guardian Circle quick-call drawer.
