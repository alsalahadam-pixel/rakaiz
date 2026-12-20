"use server";

import { after } from "next/server";
import { sql } from "@/lib/db";
import { isRateLimited, recordRateLimitEvent } from "@/lib/rate-limit";
import { clientIp, hashIp, userAgent } from "@/lib/request";
import { leadSchema, zodFieldErrors, type FieldErrors } from "@/lib/validation";
import { getDictionary } from "@/lib/i18n";
import { LEAD_MIN_FILL_MS } from "@/lib/spam";

export type LeadFormState =
  | { status: "idle" }
  | { status: "success"; ref: string }
  | { status: "error"; reason: "fields" | "rate" | "generic"; fields?: FieldErrors };

export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  // Spam trap 1: a hidden honeypot field that people never see.
  if (String(formData.get("company_website") ?? "") !== "") return { status: "success", ref: "—" };

  // Field errors come before the timing trap, so a person who submits an incomplete
  // form quickly sees what to fix instead of a false confirmation.
  const raw = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, v as string]),
  );
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", reason: "fields", fields: zodFieldErrors(parsed.error) };
  }
  const lead = parsed.data;

  // Spam trap 2: a minimum time on the form. The form waits this out before sending, so
  // only direct automated posts land here. Respond like a success; nothing is stored.
  const startedAt = Number(formData.get("started_at") ?? 0);
  if (!startedAt || Date.now() - startedAt < LEAD_MIN_FILL_MS) return { status: "success", ref: "—" };

  const ipHash = hashIp(await clientIp());
  if (
    (await isRateLimited("lead", ipHash, 5, 10 * 60)) ||
    (await isRateLimited("lead", ipHash, 25, 24 * 60 * 60))
  ) {
    return { status: "error", reason: "rate" };
  }

  try {
    const ua = await userAgent();
    const [row] = await sql<{ id: string }[]>`
      insert into leads (type, full_name, phone, email, nationality, monthly_salary, preferred_contact, preferred_time,
        message, property_id, project_id, service_id, bank_id, property_value, financing_amount, source, details,
        consent, locale, ip_hash, user_agent)
      values (${lead.type}, ${lead.full_name}, ${lead.phone}, ${lead.email ?? null}, ${lead.nationality ?? null},
        ${lead.monthly_salary ?? null}, ${lead.preferred_contact}, ${lead.preferred_time ?? null}, ${lead.message ?? null},
        (select id from properties where id = ${lead.property_id ?? null}::uuid),
        (select id from projects where id = ${lead.project_id ?? null}::uuid),
        (select id from services where id = ${lead.service_id ?? null}::uuid),
        (select id from banks where id = ${lead.bank_id ?? null}::uuid),
        ${lead.property_value ?? null}, ${lead.financing_amount ?? null}, ${lead.source},
        ${sql.json(lead.details as never)}, ${lead.consent}, ${lead.locale}, ${ipHash}, ${ua})
      returning id`;
    await recordRateLimitEvent("lead", ipHash);
    await sql`insert into activity_log (action, entity, entity_id, summary)
      values ('lead.created', 'lead', ${row.id}, ${`طلب جديد (${getDictionary("ar").leadTypes[lead.type]}): ${lead.full_name}`})`;

    const webhook = process.env.LEAD_WEBHOOK_URL;
    if (webhook) {
      after(async () => {
        try {
          await fetch(webhook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event: "lead.created", id: row.id, type: lead.type, name: lead.full_name, source: lead.source }),
            signal: AbortSignal.timeout(5000),
          });
        } catch {
          // Notification is best-effort; the lead is already stored.
        }
      });
    }

    return { status: "success", ref: row.id.slice(0, 8).toUpperCase() };
  } catch (err) {
    console.error("[lead] insert failed", err);
    return { status: "error", reason: "generic" };
  }
}
