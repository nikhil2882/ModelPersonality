# ModelPersonality — System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser (React)                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐ │
│  │ Personality  │  │  Chat UI     │  │ Thought    │ │
│  │ Selector     │  │  (said)      │  │ Channel    │ │
│  └──────┬───────┘  └──────┬───────┘  └─────┬──────┘ │
│         │                 │                 │        │
│         └────────┬───────┘├────────────────┘        │
│                  │        │                         │
└──────────────────┼────────┼─────────────────────────┘
                   │        │
              SSE / WebSocket (streaming)
                   │        │
┌──────────────────┼────────┼─────────────────────────┐
│                  ▼        ▼                         │
│            ┌──────────────────┐                     │
│            │   API Layer      │                     │
│            │  (Next.js API    │                     │
│            │   routes)        │                     │
│            └────────┬─────────┘                     │
│                     │                               │
│            ┌────────▼─────────┐                     │
│            │ Conversation     │                     │
│            │ Manager          │                     │
│            │                  │                     │
│            │ • Build prompt   │                     │
│            │ • Track context  │                     │
│            │ • Route tools    │                     │
│            └────────┬─────────┘                     │
│                     │                               │
│       ┌─────────────┼─────────────┐                 │
│       ▼             ▼             ▼                 │
│ ┌──────────┐ ┌────────────┐ ┌──────────┐          │
│ │ Personality│ │ LLM Adapter │ │ Session  │          │
│ │ Config    │ │ (tool calls)│ │ Store    │          │
│ └──────────┘ └────────────┘ └──────────┘          │
│                     │                               │
│              ┌──────▼──────┐                        │
│              │  LLM Provider│                       │
│              │  (OpenAI /   │                       │
│              │   Anthropic) │                       │
│              └─────────────┘                        │
└─────────────────────────────────────────────────────┘
```

---

## Core Flow: One Turn

This is the critical path. Every user message triggers this sequence.

```
User sends message
        │
        ▼
┌───────────────────────────────┐
│ 1. Conversation Manager       │
│    • Append user message to   │
│      public context           │
│    • Load personality config  │
│    • Build system prompt      │
│    • Build message history    │
│      (PUBLIC ONLY — no past   │
│       monologues)             │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ 2. LLM Call #1 — Thought     │
│    • Send: system prompt +   │
│      public history + user   │
│      message                 │
│    • Model calls tool:       │
│      internal_monologue()    │
│    • Stream thought to UI    │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ 3. LLM Call #2 — Said        │
│    • Send: same context +    │
│      tool_result containing  │
│      the monologue           │
│    • Model calls tool:       │
│      actual_speaking()       │
│    • Stream said to UI       │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ 4. Post-Processing            │
│    • Store SAID in public    │
│      conversation context    │
│    • Store THOUGHT in        │
│      monologue store (UI     │
│      display only)           │
│    • THOUGHT is NOT added    │
│      to context              │
└───────────────────────────────┘
```

---

## Data Model

### Session
```
Session {
  id: string
  personality_id: string
  created_at: timestamp
}
```

### Message (Public Context — fed to model)
```
Message {
  id: string
  session_id: string
  role: "user" | "assistant"
  content: string          // the "said" content only
  created_at: timestamp
}
```

### Monologue (UI Display Only — never fed back to model)
```
Monologue {
  id: string
  session_id: string
  message_id: string       // FK to the assistant Message it belongs to
  content: string          // the raw thought
  created_at: timestamp
}
```

### Personality
```
Personality {
  id: string
  name: string
  description: string
  thought_prompt: string   // instructions shaping the inner voice
  said_prompt: string      // instructions shaping the public voice
  examples: [              // few-shot examples of thought/said pairs
    {
      input: string
      thought: string
      said: string
    }
  ]
}
```

---

## Context Construction

This is the most critical part of the system. Get this wrong and the model's behavior degrades.

### What goes into the LLM call:

```
┌─────────────────────────────────────────────────┐
│ System Prompt                                    │
│  • Personality definition (thought + said rules) │
│  • Tool definitions (internal_monologue,         │
│    actual_speaking)                              │
│  • Behavioral constraints                        │
├─────────────────────────────────────────────────┤
│ Message History (PUBLIC ONLY)                    │
│  • User: "I got my wife a comic book"            │
│  • Assistant: "That's a unique gift!"            │
│  • User: "You think she'll like it?"             │
│  • Assistant: "I'm sure she will!"               │
│  • User: "What should I pair it with?"           │  ← current
├─────────────────────────────────────────────────┤
│ (NO monologues anywhere in this context)         │
└─────────────────────────────────────────────────┘
```

### What stays out:

```
✗ Monologue: "This guy is dead meat. His wife is going 
              to murder him. A COMIC BOOK? For an ANNIVERSARY?"
✗ Monologue: "I lied. She's going to hate it. But I 
              can't tell him that."
✗ Any internal state, emotional summaries, or past reactions
```

---

## Component Responsibilities

### API Layer
- Receives HTTP requests from the frontend
- Manages SSE connections for streaming
- Delegates to Conversation Manager
- Returns structured responses

### Conversation Manager
- The orchestrator. Owns the turn-by-turn flow
- Builds the system prompt by merging personality config with behavioral instructions
- Constructs message history from the public context only
- Executes the two-step tool-calling loop
- Routes streaming chunks back to the API layer

### Personality Config
- Pure data. No logic
- Loaded from config files (JSON/YAML)
- Defines how the model's inner and outer voices behave
- Swappable without code changes

### LLM Adapter
- Thin abstraction over the LLM provider's API
- Handles tool definition formatting per provider
- Handles streaming response parsing
- Handles tool call extraction from responses
- Provider-agnostic interface

### Session Store
- In-memory for v1
- Stores public messages + monologues per session
- Responsible for returning ONLY public messages when asked for context

---

## Error Handling

### Error Classification (Client)

`ErrorBanner.tsx` classifies errors by scanning the error message for known patterns:

| Pattern | Title | Body |
|---------|-------|------|
| `429`, `rate limit`, `too many requests` | Rate limit reached | Please wait a moment and try again |
| `network`, `fetch`, `connrefused`, `econnreset` | Network error | Check your connection and try again |
| `401`, `unauthorized`, `invalid api key` | Configuration error | API key missing or invalid |
| `500`, `internal server error` | Server error | Something went wrong on our end |
| (default) | Something went wrong | Raw error message |

### Env Validation (Server)

`src/lib/env.ts` — `validateEnv()` runs at the top of every chat request. Returns `503` with a clear message if `OPENAI_API_KEY` is absent or is a placeholder.

### Retry Flow

`handleRetry()` in `page.tsx` re-sends the last user message by:
1. Filtering out the last user message from the messages array
2. Calling `sendMessage` with the extracted text
3. Dismissing the current error banner

---

## Loading States

### Personality Selection

The landing screen shows a skeleton pulse animation for 600ms after mount via `showLoading` state, before revealing the actual personality cards.

### Chat Status

The header shows `Thinking...` with a pulse animation while `status === "streaming"`.

### Send Button

`ChatInput` disables the send button while `status !== "ready"` (streaming or submitting).
