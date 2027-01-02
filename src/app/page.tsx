import { getTranslations } from "next-intl/server";
import { ClientCheck } from "@/components/client-check";

export default async function HomePage() {
  const t = await getTranslations("HomePage");
  return (
    <main>
      <h1>{t("title")}</h1>
      <ClientCheck />
    </main>
  );
}
