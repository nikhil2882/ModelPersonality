# ADR-001: Dual-Channel Communication via Tool Calling

**Status:** Accepted  
**Date:** 2026-04-07  
**Context:** How should the model produce two distinct outputs (thought + said) per user turn?

---

## Decision

Use **LLM tool calling** to enforce the two-step generation:

1. Model calls `internal_monologue(content: string)` — triggers thought output
2. Model calls `actual_speaking(content: string)` — triggers said output

Both are defined as tools in the system prompt. The model is instructed to call them in order.

---

## Alternatives Considered

### A: Structured Output (XML/JSON tags)

Model outputs `<thought>...</thought><said>...</said>` in a single response.

**Pros:** Single API call, lower latency, simpler implementation.  
**Cons:**
- No guarantee of ordering — model might output `said` before `thought`
- Model can "cheat" by seeing both channels simultaneously and making the thought retroactively match the said
- Harder to stream thought independently before said starts
- Parsing is fragile — model might forget tags or nest them wrong

### B: Two Separate System Prompts

Call the model twice with completely different system prompts — one for thought, one for said.

**Pros:** Complete isolation between channels. Each call is simple.  
**Cons:**
- The said call has no access to the thought — the model crafts a public reply without knowing its own internal reaction
- Defeats the purpose. The model should respond *informed by* its thought, not independently
- Double the token cost (system prompt sent twice)

### C: Tool Calling (Chosen)

**Pros:**
- Enforces sequential ordering — thought MUST complete before said begins
- The said call has access to the thought via tool_result — the model's public reply is genuinely informed by its internal reaction
- Native streaming support per tool call
- Provider-supported mechanism (OpenAI, Anthropic, Gemini all support tool calling)
- No custom parsing needed — tool calls are structured data

**Cons:**
- Two API round-trips per turn → higher latency
- Slightly more complex orchestration logic
- Dependent on model's ability to follow tool-calling conventions

---

## Consequences

- Each user turn requires two sequential LLM API calls
- Latency is higher than a single-call approach, but the user sees thought streaming during the wait
- The model's public response is genuinely informed by its private thought — this is core to the product experience
- The tool-calling approach is portable across LLM providers
