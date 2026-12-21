/**
 * Cached read model for the public website. Every function is cached with
 * `use cache` and tagged; admin mutations call updateTag() on the same tags.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "@/lib/db";
import { PAGE_SIZE, type PropertyFilters } from "@/lib/filters";
import type {
  Bank, City, ImageRow, ProjectCard, ProjectDetail, ProjectDocument, PropertyCard, PropertyDetail, Service, SiteSettings,
} from "@/lib/types";

export const TAGS = {
  properties: "properties",
  projects: "projects",
  services: "services",
  banks: "banks",
  settings: "settings",
  locations: "locations",
} as const;

/** postgres.js returns RowList (an Array subclass); cached values must be plain arrays. */
async function rows<T>(query: PromiseLike<readonly T[]>): Promise<T[]> {
  return Array.from(await query);
}

const propertyCardColumns = sql`
  p.id, p.slug, p.reference_code, p.title_ar, p.title_en, p.property_type, p.purpose, p.price,
  p.bedrooms, p.bathrooms, p.area_sqm, p.availability, p.payment_options, p.cover_image,
  p.is_featured, p.is_demo, p.created_at,
  c.slug as city_slug, c.name_ar as city_name_ar, c.name_en as city_name_en,
  n.slug as neighborhood_slug, n.name_ar as neighborhood_name_ar, n.name_en as neighborhood_name_en,
  pr.slug as project_slug, pr.name_ar as project_name_ar, pr.name_en as project_name_en`;

const propertyJoins = sql`
  from properties p
  left join cities c on c.id = p.city_id
  left join neighborhoods n on n.id = p.neighborhood_id
  left join projects pr on pr.id = p.project_id and pr.is_published`;

const projectCardColumns = sql`
  pj.id, pj.slug, pj.name_ar, pj.name_en, pj.tagline_ar, pj.tagline_en, pj.cover_image, pj.starting_price,
  pj.status, pj.completion_percent, pj.completion_date, pj.property_types, pj.total_units, pj.is_featured, pj.is_demo,
  c.slug as city_slug, c.name_ar as city_name_ar, c.name_en as city_name_en,
  n.slug as neighborhood_slug, n.name_ar as neighborhood_name_ar, n.name_en as neighborhood_name_en,
  (select count(*)::int from properties u
     where u.project_id = pj.id and u.is_published and u.availability in ('available', 'coming_soon')) as available_units`;

const projectJoins = sql`
  from projects pj
  left join cities c on c.id = pj.city_id
  left join neighborhoods n on n.id = pj.neighborhood_id`;

// ---------------------------------------------------------------------------
// Settings & locations
// ---------------------------------------------------------------------------
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);
  const settingRows = await sql<{ key: string; value: unknown }[]>`select key, value from site_settings`;
  const map = Object.fromEntries(settingRows.map((r) => [r.key, r.value])) as Partial<SiteSettings>;
  return {
    company: map.company ?? ({} as SiteSettings["company"]),
    social: map.social ?? ({} as SiteSettings["social"]),
    home: map.home ?? ({ stats: [], values: [] } as unknown as SiteSettings["home"]),
    calculator: map.calculator ?? ({} as SiteSettings["calculator"]),
  };
}

export async function getCities(): Promise<City[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.locations);
  const cities = await sql<Omit<City, "neighborhoods">[]>`
    select id, slug, name_ar, name_en, sort_order from cities order by sort_order, name_ar`;
  const hoods = await sql<City["neighborhoods"]>`
    select id, city_id, slug, name_ar, name_en, sort_order from neighborhoods order by sort_order, name_ar`;
  return Array.from(cities, (c) => ({ ...c, neighborhoods: Array.from(hoods).filter((h) => h.city_id === c.id) }));
}

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------
export async function getFeaturedProperties(limit = 6): Promise<PropertyCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);
  return rows(sql<PropertyCard[]>`
    select ${propertyCardColumns} ${propertyJoins}
    where p.is_published and p.availability <> 'sold'
    order by p.is_featured desc, p.created_at desc limit ${limit}`);
}

export async function searchProperties(
  f: PropertyFilters,
): Promise<{ items: PropertyCard[]; total: number; page: number; pageCount: number }> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);

  const where = sql`
    where p.is_published
    ${f.city ? sql`and c.slug = ${f.city}` : sql``}
    ${f.neighborhood ? sql`and n.slug = ${f.neighborhood}` : sql``}
    ${f.type ? sql`and p.property_type = ${f.type}` : sql``}
    ${f.minPrice ? sql`and p.price >= ${f.minPrice}` : sql``}
    ${f.maxPrice ? sql`and p.price <= ${f.maxPrice}` : sql``}
    ${f.minBedrooms ? sql`and p.bedrooms >= ${f.minBedrooms}` : sql``}
    ${f.minArea ? sql`and p.area_sqm >= ${f.minArea}` : sql``}
    ${f.method === "cash" ? sql`and 'cash' = any(p.payment_options)` : sql``}
    ${f.method === "financing" ? sql`and 'bank_financing' = any(p.payment_options)` : sql``}
    ${f.purpose ? sql`and p.purpose in (${f.purpose}, 'both')` : sql``}
    ${f.availability ? sql`and p.availability = ${f.availability}` : sql``}
    ${f.project ? sql`and pr.slug = ${f.project}` : sql``}`;

  const order =
    f.sort === "price_asc"
      ? sql`order by p.price asc, p.created_at desc`
      : f.sort === "price_desc"
        ? sql`order by p.price desc, p.created_at desc`
        : f.sort === "featured"
          ? sql`order by p.is_featured desc, p.created_at desc`
          : sql`order by p.created_at desc`;

  const [{ total }] = await sql<{ total: number }[]>`select count(*)::int as total ${propertyJoins} ${where}`;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(f.page, pageCount);
  const items = await rows(sql<PropertyCard[]>`
    select ${propertyCardColumns} ${propertyJoins} ${where} ${order}
    limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`);
  return { items, total, page, pageCount };
}

export async function getPropertyBySlug(slug: string): Promise<PropertyDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);
  const [row] = await sql<Omit<PropertyDetail, "images">[]>`
    select ${propertyCardColumns},
      p.description_ar, p.description_en, p.city_id, p.neighborhood_id, p.project_id, p.address_ar, p.address_en,
      p.latitude, p.longitude, p.land_area_sqm, p.floor_number, p.year_built, p.parking_spaces, p.street_width_m,
      p.facing, p.amenities, p.expected_annual_rent, p.video_url, p.video_poster, p.map_url, p.is_published, p.updated_at
    ${propertyJoins}
    where p.slug = ${slug} and p.is_published`;
  if (!row) return null;
  const images = await rows(sql<ImageRow[]>`
    select id, url, alt_ar, alt_en, sort_order from property_images where property_id = ${row.id} order by sort_order, created_at`);
  return { ...row, images };
}

export async function getRelatedProperties(
  propertyId: string,
  type: string,
  citySlug: string | null,
  limit = 3,
): Promise<PropertyCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);
  return rows(sql<PropertyCard[]>`
    select ${propertyCardColumns} ${propertyJoins}
    where p.is_published and p.id <> ${propertyId} and p.availability <> 'sold'
      and (p.property_type = ${type} or c.slug = ${citySlug})
    order by (p.property_type = ${type})::int + (c.slug is not distinct from ${citySlug})::int desc, p.created_at desc
    limit ${limit}`);
}

export async function getPublishedPropertySlugs(): Promise<{ slug: string; updated_at: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);
  return rows(sql`select slug, updated_at from properties where is_published order by created_at desc`);
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
export async function getProjects(opts: { featuredOnly?: boolean; limit?: number } = {}): Promise<ProjectCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects, TAGS.properties);
  return rows(sql<ProjectCard[]>`
    select ${projectCardColumns} ${projectJoins}
    where pj.is_published ${opts.featuredOnly ? sql`and pj.is_featured` : sql``}
    order by pj.sort_order, pj.created_at desc
    ${opts.limit ? sql`limit ${opts.limit}` : sql``}`);
}

export async function getProjectBySlug(slug: string): Promise<ProjectDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects, TAGS.properties);
  const [row] = await sql<Omit<ProjectDetail, "images" | "documents">[]>`
    select ${projectCardColumns}, pj.description_ar, pj.description_en, pj.city_id, pj.neighborhood_id,
      pj.address_ar, pj.address_en, pj.latitude, pj.longitude, pj.features_ar, pj.features_en,
      pj.video_url, pj.video_poster, pj.map_url, pj.is_published, pj.sort_order, pj.updated_at
    ${projectJoins}
    where pj.slug = ${slug} and pj.is_published`;
  if (!row) return null;
  const images = await rows(sql<ImageRow[]>`
    select id, url, alt_ar, alt_en, sort_order from project_images where project_id = ${row.id} order by sort_order, created_at`);
  const documents = await rows(sql<ProjectDocument[]>`
    select id, title_ar, title_en, url, mime_type, size_bytes, sort_order
    from project_documents where project_id = ${row.id} order by sort_order, created_at`);
  return { ...row, images, documents };
}

export async function getProjectUnits(projectId: string): Promise<PropertyCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);
  return rows(sql<PropertyCard[]>`
    select ${propertyCardColumns} ${propertyJoins}
    where p.is_published and p.project_id = ${projectId}
    order by (p.availability = 'sold')::int, p.price asc`);
}

export async function getPublishedProjectSlugs(): Promise<{ slug: string; updated_at: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);
  return rows(sql`select slug, updated_at from projects where is_published order by sort_order`);
}

// ---------------------------------------------------------------------------
// Services & banks
// ---------------------------------------------------------------------------
export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.services);
  return rows(sql<Service[]>`select * from services where is_published order by sort_order, created_at`);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.services);
  const [row] = await sql<Service[]>`select * from services where slug = ${slug} and is_published`;
  return row ?? null;
}

export async function getActiveBanks(): Promise<Bank[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.banks);
  return rows(sql<Bank[]>`
    select id, slug, name_ar, name_en, logo_url, annual_rate, rate_kind, rate_structure, max_term_years,
      notes_ar, notes_en, source_url, last_verified_at, rate_status, is_active, sort_order, updated_at
    from banks where is_active order by sort_order, name_ar`);
}

export async function getPublishedServiceSlugs(): Promise<{ slug: string; updated_at: Date }[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.services);
  return rows(sql`select slug, updated_at from services where is_published order by sort_order`);
}
