export interface Personality {
  id: string;
  name: string;
  description: string;
  emoji: string;
  thought_prompt: string;
  said_prompt: string;
  examples: {
    input: string;
    thought: string;
    said: string;
  }[];
}

export interface Session {
  id: string;
  personalityId: string;
  messages: Message[];
  monologues: Monologue[];
  createdAt: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export interface Monologue {
  id: string;
  messageId: string;
  content: string;
  createdAt: number;
}
