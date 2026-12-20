"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { AdminFormState } from "@/lib/admin/form";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

type Action = (state: AdminFormState, fd: FormData) => Promise<AdminFormState>;

const idle: AdminFormState = { status: "idle" };
const FormContext = createContext<{ state: AdminFormState; pending: boolean }>({ state: idle, pending: false });

export function useAdminForm() {
  return useContext(FormContext);
}

export function useFieldError(name: string): string | undefined {
  return useContext(FormContext).state.fields?.[name];
}

/**
 * Client wrapper for admin forms. Submits through a transition instead of the
 * form `action` prop so React does not reset the fields after a save, keeps
 * per-field errors in context and focuses the first invalid control.
 */
export function AdminForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  id,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  id?: string;
}) {
  const [state, formAction, pending] = useActionState(action, idle);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    if (state.status === "error" && state.fields) {
      const first = Object.keys(state.fields)[0];
      const el = first ? form.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`) : null;
      el?.focus({ preventScroll: false });
    }
    if (state.status === "success" && resetOnSuccess) form.reset();
  }, [state, resetOnSuccess]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => formAction(fd));
  }

  return (
    <FormContext value={{ state, pending }}>
      <form ref={ref} id={id} onSubmit={onSubmit} className={className} noValidate>
        {children}
      </form>
    </FormContext>
  );
}

export function FormMessage({ className }: { className?: string }) {
  const { state, pending } = useAdminForm();
  if (pending || state.status === "idle" || !state.message) return <div aria-live="polite" className="sr-only" />;
  const ok = state.status === "success";
  return (
    <p
      role={ok ? "status" : "alert"}
      aria-live="polite"
      className={cn(
        "flex items-start gap-2 rounded-[2px] px-3 py-2 text-sm",
        ok ? "bg-[#e3efe7] text-success" : "bg-[#f5e1de] text-danger",
        className,
      )}
    >
      {ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />}
      {state.message}
    </p>
  );
}

export function SubmitButton({ children, className, variant = "primary", size = "md", name, value }: {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "accent" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  name?: string;
  value?: string;
}) {
  const { pending } = useAdminForm();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending} name={name} value={value} aria-busy={pending}>
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </Button>
  );
}

/** Sticky save bar at the bottom of long editors. */
export function SaveBar({ label = "حفظ التغييرات", extra }: { label?: string; extra?: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-10 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton>{label}</SubmitButton>
        {extra}
        <FormMessage className="ms-auto" />
      </div>
    </div>
  );
}

/** Plain server-action form button with a confirmation prompt (deletes and other irreversible steps). */
export function ConfirmButton({
  action,
  message,
  children,
  variant = "outline",
  size = "sm",
  className,
}: {
  action: () => Promise<void>;
  message: string;
  children: ReactNode;
  variant?: "outline" | "danger" | "ghost";
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      <PendingButton variant={variant} size={size} className={className}>
        {children}
      </PendingButton>
    </form>
  );
}

/** Submit button for plain `<form action={serverAction}>` forms (toggles, quick actions). */
export function PendingButton({ children, variant = "outline", size = "sm", className, title }: {
  children: ReactNode;
  variant?: "primary" | "outline" | "danger" | "ghost" | "accent";
  size?: "sm" | "md";
  className?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending} aria-busy={pending} title={title}>
      {pending ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
      {children}
    </Button>
  );
}
