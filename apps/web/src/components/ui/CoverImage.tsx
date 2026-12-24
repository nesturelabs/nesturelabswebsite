import Image from "next/image";
import { canOptimize } from "@/lib/images";

/** Fills its (relatively positioned) parent: optimised when the host allows it, a plain <img> otherwise. */
export function CoverImage({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  if (canOptimize(src)) return <Image src={src} alt={alt} fill priority={priority} className="object-cover" />;
  // eslint-disable-next-line @next/next/no-img-element -- a host next.config doesn't allow; see canOptimize()
  return <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />;
}
