import Link from "next/link";
import { formatNumber } from "@/lib/format";

export function AdminPagination({ page, total, size, params }: { page: number; total: number; size: number; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `?${s}` : "?";
  };
  return (
    <nav aria-label="الصفحات" className="mt-6 flex items-center justify-between text-sm">
      <span className="text-muted">
        صفحة {formatNumber(page, "ar")} من {formatNumber(pages, "ar")}
      </span>
      <span className="flex gap-2">
        {page > 1 ? <Link href={href(page - 1)} className="border border-line-strong px-3 py-1.5 hover:bg-ivory">السابق</Link> : null}
        {page < pages ? <Link href={href(page + 1)} className="border border-line-strong px-3 py-1.5 hover:bg-ivory">التالي</Link> : null}
      </span>
    </nav>
  );
}
