/**
 * Demonstration content for development and design review.
 * Everything here is flagged `is_demo` (projects/properties) or `rate_status = 'demo'`
 * (banks) so it can be told apart from verified company data and replaced before launch.
 * Project names, prices, statistics and bank rates are illustrative, not real offers.
 *
 * Exception: `companyProjects` / `companyProperties` at the end of this file hold the
 * company's own listings (Project 609 in As Safa, Project 608 in Al Ajwad and Project 580
 * in An Nuzhah, all in Jeddah), supplied by Raka'iz with their photos. They are seeded
 * with is_demo = false.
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
      ["al-ajwad", "الأجواد", "Al Ajwad"],
      ["an-nuzhah", "النزهة", "An Nuzhah"],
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

type SeedProperty = {
  slug: string; title_ar: string; title_en: string; description_ar: string; description_en: string;
  property_type: string; purpose: string; price: number; city: string; neighborhood: string; project?: string;
  bedrooms: number; bathrooms: number; area_sqm: number; land_area_sqm?: number; floor_number?: number;
  year_built?: number; parking_spaces?: number; street_width_m?: number; facing?: string;
  amenities: string[]; payment_options: string[]; availability: string; expected_annual_rent?: number;
  images: string[]; is_featured?: boolean; latitude: number; longitude: number; days_ago: number;
};

export const services = [
  {
    slug: "brokerage", icon: "handshake", image_url: "/images/projects/project-608/01-exterior.webp",
    title_ar: "الوساطة العقارية", title_en: "Real Estate Brokerage",
    summary_ar: "نمثّلك في البيع والشراء، من التسعير والتفاوض حتى الإفراغ.",
    summary_en: "Representation for buyers and sellers, from pricing and negotiation to title transfer.",
    body_ar: "نعمل معك على تحديد احتياجك بدقة، ثم نرشّح عقارات مطابقة بعد التحقق من الصكوك والمخططات وحالة العقار. نتولّى التفاوض نيابة عنك، ونرتّب المعاينات، ونرافقك في إجراءات الإفراغ والتوثيق.\n\nنلتزم بأنظمة الهيئة العامة للعقار، ونوضح العمولة ومسؤولياتنا كتابياً قبل بدء العمل.",
    body_en: "We define your brief precisely, then shortlist matching properties after checking title deeds, plans and condition. We negotiate on your behalf, arrange viewings and accompany you through transfer and registration.\n\nWe work under the Real Estate General Authority's regulations and set out our commission and responsibilities in writing before we start.",
    highlights_ar: ["التحقق من الصك والمخططات", "تقييم سعري مقارن", "تفاوض نيابة عنك", "مرافقة حتى الإفراغ"],
    highlights_en: ["Title and plan checks", "Comparative pricing", "Negotiation on your behalf", "Support through transfer"],
  },
  {
    slug: "investment-consulting", icon: "trending-up", image_url: "/images/projects/project-609/01-exterior.webp",
    title_ar: "الاستشارات الاستثمارية العقارية", title_en: "Real Estate Investment Consulting",
    summary_ar: "دراسات عائد ومخاطر تساعدك على اختيار الأصل المناسب لأهدافك.",
    summary_en: "Return and risk studies that help you choose the right asset for your goals.",
    body_ar: "نحلل العائد الإجمالي والصافي والتدفقات النقدية المتوقعة لكل فرصة، ونقارن بين المواقع وأنواع الأصول، ونضع سيناريوهات للتمويل والتخارج. تحصل على تقرير واضح بالأرقام والافتراضات حتى تتخذ قرارك بثقة.",
    body_en: "We analyse gross and net yield and expected cash flows for each opportunity, compare locations and asset types, and model financing and exit scenarios. You receive a clear report of the numbers and assumptions behind them.",
    highlights_ar: ["تحليل العائد والتدفق النقدي", "مقارنة المواقع والأصول", "سيناريوهات تمويل وتخارج"],
    highlights_en: ["Yield and cash-flow analysis", "Location and asset comparison", "Financing and exit scenarios"],
  },
  {
    slug: "development", icon: "building", image_url: "/images/projects/project-580/00-hero-dusk.webp",
    title_ar: "التطوير العقاري", title_en: "Real Estate Development",
    summary_ar: "نطوّر مشاريع سكنية بمعايير تصميم وجودة تنفيذ عالية.",
    summary_en: "We develop residential projects to high design and construction standards.",
    body_ar: "من دراسة الجدوى واختيار الأرض إلى التصميم والتنفيذ والتسليم، ندير مشاريعنا مع مكاتب هندسية ومقاولين مؤهلين، ونراقب الجودة في كل مرحلة. كما نشارك ملاك الأراضي في تطوير أراضيهم وفق نماذج شراكة واضحة.",
    body_en: "From feasibility and land selection to design, construction and handover, we run our projects with qualified engineering offices and contractors and monitor quality at every stage. We also partner with landowners to develop their plots under clear partnership models.",
    highlights_ar: ["دراسات الجدوى", "إدارة التصميم والتنفيذ", "شراكات مع ملاك الأراضي"],
    highlights_en: ["Feasibility studies", "Design and delivery management", "Landowner partnerships"],
  },
  {
    slug: "property-management", icon: "key", image_url: "/images/projects/project-608/02-entrance.webp",
    title_ar: "إدارة الأملاك", title_en: "Property Management",
    summary_ar: "نُدير عقارك المؤجر: التسويق والتحصيل والصيانة والتقارير الدورية.",
    summary_en: "We run your let property: marketing, rent collection, maintenance and periodic reporting.",
    body_ar: "نتولّى تسويق الوحدات واختيار المستأجرين وتوثيق العقود عبر منصة إيجار، ونتابع التحصيل والصيانة الدورية والطارئة، ونرسل لك تقريراً شهرياً بالإيرادات والمصروفات.",
    body_en: "We market units, screen tenants and register contracts on the Ejar platform, follow up collection and routine or urgent maintenance, and send you a monthly income and expense report.",
    highlights_ar: ["توثيق العقود عبر إيجار", "تحصيل ومتابعة", "صيانة دورية", "تقارير شهرية"],
    highlights_en: ["Ejar contract registration", "Collection and follow-up", "Routine maintenance", "Monthly reports"],
  },
  {
    slug: "financing-solutions", icon: "landmark", image_url: "/images/projects/project-580/03-hall.webp",
    title_ar: "حلول التمويل العقاري", title_en: "Real Estate Financing Solutions",
    summary_ar: "نقارن عروض التمويل ونرافقك في التقديم حتى الموافقة.",
    summary_en: "We compare financing offers and support your application through to approval.",
    body_ar: "نراجع دخلك والتزاماتك لتقدير قدرتك التمويلية، ونقارن بين عروض البنوك وجهات التمويل من حيث معدل النسبة السنوي ومدة التمويل والرسوم، ثم نساعدك في تجهيز المستندات ومتابعة الطلب. القرار النهائي يعود للجهة الممولة وفق سياساتها.",
    body_en: "We review your income and obligations to estimate what you can borrow, compare banks and finance companies on APR, term and fees, then help you prepare documents and follow up the application. The final decision rests with the lender under its own policies.",
    highlights_ar: ["تقدير القدرة التمويلية", "مقارنة عروض البنوك", "تجهيز المستندات ومتابعة الطلب"],
    highlights_en: ["Affordability assessment", "Bank offer comparison", "Document preparation and follow-up"],
  },
  {
    slug: "buying-selling", icon: "arrow-left-right", image_url: "/images/projects/project-608/03-majlis.webp",
    title_ar: "بيع وشراء العقارات", title_en: "Property Buying and Selling",
    summary_ar: "تسويق احترافي لعقارك ووصول إلى مشترين جادين.",
    summary_en: "Professional marketing for your property and access to serious buyers.",
    body_ar: "نقيّم عقارك بناءً على صفقات مماثلة، ونجهّز له تصويراً احترافياً ووصفاً دقيقاً، ونعرضه على قاعدة عملائنا وقنواتنا، ونتولّى الرد على الاستفسارات والمعاينات حتى إتمام البيع.",
    body_en: "We value your property against comparable deals, prepare professional photography and an accurate description, present it to our client base and channels, and handle enquiries and viewings until the sale completes.",
    highlights_ar: ["تقييم مبني على صفقات مماثلة", "تصوير احترافي", "إدارة المعاينات"],
    highlights_en: ["Valuation from comparable deals", "Professional photography", "Viewing management"],
  },
  {
    slug: "investment-opportunities", icon: "gem", image_url: "/images/projects/project-580/01-exterior.webp",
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
    // Office address and map pin: empty until the company enters them in the dashboard.
    address_ar: "", address_en: "",
    hours_ar: "الأحد – الخميس، ٩ صباحاً – ٦ مساءً", hours_en: "Sunday – Thursday, 9 am – 6 pm",
    cr_number: "", fal_license: "",
    latitude: null as number | null, longitude: null as number | null,
    is_demo: true,
  },
  social: { x: "", instagram: "", linkedin: "", snapchat: "", tiktok: "", youtube: "" },
  home: {
    hero_title_ar: "ركائز.. أساس اختيارك العقاري",
    hero_title_en: "Raka'iz — the foundation of your property decision",
    hero_subtitle_ar: "نضع بين يديك فرصاً عقارية وحلولاً تمويلية واستثمارية تساعدك على اتخاذ القرار بثقة.",
    hero_subtitle_en: "Property opportunities, financing and investment solutions that help you decide with confidence.",
    hero_image: "/images/projects/project-580/00-hero-dusk.webp",
    about_title_ar: "خبرة عقارية تبني على أسس واضحة",
    about_title_en: "Property expertise built on clear foundations",
    about_body_ar: "ركائز الإنجاز المتقدمة العقارية شركة سعودية تجمع الوساطة والتطوير والاستشارات الاستثمارية والتمويلية تحت سقف واحد. نعمل بشفافية في الأرقام والإجراءات، ونرافق عملاءنا من أول سؤال حتى استلام المفتاح، وما بعده.",
    about_body_en: "Raka'iz Al Injaz Al Mutaqaddima Real Estate is a Saudi company bringing brokerage, development, investment and financing advice under one roof. We are transparent about numbers and process, and we stay with our clients from the first question to the handover of keys, and after.",
    about_image: "/images/projects/project-580/about-living.webp",
    // Add real figures from the dashboard (Website content → Homepage); none are shown until then.
    stats: [] as { value: string; label_ar: string; label_en: string }[],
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

// --- Project 608 (Al Ajwad villas) -----------------------------------------
const P608 = "/images/projects/project-608";
const img608 = (file: string, ar: string, en: string) => ({ url: `${P608}/${file}.webp`, alt_ar: ar, alt_en: en });
const gallery608 = {
  exterior: img608("01-exterior", "واجهة فلل الأجواد (مشروع 608) في جدة", "Al Ajwad Villas (Project 608) façade, Jeddah"),
  entrance: img608("02-entrance", "الفناء والمدخل الرئيسي للفيلا", "Villa courtyard and main entrance"),
  majlis: img608("03-majlis", "المجلس بباب زجاجي يطل على الفناء", "Majlis with a glazed door onto the courtyard"),
  hall: img608("04-hall", "الصالة بسقف جبسي وإضاءة مخفية", "Living hall with a coffered ceiling and recessed lights"),
  room1: img608("05-room", "غرفة بباب زجاجي يطل على الخارج", "Room with a glazed door to the outside"),
  room2: img608("06-room", "غرفة نوم بنافذة طولية", "Bedroom with a tall window"),
  room3: img608("07-room", "غرفة نوم بإضاءة سقفية", "Bedroom with ceiling lights"),
  room4: img608("08-room", "غرفة نوم بأرضيات بورسلان", "Bedroom with porcelain floors"),
  room5: img608("09-room", "غرفة واسعة بنافذة كبيرة", "Large room with a wide window"),
  room6: img608("10-room", "غرفة بباب زجاجي", "Room with a glazed door"),
  room7: img608("11-room", "غرفة نوم مع تمديدات التكييف", "Bedroom with air-conditioning provisions"),
  bath1: img608("12-bathroom", "دورة مياه بفاصل زجاجي ودش مطري", "Bathroom with a glass shower screen and rain shower"),
  bath2: img608("13-bathroom", "دورة مياه بنافذة وفاصل زجاجي", "Bathroom with a window and glass shower screen"),
  bath3: img608("14-bathroom", "دورة مياه بمرآة كبيرة ونافذة", "Bathroom with a large mirror and a window"),
  bath4: img608("15-bathroom", "دورة مياه بمغسلة معلقة ودش مطري", "Bathroom with a wall-hung vanity and rain shower"),
  laundry: img608("16-laundry", "غرفة الغسيل بتمديدات جاهزة", "Laundry room with ready service points"),
  annexRoof: img608("17-annex-roof", "الملحق والسطح", "The annex and roof terrace"),
  roof: img608("18-roof", "السطح بأسوار وإنارة جدارية", "Walled roof terrace with wall lights"),
};
const MAP_608 = "https://maps.app.goo.gl/ULH6vCiFeANHqyg99";
const PHOTO_NOTE_608_AR = "الصور من داخل المشروع، وقد تختلف بعض التفاصيل بين الفلل.";
const PHOTO_NOTE_608_EN = "Photos were taken inside the project; some details differ between villas.";

// --- Project 580 (An Nuzhah apartments) ------------------------------------
const P580 = "/images/projects/project-580";
const img580 = (file: string, ar: string, en: string) => ({ url: `${P580}/${file}.webp`, alt_ar: ar, alt_en: en });
const gallery580 = {
  exterior: img580("01-exterior", "واجهة مبنى مشروع 580 في حي النزهة بجدة", "Project 580 building façade, An Nuzhah, Jeddah"),
  living: img580("02-living", "صالة واسعة بأرضيات لامعة وسقف جبسي ونوافذ كبيرة", "Spacious living room with glossy floors, a coffered ceiling and large windows"),
  hall: img580("03-hall", "صالة بإضاءة مخفية وسقف جبسي", "Hall with recessed lighting and a coffered ceiling"),
  corridor: img580("04-corridor", "الممر الرئيسي في الشقة", "The apartment's main corridor"),
  room1: img580("05-room", "غرفة بسقف جبسي وإضاءة جدارية", "Room with a coffered ceiling and wall washers"),
  room2: img580("06-room", "غرفة نوم بإضاءة مخفية", "Bedroom with recessed lighting"),
  room3: img580("07-room", "غرفة نوم بنافذة كبيرة", "Bedroom with a large window"),
  room4: img580("08-room", "غرفة بسقف جبسي متدرج", "Room with a stepped ceiling"),
  room5: img580("09-room", "غرفة نوم بأرضيات بورسلان لامعة", "Bedroom with glossy porcelain floors"),
  smallRoom: img580("10-small-room", "غرفة صغيرة بإضاءة سقفية", "Small room with ceiling lights"),
  vanity: img580("11-vanity", "مغسلة رخامية بمرآة مضيئة ودورة مياه للضيوف", "Marble vanity with a backlit mirror and guest WC"),
  bath1: img580("12-bathroom", "دورة مياه بمرآة دائرية مضيئة", "Bathroom with a round backlit mirror"),
  bath2: img580("13-bathroom", "دورة مياه بحوض استحمام", "Bathroom with a bathtub"),
  bath3: img580("14-bathroom", "دورة مياه بعمود دش", "Bathroom with a shower panel"),
  kitchen: img580("15-kitchen", "المطبخ بجدران مكسوة بالبلاط وتمديدات جاهزة", "Kitchen with tiled walls and ready service points"),
};
const MAP_580 = "https://maps.app.goo.gl/CecentL11KWfbzWw7";
const PHOTO_NOTE_580_AR = "الصور من داخل المشروع، وقد تختلف بعض التفاصيل بين الشقق.";
const PHOTO_NOTE_580_EN = "Photos were taken inside the project; some details differ between apartments.";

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
  {
    slug: "project-608",
    name_ar: "مشروع 608 — فلل الأجواد", name_en: "Project 608 — Al Ajwad Villas",
    tagline_ar: "فلل فاخرة للبيع دورين وملحق في حي الأجواد بجدة",
    tagline_en: "Premium two-storey villas with an annex for sale in Al Ajwad, Jeddah",
    description_ar:
      "فلل فاخرة للبيع دورين وملحق، بتشطيب راقٍ وموقع مميز في حي الأجواد بالقرب من الخدمات العامة.\n\n" +
      "الدور الأول: مجلس رجال ومقلط وصالة كبيرة ومطبخ ودورتا مياه. الدور الثاني: ٣ غرف نوم ماستر وصالة ومطبخ صغير وغرفة غسيل. الملحق: ٤ غرف نوم ودورتا مياه وسطح. ويوجد تأسيس مصعد.\n\n" +
      "مساحة الأرض ٢٠٠ م² ومساحة المباني ٣٨٥ م².\n\n" +
      "خدماتنا: بدون دفعة أولى، وحلول تمويلية، وضمانات على البناء والسباكة والكهرباء.\n\n" +
      PHOTO_NOTE_608_AR,
    description_en:
      "Premium villas for sale with two floors and an annex, finished to a high standard in a prime spot in Al Ajwad, close to public services.\n\n" +
      "Ground floor: a men's majlis, a dining room, a large living hall, a kitchen and two bathrooms. First floor: 3 master bedrooms, a living hall, a small kitchen and a laundry room. Annex: 4 bedrooms, two bathrooms and a roof terrace. Provision for an elevator is in place.\n\n" +
      "Land area 200 m²; built-up area 385 m².\n\n" +
      "Our services: no down payment, financing solutions, and warranties on the structure, plumbing and electrics.\n\n" +
      PHOTO_NOTE_608_EN,
    city: "jeddah", neighborhood: "al-ajwad",
    address_ar: "حي الأجواد، جدة — بالقرب من الخدمات العامة",
    address_en: "Al Ajwad, Jeddah — close to public services",
    latitude: null, longitude: null, map_url: MAP_608,
    video_url: null, video_poster: null,
    cover_image: gallery608.exterior.url,
    gallery: [
      gallery608.exterior, gallery608.entrance, gallery608.majlis, gallery608.hall, gallery608.room1, gallery608.bath3,
      gallery608.room2, gallery608.bath1, gallery608.room3, gallery608.room5, gallery608.bath2, gallery608.room4,
      gallery608.room6, gallery608.bath4, gallery608.room7, gallery608.laundry, gallery608.annexRoof, gallery608.roof,
    ],
    starting_price: 1550000, status: "ready", completion_date: null, completion_percent: null,
    property_types: ["villa"],
    features_ar: [
      "موقع مميز في حي الأجواد بالقرب من الخدمات العامة",
      "فلل دورين وملحق بتشطيب راقٍ",
      "مجلس رجال ومقلط وصالة كبيرة في الدور الأول",
      "٣ غرف نوم ماستر في الدور الثاني",
      "ملحق بـ ٤ غرف نوم وسطح",
      "تأسيس مصعد",
      "بدون دفعة أولى وحلول تمويلية",
      "ضمانات على البناء والسباكة والكهرباء",
    ],
    features_en: [
      "Prime location in Al Ajwad, close to public services",
      "Two floors plus an annex, finished to a high standard",
      "Men's majlis, dining room and large living hall on the ground floor",
      "3 master bedrooms on the first floor",
      "Annex with 4 bedrooms and a roof terrace",
      "Elevator provision",
      "No down payment, with financing solutions",
      "Warranties on the structure, plumbing and electrics",
    ],
    total_units: null, is_featured: true, sort_order: 0, is_demo: false,
    documents: [],
  },
  {
    slug: "project-580",
    name_ar: "مشروع 580", name_en: "Project 580",
    tagline_ar: "شقق فاخرة للتمليك في حي النزهة بجدة",
    tagline_en: "Premium apartments for sale in An Nuzhah, Jeddah",
    description_ar:
      "شقق فاخرة للتمليك في حي النزهة، بتشطيب فاخر وموقع مميز قرب شارع حراء ومول العرب والمطار.\n\n" +
      "تتكون الشقة من ٦ غرف وصالة و٤ دورات مياه وغرفة خادمة وغرفة سائق، مع موقف خاص، وخزان مستقل سفلي وعلوي، وعدادات مستقلة للماء والكهرباء. المساحة ٢٢٠ م².\n\n" +
      PHOTO_NOTE_580_AR,
    description_en:
      "Premium apartments for sale in An Nuzhah, with a luxury finish and a prime location near Hira Street, Mall of Arabia and the airport.\n\n" +
      "Each apartment has 6 rooms, a living hall, 4 bathrooms, a maid's room and a driver's room, with private parking, its own ground and roof water tanks, and separate water and electricity meters. Area 220 m².\n\n" +
      PHOTO_NOTE_580_EN,
    city: "jeddah", neighborhood: "an-nuzhah",
    address_ar: "حي النزهة، جدة — قرب شارع حراء ومول العرب والمطار",
    address_en: "An Nuzhah, Jeddah — near Hira St, Mall of Arabia and the airport",
    latitude: null, longitude: null, map_url: MAP_580,
    video_url: null, video_poster: null,
    cover_image: gallery580.exterior.url,
    gallery: [
      gallery580.exterior, gallery580.living, gallery580.hall, gallery580.vanity, gallery580.room1, gallery580.corridor,
      gallery580.bath1, gallery580.room2, gallery580.room3, gallery580.bath2, gallery580.room4, gallery580.room5,
      gallery580.bath3, gallery580.smallRoom, gallery580.kitchen,
    ],
    starting_price: 830000, status: "ready", completion_date: null, completion_percent: null,
    property_types: ["apartment"],
    features_ar: [
      "موقع مميز قرب شارع حراء ومول العرب والمطار",
      "تشطيب فاخر",
      "غرفة خادمة وغرفة سائق",
      "موقف خاص",
      "خزان مستقل سفلي وعلوي",
      "عدادات مستقلة للماء والكهرباء",
    ],
    features_en: [
      "Prime location near Hira Street, Mall of Arabia and the airport",
      "Luxury finish",
      "Maid's room and driver's room",
      "Private parking",
      "Its own ground and roof water tanks",
      "Separate water and electricity meters",
    ],
    total_units: null, is_featured: true, sort_order: 1, is_demo: false,
    documents: [],
  },
];

type CompanyProperty = Omit<SeedProperty, "images" | "latitude" | "longitude"> & {
  images: { url: string; alt_ar: string; alt_en: string }[];
  latitude: number | null; longitude: number | null; land_area_sqm?: number;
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
  {
    property_type: "villa", purpose: "residential", city: "jeddah", neighborhood: "al-ajwad", project: "project-608",
    payment_options: ["cash", "bank_financing"], availability: "available",
    latitude: null, longitude: null, map_url: MAP_608, is_demo: false,
    slug: "project-608-villa",
    title_ar: "فيلا دورين وملحق — فلل الأجواد (مشروع 608)",
    title_en: "Two-storey villa with annex — Al Ajwad Villas (Project 608)",
    description_ar:
      "فيلا فاخرة دورين وملحق بتشطيب راقٍ في حي الأجواد بجدة، بالقرب من الخدمات العامة.\n\n" +
      "الدور الأول: مجلس رجال ومقلط وصالة كبيرة ومطبخ ودورتا مياه. الدور الثاني: ٣ غرف نوم ماستر وصالة ومطبخ صغير وغرفة غسيل. الملحق: ٤ غرف نوم ودورتا مياه وسطح. ويوجد تأسيس مصعد.\n\n" +
      "مساحة الأرض ٢٠٠ م² ومساحة المباني ٣٨٥ م².\n\n" +
      "خدماتنا: بدون دفعة أولى، وحلول تمويلية، وضمانات على البناء والسباكة والكهرباء.\n\n" + PHOTO_NOTE_608_AR,
    description_en:
      "A premium villa with two floors and an annex, finished to a high standard in Al Ajwad, Jeddah, close to public services.\n\n" +
      "Ground floor: a men's majlis, a dining room, a large living hall, a kitchen and two bathrooms. First floor: 3 master bedrooms, a living hall, a small kitchen and a laundry room. Annex: 4 bedrooms, two bathrooms and a roof terrace. Provision for an elevator is in place.\n\n" +
      "Land area 200 m²; built-up area 385 m².\n\n" +
      "Our services: no down payment, financing solutions, and warranties on the structure, plumbing and electrics.\n\n" + PHOTO_NOTE_608_EN,
    price: 1550000, bedrooms: 7, bathrooms: 7, area_sqm: 385, land_area_sqm: 200,
    amenities: ["majlis", "annex", "roof"],
    images: [
      gallery608.exterior, gallery608.entrance, gallery608.majlis, gallery608.hall, gallery608.room1, gallery608.bath3,
      gallery608.room2, gallery608.bath1, gallery608.room3, gallery608.room5, gallery608.bath2, gallery608.laundry,
      gallery608.annexRoof, gallery608.roof,
    ],
    is_featured: true, days_ago: 0,
  },
  {
    property_type: "apartment", purpose: "residential", city: "jeddah", neighborhood: "an-nuzhah", project: "project-580",
    payment_options: ["cash", "bank_financing"], availability: "available",
    latitude: null, longitude: null, map_url: MAP_580, is_demo: false,
    slug: "project-580-apartment",
    title_ar: "شقة ٦ غرف ٢٢٠ م² — مشروع 580، حي النزهة",
    title_en: "Six-room apartment, 220 m² — Project 580, An Nuzhah",
    description_ar:
      "شقة فاخرة للتمليك مكونة من ٦ غرف وصالة و٤ دورات مياه وغرفة خادمة وغرفة سائق، بمساحة ٢٢٠ م².\n\n" +
      "تتميز بموقف خاص، وخزان مستقل سفلي وعلوي، وعدادات مستقلة للماء والكهرباء، وتشطيب فاخر. تقع في مشروع 580 بحي النزهة في جدة، قرب شارع حراء ومول العرب والمطار.\n\n" + PHOTO_NOTE_580_AR,
    description_en:
      "A premium apartment for sale with 6 rooms, a living hall, 4 bathrooms, a maid's room and a driver's room, 220 m².\n\n" +
      "It comes with private parking, its own ground and roof water tanks, separate water and electricity meters and a luxury finish. Part of Project 580 in An Nuzhah, Jeddah, near Hira Street, Mall of Arabia and the airport.\n\n" + PHOTO_NOTE_580_EN,
    price: 830000, bedrooms: 6, bathrooms: 4, area_sqm: 220,
    amenities: ["maid_room", "driver_room", "parking"],
    images: [
      gallery580.living, gallery580.hall, gallery580.vanity, gallery580.room1, gallery580.corridor, gallery580.bath1,
      gallery580.room2, gallery580.bath2, gallery580.room3, gallery580.bath3, gallery580.kitchen, gallery580.exterior,
    ],
    is_featured: true, days_ago: 0,
  },
];
