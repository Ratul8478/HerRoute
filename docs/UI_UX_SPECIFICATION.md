# HerRoute — UI/UX Design System, Design Tokens & Screen Specifications

**Project:** HerRoute — India-first Women-First Travel Safety & Intelligence Platform  
**Target Viewports:** Mobile (360px - 430px, primary), Tablet (768px - 1024px), Desktop (1280px+)  
**Design Philosophy:** Empowering, calm, authoritative, high-contrast, accessible (WCAG 2.1 AA)  
**Document Status:** Approved Design System & Screen Specifications  

---

## 1. Visual Design System & Design Tokens

### 1.1 Color Palette & Semantic Tokens
To avoid inducing anxiety while maintaining immediate visual hierarchy during urgent situations, HerRoute employs a calibrated palette:

```css
:root {
  /* Surface & Neutrals */
  --background: #090D16;          /* Deep Obsidian Night */
  --surface: #111827;             /* Slate 900 Card Surface */
  --surface-raised: #1F2937;      /* Slate 800 Interactive/Hover */
  --surface-border: #374151;      /* Slate 700 Structural Divider */
  
  /* Text & Typography */
  --text-primary: #F9FAFB;        /* Gray 50 High Contrast Text */
  --text-secondary: #9CA3AF;      /* Gray 400 Explanatory / Meta */
  --text-muted: #6B7280;          /* Gray 500 Subtle Captions */

  /* Brand & Empowering Accents */
  --brand-primary: #BE123C;       /* Rose 700 - Warm, Empowering Primary */
  --brand-primary-hover: #E11D48; /* Rose 600 - Active State */
  --brand-glow: rgba(190, 18, 60, 0.2);

  /* Semantic Feedback & Safety Status */
  --safety-safe: #059669;         /* Emerald 600 - Verified Safe Haven */
  --safety-safe-bg: #064E3B;      /* Emerald 900/30 */
  --safety-warning: #D97706;      /* Amber 600 - Caution / Low Lighting */
  --safety-warning-bg: #78350F;    /* Amber 900/30 */
  --safety-alert: #DC2626;        /* Red 600 - Harassment / Incident Alert */
  --safety-alert-bg: #7F1D1D;      /* Red 900/30 */

  /* Interactive Radius & Shadows */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;
  --shadow-card: 0 4px 20px -2px rgba(0, 0, 0, 0.5);
  --shadow-emergency: 0 0 30px rgba(190, 18, 60, 0.4);
}
```

### 1.2 Typography Hierarchy
* **Primary Sans:** `Plus Jakarta Sans`, system-ui, sans-serif (High legibility at small sizes, optimal for Indian multilingual context).
* **Display / Editorial:** `Playfair Display`, serif (Used sparingly for destination hero banners to evoke wanderlust and quality).

| Style Token | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| **Display 1** | 32px / 40px (2rem) | Bold (700) | Landing Hero, Destination Title |
| **Heading 1** | 24px / 32px (1.5rem) | SemiBold (600) | Screen Headers, Emergency Hub Header |
| **Heading 2** | 20px / 28px (1.25rem)| SemiBold (600) | Section Headers, Card Groups |
| **Subhead** | 16px / 24px (1rem) | Medium (500) | Form Labels, Card Titles |
| **Body Large** | 16px / 24px (1rem) | Regular (400) | Primary narrative, Report descriptions |
| **Body Small** | 14px / 20px (0.875rem)| Regular (400)| Supporting text, timestamps |
| **Caption** | 12px / 16px (0.75rem)| Medium (500) | Badges, legal disclaimers, map labels |

---

## 2. Navigation Architecture

### 2.1 Mobile Viewport (< 768px)
* **Bottom Navigation Bar (Fixed):**
  1. 🗺️ **Explore:** `/destinations` (Interactive Map, City Safety Intel)
  2. ✈️ **Trips:** `/trips` (Itinerary, Stops, Sharing)
  3. ⏱️ **Check-In:** `/check-ins` (Prominent Center Action: 1-Tap "I'm Safe")
  4. 🚨 **Emergency:** `/emergency` (112 Shortcut, Nearby Police/Hospitals)
  5. 👤 **Profile:** `/profile` (Trusted Contacts, DPDP Consents, Settings)
* **Top App Bar:** Context title, offline badge indicator (if network lost), and user notification bell.

### 2.2 Desktop / Tablet Viewport (≥ 768px)
* **Top Header (Sticky):** Brand logo, Destination search bar with autocomplete, Navigation links (`Destinations`, `Trips`, `Check-Ins`, `Emergency Hub`, `Community Reports`), and User Profile Menu.
* **Header Quick-Emergency Trigger:** Instant red-bordered button to open the Emergency Hub modal from any view.

---

## 3. Screen Specifications for P0 Modules

### Screen 1: Public Landing & Safety Disclosure (`/(public)/page.tsx`)
* **Purpose:** Educate prospective travelers, showcase verified safety intelligence, and transparently declare platform boundaries.
* **Layout Structure:**
  * **Hero Section:** Headline: *"Travel India with Clarity, Confidence & Trusted Companions."* CTA: *"Plan a Safe Trip"* & *"Explore Safety Intel"*.
  * **Transparency Notice Banner:** Clear statement: *"HerRoute provides objective travel safety intelligence and check-in workflows. We are not an emergency dispatch agency."*
  * **City Spotlight Bento Grid:** Live cards for Jaipur, Bengaluru, Mumbai showing verified local resources and recent community updates.
  * **How Check-Ins Work:** 3-step visual illustration (Schedule -> 1-Tap Confirm -> Auto-Alert on Miss).
  * **Footer:** Privacy policy, DPDP rights, disclaimer, and 24/7 National Emergency directory links.

### Screen 2: Authentication Screens (`/(auth)/login`, `/register`)
* **Purpose:** Secure, accessible onboarding with DPDP consent capture.
* **Elements:**
  * Clean card with Email/Password fields and Google 1-Tap OAuth button.
  * **Registration Consent Checkbox:** Explicit unchecked box: *"I agree to HerRoute's Terms and consent to processing my contact data for safety notifications under the India DPDP Act."*
  * Form validation feedback via React Hook Form + Zod (e.g. password strength indicators).

### Screen 3: Traveler Dashboard (`/(dashboard)/dashboard/page.tsx`)
* **Purpose:** The traveler's daily control center.
* **Elements:**
  * **Active Trip Banner:** Shows current trip (e.g. *"Weekend in Jaipur — Day 2"*), destination weather, and next scheduled check-in.
  * **Next Check-In Widget:** Prominent card with countdown timer (e.g. *"Next check-in in 2h 45m (21:00 IST)"*) and a large **"I'm Safe"** button.
  * **Quick Emergency Shortcuts:** 1-tap card dialing 112 with distance to nearest police station.
  * **Recent Safety Updates:** Feed of verified reports within 15 km of current location.

### Screen 4: Destination Explorer & Safety Map (`/(dashboard)/destinations/page.tsx`)
* **Purpose:** Search and explore Indian cities with verified safety overlays.
* **Elements:**
  * Full-width or split MapLibre interactive map container.
  * **Filter Pills:** `All`, `Police Stations (Women Desks)`, `24/7 Hospitals`, `Well-Lit Corridors`, `Community Reports`.
  * **Destination Info Panel:** Sourced safety summary, emergency helplines for that specific state, and crowd-sourced tips with confidence badges (`High Confidence (5+ Sources)`, `Community Verified`).

### Screen 5: Trip Planner & Stops Manager (`/(dashboard)/trips/page.tsx`)
* **Purpose:** Create and manage travel itineraries with safety checkpoints.
* **Elements:**
  * **Trip Card List:** Grouped by `Active`, `Upcoming`, and `Past`.
  * **Trip Creation Modal:** Title, Destination, Dates, and optional travel notes.
  * **Trip Detail View:** Timeline of stops with arrival/departure dates, lodging address, and linked check-in schedule.
  * **Share Trip Button:** Generates scoped, revocable link with permission toggles (e.g. *"Allow viewing live location: ON/OFF"*).

### Screen 6: Trusted Contacts Manager (`/(dashboard)/trusted-contacts/page.tsx`)
* **Purpose:** Manage up to 5 emergency contacts who receive check-in alerts.
* **Elements:**
  * **Contact Cards:** Name, Relationship (Mother, Sister, Partner, Friend), Phone (`+91`), Notification preferences (SMS, Email).
  * **Add Contact Modal:** Validates standard 10-digit Indian phone numbers with `+91` normalizer.
  * **Notice Card:** Explains that contacts will be notified via SMS/Email only if a check-in is missed.

### Screen 7: Check-In Hub & 1-Tap Safe Action (`/(dashboard)/check-ins/page.tsx`)
* **Purpose:** Manage scheduled check-ins and confirm safety.
* **Elements:**
  * **Schedule Builder:** Select time (e.g., 21:00 daily), grace period (15m, 30m, 60m), and linked trip.
  * **"I'm Safe" Confirmation Dialog:**
    * Large 64px tap target button with subtle pulse animation.
    * Optional text input: *"Add quick note for contacts (e.g., Back at hotel safely)"*.
    * Optional toggle: *"Include my current neighborhood location"*.
    * Instant visual feedback: Emerald checkmark with toast: *"Check-in recorded! Your trusted contacts have been reassured."*

### Screen 8: Emergency Hub (`/(dashboard)/emergency/page.tsx`)
* **Purpose:** Mission-critical emergency assistance shortcuts.
* **Elements:**
  * **Crucial Notice:** *"Tapping a helpline directly opens your phone's dialer. HerRoute does not dispatch emergency units directly."*
  * **Emergency Helpline Grid (Prominent Tap Targets):**
    * **112** (National All-in-One Emergency) — Red Rose Card
    * **1090** (Women Power Line) — Purple Card
    * **181** (Women in Distress Helpline) — Blue Card
    * **139** (Railway Protection Force / Train Emergency) — Orange Card
  * **Nearest Verified Safe Spots (GPS-driven):** Cards showing closest Police Station and 24/7 Hospital with distance in km, exact address, and direct phone link.

### Screen 9: Community Safety Report Submission (`/(dashboard)/safety-reports/new`)
* **Purpose:** Submit ground observations to protect other women travelers.
* **Elements:**
  * **Category Selector:** Poor Lighting, Harassment Alert, Safe Haven, Transit Tip, General Hazard.
  * **Severity Slider:** 1 (Minor inconvenience) to 5 (Immediate danger).
  * **Location Selector:** Pinpoint on map with clear privacy reassurance: *"Your exact coordinates will be fuzzed to ~500m to protect your privacy."*
  * **Evidence Upload:** Drag-and-drop box for photo with automatic EXIF coordinate stripping.

### Screen 10: Admin Moderation Console (`/admin/dashboard`)
* **Purpose:** Review community submissions and audit safety data.
* **Elements:**
  * **Pending Queue:** List of unverified reports with submitted photo preview, fuzzed coordinates, and author history.
  * **Action Controls:** `Approve`, `Reject`, `Quarantine` with mandatory reason text.
  * **Audit Log Viewer:** Read-only log of all moderation and administrative actions.

---

## 4. State Matrix for Every Screen

Every view in HerRoute strictly implements the 5 essential states:

```
+-------------------------------------------------------------------------------+
|                             STANDARD STATE MATRIX                             |
+-------------------+-----------------------------------------------------------+
| State             | UI Representation & Behavioral Guardrail                  |
+-------------------+-----------------------------------------------------------+
| **1. Loading**    | Tailwind skeleton loaders matching exact layout height.   |
|                   | No full-page blocking spinners.                           |
+-------------------+-----------------------------------------------------------+
| **2. Empty**      | Warm, contextual illustration + clear primary CTA.        |
|                   | E.g.: "No trips planned yet. Plan your first safe trip."  |
+-------------------+-----------------------------------------------------------+
| **3. Error**      | Informative error boundary with retry button.             |
|                   | Never display raw SQL or cryptic error codes.             |
+-------------------+-----------------------------------------------------------+
| **4. Permission** | Clear explanation why GPS or notification permission      |
|    **Denied**     | is needed, with manual fallback (e.g. manual city search).|
+-------------------+-----------------------------------------------------------+
| **5. Offline**    | Top Amber Banner: "You are offline. Showing cached       |
|                   | emergency numbers and saved itineraries."                 |
+-------------------+-----------------------------------------------------------+
```
