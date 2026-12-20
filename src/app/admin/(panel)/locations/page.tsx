import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { deleteCity, deleteNeighborhood, saveCity, saveNeighborhood } from "@/lib/actions/admin/locations";
import { formatNumber } from "@/lib/format";
import { AdminPageHeader, AdminSkeleton, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/admin-form";
import { PlaceForm } from "@/components/admin/editors/location-forms";

export const metadata: Metadata = { title: "المدن والأحياء" };

async function LocationsContent() {
  const me = await requireAdmin();
  const [cities, hoods] = await Promise.all([
    sql<{ id: string; slug: string; name_ar: string; name_en: string; sort_order: number; listings: number }[]>`
      select c.*, (select count(*)::int from properties p where p.city_id = c.id) +
        (select count(*)::int from projects pj where pj.city_id = c.id) as listings
      from cities c order by c.sort_order, c.name_ar`,
    sql<{ id: string; city_id: string; slug: string; name_ar: string; name_en: string; sort_order: number; listings: number }[]>`
      select n.*, (select count(*)::int from properties p where p.neighborhood_id = n.id) as listings
      from neighborhoods n order by n.sort_order, n.name_ar`,
  ]);
  return (
    <>
      <AdminPageHeader title="المدن والأحياء" description="تظهر في فلاتر البحث وفي نماذج العقارات والمشاريع." />
      <Panel title="إضافة مدينة" className="mb-8">
        <PlaceForm action={saveCity.bind(null, null)} submitLabel="إضافة" />
      </Panel>
      <div className="space-y-6">
        {cities.map((c) => {
          const list = hoods.filter((h) => h.city_id === c.id);
          return (
            <Panel
              key={c.id}
              title={`${c.name_ar} — ${formatNumber(list.length, "ar")} حي · ${formatNumber(c.listings, "ar")} إعلان`}
              action={
                me.role === "admin" ? (
                  <ConfirmButton
                    action={deleteCity.bind(null, c.id)}
                    message={`حذف مدينة «${c.name_ar}» وجميع أحيائها؟ العقارات والمشاريع المرتبطة ستبقى بدون مدينة (${c.listings}).`}
                    variant="ghost"
                    className="!h-7 text-xs text-danger"
                  >
                    حذف المدينة
                  </ConfirmButton>
                ) : null
              }
            >
              <PlaceForm action={saveCity.bind(null, c.id)} place={c} submitLabel="حفظ" />
              <div className="mt-6 border-t border-line pt-5">
                <p className="mb-3 text-sm font-medium text-ink-2">الأحياء</p>
                <ul className="space-y-3">
                  {list.map((h) => (
                    <li key={h.id} className="grid items-end gap-3 border-b border-line pb-3 last:border-b-0 sm:grid-cols-[1fr_auto]">
                      <PlaceForm action={saveNeighborhood.bind(null, h.id)} place={h} cityId={c.id} submitLabel="حفظ" compact />
                      <div className="flex items-center gap-2 pb-1">
                        <span className="text-xs text-muted">{formatNumber(h.listings, "ar")} عقار</span>
                        <ConfirmButton action={deleteNeighborhood.bind(null, h.id)} message={`حذف حي «${h.name_ar}»؟`} variant="ghost" className="!h-8 text-xs text-danger">
                          حذف
                        </ConfirmButton>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 bg-paper/60 p-4">
                  <p className="mb-2 text-xs font-medium text-muted">إضافة حي إلى {c.name_ar}</p>
                  <PlaceForm action={saveNeighborhood.bind(null, null)} cityId={c.id} submitLabel="إضافة" compact />
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}

export default function LocationsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <LocationsContent />
    </Suspense>
  );
}
