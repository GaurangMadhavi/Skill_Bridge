# SkillBridge — AI-Powered Adaptive Onboarding Engine

SkillBridge parses a candidate's resume and a target job description, identifies the skill gap, and generates a personalized, sequenced learning pathway to reach role-specific competency.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Environment Variables

Copy `.env.example` to `.env`:

```
VITE_API_BASE_URL=http://localhost:8000
VITE_FEATURE_ROLE_SUGGESTIONS=true
VITE_FEATURE_RESOURCES=true
VITE_FEATURE_TRACK_SELECTOR=true
VITE_FEATURE_PROGRESS=true
```

Set any feature flag to `false` to disable that module during demos.

## API Contract

All calls go through `src/api/skillbridge.js`. Today they return mock data. To switch to a real backend, set `VITE_API_BASE_URL` and uncomment the `api.post(…)` lines in each function.

### v1 Endpoints

| Endpoint | Method | Request Body | Response |
|---|---|---|---|
| `/api/parse` | POST | `{ resume_text, jd_text }` | `{ skills_resume[], skills_jd[], raw_resume, raw_jd }` |
| `/api/gap` | POST | `{ skills_resume, skills_jd }` | `{ gaps[], readiness_score }` |
| `/api/pathway` | POST | `{ gaps, user_context }` | `{ modules[] }` |
| `/api/chat` | POST | `{ message, pathway_context }` | `{ reply }` |

### v2 Endpoints

| Endpoint | Method | Request Body | Response |
|---|---|---|---|
| `/api/v2/suggest-roles` | POST | `{ resume_skills[], target_role, top_k? }` | `{ suggestions: RoleSuggestion[], current_role_score }` |
| `/api/v2/resources` | POST | `{ module_id, skill, level, domain_context, user_background }` | `ModuleResources` |
| `/api/v2/pathway-tracks` | POST | `{ gaps[], user_context }` | `AllTracks` |
| `/api/v2/progress/save` | POST | `{ user_id, pathway_id, track, module_statuses[] }` | `ProgressSummary` |
| `/api/v2/progress/module` | PATCH | `{ user_id, pathway_id, module_id, status, self_rating?, notes? }` | `ProgressSummary` |
| `/api/v2/progress/{user_id}/{pathway_id}` | GET | — | `ProgressSummary` |

## Feature Modules v2

### 1. Role Suggestion Engine
After gap analysis, users can explore 3–5 alternative roles matching their skill profile. Each card shows match score (animated arc), existing skills, gap skills, upskilling effort (flame icons), salary range, and growth trajectory. Sortable by match/effort/alpha with domain filter pills.

**Seeding the catalog**: Add roles to `MOCK_ROLE_SUGGESTIONS` in `skillbridge.js`. Each role needs: `role_id`, `title`, `domain`, `required_skills`, `avg_salary_inr`, `growth_trajectory`. For production, replace with a vector DB query (Chroma/Pinecone) using LLaMA 3 embeddings for cosine similarity scoring.

### 2. Resource Catalog & Projects
Each module card has an expandable "Resources & projects" panel loaded lazily via `POST /api/v2/resources`. Resources are curated (not hallucinated URLs) with quality scores. Three project ideas per module at starter/intermediate/portfolio difficulty levels.

**Adding resources**: Add entries to `MOCK_RESOURCES` keyed by `module_id`. Each resource needs: `title`, `source`, `source_type`, `is_free`, `duration_hours`, `url`. URLs are curated, not live-searched — this prevents hallucinated links.

### 3. Track Generation (Simple / Medium / Hard)
Three learning track variants generated from the same gap analysis. Simple (14w, linear), Medium (7w, balanced), Hard (3w, parallel modules). The track selector shows three cards with a Gantt comparison strip. Selected track is stored in Zustand.

**Tuning**: Each track's LangGraph chain uses different system prompts. Simple uses generous time estimates (+30% buffer), Medium is standard, Hard uses compressed estimates with `parallel: true` on compatible modules.

### 4. Progress Tracking
Module status dropdown (Not started → In progress → Completed) with confetti animation on completion and 1–5 confidence self-rating. Progress persists in `localStorage` for MVP. Collapsible dashboard shows completion %, streak, domain progress bars, and AI coach nudge.

**Production upgrade**: Replace localStorage with PostgreSQL. Schema: `user_progress(user_id UUID, pathway_id UUID, track TEXT, module_statuses JSONB, last_active TIMESTAMPTZ)`. Streak = consecutive days where `last_active` changes.

## Switching from Mock to Real Backend

1. Deploy your FastAPI backend
2. Set `VITE_API_BASE_URL` in `.env`
3. In `src/api/skillbridge.js`, uncomment `api.post(…)` lines and remove mock returns
4. Remove `simulateDelay()` calls
5. **Zero frontend component changes required**

## LangGraph + LLaMA 3 Integration Guide

### Context Flow

```
Frontend (React)  →  axios  →  FastAPI  →  LangGraph Pipeline  →  LLaMA 3 (Ollama/Groq)
```

1. All endpoints map 1:1 to LangGraph pipeline nodes
2. Coach Chat sends `{ message, pathway_context }` — full pathway JSON for contextual responses
3. `reasoning_trace` is rendered verbatim (monospace, expandable) — populate with 2+ sentence explanations
4. Track generation runs 3 parallel LangGraph chains via `asyncio.gather()`

## Tech Stack

- React 18 + Vite
- TailwindCSS v4
- react-router-dom v6
- framer-motion
- recharts
- Zustand
- axios

## Project Structure

```
src/
├── api/skillbridge.js          ← all API calls + feature flags + mock data
├── components/
│   ├── layout/                 ← AppShell, Navbar, Footer
│   ├── upload/                 ← FileDropzone, ParsedPreview
│   ├── gap/                    ← GapSummary, SkillRadar
│   ├── pathway/                ← PathwayTimeline, ModuleCard, ReasoningTrace, ResourcePanel
│   ├── coach/                  ← CoachChat
│   ├── suggestions/            ← RoleCard, RoleGrid
│   ├── tracks/                 ← TrackSelector
│   └── progress/               ← ProgressDashboard, ModuleStatusControl
├── pages/                      ← Landing, Upload, GapAnalysis, RoleSuggestions, TrackSelector, Pathway
├── store/useSkillBridgeStore.js
├── styles/tokens.css
└── main.jsx
```
