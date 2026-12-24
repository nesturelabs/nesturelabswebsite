import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { Sidebar } from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // The badge must never take the whole admin down (e.g. before the inbox migration runs).
  const [session, unread] = await Promise.all([auth(), db.countUnreadMessages().catch(() => 0)]);

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <Sidebar email={session?.user?.email} unread={unread} />
      <main className="min-w-0 flex-1 overflow-y-auto p-4 [overflow-wrap:anywhere] md:p-8">{children}</main>
    </div>
  );
}
