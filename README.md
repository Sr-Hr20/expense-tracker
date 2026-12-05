# 💶 Expense Tracker

Ein kleines Full-Stack-Projekt zum Erfassen und Auswerten persönlicher Ausgaben –
gebaut, um Backend-Entwicklung, Datenbankanbindung und automatisiertes Testen
in einem überschaubaren Projekt zu zeigen.

## Warum dieses Projekt?

Ich studiere Angewandte Informatik und wollte ein Projekt bauen, das zeigt,
wie ich in der Praxis arbeite: eine kleine REST-API, eine echte Datenbank
statt nur Beispieldaten im Speicher, und eine automatisierte Testsuite, die
absichert, dass die wichtigsten Regeln (z. B. "Betrag muss positiv sein")
auch wirklich eingehalten werden.

## Tech-Stack

- **Backend:** Node.js + [Express](https://expressjs.com/)
- **Datenbank:** SQLite über [sql.js](https://github.com/sql-js/sql.js) (SQLite als WebAssembly – läuft ohne native Build-Abhängigkeiten auf jeder Node.js-Version)
- **Frontend:** Vanilla HTML/CSS/JavaScript (bewusst ohne Framework, um die API-Kommunikation direkt zu zeigen)
- **Tests:** [Jest](https://jestjs.io/) + [Supertest](https://github.com/forwardemail/supertest) für automatisierte API-Tests

## Features

- Ausgaben erfassen (Beschreibung, Betrag, Kategorie, Datum)
- Ausgaben löschen
- Übersicht: Gesamtsumme + Summe pro Kategorie
- Filtern nach Kategorie über die API (`GET /api/expenses?category=Miete`)
- Server- und clientseitige Validierung (keine negativen Beträge, keine leeren Pflichtfelder)

## Projektstruktur

```
expense-tracker/
├── public/          # Frontend (HTML, CSS, JS)
├── src/
│   ├── app.js        # Express-App & alle Routen
│   ├── db.js         # Datenbank-Setup (sql.js)
│   └── server.js     # Einstiegspunkt
├── tests/
│   └── api.test.js   # Automatisierte API-Tests
└── package.json
```

## Lokal starten

Voraussetzung: Node.js **18 oder neuer** (keine native Kompilierung nötig).

```bash
npm install
npm start
```

Danach ist die App unter [http://localhost:3000](http://localhost:3000) erreichbar.

## Tests ausführen

```bash
npm test
```

Die Testsuite deckt ab:
- Anlegen, Abrufen, Filtern und Löschen von Ausgaben
- Validierungsfehler (fehlende Beschreibung, negativer Betrag, fehlende Kategorie)
- Korrekte Berechnung der Summen in der Übersicht

## API-Endpunkte

| Methode | Endpunkt                  | Beschreibung                          |
|---------|----------------------------|----------------------------------------|
| GET     | `/api/expenses`            | Alle Ausgaben (optional `?category=`)  |
| GET     | `/api/expenses/summary`    | Gesamtsumme + Summe pro Kategorie      |
| POST    | `/api/expenses`            | Neue Ausgabe anlegen                   |
| DELETE  | `/api/expenses/:id`        | Ausgabe löschen                        |

## Mögliche Erweiterungen

- Bearbeiten bestehender Ausgaben (Edit statt nur Delete)
- Monats-/Jahresansicht mit Diagramm
- Nutzer-Login, um mehrere Personen zu unterstützen

---

Ein Lernprojekt von Sara Hassar – [GitHub](https://github.com/Sr-Hr20) · [LinkedIn](#)
