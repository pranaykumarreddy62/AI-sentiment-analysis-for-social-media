// ============================================================
//  routes/alerts.js  —  Alert Management
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');

// GET  /api/alerts           — All active alerts
router.get('/', (req, res) => {
  db.all(`SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

// PATCH /api/alerts/:id/resolve
router.patch('/:id/resolve', (req, res) => {
  db.run(`UPDATE alerts SET resolved = 1 WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Alert resolved.' });
  });
});

// DELETE /api/alerts/:id
router.delete('/:id', (req, res) => {
  db.run(`DELETE FROM alerts WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, deleted: this.changes });
  });
});

module.exports = router;
