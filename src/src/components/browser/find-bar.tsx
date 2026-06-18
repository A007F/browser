'use client';

import { useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBrowserStore } from '@/lib/browser-store';
import { X, ChevronUp, ChevronDown, Search } from 'lucide-react';

export function FindBar() {
  const { find, setFind, closeFind, nextMatch, prevMatch } = useBrowserStore();
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus when opened
  useEffect(() => {
    if (find.isOpen) {
      // Small delay to let the animation start before focusing
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [find.isOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          prevMatch();
        } else {
          nextMatch();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeFind();
      }
    },
    [nextMatch, prevMatch, closeFind]
  );

  const handleInputChange = useCallback(
    (value: string) => {
      setFind({ query: value });
    },
    [setFind]
  );

  const matchDisplay =
    find.matchCount === 0
      ? '0/0'
      : `${find.currentMatch + 1}/${find.matchCount}`;

  const noMatches = find.query.length > 0 && find.matchCount === 0;

  return (
    <AnimatePresence>
      {find.isOpen && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute top-3 left-3 z-50 flex items-center gap-1 bg-[var(--browser-bg-secondary)] ring-1 ring-[var(--browser-border)] rounded-xl shadow-2xl shadow-black/40"
          dir="rtl"
        >
          {/* Search input */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5">
            <Search className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={find.query}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="بحث في الصفحة..."
              className="w-44 bg-[var(--browser-bg-tertiary)] text-sm text-[var(--browser-text-primary)] outline-none placeholder:text-[var(--browser-text-muted)] rounded-lg px-2.5 py-1.5 ring-1 ring-[var(--browser-border)] focus:ring-teal-500/40 transition-all"
              dir="ltr"
              spellCheck={false}
            />
          </div>

          {/* Match counter */}
          <span
            className={`text-xs font-mono min-w-[3rem] text-center px-1.5 ${
              noMatches ? 'text-red-400' : 'text-[var(--browser-text-muted)]'
            }`}
          >
            {matchDisplay}
          </span>

          {/* Separator */}
          <div className="w-px h-4 bg-[var(--browser-border)]" />

          {/* Prev match */}
          <button
            className="p-1.5 rounded-lg text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            onClick={prevMatch}
            disabled={find.matchCount === 0}
            title="المطابقة السابقة (Shift+Enter)"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          {/* Next match */}
          <button
            className="p-1.5 rounded-lg text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            onClick={nextMatch}
            disabled={find.matchCount === 0}
            title="المطابقة التالية (Enter)"
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          {/* Separator */}
          <div className="w-px h-4 bg-[var(--browser-border)]" />

          {/* Close */}
          <button
            className="p-1.5 ml-0.5 mr-1 rounded-lg text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
            onClick={closeFind}
            title="إغلاق (Escape)"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
