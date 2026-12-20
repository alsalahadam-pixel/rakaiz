"use client";

import { useEffect } from "react";
import { useI18n } from "@/components/site/i18n-provider";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="container-site flex min-h-[55vh] flex-col items-center justify-center py-24 text-center">
      <h1 className="text-3xl md:text-4xl">{t.error.title}</h1>
      <p className="mt-4 max-w-md text-muted">{t.error.body}</p>
      <Button className="mt-8" size="lg" onClick={() => retry()}>
        {t.error.retry}
      </Button>
    </section>
  );
}
