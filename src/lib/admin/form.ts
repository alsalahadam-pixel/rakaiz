import "server-only";
import { parseNumber } from "@/lib/format";

/**
 * Small, explicit FormData readers for admin forms. Every value is trimmed and
 * length-capped; numbers accept Arabic-Indic digits and thousands separators.
 */
export type FieldErrors = Record<string, string>;

export interface AdminFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fields?: FieldErrors;
}

export const idleState: AdminFormState = { status: "idle" };

export function text(fd: FormData, name: string, max = 500): string {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function longText(fd: FormData, name: string, max = 20000): string {
  const v = fd.get(name);
  return typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}

export function optText(fd: FormData, name: string, max = 500): string | null {
  return text(fd, name, max) || null;
}

export function num(fd: FormData, name: string): number | null {
  const v = fd.get(name);
  if (typeof v !== "string" || v.trim() === "") return null;
  const n = parseNumber(v);
  return n == null || !Number.isFinite(n) ? null : n;
}

export function int(fd: FormData, name: string): number | null {
  const n = num(fd, name);
  return n == null ? null : Math.round(n);
}

export function bool(fd: FormData, name: string): boolean {
  const v = fd.get(name);
  return v === "on" || v === "true" || v === "1";
}

/** Values of a multi-value field limited to an allowed vocabulary. */
export function pickList<T extends string>(fd: FormData, name: string, allowed: readonly T[]): T[] {
  const set = new Set(fd.getAll(name).filter((v): v is string => typeof v === "string"));
  return allowed.filter((a) => set.has(a));
}

/** One item per line, blank lines dropped. */
export function lines(fd: FormData, name: string, maxItems = 30, maxLen = 300): string[] {
  return longText(fd, name)
    .split("\n")
    .map((l) => l.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function uuid(fd: FormData, name: string): string | null {
  const v = text(fd, name, 64);
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v : null;
}

export function oneOf<T extends string>(fd: FormData, name: string, allowed: readonly T[], fallback: T): T {
  const v = text(fd, name, 64);
  return (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

/** An https URL or a site-relative path; anything else is rejected. */
export function safeUrl(fd: FormData, name: string, opts: { allowRelative?: boolean } = {}): string | null | undefined {
  const v = text(fd, name, 1000);
  if (!v) return null;
  if (opts.allowRelative && /^\/(?!\/)[^\s]*$/.test(v)) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function isoDate(fd: FormData, name: string): string | null | undefined {
  const v = text(fd, name, 20);
  if (!v) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : undefined;
}

export function fail(fields: FieldErrors, message = "راجع الحقول المظللة ثم أعد المحاولة."): AdminFormState {
  return { status: "error", message, fields };
}

export function success(message = "تم حفظ التغييرات."): AdminFormState {
  return { status: "success", message };
}
