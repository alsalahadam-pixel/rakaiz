import { Download } from "lucide-react";

/**
 * Walkthrough video. Portrait phone footage is common, so the frame keeps the clip's own
 * aspect ratio inside a dark stage instead of cropping it.
 */
export function VideoTour({
  src,
  poster,
  title,
  unsupportedLabel,
  downloadLabel,
}: {
  src: string;
  poster?: string | null;
  title: string;
  unsupportedLabel: string;
  downloadLabel: string;
}) {
  return (
    <figure>
      <div className="flex justify-center bg-burgundy-3 py-6 md:py-8">
        <video
          className="max-h-[78vh] w-auto max-w-full bg-black"
          controls
          playsInline
          preload="metadata"
          poster={poster ?? undefined}
          aria-label={title}
        >
          <source src={src} type="video/mp4" />
          {unsupportedLabel}
        </video>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-muted">
        <span>{title}</span>
        <a href={src} download className="inline-flex items-center gap-1.5 text-burgundy hover:underline">
          <Download className="h-4 w-4" aria-hidden />
          {downloadLabel}
        </a>
      </figcaption>
    </figure>
  );
}
