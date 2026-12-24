import { BASE_PATH } from "@/lib/basePath";
import { signOut } from "@/auth";
import { SidebarNav } from "@/components/SidebarNav";
import { MobileNav } from "@/components/MobileNav";

/** A fixed sidebar from md up; a collapsible top bar below that. */
export function Sidebar({ email, unread }: { email?: string | null; unread: number }) {
  const account = (
    <div className="flex flex-col gap-3 border-t border-border pt-4">
      <div className="truncate text-xs text-muted">{email}</div>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: `${BASE_PATH}/login` });
        }}
      >
        <button type="submit" className="text-xs text-muted hover:text-foreground">
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <>
      <aside className="hidden h-screen w-60 flex-none flex-col justify-between border-r border-border bg-[#0C0C0E] p-5 md:flex">
        <div>
          <div className="mb-8 font-mono text-[10px] tracking-[0.22em] text-accent">NESTURE LABS / ADMIN</div>
          <SidebarNav unread={unread} />
        </div>
        {account}
      </aside>
      <MobileNav unread={unread}>
        <SidebarNav unread={unread} />
        <div className="mt-4">{account}</div>
      </MobileNav>
    </>
  );
}
