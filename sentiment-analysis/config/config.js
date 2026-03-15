// ============================================================
//  config/config.js  —  App Configuration
// ============================================================

module.exports = {
  port:    process.env.PORT     || 5000,
  env:     process.env.NODE_ENV || 'development',
  dbPath:  process.env.DB_PATH  || './database/sentimentai.db',
  jwtSecret: process.env.JWT_SECRET || 'sentimentai_secret_2025',
  app: {
    name: 'SentimentAI',
    version: '1.0.0',
    description: 'Sentiment Analysis for Social Media'
  }
};
