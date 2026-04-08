# ADR-003: Environment Validation at Request Time

**Status:** Accepted
**Date:** 2026-04-08
**Context:** Missing or invalid `OPENAI_API_KEY` causes cryptic downstream errors at runtime. How should the app handle missing configuration?

---

## Decision

Validate `OPENAI_API_KEY` at the start of every chat request in the API route. If the key is missing or clearly invalid, return a `503` response with a plain-text error message.

Do not validate at app startup — Next.js API routes are serverless and do not have a traditional "startup" phase. Request-time validation is the earliest reliable point.

---

## Alternatives Considered

### A: Validate at app startup (Next.js config or init module)

Run validation once when the module is first loaded.

**Pros:**
- Fails fast at the first request
- Simple implementation

**Cons:**
- In serverless/edge runtimes (Vercel, Cloudflare Workers), module initialization and request handling are not clearly separated — the "startup" signal is unreliable
- If the validation runs in a route handler (which it would in practice for serverless), it's effectively the same as request-time validation with extra complexity
- A module-level check on every cold-start is not meaningfully different from a request-time check

### B: Validate at request time (Chosen)

Check `OPENAI_API_KEY` at the top of `POST /api/chat`.

**Pros:**
- Always runs — no ambiguity about when validation fires
- Returns a clear 503 with human-readable message before any LLM call is attempted
- No singleton state needed — validation is a pure function
- Works identically across all serverless and traditional Node.js environments

**Cons:**
- Does not prevent other API routes from running without a key (mitigated by scope — only `/api/chat` requires the key)

### C: Middleware validation on all requests

Add a Next.js middleware that checks the env var on every request.

**Pros:**
- Centralized enforcement across all routes

**Cons:**
- Overkill for v1 — only one route needs the key
- Middleware runs before dynamic route resolution — it would fire even for static assets
- More complexity for minimal benefit

---

## Implementation

`src/lib/env.ts` exposes `validateEnv()`:

```typescript
export function validateEnv(): EnvValidationResult {
  const errors: string[] = [];
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    errors.push("OPENAI_API_KEY is not set. Please add it to your .env.local file.");
  } else if (apiKey.startsWith("sk-...") && apiKey.length < 40) {
    errors.push("OPENAI_API_KEY appears to be a placeholder. Please replace it with a real key.");
  }
  return { valid: errors.length === 0, errors };
}
```

Called at the top of `POST /api/chat`:

```typescript
const envResult = validateEnv();
if (!envResult.valid) {
  return new Response(
    JSON.stringify({ error: envResult.errors[0] }),
    { status: 503, headers: { "Content-Type": "application/json" } }
  );
}
```

---

## Consequences

- Clear 503 response if key is missing — user sees "OPENAI_API_KEY is not set" instead of an opaque OpenAI SDK error
- Placeholder keys (`sk-...` with length < 40) are flagged as likely dev values
- No runtime crash if key is absent — the error surfaces as a JSON response
- Env validation is scoped to `/api/chat` only — other routes remain unaffected