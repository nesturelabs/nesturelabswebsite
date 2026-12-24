/** Must stay in step with MIN_PASSWORD_LENGTH in packages/db/scripts/seed.ts, or a password set one way is refused the other. */
export const MIN_PASSWORD_LENGTH = 12;

/** Rejects a password change before anything touches the database. Returns the problem, or null if it's acceptable. */
export function checkNewPassword(current: string, next: string, confirm: string): string | null {
  if (!current) return "Enter your current password.";
  if (next.length < MIN_PASSWORD_LENGTH) return `Your new password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (next !== confirm) return "The two new passwords don't match.";
  if (next === current) return "Choose a password that's different from your current one.";
  return null;
}
