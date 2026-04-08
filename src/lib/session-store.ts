import { v4 as uuid } from "uuid";
import type { Session, Message, Monologue } from "./types";

const sessions = new Map<string, Session>();

export function createSession(personalityId: string): Session {
  const session: Session = {
    id: uuid(),
    personalityId,
    messages: [],
    monologues: [],
    createdAt: Date.now(),
  };
  sessions.set(session.id, session);
  return session;
}

export function getSession(id: string): Session | undefined {
  return sessions.get(id);
}

export function addUserMessage(sessionId: string, content: string): Message {
  const session = sessions.get(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);

  const message: Message = {
    id: uuid(),
    role: "user",
    content,
    createdAt: Date.now(),
  };
  session.messages.push(message);
  return message;
}

export function addAssistantMessage(
  sessionId: string,
  saidContent: string,
  thoughtContent: string
): { message: Message; monologue: Monologue } {
  const session = sessions.get(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);

  const message: Message = {
    id: uuid(),
    role: "assistant",
    content: saidContent,
    createdAt: Date.now(),
  };

  const monologue: Monologue = {
    id: uuid(),
    messageId: message.id,
    content: thoughtContent,
    createdAt: Date.now(),
  };

  session.messages.push(message);
  session.monologues.push(monologue);

  return { message, monologue };
}

export function getPublicContext(sessionId: string): Message[] {
  const session = sessions.get(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);
  return [...session.messages];
}

export function getMonologues(sessionId: string): Monologue[] {
  const session = sessions.get(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);
  return [...session.monologues];
}

export function deleteSession(id: string): void {
  sessions.delete(id);
}
