# ModelPersonality — Requirements

## Functional Requirements

### FR-01: Dual-Channel Communication
- The system MUST produce two distinct outputs per user message: **thought** (internal monologue) and **said** (public reply)
- Thought MUST be generated before said — sequentially, not in parallel
- The said output MUST be informed by the thought output (the model sees its own monologue before replying)
- Both outputs MUST be streamed to the UI in real time as they're generated

### FR-02: Personality System
- The system MUST support configurable personalities for the inner voice
- Each personality MUST define: name, description, tone/style guidelines, and example behaviors
- The system MUST ship with at least 3 default personalities (e.g., cynic, anxious overthinker, hopeless romantic)
- The user MUST be able to select a personality before or during a conversation
- Changing personality mid-conversation MUST NOT corrupt existing chat history

### FR-03: Context Management
- The conversation context fed to the model MUST contain ONLY public messages (user messages + model's "said" responses)
- Internal monologues MUST NOT be included in the context sent to the model on subsequent turns
- Monologues MUST be stored separately for UI display purposes
- The system MUST handle 20+ conversation turns without context window overflow

### FR-04: Chat Interface
- The UI MUST display two visual channels per model response:
  - **Thought**: muted, italic, whisper-like styling — visually distinct from normal chat
  - **Said**: standard chat bubble styling
- The UI MUST show the thought streaming in first, followed by the said response
- The UI MUST display conversation history with both channels preserved
- The UI MUST make it immediately obvious which channel is which

### FR-05: Tool Calling Flow
- The system MUST use LLM tool calling to enforce the two-step generation:
  - Step 1: Model calls `internal_monologue` tool with its raw thoughts
  - Step 2: Model calls `actual_speaking` tool with its public response
- The system MUST return the monologue as a tool result before requesting the public response
- This ensures the model has access to its own current monologue when crafting the public reply

---

## Non-Functional Requirements

### NFR-01: Latency
- Time to first token (thought channel): < 2 seconds
- Total response time per turn: acceptable up to 10 seconds (two API round-trips)
- Streaming MUST begin as soon as the first tool call completes

### NFR-02: Reliability
- The system MUST gracefully handle LLM API errors (rate limits, timeouts, malformed responses)
- If monologue generation fails, the system SHOULD still attempt a public response with a fallback
- If the model produces only one channel, the UI MUST handle the missing channel without breaking

### NFR-03: Extensibility
- The personality system MUST be defined in a format that allows adding new personalities without code changes (config-driven)
- The system MUST NOT be coupled to a single LLM provider — the architecture should allow swapping providers
- The tool-calling interface MUST be provider-agnostic or have a thin adapter layer

### NFR-04: Usability
- A first-time user MUST understand the app's purpose within 10 seconds of opening it
- The personality selection MUST be intuitive and require no technical knowledge
- No login or account creation required for the prototype

---

## Out of Scope (v1)

- Multi-agent conversations (two models talking to each other)
- User accounts and authentication
- Conversation persistence across sessions (in-memory is fine)
- Multiple concurrent conversations
- Mobile-native app (responsive web is sufficient)
- Custom personality creation by users
- Conversation sharing / export
