import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: "org.herroute.safety",
  appName: "HerRoute",
  webDir: "capacitor-www",
  server: {
    // Set CAPACITOR_SERVER_URL to your deployed HTTPS Next.js URL for production builds,
    // or use your LAN IP (e.g. http://192.168.0.102:3001) so real phones on Wi-Fi can connect.
    url: serverUrl || "http://192.168.0.102:3001",
    cleartext: !serverUrl || serverUrl.startsWith("http://"),
    errorPath: "index.html",
    allowNavigation: [
      "https://*.supabase.co",
      "https://maps.googleapis.com",
      "https://maps.gstatic.com",
      "https://wa.me",
      "https://*.vercel.app",
    ],
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: process.env.NODE_ENV !== "production",
  },
  ios: {
    contentInset: "automatic",
    allowsLinkPreview: false,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 1200,
      backgroundColor: "#0E4D52",
      showSpinner: false,
    },
    StatusBar: {
      style: "LIGHT",
      backgroundColor: "#0E4D52",
    },
  },
};

export default config;
