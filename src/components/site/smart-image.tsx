"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo";

/**
 * Resized copies are cached by address, so a retouched file under the same name would keep
 * showing its old version. Raise this number whenever files in public/images/projects change.
 */
const PROJECT_PHOTOS_VERSION = 2;

export function photoSrc<T>(src: T): T | string {
  return typeof src === "string" && src.startsWith("/images/projects/") ? `${src}?v=${PROJECT_PHOTOS_VERSION}` : src;
}

/**
 * next/image with a branded fallback when a source is missing or fails to load,
 * so a broken upload never leaves an empty frame.
 */
export function SmartImage({
  src,
  alt,
  className,
  fallbackClassName,
  fallbackTone = "light",
  ...props
}: ImageProps & { fallbackClassName?: string; fallbackTone?: "light" | "dark" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          fallbackTone === "dark" ? "bg-burgundy" : "bg-[linear-gradient(135deg,var(--color-paper-2),var(--color-paper-3))]",
          fallbackClassName,
        )}
      >
        <div
          className={cn(
            "absolute inset-0 opacity-40",
            fallbackTone === "dark"
              ? "[background-image:repeating-linear-gradient(90deg,transparent_0,transparent_22px,rgb(251_249_245/0.06)_22px,rgb(251_249_245/0.06)_23px)]"
              : "[background-image:repeating-linear-gradient(90deg,transparent_0,transparent_22px,rgb(88_17_26/0.05)_22px,rgb(88_17_26/0.05)_23px)]",
          )}
        />
        <LogoMark
          variant="mono"
          className={cn("relative h-12", fallbackTone === "dark" ? "text-gold/45" : "text-burgundy/20")}
        />
      </div>
    );
  }
  return <Image src={photoSrc(src)} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
