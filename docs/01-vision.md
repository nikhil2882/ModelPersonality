# ModelPersonality — Vision

## The Idea

Every human conversation has two channels:

1. **What you say** — filtered, socially appropriate, polite
2. **What you think** — raw, unfiltered, honest

LLMs today only give you channel 1. We're building channel 2.

ModelPersonality is a chat application where LLMs respond with both a public reply and a private internal monologue. The user sees what the model *said* — and what it was *really thinking*.

## Why This Exists

**It's fun.** Seeing a model's "honest" reaction to something awkward or absurd is genuinely entertaining. That's the primary hook.

**It's also a lens into model behavior.** The dual-channel setup reveals what a model considers socially acceptable vs. what it "believes" to be true. It's an indirect way to study alignment, filtering, and personality simulation in LLMs.

**It's replayable.** The same conversation plays out completely differently depending on the model's inner personality. A cynic, an anxious overthinker, a hopeless romantic — each produces a different experience from the same user input.

## What We're Building

A web-based chat application where:

- The user picks a **personality** for the model's inner voice
- The user sends messages in a chat interface
- Each response shows **two things simultaneously**:
  - **Thought** — the model's raw internal reaction (displayed in a muted, whisper-like style)
  - **Said** — the model's public, filtered reply (displayed as a normal chat bubble)
- The model generates thought first, then said — sequentially
- Past monologues are **never fed back into context** — they're stored for UI display only

## Clear Objective

**Ship a working prototype** where a user can:

1. Select a personality
2. Have a multi-turn conversation
3. See both the thought and said channels in real time
4. Experience a different inner voice depending on personality choice

Everything else (multi-model, multi-agent, persistence, sharing) is v2.

## Success Criteria

- A stranger can open the app and understand what's happening within 10 seconds
- The thought channel feels genuinely different from the said channel — not just a rephrasing
- Switching personality produces a noticeably different inner monologue for the same input
- The app handles 20+ turn conversations without context degradation
