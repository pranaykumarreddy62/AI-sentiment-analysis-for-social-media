// ============================================================
//  routes/auth.js  —  Authentication (Login / Register)
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');
const crypto  = require('crypto');

function hashPassword(pw) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res.status(400).json({ error: 'username, email, and password are required.' });

  db.run(
    `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
    [username, email, hashPassword(password)],
    function (err) {
      if (err) return res.status(409).json({ error: 'Username or email already exists.' });
      res.json({ success: true, userId: this.lastID, message: 'Account created successfully.' });
    }
  );
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password are required.' });

  db.get(`SELECT * FROM users WHERE email = ? AND password = ?`,
    [email, hashPassword(password)],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(401).json({ error: 'Invalid credentials.' });
      const { password: _, ...safeUser } = user;
      res.json({ success: true, user: safeUser, token: `mock-token-${user.id}` });
    }
  );
});

module.exports = router;
