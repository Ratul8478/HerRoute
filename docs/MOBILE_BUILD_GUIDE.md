# HerRoute Mobile App Build Guide (Android & iOS via Capacitor)

## Architecture Summary
HerRoute uses **Next.js 15 App Router** with Server Actions, Edge Middleware (`src/middleware.ts`), Supabase SSR cookies, and dynamic routes (`/destinations/[slug]`, `/trips/[id]`, `/share/[token]`).
- **Conversion Strategy:** Capacitor 9 WebView wrapper (`org.herroute.safety`) pointing to the live Next.js server (`CAPACITOR_SERVER_URL`) with a bundled offline survival shell (`capacitor-www/index.html`) in `webDir`.
- **Preserved 100%:** Existing UI, Liquid Glass design, Server Actions, Supabase auth, database, and offline IndexedDB vault.

## 1. Sync Web & Native Projects
```powershell
# For local Android Emulator testing (connects to host localhost:3002 via 10.0.2.2)
pnpm cap:sync

# For production release build (replace with your HTTPS production URL)
$env:CAPACITOR_SERVER_URL="https://your-production-domain.com"
pnpm cap:sync
```

## 2. Android Build (Requires JDK 17+ & Android SDK)
`D:\Android\Sdk` is present on this machine; install JDK 17/21 (e.g. Android Studio JBR or Eclipse Temurin) and set `JAVA_HOME` + `ANDROID_HOME=D:\Android\Sdk`.

```powershell
cd android
# Debug APK -> android/app/build/outputs/apk/debug/app-debug.apk
.\gradlew assembleDebug

# Release AAB (Google Play) -> android/app/build/outputs/bundle/release/app-release.aab
.\gradlew bundleRelease

# Release APK
.\gradlew assembleRelease
```

Or open in Android Studio:
```powershell
pnpm cap:android
```

## 3. iOS Build (Requires macOS + Xcode)
iOS compilation, simulator testing, signing, and `.ipa` export require macOS with Xcode installed:

```bash
# On macOS:
export CAPACITOR_SERVER_URL="https://your-production-domain.com"
pnpm cap sync ios
pnpm cap open ios
```
In Xcode:
1. Select the `App` target → **Signing & Capabilities** → select your Apple Developer Team (Bundle ID: `org.herroute.safety`).
2. Select an iPhone Simulator and press **Run (`Cmd+R`)** to test.
3. For App Store / TestFlight: **Product → Archive** → **Distribute App** to export `.ipa`.
