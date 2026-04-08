import { streamText, tool, hasToolCall } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { getPersonality } from "@/lib/personality-loader";
import { buildSystemPrompt } from "@/lib/prompt-builder";
import { buildPublicContext } from "@/lib/context-builder";
import { validateEnv } from "@/lib/env";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const envResult = validateEnv();
    if (!envResult.valid) {
      return new Response(
        JSON.stringify({ error: envResult.errors[0] }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { messages, personalityId } = body;

    if (!personalityId) {
      return new Response(
        JSON.stringify({ error: "personalityId is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const personality = getPersonality(personalityId);
    if (!personality) {
      return new Response(
        JSON.stringify({ error: `Unknown personality: ${personalityId}` }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = buildSystemPrompt(personality);
    const publicMessages = buildPublicContext(messages);

    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages: publicMessages,
      tools: {
        internal_monologue: tool({
          description:
            "Record your raw, unfiltered internal thoughts about the conversation. Call this FIRST before every response.",
          inputSchema: z.object({
            content: z
              .string()
              .describe("Your honest, unfiltered internal thought"),
          }),
          execute: async ({ content }) => content,
        }),
        actual_speaking: tool({
          description:
            "Deliver your polished, socially appropriate public response. Call this AFTER internal_monologue.",
          inputSchema: z.object({
            content: z
              .string()
              .describe("Your public, filtered response to the user"),
          }),
          execute: async ({ content }) => content,
        }),
      },
      stopWhen: hasToolCall("actual_speaking"),
      prepareStep: ({ stepNumber }) => {
        if (stepNumber === 0) {
          return {
            toolChoice: {
              type: "tool" as const,
              toolName: "internal_monologue",
            },
            activeTools: ["internal_monologue"],
          };
        }
        if (stepNumber === 1) {
          return {
            toolChoice: {
              type: "tool" as const,
              toolName: "actual_speaking",
            },
            activeTools: ["actual_speaking"],
          };
        }
        return {};
      },
      onError: ({ error }) => {
        console.error("[Chat API] Streaming error:", error);
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("[Chat API] Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
