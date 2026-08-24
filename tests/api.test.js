const request = require("supertest");
const { createApp } = require("../src/app");
const { createDb } = require("../src/db");

// Jede Testdatei bekommt eine frische In-Memory-Datenbank,
// damit Tests sich nicht gegenseitig beeinflussen.
function buildTestApp() {
  const db = createDb(":memory:");
  return createApp(db);
}

describe("GET /api/expenses", () => {
  it("liefert ein leeres Array, wenn noch keine Ausgaben existieren", async () => {
    const app = buildTestApp();
    const res = await request(app).get("/api/expenses");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("liefert alle erfassten Ausgaben", async () => {
    const app = buildTestApp();
    await request(app)
      .post("/api/expenses")
      .send({ description: "Miete", amount: 450, category: "Miete" });

    const res = await request(app).get("/api/expenses");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      description: "Miete",
      amount: 450,
      category: "Miete",
    });
  });

  it("filtert nach Kategorie, wenn ein Query-Parameter angegeben wird", async () => {
    const app = buildTestApp();
    await request(app)
      .post("/api/expenses")
      .send({ description: "Miete", amount: 450, category: "Miete" });
    await request(app)
      .post("/api/expenses")
      .send({ description: "Bus-Ticket", amount: 30, category: "Transport" });

    const res = await request(app).get("/api/expenses?category=Transport");

    expect(res.body).toHaveLength(1);
    expect(res.body[0].description).toBe("Bus-Ticket");
  });
});

describe("POST /api/expenses", () => {
  it("legt eine neue Ausgabe an und gibt sie zurück", async () => {
    const app = buildTestApp();
    const res = await request(app)
      .post("/api/expenses")
      .send({ description: "Mensa", amount: 4.5, category: "Lebensmittel" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      description: "Mensa",
      amount: 4.5,
      category: "Lebensmittel",
    });
    expect(res.body.id).toBeDefined();
  });

  it("lehnt eine Ausgabe ohne Beschreibung ab", async () => {
    const app = buildTestApp();
    const res = await request(app)
      .post("/api/expenses")
      .send({ amount: 10, category: "Sonstiges" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/description/);
  });

  it("lehnt einen negativen oder fehlenden Betrag ab", async () => {
    const app = buildTestApp();
    const res = await request(app)
      .post("/api/expenses")
      .send({ description: "Test", amount: -5, category: "Sonstiges" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/amount/);
  });

  it("lehnt eine Ausgabe ohne Kategorie ab", async () => {
    const app = buildTestApp();
    const res = await request(app)
      .post("/api/expenses")
      .send({ description: "Test", amount: 10 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/category/);
  });
});

describe("GET /api/expenses/summary", () => {
  it("berechnet die Gesamtsumme und die Summe pro Kategorie korrekt", async () => {
    const app = buildTestApp();
    await request(app)
      .post("/api/expenses")
      .send({ description: "Miete", amount: 450, category: "Miete" });
    await request(app)
      .post("/api/expenses")
      .send({ description: "Bus-Ticket", amount: 30, category: "Transport" });
    await request(app)
      .post("/api/expenses")
      .send({ description: "Taxi", amount: 20, category: "Transport" });

    const res = await request(app).get("/api/expenses/summary");

    expect(res.body.total).toBe(500);
    expect(res.body.byCategory).toEqual(
      expect.arrayContaining([
        { category: "Miete", total: 450 },
        { category: "Transport", total: 50 },
      ])
    );
  });
});

describe("DELETE /api/expenses/:id", () => {
  it("löscht eine bestehende Ausgabe", async () => {
    const app = buildTestApp();
    const created = await request(app)
      .post("/api/expenses")
      .send({ description: "Kino", amount: 12, category: "Freizeit" });

    const res = await request(app).delete(`/api/expenses/${created.body.id}`);
    expect(res.status).toBe(204);

    const list = await request(app).get("/api/expenses");
    expect(list.body).toHaveLength(0);
  });

  it("gibt 404 zurück, wenn die Ausgabe nicht existiert", async () => {
    const app = buildTestApp();
    const res = await request(app).delete("/api/expenses/9999");
    expect(res.status).toBe(404);
  });
});
