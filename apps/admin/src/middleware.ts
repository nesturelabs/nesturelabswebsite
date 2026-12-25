import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isLoginPage = req.nextUrl.pathname === "/login";

  // nextUrl.pathname excludes basePath; clone() keeps it, so these redirects stay under /admin.
  if (!isLoggedIn && !isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("callbackUrl", req.nextUrl.basePath + req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  if (isLoggedIn && isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }
});

export const config = {
  // Vercel services reject Edge Functions, so the middleware runs on Node (stable since Next 15.5).
  runtime: "nodejs",
  // "/" on its own: with basePath, the pattern below doesn't match the bare /admin, which left the dashboard unguarded.
  // api/office is skipped on purpose: it has its own bearer-token gate (OFFICE_TOKEN) and must answer 401, not redirect to the login page.
  matcher: ["/", "/((?!api/auth|api/office|_next/static|_next/image|favicon.ico).*)"],
};
