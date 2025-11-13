import NextAuth from "next-auth";
import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const protectedRoutes: string[] = [
  "/",
  "/meetings",
  "/recordings",
  "/settings",
  "/contacts"
];
const adminRoutes: string[] = [
  "/admin",
  "/settings/admin"
];
const publicRoutes: string[] = [
  "/login",
];

// lowercase all URLs
function enforceLowerCaseURL(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname !== pathname.toLowerCase()) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }
}

export async function middleware(req: NextRequest) {
  try {
    // enforce lowercase URLs
    const lowercaseRedirect = enforceLowerCaseURL(req);
    if (lowercaseRedirect) return lowercaseRedirect;

    const { pathname } = req.nextUrl;

    // Checking authentication
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const isAuthenticated = !!token;
    const isAdmin = token?.role === "admin";
    console.log(`Middleware triggered for: ${pathname}`);
    console.log(`Authenticated: ${isAuthenticated}, Admin: ${isAdmin}`);


    // Redirect authenticated users away from auth pages
    if ((publicRoutes.some(route => pathname.startsWith(route)))) {
      if (isAuthenticated) {
        return NextResponse.redirect(new URL("/", req.url));
      }
      return NextResponse.next()
    }

    // Handle route protection
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", req.url);
      const callbackUrl = req.nextUrl.pathname + req.nextUrl.search + req.nextUrl.hash;
      loginUrl.searchParams.set("callbackUrl", callbackUrl);
      return NextResponse.redirect(loginUrl);
    }

    // Handle admin routes
    if (!isAdmin && adminRoutes.some(route => pathname.startsWith(route))) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.log("Middleware error:", error);
    return NextResponse.next();

  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|auth|public).*)',
  ],
  runtime: 'experimental-edge',
}