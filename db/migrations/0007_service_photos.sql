-- Services opened with placeholder drawings. Give each one a photograph of the company's own
-- projects instead. Only rows that still hold the drawing are touched.
update services as s set image_url = v.photo, updated_at = now()
from (values
  ('/images/demo/service-brokerage.jpg', '/images/projects/project-608/01-exterior.webp'),
  ('/images/demo/service-investment.jpg', '/images/projects/project-609/01-exterior.webp'),
  ('/images/demo/service-development.jpg', '/images/projects/project-580/00-hero-dusk.webp'),
  ('/images/demo/service-management.jpg', '/images/projects/project-608/02-entrance.webp'),
  ('/images/demo/service-financing.jpg', '/images/projects/project-580/03-hall.webp'),
  ('/images/demo/service-selling.jpg', '/images/projects/project-608/03-majlis.webp'),
  ('/images/demo/service-opportunities.jpg', '/images/projects/project-580/01-exterior.webp')
) as v(drawing, photo)
where s.image_url = v.drawing;

-- The licence number has not been supplied, so the unedited summary no longer claims one.
update services set summary_ar = 'نمثّلك في البيع والشراء، من التسعير والتفاوض حتى الإفراغ.', updated_at = now()
where slug = 'brokerage' and summary_ar = 'نمثّلك في البيع والشراء بوساطة مرخّصة، من التسعير والتفاوض حتى الإفراغ.';
update services set summary_en = 'Representation for buyers and sellers, from pricing and negotiation to title transfer.', updated_at = now()
where slug = 'brokerage' and summary_en = 'Licensed representation for buyers and sellers — from pricing and negotiation to title transfer.';
