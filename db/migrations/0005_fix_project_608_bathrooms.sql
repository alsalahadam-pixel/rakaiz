-- Superseded by 0006: the villa does have 7 bathrooms. Kept because migrations that may
-- already have run are never edited; 0006 sets the value back.
update properties set bathrooms = 4, updated_at = now()
  where slug = 'project-608-villa' and bathrooms = 7;

-- A photo caption called one bathroom "master", which the villa's bedrooms do not have.
update property_images set alt_ar = 'دورة مياه بمرآة كبيرة ونافذة', alt_en = 'Bathroom with a large mirror and a window'
  where url = '/images/projects/project-608/14-bathroom.webp' and alt_ar = 'دورة مياه ماستر بمرآة كبيرة';
update project_images set alt_ar = 'دورة مياه بمرآة كبيرة ونافذة', alt_en = 'Bathroom with a large mirror and a window'
  where url = '/images/projects/project-608/14-bathroom.webp' and alt_ar = 'دورة مياه ماستر بمرآة كبيرة';
