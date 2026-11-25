import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { sanitizeRedirectUrl } from "@/lib/security/redirect";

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

  // Update session cookies via Supabase SSR
  const response = await updateSession(request);

  // Check if session exists in cookies (Supabase chunked + application session)
  const allCookies = request.cookies.getAll();
  const hasAuthToken =
    request.cookies.has("herroute-session") ||
    request.cookies.has("supabase-auth-token") ||
    request.cookies.has("sb-local-auth-token") ||
    allCookies.some(
      (c) => c.name.startsWith("sb-") && (c.name.includes("-auth-token") || c.name.includes("auth-token"))
    );

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // If attempting to access protected route without any auth token, redirect to login
  if (isProtected && !hasAuthToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", sanitizeRedirectUrl(pathname, "/dashboard"));
    return NextResponse.redirect(loginUrl);
  }

  // If already authenticated and visiting login/register, redirect to dashboard
  if (isAuthRoute && hasAuthToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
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
     * - public files (manifest.json, icons, images)
     */
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|icons|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
