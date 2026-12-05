const { test, expect } = require("@playwright/test");

test("Nutzer kann eine Ausgabe anlegen und wieder loeschen", async ({ page }) => {
  // Falls beim Loeschen ein Bestaetigungsfenster erscheint: bestaetigen
  page.on("dialog", (dialog) => dialog.accept());

  await page.goto("/");

  // 1. Formular ausfuellen
  await page.getByPlaceholder("z. B. Mensa-Essen").fill("E2E-Test Kaffee");
  await page.getByPlaceholder("0.00").fill("3.5");
  await page.locator("select").selectOption("Lebensmittel");
  await page.getByRole("button", { name: "Hinzufügen" }).click();

  // 2. Die neue Ausgabe muss in der Liste stehen
  const zeile = page.getByRole("row", { name: /E2E-Test Kaffee/ });
  await expect(zeile).toBeVisible();
  await expect(zeile).toContainText("Lebensmittel");

  // 3. Wieder loeschen (damit der Test keine Daten hinterlaesst)
  await zeile.getByText("Löschen").click();
  await expect(zeile).toHaveCount(0);
});