'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useBrowserStore } from '@/lib/browser-store';
import { X, Keyboard } from 'lucide-react';

const shortcutGroups = [
  {
    title: 'التبويبات',
    shortcuts: [
      { keys: 'Ctrl+T', label: 'تبويب جديد' },
      { keys: 'Ctrl+W', label: 'إغلاق التبويب' },
      { keys: 'Ctrl+⇧+N', label: 'تبويب سري' },
      { keys: 'Ctrl+1-9', label: 'الانتقال لتبويب' },
    ],
  },
  {
    title: 'التنقل',
    shortcuts: [
      { keys: 'Ctrl+L', label: 'شريط العنوان' },
      { keys: 'Ctrl+R', label: 'تحديث' },
      { keys: 'F5', label: 'تحديث' },
      { keys: 'Alt+←', label: 'رجوع' },
      { keys: 'Alt+→', label: 'أمام' },
    ],
  },
  {
    title: 'الأدوات',
    shortcuts: [
      { keys: 'Ctrl+D', label: 'إضافة للمفضلة' },
      { keys: 'Ctrl+F', label: 'بحث في الصفحة' },
      { keys: 'Ctrl+K', label: 'لوحة الأوامر' },
      { keys: 'Ctrl+⇧+S', label: 'التقاط شاشة' },
      { keys: 'F1', label: 'اختصارات لوحة المفاتيح' },
    ],
  },
  {
    title: 'العرض',
    shortcuts: [
      { keys: 'Ctrl++', label: 'تكبير' },
      { keys: 'Ctrl+-', label: 'تصغير' },
      { keys: 'Ctrl+0', label: 'حجم أصلي' },
    ],
  },
  {
    title: 'اللوحات الجانبية',
    shortcuts: [
      { keys: 'Ctrl+B', label: 'المفضلة' },
      { keys: 'Ctrl+H', label: 'السجل' },
    ],
  },
];

export function ShortcutsOverlay() {
  const { shortcutsOverlayOpen, setShortcutsOverlayOpen } = useBrowserStore();

  return (
    <AnimatePresence>
      {shortcutsOverlayOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => setShortcutsOverlayOpen(false)}
          dir="rtl"
        >
          <motion.div
            className="max-w-lg w-full mx-4 bg-[var(--browser-bg-secondary)] rounded-2xl ring-1 ring-[var(--browser-border)] shadow-2xl shadow-black/50 overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--browser-border)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
                  <Keyboard className="w-4 h-4 text-teal-400" />
                </div>
                <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">اختصارات لوحة المفاتيح</h2>
              </div>
              <button
                className="p-1.5 rounded-lg text-[var(--browser-text-secondary)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
                onClick={() => setShortcutsOverlayOpen(false)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="max-h-[60vh] overflow-y-auto p-5 space-y-5 scrollbar-thin">
              {shortcutGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="text-[11px] font-medium text-[var(--browser-text-muted)] mb-2.5 uppercase tracking-wider">
                    {group.title}
                  </h3>
                  <div className="space-y-1.5">
                    {group.shortcuts.map((shortcut) => (
                      <div
                        key={shortcut.keys}
                        className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-[var(--browser-bg-tertiary)] transition-colors"
                      >
                        <span className="text-xs text-[var(--browser-text-secondary)]">{shortcut.label}</span>
                        <kbd className="px-2 py-1 rounded-md bg-[var(--browser-bg-primary)] text-[11px] text-[var(--browser-text-secondary)] font-mono ring-1 ring-[var(--browser-border)]">
                          {shortcut.keys}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[var(--browser-border)]">
              <p className="text-[10px] text-[var(--browser-text-muted)] text-center">
                اضغط <kbd className="px-1 py-0.5 rounded bg-[var(--browser-bg-tertiary)] font-mono ring-1 ring-[var(--browser-border)]">F1</kbd> أو <kbd className="px-1 py-0.5 rounded bg-[var(--browser-bg-tertiary)] font-mono ring-1 ring-[var(--browser-border)]">Esc</kbd> للإغلاق
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
