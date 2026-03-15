// ============================================================
//  routes/comments.js  —  Comment CRUD + Sentiment Analysis
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');
const { analyze, isAadiPattern } = require('../utils/sentimentEngine');

// ── POST /api/comments/analyze ────────────────────────────
// Analyze a new comment, auto-block if needed, raise alerts
router.post('/analyze', (req, res) => {
  const { social_user, platform, comment_text } = req.body;

  if (!social_user || !comment_text || !platform) {
    return res.status(400).json({ error: 'social_user, platform, and comment_text are required.' });
  }

  const result = analyze(comment_text);
  const { sentiment, score, isToxic, isSuicideRisk, tags, explanation } = result;

  // ── Check if user is already blocked ───────────────────
  db.get(`SELECT * FROM blocked_users WHERE social_user = ?`, [social_user], (err, blockedRow) => {
    const alreadyBlocked = !!blockedRow;
    let autoBlocked = false;

    // ── Auto-block logic ────────────────────────────────
    const shouldBlock = (isToxic || isSuicideRisk) && (isAadiPattern(social_user) || alreadyBlocked);
    const freshBlock  = (isToxic) && isAadiPattern(social_user) && !alreadyBlocked;

    const doInsert = () => {
      db.run(
        `INSERT INTO comments (social_user, platform, comment_text, sentiment, score, is_toxic, is_suicide_risk, is_blocked)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [social_user, platform, comment_text, sentiment, score, isToxic ? 1 : 0, isSuicideRisk ? 1 : 0, (alreadyBlocked || autoBlocked) ? 1 : 0],
        function (err2) {
          if (err2) return res.status(500).json({ error: err2.message });
          const commentId = this.lastID;

          // ── Create alert if negative ──────────────────
          if (isToxic || isSuicideRisk) {
            const alertType = isSuicideRisk ? 'danger' : 'warning';
            const alertMsg  = isSuicideRisk
              ? `⚠️ Suicide risk pattern detected in comment from ${social_user}`
              : `🚫 Toxic comment from ${social_user} on ${platform}`;
            db.run(`INSERT INTO alerts (social_user, type, message) VALUES (?, ?, ?)`,
              [social_user, alertType, alertMsg]);

            // ── Auto-send warning message ─────────────
            const warningText = isSuicideRisk
              ? `We noticed your recent message may indicate you are going through a difficult time. Please reach out to a counselor. iCall: 9152987821`
              : `Your comment has been flagged as harmful/toxic. This violates our community guidelines. Further violations will result in a permanent ban.`;
            db.run(`INSERT INTO messages (to_user, from_user, content) VALUES (?, 'system', ?)`,
              [social_user, warningText]);
          }

          res.json({
            success: true,
            commentId,
            sentiment,
            score,
            isToxic,
            isSuicideRisk,
            tags,
            explanation,
            alreadyBlocked,
            autoBlocked,
            warningMessageSent: isToxic || isSuicideRisk
          });
        }
      );
    };

    if (freshBlock) {
      autoBlocked = true;
      db.run(`INSERT OR IGNORE INTO blocked_users (social_user, reason, blocked_by) VALUES (?, ?, 'system')`,
        [social_user, 'Auto-blocked: toxic comment (Aadi rule triggered)'],
        doInsert
      );
    } else {
      doInsert();
    }
  });
});

// ── GET /api/comments ─────────────────────────────────────
router.get('/', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const page  = parseInt(req.query.page)  || 1;
  const offset = (page - 1) * limit;
  db.all(`SELECT * FROM comments ORDER BY created_at DESC LIMIT ? OFFSET ?`, [limit, offset], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows, page, limit });
  });
});

// ── GET /api/comments/stats ───────────────────────────────
router.get('/stats', (req, res) => {
  db.all(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN sentiment='positive' THEN 1 ELSE 0 END) AS positive,
      SUM(CASE WHEN sentiment='negative' THEN 1 ELSE 0 END) AS negative,
      SUM(CASE WHEN sentiment='neutral'  THEN 1 ELSE 0 END) AS neutral,
      SUM(CASE WHEN is_toxic=1           THEN 1 ELSE 0 END) AS toxic,
      SUM(CASE WHEN is_suicide_risk=1    THEN 1 ELSE 0 END) AS suicide_risk
    FROM comments
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, stats: rows[0] });
  });
});

// ── DELETE /api/comments/:id ──────────────────────────────
router.delete('/:id', (req, res) => {
  db.run(`DELETE FROM comments WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, deleted: this.changes });
  });
});

module.exports = router;
