# ModelPersonality — Project Tracker

**Last updated:** 2026-04-08
**Current phase:** Polish & Ship (Phase 3)

---

## Phase 0: Spec & Design

| # | Task | Status | Notes |
|---|------|--------|-------|
| 0.1 | Write vision doc | Done | `docs/01-vision.md` |
| 0.2 | Write requirements doc | Done | `docs/02-requirements.md` |
| 0.3 | Write system architecture doc | Done | `docs/03-system-architecture.md` |
| 0.4 | ADR-001: Dual-channel via tool calling | Done | `docs/adr/001-dual-channel-communication.md` |
| 0.5 | ADR-002: Monologue context isolation | Done | `docs/adr/002-monologue-context-isolation.md` |
| 0.6 | ADR-003: Env validation at startup | Done | `docs/adr/003-env-validation.md` |
| 0.7 | Project tracker | Done | This file |

---

## Phase 1: Core Backend

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1.1 | Project scaffolding | Done | Next.js 16 + TypeScript + Tailwind 4 |
| 1.2 | LLM adapter layer | Done | Vercel AI SDK + OpenAI provider |
| 1.3 | Personality config loader | Done | JSON files in `src/data/personalities/` |
| 1.4 | Conversation manager | Done | `prompt-builder.ts`, `context-builder.ts` |
| 1.5 | Session store | Done | `src/lib/session-store.ts` (in-memory, unused by API) |
| 1.6 | API routes | Done | `src/app/api/chat/route.ts` with SSE streaming |
| 1.7 | Env validation | Done | `src/lib/env.ts` — validates `OPENAI_API_KEY` at request time |

---

## Phase 2: Frontend

| # | Task | Status | Notes |
|---|------|--------|-------|
| 2.1 | Chat UI layout | Done | Thought + Said visual split in `ChatMessage.tsx` |
| 2.2 | Personality selector | Done | Card-based selector in `PersonalitySelector.tsx` |
| 2.3 | SSE streaming integration | Done | Via `useChat` from `@ai-sdk/react` |
| 2.4 | Conversation history display | Done | Both channels persisted in UI state |
| 2.5 | Error banner UI | Done | `ErrorBanner.tsx` — classifies and displays errors |
| 2.6 | Loading state for personality screen | Done | 600ms skeleton pulse animation |
| 2.7 | Retry on error | Done | `handleRetry` re-sends last user message |

---

## Phase 3: Polish & Ship

| # | Task | Status | Notes |
|---|------|--------|-------|
| 3.1 | Default personalities (3 minimum) | Done | Cynic, anxious overthinker, hopeless romantic |
| 3.2 | Error handling & fallbacks | Done | ErrorBanner with classification + retry |
| 3.3 | Landing / intro screen | Done | Explains dual-channel concept in <10 seconds |
| 3.4 | Env validation | Done | Returns 503 with clear message if key missing |
| 3.5 | Build & lint pass | Done | `npm run build` + `npm run lint` clean |

---

## What's Next

**Remaining (out of scope for v1, move to v2):**
- Conversation persistence (database)
- Custom personality creation
- Conversation sharing / export
- Multi-model / multi-agent conversations
- Mobile-native app

**No open questions for v1.**

---

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-04-07 | Use tool calling for dual-channel output | Enforces sequential ordering, model's said is informed by its thought, portable across providers |
| 2026-04-07 | Isolate monologues from context | Prevents token bloat, avoids behavioral contamination, mirrors human cognition |
| 2026-04-07 | Web app as form factor | Most shareable, best UX for the dual-channel display |
| 2026-04-08 | Validate OPENAI_API_KEY at request time | Fails fast with clear message instead of cryptic downstream errors |