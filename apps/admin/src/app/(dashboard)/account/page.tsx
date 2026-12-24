import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import { AdminUsersPanel } from "@/components/AdminUsersPanel";

export default async function AccountPage() {
  const [session, admins] = await Promise.all([auth(), db.listAdminUsers()]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Account</h1>
      <ChangePasswordForm />
      <AdminUsersPanel admins={admins} currentEmail={session?.user?.email?.toLowerCase() ?? ""} />
    </div>
  );
}
