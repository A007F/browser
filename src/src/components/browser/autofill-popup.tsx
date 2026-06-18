'use client';

import { useEffect, useRef, useState } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { decryptPassword } from '@/lib/crypto-utils';
import { KeyRound, Globe, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function AutofillPopup() {
  const {
    autofillPopup,
    closeAutofillPopup,
    passwords,
    addToast,
    toggleSidebar,
    closeSidebar,
  } = useBrowserStore();

  const popupRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!autofillPopup.isOpen) return;

    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        closeAutofillPopup();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAutofillPopup();
      }
    };

    // Delay to prevent immediate close from the same click that opened it
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClick);
      document.addEventListener('keydown', handleKeyDown);
    }, 100);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [autofillPopup.isOpen, closeAutofillPopup]);

  // Find matching passwords for the current domain
  const matchingPasswords = passwords.filter((p) =>
    autofillPopup.domain && p.site.toLowerCase().includes(autofillPopup.domain.toLowerCase())
  );

  const handleFill = async (username: string, encryptedPassword: string) => {
    // Decrypt password for autofill
    const password = await decryptPassword(encryptedPassword);
    // Simulate form fill with decrypted credentials
    void password; // Used in real autofill implementation
    closeAutofillPopup();
    addToast({
      type: 'success',
      title: 'تم ملء النموذج تلقائياً',
      description: `تم ملء بيانات المستخدم: ${username}`,
    });
  };

  const handleManagePasswords = () => {
    closeAutofillPopup();
    closeSidebar();
    setTimeout(() => {
      toggleSidebar('passwords');
    }, 100);
  };

  // Calculate popup position, keeping it within viewport
  const getPopupPosition = () => {
    let x = autofillPopup.x;
    let y = autofillPopup.y;

    if (typeof window !== 'undefined') {
      const maxWidth = 280;
      const maxHeight = 320;

      if (x + maxWidth > window.innerWidth) {
        x = window.innerWidth - maxWidth - 12;
      }
      if (y + maxHeight > window.innerHeight) {
        y = autofillPopup.y - maxHeight;
      }
    }

    return { x, y };
  };

  const position = getPopupPosition();

  return (
    <AnimatePresence>
      {autofillPopup.isOpen && (
        <motion.div
          ref={popupRef}
          initial={{ opacity: 0, scale: 0.9, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -8 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed z-[100] w-[280px] rounded-xl border border-[var(--browser-border)] shadow-2xl shadow-black/30 overflow-hidden"
          style={{
            left: position.x,
            top: position.y,
            background: 'var(--browser-bg-secondary)',
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[var(--browser-border)] bg-[var(--browser-bg-tertiary)]">
            <KeyRound className="w-4 h-4 text-[var(--browser-accent)]" />
            <span className="text-xs font-medium text-[var(--browser-text-primary)]">
              ملء تلقائي
            </span>
            <span className="text-[10px] text-[var(--browser-text-muted)] mr-auto" dir="ltr">
              {autofillPopup.domain}
            </span>
          </div>

          {/* Matching entries */}
          <div className="max-h-64 overflow-y-auto">
            {matchingPasswords.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <KeyRound className="w-8 h-8 text-[var(--browser-text-muted)] mx-auto mb-2 opacity-40" />
                <p className="text-xs text-[var(--browser-text-muted)]">
                  لا توجد بيانات محفوظة لهذا الموقع
                </p>
              </div>
            ) : (
              <div className="py-1">
                {matchingPasswords.map((entry, index) => (
                  <motion.button
                    key={entry.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.15 }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-[var(--browser-accent-dim)] transition-colors text-right"
                    onClick={() => handleFill(entry.username, entry.password)}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--browser-bg-tertiary)] flex items-center justify-center flex-shrink-0">
                      <Globe className="w-4 h-4 text-[var(--browser-accent)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-[var(--browser-text-primary)] truncate" dir="ltr">
                        {entry.username}
                      </div>
                      <div className="text-[10px] text-[var(--browser-text-muted)] flex items-center gap-1 mt-0.5" dir="ltr">
                        <span className="flex gap-0.5">
                          {Array.from({ length: Math.min(entry.passwordLength || 8, 8) }).map((_, i) => (
                            <span key={i} className="w-1 h-1 rounded-full bg-[var(--browser-text-muted)]" />
                          ))}
                        </span>
                        <span>{entry.passwordLength || '?'} حرف</span>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-[var(--browser-border)] px-2 py-1.5 bg-[var(--browser-bg-tertiary)]">
            <button
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[11px] text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
              onClick={handleManagePasswords}
            >
              <Settings className="w-3.5 h-3.5" />
              إدارة كلمات المرور
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
