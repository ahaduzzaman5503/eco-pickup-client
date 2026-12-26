"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me about waste categories, recycling, or the collection process.",
    },
  ]);

  const send = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const result = await apiFetch("/api/ai/chat", {
        auth: false,
        method: "POST",
        body: { messages: nextMessages },
      });
      setMessages((current) => [
        ...current,
        { role: "assistant", text: result.text },
      ]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <section className="mb-3 flex h-[420px] w-[min(340px,calc(100vw-2rem))] flex-col rounded-xl border bg-white shadow-xl">
          <header className="rounded-t-xl bg-green-900 px-4 py-3 text-white">
            <h2 className="font-semibold">EcoPickup Assistant</h2>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={`rounded p-3 text-sm ${
                  message.role === "user"
                    ? "ml-8 bg-green-100"
                    : "mr-8 bg-gray-100"
                }`}
              >
                {message.text}
              </p>
            ))}
            {loading && <p className="text-sm text-muted-foreground">Thinking...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <input
              className="min-w-0 flex-1 rounded border px-3 py-2"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about recycling..."
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded bg-primary px-3 py-2 text-primary-foreground disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="rounded-full bg-green-800 px-5 py-3 font-semibold text-white shadow-lg"
      >
        {open ? "Close" : "AI Assistant"}
      </button>
    </div>
  );
}
