"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export async function loginAction(_prevState: string | undefined, formData: FormData): Promise<string | undefined> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: (formData.get("callbackUrl") as string) || "/",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      // A rejected password and an unreachable database both surface as
      // AuthError, and reporting the second as the first sends people off
      // resetting a password that was never the problem. Only a genuine
      // credential rejection gets the deliberately vague message — that one
      // stays vague so it can't be used to probe which accounts exist.
      return err.type === "CredentialsSignin"
        ? "Invalid email or password."
        : "Sign-in is unavailable right now. Try again in a moment.";
    }
    throw err;
  }
}
