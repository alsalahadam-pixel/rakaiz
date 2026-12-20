import "server-only";
import { sql } from "@/lib/db";
import type { EditableProperty } from "@/components/admin/editors/property-editor";
import type { ManagedImage } from "@/components/admin/image-manager";

export async function loadProperty(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [row] = await sql<(EditableProperty & { id: string; reference_code: string; created_at: Date; updated_at: Date })[]>`
    select * from properties where id = ${id}`;
  if (!row) return null;
  const images = await sql<ManagedImage[]>`select url, alt_ar, alt_en from property_images where property_id = ${id} order by sort_order`;
  return { property: row, images: Array.from(images).map((i) => ({ ...i })) };
}

export async function loadProject(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [row] = await sql<(import("@/components/admin/editors/project-editor").EditableProject & { id: string; created_at: Date; updated_at: Date })[]>`
    select * from projects where id = ${id}`;
  if (!row) return null;
  const [images, documents, units] = await Promise.all([
    sql<ManagedImage[]>`select url, alt_ar, alt_en from project_images where project_id = ${id} order by sort_order`,
    sql<{ id: string; title_ar: string; url: string; size_bytes: number | null }[]>`
      select id, title_ar, url, size_bytes from project_documents where project_id = ${id} order by sort_order`,
    sql<{ id: string; title_ar: string; reference_code: string; price: number; availability: string; is_published: boolean }[]>`
      select id, title_ar, reference_code, price, availability, is_published from properties where project_id = ${id} order by price`,
  ]);
  return {
    project: row,
    images: Array.from(images).map((i) => ({ ...i })),
    documents: Array.from(documents),
    units: Array.from(units),
  };
}
