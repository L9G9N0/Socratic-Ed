"use client";

import { useState, useRef, useEffect } from "react";
import { Send, User, BrainCircuit, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css"; // Crucial for math equation styling

// Strict TypeScript interfaces for state management
type Role = "user" | "ai";

interface Message {
  id: string;
  role: Role;
  content: string;
}

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      content: "Hi! I am **Socratic-Ed**. I won't give you the final answers, but I'll help you find them. What concept in Math or Science are we tackling today?",
    },
  ]);

  // Auto-scroll to the bottom whenever a new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

 const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // REAL BACKEND CALL
    // REAL BACKEND CALL
try {
  const response = await fetch("http://localhost:8000/chat", { // <--- 127.0.0.1 KI JAGAH localhost LIKH DE
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message: input }),
  });

      const data = await response.json();

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: data.reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: "**Error:** Could not reach the backend. Make sure FastAPI is running on port 8000.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans selection:bg-blue-200">
      {/* Sidebar - Clean and Minimal */}
      <div className="w-64 bg-gray-900 text-white p-5 hidden md:flex flex-col border-r border-gray-800">
        <h1 className="text-xl font-bold flex items-center gap-2 tracking-tight">
          <BrainCircuit className="text-teal-400" /> Socratic-Ed
        </h1>
        <p className="text-xs text-gray-400 mt-1 font-medium tracking-wide">FIRST-PRINCIPLES MENTOR</p>
        <div className="mt-10 flex-1">
          <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider mb-3">Session History</p>
          <div className="px-3 py-2 text-sm text-gray-300 bg-gray-800/50 rounded-lg border border-gray-700/50 cursor-pointer hover:bg-gray-800 transition-colors">
            Current Problem State
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col max-w-5xl mx-auto bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 text-lg">STEM Logic Tutor</h2>
              <p className="text-xs text-gray-500 font-medium">Strictly guiding, never spoon-feeding.</p>
            </div>
          </div>
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth bg-gray-50/50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${msg.role === "user" ? "bg-blue-600" : "bg-gradient-to-br from-teal-500 to-emerald-600"}`}>
                {msg.role === "user" ? <User className="text-white w-5 h-5" /> : <BrainCircuit className="text-white w-6 h-6" />}
              </div>
              
              <div className={`max-w-[85%] sm:max-w-[75%] p-4 sm:px-6 sm:py-4 rounded-3xl shadow-sm ${msg.role === "user" ? "bg-blue-600 text-white rounded-tr-sm" : "bg-white border border-gray-100 text-gray-800 rounded-tl-sm"}`}>
                {/* Markdown and Math Rendering */}
                <div className="prose prose-sm sm:prose-base max-w-none prose-p:leading-relaxed prose-pre:bg-gray-800 prose-pre:text-gray-100">
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
  {typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)}
</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                <BrainCircuit className="text-white w-6 h-6 animate-pulse" />
              </div>
              <div className="bg-white border border-gray-100 p-4 rounded-3xl rounded-tl-sm shadow-sm flex items-center gap-2">
                <Loader2 className="w-5 h-5 text-teal-600 animate-spin" />
                <span className="text-sm text-gray-500 font-medium">Analyzing pedagogical state...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 sm:p-6 bg-white border-t">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Ask about a concept or paste an equation..."
              className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-2xl py-4 pl-6 pr-14 text-gray-800 placeholder-gray-400 transition-all outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white w-12 rounded-xl transition-all flex items-center justify-center shadow-md hover:shadow-lg"
            >
              <Send className="w-5 h-5 ml-1" />
            </button>
          </form>
          <div className="text-center mt-3">
            <p className="text-[11px] text-gray-400 font-medium">
              Socratic-Ed can make mistakes. Always verify your derivations from first principles.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}