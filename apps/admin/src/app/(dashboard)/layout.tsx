import { auth } from "@/auth";
import { Sidebar } from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar email={session?.user?.email} />
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
