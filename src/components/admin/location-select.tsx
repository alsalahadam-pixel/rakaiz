"use client";

import Link from "next/link";
import { useState } from "react";
import { SelectField } from "./fields";

export interface CityOption {
  id: string;
  name_ar: string;
  neighborhoods: { id: string; name_ar: string }[];
}

/** City + neighbourhood pair; the neighbourhood list follows the chosen city. */
export function LocationSelect({ cities, cityId, neighborhoodId, required = false }: {
  cities: CityOption[];
  cityId?: string | null;
  neighborhoodId?: string | null;
  required?: boolean;
}) {
  const [city, setCity] = useState(cityId ?? "");
  const hoods = cities.find((c) => c.id === city)?.neighborhoods ?? [];
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField
        name="city_id"
        label="المدينة"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder={required ? "اختر المدينة" : "— بدون —"}
        options={cities.map((c) => ({ value: c.id, label: c.name_ar }))}
      />
      <SelectField
        key={city}
        name="neighborhood_id"
        label="الحي"
        optional
        defaultValue={hoods.some((h) => h.id === neighborhoodId) ? neighborhoodId! : ""}
        placeholder={hoods.length ? "— اختر الحي —" : "لا توجد أحياء لهذه المدينة"}
        disabled={!hoods.length}
        options={hoods.map((h) => ({ value: h.id, label: h.name_ar }))}
        hint={<Link href="/admin/locations" className="underline">إدارة المدن والأحياء</Link>}
      />
    </div>
  );
}
