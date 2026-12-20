import type {
  Availability, ContactMethod, LeadStatus, LeadType, ProjectStatus, PropertyType, Purpose, RateKind, RateStructure,
} from "./catalog";

export interface City {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  sort_order: number;
  neighborhoods: Neighborhood[];
}

export interface Neighborhood {
  id: string;
  city_id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  sort_order: number;
}

export interface LocationNames {
  city_slug: string | null;
  city_name_ar: string | null;
  city_name_en: string | null;
  neighborhood_slug: string | null;
  neighborhood_name_ar: string | null;
  neighborhood_name_en: string | null;
}

export interface PropertyCard extends LocationNames {
  id: string;
  slug: string;
  reference_code: string;
  title_ar: string;
  title_en: string;
  property_type: PropertyType;
  purpose: Purpose;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area_sqm: number;
  availability: Availability;
  payment_options: string[];
  cover_image: string | null;
  is_featured: boolean;
  is_demo: boolean;
  project_slug: string | null;
  project_name_ar: string | null;
  project_name_en: string | null;
  created_at: Date;
}

export interface ImageRow {
  id: string;
  url: string;
  alt_ar: string;
  alt_en: string;
  sort_order: number;
}

export interface PropertyDetail extends PropertyCard {
  description_ar: string;
  description_en: string;
  city_id: string | null;
  neighborhood_id: string | null;
  project_id: string | null;
  address_ar: string;
  address_en: string;
  latitude: number | null;
  longitude: number | null;
  land_area_sqm: number | null;
  floor_number: number | null;
  year_built: number | null;
  parking_spaces: number | null;
  street_width_m: number | null;
  facing: string | null;
  amenities: string[];
  expected_annual_rent: number | null;
  video_url: string | null;
  video_poster: string | null;
  map_url: string | null;
  is_published: boolean;
  updated_at: Date;
  images: ImageRow[];
}

export interface ProjectCard extends LocationNames {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  tagline_ar: string;
  tagline_en: string;
  cover_image: string | null;
  starting_price: number | null;
  status: ProjectStatus;
  completion_percent: number | null;
  completion_date: string | null;
  property_types: PropertyType[];
  total_units: number | null;
  available_units: number;
  is_featured: boolean;
  is_demo: boolean;
}

export interface ProjectDocument {
  id: string;
  title_ar: string;
  title_en: string;
  url: string;
  mime_type: string;
  size_bytes: number | null;
  sort_order: number;
}

export interface ProjectDetail extends ProjectCard {
  description_ar: string;
  description_en: string;
  city_id: string | null;
  neighborhood_id: string | null;
  address_ar: string;
  address_en: string;
  latitude: number | null;
  longitude: number | null;
  features_ar: string[];
  features_en: string[];
  video_url: string | null;
  video_poster: string | null;
  map_url: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at: Date;
  images: ImageRow[];
  documents: ProjectDocument[];
}

export interface Service {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  body_ar: string;
  body_en: string;
  highlights_ar: string[];
  highlights_en: string[];
  icon: string;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at: Date;
}

export interface Bank {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  logo_url: string | null;
  annual_rate: number | null;
  rate_kind: RateKind;
  rate_structure: RateStructure;
  max_term_years: number | null;
  notes_ar: string;
  notes_en: string;
  source_url: string | null;
  last_verified_at: string | null;
  rate_status: "demo" | "indicative";
  is_active: boolean;
  sort_order: number;
  updated_at: Date;
}

export interface CompanySettings {
  name_ar: string;
  name_en: string;
  legal_name_ar: string;
  legal_name_en: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_ar: string;
  address_en: string;
  hours_ar: string;
  hours_en: string;
  cr_number: string;
  fal_license: string;
  latitude: number | null;
  longitude: number | null;
  is_demo?: boolean;
}

export interface SocialSettings {
  x: string;
  instagram: string;
  linkedin: string;
  snapchat: string;
  tiktok: string;
  youtube: string;
}

export interface HomeStat {
  value: string;
  label_ar: string;
  label_en: string;
}

export interface HomeValue {
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
}

export interface HomeSettings {
  hero_title_ar: string;
  hero_title_en: string;
  hero_subtitle_ar: string;
  hero_subtitle_en: string;
  hero_image: string;
  about_title_ar: string;
  about_title_en: string;
  about_body_ar: string;
  about_body_en: string;
  about_image: string;
  stats: HomeStat[];
  values: HomeValue[];
  is_demo?: boolean;
}

export interface CalculatorSettings {
  rett_percent: number;
  brokerage_percent: number;
  vat_on_brokerage_percent: number;
  max_dbr_percent: number;
  min_down_payment_first_home: number;
  min_down_payment_additional: number;
  min_down_payment_non_saudi: number;
  max_age_at_maturity: number;
  default_term_years: number;
  max_term_years: number;
}

export interface SiteSettings {
  company: CompanySettings;
  social: SocialSettings;
  home: HomeSettings;
  calculator: CalculatorSettings;
}

export interface Lead {
  id: string;
  type: LeadType;
  status: LeadStatus;
  full_name: string;
  phone: string;
  email: string | null;
  nationality: "saudi" | "non_saudi" | null;
  monthly_salary: number | null;
  preferred_contact: ContactMethod;
  preferred_time: string | null;
  message: string | null;
  property_id: string | null;
  project_id: string | null;
  service_id: string | null;
  bank_id: string | null;
  property_value: number | null;
  financing_amount: number | null;
  source: string;
  details: Record<string, unknown>;
  consent: boolean;
  locale: string;
  assigned_to: string | null;
  contacted_at: Date | null;
  completed_at: Date | null;
  next_follow_up_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  author_id: string | null;
  author_name: string | null;
  kind: "note" | "follow_up" | "status_change" | "call";
  body: string;
  follow_up_at: Date | null;
  created_at: Date;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor";
  is_active: boolean;
  last_login_at: Date | null;
  created_at: Date;
}
