import type { NextAuthConfig } from "next-auth";
import { BASE_PATH } from "./lib/basePath";
import { stillValid } from "./lib/session";

export const authConfig: NextAuthConfig = {
  // Auth.js redirects to this against the origin; Next strips /admin before its route handler, so its own routes need no prefix.
  pages: { signIn: `${BASE_PATH}/login` },
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  trustHost: true,
  providers: [],
  callbacks: {
    // Runs on every request, in the middleware too: returning null signs the browser out.
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.pv = (user as { pv?: string }).pv;
        return token;
      }
      const { getAdminUserByEmail } = await import("@nesturelabs/db/admin");
      return (await stillValid(token, getAdminUserByEmail)) ? token : null;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.uid as string;
      return session;
    },
  },
};
