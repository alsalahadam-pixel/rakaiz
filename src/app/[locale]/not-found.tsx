import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n";
import { buttonClasses } from "@/components/ui/button";
import { LogoMark } from "@/components/site/logo";

export default async function NotFound() {
  const { locale, t } = await getT();
  return (
    <section className="container-site flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <LogoMark className="h-14 opacity-80" />
      <p className="num mt-8 font-display text-6xl text-gold-deep">404</p>
      <h1 className="mt-4 text-3xl md:text-4xl">{t.notFound.title}</h1>
      <p className="mt-4 max-w-md text-muted">{t.notFound.body}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href={localePath(locale, "/")} className={buttonClasses("primary", "lg")}>
          {t.notFound.home}
        </Link>
        <Link href={localePath(locale, "/properties")} className={buttonClasses("outline", "lg")}>
          {t.notFound.properties}
        </Link>
      </div>
    </section>
  );
}
