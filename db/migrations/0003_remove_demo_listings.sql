-- Remove the sample projects and listings that early versions seeded for demonstration.
-- Only rows still flagged is_demo are touched; the company's own listings are never flagged.
-- Their photos and documents go with them (on delete cascade); requests that pointed at
-- them keep their details but lose the link (on delete set null).
delete from properties where is_demo;
delete from projects where is_demo;
