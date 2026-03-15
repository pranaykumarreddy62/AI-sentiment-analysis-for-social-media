// ============================================================
//  js/sentiment.js  —  Client-side Sentiment Engine (fallback)
// ============================================================

const SentimentEngine = (() => {

  const TOXIC_WORDS = [
    "idiot","stupid","hate","die","kill","loser","worthless","ugly","dumb",
    "shut up","pathetic","disgusting","moron","useless","trash","garbage",
    "go die","kms","end it","you suck","nobody likes you","get lost","freak","retard"
  ];

  const SUICIDE_PATTERNS = [
    "want to die","don't want to live","end my life","kms","kill myself",
    "no reason to live","everyone hates me","better off dead",
    "can't take it anymore","give up on life","wish i was dead",
    "no point living","tired of living","nobody would miss me","goodbye forever"
  ];

  const POSITIVE_WORDS = [
    "love","great","awesome","amazing","wonderful","excellent","fantastic",
    "good","nice","beautiful","happy","joy","blessed","inspiring","kind",
    "helpful","brilliant","best","perfect","thanks","appreciate","proud",
    "well done","congratulations","support","care","grateful","nice"
  ];

  function isAadiPattern(username) {
    return username.toLowerCase().replace('@','').startsWith('aadi');
  }

  function analyze(social_user, comment_text, platform) {
    const lower = comment_text.toLowerCase();

    // Suicide risk (highest priority)
    const suicideMatch = SUICIDE_PATTERNS.find(p => lower.includes(p));
    if (suicideMatch) {
      return {
        success: true,
        sentiment: 'negative',
        score: 96,
        isToxic: false,
        isSuicideRisk: true,
        autoBlocked: false,
        warningMessageSent: true,
        tags: ['⚠️ Suicide Risk', '🔴 Crisis Detected', '🆘 Immediate Action'],
        explanation: `Detected self-harm/suicide pattern: "${suicideMatch}". Immediate crisis intervention required.`
      };
    }

    // Toxic
    const toxicMatch = TOXIC_WORDS.find(w => lower.includes(w));
    if (toxicMatch) {
      const autoBlocked = isAadiPattern(social_user);
      return {
        success: true,
        sentiment: 'negative',
        score: 78 + Math.floor(Math.random() * 18),
        isToxic: true,
        isSuicideRisk: false,
        autoBlocked,
        warningMessageSent: true,
        tags: ['🚫 Toxic', '⚠️ Harmful', '📛 Violation'],
        explanation: `Detected toxic language: "${toxicMatch}". Violates community guidelines.${autoBlocked ? ' User AUTO-BLOCKED (Aadi rule).' : ''}`
      };
    }

    // Positive / Negative scoring
    const words = lower.split(/\s+/);
    let pos = 0, neg = 0;
    words.forEach((w, i) => {
      const negated = i > 0 && ["not","never","no","don't","doesn't","isn't","can't"].includes(words[i-1]);
      if (POSITIVE_WORDS.includes(w)) negated ? neg++ : pos++;
    });

    if (pos === 0 && neg === 0) {
      return { success: true, sentiment: 'neutral', score: 55 + Math.floor(Math.random()*10), isToxic: false, isSuicideRisk: false, autoBlocked: false, warningMessageSent: false, tags: ['😐 Neutral','✅ Safe'], explanation: 'No strong sentiment detected. Comment appears neutral.' };
    }
    if (pos >= neg) {
      return { success: true, sentiment: 'positive', score: 72 + Math.min(pos*5,24), isToxic: false, isSuicideRisk: false, autoBlocked: false, warningMessageSent: false, tags: ['😊 Positive','✅ Safe','💚 Community Friendly'], explanation: 'Positive sentiment. Safe for the community.' };
    }
    return { success: true, sentiment: 'negative', score: 62 + Math.min(neg*5,28), isToxic: false, isSuicideRisk: false, autoBlocked: false, warningMessageSent: false, tags: ['😠 Negative','⚠️ Monitor'], explanation: 'Negative sentiment detected. Monitor for escalation.' };
  }

  return { analyze, isAadiPattern };
})();
