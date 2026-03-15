// ============================================================
//  Sentiment Analysis for Social Media — Backend Server
//  Author: SentimentAI Project
//  Stack : Node.js + Express + SQLite
// ============================================================

const express      = require('express');
const cors         = require('cors');
const morgan       = require('morgan');
const helmet       = require('helmet');
const path         = require('path');
const db           = require('./utils/database');

// Routes
const authRoutes       = require('./routes/auth');
const commentRoutes    = require('./routes/comments');
const userRoutes       = require('./routes/users');
const alertRoutes      = require('./routes/alerts');
const analyticsRoutes  = require('./routes/analytics');
const blockRoutes      = require('./routes/blocks');
const messageRoutes    = require('./routes/messages');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ───────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// ── API Routes ───────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/comments',   commentRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/alerts',     alertRoutes);
app.use('/api/analytics',  analyticsRoutes);
app.use('/api/blocks',     blockRoutes);
app.use('/api/messages',   messageRoutes);

// ── Health Check ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ── Catch-all: serve frontend ─────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ── Error Handler ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// ── Start ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 SentimentAI Server running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  db.init();
});

module.exports = app;
