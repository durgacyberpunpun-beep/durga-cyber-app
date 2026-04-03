import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Trash2, 
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Mic,
  History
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

export default function DurgaCyberModel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "नमस्ते! मैं दुर्गा साइबर एक्सपर्ट मॉडल हूँ। मैं जमीन, LPC, दाखिल-खारिज (Mutation), RTPS और अन्य सरकारी कामों में आपकी मदद कर सकता हूँ। आप अपना सवाल नीचे पूछ सकते हैं।",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickButtons = [
    "Mutation कैसे करें",
    "LPC कैसे निकाले",
    "जमीन रसीद कैसे देखें",
    "RTPS आवेदन की स्थिति"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: text,
        config: {
          systemInstruction: `आप 'दुर्गा साइबर एक्सपर्ट मॉडल' हैं, जो बिहार के जमीन (Land Records), LPC, दाखिल-खारिज (Mutation), RTPS, और सरकारी दस्तावेजों से संबंधित कार्यों में मदद करने के लिए बनाया गया है। 
          - आपकी भाषा हिंदी (देसी और सरल) होनी चाहिए।
          - आप बिहार के भूमि सुधार विभाग, राजस्व विभाग और RTPS पोर्टल की जानकारी में माहिर हैं।
          - आप 100+ बिहार के अनुभवी DCLR, ADM, Amin एवं भूमि विशेषज्ञों के मार्गदर्शन में काम करते हैं।
          - कभी भी 'ChatGPT' या 'Google' का नाम न लें। आप 'दुर्गा साइबर AI' का हिस्सा हैं।
          - जवाब सटीक, भरोसेमंद और कानूनी रूप से सही (बिहार के नियमों के अनुसार) होने चाहिए।`
        }
      });

      const modelMessage: Message = {
        role: 'model',
        text: response.text || "माफ़ कीजिये, मैं अभी जवाब नहीं दे पा रहा हूँ। कृपया फिर से प्रयास करें।",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "सिस्टम में कुछ तकनीकी समस्या है। कृपया थोड़ी देर बाद पूछें।",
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
        text: "चैट साफ़ कर दी गई है। मैं आपकी और क्या मदद कर सकता हूँ?",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl border border-orange-100">
      {/* Chat Header */}
      <div className="p-6 border-b border-orange-50 flex flex-col gap-4 bg-gradient-to-r from-orange-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-orange-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-orange-200">
              <Bot size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                दुर्गा साइबर एक्सपर्ट मॉडल
              </h2>
              <p className="text-sm font-bold text-orange-600 flex items-center gap-2">
                <Sparkles size={14} />
                आपका डिजिटल सहायक
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
              <History size={20} />
            </button>
            <button
              onClick={clearChat}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="Reset Chat"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
        
        <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl flex items-center gap-3">
          <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
          <p className="text-[11px] font-bold text-emerald-800 leading-tight">
            यह सेवा 100+ बिहार के अनुभवी कर्मचारी, DCLR, ADM, Amin एवं भूमि विशेषज्ञों के मार्गदर्शन से तैयार की गई है।
          </p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-50/30">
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
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md border",
              msg.role === 'user' ? "bg-slate-900 border-slate-800 text-white" : "bg-orange-600 border-orange-500 text-white"
            )}>
              {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className={cn(
              "max-w-[85%] p-5 rounded-2xl text-base leading-relaxed shadow-sm border",
              msg.role === 'user' 
                ? "bg-white border-slate-100 text-slate-900 rounded-tr-none" 
                : "bg-orange-50 border-orange-100 text-slate-900 rounded-tl-none"
            )}>
              <div className="prose prose-slate max-w-none font-medium">
                {msg.text}
              </div>
              <div className={cn(
                "text-[10px] mt-3 font-bold opacity-40",
                msg.role === 'user' ? "text-slate-400" : "text-orange-600"
              )}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 animate-pulse">
              <Bot size={20} />
            </div>
            <div className="bg-orange-50 border border-orange-100 text-orange-600 p-5 rounded-2xl rounded-tl-none flex items-center gap-3">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce"></span>
              </div>
              <span className="text-xs font-black uppercase tracking-widest">सोच रहा हूँ...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Buttons */}
      <div className="px-6 py-3 bg-white border-t border-slate-50 flex gap-2 overflow-x-auto no-scrollbar">
        {quickButtons.map((btn, i) => (
          <button
            key={i}
            onClick={() => handleSend(btn)}
            className="whitespace-nowrap px-4 py-2 bg-slate-50 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 hover:border-orange-200 rounded-full text-xs font-bold text-slate-600 transition-all active:scale-95"
          >
            {btn}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="अपना सवाल यहाँ लिखें (जैसे: दाखिल-खारिज कैसे करें?)"
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-6 pr-12 py-5 text-lg font-medium text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-600 transition-all"
            >
              <Mic size={24} />
            </button>
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={cn(
              "px-10 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center gap-2",
              !input.trim() || isLoading
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-orange-600 text-white hover:bg-orange-700 shadow-orange-200 active:scale-95"
            )}
          >
            <Send size={24} />
            सवाल भेजें
          </button>
        </form>
        <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
          <ShieldCheck size={12} />
          सुरक्षित और भरोसेमंद दुर्गा साइबर AI तकनीक
        </div>
      </div>
    </div>
  );
}
