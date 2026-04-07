# ModelPersonality — Project Tracker

**Last updated:** 2026-04-07  
**Current phase:** Spec & Design

---

## Phase 0: Spec & Design

| # | Task | Status | Notes |
|---|------|--------|-------|
| 0.1 | Write vision doc | Done | `docs/01-vision.md` |
| 0.2 | Write requirements doc | Done | `docs/02-requirements.md` |
| 0.3 | Write system architecture doc | Done | `docs/03-system-architecture.md` |
| 0.4 | ADR-001: Dual-channel via tool calling | Done | `docs/adr/001-dual-channel-communication.md` |
| 0.5 | ADR-002: Monologue context isolation | Done | `docs/adr/002-monologue-context-isolation.md` |
| 0.6 | Project tracker | Done | This file |
| 0.7 | Decide tech stack | Pending | Next decision to make |
| 0.8 | ADR-003: Tech stack selection | Pending | Write once stack is chosen |

---

## Phase 1: Core Backend

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1.1 | Project scaffolding (package.json, tsconfig, etc.) | Pending | Stack-dependent |
| 1.2 | LLM adapter layer | Pending | Provider-agnostic interface |
| 1.3 | Personality config loader | Pending | JSON/YAML config files |
| 1.4 | Conversation manager | Pending | Context builder + tool-calling loop |
| 1.5 | Session store | Pending | In-memory for v1 |
| 1.6 | API routes | Pending | SSE streaming endpoints |

---

## Phase 2: Frontend

| # | Task | Status | Notes |
|---|------|--------|-------|
| 2.1 | Chat UI layout | Pending | Thought + Said visual split |
| 2.2 | Personality selector | Pending | Dropdown or card-based |
| 2.3 | SSE streaming integration | Pending | Real-time thought/said rendering |
| 2.4 | Conversation history display | Pending | Both channels persisted in UI |

---

## Phase 3: Polish & Ship

| # | Task | Status | Notes |
|---|------|--------|-------|
| 3.1 | Default personalities (3 minimum) | Pending | Cynic, anxious overthinker, hopeless romantic |
| 3.2 | Error handling & fallbacks | Pending | Graceful degradation on API failures |
| 3.3 | Landing / intro screen | Pending | Explain the app in 10 seconds |
| 3.4 | Deploy | Pending | Platform TBD |

---

## What's Next

**Immediate next step:** Decide tech stack (ADR-003). This unblocks Phase 1.

**Open questions:**
- Which LLM provider to start with? (OpenAI recommended for v1 — best tool-calling support)
- Hosting platform? (Vercel for Next.js, or Fly.io/Railway for FastAPI)

---

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-04-07 | Use tool calling for dual-channel output | Enforces sequential ordering, model's said is informed by its thought, portable across providers |
| 2026-04-07 | Isolate monologues from context | Prevents token bloat, avoids behavioral contamination, mirrors human cognition |
| 2026-04-07 | Web app as form factor | Most shareable, best UX for the dual-channel display |
