import Link from "next/link";
import * as db from "@nesturelabs/db/admin";
import type { TestimonialInvite } from "@nesturelabs/db";
import { Badge, Card } from "@nesturelabs/ui";
import { deleteTestimonial, revokeTestimonialInvite } from "@/lib/actions";
import { InviteClientForm } from "@/components/InviteClientForm";

const MIGRATION = "supabase/migrations/20261225000000_case_studies_and_newsletter.sql";

function inviteStatus(i: TestimonialInvite): string {
  if (i.usedAt) return `Answered ${i.usedAt.toLocaleDateString()}`;
  if (i.expiresAt < new Date()) return "Expired";
  return `Waiting · expires ${i.expiresAt.toLocaleDateString()}`;
}

export default async function TestimonialsPage() {
  const testimonials = await db.listTestimonials();
  let invites: TestimonialInvite[] | null;
  try {
    invites = await db.listTestimonialInvites();
  } catch (err) {
    if (!/schema cache|does not exist/i.test((err as Error).message)) throw err;
    invites = null;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Testimonials</h1>
        <p className="mt-1 text-sm text-muted">
          Only clients write testimonials: send them an invite link, and what they send arrives here unpublished. Open it, check
          it, tick &quot;Published&quot; and save to put it on the site.
        </p>
      </div>

      <Card className="flex flex-col gap-4">
        <h2 className="font-medium">Invite a client</h2>
        {invites === null ? (
          <p className="text-sm text-muted">Invites need the migration {MIGRATION}. Until it&apos;s applied, no links can be created.</p>
        ) : (
          <>
            <InviteClientForm />
            {invites.length > 0 && (
              <ul className="flex flex-col divide-y divide-[#26262B] text-sm">
                {invites.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span>{i.clientLabel}</span>
                    <span className="flex items-center gap-4 text-xs text-muted">
                      {inviteStatus(i)}
                      {!i.usedAt && (
                        <form action={revokeTestimonialInvite.bind(null, i.id)}>
                          <button type="submit" className="hover:text-red-400">
                            Revoke
                          </button>
                        </form>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Card>

      <div className="flex flex-col gap-3">
        {testimonials.map((t) => (
          <Card key={t.id} className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-medium">
                {t.clientName}
                {t.company && <span className="font-normal text-muted">· {t.company}</span>}
                {!t.published && <Badge className="border-[#E50914]/50 text-[#F5F5F5]">Awaiting approval</Badge>}
              </div>
              <div className="max-w-md truncate text-xs text-muted">{t.quote}</div>
            </div>
            <div className="flex flex-none gap-3">
              <Link href={`/testimonials/${t.id}`} className="text-sm text-accent hover:text-accent-bright">
                {t.published ? "Edit" : "Review"}
              </Link>
              <form action={deleteTestimonial.bind(null, t.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Delete
                </button>
              </form>
            </div>
          </Card>
        ))}
        {testimonials.length === 0 && <p className="text-sm text-muted">No testimonials yet.</p>}
      </div>
    </div>
  );
}
