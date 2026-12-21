/*
 * Seeds demo content and the first administrator.
 *   npm run db:seed             — seeds only when the catalogue is empty
 *   npm run db:seed -- --force  — wipes catalogue tables (not leads/admins) and reseeds
 *   npm run db:seed -- --deploy — for hosted builds, run on every deploy (see db:deploy):
 *     on a brand-new database it loads the starting content without demo leads; on any
 *     later run it only creates the administrator from ADMIN_EMAIL if that account is
 *     missing, so content an administrator deleted never comes back.
 */
import bcrypt from "bcryptjs";
import { getSql } from "../src/lib/db/client";
import * as data from "./seed-data";

const force = process.argv.includes("--force");
const deploy = process.argv.includes("--deploy");

async function main() {
  const sql = getSql();

  await seedAdmin(sql);

  if (deploy) {
    // Site settings are written by the first seed and can be edited but not deleted, so
    // their presence marks a database that has already been set up.
    const [{ count: settings }] = await sql<{ count: number }[]>`select count(*)::int as count from site_settings`;
    if (settings > 0) {
      await seedSettings(sql, false);
      console.log("Database already set up — content left as it is.");
      await sql.end();
      return;
    }
  }

  const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from properties`;
  if (count > 0 && !force) {
    console.log(`Catalogue already has ${count} properties — skipping demo content (use --force to reseed).`);
    await seedCompanyListings(sql);
    await seedSettings(sql, false);
    await sql.end();
    return;
  }

  await sql.begin(async (tx) => {
    if (force) {
      await tx`delete from property_images`;
      await tx`delete from properties`;
      await tx`delete from project_images`;
      await tx`delete from project_documents`;
      await tx`delete from projects`;
      await tx`delete from services`;
      await tx`delete from banks`;
      await tx`delete from neighborhoods`;
      await tx`delete from cities`;
    }

    const cityIds = new Map<string, string>();
    const hoodIds = new Map<string, string>();
    let ci = 0;
    for (const c of data.cities) {
      const [row] = await tx<{ id: string }[]>`
        insert into cities (slug, name_ar, name_en, sort_order)
        values (${c.slug}, ${c.name_ar}, ${c.name_en}, ${ci++}) returning id`;
      cityIds.set(c.slug, row.id);
      let ni = 0;
      for (const [slug, ar, en] of c.neighborhoods) {
        const [n] = await tx<{ id: string }[]>`
          insert into neighborhoods (city_id, slug, name_ar, name_en, sort_order)
          values (${row.id}, ${slug}, ${ar}, ${en}, ${ni++}) returning id`;
        hoodIds.set(`${c.slug}/${slug}`, n.id);
      }
    }

    const projectIds = new Map<string, string>();
    for (const p of data.projects) {
      const [row] = await tx<{ id: string }[]>`
        insert into projects (slug, name_ar, name_en, tagline_ar, tagline_en, description_ar, description_en,
          city_id, neighborhood_id, address_ar, address_en, latitude, longitude, cover_image, starting_price,
          status, completion_date, completion_percent, property_types, features_ar, features_en, total_units,
          is_published, is_featured, is_demo, sort_order)
        values (${p.slug}, ${p.name_ar}, ${p.name_en}, ${p.tagline_ar}, ${p.tagline_en}, ${p.description_ar},
          ${p.description_en}, ${cityIds.get(p.city)!}, ${hoodIds.get(`${p.city}/${p.neighborhood}`)!},
          ${p.address_ar}, ${p.address_en}, ${p.latitude}, ${p.longitude}, ${p.cover_image}, ${p.starting_price},
          ${p.status}, ${p.completion_date}, ${p.completion_percent}, ${[...p.property_types]},
          ${[...p.features_ar]}, ${[...p.features_en]}, ${p.total_units}, true, ${p.is_featured}, true, ${p.sort_order})
        returning id`;
      projectIds.set(p.slug, row.id);
      let i = 0;
      for (const url of p.gallery) {
        await tx`insert into project_images (project_id, url, sort_order) values (${row.id}, ${url}, ${i++})`;
      }
      let d = 0;
      for (const doc of p.documents) {
        await tx`insert into project_documents (project_id, title_ar, title_en, url, sort_order)
          values (${row.id}, ${doc.title_ar}, ${doc.title_en}, ${doc.url}, ${d++})`;
      }
    }

    for (const p of data.properties) {
      const created = new Date(Date.now() - p.days_ago * 86_400_000);
      const [row] = await tx<{ id: string }[]>`
        insert into properties (slug, title_ar, title_en, description_ar, description_en, property_type, purpose,
          price, city_id, neighborhood_id, project_id, address_ar, address_en, latitude, longitude, bedrooms, bathrooms,
          area_sqm, land_area_sqm, floor_number, year_built, parking_spaces, street_width_m, facing, amenities,
          payment_options, availability, expected_annual_rent, cover_image, is_featured, is_published, is_demo,
          published_at, created_at)
        values (${p.slug}, ${p.title_ar}, ${p.title_en}, ${p.description_ar}, ${p.description_en}, ${p.property_type},
          ${p.purpose}, ${p.price}, ${cityIds.get(p.city)!}, ${hoodIds.get(`${p.city}/${p.neighborhood}`)!},
          ${p.project ? projectIds.get(p.project)! : null}, '', '', ${p.latitude}, ${p.longitude}, ${p.bedrooms},
          ${p.bathrooms}, ${p.area_sqm}, ${p.land_area_sqm ?? null}, ${p.floor_number ?? null}, ${p.year_built ?? null},
          ${p.parking_spaces ?? null}, ${p.street_width_m ?? null}, ${p.facing ?? null}, ${p.amenities},
          ${p.payment_options}, ${p.availability}, ${p.expected_annual_rent ?? null}, ${p.images[0]},
          ${p.is_featured ?? false}, true, true, ${created}, ${created})
        returning id`;
      let i = 0;
      for (const url of p.images) {
        await tx`insert into property_images (property_id, url, sort_order) values (${row.id}, ${url}, ${i++})`;
      }
    }

    let si = 0;
    for (const s of data.services) {
      await tx`insert into services (slug, title_ar, title_en, summary_ar, summary_en, body_ar, body_en,
          highlights_ar, highlights_en, icon, image_url, is_published, sort_order)
        values (${s.slug}, ${s.title_ar}, ${s.title_en}, ${s.summary_ar}, ${s.summary_en}, ${s.body_ar}, ${s.body_en},
          ${[...s.highlights_ar]}, ${[...s.highlights_en]}, ${s.icon}, ${s.image_url}, true, ${si++})`;
    }

    let bi = 0;
    for (const b of data.banks) {
      await tx`insert into banks (slug, name_ar, name_en, annual_rate, rate_kind, rate_structure, max_term_years,
          rate_status, is_active, sort_order)
        values (${b.slug}, ${b.name_ar}, ${b.name_en}, ${b.annual_rate}, ${b.rate_kind}, ${b.rate_structure},
          ${b.max_term_years}, 'demo', true, ${bi++})`;
    }
  });

  await seedCompanyListings(sql);
  await seedSettings(sql, force);
  if (!deploy) await seedDemoLeads(sql);

  console.log("Demo content seeded.");
  console.log("⚠  Bank rates are DEMO placeholders (rate_status = 'demo'). Replace them in /admin/banks before launch.");
  await sql.end();
}

/**
 * Inserts the company's own listings (real data, is_demo = false) when their slugs are missing.
 * Safe to run repeatedly; never overwrites listings an administrator has since edited.
 */
async function seedCompanyListings(sql: ReturnType<typeof getSql>) {
  await sql.begin(async (tx) => {
    const placeIds = async (city: string, hood: string) => {
      const [c] = await tx<{ id: string }[]>`select id from cities where slug = ${city}`;
      if (!c) throw new Error(`City ${city} is missing — run the full seed first.`);
      let [n] = await tx<{ id: string }[]>`select id from neighborhoods where city_id = ${c.id} and slug = ${hood}`;
      if (!n) {
        const def = data.cities.find((x) => x.slug === city)?.neighborhoods.find((x) => x[0] === hood);
        if (!def) throw new Error(`Neighbourhood ${hood} is not defined in seed-data.`);
        [n] = await tx<{ id: string }[]>`
          insert into neighborhoods (city_id, slug, name_ar, name_en, sort_order)
          values (${c.id}, ${hood}, ${def[1]}, ${def[2]}, 100) returning id`;
      }
      return { cityId: c.id, hoodId: n.id };
    };

    let added = 0;
    for (const p of data.companyProjects) {
      const [exists] = await tx`select 1 from projects where slug = ${p.slug}`;
      if (exists) continue;
      const { cityId, hoodId } = await placeIds(p.city, p.neighborhood);
      const [row] = await tx<{ id: string }[]>`
        insert into projects (slug, name_ar, name_en, tagline_ar, tagline_en, description_ar, description_en,
          city_id, neighborhood_id, address_ar, address_en, latitude, longitude, map_url, video_url, video_poster,
          cover_image, starting_price, status, completion_date, completion_percent, property_types, features_ar,
          features_en, total_units, is_published, is_featured, is_demo, sort_order)
        values (${p.slug}, ${p.name_ar}, ${p.name_en}, ${p.tagline_ar}, ${p.tagline_en}, ${p.description_ar},
          ${p.description_en}, ${cityId}, ${hoodId}, ${p.address_ar}, ${p.address_en}, ${p.latitude}, ${p.longitude},
          ${p.map_url}, ${p.video_url}, ${p.video_poster}, ${p.cover_image}, ${p.starting_price}, ${p.status},
          ${p.completion_date}, ${p.completion_percent}, ${p.property_types}, ${p.features_ar}, ${p.features_en},
          ${p.total_units}, true, ${p.is_featured}, false, ${p.sort_order})
        returning id`;
      let i = 0;
      for (const img of p.gallery) {
        await tx`insert into project_images (project_id, url, alt_ar, alt_en, sort_order)
          values (${row.id}, ${img.url}, ${img.alt_ar}, ${img.alt_en}, ${i++})`;
      }
      added++;
    }

    for (const p of data.companyProperties) {
      const [exists] = await tx`select 1 from properties where slug = ${p.slug}`;
      if (exists) continue;
      const { cityId, hoodId } = await placeIds(p.city, p.neighborhood);
      const [project] = p.project ? await tx<{ id: string }[]>`select id from projects where slug = ${p.project}` : [];
      const [row] = await tx<{ id: string }[]>`
        insert into properties (slug, title_ar, title_en, description_ar, description_en, property_type, purpose,
          price, city_id, neighborhood_id, project_id, address_ar, address_en, latitude, longitude, map_url, video_url,
          video_poster, bedrooms, bathrooms, area_sqm, amenities, payment_options, availability, cover_image,
          is_featured, is_published, is_demo, published_at)
        values (${p.slug}, ${p.title_ar}, ${p.title_en}, ${p.description_ar}, ${p.description_en}, ${p.property_type},
          ${p.purpose}, ${p.price}, ${cityId}, ${hoodId}, ${project?.id ?? null}, '', '', ${p.latitude}, ${p.longitude},
          ${p.map_url ?? null}, ${p.video_url ?? null}, ${p.video_poster ?? null}, ${p.bedrooms}, ${p.bathrooms},
          ${p.area_sqm}, ${p.amenities}, ${p.payment_options}, ${p.availability}, ${p.images[0].url},
          ${p.is_featured ?? false}, true, false, now())
        returning id`;
      let i = 0;
      for (const img of p.images) {
        await tx`insert into property_images (property_id, url, alt_ar, alt_en, sort_order)
          values (${row.id}, ${img.url}, ${img.alt_ar}, ${img.alt_en}, ${i++})`;
      }
      added++;
    }
    console.log(added ? `Company listings added: ${added}.` : "Company listings already present.");
  });
}

async function seedAdmin(sql: ReturnType<typeof getSql>) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Administrator";
  if (!email || !password) {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping administrator creation.");
    return;
  }
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  const existing = await sql`select id from admin_users where lower(email) = ${email}`;
  if (existing.length > 0) {
    console.log(`Administrator ${email} already exists.`);
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  await sql`insert into admin_users (email, name, password_hash, role) values (${email}, ${name}, ${hash}, 'admin')`;
  console.log(`Administrator ${email} created.`);
}

async function seedSettings(sql: ReturnType<typeof getSql>, overwrite: boolean) {
  for (const [key, value] of Object.entries(data.settings)) {
    if (overwrite) {
      await sql`insert into site_settings (key, value) values (${key}, ${sql.json(value as never)})
        on conflict (key) do update set value = excluded.value, updated_at = now()`;
    } else {
      await sql`insert into site_settings (key, value) values (${key}, ${sql.json(value as never)})
        on conflict (key) do nothing`;
      await upgradeUntouchedDefaults(sql, key, value as Record<string, unknown>);
    }
  }
}

/**
 * Earlier versions of this seed shipped different default content. Where a stored
 * field still holds one of those old defaults word for word, nobody has edited it,
 * so it is moved to the current default. Anything an administrator changed is kept.
 */
const PREVIOUS_DEFAULTS: Record<string, Record<string, string[]>> = {
  company: {
    legal_name_ar: ["شركة ركائز العقارية"],
    legal_name_en: ["Raka'iz Real Estate Company"],
  },
  home: {
    hero_image: ["/images/demo/hero.jpg"],
    about_body_ar: [
      "ركائز شركة عقارية سعودية تجمع الوساطة والتطوير والاستشارات الاستثمارية والتمويلية تحت سقف واحد. نعمل بشفافية في الأرقام والإجراءات، ونرافق عملاءنا من أول سؤال حتى استلام المفتاح، وما بعده.",
    ],
    about_body_en: [
      "Raka'iz is a Saudi real estate company bringing brokerage, development, investment and financing advice under one roof. We are transparent about numbers and process, and we stay with our clients from the first question to the handover of keys, and after.",
    ],
  },
};

async function upgradeUntouchedDefaults(sql: ReturnType<typeof getSql>, key: string, current: Record<string, unknown>) {
  const old = PREVIOUS_DEFAULTS[key];
  if (!old) return;
  const [row] = await sql<{ value: Record<string, unknown> }[]>`select value from site_settings where key = ${key}`;
  if (!row || typeof row.value !== "object" || row.value === null) return;
  const next = { ...row.value };
  const changed: string[] = [];
  for (const [field, oldValues] of Object.entries(old)) {
    if (typeof next[field] === "string" && oldValues.includes(next[field] as string) && field in current) {
      next[field] = current[field];
      changed.push(field);
    }
  }
  if (changed.length === 0) return;
  await sql`update site_settings set value = ${sql.json(next as never)}, updated_at = now() where key = ${key}`;
  console.log(`Updated unedited default content: ${key}.${changed.join(`, ${key}.`)}`);
}

async function seedDemoLeads(sql: ReturnType<typeof getSql>) {
  const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from leads`;
  if (count > 0) return;
  const [property] = await sql<{ id: string }[]>`select id from properties where slug = 'narjis-3br-apartment'`;
  const [bank] = await sql<{ id: string }[]>`select id from banks where slug = 'al-rajhi'`;
  const rows = [
    { type: "property", full_name: "عميل تجريبي — أحمد", phone: "0500000001", property_id: property?.id ?? null,
      message: "أرغب في معاينة الشقة نهاية الأسبوع.", source: "/properties/narjis-3br-apartment", hours: 5 },
    { type: "financing", full_name: "عميل تجريبي — سارة", phone: "0500000002", bank_id: bank?.id ?? null,
      nationality: "saudi", monthly_salary: 22000, property_value: 1200000, financing_amount: 1080000,
      source: "/mortgage-calculator", hours: 26 },
    { type: "general", full_name: "عميل تجريبي — خالد", phone: "0500000003", message: "أبحث عن فيلا في شمال الرياض بميزانية ٤ ملايين.",
      source: "/contact", hours: 50, status: "contacted" },
  ];
  for (const r of rows) {
    await sql`insert into leads (type, status, full_name, phone, nationality, monthly_salary, message, property_id, bank_id,
        property_value, financing_amount, source, consent, details, created_at)
      values (${r.type}, ${r.status ?? "new"}, ${r.full_name}, ${r.phone}, ${r.nationality ?? null}, ${r.monthly_salary ?? null},
        ${r.message ?? null}, ${r.property_id ?? null}, ${r.bank_id ?? null}, ${r.property_value ?? null},
        ${r.financing_amount ?? null}, ${r.source}, true, ${sql.json({ demo: true })},
        ${new Date(Date.now() - r.hours * 3_600_000)})`;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
