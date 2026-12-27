import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Newsreader, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { CapacitorBridge } from "@/components/pwa/CapacitorBridge";
import { AutoMonitorClient } from "@/components/monitoring/AutoMonitorClient";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HerRoute — India Women's Travel Safety Atlas & Check-Ins",
  description:
    "Sourced safety dossiers across all 36 Indian states and union territories, scheduled check-ins, and verified 112/1090 emergency directories for women traveling in India.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/website-logo.png", sizes: "1024x1024", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/mobile-logo.png", sizes: "512x512", type: "image/png" },
    ],
    other: [
      { url: "/icons/mobile-logo.png", sizes: "any", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#E8F4FA",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // Let env(safe-area-inset-*) work so the UI respects notches/home bars
  // when installed as a PWA or shipped through Capacitor on Android/iOS.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#EDF6FA] text-[#0F172A] antialiased selection:bg-[#DC2626] selection:text-[#FFFFFF]">
        <ServiceWorkerRegister />
        <CapacitorBridge />
        <AutoMonitorClient />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
