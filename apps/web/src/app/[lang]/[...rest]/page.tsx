import { notFound } from "next/navigation";
import { notFoundMetadata } from "@/lib/seo";
import { langFrom, type LangProps } from "@/lib/i18n";

// Any address no other page claims, so unknown URLs get the site's own 404 in the right language.
export const generateMetadata = async ({ params }: LangProps) => notFoundMetadata(await langFrom(params));

export default function UnknownPage() {
  notFound();
}
