"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      initial: true,
      text: "Hi! Ask me about waste categories, recycling, or the collection process.",
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [loading, messages, open]);

  const send = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { role: "user", text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const result = await apiFetch("/api/ai/chat", {
        auth: false,
        method: "POST",
        body: {
          messages: [
            ...messages
              .filter((message) => !message.initial)
              .slice(-11)
              .map(({ role, text: messageText }) => ({
                role,
                text: messageText,
              })),
            userMessage,
          ],
        },
      });
      if (typeof result?.text !== "string" || !result.text.trim()) {
        throw new Error("The assistant did not return a response. Please try again.");
      }
      setMessages((current) => [
        ...current,
        { role: "assistant", text: result.text },
      ]);
    } catch (requestError) {
      toast.error(requestError.message);
      setMessages((current) => current.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <section
          aria-label="EcoPickup recycling assistant"
          className="mb-3 flex h-[min(520px,calc(100vh-6rem))] w-[min(360px,calc(100vw-2rem))] flex-col rounded-xl border bg-white shadow-xl"
        >
          <header className="rounded-t-xl bg-green-900 px-4 py-3 text-white">
            <h2 className="font-semibold">EcoPickup Assistant</h2>
            <p className="mt-0.5 text-xs text-green-100">
              Waste, recycling, and collection help
            </p>
          </header>
          <div
            aria-live="polite"
            aria-relevant="additions text"
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={`w-fit max-w-[88%] whitespace-pre-wrap rounded-2xl p-3 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-green-100 text-green-950"
                    : "mr-auto bg-gray-100 text-slate-800"
                }`}
              >
                {message.text}
              </p>
            ))}
            {loading && (
              <p role="status" className="mr-auto rounded-2xl bg-gray-100 p-3 text-sm text-slate-600">
                Thinking…
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <input
              aria-label="Ask EcoPickup Assistant"
              maxLength={4000}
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
        aria-expanded={open}
        aria-label={open ? "Close EcoPickup Assistant" : "Open EcoPickup Assistant"}
        className="rounded-full bg-green-800 px-5 py-3 font-semibold text-white shadow-lg"
      >
        {open ? "Close" : "AI Assistant"}
      </button>
    </div>
  );
}
