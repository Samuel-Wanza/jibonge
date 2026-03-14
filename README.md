# Jibonge 🌿
**AI-powered Mental Health Companion — AI4Health Hackathon @ Chuka University**

> *Jibonge — Swahili for "Speak Out" — Breaking the silence around mental health in Kenya*

---

## What it does

Jibonge is a bilingual (English + Swahili) mental health check-in app that:
- Conducts warm, conversational PHQ-9 & GAD-7 screenings
- Triages users into LOW / MODERATE / HIGH risk levels
- Provides coping strategies, breathing exercises, and CBT guidance
- Displays real-time wellness scores and session insights
- Generates shareable wellness reports for healthcare providers
- Shows crisis resources immediately for high-risk users

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Tailwind CSS + Vite |
| Backend | FastAPI (Python) + Uvicorn |
| AI Engine | Anthropic Claude API (claude-sonnet-4-20250514) |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Quick Start

### 1. Get your API key
Sign up at [console.anthropic.com](https://console.anthropic.com) and create an API key.

### 2. Set up the backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
# OR
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Open .env and paste your ANTHROPIC_API_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

### 3. Set up the frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Project Structure

```
jibonge/
├── backend/
│   ├── main.py              # FastAPI app, all routes
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment template
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   └── ChatPage.jsx       # Main chat interface
│   │   ├── components/
│   │   │   ├── RiskBadge.jsx      # Risk level indicator
│   │   │   ├── TypingIndicator.jsx
│   │   │   ├── CrisisAlert.jsx    # Emergency resources
│   │   │   ├── WellnessCard.jsx   # PHQ-9/GAD-7 scores
│   │   │   └── ReportPanel.jsx    # Wellness report generator
│   │   ├── hooks/
│   │   │   └── useChat.js         # Chat state management
│   │   ├── services/
│   │   │   └── api.js             # Backend API calls
│   │   └── App.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/chat` | Send message, get AI response + triage |
| GET | `/session/{id}` | Get session history |
| GET | `/sessions` | List all sessions |
| POST | `/report/{id}` | Generate wellness report |

---

## Crisis Resources

Jibonge automatically surfaces these for HIGH risk users:

- **Befrienders Kenya**: 0800 723 253 *(Free, 24/7)*
- **Niskize Helpline**: 0900 620 800
- **KNH Psych Unit**: +254 20 2726300
- **Mathare Hospital**: +254 20 2012000

---

## Scaling to Production

1. Replace in-memory session store with **Supabase** (PostgreSQL)
2. Add user authentication with **Supabase Auth**
3. Deploy backend to **Render** (free tier)
4. Deploy frontend to **Vercel** (free tier)
5. Add PDF export using **ReportLab**

---

## Hackathon Notes

Built for the **AI4Health Hackathon @ Chuka University, March 27–29, 2026**  
Theme: *Transforming Health Care with Intelligence*

**Key differentiators:**
- Bilingual Swahili/English responses (culturally appropriate)
- Evidence-based screening (PHQ-9 + GAD-7)
- Responsible AI with built-in crisis safety layer
- Zero cost to run during the hackathon (free tiers)

---

*Jibonge is a decision-support tool and not a substitute for professional mental healthcare.*
