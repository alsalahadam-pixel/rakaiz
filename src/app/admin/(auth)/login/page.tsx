import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { LogoMark } from "@/components/site/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "تسجيل الدخول" };

async function LoginContent({ searchParams }: PageProps<"/admin/login">) {
  if (await getCurrentAdmin()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest-3 lg:block">
        <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(90deg,#d8c39b_0_1px,transparent_1px_72px)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-ivory">
          <div className="flex items-center gap-3">
            <LogoMark tone="light" className="h-10" />
            <span className="font-display text-2xl">ركائز</span>
          </div>
          <div>
            <p className="font-display text-4xl leading-snug">إدارة العقارات والمشاريع والطلبات من مكان واحد.</p>
            <p className="mt-4 max-w-md text-ivory/65">لوحة التحكم مخصصة لفريق ركائز. الوصول مسجّل ومحمي.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <LogoMark className="h-9" />
            <span className="font-display text-2xl">ركائز</span>
          </div>
          <h1 className="font-display text-3xl">تسجيل الدخول</h1>
          <p className="mt-2 text-sm text-muted">أدخل بيانات حسابك للوصول إلى لوحة التحكم.</p>
          <LoginForm next={typeof next === "string" ? next : ""} />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage(props: PageProps<"/admin/login">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <LoginContent {...props} />
    </Suspense>
  );
}
