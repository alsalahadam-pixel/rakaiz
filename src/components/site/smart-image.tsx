"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo";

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
          fallbackTone === "dark" ? "bg-forest" : "bg-[linear-gradient(135deg,var(--color-paper-2),var(--color-paper-3))]",
          fallbackClassName,
        )}
      >
        <div className="absolute inset-0 opacity-[0.35] [background-image:repeating-linear-gradient(90deg,transparent_0,transparent_22px,rgb(23_32_28/0.06)_22px,rgb(23_32_28/0.06)_23px)]" />
        <LogoMark className="relative h-10 opacity-30" tone={fallbackTone === "dark" ? "light" : "dark"} />
      </div>
    );
  }
  return <Image src={src} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
