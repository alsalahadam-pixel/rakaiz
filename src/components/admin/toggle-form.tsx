import { Eye, EyeOff, Star } from "lucide-react";
import { PendingButton } from "./admin-form";
import { cn } from "@/lib/cn";

/** Small server-action form that flips a boolean flag from a table row. */
export function ToggleForm({ action, on, kind }: { action: () => Promise<void>; on: boolean; kind: "published" | "featured" | "active" }) {
  const labels = {
    published: on ? ["منشور", "إلغاء النشر"] : ["مسودة", "نشر"],
    featured: on ? ["مميز", "إلغاء التمييز"] : ["عادي", "تمييز"],
    active: on ? ["نشط", "إيقاف"] : ["موقوف", "تفعيل"],
  }[kind];
  const Icon = kind === "featured" ? Star : on ? Eye : EyeOff;
  return (
    <form action={action}>
      <PendingButton
        variant="ghost"
        className={cn("!h-8 !px-2 text-xs", on ? (kind === "featured" ? "text-gold-deep" : "text-success") : "text-muted")}
        title={labels[1]}
      >
        <Icon className={cn("size-3.5", kind === "featured" && on ? "fill-current" : "")} aria-hidden />
        {labels[0]}
        <span className="sr-only"> — {labels[1]}</span>
      </PendingButton>
    </form>
  );
}
