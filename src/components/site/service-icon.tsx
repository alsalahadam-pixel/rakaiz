import { ArrowLeftRight, Building2, Compass, FileCheck, Gem, Handshake, House, KeyRound, Landmark, TrendingUp, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  handshake: Handshake,
  "trending-up": TrendingUp,
  building: Building2,
  key: KeyRound,
  landmark: Landmark,
  "arrow-left-right": ArrowLeftRight,
  gem: Gem,
  home: House,
  "file-check": FileCheck,
  compass: Compass,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Compass;
  return <Icon className={className} strokeWidth={1.4} aria-hidden />;
}
