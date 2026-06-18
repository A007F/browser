'use client';

import { useEffect, useRef } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { motion, AnimatePresence } from 'framer-motion';

const MENU_MIN_WIDTH = 180;
const MENU_ITEM_HEIGHT = 36;
const SEPARATOR_HEIGHT = 9;
const EDGE_PADDING = 8;

export function ContextMenu() {
  const { contextMenu, closeContextMenu } = useBrowserStore();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on click outside and Escape key
  useEffect(() => {
    if (!contextMenu.isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeContextMenu();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeContextMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [contextMenu.isOpen, closeContextMenu]);

  if (!contextMenu.isOpen || contextMenu.items.length === 0) return null;

  // Estimate menu dimensions for viewport clamping
  const estimatedHeight = contextMenu.items.reduce((acc, item) => {
    return acc + (item.separator ? SEPARATOR_HEIGHT : MENU_ITEM_HEIGHT);
  }, 0);

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 768;

  let adjustedX = contextMenu.x;
  let adjustedY = contextMenu.y;

  // Clamp to viewport bounds
  if (adjustedX + MENU_MIN_WIDTH > viewportWidth) {
    adjustedX = viewportWidth - MENU_MIN_WIDTH - EDGE_PADDING;
  }
  if (adjustedY + estimatedHeight > viewportHeight) {
    adjustedY = viewportHeight - estimatedHeight - EDGE_PADDING;
  }
  if (adjustedX < EDGE_PADDING) adjustedX = EDGE_PADDING;
  if (adjustedY < EDGE_PADDING) adjustedY = EDGE_PADDING;

  return (
    <AnimatePresence>
      {contextMenu.isOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.12, ease: 'easeOut' }}
          className="fixed z-50 min-w-[180px] max-w-[260px] bg-[var(--browser-bg-secondary)] ring-1 ring-[var(--browser-border)] rounded-xl shadow-2xl shadow-black/40 py-1.5 overflow-hidden"
          style={{ left: adjustedX, top: adjustedY }}
        >
          {contextMenu.items.map((item, index) => {
            if (item.separator) {
              return (
                <div
                  key={item.id || `sep-${index}`}
                  className="my-1 mx-2 border-t border-[var(--browser-border)]"
                />
              );
            }

            return (
              <button
                key={item.id}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--browser-text-secondary)] hover:bg-teal-500/10 transition-colors duration-100 cursor-pointer"
                onClick={() => {
                  item.action?.();
                  closeContextMenu();
                }}
              >
                {/* Icon as small colored circle (3px) before the label */}
                {item.icon && (
                  <span
                    className="w-[3px] h-[3px] rounded-full flex-shrink-0 bg-teal-400"
                    aria-hidden="true"
                  />
                )}

                {/* Label */}
                <span className="truncate">{item.label}</span>

                {/* Shortcut on the left side (end side in RTL) */}
                {item.shortcut && (
                  <span className="text-[var(--browser-text-muted)] font-mono text-[10px] ms-auto">
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
