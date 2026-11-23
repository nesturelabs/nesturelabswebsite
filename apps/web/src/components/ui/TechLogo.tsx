import type { IconType } from "react-icons";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiPython,
  SiFlutter,
  SiTensorflow,
  SiMongodb,
  SiPostgresql,
  SiDocker,
  SiKubernetes,
  SiFirebase,
} from "react-icons/si";

const LOGOS: Record<string, IconType> = {
  "React": SiReact,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  "Python": SiPython,
  "Flutter": SiFlutter,
  "TensorFlow": SiTensorflow,
  "MongoDB": SiMongodb,
  "PostgreSQL": SiPostgresql,
  "Docker": SiDocker,
  "Kubernetes": SiKubernetes,
  "Firebase": SiFirebase,
};

// Each brand's real mark color, applied only on hover (via CSS var) so the
// chip stays monochrome at rest and matches the rest of the site's language.
const BRAND_COLORS: Record<string, string> = {
  "React": "#61DAFB",
  "Next.js": "#FFFFFF",
  "Node.js": "#5FA04E",
  "Python": "#3776AB",
  "Flutter": "#02569B",
  "TensorFlow": "#FF6F00",
  "MongoDB": "#47A248",
  "PostgreSQL": "#4169E1",
  "Docker": "#2496ED",
  "Kubernetes": "#326CE5",
  "Firebase": "#FFCA28",
};

export function TechLogo({ label, fallback, className }: { label: string; fallback: string; className?: string }) {
  const Icon = LOGOS[label];
  const color = BRAND_COLORS[label] ?? "#FF2323";

  if (!Icon) {
    return <span className={className}>{fallback}</span>;
  }

  return (
    <span className="inline-flex" style={{ ["--brand" as string]: color }}>
      <Icon aria-hidden className={`${className} group-hover:[color:var(--brand)]`} />
    </span>
  );
}
