import "server-only";
import type { ContactInput } from "@nesturelabs/db";
import { getSiteContent } from "@/lib/data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nesturelabs.com";

async function send(payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/** Keeps a visitor-typed value from spanning lines in a subject. */
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 120);

/**
 * Emails the team about a lead that is already saved in the inbox and, when `autoReply` is set, sends the
 * visitor the fixed auto-reply from Site Content (no visitor text in it, so the form can't relay spam).
 * Does nothing until RESEND_API_KEY and LEADS_FROM_EMAIL are set. Never throws: the lead is safe either way.
 */
export async function emailLead(lead: ContactInput, { autoReply }: { autoReply: boolean }): Promise<void> {
  const from = process.env.LEADS_FROM_EMAIL;
  if (!process.env.RESEND_API_KEY || !from) return;
  try {
    const { company, leadEmails } = await getSiteContent();
    const team = process.env.LEADS_TO_EMAIL || company.email;
    const source = lead.source ?? "website";
    const jobs = [
      send({
        from,
        to: team,
        reply_to: lead.email,
        subject: `New enquiry from ${oneLine(lead.name)} (${source})`,
        text: `Name: ${lead.name}\nEmail: ${lead.email}\nFrom: ${source}\n\n${lead.message}\n\n—\nReply to this email to answer them directly. Every message is also in ${SITE_URL}/admin/messages`,
      }),
    ];
    if (autoReply) {
      jobs.push(send({ from, to: lead.email, reply_to: team, subject: leadEmails.autoReplySubject, text: leadEmails.autoReplyBody }));
    }
    for (const r of await Promise.allSettled(jobs)) {
      if (r.status === "rejected") console.error("[lead-email]", (r.reason as Error).message);
    }
  } catch (err) {
    console.error("[lead-email]", (err as Error).message);
  }
}
