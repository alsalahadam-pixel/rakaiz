-- Records which of the company's own listings (scripts/seed-data.ts) have been added once,
-- so each deploy adds new ones but never brings back one an administrator has deleted.
create table if not exists seeded_company_listings (
  key        text primary key,          -- 'project:<slug>' or 'property:<slug>'
  seeded_at  timestamptz not null default now()
);
alter table seeded_company_listings enable row level security;

-- Databases set up before this table existed already hold some company listings: record them.
insert into seeded_company_listings (key)
  select 'project:' || slug from projects where not is_demo
  union select 'property:' || slug from properties where not is_demo
on conflict do nothing;
