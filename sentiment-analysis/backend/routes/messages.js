// ============================================================
//  routes/messages.js  —  Warning Messages to Users
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');

// GET  /api/messages         — All sent messages
router.get('/', (req, res) => {
  db.all(`SELECT * FROM messages ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

// POST /api/messages         — Send a message to a user
router.post('/', (req, res) => {
  const { to_user, from_user, content } = req.body;
  if (!to_user || !content) return res.status(400).json({ error: 'to_user and content are required.' });
  db.run(
    `INSERT INTO messages (to_user, from_user, content) VALUES (?, ?, ?)`,
    [to_user, from_user || 'moderator', content],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, messageId: this.lastID, message: `Message sent to ${to_user}` });
    }
  );
});

module.exports = router;
