'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { X, Bot, Send, Trash2, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2 mb-3">
      <div className="w-7 h-7 rounded-full bg-[var(--browser-bg-tertiary)] flex items-center justify-center flex-shrink-0">
        <Bot className="w-3.5 h-3.5 text-teal-400" />
      </div>
      <div className="bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-secondary)] rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[85%]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-teal-400/60 rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 bg-teal-400/60 rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 bg-teal-400/60 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

export function ChatPanel() {
  const { chatMessages, chatLoading, addChatMessage, setChatLoading, clearChat, closeSidebar } = useBrowserStore();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, chatLoading, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || chatLoading) return;

    const userMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      role: 'user' as const,
      content: trimmed,
      timestamp: Date.now(),
    };

    addChatMessage(userMessage);
    setInputValue('');
    setChatLoading(true);

    try {
      const history = chatMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history }),
      });

      if (!res.ok) throw new Error('Failed to get response');

      const data = await res.json();

      const assistantMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        role: 'assistant' as const,
        content: data.response || 'عذراً، لم أتمكن من معالجة طلبك.',
        timestamp: Date.now(),
      };

      addChatMessage(assistantMessage);
    } catch {
      const errorMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        role: 'assistant' as const,
        content: 'عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
        timestamp: Date.now(),
      };
      addChatMessage(errorMessage);
    } finally {
      setChatLoading(false);
    }
  }, [inputValue, chatLoading, chatMessages, addChatMessage, setChatLoading]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-teal-400" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">مساعد SafeBrowse الذكي</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
            onClick={clearChat}
            title="مسح المحادثة"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {chatMessages.length === 0 && !chatLoading ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-[var(--browser-bg-tertiary)] flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-teal-400" />
            </div>
            <p className="text-sm text-[var(--browser-text-secondary)] mb-1">ابدأ محادثة مع المساعد الذكي</p>
            <p className="text-[10px] text-[var(--browser-text-muted)]">
              اسأل أي سؤال حول الخصوصية أو التصفح الآمن
            </p>
          </div>
        ) : (
          <>
            <AnimatePresence initial={false}>
              {chatMessages.map((msg, index) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2, delay: index === chatMessages.length - 1 ? 0.05 : 0 }}
                  className={`flex items-start gap-2 mb-3 ${
                    msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                      msg.role === 'user'
                        ? 'bg-teal-500/20'
                        : 'bg-[var(--browser-bg-tertiary)]'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <User className="w-3.5 h-3.5 text-teal-300" />
                    ) : (
                      <Bot className="w-3.5 h-3.5 text-teal-400" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div className="max-w-[85%]">
                    <div
                      className={`px-4 py-2.5 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-teal-500/20 text-teal-100 rounded-2xl rounded-tr-sm'
                          : 'bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-secondary)] rounded-2xl rounded-tl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <div
                      className={`text-[9px] text-[var(--browser-text-muted)] mt-1 px-1 ${
                        msg.role === 'user' ? 'text-left' : 'text-right'
                      }`}
                    >
                      {formatTime(msg.timestamp)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            {chatLoading && <TypingIndicator />}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اسأل مساعد SafeBrowse..."
            disabled={chatLoading}
            className="flex-1 bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] text-sm placeholder:text-[var(--browser-text-muted)] rounded-xl px-4 py-2.5 border border-[var(--browser-border)] focus:border-teal-500/40 focus:outline-none focus:ring-1 focus:ring-teal-500/20 transition-colors disabled:opacity-50"
            dir="rtl"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || chatLoading}
            className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center hover:bg-teal-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            {chatLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
