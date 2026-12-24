# Design System: SafeHer Travel (HerRoute)
**Project ID:** `6948824302778902276`
**Design System Asset:** `assets/ce9842788a31442894218559b3939f97`

## 1. Visual Theme & Atmosphere
HerRoute (SafeHer Travel) uses a calm, editorial **"Silk & Slate"** aesthetic—combining the composed authority of a modern editorial publication with the clarity and immediacy needed for personal safety and navigation across Kolkata, West Bengal, and India. The mood is calm confidence, grounded trust, and quiet empowerment—never alarmist or cluttered.

## 2. Color Palette & Roles
- **Warm Alabaster (`#FAF8F5`)**: Primary canvas background for calm, low-glare reading.
- **Soft Sand (`#F3EFEA`)**: Recessed container, filter chip, and secondary button surface.
- **Crisp White (`#FFFFFF`)**: Elevated card and floating panel surface.
- **Midnight Slate (`#161B26`)**: Primary ink, headings, and active filter fill.
- **Secondary Ink (`#5A6475`)**: Supporting metadata, timestamps, and placeholders.
- **Hairline Sand (`#E6E1D8`)**: `1px` crisp card borders and list dividers.
- **Terracotta Rose (`#C84B59`)**: Primary action accent and Quick SOS 112 trigger.
- **Sage Teal (`#2A7B6F`)**: Verified Safe Route badges, Safe Zone status, and check-in confirmation (`rgba(42, 123, 111, 0.12)` tint).

## 3. Typography Rules
- **Headlines:** `Manrope` (SemiBold 600 / Bold 700, tight `-0.015em` to `-0.02em` tracking).
- **Body & Labels:** `Plus Jakarta Sans` (Regular 400 for body, SemiBold 600 for pill labels and chips).

## 4. Component Stylings
- **Buttons:** Full-pill (`9999px`) with `12px 24px` padding. Primary & Quick SOS use Terracotta Rose (`#C84B59`) with Crisp White text; Secondary uses Soft Sand (`#F3EFEA`) with Midnight Slate text.
- **Trust Badges & Chips:** Full-pill (`9999px`) with `6px 12px` padding. Verified Safe Route uses Sage Teal tint (`rgba(42, 123, 111, 0.12)`) and `#2A7B6F` text with a shield/check icon.
- **Cards:** Crisp White (`#FFFFFF`) background, `1px solid #E6E1D8` border, `20px` (`rounded-2xl`) radius, `20px`–`24px` padding, and diffused Midnight Slate ambient shadow (`0 8px 24px -4px rgba(22, 27, 38, 0.06)`).
- **Inputs:** Soft Sand (`#F3EFEA`) background, `12px` radius, transitioning to `1px solid #161B26` on focus.

## 5. Layout Principles
- Mobile-first 4-column fluid grid (`16px` gutters, `20px` outer margins) scaling to 8-column tablet and 12-column (`1280px` max) desktop.
- Generous breathing room with clear hierarchy so one-tap emergency actions and voice-guided Easy Mode controls are effortless for any user.

## 6. Design System Notes for Stitch Generation
- **Palette:** Warm Alabaster (`#FAF8F5`) background, Crisp White (`#FFFFFF`) cards with `1px solid #E6E1D8` borders, Soft Sand (`#F3EFEA`) secondary surfaces, Midnight Slate (`#161B26`) primary text, Secondary Ink (`#5A6475`) muted text, Terracotta Rose (`#C84B59`) primary/SOS accent, Sage Teal (`#2A7B6F`) safe-zone/verified badge accent.
- **Typography:** `Manrope` bold headings, `Plus Jakarta Sans` clean body and pill labels.
- **Geometry & Depth:** Full-pill (`9999px`) buttons and status chips, `20px` rounded cards with whisper-soft Midnight Slate shadow (`rgba(22, 27, 38, 0.06)`).
- **Style:** Editorial Minimalism ("Silk & Slate"), high contrast, calm and accessible 1-tap controls, Kolkata & West Bengal default context, multilingual (`বাংলা`, `हिन्दी`, `EN`).
