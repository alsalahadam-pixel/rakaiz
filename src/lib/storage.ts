import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { supabaseAuthHeaders } from "./supabase-auth";

/**
 * Upload storage with two drivers:
 *  - local: files under UPLOAD_DIR (default .data/uploads), served by /media/[...path]
 *  - supabase: Supabase Storage public bucket via the REST API and the service-role key
 * STORAGE_DRIVER picks one; when it is unset, Supabase is used if SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY are set (serverless hosts have no lasting disk), otherwise local.
 * Images are re-encoded to WebP (max 2400px, EXIF stripped); documents must be PDFs.
 */

export const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 55 * 1024 * 1024;

export class UploadError extends Error {}

type Driver = "local" | "supabase";

function driver(): Driver {
  const named = process.env.STORAGE_DRIVER;
  if (named === "supabase" || named === "local") return named;
  return process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? "supabase" : "local";
}

export function uploadDir(): string {
  return process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.join(process.cwd(), ".data", "uploads");
}

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "media";
  if (!url || !key) throw new UploadError("Supabase storage is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
  return { url, key, bucket };
}

function objectKey(folder: string, ext: string): string {
  const now = new Date();
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "").slice(0, 40) || "misc";
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${safeFolder}/${now.getUTCFullYear()}/${month}/${randomUUID()}.${ext}`;
}

async function put(key: string, body: Buffer, contentType: string): Promise<string> {
  if (driver() === "supabase") {
    const { url, key: serviceKey, bucket } = supabaseConfig();
    const res = await fetch(`${url}/storage/v1/object/${bucket}/${key}`, {
      method: "POST",
      headers: {
        ...supabaseAuthHeaders(serviceKey),
        "Content-Type": contentType,
        "Cache-Control": "31536000",
        "x-upsert": "false",
      },
      body: new Uint8Array(body),
    });
    if (!res.ok) throw new UploadError(`Storage upload failed (${res.status}).`);
    return `${url}/storage/v1/object/public/${bucket}/${key}`;
  }
  const target = path.join(uploadDir(), key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
  return `/media/${key}`;
}

export interface StoredFile {
  url: string;
  size: number;
  mime: string;
}

export async function storeImage(file: File, folder: string): Promise<StoredFile> {
  if (!file || file.size === 0) throw new UploadError("empty");
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError("image_too_large");
  const input = Buffer.from(await file.arrayBuffer());
  let meta: Metadata;
  try {
    meta = await sharp(input).metadata();
  } catch {
    throw new UploadError("not_an_image");
  }
  if (!meta.format || !["jpeg", "png", "webp", "avif", "heif", "tiff"].includes(meta.format)) {
    throw new UploadError("unsupported_image");
  }
  const output = await sharp(input)
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  const url = await put(objectKey(folder, "webp"), output, "image/webp");
  return { url, size: output.length, mime: "image/webp" };
}

export async function storeDocument(file: File, folder: string): Promise<StoredFile> {
  if (!file || file.size === 0) throw new UploadError("empty");
  if (file.size > MAX_DOCUMENT_BYTES) throw new UploadError("document_too_large");
  const body = Buffer.from(await file.arrayBuffer());
  if (body.subarray(0, 5).toString("latin1") !== "%PDF-") throw new UploadError("not_a_pdf");
  const url = await put(objectKey(folder, "pdf"), body, "application/pdf");
  return { url, size: body.length, mime: "application/pdf" };
}

/** MP4 or WebM walkthrough videos, checked by their container signature. */
export async function storeVideo(file: File, folder: string): Promise<StoredFile> {
  if (!file || file.size === 0) throw new UploadError("empty");
  if (file.size > MAX_VIDEO_BYTES) throw new UploadError("video_too_large");
  const body = Buffer.from(await file.arrayBuffer());
  const isMp4 = body.subarray(4, 8).toString("latin1") === "ftyp";
  const isWebm = body.readUInt32BE(0) === 0x1a45dfa3;
  if (!isMp4 && !isWebm) throw new UploadError("not_a_video");
  const [ext, mime] = isMp4 ? ["mp4", "video/mp4"] : ["webm", "video/webm"];
  const url = await put(objectKey(folder, ext), body, mime);
  return { url, size: body.length, mime };
}

/** Best-effort removal of a previously uploaded file. Seeded/static paths are ignored. */
export async function deleteStoredFile(url: string | null | undefined): Promise<void> {
  if (!url) return;
  try {
    if (url.startsWith("/media/")) {
      const root = uploadDir();
      const target = path.resolve(root, url.slice("/media/".length));
      if (target.startsWith(root + path.sep)) await unlink(target);
      return;
    }
    if (driver() === "supabase") {
      const { url: base, key, bucket } = supabaseConfig();
      const prefix = `${base}/storage/v1/object/public/${bucket}/`;
      if (!url.startsWith(prefix)) return;
      await fetch(`${base}/storage/v1/object/${bucket}/${url.slice(prefix.length)}`, {
        method: "DELETE",
        headers: supabaseAuthHeaders(key),
      });
    }
  } catch {
    // Ignore: a missing file should never block a content change.
  }
}

/** Non-empty File entries from a multipart field. */
export function filesFrom(formData: FormData, name: string): File[] {
  return formData.getAll(name).filter((v): v is File => typeof v === "object" && v !== null && "size" in v && v.size > 0);
}
