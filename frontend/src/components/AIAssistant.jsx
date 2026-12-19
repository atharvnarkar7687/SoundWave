
import { useState } from "react";
import { Sparkles, Send, Bot, User, Music2, Loader2 } from "lucide-react";
import { api } from "../services/api";

const suggestions = [
  "Recommend songs for a happy mood",
  "Suggest some relaxing music",
  "Which artists should I explore?",
  "Recommend some upbeat songs"
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hey! 👋 I'm SoundWave AI. I can help you discover songs, explore artists, find music for your mood and much more. What would you like to listen to?"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(customMessage) {
    const message = (customMessage || input).trim();

    if (!message || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: message }
    ]);

    setInput("");
    setLoading(true);

    try {
      const result = await api.aiChat(message);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: result.reply
        }
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: `Sorry, something went wrong: ${error.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-4xl flex-col animate-fade-in">

      {/* Header */}
      <div className="mb-6 rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/15 to-cyan-400/10 p-6">
        <div className="mb-3 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-400 text-black">
            <Sparkles size={25} />
          </div>

          <div>
            <h2 className="text-2xl font-black">SoundWave AI</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Your personal music assistant
            </p>
          </div>
        </div>

        <p className="text-sm text-[var(--text-muted)]">
          Discover music, explore artists and find the perfect soundtrack
          for every mood, powered by Gemini.
        </p>
      </div>

      {/* Chat messages */}
      <div className="mb-5 flex-1 space-y-5">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${
              message.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                message.role === "assistant"
                  ? "bg-emerald-400 text-black"
                  : "bg-white/10 text-white"
              }`}
            >
              {message.role === "assistant" ? (
                <Bot size={19} />
              ) : (
                <User size={19} />
              )}
            </div>

            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                message.role === "assistant"
                  ? "border border-[var(--border-color)] bg-[var(--elevated-bg)]"
                  : "bg-emerald-400 text-black"
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 text-black">
              <Bot size={19} />
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--elevated-bg)] px-4 py-3 text-sm text-[var(--text-muted)]">
              <Loader2 size={16} className="animate-spin" />
              Gemini is thinking...
            </div>
          </div>
        )}
      </div>

      {/* Suggested prompts */}
      {messages.length === 1 && (
        <div className="mb-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Try asking
          </p>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => sendMessage(suggestion)}
                disabled={loading}
                className="rounded-full border border-[var(--border-color)] bg-[var(--elevated-bg)] px-4 py-2 text-xs transition hover:border-emerald-400 hover:text-emerald-400 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--elevated-bg)] p-3"
      >
        <Music2 size={20} className="shrink-0 text-emerald-400" />

        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask SoundWave AI anything about music..."
          maxLength={1000}
          disabled={loading}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
        />

        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-400 text-black transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>

      <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
        SoundWave AI can make mistakes. Check song details before listening.
      </p>
    </div>
  );
}
