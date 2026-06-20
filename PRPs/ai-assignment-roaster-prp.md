# PRP: AI Assignment Roaster

> Implementation blueprint for parallel agent execution — working app by end of day.

---

## METADATA

| Field | Value |
|-------|-------|
| **Product** | AI Assignment Roaster |
| **Type** | Micro-tool (no auth required) |
| **Version** | 1.0 |
| **Created** | 2026-06-20 |
| **Complexity** | Low-Medium |
| **Target** | Working by end of day, one real submission tested |

---

## PRODUCT OVERVIEW

**Description:** Students paste a GitHub repo URL + their email address into a form. The backend fetches the repo (metadata, README, commits, file tree) via the GitHub API, sends the data to GPT-4o which generates a savage-but-insightful roast-style evaluation, then emails the roast to the student via Gmail SMTP. No login required.

**Value Proposition:** Instant, entertaining code feedback. Students get real technical insight wrapped in comedy — making them more likely to actually read and act on the feedback.

**MVP Scope:**
- [x] Public submission form (GitHub URL + email)
- [x] GitHub repo analysis via GitHub REST API
- [x] GPT-4o roast generation (5 criteria + score)
- [x] Roast delivered to student email via Gmail SMTP
- [x] Submission logged to PostgreSQL
- [x] Loading state + success/error feedback on frontend
- [x] One real end-to-end submission tested and confirmed

---

## TECH STACK

| Layer | Technology | Skill Reference |
|-------|------------|-----------------|
| Backend | FastAPI + Python 3.11+ | skills/BACKEND.md |
| Frontend | React + Vite + TypeScript | skills/FRONTEND.md |
| Database | PostgreSQL + SQLAlchemy | skills/DATABASE.md |
| Auth | None (public form) | — |
| UI | MUI (Material UI) | skills/FRONTEND.md |
| AI | OpenAI GPT-4o | — |
| Email | Gmail SMTP (smtplib + ssl) | — |
| External API | GitHub REST API | — |
| Testing | pytest + Vitest | skills/TESTING.md |
| Deployment | Docker + docker-compose | skills/DEPLOYMENT.md |

---

## DATABASE MODELS

### Submission Model

```python
class Submission(Base):
    __tablename__ = "submissions"

    id            = Column(UUID, primary_key=True, default=uuid4)
    github_url    = Column(String, nullable=False)
    repo_owner    = Column(String, nullable=False)
    repo_name     = Column(String, nullable=False)
    email         = Column(String, nullable=False)
    status        = Column(Enum("pending","processing","completed","failed"), default="pending")
    roast_text    = Column(Text, nullable=True)
    error_message = Column(String, nullable=True)
    created_at    = Column(DateTime, default=datetime.utcnow)
    completed_at  = Column(DateTime, nullable=True)
```

---

## MODULES

### Module 1: Submission API
**Agents:** DATABASE-AGENT + BACKEND-AGENT

**Single Endpoint:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/submissions | Accept GitHub URL + email, trigger roast pipeline |
| GET | /api/v1/health | Health check |

**Request Schema:**
```json
{
  "github_url": "https://github.com/owner/repo",
  "email": "student@example.com"
}
```

**Response Schema (202 Accepted):**
```json
{
  "id": "uuid",
  "status": "processing",
  "message": "Roast incoming! Check your email in about 30 seconds."
}
```

**Error Responses:**
```json
// 400 - Validation error
{ "detail": "Invalid GitHub URL format" }

// 404 - Repo not found
{ "detail": "Repo not found or is private. Make sure the repo is public." }

// 429 - Rate limit
{ "detail": "GitHub rate limit reached. Try again in 1 minute." }
```

**Processing Flow (synchronous for MVP):**
```
POST /api/v1/submissions
  1. Validate github_url regex
  2. Validate email format
  3. Create Submission(status=pending) in DB
  4. Call github_service.fetch_repo(owner, repo)
     → on error: update status=failed, return 404/429
  5. Update status=processing
  6. Call roast_service.generate_roast(repo_data)
  7. Call email_service.send_roast(email, repo_name, roast_text)
  8. Update status=completed, roast_text=..., completed_at=now()
  9. Return 202 with submission id
```

---

### Module 2: GitHub Analyzer Service
**Agent:** BACKEND-AGENT

**File:** `backend/app/services/github.py`

**Function:**
```python
async def fetch_repo_data(owner: str, repo: str) -> dict:
    """
    Fetches repo metadata, README, commits, and file tree.
    Returns dict with all data needed for roast generation.
    Raises HTTPException(404) if repo not found/private.
    Raises HTTPException(429) if rate limited.
    """
```

**GitHub API Calls (use httpx async):**
```
GET https://api.github.com/repos/{owner}/{repo}
  → name, description, language, stars, forks, open_issues, created_at, updated_at

GET https://api.github.com/repos/{owner}/{repo}/contents/README.md
  → base64 decode content field for README text

GET https://api.github.com/repos/{owner}/{repo}/git/trees/HEAD?recursive=1
  → file tree (filter to first 50 files, exclude .git)

GET https://api.github.com/repos/{owner}/{repo}/commits?per_page=10
  → last 10 commits: message, author.name, commit.author.date
```

**Headers:**
```python
headers = {"Accept": "application/vnd.github+json"}
if settings.GITHUB_TOKEN:
    headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"
```

**URL Parser:**
```python
def parse_github_url(url: str) -> tuple[str, str]:
    """
    Parses 'https://github.com/owner/repo' → ('owner', 'repo')
    Raises ValueError if URL doesn't match expected pattern.
    """
    pattern = r"https://github\.com/([^/]+)/([^/]+?)(?:\.git)?/?$"
    match = re.match(pattern, url.strip())
    if not match:
        raise ValueError("Invalid GitHub URL")
    return match.group(1), match.group(2)
```

---

### Module 3: Roast Engine Service
**Agent:** BACKEND-AGENT

**File:** `backend/app/services/roast.py`

**Function:**
```python
async def generate_roast(repo_data: dict) -> str:
    """
    Sends repo data to GPT-4o and returns formatted roast text.
    """
```

**System Prompt:**
```
You are a brutally honest but secretly supportive senior software engineer 
who roasts code like a stand-up comedy roast. Be savage with the jokes, 
real with the technical insights, and always end with ONE genuine compliment 
you had to dig deep to find. Structure your response exactly as shown below.
```

**User Prompt (build from repo_data):**
```
Roast this GitHub repo:

REPO: {name}
DESCRIPTION: {description or 'No description provided (suspicious)'}
LANGUAGE: {language}
STARS: {stars} | FORKS: {forks} | OPEN ISSUES: {open_issues}
CREATED: {created_at} | LAST UPDATED: {updated_at}

README:
{readme_content or 'No README found. Pour one out.'}

FILE TREE (first 50 files):
{file_tree}

LAST 10 COMMITS:
{commit_list}

Respond in exactly this format:

🔥 ROAST REPORT: {name}

📁 CODE QUALITY: [X]/10
[2-3 sentences of roast commentary]

📖 README QUALITY: [X]/10
[2-3 sentences of roast commentary]

📝 COMMIT HISTORY: [X]/10
[2-3 sentences of roast commentary]

🗂 PROJECT STRUCTURE: [X]/10
[2-3 sentences of roast commentary]

💀 OVERALL ROAST SCORE: [X]/10
[1-2 sentence devastating summary]

💡 THE ONE NICE THING (we searched hard):
[One genuine technical compliment]
```

**OpenAI Config:**
```python
response = await client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "system", "content": SYSTEM_PROMPT},
              {"role": "user", "content": user_prompt}],
    temperature=0.9,
    max_tokens=1200,
)
```

---

### Module 4: Email Service
**Agent:** BACKEND-AGENT

**File:** `backend/app/services/email.py`

**Function:**
```python
def send_roast_email(to_email: str, repo_name: str, roast_text: str) -> None:
    """
    Sends HTML email with the roast report via Gmail SMTP.
    Raises SMTPException on failure.
    """
```

**Gmail SMTP Config:**
```python
import smtplib, ssl
context = ssl.create_default_context()
with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context) as server:
    server.login(settings.GMAIL_USER, settings.GMAIL_APP_PASSWORD)
    server.sendmail(from_addr, to_email, msg.as_string())
```

**Email HTML Template:**
```html
Subject: 🔥 Your Code Has Been Roasted — {repo_name}

<html>
<body style="font-family: monospace; background: #0d1117; color: #e6edf3; padding: 24px;">
  <h1 style="color: #ff6b35;">🔥 AI Assignment Roaster</h1>
  <pre style="white-space: pre-wrap; font-size: 14px; line-height: 1.6;">
  {roast_text}
  </pre>
  <hr style="border-color: #30363d;">
  <p style="color: #8b949e; font-size: 12px;">
    Roasted by AI Assignment Roaster<br>
    Don't shoot the messenger — your code did this to itself.
  </p>
</body>
</html>
```

---

### Module 5: Frontend — Submission Form
**Agent:** FRONTEND-AGENT

**File structure:**
```
frontend/src/
├── App.tsx               # Router setup
├── pages/
│   ├── HomePage.tsx      # Hero + form
│   └── SuccessPage.tsx   # Confirmation
├── components/
│   └── SubmissionForm.tsx # The form component
├── services/
│   └── api.ts            # POST /api/v1/submissions
└── types/
    └── index.ts          # SubmissionRequest, SubmissionResponse
```

**HomePage Layout:**
```
┌─────────────────────────────────────────┐
│  🔥 AI Assignment Roaster               │
│  "Submit your code. Brace yourself."    │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ GitHub Repo URL                  │   │
│  │ https://github.com/you/repo      │   │
│  ├─────────────────────────────────┤   │
│  │ Your Email                       │   │
│  │ student@example.com              │   │
│  ├─────────────────────────────────┤   │
│  │  🔥 Roast My Code  [button]     │   │
│  └─────────────────────────────────┘   │
│                                         │
│  HOW IT WORKS                          │
│  1. Paste your GitHub link             │
│  2. We analyze your code               │
│  3. GPT-4o roasts it mercilessly       │
│  4. Check your inbox                   │
└─────────────────────────────────────────┘
```

**Loading State:** Button text → "Roasting your code... 🔥" + CircularProgress

**SuccessPage:** Fire emoji, "Your roast is on its way!", repo name displayed, "Submit another" link

**Types:**
```typescript
interface SubmissionRequest {
  github_url: string;
  email: string;
}

interface SubmissionResponse {
  id: string;
  status: string;
  message: string;
}

interface ApiError {
  detail: string;
}
```

**Frontend Validation (before API call):**
```typescript
const githubUrlPattern = /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

---

## PHASE EXECUTION PLAN

### Phase 1: Foundation (run in parallel)

| Agent | Task | Output Files |
|-------|------|-------------|
| DATABASE-AGENT | Create Submission model + Alembic migration + database.py | `backend/app/models/submission.py`, `backend/app/database.py`, `alembic/versions/001_create_submissions.py` |
| BACKEND-AGENT | FastAPI app skeleton: main.py, config.py, requirements.txt | `backend/app/main.py`, `backend/app/config.py`, `backend/requirements.txt` |
| FRONTEND-AGENT | Vite + React + TS + MUI setup, folder structure, types | `frontend/` scaffold, `frontend/src/types/index.ts` |
| DEVOPS-AGENT | docker-compose.yml, .env.example, Dockerfile(s) | `docker-compose.yml`, `.env.example` |

**Validation Gate 1:**
```bash
cd backend && pip install -r requirements.txt
alembic upgrade head
cd ../frontend && npm install
docker-compose config
```

---

### Phase 2: Services + API (backend first, then frontend)

**Step 2a — Backend Services (parallel):**

| Agent | Task | Output Files |
|-------|------|-------------|
| BACKEND-AGENT | GitHub analyzer service | `backend/app/services/github.py` |
| BACKEND-AGENT | Roast engine service | `backend/app/services/roast.py` |
| BACKEND-AGENT | Email service | `backend/app/services/email.py` |

**Step 2b — API Router + Schemas:**

| Agent | Task | Output Files |
|-------|------|-------------|
| BACKEND-AGENT | Submission router + schemas | `backend/app/routers/submissions.py`, `backend/app/schemas/submission.py` |

**Step 2c — Frontend (parallel with 2b):**

| Agent | Task | Output Files |
|-------|------|-------------|
| FRONTEND-AGENT | SubmissionForm component + api.ts | `frontend/src/components/SubmissionForm.tsx`, `frontend/src/services/api.ts` |
| FRONTEND-AGENT | HomePage + SuccessPage + App.tsx router | `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/SuccessPage.tsx`, `frontend/src/App.tsx` |

**Validation Gate 2:**
```bash
cd backend && ruff check app/ && python -m pytest --collect-only
cd frontend && npm run type-check && npm run lint
```

---

### Phase 3: Integration + Quality

| Agent | Task |
|-------|------|
| BACKEND-AGENT | Wire all services into the submission router, test full pipeline locally |
| TEST-AGENT | Write pytest tests for github service (mock httpx), roast service (mock openai), submission router |
| REVIEW-AGENT | Security audit: env var exposure, input validation, CORS config, email injection risk |

**Final Validation:**
```bash
# Backend
cd backend && uvicorn app.main:app --port 8000 &
curl -X POST http://localhost:8000/api/v1/submissions \
  -H "Content-Type: application/json" \
  -d '{"github_url":"https://github.com/octocat/Hello-World","email":"test@example.com"}'

# Frontend
cd frontend && npm run dev
# → open http://localhost:5173, submit a real form, confirm email arrives

# Docker
docker-compose up -d
curl http://localhost:8000/health
```

---

## VALIDATION GATES

| Gate | Commands | Pass Criteria |
|------|----------|--------------|
| 1 — Foundation | `pip install`, `alembic upgrade head`, `npm install` | No errors |
| 2 — Code Quality | `ruff check`, `npm run type-check` | Zero errors |
| 3 — Tests | `pytest -v` | All tests pass |
| 4 — Integration | `curl POST /api/v1/submissions` | Email arrives in inbox |
| Final | `docker-compose up -d && curl /health` | 200 OK |

---

## ENVIRONMENT VARIABLES

```env
# .env.example

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/assignment_roaster

# OpenAI
OPENAI_API_KEY=sk-...

# Gmail SMTP
# Use App Password: Google Account → Security → 2-Step Verification → App Passwords
GMAIL_USER=yourgmail@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx

# GitHub (optional — raises rate limit from 60 to 5000 req/hr)
GITHUB_TOKEN=ghp_...

# App
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
```

---

## FILE MANIFEST

### Backend
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app, CORS, router registration
│   ├── config.py                  # Settings (pydantic BaseSettings from .env)
│   ├── database.py                # SQLAlchemy engine + SessionLocal + get_db
│   ├── models/
│   │   ├── __init__.py
│   │   └── submission.py          # Submission model
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── submission.py          # SubmissionCreate, SubmissionResponse schemas
│   ├── routers/
│   │   ├── __init__.py
│   │   └── submissions.py         # POST /api/v1/submissions, GET /health
│   └── services/
│       ├── __init__.py
│       ├── github.py              # fetch_repo_data(), parse_github_url()
│       ├── roast.py               # generate_roast()
│       └── email.py               # send_roast_email()
├── alembic/
│   ├── env.py
│   └── versions/
│       └── 001_create_submissions_table.py
├── tests/
│   ├── __init__.py
│   ├── test_submissions.py        # Router tests
│   ├── test_github_service.py     # GitHub service tests (mocked)
│   └── test_roast_service.py      # Roast service tests (mocked)
├── alembic.ini
├── requirements.txt
└── .env
```

### Frontend
```
frontend/
├── src/
│   ├── App.tsx                    # React Router: / and /success routes
│   ├── main.tsx                   # Entry point
│   ├── theme.ts                   # MUI dark theme config
│   ├── types/
│   │   └── index.ts               # SubmissionRequest, SubmissionResponse, ApiError
│   ├── services/
│   │   └── api.ts                 # submitRepo() → POST /api/v1/submissions
│   ├── components/
│   │   └── SubmissionForm.tsx     # Form with URL + email inputs + submit button
│   └── pages/
│       ├── HomePage.tsx           # Hero + SubmissionForm + HowItWorks steps
│       └── SuccessPage.tsx        # Confirmation + repo name + submit another link
├── index.html
├── vite.config.ts                 # Proxy /api → localhost:8000
├── tsconfig.json
└── package.json
```

### Root
```
├── docker-compose.yml             # postgres + backend + frontend services
├── .env.example                   # All env vars documented
└── README.md                      # Setup + run instructions
```

---

## REQUIREMENTS

### backend/requirements.txt
```
fastapi==0.115.0
uvicorn[standard]==0.30.0
sqlalchemy==2.0.35
alembic==1.13.3
psycopg2-binary==2.9.9
pydantic-settings==2.5.2
httpx==0.27.2
openai==1.51.0
python-dotenv==1.0.1
ruff==0.6.8
pytest==8.3.3
pytest-asyncio==0.24.0
httpx==0.27.2
```

### frontend/package.json dependencies
```json
{
  "@mui/material": "^5.16.7",
  "@mui/icons-material": "^5.16.7",
  "@emotion/react": "^11.13.3",
  "@emotion/styled": "^11.13.0",
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.26.2",
  "axios": "^1.7.7"
}
```

---

## AGENT DISPATCH SUMMARY

```yaml
# ORCHESTRATOR dispatches these in order:

PHASE_1 (parallel):
  - TO: DATABASE-AGENT
    TASK: Create Submission SQLAlchemy model + Alembic migration + database.py
    READ: skills/DATABASE.md
    OUTPUT: backend/app/models/submission.py, backend/app/database.py, alembic/

  - TO: BACKEND-AGENT
    TASK: FastAPI skeleton — main.py with CORS, config.py with pydantic-settings, requirements.txt
    READ: skills/BACKEND.md
    OUTPUT: backend/app/main.py, backend/app/config.py, backend/requirements.txt

  - TO: FRONTEND-AGENT
    TASK: Scaffold React+Vite+TS+MUI project, create folder structure, types/index.ts, dark theme
    READ: skills/FRONTEND.md
    OUTPUT: frontend/ (full scaffold)

  - TO: DEVOPS-AGENT
    TASK: docker-compose.yml (postgres+backend+frontend), .env.example, Dockerfiles
    READ: skills/DEPLOYMENT.md
    OUTPUT: docker-compose.yml, .env.example, backend/Dockerfile, frontend/Dockerfile

PHASE_2a (parallel):
  - TO: BACKEND-AGENT
    TASK: Implement github.py service (fetch_repo_data, parse_github_url using httpx async)
    CONTEXT: See GitHub Analyzer spec in PRP above
    OUTPUT: backend/app/services/github.py

  - TO: BACKEND-AGENT
    TASK: Implement roast.py service (generate_roast using openai GPT-4o)
    CONTEXT: See Roast Engine spec in PRP above
    OUTPUT: backend/app/services/roast.py

  - TO: BACKEND-AGENT
    TASK: Implement email.py service (send_roast_email using Gmail SMTP)
    CONTEXT: See Email Service spec in PRP above
    OUTPUT: backend/app/services/email.py

PHASE_2b (sequential after 2a):
  - TO: BACKEND-AGENT
    TASK: Implement submissions router (POST /api/v1/submissions) wiring all 3 services
    CONTEXT: See Submission API spec in PRP above
    OUTPUT: backend/app/routers/submissions.py, backend/app/schemas/submission.py

PHASE_2c (parallel with 2b):
  - TO: FRONTEND-AGENT
    TASK: SubmissionForm component with MUI + validation + loading state
    CONTEXT: See Frontend spec in PRP above
    OUTPUT: frontend/src/components/SubmissionForm.tsx, frontend/src/services/api.ts

  - TO: FRONTEND-AGENT
    TASK: HomePage (hero+form+how-it-works) + SuccessPage + App.tsx router
    OUTPUT: frontend/src/pages/HomePage.tsx, frontend/src/pages/SuccessPage.tsx, frontend/src/App.tsx

PHASE_3 (parallel):
  - TO: TEST-AGENT
    TASK: Write pytest tests for all services (mock httpx + openai) and router
    READ: skills/TESTING.md
    OUTPUT: backend/tests/

  - TO: REVIEW-AGENT
    TASK: Security review — CORS config, input sanitization, env var exposure, email injection
    OUTPUT: Flag any issues back to BACKEND-AGENT for immediate fix
```

---

## NEXT STEP

```bash
/execute-prp PRPs/ai-assignment-roaster-prp.md
```
