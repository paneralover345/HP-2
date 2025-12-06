// server.js
const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const fs = require("fs");

const DB_PATH = path.join(__dirname, "hpdata.db");
const SQL_INIT = path.join(__dirname, "db", "db_init.sql");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Initialize DB (create from SQL if not exists)
function initDB() {
  const dbExists = fs.existsSync(DB_PATH);
  const db = new sqlite3.Database(DB_PATH);
  if (!dbExists) {
    const initSQL = fs.readFileSync(SQL_INIT, "utf8");
    db.exec(initSQL, (err) => {
      if (err) console.error("DB init error:", err);
      else console.log("Database initialized from SQL file.");
    });
  } else {
    console.log("Database file exists. Opening.");
  }

  // Create newsletter table if not yet present
  db.run(`CREATE TABLE IF NOT EXISTS newsletter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    house TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  return db;
}

const db = initDB();

// API: POST newsletter signup
app.post("/api/newsletter", (req, res) => {
  const { name, email, house } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ message: "Name and email required." });
  }
  const stmt = db.prepare("INSERT INTO newsletter (name,email,house) VALUES (?,?,?)");
  stmt.run(name, email, house || null, function(err) {
    if (err) {
      if (err.code === "SQLITE_CONSTRAINT") {
        return res.status(409).json({ message: "This email is already signed up." });
      }
      console.error(err);
      return res.status(500).json({ message: "DB error." });
    }
    res.json({ message: `Thanks ${name}! You're signed up (id ${this.lastID}).` });
  });
  stmt.finalize();
});

// API: Example fetch houses (used for testing)
app.get("/api/houses", (req, res) => {
  db.all("SELECT id, name, founder FROM houses ORDER BY name", (err, rows) => {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json(rows);
  });
});

// Serve spells.json from public/data (static served by express.static)

// Start server
app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
