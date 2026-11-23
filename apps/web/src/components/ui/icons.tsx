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

export function DevopsIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <circle cx="5" cy="6" r="2.2" />
      <circle cx="5" cy="20" r="2.2" />
      <circle cx="21" cy="13" r="2.2" />
      <path d="M7.2 6h5.8a6 6 0 0 1 6 6v0M7.2 20h5.8a6 6 0 0 0 6-6v0" />
    </svg>
  );
}

export function SeoIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.2 16.2 22 22M8 11h6M11 8v6" />
    </svg>
  );
}

export function DiscoverIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <circle cx="11" cy="11" r="7" />
      <path d="M11 8v3l2 2M16.2 16.2 22 22" />
    </svg>
  );
}

export function DevelopIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M8 7 2.5 13 8 19M18 7l5.5 6-5.5 6M15 5l-4 16" />
    </svg>
  );
}

export function TestIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M13 3 4 7v6c0 6 4 8.5 9 10 5-1.5 9-4 9-10V7Z" />
      <path d="M9 13l2.5 2.5L17 10" />
    </svg>
  );
}

export function DeployIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M13 20V7M7.5 12.5 13 7l5.5 5.5" />
      <path d="M5 23h16" />
    </svg>
  );
}

export const PROCESS_ICON_ORDER = [DiscoverIcon, DesignIcon, DevelopIcon, TestIcon, DeployIcon, SupportIcon];

export function ProcessIcon({ index, className, size = 20 }: IconProps & { index: number }) {
  const Comp = PROCESS_ICON_ORDER[index % PROCESS_ICON_ORDER.length];
  return <Comp className={className} size={size} />;
}

export function LayersIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M13 3 3 9l10 6 10-6Z" />
      <path d="M3 13l10 6 10-6M3 17l10 6 10-6" />
    </svg>
  );
}

export function RocketIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M13 2c3 2 5 6 5 10 0 3-1 6-5 10-4-4-5-7-5-10 0-4 2-8 5-10Z" />
      <circle cx="13" cy="11" r="2" />
      <path d="M8 17l-3 5M18 17l3 5" />
    </svg>
  );
}

export function CycleIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M21 8a8 8 0 0 0-14-5M5 18a8 8 0 0 0 14 5" />
      <path d="M21 2v6h-6M5 24v-6h6" />
    </svg>
  );
}

export function ShieldIcon({ className, size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" {...base}>
      <path d="M13 3 4 6.5v6c0 5.5 4 8.5 9 10 5-1.5 9-4.5 9-10v-6Z" />
      <path d="M9.5 13l2.5 2.5L17 10" />
    </svg>
  );
}

export const WHY_ICON_ORDER = [LayersIcon, RocketIcon, CycleIcon, AiIcon, SupportIcon, ShieldIcon];

export function WhyIcon({ index, className, size = 24 }: IconProps & { index: number }) {
  const Comp = WHY_ICON_ORDER[index % WHY_ICON_ORDER.length];
  return <Comp className={className} size={size} />;
}

export const ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  web: WebIcon,
  mobile: MobileIcon,
  ai: AiIcon,
  marketing: MarketingIcon,
  design: DesignIcon,
  cloud: CloudIcon,
  support: SupportIcon,
  devops: DevopsIcon,
  seo: SeoIcon,
};

export function ServiceIcon({ icon, ...props }: IconProps & { icon: string }) {
  const Comp = ICONS[icon] ?? WebIcon;
  return <Comp {...props} />;
}
