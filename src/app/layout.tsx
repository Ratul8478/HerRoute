import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Newsreader, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";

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
    ],
    apple: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F4EE",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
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
      <body className="bg-[#F7F4EE] text-[#1F1B16] antialiased selection:bg-[#B8332A] selection:text-[#FDFBF7]">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
