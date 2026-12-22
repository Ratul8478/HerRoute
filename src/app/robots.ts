import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://herroute.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/explore", "/destinations", "/emergency", "/support", "/trip-dossier", "/safety", "/privacy"],
        disallow: ["/api/", "/admin", "/dashboard", "/home", "/journey", "/settings", "/sos-history", "/offline"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
