"use client";

import { useI18n } from "./i18n-provider";

import { whatsappHrefServer as whatsappHref } from "./whatsapp-link";

export { whatsappHref };

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.22 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

export function WhatsAppButton({ number }: { number: string }) {
  const { t } = useI18n();
  if (!number) return null;
  return (
    <a
      href={whatsappHref(number, t.whatsapp.generic)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.label}
      className="whatsapp-float group fixed bottom-4 end-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1f8f5a] text-white shadow-[0_12px_30px_-12px_rgb(31_143_90/0.55)] transition-transform duration-200 hover:-translate-y-0.5 md:bottom-7 md:end-7 md:h-14 md:w-14"
    >
      <WhatsAppIcon className="h-6 w-6 md:h-7 md:w-7" />
      <span className="pointer-events-none absolute end-full me-3 hidden whitespace-nowrap bg-ink px-3 py-1.5 text-sm text-cream opacity-0 transition-opacity duration-200 group-hover:opacity-100 md:block">
        {t.whatsapp.label}
      </span>
    </a>
  );
}
