-- Walkthrough videos and external map links for projects and properties.
-- map_url holds a Google Maps share link for listings whose exact coordinates are not entered;
-- the site shows it as an "open in Google Maps" link and embeds a map only when coordinates exist.
alter table projects
  add column video_url    text,
  add column video_poster text,
  add column map_url      text;

alter table properties
  add column video_url    text,
  add column video_poster text,
  add column map_url      text;

alter table projects   add constraint projects_map_url_https   check (map_url is null or map_url ~ '^https://');
alter table properties add constraint properties_map_url_https check (map_url is null or map_url ~ '^https://');
