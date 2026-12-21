"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { useFieldError } from "./admin-form";

interface Common {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
}

function describedBy(id: string, error?: string, hint?: ReactNode) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function TextField({ name, label, hint, optional, className, ...input }: Common & Omit<ComponentProps<"input">, "name">) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} optional={optional ? "اختياري" : undefined} className={className}>
      <Input id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} {...input} />
    </Field>
  );
}

export function NumberField(props: Common & Omit<ComponentProps<"input">, "name" | "type">) {
  return <TextField inputMode="decimal" dir="ltr" autoComplete="off" {...props} className={props.className} />;
}

export function TextAreaField({ name, label, hint, optional, className, ...rest }: Common & Omit<ComponentProps<"textarea">, "name">) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} optional={optional ? "اختياري" : undefined} className={className}>
      <Textarea id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} {...rest} />
    </Field>
  );
}

export function SelectField({
  name, label, hint, optional, className, options, placeholder, ...rest
}: Common & Omit<ComponentProps<"select">, "name"> & { options: { value: string; label: string }[]; placeholder?: string }) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} optional={optional ? "اختياري" : undefined} className={className}>
      <Select id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} {...rest}>
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function CheckboxField({ name, label, hint, defaultChecked, className }: Common & { defaultChecked?: boolean }) {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <input id={id} type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 size-4 accent-burgundy" aria-describedby={hint ? `${id}-hint` : undefined} />
      <label htmlFor={id} className="text-sm">
        <span className="font-medium text-ink">{label}</span>
        {hint ? (
          <span id={`${id}-hint`} className="mt-0.5 block text-xs leading-relaxed text-muted">
            {hint}
          </span>
        ) : null}
      </label>
    </div>
  );
}

export function CheckboxGroup({
  name, label, options, defaultValues = [], className, columns = 3,
}: { name: string; label: ReactNode; options: { value: string; label: string }[]; defaultValues?: readonly string[]; className?: string; columns?: 2 | 3 | 4 }) {
  const error = useFieldError(name);
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-3 lg:grid-cols-4" }[columns];
  return (
    <fieldset className={className}>
      <legend className="mb-2 text-sm font-medium text-ink-2">{label}</legend>
      <div className={cn("grid gap-x-6 gap-y-2.5", cols)}>
        {options.map((o) => (
          <label key={o.value} className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" name={name} value={o.value} defaultChecked={defaultValues.includes(o.value)} className="size-4 accent-burgundy" />
            {o.label}
          </label>
        ))}
      </div>
      {error ? <p className="mt-1.5 text-sm text-danger" role="alert">{error}</p> : null}
    </fieldset>
  );
}

/** Single-file picker with an optional preview of the current file and a "remove" checkbox. */
export function FileField({
  name, label, hint, accept, current, removeName, preview = "image", className,
}: {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  accept: string;
  current?: string | null;
  removeName?: string;
  preview?: "image" | "video" | "link";
  className?: string;
}) {
  const id = useId();
  const error = useFieldError(name);
  const [picked, setPicked] = useState<string | null>(null);
  const shown = picked ?? current ?? null;
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} className={className}>
      <div className="flex flex-wrap items-start gap-4">
        {shown && preview === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="h-20 w-28 border border-line bg-paper-2 object-contain" />
        ) : null}
        {shown && preview === "video" ? (
          <video src={shown} className="h-20 w-32 border border-line bg-ink object-cover" muted preload="metadata" />
        ) : null}
        <div className="min-w-0 flex-1 space-y-2">
          <input
            id={id}
            type="file"
            name={name}
            accept={accept}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, error, hint)}
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              setPicked(f && preview !== "link" ? URL.createObjectURL(f) : null);
            }}
            className="block w-full text-sm file:me-3 file:rounded-[2px] file:border file:border-line-strong file:bg-ivory file:px-3 file:py-1.5 file:text-sm file:text-ink hover:file:bg-paper-2"
          />
          {current && removeName ? (
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" name={removeName} className="size-4 accent-danger" />
              إزالة الملف الحالي
            </label>
          ) : null}
          {current && preview === "link" ? (
            <a href={current} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-gold-deep underline" dir="ltr">
              {current}
            </a>
          ) : null}
        </div>
      </div>
    </Field>
  );
}

/** Groups fields under a heading inside long editors. */
export function FormSection({ title, description, children, className }: { title: string; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("grid gap-6 border-t border-line pt-8 lg:grid-cols-[15rem_1fr] first:border-t-0 first:pt-0", className)}>
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {description ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

export function Row({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[cols];
  return <div className={cn("grid gap-5", c)}>{children}</div>;
}
