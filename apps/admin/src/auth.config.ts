import type { NextAuthConfig } from "next-auth";
import { BASE_PATH } from "./lib/basePath";

export const authConfig: NextAuthConfig = {
  // Auth.js redirects to this against the origin; Next strips /admin before its route handler, so its own routes need no prefix.
  pages: { signIn: `${BASE_PATH}/login` },
  session: { strategy: "jwt" },
  trustHost: true,
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.uid as string;
      return session;
    },
  },
};
