import type { ModelMessage } from "ai";

interface ClientMessage {
  role: string;
  parts?: ClientPart[];
  content?: string;
}

interface ClientPart {
  type: string;
  text?: string;
  state?: string;
  input?: { content?: string };
  output?: unknown;
}

export function buildPublicContext(clientMessages: ClientMessage[]): ModelMessage[] {
  const publicMessages: ModelMessage[] = [];

  for (const msg of clientMessages) {
    if (msg.role === "user") {
      const text = extractUserText(msg);
      if (text) {
        publicMessages.push({ role: "user" as const, content: text });
      }
    } else if (msg.role === "assistant") {
      const saidContent = extractSaidContent(msg);
      if (saidContent) {
        publicMessages.push({ role: "assistant" as const, content: saidContent });
      }
    }
  }

  return publicMessages;
}

function extractUserText(msg: ClientMessage): string {
  if (msg.parts) {
    return msg.parts
      .filter((p) => p.type === "text" && p.text)
      .map((p) => p.text!)
      .join("");
  }
  return msg.content ?? "";
}

function extractSaidContent(msg: ClientMessage): string | null {
  if (!msg.parts) return null;

  for (const part of msg.parts) {
    if (part.type !== "tool-actual_speaking") continue;

    if (part.state === "output-available" && typeof part.output === "string") {
      return part.output;
    }

    if (
      (part.state === "input-available" || part.state === "input-streaming") &&
      part.input?.content
    ) {
      return part.input.content;
    }
  }

  return null;
}
