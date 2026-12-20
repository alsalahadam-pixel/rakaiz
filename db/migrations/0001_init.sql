-- ركائز (Raka'iz) — initial schema
-- Target: PostgreSQL 14+ (Supabase, Neon, RDS or self-hosted).
-- All application access goes through the server using DATABASE_URL.
-- Row Level Security is enabled on every table as defence in depth (see bottom).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Admin users
-- ---------------------------------------------------------------------------
create table admin_users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  name          text not null,
  password_hash text not null,
  role          text not null default 'editor' check (role in ('admin', 'editor')),
  is_active     boolean not null default true,
  last_login_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index admin_users_email_key on admin_users (lower(email));
create trigger admin_users_updated before update on admin_users
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Locations
-- ---------------------------------------------------------------------------
create table cities (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name_ar    text not null,
  name_en    text not null default '',
  sort_order int  not null default 0,
  created_at timestamptz not null default now()
);

create table neighborhoods (
  id         uuid primary key default gen_random_uuid(),
  city_id    uuid not null references cities (id) on delete cascade,
  slug       text not null,
  name_ar    text not null,
  name_en    text not null default '',
  sort_order int  not null default 0,
  created_at timestamptz not null default now(),
  unique (city_id, slug)
);
create index neighborhoods_city_idx on neighborhoods (city_id);

-- ---------------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------------
create table projects (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  name_ar            text not null,
  name_en            text not null default '',
  tagline_ar         text not null default '',
  tagline_en         text not null default '',
  description_ar     text not null default '',
  description_en     text not null default '',
  city_id            uuid references cities (id) on delete set null,
  neighborhood_id    uuid references neighborhoods (id) on delete set null,
  address_ar         text not null default '',
  address_en         text not null default '',
  latitude           numeric(9, 6),
  longitude          numeric(9, 6),
  cover_image        text,
  starting_price     numeric(14, 2),
  status             text not null default 'under_construction'
                       check (status in ('planning', 'under_construction', 'ready', 'sold_out')),
  completion_date    date,
  completion_percent int check (completion_percent between 0 and 100),
  property_types     text[] not null default '{}',
  features_ar        text[] not null default '{}',
  features_en        text[] not null default '{}',
  total_units        int check (total_units >= 0),
  is_published       boolean not null default false,
  is_featured        boolean not null default false,
  is_demo            boolean not null default false,
  sort_order         int not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index projects_published_idx on projects (is_published, is_featured, sort_order);
create trigger projects_updated before update on projects
  for each row execute function set_updated_at();

create table project_images (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  url        text not null,
  alt_ar     text not null default '',
  alt_en     text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index project_images_project_idx on project_images (project_id, sort_order);

create table project_documents (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  title_ar   text not null,
  title_en   text not null default '',
  url        text not null,
  mime_type  text not null default 'application/pdf',
  size_bytes bigint,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index project_documents_project_idx on project_documents (project_id, sort_order);

-- ---------------------------------------------------------------------------
-- Properties
-- ---------------------------------------------------------------------------
create sequence property_ref_seq start 1001;

create table properties (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  reference_code  text not null unique default ('RK-' || nextval('property_ref_seq')::text),
  title_ar        text not null,
  title_en        text not null default '',
  description_ar  text not null default '',
  description_en  text not null default '',
  property_type   text not null check (property_type in
                    ('apartment', 'villa', 'townhouse', 'duplex', 'penthouse', 'floor',
                     'land', 'building', 'office', 'retail')),
  purpose         text not null default 'residential'
                    check (purpose in ('residential', 'investment', 'both')),
  price           numeric(14, 2) not null check (price >= 0),
  city_id         uuid references cities (id) on delete set null,
  neighborhood_id uuid references neighborhoods (id) on delete set null,
  project_id      uuid references projects (id) on delete set null,
  address_ar      text not null default '',
  address_en      text not null default '',
  latitude        numeric(9, 6),
  longitude       numeric(9, 6),
  bedrooms        int not null default 0 check (bedrooms >= 0),
  bathrooms       int not null default 0 check (bathrooms >= 0),
  area_sqm        numeric(10, 2) not null check (area_sqm > 0),
  land_area_sqm   numeric(10, 2),
  floor_number    int,
  year_built      int,
  parking_spaces  int,
  street_width_m  int,
  facing          text check (facing in ('north', 'south', 'east', 'west',
                    'north_east', 'north_west', 'south_east', 'south_west')),
  amenities       text[] not null default '{}',
  payment_options text[] not null default '{cash}',
  availability    text not null default 'available'
                    check (availability in ('available', 'reserved', 'sold', 'coming_soon')),
  expected_annual_rent numeric(14, 2),
  cover_image     text,
  is_featured     boolean not null default false,
  is_published    boolean not null default false,
  is_demo         boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index properties_listing_idx on properties (is_published, availability, created_at desc);
create index properties_city_idx on properties (city_id, neighborhood_id);
create index properties_type_idx on properties (property_type);
create index properties_price_idx on properties (price);
create index properties_project_idx on properties (project_id);
create index properties_payment_idx on properties using gin (payment_options);
create trigger properties_updated before update on properties
  for each row execute function set_updated_at();

create table property_images (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties (id) on delete cascade,
  url         text not null,
  alt_ar      text not null default '',
  alt_en      text not null default '',
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);
create index property_images_property_idx on property_images (property_id, sort_order);

-- ---------------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------------
create table services (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title_ar      text not null,
  title_en      text not null default '',
  summary_ar    text not null default '',
  summary_en    text not null default '',
  body_ar       text not null default '',
  body_en       text not null default '',
  highlights_ar text[] not null default '{}',
  highlights_en text[] not null default '{}',
  icon          text not null default 'building',
  image_url     text,
  is_published  boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger services_updated before update on services
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Banks (financing rates are maintained manually by administrators)
-- ---------------------------------------------------------------------------
create table banks (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name_ar          text not null,
  name_en          text not null default '',
  logo_url         text,
  annual_rate      numeric(6, 3) check (annual_rate >= 0 and annual_rate < 100),
  -- apr: annual percentage rate (reducing balance, fees included)
  -- reducing: nominal reducing-balance profit rate
  -- flat: flat profit rate charged on the original financed amount
  rate_kind        text not null default 'apr' check (rate_kind in ('apr', 'reducing', 'flat')),
  rate_structure   text not null default 'fixed' check (rate_structure in ('fixed', 'variable', 'hybrid')),
  max_term_years   int check (max_term_years between 1 and 40),
  notes_ar         text not null default '',
  notes_en         text not null default '',
  source_url       text,
  last_verified_at date,
  -- demo: placeholder value for development, never a real offer
  -- indicative: entered by an administrator from a public source on last_verified_at
  rate_status      text not null default 'demo' check (rate_status in ('demo', 'indicative')),
  is_active        boolean not null default true,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger banks_updated before update on banks
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Leads (customer inquiries) — private
-- ---------------------------------------------------------------------------
create table leads (
  id                uuid primary key default gen_random_uuid(),
  type              text not null check (type in
                      ('general', 'property', 'project', 'financing', 'investment', 'service')),
  status            text not null default 'new' check (status in
                      ('new', 'contacted', 'in_progress', 'completed', 'closed')),
  full_name         text not null,
  phone             text not null,
  email             text,
  nationality       text check (nationality in ('saudi', 'non_saudi')),
  monthly_salary    numeric(14, 2),
  preferred_contact text not null default 'phone' check (preferred_contact in ('phone', 'whatsapp', 'email')),
  preferred_time    text,
  message           text,
  property_id       uuid references properties (id) on delete set null,
  project_id        uuid references projects (id) on delete set null,
  service_id        uuid references services (id) on delete set null,
  bank_id           uuid references banks (id) on delete set null,
  property_value    numeric(14, 2),
  financing_amount  numeric(14, 2),
  source            text not null,
  details           jsonb not null default '{}'::jsonb,
  consent           boolean not null default false,
  locale            text not null default 'ar',
  ip_hash           text,
  user_agent        text,
  assigned_to       uuid references admin_users (id) on delete set null,
  contacted_at      timestamptz,
  completed_at      timestamptz,
  next_follow_up_at timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index leads_status_idx on leads (status, created_at desc);
create index leads_type_idx on leads (type, created_at desc);
create index leads_ip_idx on leads (ip_hash, created_at desc);
create trigger leads_updated before update on leads
  for each row execute function set_updated_at();

create table lead_notes (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid not null references leads (id) on delete cascade,
  author_id    uuid references admin_users (id) on delete set null,
  kind         text not null default 'note' check (kind in ('note', 'follow_up', 'status_change', 'call')),
  body         text not null,
  follow_up_at timestamptz,
  created_at   timestamptz not null default now()
);
create index lead_notes_lead_idx on lead_notes (lead_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Site settings (company info, homepage content, calculator defaults)
-- ---------------------------------------------------------------------------
create table site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Activity log & rate limiting
-- ---------------------------------------------------------------------------
create table activity_log (
  id         uuid primary key default gen_random_uuid(),
  actor_id   uuid references admin_users (id) on delete set null,
  action     text not null,
  entity     text not null,
  entity_id  uuid,
  summary    text not null default '',
  created_at timestamptz not null default now()
);
create index activity_log_created_idx on activity_log (created_at desc);

create table rate_limit_events (
  id         bigserial primary key,
  bucket     text not null,
  key        text not null,
  created_at timestamptz not null default now()
);
create index rate_limit_events_idx on rate_limit_events (bucket, key, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- The application connects with a privileged server-side role, so these
-- policies only matter when the database is also exposed through an API
-- gateway (for example Supabase's PostgREST with the public anon key).
-- Public visitors may read published catalogue content and nothing else;
-- leads, notes, admin users, activity and rate-limit data are never exposed.
-- ---------------------------------------------------------------------------
alter table admin_users        enable row level security;
alter table cities             enable row level security;
alter table neighborhoods      enable row level security;
alter table projects           enable row level security;
alter table project_images     enable row level security;
alter table project_documents  enable row level security;
alter table properties         enable row level security;
alter table property_images    enable row level security;
alter table services           enable row level security;
alter table banks              enable row level security;
alter table leads              enable row level security;
alter table lead_notes         enable row level security;
alter table site_settings      enable row level security;
alter table activity_log       enable row level security;
alter table rate_limit_events  enable row level security;

do $$
declare
  roles text;
begin
  select string_agg(quote_ident(rolname), ', ') into roles
    from pg_roles where rolname in ('anon', 'authenticated');
  if roles is null then
    return; -- plain PostgreSQL without API roles: RLS stays enabled with no public policies
  end if;
  execute format('create policy public_read_cities on cities for select to %s using (true)', roles);
  execute format('create policy public_read_neighborhoods on neighborhoods for select to %s using (true)', roles);
  execute format('create policy public_read_projects on projects for select to %s using (is_published)', roles);
  execute format($p$create policy public_read_project_images on project_images for select to %s
    using (exists (select 1 from projects p where p.id = project_id and p.is_published))$p$, roles);
  execute format($p$create policy public_read_project_documents on project_documents for select to %s
    using (exists (select 1 from projects p where p.id = project_id and p.is_published))$p$, roles);
  execute format('create policy public_read_properties on properties for select to %s using (is_published)', roles);
  execute format($p$create policy public_read_property_images on property_images for select to %s
    using (exists (select 1 from properties p where p.id = property_id and p.is_published))$p$, roles);
  execute format('create policy public_read_services on services for select to %s using (is_published)', roles);
  execute format('create policy public_read_banks on banks for select to %s using (is_active)', roles);
  execute format($p$create policy public_read_settings on site_settings for select to %s
    using (key in ('company', 'social', 'home', 'calculator'))$p$, roles);
end $$;
