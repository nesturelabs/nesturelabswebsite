import bcrypt from "bcryptjs";
import type { RateLimiter } from "@nesturelabs/content";

// bcrypt hash (same cost as real ones) of a random string: an unknown email takes as long as a wrong password.
const NO_SUCH_USER_HASH = "$2a$12$iKIrp0y2BDKmBZpiDviTTuIWu1pWUjcPncaH.ANO4T.Gu4aoWdkSW";

/** Password check behind the login form and the Auth.js callback route. "limited" = too many tries from this address. */
export async function checkLogin<User extends { passwordHash: string }>(
  { email, password, ip }: { email: string; password: string; ip: string },
  { limiter, findUser }: { limiter: RateLimiter; findUser: (email: string) => Promise<User | null> },
): Promise<User | "limited" | null> {
  if (!limiter.check(ip).ok) return "limited";
  const user = await findUser(email);
  const valid = await bcrypt.compare(password, user?.passwordHash ?? NO_SUCH_USER_HASH);
  return user && valid ? user : null;
}
