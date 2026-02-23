import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Globe, GraduationCap, Search, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { sendMessage, Message } from '../lib/gemini';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'سلام! من دستیار هوشمند شما برای پذیرش تحصیلی هستم. چطور می‌توانم به شما در پیدا کردن دانشگاه مناسب در خارج از کشور کمک کنم؟ مثلاً می‌توانید بگویید: "من به دنبال کارشناسی ارشد مهندسی کامپیوتر در آلمان با هزینه کم هستم."\n\n---\n{"suggestions": ["مهندسی کامپیوتر در آلمان", "پزشکی در ایتالیا", "بورسیه تحصیلی کانادا"]}'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (overrideMessage?: string) => {
    const userMessage = overrideMessage || input.trim();
    if (!userMessage || isLoading) return;

    if (!overrideMessage) setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await sendMessage(messages, userMessage);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const parseMessage = (text: string) => {
    const parts = text.split('---');
    const mainContent = parts[0].trim();
    let suggestions: string[] = [];

    if (parts.length > 1) {
      try {
        const jsonStr = parts[parts.length - 1].trim();
        const data = JSON.parse(jsonStr);
        if (data.suggestions && Array.isArray(data.suggestions)) {
          suggestions = data.suggestions;
        }
      } catch (e) {
        console.error("Failed to parse suggestions", e);
      }
    }

    return { mainContent, suggestions };
  };

  return (
    <div className="flex flex-col h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-10 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">راهنمای پذیرش تحصیلی</h1>
            <p className="text-xs text-emerald-600 font-medium">هوش مصنوعی متصل به پرشین اپلای</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
          <Globe size={14} className="text-emerald-600" />
          <span>جستجوی زنده</span>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6 max-w-4xl mx-auto w-full">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex flex-col gap-2",
                msg.role === 'user' ? "items-end" : "items-start"
              )}
            >
              <div className={cn(
                "flex gap-4 w-full",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}>
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1",
                  msg.role === 'user' ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-600"
                )}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div className={cn(
                  "max-w-[85%] p-4 rounded-2xl shadow-sm",
                  msg.role === 'user' 
                    ? "bg-emerald-600 text-white rounded-tr-none" 
                    : "bg-white border border-black/5 rounded-tl-none"
                )}>
                  <div className="markdown-body">
                    <Markdown>{msg.role === 'model' ? parseMessage(msg.text).mainContent : msg.text}</Markdown>
                  </div>
                </div>
              </div>

              {msg.role === 'model' && idx === messages.length - 1 && parseMessage(msg.text).suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 mr-12 ml-12 mt-1">
                  {parseMessage(msg.text).suggestions.map((suggestion, sIdx) => (
                    <motion.button
                      key={sIdx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: sIdx * 0.1 }}
                      onClick={() => handleSend(suggestion)}
                      className="text-xs font-medium px-3 py-2 bg-white border border-emerald-200 text-emerald-700 rounded-full hover:bg-emerald-50 hover:border-emerald-300 hover:shadow-md transition-all shadow-sm flex items-center gap-1.5 group"
                    >
                      <Sparkles size={12} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Loader2 size={18} className="animate-spin" />
            </div>
            <div className="bg-white border border-black/5 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-3">
              <Search size={16} className="text-emerald-600 animate-pulse" />
              <span className="text-sm text-slate-500 font-medium">در حال پرس و جو از دیتابیس زنده پرشین اپلای...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-white border-t border-black/5">
        <div className="max-w-4xl mx-auto relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="سوال خود را بپرسید... (مثلاً: بهترین دانشگاه‌های ایتالیا)"
            className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all text-sm"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 disabled:hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-200"
          >
            <Send size={18} className="rotate-180" />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-400 mt-3">
          این هوش مصنوعی ممکن است خطا داشته باشد. همیشه اطلاعات را از وب‌سایت رسمی دانشگاه چک کنید.
        </p>
      </footer>
    </div>
  );
}
