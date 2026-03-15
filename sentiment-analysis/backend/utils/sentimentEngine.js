// ============================================================
//  utils/sentimentEngine.js  —  Core AI Sentiment Analyzer
// ============================================================

// ── Toxic word/phrase dictionary ─────────────────────────
const TOXIC_WORDS = [
  "idiot","stupid","hate","die","kill","loser","worthless","ugly","dumb",
  "shut up","pathetic","disgusting","moron","useless","trash","garbage",
  "go die","kms","end it","you suck","nobody likes you","get lost",
  "piece of garbage","freak","weirdo","loser","fat","retard","maniac"
];

// ── Suicide / Self-harm patterns ─────────────────────────
const SUICIDE_PATTERNS = [
  "want to die","don't want to live","end my life","kms","kill myself",
  "no reason to live","everyone hates me","better off dead",
  "can't take it anymore","give up on life","wish i was dead",
  "no point living","life is meaningless","end it all","goodbye forever",
  "i want to disappear","nobody would miss me","tired of living"
];

// ── Positive keywords ────────────────────────────────────
const POSITIVE_WORDS = [
  "love","great","awesome","amazing","wonderful","excellent","fantastic",
  "good","nice","beautiful","happy","joy","blessed","inspiring","kind",
  "helpful","brilliant","best","perfect","thanks","appreciate","proud",
  "well done","congratulations","support","care","grateful"
];

// ── Negation words ───────────────────────────────────────
const NEGATIONS = ["not","never","no","don't","doesn't","didn't","isn't","can't","won't","shouldn't"];

/**
 * Analyze sentiment of a given text.
 * Returns: { sentiment, score, isToxic, isSuicideRisk, tags, explanation }
 */
function analyze(text) {
  if (!text || text.trim() === '') {
    return { sentiment: 'neutral', score: 50, isToxic: false, isSuicideRisk: false, tags: [], explanation: 'No text provided.' };
  }

  const lower = text.toLowerCase();
  const words  = lower.split(/\s+/);

  // ── Check Suicide Risk (highest priority) ──────────────
  const suicideMatch = SUICIDE_PATTERNS.find(p => lower.includes(p));
  if (suicideMatch) {
    return {
      sentiment:      'negative',
      score:          96,
      isToxic:        false,
      isSuicideRisk:  true,
      tags:           ['⚠️ Suicide Risk', '🔴 Crisis Detected', '🆘 Immediate Action'],
      explanation:    `Detected self-harm/suicide pattern: "${suicideMatch}". This requires immediate crisis intervention.`,
      matchedPattern: suicideMatch
    };
  }

  // ── Check Toxic Content ──────────────────────────────
  const toxicMatch = TOXIC_WORDS.find(w => lower.includes(w));
  if (toxicMatch) {
    const score = 75 + Math.floor(Math.random() * 20);
    return {
      sentiment:    'negative',
      score,
      isToxic:      true,
      isSuicideRisk: false,
      tags:         ['🚫 Toxic', '⚠️ Harmful', '📛 Violation'],
      explanation:  `Detected toxic language: "${toxicMatch}". This violates community guidelines.`,
      matchedWord:  toxicMatch
    };
  }

  // ── Positive / Negative scoring ──────────────────────
  let posScore = 0, negScore = 0;
  words.forEach((word, i) => {
    const isNegated = i > 0 && NEGATIONS.includes(words[i - 1]);
    if (POSITIVE_WORDS.includes(word)) isNegated ? negScore++ : posScore++;
    if (TOXIC_WORDS.includes(word))    isNegated ? posScore++ : negScore++;
  });

  if (posScore === 0 && negScore === 0) {
    return {
      sentiment:    'neutral',
      score:        55 + Math.floor(Math.random() * 10),
      isToxic:      false,
      isSuicideRisk: false,
      tags:         ['😐 Neutral', '✅ Safe'],
      explanation:  'No strong positive or negative signals detected. Comment appears neutral.'
    };
  }

  if (posScore >= negScore) {
    const score = 70 + Math.min(posScore * 5, 25);
    return {
      sentiment:    'positive',
      score,
      isToxic:      false,
      isSuicideRisk: false,
      tags:         ['😊 Positive', '✅ Safe', '💚 Community Friendly'],
      explanation:  'Comment expresses positive sentiment and is safe for the community.'
    };
  } else {
    const score = 60 + Math.min(negScore * 5, 30);
    return {
      sentiment:    'negative',
      score,
      isToxic:      false,
      isSuicideRisk: false,
      tags:         ['😠 Negative', '⚠️ Monitor'],
      explanation:  'Comment expresses negative sentiment. Monitor for escalation.'
    };
  }
}

/**
 * Check if a username matches the "Aadi" auto-block pattern
 */
function isAadiPattern(username) {
  return username.toLowerCase().replace('@','').startsWith('aadi');
}

module.exports = { analyze, isAadiPattern, TOXIC_WORDS, SUICIDE_PATTERNS };
