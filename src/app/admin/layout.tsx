import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "../globals.css";
import { fontVariables } from "@/styles/fonts";
import { AdminSkeleton } from "@/components/admin/admin-ui";

export const metadata: Metadata = {
  title: { default: "لوحة التحكم | ركائز", template: "%s | لوحة تحكم ركائز" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#12261f", width: "device-width", initialScale: 1 };

/** Separate root layout: the dashboard is Arabic-only and shares no chrome with the public site. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ar" dir="rtl" className={fontVariables} data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl p-8">
              <AdminSkeleton />
            </div>
          }
        >
          {children}
        </Suspense>
      </body>
    </html>
  );
}
