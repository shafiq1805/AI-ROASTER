# INITIAL.md - AI Assignment Roaster Product Definition

> Students submit a GitHub repo link and instantly receive an AI-powered, roast-style code evaluation to their email.

---

## PRODUCT

### Name
AI Assignment Roaster

### Description
A single-page web app where students paste their GitHub assignment URL and email address, click submit, and within seconds receive a brutally honest, roast-style evaluation of their code delivered to their inbox. No accounts. No friction. Just pain.

### Target User
Students and professionals who want blunt, entertaining feedback on their GitHub assignments and projects.

### Type
- [x] Micro-tool (no login required for MVP)

---

## TECH STACK

| Layer | Choice |
|-------|--------|
| Backend | FastAPI + Python 3.11+ |
| Frontend | React + Vite + TypeScript |
| Database | PostgreSQL + SQLAlchemy |
| Auth | None (public form, no login required) |
| UI | MUI (Material UI) |
| AI | OpenAI GPT-4o |
| Email | Gmail SMTP (smtplib + ssl) |
| External API | GitHub REST API |

---

## MODULES

### Module 1: Submission Form (Frontend)

**Description:** Single-page form where students enter their GitHub repo URL and email.

**Fields:**
- `github_url` — full GitHub repo URL (https://github.com/owner/repo)
- `email` — student's email address to receive roast

**Validation:**
- GitHub URL must match pattern: `https://github.com/{owner}/{repo}`
- Valid email format required
- Show friendly error if repo is private or not found

**UI Pages:**
- `/` — Hero section + submission form + "How it works" steps
- `/success` — Confirmation page ("Your roast is on its way!")

**UI Behavior:**
- Submit button shows spinner + "Roasting your code..." during processing
- On success: redirect to /success or show inline confirmation card
- On error: show inline error message with actionable guidance

---

### Module 2: GitHub Analyzer (Backend Service)

**Description:** Fetches and summarizes GitHub repo data for AI analysis.

**Data to Collect:**
- Repo metadata: name, description, primary language, stars, forks, open issues, created_at, updated_at
- README.md full content
- File tree (top-level structure, max 50 files)
- Last 10 commits (message, author, date)

**Implementation:**
- Use GitHub REST API (`https://api.github.com/repos/{owner}/{repo}`)
- Parse owner/repo from submitted URL with regex
- Use `GITHUB_TOKEN` env var if set (raises rate limit from 60 to 5000 req/hr)
- Gracefully handle missing README (proceed with file tree only)

**Error Handling:**
- 404 → repo not found or private → return `{"error": "Repo not found or is private"}`
- Rate limit → return `{"error": "GitHub rate limit hit, try again in a minute"}`

---

### Module 3: Roast Engine (Backend Service)

**Description:** Sends GitHub repo summary to GPT-4o and generates a roast-style evaluation.

**Roast Criteria:**
1. Code Quality — naming, structure, patterns, obvious red flags
2. README Quality — documentation, setup instructions, effort
3. Commit History — message quality, frequency, last-minute cramming signs
4. Project Structure — organization, file naming, separation of concerns
5. Overall Roast Score — out of 10

**Prompt:**
- System: "You are a brutally honest but secretly supportive senior engineer who roasts code like a stand-up comedy roast — savage jokes, real technical insights, and one genuine compliment hidden at the very end."
- Temperature: 0.9

**Output Format:**
```
🔥 ROAST REPORT: {repo_name}

📁 CODE QUALITY: {score}/10
{commentary}

📖 README: {score}/10
{commentary}

📝 COMMIT HISTORY: {score}/10
{commentary}

🗂 PROJECT STRUCTURE: {score}/10
{commentary}

💀 OVERALL ROAST SCORE: {total}/10
{2-sentence savage summary}

💡 THE ONE NICE THING (we searched hard):
{one genuine compliment}
```

---

### Module 4: Email Delivery (Backend Service)

**Description:** Sends the roast report to the student's email via Gmail SMTP.

**Implementation:**
- Python `smtplib` with `ssl.create_default_context()`
- Gmail App Password in env var (not regular Gmail password)
- HTML email with fire emoji theme + monospace code-like styling
- Plain text fallback

**Email:**
- From: `AI Assignment Roaster <GMAIL_USER>`
- Subject: `🔥 Your Code Has Been Roasted — {repo_name}`
- Body: Styled HTML roast report

---

### Module 5: Submission Tracker (Database)

**Description:** Logs all submissions and their processing status.

**Model: Submission**
```
id              UUID (primary key)
github_url      String
repo_owner      String
repo_name       String
email           String
status          Enum: pending | processing | completed | failed
roast_text      Text (nullable until completed)
error_message   String (nullable)
created_at      DateTime
completed_at    DateTime (nullable)
```

---

## MVP SCOPE

### Must Have (Today)
- [x] Public submission form (GitHub URL + email)
- [x] GitHub repo fetching (metadata, README, commits, file tree)
- [x] GPT-4o roast generation
- [x] Gmail SMTP email delivery
- [x] Submission saved to PostgreSQL
- [x] Loading state + success/error feedback
- [x] One real end-to-end submission tested and confirmed

### Nice to Have (Post-MVP)
- [ ] Roast intensity selector (mild / medium / savage)
- [ ] Public gallery of anonymized roasts
- [ ] Rate limiting per email (anti-spam)
- [ ] Private repo support via GitHub OAuth

---

## ACCEPTANCE CRITERIA

### Submission Flow
- [ ] Valid GitHub URL + email submits successfully
- [ ] Form rejects invalid URL/email before sending to backend
- [ ] Backend fetches repo data and calls GPT-4o
- [ ] Email arrives in student's inbox within 60 seconds
- [ ] Frontend shows confirmation after submit
- [ ] Submission saved in DB with status=completed

### Error States
- [ ] Private/missing repo returns user-friendly error (not 500)
- [ ] Invalid email caught by frontend validation
- [ ] SMTP failure updates submission to status=failed and logs error

### Quality
- [ ] No hardcoded secrets — all config in `.env`
- [ ] `.env.example` documents all required variables
- [ ] Backend: `uvicorn app.main:app --reload`
- [ ] Frontend: `npm run dev`
- [ ] CORS configured for localhost:5173

---

## ENVIRONMENT VARIABLES

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/assignment_roaster

# OpenAI
OPENAI_API_KEY=sk-...

# Gmail SMTP
GMAIL_USER=yourgmail@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx

# GitHub (optional — increases rate limit from 60 to 5000 req/hr)
GITHUB_TOKEN=ghp_...

# App
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
```

---

## AGENTS

| Agent | Role | Works On |
|-------|------|----------|
| DATABASE-AGENT | Submission model + Alembic migration | `backend/app/models/`, `alembic/` |
| BACKEND-AGENT | GitHub analyzer + Roast engine + Email + API router | `backend/app/services/`, `backend/app/routers/` |
| FRONTEND-AGENT | Submission form + success page + loading states | `frontend/src/` |
| DEVOPS-AGENT | Docker + .env.example + README | `docker-compose.yml`, `.env.example` |

---

# READY?

```bash
/generate-prp INITIAL.md
```

Then:

```bash
/execute-prp PRPs/ai-assignment-roaster-prp.md
```
