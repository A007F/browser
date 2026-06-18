'use client';

import { useMemo } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AutofillIndicatorProps {
  onOpenAutofill: () => void;
}

export function AutofillIndicator({ onOpenAutofill }: AutofillIndicatorProps) {
  const { tabs, activeTabId, passwords } = useBrowserStore();

  const activeTab = tabs.find((t) => t.id === activeTabId);

  // Get current domain from active tab URL
  const currentDomain = useMemo(() => {
    if (!activeTab?.url) return '';
    try {
      return new URL(activeTab.url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }, [activeTab]);

  // Count matching passwords for current domain
  const matchCount = useMemo(() => {
    if (!currentDomain) return 0;
    return passwords.filter((p) =>
      p.site.toLowerCase().includes(currentDomain.toLowerCase()) ||
      currentDomain.toLowerCase().includes(p.site.toLowerCase())
    ).length;
  }, [currentDomain, passwords]);

  return (
    <AnimatePresence>
      {matchCount > 0 && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.15 }}
          className="relative flex-shrink-0 p-1 sm:p-1.5 rounded-md text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
          onClick={onOpenAutofill}
          title={`ملء تلقائي (${matchCount} بيانات محفوظة) - Ctrl+Shift+L`}
        >
          <KeyRound className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] flex items-center justify-center rounded-full bg-[var(--browser-accent)] text-[8px] font-bold text-white leading-none px-[3px]">
            {matchCount}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
