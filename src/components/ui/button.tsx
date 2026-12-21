import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "accent" | "outline" | "ghost" | "light" | "outline-light" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] font-medium transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-px disabled:pointer-events-none disabled:opacity-55 select-none";

const variants: Record<Variant, string> = {
  primary: "bg-burgundy text-cream shadow-[0_1px_0_rgb(255_255_255/0.06)_inset] hover:bg-burgundy-2 active:bg-burgundy-3",
  accent: "bg-gold text-burgundy-4 hover:bg-gold-2 active:bg-[#b48f4a]",
  outline: "border border-line-strong text-ink hover:border-burgundy hover:bg-ivory hover:text-burgundy",
  ghost: "text-ink hover:bg-paper-2",
  light: "bg-cream text-burgundy hover:bg-ivory",
  "outline-light": "border border-cream/40 text-cream hover:border-cream hover:bg-cream/10",
  danger: "bg-danger text-cream hover:bg-[#9a1f18]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-13 px-7 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type LinkButtonProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
