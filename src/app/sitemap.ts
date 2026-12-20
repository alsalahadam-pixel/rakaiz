import type { MetadataRoute } from "next";
import { getPublishedProjectSlugs, getPublishedPropertySlugs, getPublishedServiceSlugs } from "@/lib/data/public";
import { siteUrl } from "@/lib/site";

const STATIC = ["/", "/properties", "/projects", "/services", "/roi-calculator", "/mortgage-calculator", "/about", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [properties, projects, services] = await Promise.all([
    getPublishedPropertySlugs(),
    getPublishedProjectSlugs(),
    getPublishedServiceSlugs(),
  ]);
  const entry = (path: string, lastModified?: Date): MetadataRoute.Sitemap[number] => ({
    url: `${base}${path}`,
    lastModified,
    alternates: { languages: { ar: `${base}${path}`, en: `${base}/en${path === "/" ? "" : path}` } },
  });
  return [
    ...STATIC.map((p) => entry(p)),
    ...properties.map((p) => entry(`/properties/${p.slug}`, new Date(p.updated_at))),
    ...projects.map((p) => entry(`/projects/${p.slug}`, new Date(p.updated_at))),
    ...services.map((s) => entry(`/services/${s.slug}`, new Date(s.updated_at))),
  ];
}
