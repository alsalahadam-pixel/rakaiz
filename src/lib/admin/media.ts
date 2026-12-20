import "server-only";
import { sql } from "@/lib/db";
import { deleteStoredFile, filesFrom, storeDocument, storeImage, storeVideo, UploadError, type StoredFile } from "@/lib/storage";

export interface ImageInput {
  url: string;
  alt_ar: string;
  alt_en: string;
}

const UPLOAD_MESSAGES: Record<string, string> = {
  image_too_large: "حجم إحدى الصور يتجاوز ١٢ ميجابايت.",
  not_an_image: "أحد الملفات ليس صورة صالحة.",
  unsupported_image: "صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP.",
  document_too_large: "حجم المستند يتجاوز ٢٠ ميجابايت.",
  not_a_pdf: "المستندات يجب أن تكون بصيغة PDF.",
  video_too_large: "حجم الفيديو يتجاوز ٥٥ ميجابايت.",
  not_a_video: "الفيديو يجب أن يكون بصيغة MP4 أو WebM.",
};

export function uploadMessage(err: unknown): string {
  if (err instanceof UploadError) return UPLOAD_MESSAGES[err.message] ?? `تعذّر رفع الملف: ${err.message}`;
  return "تعذّر رفع الملف. حاول مرة أخرى.";
}

const isSafeUrl = (u: unknown): u is string =>
  typeof u === "string" && u.length < 1000 && (/^\/(?!\/)\S*$/.test(u) || /^https:\/\/\S+$/.test(u));

/** Existing images the editor kept, in their chosen order (JSON written by the ImageManager component). */
export function keptImages(fd: FormData, name = "images_json"): ImageInput[] {
  const raw = fd.get(name);
  if (typeof raw !== "string" || !raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && isSafeUrl(x.url))
      .slice(0, 60)
      .map((x) => ({
        url: x.url as string,
        alt_ar: typeof x.alt_ar === "string" ? x.alt_ar.trim().slice(0, 200) : "",
        alt_en: typeof x.alt_en === "string" ? x.alt_en.trim().slice(0, 200) : "",
      }));
  } catch {
    return [];
  }
}

export async function uploadImages(fd: FormData, field: string, folder: string): Promise<ImageInput[]> {
  const files = filesFrom(fd, field).slice(0, 30);
  const out: ImageInput[] = [];
  for (const f of files) {
    const stored = await storeImage(f, folder);
    out.push({ url: stored.url, alt_ar: "", alt_en: "" });
  }
  return out;
}

export async function uploadOne(fd: FormData, field: string, folder: string, kind: "image" | "document" | "video"): Promise<StoredFile | null> {
  const [file] = filesFrom(fd, field);
  if (!file) return null;
  if (kind === "image") return storeImage(file, folder);
  if (kind === "document") return storeDocument(file, folder);
  return storeVideo(file, folder);
}

/** Replaces an entity's gallery rows with the given ordered list and removes files no longer used. */
export async function replaceGallery(
  table: "property_images" | "project_images",
  fk: "property_id" | "project_id",
  entityId: string,
  images: ImageInput[],
): Promise<void> {
  const before = await sql<{ url: string }[]>`select url from ${sql(table)} where ${sql(fk)} = ${entityId}`;
  await sql.begin(async (tx) => {
    await tx`delete from ${tx(table)} where ${tx(fk)} = ${entityId}`;
    let i = 0;
    for (const img of images) {
      await tx`insert into ${tx(table)} (${tx(fk)}, url, alt_ar, alt_en, sort_order)
        values (${entityId}, ${img.url}, ${img.alt_ar}, ${img.alt_en}, ${i++})`;
    }
  });
  const keep = new Set(images.map((i) => i.url));
  await Promise.all(before.filter((b) => !keep.has(b.url)).map((b) => deleteStoredFile(b.url)));
}

/** Deletes a replaced single file (logo, cover, video) when it was an upload. */
export async function dropIfReplaced(oldUrl: string | null | undefined, newUrl: string | null | undefined) {
  if (oldUrl && oldUrl !== newUrl) await deleteStoredFile(oldUrl);
}
