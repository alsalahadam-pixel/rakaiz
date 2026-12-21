"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitLead, type LeadFormState } from "@/lib/actions/leads";
import type { LeadType } from "@/lib/catalog";
import { localePath } from "@/lib/i18n/config";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { LEAD_MIN_FILL_MS } from "@/lib/spam";
import { useI18n } from "./i18n-provider";

const subscribeNothing = () => () => {};

export interface LeadFormProps {
  type: LeadType;
  source: string;
  title?: string;
  description?: string;
  /** Lets the visitor pick the inquiry type (general contact form). */
  typeChoices?: LeadType[];
  variant?: "basic" | "financing";
  banks?: { id: string; name: string }[];
  hidden?: {
    property_id?: string;
    project_id?: string;
    service_id?: string;
    bank_id?: string;
    property_value?: number;
    financing_amount?: number;
    details?: Record<string, unknown>;
  };
  defaults?: { message?: string; nationality?: "saudi" | "non_saudi"; monthly_salary?: number };
  showMessage?: boolean;
  submitLabel?: string;
  className?: string;
  tone?: "default" | "plain";
}

const initial: LeadFormState = { status: "idle" };

export function LeadForm(props: LeadFormProps) {
  const [instance, setInstance] = useState(0);
  return <LeadFormInner key={instance} {...props} onReset={() => setInstance((i) => i + 1)} />;
}

function LeadFormInner({
  type,
  source,
  title,
  description,
  typeChoices,
  variant = "basic",
  banks = [],
  hidden = {},
  defaults = {},
  showMessage = true,
  submitLabel,
  className,
  tone = "default",
  onReset,
}: LeadFormProps & { onReset: () => void }) {
  const { locale, t } = useI18n();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [state, formAction, pending] = useActionState(submitLead, initial);
  // When the form became usable in the browser; the server drops submissions sent too soon after it.
  const startedAt = useRef(0);
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const [waiting, setWaiting] = useState(false);
  const [contactMethod, setContactMethod] = useState("phone");
  const showsBankSelect = variant === "financing" && banks.length > 0;

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const fieldError = (name: string): string | undefined => {
    if (state.status !== "error" || !state.fields?.[name]) return undefined;
    const code = state.fields[name] as keyof typeof t.forms.errors;
    return t.forms.errors[code] ?? t.forms.errorFields;
  };
  const describedBy = (name: string, hasHint = false) => (fieldError(name) ? `${id(name)}-error` : hasHint ? `${id(name)}-hint` : undefined);

  if (state.status === "success") {
    return (
      <div className={cn(tone === "default" && "bg-ivory p-6 ring-1 ring-line md:p-8", className)} role="status" aria-live="polite">
        <CheckCircle2 className="h-10 w-10 text-success" strokeWidth={1.5} aria-hidden />
        <h3 className="mt-4 text-2xl">{t.forms.successTitle}</h3>
        <p className="mt-2 leading-relaxed text-muted">{t.forms.successBody}</p>
        {state.ref !== "—" ? (
          <p className="mt-4 text-sm text-ink-2">
            {t.forms.successRef}: <span className="num font-medium tracking-wide" dir="ltr">{state.ref}</span>
          </p>
        ) : null}
        <Button variant="outline" className="mt-6" onClick={onReset}>
          {t.forms.another}
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      className={cn(tone === "default" && "bg-ivory p-6 ring-1 ring-line md:p-8", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (waiting) return;
        const data = new FormData(e.currentTarget);
        data.set("started_at", String(startedAt.current));
        const send = () => startTransition(() => formAction(data));
        // Never send before the server's minimum fill time, or the lead would be dropped as spam.
        const remaining = startedAt.current + LEAD_MIN_FILL_MS + 200 - Date.now();
        if (remaining <= 0) return send();
        setWaiting(true);
        window.setTimeout(() => {
          setWaiting(false);
          send();
        }, remaining);
      }}
    >
      {title ? <h3 className="text-2xl leading-snug">{title}</h3> : null}
      {description ? <p className="mt-2 leading-relaxed text-muted">{description}</p> : null}

      {state.status === "error" ? (
        <p role="alert" className="mt-5 border-s-2 border-danger bg-[#f5e1de]/60 px-4 py-3 text-sm text-danger">
          {state.reason === "rate" ? t.forms.errorRate : state.reason === "fields" ? t.forms.errorFields : t.forms.errorGeneric}
        </p>
      ) : null}

      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="locale" value={locale} />
      {!typeChoices ? <input type="hidden" name="type" value={type} /> : null}
      {Object.entries(hidden).map(([k, v]) =>
        v == null || k === "details" || (k === "bank_id" && showsBankSelect) ? null : (
          <input key={k} type="hidden" name={k} value={String(v)} />
        ),
      )}
      {hidden.details ? <input type="hidden" name="details" value={JSON.stringify(hidden.details)} /> : null}
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("company_website")}>Company website</label>
        <input id={id("company_website")} name="company_website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className={cn("grid gap-5 sm:grid-cols-2", (title || description || state.status === "error") && "mt-6")}>
        {typeChoices ? (
          <Field label={t.forms.inquiryType} htmlFor={id("type")} className="sm:col-span-2">
            <Select id={id("type")} name="type" defaultValue={type}>
              {typeChoices.map((k) => (
                <option key={k} value={k}>
                  {t.leadTypes[k]}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}

        <Field label={t.forms.fullName} htmlFor={id("full_name")} error={fieldError("full_name")}>
          <Input id={id("full_name")} name="full_name" autoComplete="name" required aria-invalid={!!fieldError("full_name")} aria-describedby={describedBy("full_name")} />
        </Field>
        <Field label={t.forms.phone} htmlFor={id("phone")} error={fieldError("phone")} hint={t.forms.phoneHint}>
          <Input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            autoComplete="tel"
            required
            placeholder="05xxxxxxxx"
            className="text-start rtl:text-right"
            aria-invalid={!!fieldError("phone")}
            aria-describedby={describedBy("phone", true)}
          />
        </Field>
        <Field
          label={t.forms.email}
          htmlFor={id("email")}
          optional={contactMethod === "email" ? undefined : t.common.optional}
          error={fieldError("email")}
        >
          <Input id={id("email")} name="email" type="email" dir="ltr" autoComplete="email" className="rtl:text-right" aria-invalid={!!fieldError("email")} aria-describedby={describedBy("email")} />
        </Field>
        <Field label={t.forms.contactMethod} htmlFor={id("preferred_contact")}>
          <Select id={id("preferred_contact")} name="preferred_contact" value={contactMethod} onChange={(e) => setContactMethod(e.target.value)}>
            {(["phone", "whatsapp", "email"] as const).map((k) => (
              <option key={k} value={k}>
                {t.forms.contactMethods[k]}
              </option>
            ))}
          </Select>
        </Field>

        {variant === "financing" ? (
          <>
            <Field label={t.forms.nationality} htmlFor={id("nationality")} error={fieldError("nationality")}>
              <Select id={id("nationality")} name="nationality" defaultValue={defaults.nationality ?? ""} aria-invalid={!!fieldError("nationality")}>
                <option value="">—</option>
                <option value="saudi">{t.mortgage.saudi}</option>
                <option value="non_saudi">{t.mortgage.nonSaudi}</option>
              </Select>
            </Field>
            <Field label={t.forms.salary} htmlFor={id("monthly_salary")} error={fieldError("monthly_salary")}>
              <Input
                id={id("monthly_salary")}
                name="monthly_salary"
                inputMode="numeric"
                dir="ltr"
                className="rtl:text-right"
                defaultValue={defaults.monthly_salary ? String(Math.round(defaults.monthly_salary)) : ""}
                aria-invalid={!!fieldError("monthly_salary")}
              />
            </Field>
            {showsBankSelect ? (
              <Field label={t.forms.preferredBank} htmlFor={id("bank_id")} className="sm:col-span-2">
                <Select id={id("bank_id")} name="bank_id" defaultValue={hidden.bank_id ?? ""}>
                  <option value="">{t.mortgage.noPreference}</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
          </>
        ) : (
          <Field label={t.forms.preferredTime} htmlFor={id("preferred_time")} className="sm:col-span-2">
            <Select id={id("preferred_time")} name="preferred_time" defaultValue="any">
              {(["any", "morning", "afternoon", "evening"] as const).map((k) => (
                <option key={k} value={k}>
                  {t.forms.times[k]}
                </option>
              ))}
            </Select>
          </Field>
        )}

        {showMessage ? (
          <Field label={t.forms.message} htmlFor={id("message")} optional={t.common.optional} error={fieldError("message")} className="sm:col-span-2">
            <Textarea id={id("message")} name="message" rows={4} maxLength={2000} placeholder={t.forms.messagePlaceholder} defaultValue={defaults.message} />
          </Field>
        ) : null}

        <div className="sm:col-span-2">
          <label className="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
            <input
              type="checkbox"
              name="consent"
              value="on"
              required
              className="mt-1 h-4 w-4 shrink-0 accent-burgundy"
              aria-invalid={!!fieldError("consent")}
              aria-describedby={fieldError("consent") ? `${id("consent")}-error` : undefined}
            />
            <span>
              {t.forms.consent}{" "}
              <Link href={localePath(locale, "/privacy")} className="text-burgundy underline underline-offset-4" target="_blank">
                {t.forms.privacyLink}
              </Link>
            </span>
          </label>
          {fieldError("consent") ? (
            <p id={`${id("consent")}-error`} className="mt-1.5 text-sm text-danger" role="alert">
              {fieldError("consent")}
            </p>
          ) : null}
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-7 w-full sm:w-auto" disabled={pending || waiting || !hydrated}>
        {pending || waiting ? t.forms.sending : submitLabel ?? t.forms.submit}
      </Button>
    </form>
  );
}
