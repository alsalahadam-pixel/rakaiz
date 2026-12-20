import "server-only";
import { sql } from "@/lib/db";
import type { CityOption } from "@/components/admin/location-select";

/** Admin reads are deliberately uncached: editors must always see the current database state. */

export async function cityOptions(): Promise<CityOption[]> {
  const cities = await sql<{ id: string; name_ar: string }[]>`select id, name_ar from cities order by sort_order, name_ar`;
  const hoods = await sql<{ id: string; city_id: string; name_ar: string }[]>`
    select id, city_id, name_ar from neighborhoods order by sort_order, name_ar`;
  return cities.map((c) => ({
    id: c.id,
    name_ar: c.name_ar,
    neighborhoods: hoods.filter((h) => h.city_id === c.id).map((h) => ({ id: h.id, name_ar: h.name_ar })),
  }));
}

export async function projectOptions() {
  return Array.from(await sql<{ id: string; name_ar: string; city_id: string | null; neighborhood_id: string | null }[]>`
    select id, name_ar, city_id, neighborhood_id from projects order by sort_order, name_ar`);
}

export async function dashboardStats() {
  const [row] = await sql<{
    properties: number; active_properties: number; projects: number; published_projects: number;
    leads: number; new_leads: number; financing_leads: number; open_follow_ups: number; overdue_follow_ups: number;
    leads_30d: number; demo_banks: number; active_banks: number; demo_properties: number; demo_projects: number;
  }[]>`
    select
      (select count(*)::int from properties) as properties,
      (select count(*)::int from properties where is_published and availability in ('available', 'coming_soon')) as active_properties,
      (select count(*)::int from projects) as projects,
      (select count(*)::int from projects where is_published) as published_projects,
      (select count(*)::int from leads) as leads,
      (select count(*)::int from leads where status = 'new') as new_leads,
      (select count(*)::int from leads where type = 'financing') as financing_leads,
      (select count(*)::int from leads where next_follow_up_at is not null) as open_follow_ups,
      (select count(*)::int from leads where next_follow_up_at < now()) as overdue_follow_ups,
      (select count(*)::int from leads where created_at > now() - interval '30 days') as leads_30d,
      (select count(*)::int from banks where is_active and rate_status = 'demo') as demo_banks,
      (select count(*)::int from banks where is_active) as active_banks,
      (select count(*)::int from properties where is_demo and is_published) as demo_properties,
      (select count(*)::int from projects where is_demo and is_published) as demo_projects`;
  return row;
}

export async function leadsByType() {
  return Array.from(await sql<{ type: string; count: number }[]>`
    select type, count(*)::int as count from leads group by type order by count desc`);
}

export async function recentActivity(limit = 12) {
  return Array.from(await sql<{ id: string; action: string; summary: string; created_at: Date; actor: string | null }[]>`
    select a.id, a.action, a.summary, a.created_at, u.name as actor
    from activity_log a left join admin_users u on u.id = a.actor_id
    order by a.created_at desc limit ${limit}`);
}

export interface LeadRow {
  id: string;
  type: string;
  status: string;
  full_name: string;
  phone: string;
  email: string | null;
  source: string;
  created_at: Date;
  next_follow_up_at: Date | null;
  subject: string | null;
  assignee: string | null;
}

export async function listLeads(opts: { type?: string; status?: string; q?: string; followUp?: boolean; page: number; pageSize?: number }) {
  const size = opts.pageSize ?? 25;
  const where = sql`
    where true
    ${opts.type ? sql`and l.type = ${opts.type}` : sql``}
    ${opts.status ? sql`and l.status = ${opts.status}` : sql``}
    ${opts.followUp ? sql`and l.next_follow_up_at is not null` : sql``}
    ${opts.q ? sql`and (l.full_name ilike ${"%" + opts.q + "%"} or l.phone like ${"%" + opts.q.replace(/\D/g, "") + "%"} or l.email ilike ${"%" + opts.q + "%"})` : sql``}`;
  const rows = await sql<LeadRow[]>`
    select l.id, l.type, l.status, l.full_name, l.phone, l.email, l.source, l.created_at, l.next_follow_up_at,
      coalesce(p.title_ar, pj.name_ar, s.title_ar, b.name_ar) as subject, u.name as assignee
    from leads l
    left join properties p on p.id = l.property_id
    left join projects pj on pj.id = l.project_id
    left join services s on s.id = l.service_id
    left join banks b on b.id = l.bank_id
    left join admin_users u on u.id = l.assigned_to
    ${where}
    order by ${opts.followUp ? sql`l.next_follow_up_at asc` : sql`l.created_at desc`}
    limit ${size} offset ${(opts.page - 1) * size}`;
  const [{ total }] = await sql<{ total: number }[]>`select count(*)::int as total from leads l ${where}`;
  return { rows: Array.from(rows), total, size };
}
