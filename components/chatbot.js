"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ChatBot() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! I am your SmartVisa AI Assistant. 🤖\nAsk me about Visa Fees, Documents, or Eligibility!" }
  ]);
  
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll logic
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    // 1. User Message Add karein
    const userMsg = { sender: "user", text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // 2. API Call to Backend
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.text }),
      });

      if (!response.ok) {
        throw new Error("Server error");
      }

      const data = await response.json();

      // 3. Bot Reply Add karein
      const botMsg = { sender: "bot", text: data.reply };
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { sender: "bot", text: "⚠️ Error connecting to server. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0e0e12] text-white">
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-700">
        {messages.map((msg, index) => (
          <motion.div 
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-md flex gap-3
              ${msg.sender === "user" 
                ? "bg-blue-600 text-white rounded-br-none" 
                : "bg-white/10 text-gray-200 rounded-bl-none border border-white/5"
              }`}
            >
              <div className="mt-1 flex-shrink-0">
                {msg.sender === "user" ? <User size={16}/> : <Bot size={16} className="text-blue-400"/>}
              </div>
              <div className="whitespace-pre-line">{msg.text}</div>
            </div>
          </motion.div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
             <div className="bg-white/5 p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-blue-400"/>
                <span className="text-xs text-gray-400">AI is thinking...</span>
             </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/20 border-t border-white/10">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type your question..."
            className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-blue-500 transition-all text-white"
          />
          <button 
            onClick={handleSend}
            disabled={isTyping}
            className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-all shadow-lg disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}