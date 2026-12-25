import { jsonLdString } from "@/lib/structuredData";

/** One schema.org block; renders nothing for null so callers can pass a builder's result straight in. */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}
