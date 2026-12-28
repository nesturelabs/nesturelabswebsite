import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { clientIp, createRateLimiter } from "@nesturelabs/content";
import { authConfig } from "./auth.config";
import { checkLogin } from "./lib/login";
import { passwordVersion } from "./lib/session";

// Per address, never per account, so guessing can't lock a real admin out.
// shortcut: in memory per server instance (see the limiter); move to a shared store if guessing gets through.
const loginLimiter = createRateLimiter({ limit: 10, windowMs: 15 * 60_000 });

class TooManyAttempts extends CredentialsSignin {
  code = "too_many_attempts";
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") return null;

        const { getAdminUserByEmail } = await import("@nesturelabs/db/admin");
        const user = await checkLogin(
          { email, password, ip: clientIp(request.headers) },
          { limiter: loginLimiter, findUser: getAdminUserByEmail },
        );
        if (user === "limited") throw new TooManyAttempts();
        if (!user) return null;

        return { id: user.id, email: user.email, name: user.name, pv: passwordVersion(user.passwordHash) };
      },
    }),
  ],
});
