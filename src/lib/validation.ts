import { z } from "zod";
import { CONTACT_METHODS, LEAD_TYPES } from "./catalog";
import { normalizeDigits, parseNumber } from "./format";

/** Normalises Saudi mobile numbers to +9665XXXXXXXX; returns null if invalid. */
export function normalizeSaudiMobile(input: string): string | null {
  let s = normalizeDigits(input).replace(/[-()]/g, "");
  if (s.startsWith("00")) s = `+${s.slice(2)}`;
  if (s.startsWith("+966")) s = s.slice(4);
  else if (s.startsWith("966")) s = s.slice(3);
  if (s.startsWith("0")) s = s.slice(1);
  return /^5\d{8}$/.test(s) ? `+966${s}` : null;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const optionalUuid = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : undefined));

const optionalAmount = z
  .union([z.string(), z.number()])
  .optional()
  .transform((v) => {
    const n = parseNumber(v as string | number | undefined);
    return n != null && n >= 0 && n < 1e12 ? n : undefined;
  });

export const leadSchema = z
  .object({
    type: z.enum(LEAD_TYPES),
    source: z.string().trim().min(1).max(200),
    locale: z.enum(["ar", "en"]).default("ar"),
    full_name: z.string().trim().min(3, "fullName").max(120, "fullName"),
    phone: z
      .string()
      .trim()
      .transform((v, ctx) => {
        const n = normalizeSaudiMobile(v);
        if (!n) {
          ctx.addIssue({ code: "custom", message: "phone" });
          return z.NEVER;
        }
        return n;
      }),
    email: z
      .string()
      .trim()
      .max(160)
      .optional()
      .transform((v) => (v ? v.toLowerCase() : undefined))
      .refine((v) => !v || z.email().safeParse(v).success, "email"),
    message: optionalText(2000),
    nationality: z
      .enum(["saudi", "non_saudi", ""])
      .optional()
      .transform((v) => (v ? v : undefined)),
    monthly_salary: optionalAmount,
    preferred_contact: z.enum(CONTACT_METHODS).default("phone"),
    preferred_time: optionalText(40),
    property_id: optionalUuid,
    project_id: optionalUuid,
    service_id: optionalUuid,
    bank_id: optionalUuid,
    property_value: optionalAmount,
    financing_amount: optionalAmount,
    details: z
      .string()
      .max(6000)
      .optional()
      .transform((v) => {
        if (!v) return {};
        try {
          const parsed = JSON.parse(v);
          return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
        } catch {
          return {};
        }
      }),
    consent: z
      .union([z.literal("on"), z.literal("true"), z.literal("1")], { message: "consent" })
      .transform(() => true),
  })
  .superRefine((v, ctx) => {
    if (v.preferred_contact === "email" && !v.email) ctx.addIssue({ code: "custom", path: ["email"], message: "email" });
    if (v.type === "financing") {
      if (!v.monthly_salary) ctx.addIssue({ code: "custom", path: ["monthly_salary"], message: "salary" });
      if (!v.nationality) ctx.addIssue({ code: "custom", path: ["nationality"], message: "nationality" });
    }
  });

export type LeadInput = z.infer<typeof leadSchema>;

export type FieldErrors = Record<string, string>;

export function zodFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
