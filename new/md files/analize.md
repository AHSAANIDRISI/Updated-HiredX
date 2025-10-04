# HiredX — Profile Analysis, Recommendations, and Quizzes

## Overview
This document explains how HiredX analyzes a student profile, generates recommendations, ranks training videos, and creates quizzes (default and AI‑generated).

## Inputs (from ProfileAnalysis)
Fields captured in `client/pages/ProfileAnalysis.tsx`:
- name, degree, branch
- cgpa (0–10)
- skills (comma‑separated)
- projects (comma‑separated)
- certifications (comma‑separated)
- dsaSolved (integer)
- internships (count)
- targetRoles (comma‑separated)
- github, linkedin, resumeUrl

Profile data is persisted for cross‑page use:
- `localStorage["hiredx_profile_form"]` → raw form
- `localStorage["hiredx_profile_result"]` → computed analysis

## Readiness Score (rule‑based)
Implemented in `analyze(form)` within `ProfileAnalysis.tsx`. Weighted components (normalized and clamped):
- CGPA: 30% → (cgpa / 10) * 30
- Skills: 25% → up to 10 skills → (min(len,10)/10) * 25
- Projects: 20% → up to 5 projects → (min(len,5)/5) * 20
- Certifications: 10% → up to 5 → (min(len,5)/5) * 10
- DSA solved: 10% → normalized to 300 → (min(dsa,300)/300) * 10
- Internships: 5% → up to 2 → (min(count,2)/2) * 5
Score is rounded to an integer 0–100.

## Suggestions (rule‑based)
Generated in `analyze(form)`:
- Missing github/linkedin → prompt to add
- Skills < 5 → suggest adding more
- Projects < 2 → suggest completing projects
- CGPA < 7 → suggest improvement
- DSA < 150 → suggest practice

An “AI Improve” button augments these with AI suggestions (see AI section) and falls back to curated offline tips on errors/quota.

## Recommended Roles (rule‑based)
- Maps skills → roles: React/Next → Frontend; Node/Express/Nest → Backend; Python+Pandas/Sklearn → Data Analyst; ML libs → ML Engineer; React Native/Flutter → Mobile.
- If `targetRoles` present, they’re prioritized (capitalized and returned). Otherwise, derived from skills.

## Training Video Recommendations
Located in `client/pages/Training.tsx` with a seeded YouTube `CATALOG`.
- Each video gets a score via `scoreVideo(profile, video)`:
  - `skillOverlap` between normalized profile tags and video tags (weight 3.0)
  - `roleBoost` when tags match target roles (2.0)
  - Situational boosts (1.5 aggregate): beginner/fundamentals for low readiness, DSA videos for low DSA, system design for strong DSA, project/build for few projects
  - Diversity bonus for missing tags (0.8)
  - Video quality signal (−2..+2 centered, weight 0.5)
  - Difficulty scaling: beginner 0.9, intermediate 1.0, advanced 1.1
- Ranked, filtered by search, and top 9 displayed. Videos play in‑site via `<iframe>`.

## Quizzes
### Default Quizzes (offline)
- Defined in `Training.tsx` (`QUIZZES`): "Frontend Basics" and "Data Structures", 5 MCQs each.
- UI: radio options, progress, previous/next, finish; post‑quiz review with correct/selected highlights and icons.
- Results saved to `localStorage["hiredx_quiz_results"]` (latest 20).

### AI‑Generated Quiz (profile‑aware)
- Button “AI Generated Quiz” in Quizzes tab calls the AI proxy with the saved profile.
- System prompt demands strict JSON shape:
  ```json
  {
    "title": "...",
    "description": "...",
    "questions": [
      { "id": "q1", "text": "...", "options": ["A","B","C","D"], "answer": 0 }
      // 5 total
    ]
  }
  ```
- Client parses and normalizes the response; on failure/quota error shows toast and falls back to default quizzes.

## AI Integration
### Server proxy
- `server/routes/ai.ts` exposes `POST /api/ai` → forwards to OpenAI Chat Completions (`gpt-4o-mini` by default).
- Request body: `{ messages: [{role, content}], model?, temperature?, max_tokens? }`
- Returns `{ content, usage }` or an error with `detail` from provider.
- API key is read from `process.env.OPENAI_API_KEY` (never logged).

### Client helper
- `client/lib/ai.ts` → `aiChat(messages, options)` fetches `/api/ai` and returns the assistant `content`.
- Used in:
  - ProfileAnalysis → “AI Improve” suggestions (concise bullet list)
  - Training → Quizzes → AI Generated Quiz (structured JSON quiz)
- Error handling: user‑friendly toast; curated offline tips/quizzes used as fallback.

## Security & Config
- OPENAI_API_KEY is stored as an environment variable (set via platform tooling). Not committed to code.
- Server‑side proxy prevents exposing the key to the browser.
- Input validation and JSON normalization protect UI from malformed AI responses.

## Extensibility
- Add more weighted factors to `analyze(form)` (attendance, contests, publications).
- Expand video catalog or fetch from CMS; adjust scoring weights.
- Add per‑topic quiz banks, difficulty scaling, and timed mode.
- Persist results to a database (e.g., Neon + Prisma) for cohort analytics.
