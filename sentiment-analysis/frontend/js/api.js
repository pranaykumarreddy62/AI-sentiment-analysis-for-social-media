// ============================================================
//  js/api.js  —  API communication layer
//  Talks to Express backend at /api/*
//  Falls back to local mock when backend is unavailable
// ============================================================

const API_BASE = '/api';

const Api = {

  async analyzeComment(social_user, platform, comment_text) {
    try {
      const res = await fetch(`${API_BASE}/comments/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ social_user, platform, comment_text })
      });
      return await res.json();
    } catch (e) {
      // Fallback: use local sentiment engine
      return SentimentEngine.analyze(social_user, comment_text, platform);
    }
  },

  async getComments(limit = 20) {
    try {
      const res = await fetch(`${API_BASE}/comments?limit=${limit}`);
      return await res.json();
    } catch (e) { return { success: false, data: [] }; }
  },

  async getStats() {
    try {
      const res = await fetch(`${API_BASE}/comments/stats`);
      return await res.json();
    } catch (e) { return { success: false }; }
  },

  async getAlerts() {
    try {
      const res = await fetch(`${API_BASE}/alerts`);
      return await res.json();
    } catch (e) { return { success: false, data: [] }; }
  },

  async getBlocked() {
    try {
      const res = await fetch(`${API_BASE}/blocks`);
      return await res.json();
    } catch (e) { return { success: false, data: [] }; }
  },

  async blockUser(social_user, reason) {
    try {
      const res = await fetch(`${API_BASE}/blocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ social_user, reason })
      });
      return await res.json();
    } catch (e) { return { success: false }; }
  },

  async unblockUser(social_user) {
    try {
      const res = await fetch(`${API_BASE}/blocks/${encodeURIComponent(social_user)}`, { method: 'DELETE' });
      return await res.json();
    } catch (e) { return { success: false }; }
  },

  async sendMessage(to_user, content) {
    try {
      const res = await fetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to_user, content })
      });
      return await res.json();
    } catch (e) { return { success: false }; }
  },

  async getAnalytics() {
    try {
      const res = await fetch(`${API_BASE}/analytics/overview`);
      return await res.json();
    } catch (e) { return { success: false }; }
  }
};
