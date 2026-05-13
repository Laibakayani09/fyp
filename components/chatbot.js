"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Loader2, AlertTriangle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "@/app/lib/apiClient";

// ─── Typing dots indicator ────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 bg-blue-400 rounded-full"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

// ─── Suggestion chips ─────────────────────────────────────────────────────────

function SuggestionChips({ suggestions, onSelect }) {
  if (!suggestions.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap gap-2 px-4 pb-3"
    >
      {suggestions.map((s, i) => (
        <button
          key={i}
          onClick={() => onSelect(s)}
          className="bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs text-gray-300 hover:bg-white/10 hover:text-white hover:border-white/20 transition text-left"
        >
          {s}
        </button>
      ))}
    </motion.div>
  );
}

// ─── Main ChatBot component ───────────────────────────────────────────────────

const WELCOME = "Hi! I'm your SmartVisa AI Assistant 🎓\nAsk me anything about admissions, visas, or your profile.";

export default function ChatBot() {
  const [messages, setMessages]         = useState([{ role: "assistant", content: WELCOME }]);
  const [input, setInput]               = useState("");
  const [isTyping, setIsTyping]         = useState(false);
  const [suggestions, setSuggestions]   = useState([]);
  const [missingFields, setMissingFields] = useState([]);
  const messagesEndRef                  = useRef(null);
  const inputRef                        = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Fetch suggestions on mount
  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await apiClient.get("/api/chatbot/suggestions/");
        setSuggestions(res.data.suggestions || []);
      } catch {
        // silently ignore — suggestions are optional
      }
    };
    fetchSuggestions();
  }, []);

  const sendMessage = async (text) => {
    const userText = text.trim();
    if (!userText || isTyping) return;

    // Add user message
    const userMsg = { role: "user", content: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Build history (last 10 turns, exclude welcome message)
    const history = messages
      .filter((m) => m.content !== WELCOME)
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const token = localStorage.getItem("accessToken");

      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: userText, history }),
      });

      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      setMissingFields(data.missing_fields || []);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Could not connect to the AI. Please check your connection." },
      ]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const handleSuggestion = (s) => {
    setInput(s);
    sendMessage(s);
  };

  const showChips = messages.length === 1 && suggestions.length > 0;

  return (
    <div className="flex flex-col h-full bg-[#0e0e12] text-white">

      {/* ── Missing fields banner ── */}
      <AnimatePresence>
        {missingFields.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-3 mt-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-3 py-2 flex items-start gap-2"
          >
            <AlertTriangle size={13} className="text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-yellow-300 text-[11px] leading-snug">
                Profile incomplete:{" "}
                <span className="font-medium">{missingFields.join(", ")}</span>
              </p>
            </div>
            <a href="/dashboard#Profile"
              className="text-yellow-400 hover:text-yellow-300 transition flex-shrink-0">
              <ArrowRight size={13} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Messages area ── */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-1 space-y-3 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">

        {messages.map((msg, i) => {
          const isUser = msg.role === "user";
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {/* Bot avatar */}
              {!isUser && (
                <div className="w-6 h-6 rounded-full bg-blue-600/30 border border-blue-500/30 flex items-center justify-center flex-shrink-0 mb-0.5">
                  <Bot size={12} className="text-blue-400" />
                </div>
              )}

              <div
                className={`max-w-[80%] px-3 py-2.5 rounded-2xl text-sm leading-relaxed shadow-md
                  ${isUser
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white/10 text-gray-200 rounded-bl-none border border-white/5"
                  }`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>

              {/* User avatar */}
              {isUser && (
                <div className="w-6 h-6 rounded-full bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0 mb-0.5">
                  <User size={12} className="text-gray-400" />
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-end gap-2 justify-start"
            >
              <div className="w-6 h-6 rounded-full bg-blue-600/30 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
                <Bot size={12} className="text-blue-400" />
              </div>
              <div className="bg-white/10 border border-white/5 rounded-2xl rounded-bl-none px-3 py-2">
                <TypingDots />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* ── Suggestion chips (only on welcome screen) ── */}
      <AnimatePresence>
        {showChips && <SuggestionChips suggestions={suggestions} onSelect={handleSuggestion} />}
      </AnimatePresence>

      {/* ── Input bar ── */}
      <div className="p-3 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Ask about visas, admissions, your profile..."
            className="flex-1 bg-white/5 border border-white/10 rounded-full py-2.5 pl-4 pr-3 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50 transition"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isTyping || !input.trim()}
            className="w-9 h-9 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-full flex items-center justify-center text-white transition flex-shrink-0 shadow-lg shadow-blue-500/20"
          >
            {isTyping
              ? <Loader2 size={15} className="animate-spin" />
              : <Send size={15} />
            }
          </button>
        </div>
      </div>
    </div>
  );
}