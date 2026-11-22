# SafeHer Travel 🛡️✈️

A safety-first women's travel platform for India built with modern Android (Jetpack Compose, Kotlin), Firebase, and Google Gemini AI, developed with **Antigravity**.

---

## 🌟 Key Features

- **🚨 3-Second Hold SOS:** Instant emergency trigger with haptic feedback, audible siren, and automatic location broadcast.
- **📍 Live Check-ins:** Proactive timer-based check-ins that alert trusted emergency contacts if missed.
- **🗺️ Safe Route Navigation:**
  - Dual map engines: 100% free **OpenStreetMap / OSRM** + optional **Google Maps Platform**.
  - Route safety scoring, lighting analysis, and verified safe havens (police stations, hospitals, 24/7 transit hubs).
- **👥 Vetted Companions & Trips:** Connect with verified female travelers and find verified travel groups.
- **💬 Real-Time Private & Community Chat:** Encrypted direct messaging and destination-specific forums.
- **🤖 Gemini AI Safety Intel:** Real-time city and neighborhood safety briefs, live threat advisories, and culturally tailored travel tips.
- **🔒 Privacy & Compliance:** Built for India's DPDP Act compliance, selective location sharing, and Firebase App Check protection.

---

## 🛠️ Architecture & Tech Stack

- **Platform:** Android (Min SDK 24, Target SDK 36)
- **UI Framework:** Jetpack Compose with Material3
- **Language:** Kotlin 2.x with Coroutines & StateFlow
- **Architecture:** Clean Architecture + MVVM (Repository pattern)
- **Backend:** Firebase (Firestore, Auth, App Check, AI Logic)
- **Mapping:** `osmdroid` (OSM) & Google Play Services Maps
- **Development & AI Agent:** Antigravity

---

## 🚀 Getting Started

### 1. Prerequisites
- **Android Studio** (Ladybug / Koala or newer recommended)
- **JDK 17+**
- Android SDK 36

### 2. Environment Setup
Create a `.env` file in the project root based on `.env.example`:
```bash
cp .env.example .env
```

Configure your keys in `.env` (optional depending on which features you use):
- `GEMINI_API_KEY`: Your Gemini API Key.
- `MAPS_API_KEY`: (Optional) Google Maps SDK key. If left blank, the app seamlessly defaults to OpenStreetMap.
- `SUPABASE_URL` & `SUPABASE_ANON_KEY`: (Optional) Free-tier Supabase dual-sync mirroring.

### 3. Open and Build in Android Studio
1. Open **Android Studio** and select **Open**.
2. Choose this directory (`safeher-travel`).
3. Allow Gradle to sync dependencies.
4. Select an emulator or physical device and click **Run**.

---

## 📁 Project Structure

```
safeher-travel/
├── app/
│   ├── build.gradle.kts          # App dependencies & Android build config
│   ├── google-services.json      # Firebase configuration
│   └── src/main/java/com/example/
│       ├── core/                 # App Check, utility functions & constants
│       ├── data/                 # Repositories & remote services
│       ├── ui/
│       │   ├── components/       # Reusable UI widgets & map canvas
│       │   ├── screens/          # Dashboard, SafeRouteMap, SafetyIntel, etc.
│       │   └── theme/            # Theme tokens & styles
│       └── viewmodel/            # SafeHerViewModel & state management
├── firestore.rules               # Firestore security rules
└── .env.example                  # Environment configuration template
```

---

## 📄 License
SafeHer Travel is developed for women's travel safety in India. All rights reserved.
