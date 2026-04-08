"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { PersonalitySelector } from "@/components/PersonalitySelector";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { ErrorBanner } from "@/components/ErrorBanner";
import { getAllPersonalities } from "@/lib/personality-loader";

export default function Home() {
  const [selectedPersonality, setSelectedPersonality] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const personalities = getAllPersonalities();
  const [dismissedError, setDismissedError] = useState(false);

  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const showError = error && !dismissedError;

  function handleRetry() {
    setDismissedError(false);
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      const text = lastUserMsg.parts
        .filter((p) => p.type === "text")
        .map((p) => (p as { text: string }).text)
        .join("");
      if (text) {
        setMessages(messages.filter((m) => m.id !== lastUserMsg.id));
        sendMessage({ text }, { body: { personalityId: selectedPersonality } });
      }
    }
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handlePersonalitySelect(id: string) {
    if (status !== "ready" || showLoading) return;
    setSelectedPersonality(id);
    setMessages([]);
    setInput("");
    setDismissedError(false);
  }

  function handleSend() {
    if (!input.trim() || !selectedPersonality || status !== "ready") return;
    sendMessage({ text: input }, { body: { personalityId: selectedPersonality } });
    setInput("");
  }

  if (!selectedPersonality) {
    if (showLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-48 mx-auto" />
              <div className="h-4 bg-gray-200 rounded w-64 mx-auto" />
              <div className="h-4 bg-gray-200 rounded w-48 mx-auto" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 bg-gray-200 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Model Personality
          </h1>
          <p className="text-gray-500 text-lg mb-1">
            Every conversation has two channels &mdash; what they <strong>said</strong> and what they <em>really thought</em>.
          </p>
          <p className="text-gray-400 text-sm mb-8">
            Pick a personality for the model&apos;s inner voice to get started.
          </p>
          <PersonalitySelector
            personalities={personalities}
            selected={selectedPersonality}
            onSelect={handlePersonalitySelect}
          />
        </div>
      </div>
    );
  }

  const selectedP = personalities.find((p) => p.id === selectedPersonality);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setSelectedPersonality(null);
                setMessages([]);
                setDismissedError(false);
                setInput("");
              }}
              disabled={status !== "ready"}
              className="text-gray-400 hover:text-gray-600 transition-colors text-sm"
            >
              &larr; Back
            </button>
            <span className="text-lg">{selectedP ? selectedP.emoji : ""}</span>
            <span className="font-semibold text-gray-900 text-sm">{selectedP ? selectedP.name : ""}</span>
          </div>
          <div>
            {status === "streaming" && (
              <span className="text-xs text-indigo-500 animate-pulse">Thinking...</span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {showError && (
            <ErrorBanner
              message={error?.message ?? "Unknown error"}
              onRetry={handleRetry}
              onDismiss={() => setDismissedError(true)}
            />
          )}
          {messages.length === 0 && (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">{selectedP ? selectedP.emoji : ""}</div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Chatting with {selectedP ? selectedP.name : ""}
              </h2>
              <p className="text-gray-400 text-sm">
                Send a message to see both the thought and said channels.
              </p>
            </div>
          )}
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          <div ref={chatEndRef} />
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={handleSend}
            disabled={status !== "ready"}
            placeholder={"Message " + (selectedP ? selectedP.name : "") + "..."}
          />
        </div>
      </footer>
    </div>
  );
}
