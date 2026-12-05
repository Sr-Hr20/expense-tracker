const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  // Hier liegen die Browser-Tests
  testDir: "./e2e",
  // Nur Dateien, die auf .e2e.js enden (damit Jest sie nicht auch startet)
  testMatch: "**/*.e2e.js",
  use: {
    // Adresse der App, damit man im Test nur "/" schreiben muss
    baseURL: "http://localhost:3000",
  },
  webServer: {
    // Startet die App automatisch, falls sie nicht schon läuft
    command: "npm start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});