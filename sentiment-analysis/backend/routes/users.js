// ============================================================
//  routes/users.js  —  User Management
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');

// GET /api/users
router.get('/', (req, res) => {
  db.all(`SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

// DELETE /api/users/:id
router.delete('/:id', (req, res) => {
  db.run(`DELETE FROM users WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, deleted: this.changes });
  });
});

module.exports = router;
