import { MapPin } from "lucide-react";

/**
 * Google Maps embed. With NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY set it uses the Maps Embed API;
 * otherwise it falls back to the public keyless embed, which needs no credentials.
 */
export function MapEmbed({
  lat,
  lng,
  title,
  openLabel,
  unavailableLabel,
  mapUrl,
  linkOnlyLabel,
}: {
  lat: number | null;
  lng: number | null;
  title: string;
  openLabel: string;
  unavailableLabel: string;
  /** Google Maps share link, used when coordinates are not entered (and as the "open" link when they are). */
  mapUrl?: string | null;
  linkOnlyLabel?: string;
}) {
  const safeMapUrl = mapUrl && /^https:\/\//.test(mapUrl) ? mapUrl : null;
  if ((lat == null || lng == null) && safeMapUrl) {
    return (
      <div className="flex flex-col items-start justify-center gap-5 bg-forest p-8 text-ivory md:p-10">
        <MapPin className="h-7 w-7 text-champagne" strokeWidth={1.5} aria-hidden />
        <p className="max-w-md leading-relaxed text-ivory/85">{linkOnlyLabel ?? title}</p>
        <a
          href={safeMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 bg-ivory px-5 text-[0.95rem] font-medium text-ink transition-colors hover:bg-paper"
        >
          <MapPin className="h-4 w-4" aria-hidden />
          {openLabel}
        </a>
      </div>
    );
  }
  if (lat == null || lng == null) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center gap-2 bg-paper-2 text-sm text-muted ring-1 ring-line">
        <MapPin className="h-4 w-4" aria-hidden />
        {unavailableLabel}
      </div>
    );
  }
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;
  const src = key
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${lat},${lng}&zoom=15`
    : `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
  return (
    <div>
      <div className="relative aspect-[16/9] overflow-hidden bg-paper-2 ring-1 ring-line">
        <iframe
          title={title}
          src={src}
          className="absolute inset-0 h-full w-full border-0 grayscale-[0.35]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <a
        href={safeMapUrl ?? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="link-underline mt-3 inline-flex items-center gap-1.5 text-sm text-forest"
      >
        <MapPin className="h-4 w-4" aria-hidden />
        {openLabel}
      </a>
    </div>
  );
}
