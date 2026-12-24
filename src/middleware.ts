import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { sanitizeRedirectUrl } from "@/lib/security/redirect";
import { verifySessionTokenEdge } from "@/lib/security/session-token";
import { checkRateLimit } from "@/lib/security/rate-limit";

function isAllowedHost(hostHeader: string | null): boolean {
  if (!hostHeader) return true;
  const host = hostHeader.split(":")[0].toLowerCase().trim();
  if (!host) return false;
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "10.0.2.2" ||
    host.startsWith("192.168.") ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".workers.dev") ||
    host.endsWith(".pages.dev") ||
    host === "herroute.in" ||
    host.endsWith(".herroute.in")
  ) {
    return true;
  }
  const extra = (process.env.ALLOWED_HOSTS || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  return extra.includes(host);
}

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/trips",
  "/check-ins",
  "/trusted-contacts",
  "/profile",
  "/admin",
  "/active-journey",
  "/report-incident",
  "/trip-dossier",
];

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 0. Reject spoofed Host / X-Forwarded-Host headers (Host Header Injection defense)
  const hostHeader = request.headers.get("host");
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (!isAllowedHost(hostHeader) || (forwardedHost && !isAllowedHost(forwardedHost))) {
    return NextResponse.json(
      { ok: false, error: "invalid_host", message: "Untrusted Host header." },
      { status: 400 }
    );
  }

  // 0b. Edge rate limit on all /api/* routes
  if (pathname.startsWith("/api/")) {
    const clientIp = (request.headers.get("x-forwarded-for")?.split(",")[0] || "local").trim();
    const rate = checkRateLimit(`edge:api:${clientIp}`, 120, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "rate_limited", message: "Too many API requests." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }
  }

  // 1. Validate Supabase SSR session (real server-side verification, never trusting cookie names)
  const { response, user: supabaseUser } = await updateSession(request);

  // 2. Cryptographically verify signed application session cookie if present
  const rawSessionCookie = request.cookies.get("herroute-session")?.value;
  const verifiedLocalUser = await verifySessionTokenEdge(rawSessionCookie);

  const isAuthenticated = Boolean(supabaseUser || verifiedLocalUser);
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // 3. Reject unauthenticated access to protected routes cleanly and purge any forged cookie
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", sanitizeRedirectUrl(pathname, "/dashboard"));
    const redirectRes = NextResponse.redirect(loginUrl);
    if (rawSessionCookie) {
      redirectRes.cookies.delete("herroute-session");
    }
    return redirectRes;
  }

  // 4. Enforce edge RBAC for /admin routes when verified token role is known
  if (pathname.startsWith("/admin") && verifiedLocalUser && !supabaseUser) {
    if (verifiedLocalUser.role !== "admin" && verifiedLocalUser.role !== "moderator") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // 5. If validly authenticated and visiting login/register, redirect to requested `next` or dashboard
  if (isAuthRoute && isAuthenticated) {
    const nextDest = sanitizeRedirectUrl(
      request.nextUrl.searchParams.get("next"),
      "/dashboard"
    );
    return NextResponse.redirect(new URL(nextDest, request.url));
  }

  // Prevent browser/proxy caching of protected pages or API responses
  if (isProtected || pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "no-store, private, max-age=0");
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (manifest.json, icons, images, sw.js)
     */
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|icons|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
