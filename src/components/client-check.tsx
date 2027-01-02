"use client";

import { useTranslations } from "next-intl";

// The smallest client component: proves that translations reach client code.
export function ClientCheck() {
  const t = useTranslations("HomePage");
  return <p>{t("clientCheck")}</p>;
}
