/**
 * Demonstration content for development and design review.
 * Everything here is flagged `is_demo` (projects/properties) or `rate_status = 'demo'`
 * (banks) so it can be told apart from verified company data and replaced before launch.
 * Project names, prices, statistics and bank rates are illustrative, not real offers.
 *
 * Exception: `companyProjects` / `companyProperties` at the end of this file hold the
 * company's own listings (Project 609 in As Safa, Jeddah), supplied by Raka'iz with
 * their photos and video. They are seeded with is_demo = false.
 */

export const cities = [
  {
    slug: "riyadh", name_ar: "الرياض", name_en: "Riyadh",
    neighborhoods: [
      ["al-malqa", "الملقا", "Al Malqa"],
      ["hittin", "حطين", "Hittin"],
      ["an-narjis", "النرجس", "An Narjis"],
      ["al-yasmin", "الياسمين", "Al Yasmin"],
      ["al-arid", "العارض", "Al Arid"],
      ["as-sahafah", "الصحافة", "As Sahafah"],
      ["qurtubah", "قرطبة", "Qurtubah"],
    ],
  },
  {
    slug: "jeddah", name_ar: "جدة", name_en: "Jeddah",
    neighborhoods: [
      ["obhur-north", "أبحر الشمالية", "North Obhur"],
      ["ash-shati", "الشاطئ", "Ash Shati"],
      ["al-hamra", "الحمراء", "Al Hamra"],
      ["al-muhammadiyah", "المحمدية", "Al Muhammadiyah"],
      ["as-safa", "الصفا", "As Safa"],
    ],
  },
  {
    slug: "khobar", name_ar: "الخبر", name_en: "Al Khobar",
    neighborhoods: [
      ["al-aziziyah", "العزيزية", "Al Aziziyah"],
      ["al-hamra-khobar", "الحمراء", "Al Hamra"],
      ["al-yarmouk", "اليرموك", "Al Yarmouk"],
    ],
  },
  {
    slug: "dammam", name_ar: "الدمام", name_en: "Dammam",
    neighborhoods: [
      ["ash-shati-west", "الشاطئ الغربي", "Ash Shati Al Gharbi"],
      ["al-faisaliyah", "الفيصلية", "Al Faisaliyah"],
    ],
  },
] as const;

export const projects = [
  {
    slug: "rakaiz-al-malqa",
    name_ar: "ركائز الملقا", name_en: "Raka'iz Al Malqa",
    tagline_ar: "فلل وتاون هاوس بتصميم نجدي معاصر في شمال الرياض",
    tagline_en: "Villas and townhouses in a contemporary Najdi language, north Riyadh",
    description_ar:
      "مجتمع سكني مسوّر يضم ٤٨ وحدة بين فلل مستقلة وتاون هاوس، صُمّم حول ممرات مشاة مظللة وحدائق داخلية. تعتمد الواجهات على الحجر الطبيعي والفتحات النجدية، وتأتي كل وحدة بمدخل خاص وملحق وغرفة سائق، مع أنظمة منزل ذكي وعزل حراري عالي الكفاءة.\n\nيقع المشروع على بعد دقائق من طريق الملك فهد وطريق أنس بن مالك، وبالقرب من المدارس الدولية ومراكز التسوق في شمال الرياض.",
    description_en:
      "A gated community of 48 homes, villas and townhouses, planned around shaded walkways and inner gardens. Façades use natural stone and Najdi openings; every home has a private entrance, an annex and a driver's room, with smart-home systems and high-performance insulation.\n\nThe project sits minutes from King Fahd Road and Anas Ibn Malik Road, close to international schools and north Riyadh's retail destinations.",
    city: "riyadh", neighborhood: "al-malqa",
    address_ar: "حي الملقا، طريق أنس بن مالك، الرياض", address_en: "Al Malqa, Anas Ibn Malik Rd, Riyadh",
    latitude: 24.8063, longitude: 46.6089,
    cover_image: "/images/demo/project-malqa.jpg",
    gallery: ["/images/demo/villa-2.jpg", "/images/demo/living-1.jpg", "/images/demo/courtyard-1.jpg", "/images/demo/pool-1.jpg"],
    starting_price: 2850000, status: "under_construction", completion_date: "2027-09-30", completion_percent: 64,
    property_types: ["villa", "townhouse"],
    features_ar: ["مجتمع مسوّر بحراسة على مدار الساعة", "ممرات مشاة مظللة وحدائق داخلية", "أنظمة منزل ذكي", "ضمان هيكلي ١٠ سنوات", "نادٍ رياضي للسكان"],
    features_en: ["Gated community with 24/7 security", "Shaded walkways and inner gardens", "Smart-home systems", "10-year structural warranty", "Residents' fitness club"],
    total_units: 48, is_featured: true, sort_order: 1,
    documents: [{ title_ar: "كتيّب المشروع", title_en: "Project brochure", url: "/documents/demo/rakaiz-al-malqa-brochure.pdf" }],
  },
  {
    slug: "an-narjis-residences",
    name_ar: "مساكن النرجس", name_en: "An Narjis Residences",
    tagline_ar: "شقق جاهزة للسكن بمساحات مدروسة",
    tagline_en: "Move-in ready apartments with well-planned layouts",
    description_ar:
      "ثلاثة مبانٍ سكنية منخفضة الارتفاع تضم ٧٢ شقة بين غرفتين وأربع غرف، مع مواقف سفلية ومصاعد ومدخل مستقل لكل مبنى. التشطيبات مكتملة والمطابخ مجهزة، والمشروع مؤهل للتمويل العقاري لدى البنوك المحلية.",
    description_en:
      "Three low-rise residential buildings with 72 apartments from two to four bedrooms, basement parking, lifts and a separate lobby per building. Finishes are complete, kitchens are fitted, and the project is eligible for bank mortgage financing.",
    city: "riyadh", neighborhood: "an-narjis",
    address_ar: "حي النرجس، شارع عثمان بن عفان، الرياض", address_en: "An Narjis, Othman Ibn Affan St, Riyadh",
    latitude: 24.8411, longitude: 46.6676,
    cover_image: "/images/demo/project-narjis.jpg",
    gallery: ["/images/demo/apartment-1.jpg", "/images/demo/living-2.jpg", "/images/demo/kitchen-1.jpg", "/images/demo/bedroom-1.jpg"],
    starting_price: 940000, status: "ready", completion_date: "2025-12-01", completion_percent: 100,
    property_types: ["apartment"],
    features_ar: ["جاهز للسكن", "مواقف سفلية مخصصة", "مطابخ مجهزة بالكامل", "مؤهل للتمويل العقاري", "قرب المدارس والخدمات"],
    features_en: ["Ready to move in", "Assigned basement parking", "Fully fitted kitchens", "Mortgage-eligible", "Close to schools and services"],
    total_units: 72, is_featured: true, sort_order: 2,
    documents: [],
  },
  {
    slug: "obhur-waterfront",
    name_ar: "واجهة أبحر", name_en: "Obhur Waterfront",
    tagline_ar: "شقق وبنتهاوس بإطلالات على البحر الأحمر",
    tagline_en: "Apartments and penthouses overlooking the Red Sea",
    description_ar:
      "برج سكني من ١٤ طابقاً على الواجهة البحرية في أبحر الشمالية، بشقق واسعة ونوافذ ممتدة وشرفات خاصة، وطابقين علويين للبنتهاوس مع مسابح خاصة. يضم المشروع ردهة فندقية ومسبحاً عاماً ونادياً صحياً.",
    description_en:
      "A 14-storey waterfront tower in North Obhur with generous apartments, full-height glazing and private terraces; the top two floors hold penthouses with private pools. Amenities include a hotel-style lobby, a residents' pool and a wellness club.",
    city: "jeddah", neighborhood: "obhur-north",
    address_ar: "أبحر الشمالية، طريق الكورنيش، جدة", address_en: "North Obhur, Corniche Rd, Jeddah",
    latitude: 21.7519, longitude: 39.1179,
    cover_image: "/images/demo/project-obhur.jpg",
    gallery: ["/images/demo/penthouse-1.jpg", "/images/demo/lobby-1.jpg", "/images/demo/bedroom-2.jpg", "/images/demo/pool-1.jpg"],
    starting_price: 1650000, status: "under_construction", completion_date: "2028-03-31", completion_percent: 38,
    property_types: ["apartment", "penthouse"],
    features_ar: ["إطلالات مباشرة على البحر", "بنتهاوس بمسابح خاصة", "ردهة بخدمة كونسيرج", "نادٍ صحي ومسبح", "خطة سداد على مراحل البناء"],
    features_en: ["Direct sea views", "Penthouses with private pools", "Concierge lobby", "Wellness club and pool", "Payment plan tied to construction"],
    total_units: 96, is_featured: true, sort_order: 3,
    documents: [{ title_ar: "مخططات الوحدات", title_en: "Unit floor plans", url: "/documents/demo/obhur-waterfront-floor-plans.pdf" }],
  },
  {
    slug: "khobar-gardens",
    name_ar: "حدائق الخبر", name_en: "Khobar Gardens",
    tagline_ar: "تاون هاوس عائلي بين الحدائق في العزيزية",
    tagline_en: "Family townhouses set among gardens in Al Aziziyah",
    description_ar:
      "مشروع في مرحلة التخطيط يضم ٣٦ تاون هاوس بمساحات بين ٢٨٠ و٣٤٠ م²، موزعة حول حديقة مركزية وممشى. يتيح المشروع الحجز المبكر بأسعار المرحلة الأولى.",
    description_en:
      "A planned community of 36 townhouses between 280 and 340 m², arranged around a central park and walking loop. Early reservations are open at phase-one pricing.",
    city: "khobar", neighborhood: "al-aziziyah",
    address_ar: "العزيزية، الخبر", address_en: "Al Aziziyah, Al Khobar",
    latitude: 26.2361, longitude: 50.1971,
    cover_image: "/images/demo/project-khobar.jpg",
    gallery: ["/images/demo/townhouse-1.jpg", "/images/demo/garden-1.jpg", "/images/demo/living-3.jpg"],
    starting_price: 1450000, status: "planning", completion_date: "2029-06-30", completion_percent: 0,
    property_types: ["townhouse"],
    features_ar: ["حديقة مركزية وممشى", "حجز مبكر بأسعار المرحلة الأولى", "تصاميم عائلية بثلاث وأربع غرف", "قرب الواجهة البحرية"],
    features_en: ["Central park and walking loop", "Early-bird phase-one pricing", "Family layouts with three and four bedrooms", "Close to the waterfront"],
    total_units: 36, is_featured: false, sort_order: 4,
    documents: [],
  },
] as const;

type SeedProperty = {
  slug: string; title_ar: string; title_en: string; description_ar: string; description_en: string;
  property_type: string; purpose: string; price: number; city: string; neighborhood: string; project?: string;
  bedrooms: number; bathrooms: number; area_sqm: number; land_area_sqm?: number; floor_number?: number;
  year_built?: number; parking_spaces?: number; street_width_m?: number; facing?: string;
  amenities: string[]; payment_options: string[]; availability: string; expected_annual_rent?: number;
  images: string[]; is_featured?: boolean; latitude: number; longitude: number; days_ago: number;
};

export const properties: SeedProperty[] = [
  {
    slug: "malqa-signature-villa", title_ar: "فيلا مستقلة بتصميم معاصر في الملقا", title_en: "Contemporary detached villa in Al Malqa",
    description_ar: "فيلا مستقلة على أرض زاوية بمساحة ٤٠٠ م²، بطابقين وملحق علوي. صالة استقبال مزدوجة الارتفاع، مجلس رجال بمدخل خاص، مطبخ رئيسي وتحضيري، وجناح رئيسي بغرفة ملابس. حديقة خلفية مع مسبح ومساحة جلوس خارجية.",
    description_en: "A detached corner villa on a 400 m² plot with two floors and a roof annex: double-height reception, a men's majlis with its own entrance, main and prep kitchens, and a master suite with dressing room. Rear garden with pool and outdoor seating.",
    property_type: "villa", purpose: "residential", price: 4950000, city: "riyadh", neighborhood: "al-malqa", project: "rakaiz-al-malqa",
    bedrooms: 6, bathrooms: 7, area_sqm: 520, land_area_sqm: 400, year_built: 2027, parking_spaces: 3, street_width_m: 20, facing: "north_east",
    amenities: ["pool", "garden", "maid_room", "driver_room", "majlis", "annex", "private_entrance", "smart_home", "central_ac", "kitchen_installed"],
    payment_options: ["cash", "bank_financing", "off_plan"], availability: "available",
    images: ["/images/demo/villa-1.jpg", "/images/demo/living-1.jpg", "/images/demo/pool-1.jpg", "/images/demo/bedroom-1.jpg"],
    is_featured: true, latitude: 24.8071, longitude: 46.6102, days_ago: 3,
  },
  {
    slug: "malqa-townhouse-corner", title_ar: "تاون هاوس زاوية في ركائز الملقا", title_en: "Corner townhouse at Raka'iz Al Malqa",
    description_ar: "تاون هاوس بثلاثة طوابق في الواجهة الشرقية للمشروع، بأربع غرف نوم وصالة عائلية مفتوحة على حديقة خاصة، وسطح قابل للاستخدام.",
    description_en: "A three-level townhouse on the project's eastern edge: four bedrooms, a family room opening to a private garden and a usable roof terrace.",
    property_type: "townhouse", purpose: "residential", price: 2850000, city: "riyadh", neighborhood: "al-malqa", project: "rakaiz-al-malqa",
    bedrooms: 4, bathrooms: 5, area_sqm: 310, land_area_sqm: 220, year_built: 2027, parking_spaces: 2, street_width_m: 15, facing: "east",
    amenities: ["garden", "maid_room", "roof", "private_entrance", "smart_home", "central_ac", "security"],
    payment_options: ["cash", "bank_financing", "off_plan"], availability: "available",
    images: ["/images/demo/townhouse-1.jpg", "/images/demo/living-3.jpg", "/images/demo/bedroom-2.jpg"],
    is_featured: true, latitude: 24.8059, longitude: 46.6081, days_ago: 6,
  },
  {
    slug: "hittin-family-villa", title_ar: "فيلا عائلية مع مسبح في حطين", title_en: "Family villa with pool in Hittin",
    description_ar: "فيلا جاهزة للسكن في شارع هادئ بحي حطين، بخمس غرف نوم ومجلس واسع ومسبح خارجي وغرفة سائق مستقلة. تشطيبات فاخرة ونظام تكييف مركزي.",
    description_en: "A move-in ready villa on a quiet street in Hittin with five bedrooms, a generous majlis, an outdoor pool and a separate driver's room. Premium finishes and central air-conditioning.",
    property_type: "villa", purpose: "residential", price: 6200000, city: "riyadh", neighborhood: "hittin",
    bedrooms: 5, bathrooms: 6, area_sqm: 610, land_area_sqm: 500, year_built: 2021, parking_spaces: 3, street_width_m: 18, facing: "north",
    amenities: ["pool", "garden", "maid_room", "driver_room", "majlis", "central_ac", "kitchen_installed", "storage"],
    payment_options: ["cash", "bank_financing"], availability: "available",
    images: ["/images/demo/villa-2.jpg", "/images/demo/living-2.jpg", "/images/demo/kitchen-1.jpg"],
    is_featured: true, latitude: 24.7612, longitude: 46.5947, days_ago: 9,
  },
  {
    slug: "narjis-3br-apartment", title_ar: "شقة ثلاث غرف جاهزة في مساكن النرجس", title_en: "Three-bedroom apartment at An Narjis Residences",
    description_ar: "شقة في الطابق الثاني بثلاث غرف نوم وصالة ومطبخ مجهز، مع موقف سفلي مخصص ومستودع. مناسبة للسكن العائلي أو للاستثمار التأجيري.",
    description_en: "A second-floor apartment with three bedrooms, a living room and a fitted kitchen, plus an assigned basement parking space and storage. Suits family living or a rental investment.",
    property_type: "apartment", purpose: "both", price: 1180000, city: "riyadh", neighborhood: "an-narjis", project: "an-narjis-residences",
    bedrooms: 3, bathrooms: 3, area_sqm: 168, floor_number: 2, year_built: 2025, parking_spaces: 1, facing: "south",
    amenities: ["elevator", "parking", "kitchen_installed", "central_ac", "storage", "security"],
    payment_options: ["cash", "bank_financing", "installments"], availability: "available", expected_annual_rent: 72000,
    images: ["/images/demo/apartment-1.jpg", "/images/demo/living-2.jpg", "/images/demo/bedroom-1.jpg"],
    is_featured: true, latitude: 24.8419, longitude: 46.6669, days_ago: 2,
  },
  {
    slug: "narjis-2br-apartment", title_ar: "شقة غرفتين بإطلالة على الحديقة", title_en: "Two-bedroom apartment overlooking the garden",
    description_ar: "شقة مدمجة بغرفتين وشرفة تطل على حديقة المشروع، مثالية كأول منزل أو كوحدة تأجير بعائد مستقر.",
    description_en: "A compact two-bedroom apartment with a balcony over the project garden — a good first home or a steady rental unit.",
    property_type: "apartment", purpose: "investment", price: 940000, city: "riyadh", neighborhood: "an-narjis", project: "an-narjis-residences",
    bedrooms: 2, bathrooms: 2, area_sqm: 124, floor_number: 1, year_built: 2025, parking_spaces: 1, facing: "west",
    amenities: ["elevator", "balcony", "parking", "kitchen_installed", "central_ac"],
    payment_options: ["cash", "bank_financing", "installments"], availability: "available", expected_annual_rent: 58000,
    images: ["/images/demo/apartment-2.jpg", "/images/demo/kitchen-1.jpg", "/images/demo/bedroom-2.jpg"],
    latitude: 24.8404, longitude: 46.6683, days_ago: 12,
  },
  {
    slug: "narjis-4br-duplex", title_ar: "دوبلكس أربع غرف بسطح خاص", title_en: "Four-bedroom duplex with private roof",
    description_ar: "دوبلكس في الطابقين الأخيرين بأربع غرف نوم وصالتين وسطح خاص بمساحة ٨٠ م².",
    description_en: "A top-floor duplex with four bedrooms, two living rooms and an 80 m² private roof terrace.",
    property_type: "duplex", purpose: "residential", price: 1640000, city: "riyadh", neighborhood: "an-narjis", project: "an-narjis-residences",
    bedrooms: 4, bathrooms: 4, area_sqm: 236, floor_number: 3, year_built: 2025, parking_spaces: 2, facing: "north",
    amenities: ["elevator", "roof", "parking", "kitchen_installed", "central_ac", "maid_room"],
    payment_options: ["cash", "bank_financing"], availability: "reserved",
    images: ["/images/demo/living-3.jpg", "/images/demo/bedroom-1.jpg", "/images/demo/kitchen-1.jpg"],
    latitude: 24.8413, longitude: 46.6671, days_ago: 20,
  },
  {
    slug: "obhur-sea-view-apartment", title_ar: "شقة بإطلالة بحرية في واجهة أبحر", title_en: "Sea-view apartment at Obhur Waterfront",
    description_ar: "شقة بثلاث غرف في الطابق التاسع بنوافذ ممتدة وشرفة تطل على البحر الأحمر، ضمن برج بخدمات فندقية.",
    description_en: "A ninth-floor three-bedroom apartment with full-height glazing and a terrace facing the Red Sea, in a tower with hotel-style services.",
    property_type: "apartment", purpose: "both", price: 2100000, city: "jeddah", neighborhood: "obhur-north", project: "obhur-waterfront",
    bedrooms: 3, bathrooms: 4, area_sqm: 205, floor_number: 9, year_built: 2028, parking_spaces: 2, facing: "west",
    amenities: ["sea_view", "balcony", "elevator", "pool", "gym", "security", "parking", "central_ac"],
    payment_options: ["cash", "installments", "off_plan"], availability: "available", expected_annual_rent: 125000,
    images: ["/images/demo/apartment-3.jpg", "/images/demo/bedroom-2.jpg", "/images/demo/lobby-1.jpg"],
    is_featured: true, latitude: 21.7523, longitude: 39.1171, days_ago: 4,
  },
  {
    slug: "obhur-penthouse", title_ar: "بنتهاوس بمسبح خاص على البحر", title_en: "Penthouse with private pool on the sea",
    description_ar: "بنتهاوس في الطابق الرابع عشر بأربع غرف وصالة ممتدة على كامل الواجهة البحرية، مع مسبح خاص وتراس واسع.",
    description_en: "A fourteenth-floor penthouse with four bedrooms and a living room spanning the sea frontage, a private pool and a wide terrace.",
    property_type: "penthouse", purpose: "residential", price: 5400000, city: "jeddah", neighborhood: "obhur-north", project: "obhur-waterfront",
    bedrooms: 4, bathrooms: 5, area_sqm: 410, floor_number: 14, year_built: 2028, parking_spaces: 3, facing: "west",
    amenities: ["sea_view", "pool", "balcony", "elevator", "gym", "smart_home", "security", "maid_room"],
    payment_options: ["cash", "off_plan"], availability: "coming_soon",
    images: ["/images/demo/penthouse-1.jpg", "/images/demo/living-1.jpg", "/images/demo/pool-1.jpg"],
    is_featured: true, latitude: 21.7521, longitude: 39.1175, days_ago: 1,
  },
  {
    slug: "shati-jeddah-villa", title_ar: "فيلا قريبة من الكورنيش في حي الشاطئ", title_en: "Villa near the Corniche in Ash Shati",
    description_ar: "فيلا بدورين وملحق في حي الشاطئ بجدة، على بعد دقائق من الكورنيش، مع حديقة ومجلس خارجي.",
    description_en: "A two-storey villa with an annex in Ash Shati, minutes from the Corniche, with a garden and an outdoor majlis.",
    property_type: "villa", purpose: "residential", price: 3900000, city: "jeddah", neighborhood: "ash-shati",
    bedrooms: 5, bathrooms: 5, area_sqm: 480, land_area_sqm: 450, year_built: 2016, parking_spaces: 2, street_width_m: 15, facing: "south",
    amenities: ["garden", "majlis", "annex", "maid_room", "driver_room", "central_ac"],
    payment_options: ["cash", "bank_financing"], availability: "available",
    images: ["/images/demo/villa-3.jpg", "/images/demo/courtyard-1.jpg", "/images/demo/living-2.jpg"],
    latitude: 21.6037, longitude: 39.1086, days_ago: 15,
  },
  {
    slug: "hamra-jeddah-office", title_ar: "مكتب إداري في برج تجاري بالحمراء", title_en: "Office suite in a commercial tower, Al Hamra",
    description_ar: "مكتب بمساحة ٢٢٠ م² في الطابق السابع، مؤجر حالياً بعقد ساري لمدة ثلاث سنوات، مناسب للمستثمر الباحث عن دخل ثابت.",
    description_en: "A 220 m² seventh-floor office currently let on a three-year lease — suited to an investor seeking steady income.",
    property_type: "office", purpose: "investment", price: 2300000, city: "jeddah", neighborhood: "al-hamra",
    bedrooms: 0, bathrooms: 2, area_sqm: 220, floor_number: 7, year_built: 2019, parking_spaces: 3,
    amenities: ["elevator", "parking", "security", "central_ac"],
    payment_options: ["cash", "bank_financing"], availability: "available", expected_annual_rent: 176000,
    images: ["/images/demo/office-1.jpg", "/images/demo/lobby-1.jpg"],
    latitude: 21.5552, longitude: 39.1617, days_ago: 18,
  },
  {
    slug: "yasmin-residential-building", title_ar: "عمارة سكنية مؤجرة بالكامل في الياسمين", title_en: "Fully let residential building in Al Yasmin",
    description_ar: "عمارة من ثلاثة أدوار تضم ٩ شقق مؤجرة بالكامل، بإيراد سنوي إجمالي يقارب ٤٨٠ ألف ريال، مع مصعد ومواقف.",
    description_en: "A three-storey building with nine fully let apartments, gross annual income of about SAR 480,000, with a lift and parking.",
    property_type: "building", purpose: "investment", price: 7800000, city: "riyadh", neighborhood: "al-yasmin",
    bedrooms: 0, bathrooms: 18, area_sqm: 1350, land_area_sqm: 625, year_built: 2018, parking_spaces: 9, street_width_m: 20, facing: "south",
    amenities: ["elevator", "parking", "security"],
    payment_options: ["cash", "bank_financing"], availability: "available", expected_annual_rent: 480000,
    images: ["/images/demo/building-1.jpg", "/images/demo/apartment-2.jpg"],
    is_featured: true, latitude: 24.8236, longitude: 46.6413, days_ago: 7,
  },
  {
    slug: "arid-residential-land", title_ar: "أرض سكنية على شارعين في العارض", title_en: "Residential plot on two streets, Al Arid",
    description_ar: "أرض سكنية بمساحة ٧٥٠ م² على شارعين بعرض ٢٠ و١٥ متراً، مستوية وجاهزة للبناء، صك إلكتروني.",
    description_en: "A level 750 m² residential plot on two streets (20 m and 15 m), ready to build, with an electronic title deed.",
    property_type: "land", purpose: "investment", price: 2250000, city: "riyadh", neighborhood: "al-arid",
    bedrooms: 0, bathrooms: 0, area_sqm: 750, land_area_sqm: 750, street_width_m: 20, facing: "north_west",
    amenities: [], payment_options: ["cash"], availability: "available",
    images: ["/images/demo/land-1.jpg"],
    latitude: 24.8892, longitude: 46.6105, days_ago: 25,
  },
  {
    slug: "sahafah-floor", title_ar: "دور أرضي مع حديقة في الصحافة", title_en: "Ground-floor unit with garden, As Sahafah",
    description_ar: "دور أرضي بمدخل خاص وحديقة، أربع غرف نوم ومجلس وصالة، في فيلا مقسّمة إلى دورين.",
    description_en: "A ground-floor unit with private entrance and garden — four bedrooms, a majlis and a living room — in a villa divided into two floors.",
    property_type: "floor", purpose: "residential", price: 1350000, city: "riyadh", neighborhood: "as-sahafah",
    bedrooms: 4, bathrooms: 4, area_sqm: 260, floor_number: 0, year_built: 2022, parking_spaces: 1, facing: "east",
    amenities: ["garden", "private_entrance", "majlis", "maid_room", "central_ac"],
    payment_options: ["cash", "bank_financing"], availability: "sold",
    images: ["/images/demo/living-2.jpg", "/images/demo/garden-1.jpg"],
    latitude: 24.8115, longitude: 46.6378, days_ago: 40,
  },
  {
    slug: "qurtubah-retail", title_ar: "محل تجاري على طريق رئيسي في قرطبة", title_en: "Retail unit on a main road, Qurtubah",
    description_ar: "محل بواجهة زجاجية ١٢ متراً على طريق تجاري، مؤجر لعلامة مقاهٍ محلية.",
    description_en: "A shop with a 12 m glass frontage on a commercial road, let to a local café brand.",
    property_type: "retail", purpose: "investment", price: 1950000, city: "riyadh", neighborhood: "qurtubah",
    bedrooms: 0, bathrooms: 1, area_sqm: 140, year_built: 2020, parking_spaces: 4,
    amenities: ["parking"], payment_options: ["cash", "bank_financing"], availability: "available", expected_annual_rent: 150000,
    images: ["/images/demo/retail-1.jpg"],
    latitude: 24.8121, longitude: 46.7362, days_ago: 30,
  },
  {
    slug: "khobar-townhouse", title_ar: "تاون هاوس في حدائق الخبر", title_en: "Townhouse at Khobar Gardens",
    description_ar: "تاون هاوس بثلاث غرف نوم وحديقة أمامية وخلفية ضمن مشروع حدائق الخبر — حجز مبكر بأسعار المرحلة الأولى.",
    description_en: "A three-bedroom townhouse with front and rear gardens at Khobar Gardens — early reservation at phase-one pricing.",
    property_type: "townhouse", purpose: "residential", price: 1450000, city: "khobar", neighborhood: "al-aziziyah", project: "khobar-gardens",
    bedrooms: 3, bathrooms: 4, area_sqm: 285, land_area_sqm: 200, year_built: 2029, parking_spaces: 2, facing: "south_east",
    amenities: ["garden", "private_entrance", "playground", "security"],
    payment_options: ["cash", "bank_financing", "off_plan"], availability: "coming_soon",
    images: ["/images/demo/townhouse-2.jpg", "/images/demo/garden-1.jpg"],
    latitude: 26.2355, longitude: 50.1968, days_ago: 10,
  },
  {
    slug: "dammam-beach-apartment", title_ar: "شقة قريبة من الشاطئ في الدمام", title_en: "Apartment near the beach, Dammam",
    description_ar: "شقة بثلاث غرف في مبنى حديث بحي الشاطئ الغربي، قريبة من الواجهة البحرية والخدمات.",
    description_en: "A three-bedroom apartment in a recent building in Ash Shati Al Gharbi, close to the waterfront and services.",
    property_type: "apartment", purpose: "both", price: 820000, city: "dammam", neighborhood: "ash-shati-west",
    bedrooms: 3, bathrooms: 2, area_sqm: 150, floor_number: 3, year_built: 2023, parking_spaces: 1, facing: "north",
    amenities: ["elevator", "parking", "central_ac", "balcony"],
    payment_options: ["cash", "bank_financing", "installments"], availability: "available", expected_annual_rent: 48000,
    images: ["/images/demo/apartment-4.jpg", "/images/demo/bedroom-1.jpg"],
    latitude: 26.4630, longitude: 50.1145, days_ago: 14,
  },
];

export const services = [
  {
    slug: "brokerage", icon: "handshake", image_url: "/images/demo/service-brokerage.jpg",
    title_ar: "الوساطة العقارية", title_en: "Real Estate Brokerage",
    summary_ar: "نمثّلك في البيع والشراء بوساطة مرخّصة، من التسعير والتفاوض حتى الإفراغ.",
    summary_en: "Licensed representation for buyers and sellers — from pricing and negotiation to title transfer.",
    body_ar: "نعمل معك على تحديد احتياجك بدقة، ثم نرشّح عقارات مطابقة بعد التحقق من الصكوك والمخططات وحالة العقار. نتولّى التفاوض نيابة عنك، ونرتّب المعاينات، ونرافقك في إجراءات الإفراغ والتوثيق.\n\nنلتزم بأنظمة الهيئة العامة للعقار، ونوضح العمولة ومسؤولياتنا كتابياً قبل بدء العمل.",
    body_en: "We define your brief precisely, then shortlist matching properties after checking title deeds, plans and condition. We negotiate on your behalf, arrange viewings and accompany you through transfer and registration.\n\nWe work under the Real Estate General Authority's regulations and set out our commission and responsibilities in writing before we start.",
    highlights_ar: ["التحقق من الصك والمخططات", "تقييم سعري مقارن", "تفاوض نيابة عنك", "مرافقة حتى الإفراغ"],
    highlights_en: ["Title and plan checks", "Comparative pricing", "Negotiation on your behalf", "Support through transfer"],
  },
  {
    slug: "investment-consulting", icon: "trending-up", image_url: "/images/demo/service-investment.jpg",
    title_ar: "الاستشارات الاستثمارية العقارية", title_en: "Real Estate Investment Consulting",
    summary_ar: "دراسات عائد ومخاطر تساعدك على اختيار الأصل المناسب لأهدافك.",
    summary_en: "Return and risk studies that help you choose the right asset for your goals.",
    body_ar: "نحلل العائد الإجمالي والصافي والتدفقات النقدية المتوقعة لكل فرصة، ونقارن بين المواقع وأنواع الأصول، ونضع سيناريوهات للتمويل والتخارج. تحصل على تقرير واضح بالأرقام والافتراضات حتى تتخذ قرارك بثقة.",
    body_en: "We analyse gross and net yield and expected cash flows for each opportunity, compare locations and asset types, and model financing and exit scenarios. You receive a clear report of the numbers and assumptions behind them.",
    highlights_ar: ["تحليل العائد والتدفق النقدي", "مقارنة المواقع والأصول", "سيناريوهات تمويل وتخارج"],
    highlights_en: ["Yield and cash-flow analysis", "Location and asset comparison", "Financing and exit scenarios"],
  },
  {
    slug: "development", icon: "building", image_url: "/images/demo/service-development.jpg",
    title_ar: "التطوير العقاري", title_en: "Real Estate Development",
    summary_ar: "نطوّر مشاريع سكنية بمعايير تصميم وجودة تنفيذ عالية.",
    summary_en: "We develop residential projects to high design and construction standards.",
    body_ar: "من دراسة الجدوى واختيار الأرض إلى التصميم والتنفيذ والتسليم، ندير مشاريعنا مع مكاتب هندسية ومقاولين مؤهلين، ونراقب الجودة في كل مرحلة. كما نشارك ملاك الأراضي في تطوير أراضيهم وفق نماذج شراكة واضحة.",
    body_en: "From feasibility and land selection to design, construction and handover, we run our projects with qualified engineering offices and contractors and monitor quality at every stage. We also partner with landowners to develop their plots under clear partnership models.",
    highlights_ar: ["دراسات الجدوى", "إدارة التصميم والتنفيذ", "شراكات مع ملاك الأراضي"],
    highlights_en: ["Feasibility studies", "Design and delivery management", "Landowner partnerships"],
  },
  {
    slug: "property-management", icon: "key", image_url: "/images/demo/service-management.jpg",
    title_ar: "إدارة الأملاك", title_en: "Property Management",
    summary_ar: "نُدير عقارك المؤجر: التسويق والتحصيل والصيانة والتقارير الدورية.",
    summary_en: "We run your let property: marketing, rent collection, maintenance and periodic reporting.",
    body_ar: "نتولّى تسويق الوحدات واختيار المستأجرين وتوثيق العقود عبر منصة إيجار، ونتابع التحصيل والصيانة الدورية والطارئة، ونرسل لك تقريراً شهرياً بالإيرادات والمصروفات.",
    body_en: "We market units, screen tenants and register contracts on the Ejar platform, follow up collection and routine or urgent maintenance, and send you a monthly income and expense report.",
    highlights_ar: ["توثيق العقود عبر إيجار", "تحصيل ومتابعة", "صيانة دورية", "تقارير شهرية"],
    highlights_en: ["Ejar contract registration", "Collection and follow-up", "Routine maintenance", "Monthly reports"],
  },
  {
    slug: "financing-solutions", icon: "landmark", image_url: "/images/demo/service-financing.jpg",
    title_ar: "حلول التمويل العقاري", title_en: "Real Estate Financing Solutions",
    summary_ar: "نقارن عروض التمويل ونرافقك في التقديم حتى الموافقة.",
    summary_en: "We compare financing offers and support your application through to approval.",
    body_ar: "نراجع دخلك والتزاماتك لتقدير قدرتك التمويلية، ونقارن بين عروض البنوك وجهات التمويل من حيث معدل النسبة السنوي ومدة التمويل والرسوم، ثم نساعدك في تجهيز المستندات ومتابعة الطلب. القرار النهائي يعود للجهة الممولة وفق سياساتها.",
    body_en: "We review your income and obligations to estimate what you can borrow, compare banks and finance companies on APR, term and fees, then help you prepare documents and follow up the application. The final decision rests with the lender under its own policies.",
    highlights_ar: ["تقدير القدرة التمويلية", "مقارنة عروض البنوك", "تجهيز المستندات ومتابعة الطلب"],
    highlights_en: ["Affordability assessment", "Bank offer comparison", "Document preparation and follow-up"],
  },
  {
    slug: "buying-selling", icon: "arrow-left-right", image_url: "/images/demo/service-selling.jpg",
    title_ar: "بيع وشراء العقارات", title_en: "Property Buying and Selling",
    summary_ar: "تسويق احترافي لعقارك ووصول إلى مشترين جادين.",
    summary_en: "Professional marketing for your property and access to serious buyers.",
    body_ar: "نقيّم عقارك بناءً على صفقات مماثلة، ونجهّز له تصويراً احترافياً ووصفاً دقيقاً، ونعرضه على قاعدة عملائنا وقنواتنا، ونتولّى الرد على الاستفسارات والمعاينات حتى إتمام البيع.",
    body_en: "We value your property against comparable deals, prepare professional photography and an accurate description, present it to our client base and channels, and handle enquiries and viewings until the sale completes.",
    highlights_ar: ["تقييم مبني على صفقات مماثلة", "تصوير احترافي", "إدارة المعاينات"],
    highlights_en: ["Valuation from comparable deals", "Professional photography", "Viewing management"],
  },
  {
    slug: "investment-opportunities", icon: "gem", image_url: "/images/demo/service-opportunities.jpg",
    title_ar: "الفرص الاستثمارية", title_en: "Investment Opportunities",
    summary_ar: "فرص مختارة في أصول مدرّة للدخل وأراضٍ ذات قيمة مستقبلية.",
    summary_en: "Selected income-producing assets and land with future value.",
    body_ar: "نعرض على عملائنا المستثمرين فرصاً مدروسة في العمائر المؤجرة والمحلات والمكاتب والأراضي، مع ملف لكل فرصة يتضمن العائد المتوقع والمخاطر الرئيسية. الأرقام تقديرية ولا تمثل ضماناً للعائد.",
    body_en: "We present investor clients with researched opportunities in let buildings, shops, offices and land, each with a file covering expected return and key risks. Figures are estimates, not guarantees of return.",
    highlights_ar: ["ملف لكل فرصة", "تقدير العائد والمخاطر", "متابعة بعد الشراء"],
    highlights_en: ["A file for every opportunity", "Return and risk estimates", "Post-purchase follow-up"],
  },
] as const;

/**
 * Saudi banks offering home financing. Rates are DEMO PLACEHOLDERS ONLY (rate_status = 'demo'):
 * they are not taken from any bank and must be replaced in the admin dashboard with
 * figures verified from each bank's published sources before launch.
 */
export const banks = [
  { slug: "al-rajhi", name_ar: "مصرف الراجحي", name_en: "Al Rajhi Bank", annual_rate: 5.2, rate_kind: "apr", rate_structure: "fixed", max_term_years: 30 },
  { slug: "snb", name_ar: "البنك الأهلي السعودي", name_en: "Saudi National Bank", annual_rate: 5.35, rate_kind: "apr", rate_structure: "fixed", max_term_years: 30 },
  { slug: "riyad-bank", name_ar: "بنك الرياض", name_en: "Riyad Bank", annual_rate: 5.45, rate_kind: "apr", rate_structure: "variable", max_term_years: 30 },
  { slug: "alinma", name_ar: "مصرف الإنماء", name_en: "Alinma Bank", annual_rate: 3.1, rate_kind: "flat", rate_structure: "fixed", max_term_years: 25 },
  { slug: "sab", name_ar: "البنك السعودي الأول", name_en: "Saudi Awwal Bank", annual_rate: 5.5, rate_kind: "apr", rate_structure: "hybrid", max_term_years: 30 },
  { slug: "bsf", name_ar: "البنك السعودي الفرنسي", name_en: "Banque Saudi Fransi", annual_rate: 5.6, rate_kind: "apr", rate_structure: "fixed", max_term_years: 25 },
  { slug: "anb", name_ar: "البنك العربي الوطني", name_en: "Arab National Bank", annual_rate: 5.4, rate_kind: "apr", rate_structure: "fixed", max_term_years: 30 },
  { slug: "albilad", name_ar: "بنك البلاد", name_en: "Bank Albilad", annual_rate: 3.25, rate_kind: "flat", rate_structure: "fixed", max_term_years: 25 },
  { slug: "aljazira", name_ar: "بنك الجزيرة", name_en: "Bank AlJazira", annual_rate: 5.55, rate_kind: "apr", rate_structure: "fixed", max_term_years: 25 },
  { slug: "saib", name_ar: "البنك السعودي للاستثمار", name_en: "Saudi Investment Bank", annual_rate: 5.65, rate_kind: "apr", rate_structure: "variable", max_term_years: 25 },
  { slug: "gib", name_ar: "بنك الخليج الدولي - السعودية", name_en: "Gulf International Bank Saudi Arabia", annual_rate: 5.7, rate_kind: "reducing", rate_structure: "fixed", max_term_years: 25 },
] as const;

export const settings = {
  company: {
    name_ar: "ركائز", name_en: "Raka'iz",
    legal_name_ar: "شركة ركائز الإنجاز المتقدمة العقارية", legal_name_en: "Raka'iz Al Injaz Al Mutaqaddima Real Estate Company",
    phone: "+966110000000", whatsapp: "966500000000", email: "info@rakaiz.sa",
    address_ar: "الرياض، حي الملقا، طريق أنس بن مالك", address_en: "Anas Ibn Malik Rd, Al Malqa, Riyadh",
    hours_ar: "الأحد – الخميس، ٩ صباحاً – ٦ مساءً", hours_en: "Sunday – Thursday, 9 am – 6 pm",
    cr_number: "", fal_license: "",
    latitude: 24.8063, longitude: 46.6089,
    is_demo: true,
  },
  social: { x: "", instagram: "", linkedin: "", snapchat: "", tiktok: "", youtube: "" },
  home: {
    hero_title_ar: "ركائز.. أساس اختيارك العقاري",
    hero_title_en: "Raka'iz — the foundation of your property decision",
    hero_subtitle_ar: "نضع بين يديك فرصاً عقارية وحلولاً تمويلية واستثمارية تساعدك على اتخاذ القرار بثقة.",
    hero_subtitle_en: "Property opportunities, financing and investment solutions that help you decide with confidence.",
    hero_image: "/images/projects/project-609/01-exterior.webp",
    about_title_ar: "خبرة عقارية تبني على أسس واضحة",
    about_title_en: "Property expertise built on clear foundations",
    about_body_ar: "ركائز الإنجاز المتقدمة العقارية شركة سعودية تجمع الوساطة والتطوير والاستشارات الاستثمارية والتمويلية تحت سقف واحد. نعمل بشفافية في الأرقام والإجراءات، ونرافق عملاءنا من أول سؤال حتى استلام المفتاح، وما بعده.",
    about_body_en: "Raka'iz Al Injaz Al Mutaqaddima Real Estate is a Saudi company bringing brokerage, development, investment and financing advice under one roof. We are transparent about numbers and process, and we stay with our clients from the first question to the handover of keys, and after.",
    about_image: "/images/demo/about.jpg",
    stats: [
      { value: "12", label_ar: "سنة من الخبرة", label_en: "years of experience" },
      { value: "1,800", label_ar: "وحدة تم بيعها", label_en: "homes sold" },
      { value: "14", label_ar: "مشروعاً مطوّراً", label_en: "projects developed" },
      { value: "4", label_ar: "مدن رئيسية", label_en: "major cities" },
    ],
    values: [
      { title_ar: "الشفافية", title_en: "Transparency", body_ar: "أرقام وافتراضات واضحة في كل توصية.", body_en: "Clear numbers and assumptions behind every recommendation." },
      { title_ar: "الامتثال", title_en: "Compliance", body_ar: "نعمل وفق أنظمة الهيئة العامة للعقار والجهات التنظيمية.", body_en: "We work under the Real Estate General Authority's regulations." },
      { title_ar: "المرافقة", title_en: "Partnership", body_ar: "نبقى معك من المعاينة حتى ما بعد الاستلام.", body_en: "We stay with you from viewing to after handover." },
    ],
    is_demo: true,
  },
  calculator: {
    rett_percent: 5,
    brokerage_percent: 2.5,
    vat_on_brokerage_percent: 15,
    max_dbr_percent: 55,
    min_down_payment_first_home: 10,
    min_down_payment_additional: 30,
    min_down_payment_non_saudi: 30,
    max_age_at_maturity: 70,
    default_term_years: 25,
    max_term_years: 30,
  },
};

// ---------------------------------------------------------------------------
// Company listings (real data supplied by Raka'iz — seeded with is_demo = false)
// ---------------------------------------------------------------------------
const P609 = "/images/projects/project-609";
const img609 = (file: string, ar: string, en: string) => ({ url: `${P609}/${file}.webp`, alt_ar: ar, alt_en: en });
const gallery609 = {
  exterior: img609("01-exterior", "واجهة مبنى مشروع 609 في حي الصفا بجدة", "Project 609 building façade, As Safa, Jeddah"),
  room1: img609("02-room", "غرفة بإضاءة مخفية ونافذة", "Room with recessed lighting and a window"),
  room2: img609("03-room", "غرفة واسعة بأرضيات بورسلان", "Spacious room with porcelain flooring"),
  room3: img609("04-room", "غرفة مع تمديدات التكييف", "Room with air-conditioning provisions"),
  hall: img609("05-hall", "صالة بإضاءة سقفية مخفية", "Living hall with recessed ceiling lights"),
  room4: img609("06-room", "غرفة بنافذة وإضاءة سقفية", "Room with a window and ceiling lights"),
  bath1: img609("07-bathroom", "دورة مياه بمرآة مضيئة ودش مطري", "Bathroom with a backlit mirror and rain shower"),
  bath2: img609("08-bathroom", "دورة مياه بنافذة ومرآة مضيئة", "Bathroom with a window and backlit mirror"),
  guestWc: img609("09-guest-wc", "مغسلة رخامية ودورة مياه للضيوف", "Marble vanity and guest WC"),
  maidBath: img609("10-maid-bathroom", "دورة مياه ملحقة بغرفة الخادمة", "Bathroom off the maid's room"),
  kitchen: img609("11-kitchen", "المطبخ بجدران مكسوة بالبلاط وتمديدات جاهزة", "Kitchen with tiled walls and ready service points"),
};
const MAP_609 = "https://maps.app.goo.gl/4BeghQ5eHPqwGN3c6";
const VIDEO_609 = "/videos/project-609-tour.mp4";
const POSTER_609 = `${P609}/tour-poster.webp`;
const PHOTO_NOTE_AR = "الصور والفيديو من داخل المشروع، وقد تختلف بعض التفاصيل بين النماذج.";
const PHOTO_NOTE_EN = "Photos and video were taken inside the project; some details differ between unit models.";

export const companyProjects = [
  {
    slug: "project-609",
    name_ar: "مشروع 609", name_en: "Project 609",
    tagline_ar: "شقق فاخرة VIP للتمليك في حي الصفا بجدة",
    tagline_en: "Premium VIP apartments for sale in As Safa, Jeddah",
    description_ar:
      "شقق فاخرة VIP للتمليك في حي الصفا بجدة، بموقع مميز مقابل مسجد وحديقة، وبالقرب من طريق الأمير متعب وشارع التحلية والخدمات العامة.\n\n" +
      "يضم المشروع ثلاثة نماذج: النموذج (A) شقة أمامية بمدخلين، والنموذج (B) شقة خلفية، والنموذج (C) روفات بسطح خاص. تتميز الوحدات بأرضيات بورسلان وإضاءة سقفية مخفية، ودورات مياه بمرايا مضيئة ودش مطري.\n\n" +
      PHOTO_NOTE_AR,
    description_en:
      "Premium VIP apartments for sale in As Safa, Jeddah, in a prime spot facing a mosque and a park, close to Prince Mutaib Road, Tahlia Street and public services.\n\n" +
      "The building offers three models: Model A, a front apartment with two entrances; Model B, a rear apartment; and Model C, roof units with a private roof terrace. Units feature porcelain floors, recessed ceiling lighting and bathrooms with backlit mirrors and rain showers.\n\n" +
      PHOTO_NOTE_EN,
    city: "jeddah", neighborhood: "as-safa",
    address_ar: "حي الصفا، جدة — مقابل مسجد وحديقة، قرب طريق الأمير متعب وشارع التحلية",
    address_en: "As Safa, Jeddah — facing a mosque and a park, near Prince Mutaib Rd and Tahlia St",
    latitude: null, longitude: null, map_url: MAP_609,
    video_url: VIDEO_609, video_poster: POSTER_609,
    cover_image: gallery609.exterior.url,
    gallery: [
      gallery609.exterior, gallery609.hall, gallery609.room1, gallery609.bath1, gallery609.guestWc, gallery609.room2,
      gallery609.bath2, gallery609.room3, gallery609.room4, gallery609.kitchen, gallery609.maidBath,
    ],
    starting_price: 565000, status: "ready", completion_date: null, completion_percent: null,
    property_types: ["apartment", "penthouse"],
    features_ar: [
      "موقع مميز مقابل مسجد وحديقة",
      "بالقرب من طريق الأمير متعب وشارع التحلية",
      "قريب من الخدمات العامة",
      "ثلاثة نماذج: شقق أمامية وخلفية وروفات بسطح خاص",
      "الشقة الأمامية بمدخلين",
      "مواقف سيارات أسفل المبنى",
    ],
    features_en: [
      "Prime location facing a mosque and a park",
      "Close to Prince Mutaib Road and Tahlia Street",
      "Near public services",
      "Three models: front and rear apartments and roof units with private terraces",
      "Front apartments with two entrances",
      "Parking beneath the building",
    ],
    total_units: null, is_featured: true, sort_order: -1, is_demo: false,
    documents: [],
  },
];

type CompanyProperty = Omit<SeedProperty, "images" | "latitude" | "longitude"> & {
  images: { url: string; alt_ar: string; alt_en: string }[];
  latitude: number | null; longitude: number | null;
  map_url?: string; video_url?: string; video_poster?: string; is_demo: false;
};

const unit609 = {
  property_type: "apartment", purpose: "residential", city: "jeddah", neighborhood: "as-safa", project: "project-609",
  payment_options: ["cash", "bank_financing"], availability: "available",
  latitude: null, longitude: null, map_url: MAP_609, video_url: VIDEO_609, video_poster: POSTER_609, is_demo: false as const,
};

export const companyProperties: CompanyProperty[] = [
  {
    ...unit609,
    slug: "project-609-model-a",
    title_ar: "شقة أمامية بمدخلين — مشروع 609، النموذج (A)",
    title_en: "Front apartment with two entrances — Project 609, Model A",
    description_ar:
      "النموذج (A): شقة أمامية بمدخلين، مكونة من ٥ غرف وصالة وغرفة خادمة و٤ دورات مياه ومطبخ، بمساحة ١٥٥ م².\n\n" +
      "تقع في مشروع 609 بحي الصفا في جدة، مقابل مسجد وحديقة وبالقرب من طريق الأمير متعب وشارع التحلية والخدمات العامة.\n\n" + PHOTO_NOTE_AR,
    description_en:
      "Model A: a front apartment with two entrances — 5 rooms, a living hall, a maid's room, 4 bathrooms and a kitchen, 155 m².\n\n" +
      "Part of Project 609 in As Safa, Jeddah, facing a mosque and a park, close to Prince Mutaib Road, Tahlia Street and public services.\n\n" + PHOTO_NOTE_EN,
    price: 635000, bedrooms: 5, bathrooms: 4, area_sqm: 155,
    amenities: ["maid_room", "private_entrance", "parking"],
    images: [gallery609.room1, gallery609.hall, gallery609.bath1, gallery609.guestWc, gallery609.room2, gallery609.kitchen, gallery609.maidBath, gallery609.exterior],
    is_featured: true, days_ago: 0,
  },
  {
    ...unit609,
    slug: "project-609-model-b",
    title_ar: "شقة خلفية ٤ غرف — مشروع 609، النموذج (B)",
    title_en: "Rear four-room apartment — Project 609, Model B",
    description_ar:
      "النموذج (B): شقة خلفية مكونة من ٤ غرف وصالة و٣ دورات مياه ومطبخ، بمساحة ١٣٧ م².\n\n" +
      "تقع في مشروع 609 بحي الصفا في جدة، مقابل مسجد وحديقة وبالقرب من طريق الأمير متعب وشارع التحلية والخدمات العامة.\n\n" + PHOTO_NOTE_AR,
    description_en:
      "Model B: a rear apartment with 4 rooms, a living hall, 3 bathrooms and a kitchen, 137 m².\n\n" +
      "Part of Project 609 in As Safa, Jeddah, facing a mosque and a park, close to Prince Mutaib Road, Tahlia Street and public services.\n\n" + PHOTO_NOTE_EN,
    price: 565000, bedrooms: 4, bathrooms: 3, area_sqm: 137,
    amenities: ["parking"],
    images: [gallery609.room2, gallery609.bath2, gallery609.room4, gallery609.hall, gallery609.kitchen, gallery609.exterior],
    is_featured: true, days_ago: 0,
  },
  {
    ...unit609,
    property_type: "penthouse",
    slug: "project-609-roof-1",
    title_ar: "روف بسطح خاص ٢٣٥ م² — مشروع 609، النموذج (C) روف ١",
    title_en: "Roof unit with private terrace, 235 m² — Project 609, Model C Roof 1",
    description_ar:
      "النموذج (C) — الروف (١): مكون من ٥ غرف وصالة و٤ دورات مياه وغرفة خادمة ومطبخ وسطح خاص، بمساحة ٢٣٥ م².\n\n" +
      "يقع في مشروع 609 بحي الصفا في جدة، مقابل مسجد وحديقة وبالقرب من طريق الأمير متعب وشارع التحلية والخدمات العامة.\n\n" + PHOTO_NOTE_AR,
    description_en:
      "Model C — Roof 1: 5 rooms, a living hall, 4 bathrooms, a maid's room, a kitchen and a private roof terrace, 235 m².\n\n" +
      "Part of Project 609 in As Safa, Jeddah, facing a mosque and a park, close to Prince Mutaib Road, Tahlia Street and public services.\n\n" + PHOTO_NOTE_EN,
    price: 885000, bedrooms: 5, bathrooms: 4, area_sqm: 235,
    amenities: ["roof", "maid_room", "parking"],
    images: [gallery609.hall, gallery609.room3, gallery609.bath1, gallery609.room1, gallery609.guestWc, gallery609.maidBath, gallery609.exterior],
    is_featured: false, days_ago: 0,
  },
  {
    ...unit609,
    property_type: "penthouse",
    slug: "project-609-roof-2",
    title_ar: "روف بسطح خاص ٢٢٥ م² — مشروع 609، النموذج (C) روف ٢",
    title_en: "Roof unit with private terrace, 225 m² — Project 609, Model C Roof 2",
    description_ar:
      "النموذج (C) — الروف (٢): مكون من ٥ غرف وصالة و٤ دورات مياه وغرفة خادمة ومطبخ وسطح خاص، بمساحة ٢٢٥ م².\n\n" +
      "يقع في مشروع 609 بحي الصفا في جدة، مقابل مسجد وحديقة وبالقرب من طريق الأمير متعب وشارع التحلية والخدمات العامة.\n\n" + PHOTO_NOTE_AR,
    description_en:
      "Model C — Roof 2: 5 rooms, a living hall, 4 bathrooms, a maid's room, a kitchen and a private roof terrace, 225 m².\n\n" +
      "Part of Project 609 in As Safa, Jeddah, facing a mosque and a park, close to Prince Mutaib Road, Tahlia Street and public services.\n\n" + PHOTO_NOTE_EN,
    price: 875000, bedrooms: 5, bathrooms: 4, area_sqm: 225,
    amenities: ["roof", "maid_room", "parking"],
    images: [gallery609.room4, gallery609.bath2, gallery609.hall, gallery609.room2, gallery609.kitchen, gallery609.maidBath, gallery609.exterior],
    is_featured: false, days_ago: 0,
  },
];
