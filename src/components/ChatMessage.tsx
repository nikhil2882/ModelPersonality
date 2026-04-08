"use client";

import type { UIMessage } from "ai";

interface ChatMessageProps {
  message: UIMessage;
}

type ToolPart = {
  type: string;
  toolCallId: string;
  state: string;
  input?: { content?: string };
  output?: unknown;
};

function isToolPart(
  part: UIMessage["parts"][number]
): part is typeof part & ToolPart {
  return part.type.startsWith("tool-");
}

export function ChatMessage({ message }: ChatMessageProps) {
  if (message.role === "user") {
    const text = message.parts
      .filter((p) => p.type === "text")
      .map((p) => (p as { text: string }).text)
      .join("");

    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-[75%] bg-indigo-600 text-white px-4 py-2.5 rounded-2xl rounded-br-md">
          <p className="text-sm whitespace-pre-wrap">{text}</p>
        </div>
      </div>
    );
  }

  const thought = extractToolOutput(message, "internal_monologue");
  const said = extractToolOutput(message, "actual_speaking");
  const isStreaming = hasToolStreaming(message);

  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-[80%] space-y-2">
        {thought && (
          <div className="bg-gray-50 border border-gray-100 px-4 py-2.5 rounded-2xl rounded-tl-md">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs text-gray-400">
                💭 thought
                {isStreaming && (
                  <span className="inline-block w-1 h-3 bg-gray-400 ml-1 animate-pulse" />
                )}
              </span>
            </div>
            <p className="text-sm text-gray-400 italic whitespace-pre-wrap leading-relaxed">
              {thought}
            </p>
          </div>
        )}
        {said && (
          <div className="bg-gray-100 px-4 py-2.5 rounded-2xl rounded-tl-md">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs text-gray-500">🗣️ said</span>
            </div>
            <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
              {said}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function extractToolOutput(
  message: UIMessage,
  toolName: string
): string | null {
  for (const part of message.parts) {
    if (!isToolPart(part)) continue;
    if (part.type !== `tool-${toolName}`) continue;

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

function hasToolStreaming(message: UIMessage): boolean {
  return message.parts.some(
    (p) => isToolPart(p) && p.state === "input-streaming"
  );
}
