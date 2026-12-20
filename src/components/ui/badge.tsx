import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "forest" | "bronze" | "success" | "warning" | "danger" | "light";

const tones: Record<Tone, string> = {
  neutral: "bg-paper-2 text-ink-2",
  forest: "bg-forest text-paper",
  bronze: "bg-[#efe3cd] text-[#6f5329]",
  success: "bg-[#e3efe7] text-success",
  warning: "bg-[#f6ead2] text-warning",
  danger: "bg-[#f5e1de] text-danger",
  light: "bg-ivory/92 text-ink backdrop-blur-sm",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-xs font-medium leading-5", tones[tone], className)}>
      {children}
    </span>
  );
}
