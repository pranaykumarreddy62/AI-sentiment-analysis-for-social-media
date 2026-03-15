# 🔍 Sentiment Analysis for Social Media

An AI-powered full-stack web application that analyzes social media comments for toxic content, suicide risk patterns, auto-blocks harmful users, and sends automated warning messages.

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🔍 Real-time Sentiment Analysis | Detects Positive / Negative / Neutral sentiment instantly |
| 🚫 Toxic Comment Detection | Flags harmful, abusive, and hateful language |
| ⚠️ Suicide Risk Detection | Identifies crisis-level patterns in comments |
| 🔒 Auto-Block (Aadi Rule) | Auto-blocks users matching the "Aadi" pattern on bad comments |
| 📩 Auto Warning Messages | Sends automated warning to offending user's ID |
| 📊 Analytics Dashboard | Platform breakdown, toxic user rankings, trends |
| 🌐 Multi-Platform Support | Twitter/X, Instagram, Facebook, YouTube, Reddit |
| 🆘 Crisis Resources | Footer shows Indian suicide prevention helplines |

---

## 📁 Project Structure

```
sentiment-analysis/
├── backend/
│   ├── server.js                  # Express server entry point
│   ├── routes/
│   │   ├── auth.js                # Login / Register
│   │   ├── comments.js            # Comment analysis + CRUD
│   │   ├── alerts.js              # Alert management
│   │   ├── blocks.js              # Block / Unblock users
│   │   ├── messages.js            # Warning messages
│   │   ├── analytics.js           # Stats & reports
│   │   └── users.js               # User management
│   └── utils/
│       ├── database.js            # SQLite setup & schema
│       └── sentimentEngine.js     # Core AI sentiment logic
│
├── frontend/
│   ├── index.html                 # Main dashboard
│   ├── css/
│   │   └── style.css              # Full stylesheet
│   ├── js/
│   │   ├── api.js                 # API communication layer
│   │   ├── sentiment.js           # Client-side fallback engine
│   │   ├── ui.js                  # DOM rendering helpers
│   │   └── app.js                 # Main app controller
│   └── pages/
│       ├── analytics.html         # Analytics page
│       ├── alerts.html            # Alerts page
│       ├── blocked.html           # Blocked users page
│       └── messages.html          # Messages log page
│
├── database/                      # SQLite DB (auto-created)
├── config/                        # Config files
├── docs/                          # Documentation
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Setup & Run

### Prerequisites
- Node.js v18+  
  > **Note:** Node.js v18+ is required due to usage of native fetch API and other modern features. If you are using an older version, please upgrade to ensure compatibility.
- npm

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env as needed
```

### 3. Start the server
```bash
# Production
npm start

# Development (auto-restart)
npm run dev
```

### 4. Open in browser
```
http://localhost:5000
```

---

## 🔌 API Endpoints

### Comments
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/comments/analyze` | Analyze a comment |
| GET | `/api/comments` | List all comments |
| GET | `/api/comments/stats` | Get comment statistics |
| DELETE | `/api/comments/:id` | Delete a comment |

### Blocks
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/blocks` | List blocked users |
| POST | `/api/blocks` | Block a user |
| DELETE | `/api/blocks/:user` | Unblock a user |

### Alerts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/alerts` | List all alerts |
| PATCH | `/api/alerts/:id/resolve` | Resolve an alert |
| DELETE | `/api/alerts/:id` | Delete alert |

### Messages
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/messages` | List sent messages |
| POST | `/api/messages` | Send a warning message |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/overview` | Overall stats |
| GET | `/api/analytics/by-platform` | Per-platform breakdown |
| GET | `/api/analytics/top-toxic-users` | Top offenders |
| GET | `/api/analytics/timeline` | Daily trend |

---

## 🛡️ Safety Features

### Suicide Risk Detection
Patterns detected include:
- "want to die", "end my life", "kill myself"
- "no reason to live", "better off dead"
- "nobody would miss me", "goodbye forever"

When detected:
1. Comment is flagged with **Crisis Detected** tag
2. Alert raised for moderators
3. Automated support message sent to user with helpline numbers

### Auto-Block (Aadi Rule)
Any user whose ID starts with "aadi" (case-insensitive) who posts a toxic comment is **automatically blocked** without moderator intervention.

### Warning Messages
Every toxic or crisis comment triggers an automatic warning message sent to the offending user's ID.

---

## 🆘 Crisis Helplines (India)
- **iCall (TISS):** 9152987821
- **Vandrevala Foundation:** 1860-2662-345
- **Snehi:** 044-24640050

---

## 📄 License
MIT © 2025 SentimentAI Project
