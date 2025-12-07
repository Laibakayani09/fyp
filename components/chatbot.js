"use client";
import { useState } from "react";

export default function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input) return;

    const newMessages = [...messages, { from: "user", text: input }];
    setMessages(newMessages);
    setInput("");

    const res = await fetch("/api/chatbot", {
      method: "POST",
      body: JSON.stringify({ message: input }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    setMessages([...newMessages, { from: "bot", text: data.reply }]);
  };

  return (
    <div className="p-4 border rounded-md bg-gray-50 w-full max-w-md mt-6">
      <div className="h-64 overflow-y-auto mb-2">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-2 my-1 rounded ${
              msg.from === "user" ? "bg-blue-200 self-end" : "bg-green-200"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>
      <div className="flex">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="border p-2 flex-1"
          placeholder="Type your message..."
        />
        <button onClick={sendMessage} className="bg-blue-500 text-white p-2 ml-2 rounded">
          Send
        </button>
      </div>
    </div>
  );
}
