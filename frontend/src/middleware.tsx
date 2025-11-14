"use server";

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const currentPath = request.nextUrl.pathname;
  console.log("[Middleware] Current path:", currentPath);

  // Public routes and static file extensions
  const publicRoutes = ["/login", "/signup"];
  const staticFileExtensions = [
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".ico",
    ".svg",
  ];

  // Skip Next.js internals, static files, and public routes
  if (
    currentPath.startsWith("/_next") ||
    currentPath.startsWith("/api") ||
    currentPath.startsWith("/favicon.ico") ||
    publicRoutes.includes(currentPath) ||
    staticFileExtensions.some((ext) => currentPath.endsWith(ext))
  ) {
    return NextResponse.next();
  }

  // Check token
  const accessToken = await getToken();
  console.log("[Middleware] Access token:", accessToken ? "Present" : "Missing");

  if (!accessToken) {
    console.log("[Middleware] No access token, redirecting to /login");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  console.log("[Middleware] Proceeding to next");
  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"], // catch all routes
};