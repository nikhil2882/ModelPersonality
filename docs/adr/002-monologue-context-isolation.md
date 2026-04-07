# ADR-002: Monologue Context Isolation

**Status:** Accepted  
**Date:** 2026-04-07  
**Context:** Should past internal monologues be included in the conversation context sent to the model on subsequent turns?

---

## Decision

**No.** Past internal monologues are stored for UI display only. They are NEVER fed back into the LLM context.

The conversation context contains ONLY:
- User messages
- Model's public ("said") responses

Each turn, the model generates a fresh monologue based on the public conversation history + current user message.

---

## Alternatives Considered

### A: Full Context (include all monologues)

Every turn, send the entire history including past thoughts.

**Pros:**
- Model has perfect memory of its own internal reactions
- Monologue tone stays perfectly consistent across turns

**Cons:**
- Token cost explodes. Each monologue is 200-500 tokens. After 20 turns, that's 4,000-10,000 extra tokens of monologue
- Model behavior degrades — it starts over-correcting based on past thoughts
  - Turn 1: internally thinks "this guy is an idiot"
  - Turn 5: sees that it thought that, starts acting awkwardly sympathetic to compensate
  - This is NOT human behavior — humans don't perfectly recall their own passing thoughts
- Context window fills faster, reducing max conversation length
- The model's public responses become contaminated by awareness of its own past raw reactions

### B: Summarized Context (condensed monologue summary)

After each turn, summarize the monologue into a one-line emotional state. Feed only the summary.

**Pros:**
- Preserves emotional continuity without full token cost
- Model has a "feeling" about the conversation without seeing exact thoughts

**Cons:**
- Adds complexity — need a summarization step per turn (extra LLM call or rule-based)
- The summary itself becomes a distortion. A raw thought like "this person is painfully naive but kind" becomes "feels mildly critical" — nuance is lost
- Premature optimization for v1. We don't know if consistency is even a problem yet

### C: No Monologue in Context (Chosen)

**Pros:**
- Token-efficient — context stays lean
- Human-like — people form fresh internal reactions each moment. They don't replay old thoughts before reacting
- Prevents behavioral contamination — the model won't over-correct based on past monologues
- Simpler implementation — no filtering/summarization logic needed
- The personality system prompt already ensures character consistency across turns

**Cons:**
- Monologue tone may shift across turns (e.g., "this person is annoying" → "this person is kinda fun")
- The model cannot reference its own past thoughts explicitly in new monologues

---

## Why the "con" is actually a feature

The monologue tone shifting across turns is **realistic human behavior.** 

Think about a real conversation:
- You meet someone. Internally: "this person seems dull."
- They say something funny. Internally: "wait, actually they're alright."
- They say something offensive. Internally: "nope, I was right the first time."

Your internal read on people shifts moment to moment. You don't replay your old internal monologue before forming a new opinion. You just react fresh.

The personality system prompt handles baseline consistency. A cynical personality stays cynical. An anxious personality stays anxious. What shifts is the specific reaction — and that's correct.

---

## Consequences

- Clean, lean context window — more room for actual conversation
- Each monologue is a genuine fresh reaction, not a continuation of past internal thoughts
- Character consistency comes from the personality prompt, not from monologue memory
- UI shows full monologue history for the user to browse — but the model doesn't see it
- If emotional state tracking becomes necessary in v2, it can be added as a separate mechanism without changing this decision
