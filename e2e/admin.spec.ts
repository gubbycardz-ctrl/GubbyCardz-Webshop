import { expect, test } from "@playwright/test";

test("admin pages require a login", async ({ page }) => {
  for (const path of ["/admin", "/admin/produkte", "/admin/import", "/admin/tcg-katalog", "/admin/produkte/any-id/vorschau"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { name: "Admin sign-in" })).toBeVisible();
  }
});
