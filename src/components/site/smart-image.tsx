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
  return <Image src={src} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
