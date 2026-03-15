// ============================================================
//  routes/analytics.js  —  Analytics & Reports
// ============================================================

const express = require('express');
const router  = express.Router();
const { db }  = require('../utils/database');

// GET /api/analytics/overview
router.get('/overview', (req, res) => {
  db.all(`
    SELECT
      COUNT(*) AS total_comments,
      SUM(CASE WHEN sentiment='positive'    THEN 1 ELSE 0 END) AS positive,
      SUM(CASE WHEN sentiment='negative'    THEN 1 ELSE 0 END) AS negative,
      SUM(CASE WHEN sentiment='neutral'     THEN 1 ELSE 0 END) AS neutral,
      SUM(CASE WHEN is_toxic=1              THEN 1 ELSE 0 END) AS toxic,
      SUM(CASE WHEN is_suicide_risk=1       THEN 1 ELSE 0 END) AS suicide_risk,
      ROUND(AVG(score),2) AS avg_score
    FROM comments
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    db.all(`SELECT COUNT(*) AS blocked_users FROM blocked_users`, [], (e2, r2) => {
      db.all(`SELECT COUNT(*) AS total_alerts FROM alerts WHERE resolved = 0`, [], (e3, r3) => {
        res.json({
          success: true,
          overview: {
            ...rows[0],
            blocked_users: r2[0].blocked_users,
            active_alerts: r3[0].total_alerts
          }
        });
      });
    });
  });
});

// GET /api/analytics/by-platform
router.get('/by-platform', (req, res) => {
  db.all(`
    SELECT platform,
      COUNT(*) AS total,
      SUM(CASE WHEN sentiment='positive' THEN 1 ELSE 0 END) AS positive,
      SUM(CASE WHEN sentiment='negative' THEN 1 ELSE 0 END) AS negative,
      SUM(CASE WHEN is_toxic=1           THEN 1 ELSE 0 END) AS toxic
    FROM comments GROUP BY platform ORDER BY total DESC
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

// GET /api/analytics/top-toxic-users
router.get('/top-toxic-users', (req, res) => {
  db.all(`
    SELECT social_user, COUNT(*) AS toxic_count
    FROM comments WHERE is_toxic = 1
    GROUP BY social_user ORDER BY toxic_count DESC LIMIT 10
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

// GET /api/analytics/timeline
router.get('/timeline', (req, res) => {
  db.all(`
    SELECT DATE(created_at) AS date,
      COUNT(*) AS total,
      SUM(CASE WHEN is_toxic=1 THEN 1 ELSE 0 END) AS toxic,
      SUM(CASE WHEN is_suicide_risk=1 THEN 1 ELSE 0 END) AS suicide_risk
    FROM comments
    GROUP BY DATE(created_at)
    ORDER BY date DESC LIMIT 30
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: rows });
  });
});

module.exports = router;
