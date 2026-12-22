import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-4">
      <h1 className="page-title">{t("pageUnavailable")}</h1>
      <Link className="text-primary underline" href="/">
        {t("back")}
      </Link>
    </main>
  );
}
