import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "accent" | "outline" | "ghost" | "light" | "outline-light" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] font-medium transition-[background-color,color,border-color,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-55 select-none";

const variants: Record<Variant, string> = {
  primary: "bg-forest text-paper hover:bg-forest-2 active:bg-forest-3",
  accent: "bg-bronze text-ivory hover:bg-[#8a693d] active:bg-[#7a5c34]",
  outline: "border border-line-strong text-ink hover:border-ink hover:bg-ivory",
  ghost: "text-ink hover:bg-paper-2",
  light: "bg-ivory text-ink hover:bg-paper",
  "outline-light": "border border-ivory/45 text-ivory hover:bg-ivory/10 hover:border-ivory",
  danger: "bg-danger text-ivory hover:bg-[#8b2c23]",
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
