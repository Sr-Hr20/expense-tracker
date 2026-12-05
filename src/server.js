const { createApp } = require("./app");
const { createDb } = require("./db");

const PORT = process.env.PORT || 3000;

async function main() {
  const db = await createDb();
  const app = createApp(db);

  app.listen(PORT, () => {
    console.log(`Expense Tracker läuft auf http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("Server konnte nicht gestartet werden:", err);
  process.exit(1);
});
