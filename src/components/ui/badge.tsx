import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "burgundy" | "gold" | "success" | "warning" | "danger" | "light";

const tones: Record<Tone, string> = {
  neutral: "bg-paper-2 text-ink-2",
  burgundy: "bg-burgundy text-cream",
  gold: "bg-champagne text-[#6b4f1f]",
  success: "bg-[#e3efe7] text-success",
  warning: "bg-[#f6ead2] text-warning",
  danger: "bg-[#f8e3e0] text-danger",
  light: "bg-cream/92 text-ink backdrop-blur-sm",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-xs font-medium leading-5", tones[tone], className)}>
      {children}
    </span>
  );
}
