# CLAUDE.md - AI Assignment Roaster Project Rules

> Rules Claude follows in every conversation for this project.

---

## Project Overview

**Name:** AI Assignment Roaster
**Description:** Students submit a GitHub repo URL and receive an AI-powered roast-style code evaluation to their email. No login required.
**Tech Stack:**
- Backend: FastAPI + Python 3.11+
- Frontend: React + Vite + TypeScript
- Database: PostgreSQL + SQLAlchemy
- Auth: None (public form, no login required for MVP)
- UI: MUI (Material UI)
- AI: OpenAI GPT-4o
- Email: Gmail SMTP (smtplib + ssl)
- External: GitHub REST API

---

## Project Structure

```
assignment-roaster/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app + CORS
│   │   ├── config.py         # Settings from env vars
│   │   ├── database.py       # SQLAlchemy session
│   │   ├── models/
│   │   │   └── submission.py # Submission model
│   │   ├── schemas/
│   │   │   └── submission.py # Pydantic request/response schemas
│   │   ├── routers/
│   │   │   └── submissions.py # POST /api/v1/submissions
│   │   └── services/
│   │       ├── github.py     # GitHub API fetcher
│   │       ├── roast.py      # GPT-4o roast generator
│   │       └── email.py      # Gmail SMTP sender
│   ├── alembic/
│   ├── tests/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── SubmissionForm.tsx
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   └── SuccessPage.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   └── .env
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Code Standards

### Python (Backend)
```python
# ALWAYS use type hints
async def analyze_repo(github_url: str) -> dict:
    pass

# ALWAYS use logging, never print()
import logging
logger = logging.getLogger(__name__)
logger.info("Processing submission: %s", github_url)

# ALWAYS use async for I/O (httpx, not requests)
import httpx
async with httpx.AsyncClient() as client:
    response = await client.get(url)
```

### TypeScript (Frontend)
```typescript
// ALWAYS define interfaces — no any types
interface SubmissionRequest {
  github_url: string;
  email: string;
}

interface SubmissionResponse {
  id: string;
  status: string;
  message: string;
}

// ALWAYS handle errors in async calls
const submitForm = async (data: SubmissionRequest): Promise<SubmissionResponse> => {
  const response = await fetch('/api/v1/submissions', { ... });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
};
```

---

## Forbidden Patterns

### Backend
- `print()` — use `logging`
- `requests` library — use `httpx` (async)
- Hardcoded API keys — use `config.py` + env vars
- Synchronous DB calls inside async endpoints — use `asyncio.to_thread` or async SQLAlchemy

### Frontend
- `any` type — define interfaces
- `console.log` in production — use proper error boundaries
- Inline styles — use MUI `sx` prop or `styled()`
- Unhandled promise rejections — always `.catch()` or `try/catch`

---

## Module-Specific Rules

### GitHub Analyzer
- Always parse owner/repo from URL with regex before making API calls
- Always check HTTP status code before accessing response data
- If README is missing, proceed — note absence in roast context
- Use `GITHUB_TOKEN` env var if set (higher rate limits)

### Roast Engine
- GPT-4o temperature must be 0.9 for creative output
- Always structure output with the 5 roast criteria sections
- Always end with one genuine compliment (non-negotiable)
- Max tokens: 1500 (keeps email readable)

### Email Service
- Use Gmail App Password, never regular Gmail password
- Always include plain text fallback alongside HTML
- Subject line must include repo name
- Log success/failure — update Submission.status accordingly

### Database
- Submission.status must be one of: `pending`, `processing`, `completed`, `failed`
- Always set `completed_at` when status changes to completed or failed
- UUID primary key (not integer)

---

## API Conventions

- All endpoints: `/api/v1/`
- Single endpoint for MVP: `POST /api/v1/submissions`
- Response format:
  ```json
  { "id": "uuid", "status": "processing", "message": "Roast incoming! Check your email." }
  ```
- Error format:
  ```json
  { "detail": "Repo not found or is private" }
  ```
- HTTP status codes:
  - 202: Accepted (submission received, processing)
  - 400: Bad request (invalid URL/email)
  - 404: GitHub repo not found
  - 429: Rate limited
  - 500: Internal error

---

## CORS Configuration

```python
# In main.py — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)
```

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/assignment_roaster

# OpenAI
OPENAI_API_KEY=sk-...

# Gmail SMTP
GMAIL_USER=yourgmail@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx

# GitHub (optional)
GITHUB_TOKEN=ghp_...

# App
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
```

---

## Development Commands

```bash
# Backend
cd backend
pip install -r requirements.txt
cp .env.example .env   # then fill in values
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
cp .env.example .env
npm run dev

# Docker (full stack)
docker-compose up -d

# Test
cd backend && pytest
cd frontend && npm run type-check
```

---

## Commit Message Format

```
feat(submissions): add GitHub URL validation
fix(email): handle Gmail SMTP auth error
feat(roast): improve GPT-4o prompt for funnier output
feat(frontend): add loading spinner during roast processing
```

---

## Skills Reference

| Task | Skill |
|------|-------|
| Database models | skills/DATABASE.md |
| API + services | skills/BACKEND.md |
| React + MUI | skills/FRONTEND.md |
| Testing | skills/TESTING.md |
| Docker | skills/DEPLOYMENT.md |

---

## Agent Coordination

| Agent | Role |
|-------|------|
| DATABASE-AGENT | Submission model + Alembic migration |
| BACKEND-AGENT | GitHub service + Roast service + Email service + Router |
| FRONTEND-AGENT | SubmissionForm + HomePage + SuccessPage |
| DEVOPS-AGENT | docker-compose + .env.example + README |
