/**
 * Fixed vocabularies shared by the database, the public site and the admin.
 * Labels live in the i18n dictionaries under the same keys.
 */
export const PROPERTY_TYPES = [
  "apartment",
  "villa",
  "townhouse",
  "duplex",
  "penthouse",
  "floor",
  "land",
  "building",
  "office",
  "retail",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PURPOSES = ["residential", "investment", "both"] as const;
export type Purpose = (typeof PURPOSES)[number];

export const AVAILABILITY = ["available", "reserved", "sold", "coming_soon"] as const;
export type Availability = (typeof AVAILABILITY)[number];

export const PAYMENT_OPTIONS = ["cash", "bank_financing", "installments", "off_plan"] as const;
export type PaymentOption = (typeof PAYMENT_OPTIONS)[number];

export const AMENITIES = [
  "pool",
  "garden",
  "elevator",
  "maid_room",
  "driver_room",
  "majlis",
  "annex",
  "roof",
  "basement",
  "private_entrance",
  "smart_home",
  "central_ac",
  "kitchen_installed",
  "balcony",
  "parking",
  "security",
  "gym",
  "storage",
  "playground",
  "sea_view",
] as const;
export type Amenity = (typeof AMENITIES)[number];

export const FACING = [
  "north",
  "south",
  "east",
  "west",
  "north_east",
  "north_west",
  "south_east",
  "south_west",
] as const;

export const PROJECT_STATUSES = ["planning", "under_construction", "ready", "sold_out"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const LEAD_TYPES = ["general", "property", "project", "financing", "investment", "service"] as const;
export type LeadType = (typeof LEAD_TYPES)[number];

export const LEAD_STATUSES = ["new", "contacted", "in_progress", "completed", "closed"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const CONTACT_METHODS = ["phone", "whatsapp", "email"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const RATE_KINDS = ["apr", "reducing", "flat"] as const;
export type RateKind = (typeof RATE_KINDS)[number];

export const RATE_STRUCTURES = ["fixed", "variable", "hybrid"] as const;
export type RateStructure = (typeof RATE_STRUCTURES)[number];

export const SERVICE_ICONS = [
  "handshake",
  "trending-up",
  "building",
  "key",
  "landmark",
  "arrow-left-right",
  "gem",
  "home",
  "file-check",
  "compass",
] as const;

/** Budget ranges offered by the hero search (SAR). */
export const BUDGET_RANGES = [
  { key: "lt1", min: undefined, max: 1_000_000 },
  { key: "1to2", min: 1_000_000, max: 2_000_000 },
  { key: "2to3_5", min: 2_000_000, max: 3_500_000 },
  { key: "3_5to5", min: 3_500_000, max: 5_000_000 },
  { key: "gt5", min: 5_000_000, max: undefined },
] as const;
