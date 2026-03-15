// ============================================================
//  routes/blocks.js  —  Block / Unblock Users
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');

// GET  /api/blocks          — List all blocked users
router.get('/', (req, res) => {
  db.all(`SELECT * FROM blocked_users ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

// POST /api/blocks          — Block a user
router.post('/', (req, res) => {
  const { social_user, reason, blocked_by } = req.body;
  if (!social_user) return res.status(400).json({ error: 'social_user is required.' });
  db.run(
    `INSERT OR IGNORE INTO blocked_users (social_user, reason, blocked_by) VALUES (?, ?, ?)`,
    [social_user, reason || 'Manual block', blocked_by || 'moderator'],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.json({ success: false, message: 'User already blocked.' });
      res.json({ success: true, message: `${social_user} has been blocked.` });
    }
  );
});

// DELETE /api/blocks/:user  — Unblock a user
router.delete('/:user', (req, res) => {
  db.run(`DELETE FROM blocked_users WHERE social_user = ?`, [req.params.user], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: `${req.params.user} has been unblocked.`, deleted: this.changes });
  });
});

module.exports = router;
