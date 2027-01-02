export const locales = ["en", "pl"] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "pl";

export const localeCookieName = "locale";

// Only the cookie for now. Choosing from Accept-Language (AC-46) belongs to story 007.
export function resolveLocale(cookieValue: string | undefined): AppLocale {
  return locales.find((locale) => locale === cookieValue) ?? defaultLocale;
}
