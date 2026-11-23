# HerRoute — Product Requirements Document (PRD)

**Project:** HerRoute  
**Tagline:** India-first Women-First Travel Safety & Intelligence Platform  
**Target Market:** India (All States & Union Territories, starting with major solo travel corridors like Rajasthan, Karnataka, Maharashtra, Himachal Pradesh, Kerala, Goa)  
**Primary Users:** Adult women (18+) traveling solo, in groups, or for business  
**Platform:** Responsive Web Application + Progressive Web App (PWA)  
**Budget & Constraints:** Solo founder, ₹0 initial budget (free-tier first architecture)

---

## 1. Problem Statement

Women traveling in India face unique systemic safety and logistics friction:
1. **Lack of Objective Ground Reality:** Travel recommendations are often generic, marketing-driven, or superficial. Information about street lighting, area temperament after dusk, presence of all-women assistance kiosks, or harassment hotspots is fragmented across social forums or word-of-mouth.
2. **False Sense of Emergency Security:** Existing apps often feature panic buttons that fail during network outages or mislead users into believing that police or rescue squads have been dispatched when only an automated SMS was queued.
3. **Check-In Anxiety for Family & Solo Travelers:** Constant messaging to reassure loved ones disrupts travel experiences. Travelers need scheduled, low-friction check-ins that automatically notify trusted contacts only when a schedule is genuinely missed.
4. **Privacy & Identity Leak Concerns:** Women are frequently hesitant to post safety reports publicly or share their exact location because it might expose their real-time hotel, room, or travel itinerary.

---

## 2. Product Vision & Non-Goals

### Vision
HerRoute provides evidence-based safety intelligence, scheduled trip check-in verification, verified emergency contact shortcuts, and private travel planning tools tailored specifically for women traveling in India.

### Non-Goals & Critical Disclaimers
* **HerRoute is NOT an emergency response organization.**
* **HerRoute does NOT guarantee rescue, police intervention, or dispatch.**
* **HerRoute does NOT rate any area as "100% safe" or guarantee complete safety.**
* SOS shortcuts and missed check-ins are operational alert triggers to user-configured trusted contacts and direct dial shortcuts to national emergency numbers (e.g. 112, 1090), never proof of government or police response.

---

## 3. User Personas

| Persona | Demographics | Core Need | Key Feature Utilized |
| :--- | :--- | :--- | :--- |
| **Aarohi (First-Time Solo Explorer)** | 23, Software Engineer, Bengaluru | Planning her first solo weekend trip to Jaipur; anxious about night transit from railway station to hostel. | Destination Safety Intel, Safe Transit Corridors, Verified Local Resources. |
| **Pooja (Frequent Corporate Traveler)** | 31, Management Consultant, Mumbai | Travels weekly to tier-2 cities; needs low-friction reassurance for family without constant texting. | Scheduled Trip Check-ins, Trusted Contact auto-alerts, Itinerary Sharing. |
| **Simran & Neha (Group Vacationers)** | 27 & 28, Delhi | Group backpacking trip to Himachal Pradesh; want to share route updates and report poorly lit areas to help other women. | Community Safety Reports, Offline-ready Emergency Hub. |

---

## 4. Product Modules & Priorities

### P0 — Core MVP Modules

#### 4.1 Authentication & RBAC
* Secure registration and login via Email/Password and Google OAuth (powered by Supabase Auth).
* Password reset and session persistence with secure HTTP-only cookies.
* Role-Aware Access Control (RBAC): `user`, `moderator`, `admin`.

#### 4.2 User Profile & DPDP Consent Management
* Basic traveler profile (display name, emergency bio, city).
* DPDP Act compliance: Explicit, granular opt-in consent logs (`user_consents`) with purpose codes.
* One-click consent withdrawal and account/data erasure request workflow (`deletion_requests`).
* Strict privacy: No Aadhaar or biometric data collected.

#### 4.3 Safety Intelligence
* City and neighborhood profiles with verifiable context.
* Sourced safety reports: Every community tip must include source attribution, timestamp, confidence level, and category.
* Categorization: Street lighting, transit safety, harassment warnings, verified female-friendly accommodations, 24/7 commercial activity.
* Strict prohibition against fabricated algorithm ratings.

#### 4.4 Destination Safety Map
* MapLibre GL interactive vector/raster map powered by OpenStreetMap data.
* Pinpoints for verified local resources: 24/7 hospitals, police stations, all-women help desks (`One Stop Centers - Sakhi`), well-lit transport hubs.
* Location search with autocomplete.

#### 4.5 Trip Management
* Create, view, update, and archive trips.
* Itinerary planning: Destination, start date, end date, transit stops (`trip_stops`).
* Scoped sharing token generation for trusted contacts.

#### 4.6 Trusted Contacts
* Add, manage, and verify up to 5 trusted emergency contacts (name, relationship, phone number, email).
* Consent-based contact verification and notification settings.

#### 4.7 Trip Check-Ins & Missed-Check-in Workflow
* Configurable check-in schedules (e.g., arrival check-in, nightly check-in at 21:00 with a 30-minute grace period).
* 1-Tap "I'm Safe" confirmation.
* Automated escalation: If grace period elapses without check-in, background worker dispatches alert notifications with the trip plan link to authorized trusted contacts.

#### 4.8 Emergency Hub
* 1-Tap call shortcuts to national helplines:
  * **112:** National Emergency Support System (All-in-one).
  * **1090:** Women Power Line.
  * **181:** Women Helpline (Domestic Abuse / Distress).
  * **139:** Indian Railways Passenger Helpline / RPF.
  * **108:** Medical Emergency Ambulance.
* GPS-to-nearest verified police station and hospital lookup via PostGIS spatial distance calculations.

#### 4.9 Safety Report Submission & Community Moderation
* Submit ground safety observations with optional evidence upload (photos/documents).
* Spatial coordinates fuzzed/generalized to protect traveler's exact room/hotel location.
* Flagging mechanism for community members to dispute inaccurate reports.

#### 4.10 Admin & Moderation Console
* Review queue for pending community reports and uploaded evidence.
* Report approve, reject, or quarantine actions with immutable audit logging.
* Management of verified local resources and emergency directories.

---

### P1 — Post-MVP Validation Modules
* **PWA Offline Mode:** Service Worker caching essential emergency numbers, offline safety checklists, and saved itineraries.
* **Trip Pass / Premium Subscriptions:** Experiments with Razorpay integration for advanced automated SMS relay or concierge support.

### P2 — Future Expansion Modules
* Verified female companion / homestay directory.
* AI-assisted summary of verified government travel advisories with strict hallucination safeguards.
* Native mobile applications (Android / iOS).

---

## 5. Success Metrics (KPIs)

1. **Check-In Completion Rate:** >92% of scheduled check-ins confirmed safe without accidental false alarms.
2. **Community Verification Index:** >80% of submitted safety reports reviewed by moderators within 12 hours.
3. **Page Load Performance:** First Contentful Paint (FCP) < 1.2s on standard Indian 4G mobile connections.
4. **Zero Security & Data Leak Incidents:** 100% compliance with RLS authorization; zero exposure of private itineraries.
