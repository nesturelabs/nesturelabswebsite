import { signOut } from "@/auth";
import { SidebarNav } from "@/components/SidebarNav";

export function Sidebar({ email, unread }: { email?: string | null; unread: number }) {
  return (
    <aside className="flex h-screen w-60 flex-none flex-col justify-between border-r border-border bg-[#0C0C0E] p-5">
      <div>
        <div className="mb-8 font-mono text-[10px] tracking-[0.22em] text-accent">NESTURE LABS / ADMIN</div>
        <SidebarNav unread={unread} />
      </div>
      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="truncate text-xs text-muted">{email}</div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button type="submit" className="text-xs text-muted hover:text-foreground">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
