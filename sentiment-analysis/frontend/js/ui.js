// ============================================================
//  js/ui.js  —  UI Rendering & DOM helpers
// ============================================================

const UI = (() => {

  // ── Toast ───────────────────────────────────────────────
  function toast(type, icon, title, msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    const cls = { danger:'danger-t', warn:'warn-t', info:'info-t', success:'success-t' }[type] || 'info-t';
    el.className = `toast ${cls}`;
    el.innerHTML = `<div class="toast-icon">${icon}</div><div><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
    container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .4s'; setTimeout(() => el.remove(), 400); }, 3500);
  }

  // ── Render feed item ─────────────────────────────────────
  function feedItem(item) {
    const colors = ['#00e5ff','#ff3366','#00e676','#ffaa00','#a78bfa','#ff9800'];
    const idx    = Math.abs(item.social_user?.charCodeAt(1) || 0) % colors.length;
    const color  = colors[idx];
    const init   = (item.social_user || '?').replace('@','')[0].toUpperCase();
    const sent   = item.sentiment || 'neutral';

    let badges = `<span class="badge ${sent === 'positive' ? 'pos' : sent === 'negative' ? 'neg' : 'neu'}">${sent === 'positive' ? '😊 Positive' : sent === 'negative' ? '😠 Negative' : '😐 Neutral'}</span>`;
    if (item.is_toxic || item.isToxic) badges += `<span class="badge neg">🚫 Toxic</span>`;
    if (item.is_suicide_risk || item.isSuicideRisk) badges += `<span class="badge neg">⚠️ Suicide Risk</span>`;
    if (item.is_blocked || item.autoBlocked) badges += `<span class="badge blocked">🔒 Blocked</span>`;

    const div = document.createElement('div');
    div.className = 'feed-item';
    div.innerHTML = `
      <div class="feed-meta">
        <div class="avatar" style="background:${color}22;color:${color};border:1px solid ${color}44">${init}</div>
        <div class="feed-user">${item.social_user || item.user || '—'}</div>
        <div class="feed-platform">${item.platform || '—'}</div>
        <div class="feed-conf">${Math.round(item.score || 0)}%</div>
      </div>
      <div class="feed-text">"${(item.comment_text || item.text || '').substring(0,140)}"</div>
      <div class="feed-badges">${badges}</div>
    `;
    return div;
  }

  // ── Render alert item ─────────────────────────────────────
  function alertItem(a, onMsg, onBlock) {
    const div = document.createElement('div');
    const typeClass = a.type === 'blocked' ? 'blocked' : a.type === 'danger' ? '' : 'warning';
    div.className = `alert-item ${typeClass}`;
    div.innerHTML = `
      <div class="alert-top">
        <div class="alert-user">${a.social_user || a.user}</div>
        <div class="alert-time">${a.created_at ? new Date(a.created_at).toLocaleTimeString() : a.time || '—'}</div>
      </div>
      <div class="alert-msg">${a.message || a.msg}</div>
      <div class="alert-actions">
        <button class="btn-sm btn-msg">📩 Send Message</button>
        ${a.type !== 'blocked' ? `<button class="btn-sm btn-block">🚫 Block</button>` : ''}
      </div>
    `;
    div.querySelector('.btn-msg').addEventListener('click', () => onMsg(a.social_user || a.user));
    const blockBtn = div.querySelector('.btn-block');
    if (blockBtn) blockBtn.addEventListener('click', () => onBlock(a.social_user || a.user));
    return div;
  }

  // ── Render blocked item ───────────────────────────────────
  function blockedItem(u, onUnblock) {
    const div = document.createElement('div');
    div.className = 'blocked-item';
    div.innerHTML = `
      <div>
        <div class="blocked-name">${u.social_user}</div>
        <div class="blocked-reason">${u.reason || 'Blocked by moderator'}</div>
      </div>
      <button class="btn-unblock">Unblock</button>
    `;
    div.querySelector('.btn-unblock').addEventListener('click', () => onUnblock(u.social_user));
    return div;
  }

  // ── Show analysis result ──────────────────────────────────
  function showResult(data) {
    const box  = document.getElementById('resultBox');
    const sent = data.sentiment;
    box.className = `result-box show ${sent}`;

    const label = document.getElementById('resultLabel');
    label.className = `result-sentiment ${sent}`;
    label.textContent = sent === 'positive' ? '😊 Positive — Safe' : sent === 'negative' ? '⚠️ Negative / Harmful' : '😐 Neutral';

    document.getElementById('resultScore').textContent = `Confidence: ${Math.round(data.score)}%`;

    const fill = document.getElementById('scoreFill');
    fill.className = `score-fill ${sent}`;
    setTimeout(() => { fill.style.width = data.score + '%'; }, 50);

    document.getElementById('resultDesc').textContent = data.explanation || '';

    const tagsEl = document.getElementById('resultTags');
    tagsEl.innerHTML = (data.tags || []).map(t => {
      const cls = t.includes('Positive') || t.includes('Safe') || t.includes('Friendly') ? 'safe'
                : t.includes('Risk') || t.includes('Crisis') ? 'suicide-risk'
                : t.includes('Neutral') ? 'neutral-tag' : 'toxic';
      return `<span class="tag ${cls}">${t}</span>`;
    }).join('');

    let action = '';
    if (data.isSuicideRisk) action = `<span style="color:var(--danger)">🚨 Crisis alert raised. Helplines forwarded to moderators.</span>`;
    else if (data.autoBlocked) action = `<span style="color:var(--purple)">🔒 User AUTO-BLOCKED (Aadi pattern detected)</span>`;
    else if (data.isToxic) action = `<span style="color:var(--danger)">⚠️ Warning message sent. Consider blocking user.</span>`;
    else if (data.warningMessageSent) action = `<span style="color:var(--warn)">📩 Automated warning delivered.</span>`;
    document.getElementById('resultAction').innerHTML = action;
  }

  // ── Update stat counters ──────────────────────────────────
  function updateStats(overview) {
    if (!overview) return;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = (val ?? 0).toLocaleString(); };
    set('cntPos',     overview.positive);
    set('cntTox',     overview.toxic);
    set('cntRisk',    overview.suicide_risk);
    set('cntBlocked', overview.blocked_users);
    const badge = document.getElementById('alertCount');
    if (badge) badge.textContent = overview.active_alerts || 0;
  }

  return { toast, feedItem, alertItem, blockedItem, showResult, updateStats };
})();
