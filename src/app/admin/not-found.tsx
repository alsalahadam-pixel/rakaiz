import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-lg px-6 py-24 text-center">
      <p className="font-display text-5xl text-bronze">٤٠٤</p>
      <h1 className="mt-4 text-xl font-medium">العنصر غير موجود</h1>
      <p className="mt-2 text-sm text-muted">ربما حُذف أو أن الرابط غير صحيح.</p>
      <Link href="/admin" className="mt-6 inline-block text-sm text-bronze underline">العودة إلى لوحة التحكم</Link>
    </div>
  );
}
