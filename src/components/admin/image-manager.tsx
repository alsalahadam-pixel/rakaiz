"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2, X } from "lucide-react";
import { useFieldError } from "./admin-form";
import { cn } from "@/lib/cn";

export interface ManagedImage {
  url: string;
  alt_ar: string;
  alt_en: string;
}

const MAX_BYTES = 12 * 1024 * 1024;

/**
 * Gallery editor. Existing images are serialised (in order, with alt text) into a
 * hidden JSON field; new files stay in a real file input so they upload with the form.
 * The first image becomes the cover.
 */
export function ImageManager({
  initial,
  jsonName = "images_json",
  fileName = "new_images",
  label = "الصور",
}: {
  initial: ManagedImage[];
  jsonName?: string;
  fileName?: string;
  label?: string;
}) {
  const [images, setImages] = useState<ManagedImage[]>(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [tooBig, setTooBig] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const error = useFieldError(fileName);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p)), [previews]);

  // Keep the real <input type=file> in sync with the selected list.
  useEffect(() => {
    if (!inputRef.current) return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    inputRef.current.files = dt.files;
  }, [files]);

  function move(index: number, delta: number) {
    setImages((list) => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function update(index: number, patch: Partial<ManagedImage>) {
    setImages((list) => list.map((img, i) => (i === index ? { ...img, ...patch } : img)));
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const picked = Array.from(list).filter((f) => f.type.startsWith("image/"));
    setTooBig(picked.filter((f) => f.size > MAX_BYTES).map((f) => f.name));
    setFiles((prev) => [...prev, ...picked.filter((f) => f.size <= MAX_BYTES)].slice(0, 30));
  }

  const total = images.length + files.length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-ink-2">
          {label} <span className="num text-muted">({total})</span>
        </p>
        <p className="text-xs text-muted">الصورة الأولى هي صورة الغلاف. JPG أو PNG أو WebP حتى ١٢ ميجابايت للصورة.</p>
      </div>
      <input type="hidden" name={jsonName} value={JSON.stringify(images)} />

      {images.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.url} className={cn("border bg-ivory", i === 0 ? "border-gold" : "border-line")}>
              <div className="relative aspect-[4/3] bg-paper-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt_ar} className="size-full object-cover" loading="lazy" />
                {i === 0 ? (
                  <span className="absolute start-2 top-2 inline-flex items-center gap-1 bg-gold px-2 py-0.5 text-xs text-cream">
                    <Star className="size-3" aria-hidden /> الغلاف
                  </span>
                ) : null}
              </div>
              <div className="space-y-2 p-3">
                <input
                  aria-label={`وصف الصورة ${i + 1} بالعربية`}
                  placeholder="وصف الصورة (عربي)"
                  value={img.alt_ar}
                  onChange={(e) => update(i, { alt_ar: e.target.value })}
                  className="field-input !min-h-9 !py-1.5 text-sm"
                />
                <input
                  aria-label={`Image ${i + 1} description (English)`}
                  placeholder="Alt text (English)"
                  dir="ltr"
                  value={img.alt_en}
                  onChange={(e) => update(i, { alt_en: e.target.value })}
                  className="field-input !min-h-9 !py-1.5 text-sm"
                />
                <div className="flex items-center gap-1">
                  <IconButton label="تقديم" onClick={() => move(i, -1)} disabled={i === 0}>
                    <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
                  </IconButton>
                  <IconButton label="تأخير" onClick={() => move(i, 1)} disabled={i === images.length - 1}>
                    <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
                  </IconButton>
                  {i !== 0 ? (
                    <button type="button" onClick={() => move(i, -i)} className="ms-1 text-xs text-gold-deep hover:underline">
                      اجعلها الغلاف
                    </button>
                  ) : null}
                  <IconButton label="حذف الصورة" onClick={() => setImages((l) => l.filter((_, k) => k !== i))} className="ms-auto text-danger">
                    <Trash2 className="size-4" aria-hidden />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {files.length > 0 ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-muted">صور جديدة ستُرفع عند الحفظ (تُضاف بعد الصور الحالية):</p>
          <ul className="flex flex-wrap gap-3">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="relative size-24 border border-dashed border-line-strong bg-paper-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previews[i]} alt={f.name} className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFiles((l) => l.filter((_, k) => k !== i))}
                  className="absolute end-1 top-1 grid size-6 place-items-center bg-ink/80 text-cream hover:bg-ink"
                  aria-label={`إلغاء ${f.name}`}
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-line-strong bg-ivory px-4 py-6 text-center text-sm text-muted transition-colors hover:border-burgundy hover:text-burgundy has-[:focus-visible]:border-burgundy"
      >
        <ImagePlus className="size-6" strokeWidth={1.4} aria-hidden />
        <span>
          <span className="font-medium text-ink">اختر صوراً</span> أو اسحبها إلى هنا
        </span>
        <input
          ref={inputRef}
          type="file"
          name={fileName}
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="sr-only"
          onChange={(e) => {
            // Read the new selection, then let the effect write back the merged list.
            const picked = e.currentTarget.files;
            addFiles(picked);
          }}
        />
      </label>
      {tooBig.length ? (
        <p className="mt-2 text-sm text-danger" role="alert">
          تجاوزت هذه الصور ١٢ ميجابايت ولم تُضف: {tooBig.join("، ")}
        </p>
      ) : null}
      {error ? (
        <p className="mt-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function IconButton({ label, children, onClick, disabled, className }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn("grid size-8 place-items-center rounded-[2px] text-ink-2 hover:bg-paper-2 disabled:opacity-30", className)}
    >
      {children}
    </button>
  );
}
