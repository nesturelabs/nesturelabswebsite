"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { BASE_PATH } from "@/lib/basePath";

export async function loginAction(_prevState: string | undefined, formData: FormData): Promise<string | undefined> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      // Auth.js resolves this against the origin, not Next's basePath, so it must include /admin.
      redirectTo: (formData.get("callbackUrl") as string) || BASE_PATH,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      // A rejected password and an unreachable database both surface as
      // AuthError, and reporting the second as the first sends people off
      // resetting a password that was never the problem. Only a genuine
      // credential rejection gets the deliberately vague message — that one
      // stays vague so it can't be used to probe which accounts exist.
      if (err.type !== "CredentialsSignin") return "Sign-in is unavailable right now. Try again in a moment.";
      return (err as { code?: string }).code === "too_many_attempts"
        ? "Too many attempts. Wait 15 minutes and try again."
        : "Invalid email or password.";
    }
    throw err;
  }
}
