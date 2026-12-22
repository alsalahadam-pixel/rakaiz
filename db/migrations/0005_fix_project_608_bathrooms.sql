-- The Project 608 villa has 4 bathrooms (2 on the ground floor, 2 in the annex); the first
-- seed listed 7. Correct it only where the seeded value was never edited in the admin.
update properties set bathrooms = 4, updated_at = now()
  where slug = 'project-608-villa' and bathrooms = 7;

-- A photo caption called one bathroom "master", which the villa's bedrooms do not have.
update property_images set alt_ar = 'دورة مياه بمرآة كبيرة ونافذة', alt_en = 'Bathroom with a large mirror and a window'
  where url = '/images/projects/project-608/14-bathroom.webp' and alt_ar = 'دورة مياه ماستر بمرآة كبيرة';
update project_images set alt_ar = 'دورة مياه بمرآة كبيرة ونافذة', alt_en = 'Bathroom with a large mirror and a window'
  where url = '/images/projects/project-608/14-bathroom.webp' and alt_ar = 'دورة مياه ماستر بمرآة كبيرة';
