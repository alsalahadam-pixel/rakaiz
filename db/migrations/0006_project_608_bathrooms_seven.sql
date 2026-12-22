-- The company confirmed the Project 608 villa has 7 bathrooms (one in each of the 3 master
-- bedrooms, 2 on the ground floor and 2 in the annex). Undo 0005 where it set 4.
update properties set bathrooms = 7, updated_at = now()
  where slug = 'project-608-villa' and bathrooms = 4;
