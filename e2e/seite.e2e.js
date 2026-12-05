const { test, expect } = require("@playwright/test");

test("die Startseite wird geladen und zeigt die wichtigen Bereiche", async ({ page }) => {
  // 1. Seite öffnen (die Adresse kommt aus der Konfiguration)
  await page.goto("/");

  // 2. Prüfen, dass die Bereiche sichtbar sind
  await expect(page.getByText("Neue Ausgabe hinzufügen")).toBeVisible();
  await expect(page.getByText("Alle Ausgaben")).toBeVisible();
});