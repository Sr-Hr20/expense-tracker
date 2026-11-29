const initSqlJs = require("sql.js");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Creates (or opens) the SQLite database using sql.js — a pure
 * WebAssembly build of SQLite with zero native build dependencies.
 * This means the project runs on ANY Node.js version (no native
 * compilation, no minimum Node version required).
 *
 * Returns a small wrapper that mimics the familiar
 * `db.prepare(sql).all()/.get()/.run()` API.
 */
async function createDb(filePath = path.join(__dirname, "..", "data", "expenses.db")) {
  const SQL = await initSqlJs();
  const isMemory = filePath === ":memory:";

  let sqlDb;
  if (!isMemory && fs.existsSync(filePath)) {
    sqlDb = new SQL.Database(fs.readFileSync(filePath));
  } else {
    sqlDb = new SQL.Database();
  }

  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL DEFAULT (date('now'))
    )
  `);

  function persist() {
    if (isMemory) return;
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, Buffer.from(sqlDb.export()));
  }

  return {
    prepare(sql) {
      return {
        all(...params) {
          const stmt = sqlDb.prepare(sql);
          stmt.bind(params);
          const rows = [];
          while (stmt.step()) rows.push(stmt.getAsObject());
          stmt.free();
          return rows;
        },
        get(...params) {
          const stmt = sqlDb.prepare(sql);
          stmt.bind(params);
          let row;
          if (stmt.step()) row = stmt.getAsObject();
          stmt.free();
          return row;
        },
        run(...params) {
          sqlDb.run(sql, params);
          const res = sqlDb.exec("SELECT last_insert_rowid() AS id");
          const lastInsertRowid = res.length ? res[0].values[0][0] : undefined;
          persist();
          return { lastInsertRowid };
        },
      };
    },
  };
}

module.exports = { createDb };
