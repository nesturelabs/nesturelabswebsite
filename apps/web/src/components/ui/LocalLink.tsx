"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { langOf, localPath } from "@/lib/i18n";

/** next/link that stays in the visitor's language. External, anchor and mail links pass through untouched. */
export function LocalLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={localPath(langOf(usePathname()), href)} {...props} />;
}
