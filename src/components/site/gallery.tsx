"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { SmartImage } from "./smart-image";
import { useI18n } from "./i18n-provider";

export interface GalleryImage {
  url: string;
  alt: string;
}

/** Editorial gallery: a lead image with up to four supporting frames and a keyboard-friendly lightbox. */
export function Gallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const { locale, t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (!d.open) return;
      const forward = locale === "ar" ? "ArrowLeft" : "ArrowRight";
      const back = locale === "ar" ? "ArrowRight" : "ArrowLeft";
      if (e.key === forward) go(1);
      if (e.key === back) go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, locale]);

  if (count === 0) {
    return (
      <div className="relative aspect-[16/9] bg-paper-2 ring-1 ring-line">
        <SmartImage src="" alt={title} fill />
      </div>
    );
  }

  const thumbs = images.slice(1, 5);
  const Prev = locale === "ar" ? ChevronRight : ChevronLeft;
  const Next = locale === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div>
      <div className={cn("grid gap-2", thumbs.length > 0 && "md:grid-cols-[1.6fr_1fr]")}>
        <button type="button" onClick={() => open(0)} className="group relative aspect-[4/3] overflow-hidden bg-paper-2 md:aspect-auto md:min-h-[30rem]">
          <SmartImage src={images[0].url} alt={images[0].alt || title} fill preload sizes="(min-width: 768px) 62vw, 100vw" className="img-zoom object-cover" />
        </button>
        {thumbs.length > 0 ? (
          <div className="hidden grid-cols-2 gap-2 md:grid">
            {thumbs.map((img, i) => (
              <button
                key={img.url + i}
                type="button"
                onClick={() => open(i + 1)}
                className={cn("group relative overflow-hidden bg-paper-2", thumbs.length <= 2 ? "col-span-2" : "", "min-h-[9rem]")}
              >
                <SmartImage src={img.url} alt={img.alt || title} fill sizes="20vw" className="img-zoom object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {count > 1 ? (
        <button type="button" onClick={() => open(0)} className="mt-3 inline-flex items-center gap-2 text-sm text-burgundy hover:underline">
          <Images className="h-4 w-4" aria-hidden />
          <span>
            {t.common.openGallery} <span className="num">({formatNumber(count, locale)})</span>
          </span>
        </button>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-label={t.common.gallery}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/96 p-0 text-cream backdrop:bg-ink/80"
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-4 py-3 md:px-8">
            <p className="num text-sm text-cream/70">
              {formatNumber(index + 1, locale)} / {formatNumber(count, locale)}
            </p>
            <button type="button" onClick={() => dialogRef.current?.close()} className="inline-flex h-11 w-11 items-center justify-center hover:bg-cream/10" aria-label={t.common.close}>
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="relative flex-1">
            <Image src={images[index].url} alt={images[index].alt || title} fill sizes="100vw" className="object-contain" />
            {count > 1 ? (
              <>
                <button type="button" onClick={() => go(-1)} aria-label={t.common.previous} className="absolute start-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-ink/50 hover:bg-ink/80 md:start-6">
                  <Prev className="h-6 w-6" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label={t.common.next} className="absolute end-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-ink/50 hover:bg-ink/80 md:end-6">
                  <Next className="h-6 w-6" />
                </button>
              </>
            ) : null}
          </div>
          {images[index].alt ? <p className="px-4 py-4 text-center text-sm text-cream/70">{images[index].alt}</p> : <div className="h-6" />}
        </div>
      </dialog>
    </div>
  );
}
