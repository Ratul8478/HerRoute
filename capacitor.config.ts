import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: "org.herroute.safety",
  appName: "HerRoute",
  webDir: "capacitor-www",
  server: {
    // Default to the live 24x7 HTTPS deployment unless CAPACITOR_SERVER_URL overrides it.
    url: serverUrl || "https://herroute.ratuldas1245.workers.dev",
    cleartext: Boolean(serverUrl && serverUrl.startsWith("http://")),
    errorPath: "index.html",
    allowNavigation: [
      "https://*.workers.dev",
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
