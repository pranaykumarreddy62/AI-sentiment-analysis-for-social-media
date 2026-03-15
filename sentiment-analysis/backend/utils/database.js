// ============================================================
//  utils/database.js  —  SQLite Database Setup
// ============================================================

const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

const DB_PATH = path.join(__dirname, '../../database/sentimentai.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error('DB connection error:', err);
  else console.log('✅ Connected to SQLite database');
});

function init() {
  db.serialize(() => {

    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      username    TEXT UNIQUE NOT NULL,
      email       TEXT UNIQUE NOT NULL,
      password    TEXT NOT NULL,
      role        TEXT DEFAULT 'moderator',
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Comments table
    db.run(`CREATE TABLE IF NOT EXISTS comments (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      social_user   TEXT NOT NULL,
      platform      TEXT NOT NULL,
      comment_text  TEXT NOT NULL,
      sentiment     TEXT NOT NULL,
      score         REAL NOT NULL,
      is_toxic      INTEGER DEFAULT 0,
      is_suicide_risk INTEGER DEFAULT 0,
      is_blocked    INTEGER DEFAULT 0,
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Alerts table
    db.run(`CREATE TABLE IF NOT EXISTS alerts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      social_user TEXT NOT NULL,
      type        TEXT NOT NULL,
      message     TEXT NOT NULL,
      resolved    INTEGER DEFAULT 0,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Blocked users table
    db.run(`CREATE TABLE IF NOT EXISTS blocked_users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      social_user TEXT UNIQUE NOT NULL,
      reason      TEXT,
      blocked_by  TEXT DEFAULT 'system',
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Messages table
    db.run(`CREATE TABLE IF NOT EXISTS messages (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      to_user     TEXT NOT NULL,
      from_user   TEXT DEFAULT 'moderator',
      content     TEXT NOT NULL,
      delivered   INTEGER DEFAULT 0,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Seed blocked user: Aadi
    db.run(`INSERT OR IGNORE INTO blocked_users (social_user, reason, blocked_by)
            VALUES ('@aadi_123', 'Auto-blocked: repeated toxic comments', 'system')`);

    console.log('✅ Database tables initialized');
  });
}

module.exports = { db, init };
