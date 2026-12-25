import { timingSafeEqual } from "node:crypto";

import * as db from "@nesturelabs/db/admin";

// A read-only window for the agents office, which runs on Charm's own
// machine and has no way into this database.
//
// It exists because a lead currently arrives and nothing says so. RLS on
// contact_submissions allows inserts and no selects, which is correct — the
// public site must not be able to read other people's enquiries — so the only
// way to see one is to sign in here and look. Resend alerts are not
// configured, so nothing is emailed either.
//
// The alternative was handing the office the Supabase secret key. That key
// bypasses RLS on every table, admin_users included, so a file on a desktop
// would have been one copy away from the whole database. This endpoint can
// do exactly one thing instead: list what is waiting.
//
// Therefore: GET only, no mutation of any kind, no ids that would let a
// caller address a single record, and message text truncated — enough to
// judge whether an enquiry is real, not a mirror of the inbox.

export const dynamic = "force-dynamic";

const SNIPPET = 300;

function authorised(req: Request): boolean {
  const expected = process.env.OFFICE_TOKEN?.trim();
  // No token configured means the endpoint is off, not open.
  if (!expected) return false;
  const given = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  // Compare in constant time, and only when the lengths match — timingSafeEqual
  // throws on a length mismatch, which would itself leak the length.
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!authorised(req)) {
    return Response.json({ error: "Not authorised." }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days")) || 14));

    const [messages, unread, posts, projects, stats, chat] = await Promise.all([
      db.listContactSubmissions({ archived: false }),
      db.countUnreadMessages(),
      db.listBlogPosts(),
      db.listProjects(),
      db.getPageViewStats(days),
      // null until 20261229000000_chat_questions.sql runs, so the rest still answers.
      db.getChatQuestionStats(days).catch((err: Error) => {
        if (/schema cache|does not exist/i.test(err.message)) return null;
        throw err;
      }),
    ]);

    return Response.json({
      enquiries: {
        waiting: messages.length,
        unread,
        // Newest first, capped. The office needs to know what arrived, not
        // to hold a copy of the inbox.
        recent: messages.slice(0, 15).map((m) => ({
          name: m.name,
          email: m.email,
          source: m.source,
          received: m.createdAt,
          read: Boolean(m.readAt),
          message: m.message.length > SNIPPET ? `${m.message.slice(0, SNIPPET)}…` : m.message,
        })),
      },
      content: {
        blogPosts: posts.length,
        blogDrafts: posts.filter((p) => !p.published).length,
        projects: projects.length,
      },
      // Where visitors came from. referrers attributes to a NETWORK (the
      // referring host); campaigns attributes to the post or ad itself, for
      // links tagged ?from=<tag>. page_views keeps no query string otherwise.
      traffic: {
        days,
        visits: stats.visits,
        views: stats.views,
        referrers: stats.referrers.slice(0, 15),
        // Landings per ?from= tag on the campaign link: a post or ad, never a person.
        campaigns: stats.campaigns,
      },
      // What visitors asked the chatbot over the same window: scrubbed question text and two flags,
      // nothing about who asked. with_place = the bot could show them something; captured = a lead was saved.
      chat: chat && {
        days,
        total: chat.total,
        with_place: chat.withPlace,
        captured: chat.captured,
        recent: chat.recent.map((r) => ({
          question: r.question,
          showed_place: r.showedPlace,
          captured_lead: r.capturedLead,
          created_at: r.createdAt,
        })),
      },
    });
  } catch (err) {
    console.error("[office]", (err as Error).message);
    return Response.json({ error: "Could not read the admin data." }, { status: 500 });
  }
}
