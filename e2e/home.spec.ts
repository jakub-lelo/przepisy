import { expect, test } from "@playwright/test";

async function setLocale(context: import("@playwright/test").BrowserContext, locale: string) {
  await context.addCookies([{ name: "locale", value: locale, url: "http://localhost:3000" }]);
}

test("#4: home page shows server and client text in English", async ({ page, context }) => {
  await setLocale(context, "en");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible();
  await expect(page.getByText("The page is interactive.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("#4: home page shows server and client text in Polish", async ({ page, context }) => {
  await setLocale(context, "pl");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Przepisy" })).toBeVisible();
  await expect(page.getByText("Strona jest interaktywna.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
});
