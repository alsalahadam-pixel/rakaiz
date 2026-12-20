import { AVAILABILITY, BUDGET_RANGES, PROPERTY_TYPES, type Availability, type PropertyType } from "./catalog";
import { parseNumber } from "./format";

export const SORTS = ["newest", "price_asc", "price_desc", "featured"] as const;
export type Sort = (typeof SORTS)[number];

export interface PropertyFilters {
  city?: string;
  neighborhood?: string;
  type?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  minArea?: number;
  method?: "cash" | "financing";
  purpose?: "residential" | "investment";
  availability?: Availability;
  project?: string;
  sort: Sort;
  page: number;
}

export const PAGE_SIZE = 12;

type Params = Record<string, string | string[] | undefined>;

function one(params: Params, key: string): string | undefined {
  const v = params[key];
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.trim() !== "" ? s.trim() : undefined;
}

function positive(params: Params, key: string): number | undefined {
  const n = parseNumber(one(params, key));
  return n != null && n > 0 ? n : undefined;
}

const slugRe = /^[a-z0-9-]{1,80}$/;

export function parsePropertyFilters(params: Params): PropertyFilters {
  const city = one(params, "city");
  const neighborhood = one(params, "neighborhood");
  const type = one(params, "type");
  const method = one(params, "method");
  const purpose = one(params, "purpose");
  const availability = one(params, "availability");
  const project = one(params, "project");
  const sort = one(params, "sort");
  const page = Math.max(1, Math.min(500, Math.floor(parseNumber(one(params, "page")) ?? 1)));
  let minPrice = positive(params, "minPrice");
  let maxPrice = positive(params, "maxPrice");
  // The hero search sends a named budget range; explicit min/max values take precedence.
  const budget = BUDGET_RANGES.find((b) => b.key === one(params, "budget"));
  if (budget && minPrice === undefined && maxPrice === undefined) {
    minPrice = budget.min;
    maxPrice = budget.max;
  }
  if (minPrice && maxPrice && minPrice > maxPrice) [minPrice, maxPrice] = [maxPrice, minPrice];
  return {
    city: city && slugRe.test(city) ? city : undefined,
    neighborhood: city && neighborhood && slugRe.test(neighborhood) ? neighborhood : undefined,
    type: (PROPERTY_TYPES as readonly string[]).includes(type ?? "") ? (type as PropertyType) : undefined,
    minPrice,
    maxPrice,
    minBedrooms: positive(params, "minBedrooms"),
    minArea: positive(params, "minArea"),
    method: method === "cash" || method === "financing" ? method : undefined,
    purpose: purpose === "residential" || purpose === "investment" ? purpose : undefined,
    availability: (AVAILABILITY as readonly string[]).includes(availability ?? "") ? (availability as Availability) : undefined,
    project: project && slugRe.test(project) ? project : undefined,
    sort: (SORTS as readonly string[]).includes(sort ?? "") ? (sort as Sort) : "newest",
    page,
  };
}

/** Serialises filters back to a query string (omitting defaults) for links and pagination. */
export function filtersToQuery(filters: Partial<PropertyFilters>, overrides: Partial<PropertyFilters> = {}): string {
  const merged = { ...filters, ...overrides };
  const q = new URLSearchParams();
  const keys: (keyof PropertyFilters)[] = [
    "city", "neighborhood", "type", "minPrice", "maxPrice", "minBedrooms", "minArea",
    "method", "purpose", "availability", "project", "sort", "page",
  ];
  for (const k of keys) {
    const v = merged[k];
    if (v === undefined || v === null || v === "") continue;
    if (k === "sort" && v === "newest") continue;
    if (k === "page" && v === 1) continue;
    q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function activeFilterCount(f: PropertyFilters): number {
  return [f.city, f.neighborhood, f.type, f.minPrice, f.maxPrice, f.minBedrooms, f.minArea, f.method, f.purpose, f.availability, f.project]
    .filter((v) => v !== undefined).length;
}
