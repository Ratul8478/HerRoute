---
page: emergency
---
Mobile-first 112 SOS & Live GPS Dispatch screen for HerRoute (SafeHer Travel), enabling instant 1-tap emergency alerts with automatic live location sharing to the nearest Kolkata Police Station, 24/7 Hospital, and trusted family contacts.

**DESIGN SYSTEM (REQUIRED):**
- **Palette:** Warm Alabaster (`#FAF8F5`) background, Crisp White (`#FFFFFF`) cards with `1px solid #E6E1D8` borders, Soft Sand (`#F3EFEA`) secondary surfaces, Midnight Slate (`#161B26`) primary text, Secondary Ink (`#5A6475`) muted text, Terracotta Rose (`#C84B59`) primary/SOS accent, Sage Teal (`#2A7B6F`) safe-zone/verified badge accent.
- **Typography:** `Manrope` bold headings, `Plus Jakarta Sans` clean body and pill labels.
- **Geometry & Depth:** Full-pill (`9999px`) buttons and status chips, `20px` rounded cards with whisper-soft Midnight Slate shadow (`rgba(22, 27, 38, 0.06)`).
- **Style:** Editorial Minimalism ("Silk & Slate"), high contrast, calm and accessible 1-tap controls, Kolkata & West Bengal default context, multilingual (`বাংলা`, `हिन्दी`, `EN`).

**Page Structure:**
1. Top compact header with back link to `home.html`, live GPS coordinate pill ("GPS Locked · Park Street, Kolkata"), and Terracotta Rose (`#C84B59`) "Call 112 Now" button.
2. Primary SOS GPS Dispatch card showing formatted emergency alert text with live Google Maps link, accuracy badge, and 1-tap action buttons ("Send Alert to Police, Hospital & Family", "Send WhatsApp", "Send SMS", "Capture Photo Evidence").
3. Auto-Resolved Dispatch Targets card listing nearest Police Desk (`Park Street PS • 350m`), nearest 24/7 Medical (`Nightingale / SSKM • 600m`), and Trusted Family Circle with instant ready-to-dispatch status chips.
4. Personal Deterrent Utilities card (loud audio alarm toggle, simulated family/police call, and instant screen disguise).
5. Floating bottom 5-tab navigation dock ("Home" linking to `home.html`, "Map" linking to `explore.html`, oversized elevated circular red "SOS" active center button, "Travel", "Account").
