import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "@/styles/fonts";
import { LogoMark } from "@/components/site/logo";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة | ركائز",
  description: "The page you are looking for does not exist.",
};

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        <main className="container-site flex min-h-dvh flex-col items-center justify-center py-24 text-center">
          <LogoMark className="h-14 opacity-80" />
          <p className="mt-8 font-display text-6xl text-bronze">٤٠٤</p>
          <h1 className="mt-4 text-3xl">الصفحة غير موجودة</h1>
          <p className="mt-2 text-muted" lang="en" dir="ltr">
            Page not found
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {/* Plain anchors: this page renders outside the app layouts. */}
            <a href="/" className="inline-flex h-12 items-center bg-forest px-6 text-paper">
              العودة إلى الرئيسية
            </a>
            <a href="/en" lang="en" className="inline-flex h-12 items-center border border-line-strong px-6">
              English home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
