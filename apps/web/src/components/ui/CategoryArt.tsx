import { ServiceIcon } from "@/components/ui/icons";

const TINTS: Record<string, string> = {
  web: "from-[#2a0a0c] via-[#15070a] to-[#0a0a0b]",
  mobile: "from-[#1a1a1d] via-[#141417] to-[#0a0a0b]",
  ai: "from-[#2a0a0c] via-[#1a0608] to-[#0a0a0b]",
  cloud: "from-[#101216] via-[#0e0f12] to-[#0a0a0b]",
  design: "from-[#1f0a0c] via-[#120709] to-[#0a0a0b]",
  marketing: "from-[#240a0c] via-[#140607] to-[#0a0a0b]",
  devops: "from-[#14161a] via-[#0f1012] to-[#0a0a0b]",
  seo: "from-[#1c0a0c] via-[#120608] to-[#0a0a0b]",
  support: "from-[#17171a] via-[#101012] to-[#0a0a0b]",
};

/** Abstract, category-tinted placeholder art — stands in for a real
 * screenshot until one is uploaded, while still looking tied to the item. */
// className supplies CategoryArt's own position (every current caller passes
// "absolute inset-0" to fill a parent); it isn't hardcoded here because a
// literal "relative" alongside a caller's "absolute" is a Tailwind conflict
// - both utilities land in the stylesheet, and generation order (not class
// order in the markup) decides the winner, so this previously collapsed to
// 0x0 and hid the gradient and icon entirely.
export function CategoryArt({ category, className = "relative" }: { category: string; className?: string }) {
  const tint = TINTS[category] ?? TINTS.web;

  return (
    <div className={`overflow-hidden bg-gradient-to-br ${tint} ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "repeating-linear-gradient(135deg,#E50914 0 1px,transparent 1px 22px)" }}
      />
      <div aria-hidden className="absolute left-4 top-4 flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-[#3A3A42]" />
        <span className="h-2 w-2 rounded-full bg-[#3A3A42]" />
        <span className="h-2 w-2 rounded-full bg-[#3A3A42]" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <ServiceIcon
          icon={category}
          size={56}
          className="opacity-35 drop-shadow-[0_0_26px_rgba(229,9,20,0.4)]"
        />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0a0a0b]/70 to-transparent" />
    </div>
  );
}
