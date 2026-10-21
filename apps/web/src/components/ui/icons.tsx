type IconProps = { className?: string; size?: number };

const base = {
  fill: "none",
  stroke: "#FF2323",
  strokeWidth: 1.4,
} as const;

export function WebIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <rect x="3" y="5" width="20" height="14" rx="2" />
      <path d="M3 9h20M7 13h5M7 16h8" />
    </svg>
  );
}

export function MobileIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <rect x="7" y="3" width="12" height="20" rx="2.5" />
      <path d="M11 6h4" />
      <circle cx="13" cy="19" r="1.2" fill="#FF2323" stroke="none" />
    </svg>
  );
}

export function AiIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <rect x="8" y="8" width="10" height="10" rx="1.5" />
      <path d="M8 11H4M8 15H4M18 11h4M18 15h4M11 8V4M15 8V4M11 18v4M15 18v4" />
    </svg>
  );
}

export function MarketingIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M4 18V11M9.5 18V7M15 18v-8M20.5 18V4M3 21h20" />
    </svg>
  );
}

export function DesignIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <rect x="4" y="4" width="18" height="18" rx="2" />
      <path d="M4 10h18M10 10v12" />
    </svg>
  );
}

export function CloudIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M7 17a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.6 1.4A3.6 3.6 0 0 1 18 17Z" />
    </svg>
  );
}

export function SupportIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <circle cx="13" cy="13" r="4" />
      <path d="M13 3v4M13 19v4M3 13h4M19 13h4M6 6l3 3M17 17l3 3M20 6l-3 3M9 17l-3 3" />
    </svg>
  );
}

export const ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  web: WebIcon,
  mobile: MobileIcon,
  ai: AiIcon,
  marketing: MarketingIcon,
  design: DesignIcon,
  cloud: CloudIcon,
  support: SupportIcon,
};

export function ServiceIcon({ icon, ...props }: IconProps & { icon: string }) {
  const Comp = ICONS[icon] ?? WebIcon;
  return <Comp {...props} />;
}
