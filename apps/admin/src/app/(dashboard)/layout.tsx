import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { Sidebar } from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // The badge must never take the whole admin down (e.g. before the inbox migration runs).
  const [session, unread] = await Promise.all([auth(), db.countUnreadMessages().catch(() => 0)]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar email={session?.user?.email} unread={unread} />
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
