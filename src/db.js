const { DatabaseSync } = require("node:sqlite");
const path = require("node:path");

/**
 * Creates (or opens) the SQLite database and makes sure the
 * expenses table exists. Using Node's built-in `node:sqlite`
 * module means this project has zero native build dependencies.
 */
function createDb(filePath = path.join(__dirname, "..", "data", "expenses.db")) {
  const db = new DatabaseSync(filePath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL DEFAULT (date('now'))
    )
  `);

  return db;
}

module.exports = { createDb };
