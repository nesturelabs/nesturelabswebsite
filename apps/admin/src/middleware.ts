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
  // "/" on its own: with basePath, the pattern below doesn't match the bare /admin, which left the dashboard unguarded.
  matcher: ["/", "/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
