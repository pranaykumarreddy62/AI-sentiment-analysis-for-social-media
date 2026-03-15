// ============================================================
//  js/app.js  —  Main Application Controller
// ============================================================

// ── State ────────────────────────────────────────────────
let localFeed    = [];
let localAlerts  = [];
let localBlocked = [{ social_user: '@aadi_123', reason: 'Auto-blocked: repeated toxic comments' }];
let currentMsgTarget = '';

// ── Bootstrap ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await loadDashboard();
  // Live feed simulation every 12 seconds
  setInterval(simulateLiveFeed, 12000);
});

async function loadDashboard() {
  await Promise.all([loadStats(), loadFeed(), loadAlerts(), loadBlocked()]);
}

// ── Stats ─────────────────────────────────────────────────
async function loadStats() {
  const data = await Api.getAnalytics();
  if (data.success && data.overview) {
    UI.updateStats(data.overview);
  } else {
    // Fallback mock
    UI.updateStats({ positive: 1247, toxic: 89, suicide_risk: 12, blocked_users: localBlocked.length, active_alerts: localAlerts.length });
  }
}

// ── Feed ──────────────────────────────────────────────────
async function loadFeed() {
  const el = document.getElementById('liveFeed');
  if (!el) return;
  const data = await Api.getComments(15);
  if (data.success && data.data?.length) {
    localFeed = data.data;
  } else {
    localFeed = getMockFeed();
  }
  renderFeed();
}

function renderFeed() {
  const el = document.getElementById('liveFeed');
  if (!el) return;
  el.innerHTML = '';
  localFeed.forEach(item => el.appendChild(UI.feedItem(item)));
}

// ── Alerts ────────────────────────────────────────────────
async function loadAlerts() {
  const el = document.getElementById('alertList');
  if (!el) return;
  const data = await Api.getAlerts();
  if (data.success && data.data?.length) {
    localAlerts = data.data;
  } else {
    localAlerts = getMockAlerts();
  }
  renderAlerts();
}

function renderAlerts() {
  const el = document.getElementById('alertList');
  if (!el) return;
  el.innerHTML = '';
  localAlerts.forEach(a => el.appendChild(UI.alertItem(a, openModal, blockUser)));
  const badge = document.getElementById('alertCount');
  if (badge) badge.textContent = localAlerts.length;
}

// ── Blocked ───────────────────────────────────────────────
async function loadBlocked() {
  const el = document.getElementById('blockedList');
  if (!el) return;
  const data = await Api.getBlocked();
  if (data.success && data.data?.length) {
    localBlocked = data.data;
  }
  renderBlocked();
}

function renderBlocked() {
  const el = document.getElementById('blockedList');
  if (!el) return;
  el.innerHTML = '';
  localBlocked.forEach(u => el.appendChild(UI.blockedItem(u, unblockUser)));
  const cnt = document.getElementById('cntBlocked');
  if (cnt) cnt.textContent = localBlocked.length;
}

// ── Analyze Comment ───────────────────────────────────────
async function analyzeComment() {
  const userId = (document.getElementById('userId')?.value || '').trim() || '@anonymous';
  const text   = (document.getElementById('commentText')?.value || '').trim();
  const plat   = document.getElementById('platform')?.value || 'Unknown';

  if (!text) { UI.toast('warn', '⚠️', 'Empty Comment', 'Please enter a comment to analyze.'); return; }

  const result = await Api.analyzeComment(userId, plat, text);

  if (!result.success) { UI.toast('danger', '❌', 'Error', 'Analysis failed. Please try again.'); return; }

  UI.showResult(result);

  if (result.isSuicideRisk) {
    UI.toast('danger', '🚨', 'Suicide Risk Detected!', `User ${userId} posted crisis content.`);
    pushAlert({ social_user: userId, type: 'danger', message: `⚠️ Suicide risk pattern in comment from ${userId}`, time: 'just now' });
  } else if (result.isToxic || result.autoBlocked) {
    UI.toast('danger', '🚫', 'Toxic Comment Flagged!', `${userId} posted harmful content.`);
    if (result.autoBlocked) {
      localBlocked.push({ social_user: userId, reason: 'Auto-blocked: toxic comment (Aadi rule)' });
      renderBlocked();
      UI.toast('info', '🔒', 'User Auto-Blocked', `${userId} has been blocked.`);
    }
    openModal(userId);
    pushAlert({ social_user: userId, type: result.autoBlocked ? 'blocked' : 'warning', message: `Toxic comment: "${text.substring(0,60)}…"`, time: 'just now' });
  } else if (result.sentiment === 'positive') {
    UI.toast('success', '✅', 'Positive Comment', `${userId}'s comment is safe.`);
  }

  // Add to feed
  localFeed.unshift({ social_user: userId, platform: plat, comment_text: text, sentiment: result.sentiment, score: result.score, is_toxic: result.isToxic, is_suicide_risk: result.isSuicideRisk, is_blocked: result.autoBlocked });
  if (localFeed.length > 15) localFeed.pop();
  renderFeed();
  await loadStats();
}

// ── Block User ─────────────────────────────────────────────
async function blockUser(userId) {
  if (localBlocked.find(u => u.social_user === userId)) { UI.toast('warn', '⚠️', 'Already Blocked', `${userId} is already blocked.`); return; }
  await Api.blockUser(userId, 'Manual block by moderator');
  localBlocked.push({ social_user: userId, reason: 'Blocked by moderator' });
  renderBlocked();
  UI.toast('info', '🔒', 'User Blocked', `${userId} has been blocked.`);
}

async function unblockUser(userId) {
  await Api.unblockUser(userId);
  localBlocked = localBlocked.filter(u => u.social_user !== userId);
  renderBlocked();
  UI.toast('success', '✅', 'User Unblocked', `${userId} has been unblocked.`);
}

// ── Alerts helper ─────────────────────────────────────────
function pushAlert(a) {
  localAlerts.unshift(a);
  if (localAlerts.length > 10) localAlerts.pop();
  renderAlerts();
}

// ── Modal ─────────────────────────────────────────────────
function openModal(userId) {
  currentMsgTarget = userId;
  const el = document.getElementById('msgTarget');
  if (el) el.textContent = userId;
  document.getElementById('msgModal')?.classList.add('show');
}

function closeModal() {
  document.getElementById('msgModal')?.classList.remove('show');
}

async function sendMessage() {
  const content = document.getElementById('msgContent')?.value || '';
  await Api.sendMessage(currentMsgTarget, content);
  closeModal();
  UI.toast('success', '📩', 'Message Sent', `Warning message delivered to ${currentMsgTarget}.`);
}

// ── Live feed simulation ──────────────────────────────────
function simulateLiveFeed() {
  const samples = [
    { social_user: `@user_${Math.floor(Math.random()*9999)}`, platform: 'Instagram', comment_text: 'Love this content! So inspiring 💙', sentiment: 'positive', score: 91, is_toxic: false, is_suicide_risk: false },
    { social_user: '@troll_99', platform: 'Twitter', comment_text: "You're such an idiot, nobody likes you", sentiment: 'negative', score: 94, is_toxic: true, is_suicide_risk: false },
    { social_user: `@user_${Math.floor(Math.random()*9999)}`, platform: 'YouTube', comment_text: 'Great video, keep it up! 👍', sentiment: 'positive', score: 87, is_toxic: false, is_suicide_risk: false },
  ];
  const pick = samples[Math.floor(Math.random() * samples.length)];
  localFeed.unshift(pick);
  if (localFeed.length > 15) localFeed.pop();
  if (pick.is_toxic) UI.toast('warn', '⚠️', 'New Toxic Comment', `${pick.social_user} on ${pick.platform}`);
  renderFeed();
}

// ── Mock data fallbacks ───────────────────────────────────
function getMockFeed() {
  return [
    { social_user:'@priya_k',   platform:'Instagram', comment_text:'Absolutely loved today\'s post! So inspiring ❤️', sentiment:'positive', score:92, is_toxic:false, is_suicide_risk:false },
    { social_user:'@ravi_m',    platform:'Twitter',   comment_text:'This is wrong. People like you are trash.', sentiment:'negative', score:88, is_toxic:true, is_suicide_risk:false },
    { social_user:'@aadi_123',  platform:'YouTube',   comment_text:'Why does anyone even like you? You\'re worthless.', sentiment:'negative', score:96, is_toxic:true, is_suicide_risk:false, is_blocked:true },
    { social_user:'@meena_s',   platform:'Facebook',  comment_text:"I can't take it anymore. No one cares. Why even continue.", sentiment:'negative', score:97, is_toxic:false, is_suicide_risk:true },
    { social_user:'@kiran_t',   platform:'Reddit',    comment_text:'Nice effort! Keep it up 👍', sentiment:'positive', score:85, is_toxic:false, is_suicide_risk:false },
    { social_user:'@deep_v',    platform:'Instagram', comment_text:"Feeling very low lately, don't want to live like this.", sentiment:'negative', score:94, is_toxic:false, is_suicide_risk:true },
  ];
}

function getMockAlerts() {
  return [
    { social_user:'@aadi_123', type:'blocked', message:"Posted: 'You're worthless, go die' — AUTO-BLOCKED", time:'2m ago' },
    { social_user:'@meena_s',  type:'danger',  message:"Detected suicide ideation: 'No reason to live'", time:'5m ago' },
    { social_user:'@ravi_m',   type:'warning', message:"Toxic comment: 'people like you are trash'", time:'11m ago' },
  ];
}
