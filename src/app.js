const express = require("express");
const path = require("node:path");
const { createDb } = require("./db");

/**
 * Builds the Express app. Accepts an optional db instance so tests
 * can inject an in-memory database instead of the real file.
 */
function createApp(db = createDb()) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  // --- GET all expenses (optionally filtered by category) ---
  app.get("/api/expenses", (req, res) => {
    const { category } = req.query;
    let rows;
    if (category) {
      rows = db
        .prepare("SELECT * FROM expenses WHERE category = ? ORDER BY date DESC, id DESC")
        .all(category);
    } else {
      rows = db.prepare("SELECT * FROM expenses ORDER BY date DESC, id DESC").all();
    }
    res.json(rows);
  });

  // --- GET summary: total + total per category ---
  app.get("/api/expenses/summary", (req, res) => {
    const total = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM expenses").get();
    const byCategory = db
      .prepare(
        "SELECT category, COALESCE(SUM(amount), 0) AS total FROM expenses GROUP BY category ORDER BY total DESC"
      )
      .all();
    res.json({ total: total.total, byCategory });
  });

  // --- POST a new expense ---
  app.post("/api/expenses", (req, res) => {
    const { description, amount, category, date } = req.body;

    if (!description || typeof description !== "string" || !description.trim()) {
      return res.status(400).json({ error: "description is required" });
    }
    if (typeof amount !== "number" || Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: "amount must be a positive number" });
    }
    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ error: "category is required" });
    }

    const stmt = db.prepare(
      "INSERT INTO expenses (description, amount, category, date) VALUES (?, ?, ?, COALESCE(?, date('now')))"
    );
    const info = stmt.run(description.trim(), amount, category.trim(), date || null);

    const created = db.prepare("SELECT * FROM expenses WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(created);
  });

  // --- DELETE an expense ---
  app.delete("/api/expenses/:id", (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare("SELECT * FROM expenses WHERE id = ?").get(id);
    if (!existing) {
      return res.status(404).json({ error: "expense not found" });
    }
    db.prepare("DELETE FROM expenses WHERE id = ?").run(id);
    res.status(204).send();
  });

  return app;
}

module.exports = { createApp };
