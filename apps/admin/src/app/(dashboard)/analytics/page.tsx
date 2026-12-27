import * as db from "@nesturelabs/db/admin";
import { AnalyticsView, RANGES } from "@/components/AnalyticsView";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: requested } = await searchParams;
  const days = RANGES.includes(Number(requested)) ? Number(requested) : 30;
  const [stats, chat] = await Promise.all([
    db.getPageViewStats(days),
    // null until 20261229000000_chat_questions.sql runs; the rest of the page still works.
    db.getChatQuestionStats(days).catch((err: Error) => {
      if (/schema cache|does not exist/i.test(err.message)) return null;
      throw err;
    }),
  ]);
  return <AnalyticsView stats={stats} days={days} chat={chat} />;
}
