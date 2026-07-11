const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');
const { nanoid } = require('nanoid');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // serves index.html, style.css, script.js

const db = new Database('urls.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shortCode TEXT UNIQUE NOT NULL,
    longUrl TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

// API endpoint: accept a long URL, generate a short code, save it, return JSON
app.post('/api/shorten', (req, res) => {
  const { longUrl } = req.body;

  if (!longUrl) {
    return res.status(400).json({ error: 'longUrl is required' });
  }

  const shortCode = nanoid(6);

  const stmt = db.prepare('INSERT INTO urls (shortCode, longUrl) VALUES (?, ?)');
  stmt.run(shortCode, longUrl);

  const shortUrl = `http://localhost:${PORT}/${shortCode}`;
  res.json({ shortCode, shortUrl, longUrl });
});

// Redirect route: short code -> original long URL
app.get('/:shortCode', (req, res) => {
  const { shortCode } = req.params;

  const row = db.prepare('SELECT longUrl FROM urls WHERE shortCode = ?').get(shortCode);

  if (!row) {
    return res.status(404).send('Short URL not found');
  }

  res.redirect(row.longUrl);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});