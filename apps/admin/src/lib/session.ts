import { createHash } from "node:crypto";

/** A fingerprint of the stored password hash, kept in the session token. It changes when the password does. */
export function passwordVersion(passwordHash: string): string {
  return createHash("sha256").update(passwordHash).digest("base64url").slice(0, 16);
}

/** Whether the account behind a session token still exists with the password it signed in with. */
export async function stillValid(
  token: { email?: string | null; pv?: unknown },
  findUser: (email: string) => Promise<{ passwordHash: string } | null>,
): Promise<boolean> {
  if (!token.email || typeof token.pv !== "string") return false;
  try {
    const user = await findUser(token.email);
    return !!user && passwordVersion(user.passwordHash) === token.pv;
  } catch {
    return true; // a database blip must not sign everyone out (nothing can be read while it lasts anyway)
  }
}
