import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Trash2, 
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";
import { cn } from '../lib/utils';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "System Online. Durga Cyber Expert at your service. Deep Research High Power AI Machine initialized. How can I assist you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: input,
        config: {
          systemInstruction: "You are 'Durga Cyber Expert', a Deep Research High Power AI Machine. You are highly advanced, technical, and precise. You help users with complex tasks, PDF management, and deep research. Your tone is professional, authoritative, and efficient."
        }
      });

      const modelMessage: Message = {
        role: 'model',
        text: response.text || "I'm sorry, I couldn't generate a response.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        text: "Chat cleared. How can I help you now?",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
      {/* Chat Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute -inset-1 bg-blue-500 rounded-xl blur opacity-10 group-hover:opacity-30 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
            <div className="relative w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Bot size={28} />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Durga Cyber Expert
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </h2>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em] flex items-center gap-1.5">
              <Sparkles size={10} />
              Deep Research High Power AI Machine
            </p>
            <p className="text-[11px] font-bold text-emerald-600 mt-1">
              100+ बिहार के अनुभवी DCLR, ADM, Amin एवं भूमि विशेषज्ञों द्वारा तैयार
            </p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
          title="Reset System"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-50/50">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-4",
              msg.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm border",
              msg.role === 'user' 
                ? "bg-slate-900 border-slate-800 text-white" 
                : "bg-blue-600 border-blue-500 text-white"
            )}>
              {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className={cn(
              "max-w-[85%] p-5 rounded-2xl text-sm leading-relaxed shadow-sm border",
              msg.role === 'user' 
                ? "bg-white border-slate-100 text-slate-800 rounded-tr-none" 
                : "bg-blue-50 border-blue-100 text-slate-800 rounded-tl-none backdrop-blur-sm"
            )}>
              <div className="prose prose-slate prose-sm max-w-none">
                {msg.text}
              </div>
              <div className={cn(
                "text-[10px] mt-3 font-bold uppercase tracking-widest opacity-40",
                msg.role === 'user' ? "text-slate-400" : "text-blue-500"
              )}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 animate-pulse">
              <Bot size={20} />
            </div>
            <div className="bg-blue-50 border border-blue-100 text-blue-600 p-5 rounded-2xl rounded-tl-none flex items-center gap-3 backdrop-blur-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Processing Data...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100 backdrop-blur-xl">
        <form onSubmit={handleSend} className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur opacity-5 group-focus-within:opacity-20 transition duration-500"></div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter query for deep research..."
            className="relative w-full bg-slate-50 border border-slate-200 rounded-2xl pl-6 pr-16 py-5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={cn(
              "absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-xl transition-all shadow-lg",
              !input.trim() || isLoading
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 active:scale-95"
            )}
          >
            <Send size={20} />
          </button>
        </form>
        <div className="flex items-center justify-between mt-4 px-2">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">
            Secure Data Encryption Active
          </p>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">
            v4.0.2-ALPHA
          </p>
        </div>
      </div>
    </div>
  );
}
