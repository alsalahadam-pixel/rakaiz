import "server-only";
import { sql } from "@/lib/db";

export async function logActivity(actorId: string | null, action: string, entity: string, entityId: string | null, summary: string) {
  await sql`insert into activity_log (actor_id, action, entity, entity_id, summary)
    values (${actorId}, ${action}, ${entity}, ${entityId}, ${summary.slice(0, 300)})`;
}
