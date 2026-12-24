import * as db from "@nesturelabs/db/admin";
import { AnalyticsView, RANGES } from "@/components/AnalyticsView";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: requested } = await searchParams;
  const days = RANGES.includes(Number(requested)) ? Number(requested) : 30;
  return <AnalyticsView stats={await db.getPageViewStats(days)} days={days} />;
}
