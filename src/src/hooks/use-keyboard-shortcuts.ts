'use client';

import { useCallback } from 'react';
import { useBrowserStore, type Tab, type SidebarPanelType, type FindState, type AutofillPopup } from '@/lib/browser-store';

interface UseKeyboardShortcutsParams {
  activeTabId: string | undefined;
  activeTab: Tab | undefined;
  addTab: () => void;
  removeTab: (id: string) => void;
  refresh: (id: string) => void;
  toggleSidebar: (panel?: SidebarPanelType) => void;
  setFind: (state: FindState) => void;
  addToast: (toast: { type: 'success' | 'error' | 'info' | 'warning'; title: string; description?: string }) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  commandPaletteOpen: boolean;
  setShortcutsOverlayOpen: (open: boolean) => void;
  openAutofillPopup: (popup: AutofillPopup) => void;
}

export function useKeyboardShortcuts({
  activeTabId,
  activeTab,
  addTab,
  removeTab,
  refresh,
  toggleSidebar,
  setFind,
  addToast,
  setCommandPaletteOpen,
  commandPaletteOpen,
  setShortcutsOverlayOpen,
  openAutofillPopup,
}: UseKeyboardShortcutsParams) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const isCtrl = e.ctrlKey || e.metaKey;

    // Ctrl+K: Toggle command palette
    if (isCtrl && e.key === 'k') {
      e.preventDefault();
      setCommandPaletteOpen(!commandPaletteOpen);
    }

    // Ctrl+T: New tab
    if (isCtrl && e.key === 't') {
      e.preventDefault();
      addTab();
    }

    // Ctrl+W: Close tab
    if (isCtrl && e.key === 'w') {
      e.preventDefault();
      if (activeTabId) removeTab(activeTabId);
    }

    // Ctrl+L: Focus URL bar
    if (isCtrl && e.key === 'l') {
      e.preventDefault();
      const input = document.querySelector<HTMLInputElement>('input[dir="ltr"]');
      if (input) {
        input.focus();
        input.select();
      }
    }

    // Ctrl+R / F5: Refresh
    if ((isCtrl && e.key === 'r') || e.key === 'F5') {
      e.preventDefault();
      if (activeTabId) refresh(activeTabId);
    }

    // Ctrl+D: Bookmark
    if (isCtrl && e.key === 'd') {
      e.preventDefault();
      const bookmarkBtn = document.querySelector('[data-bookmark-btn]');
      if (bookmarkBtn instanceof HTMLButtonElement) bookmarkBtn.click();
    }

    // Ctrl+H: History sidebar
    if (isCtrl && e.key === 'h') {
      e.preventDefault();
      toggleSidebar('history');
    }

    // Ctrl+B: Bookmarks sidebar
    if (isCtrl && e.key === 'b') {
      e.preventDefault();
      toggleSidebar('bookmarks');
    }

    // Ctrl+Shift+N: Network monitor
    if (isCtrl && e.shiftKey && e.key === 'N') {
      e.preventDefault();
      toggleSidebar('network');
    }

    // Ctrl+F: Find in page
    if (isCtrl && e.key === 'f') {
      e.preventDefault();
      setFind({ isOpen: true, query: '', matchCount: 0, currentMatch: 0 });
    }

    // F1: Shortcuts overlay
    if (e.key === 'F1') {
      e.preventDefault();
      setShortcutsOverlayOpen(true);
    }

    // Ctrl+= / Ctrl++: Zoom in
    if (isCtrl && (e.key === '=' || e.key === '+')) {
      e.preventDefault();
      if (activeTabId) useBrowserStore.getState().zoomIn(activeTabId);
    }

    // Ctrl+-: Zoom out
    if (isCtrl && e.key === '-') {
      e.preventDefault();
      if (activeTabId) useBrowserStore.getState().zoomOut(activeTabId);
    }

    // Ctrl+0: Reset zoom
    if (isCtrl && e.key === '0') {
      e.preventDefault();
      if (activeTabId) useBrowserStore.getState().zoomReset(activeTabId);
    }

    // Alt+ArrowLeft: Go back
    if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      if (activeTabId && activeTab && activeTab.historyIndex > 0) {
        useBrowserStore.getState().goBack(activeTabId);
      }
    }

    // Alt+ArrowRight: Go forward
    if (e.altKey && e.key === 'ArrowRight') {
      e.preventDefault();
      if (activeTabId && activeTab && activeTab.historyIndex < activeTab.history.length - 1) {
        useBrowserStore.getState().goForward(activeTabId);
      }
    }

    // Ctrl+1-9: Switch to tab by index
    if (isCtrl && e.key >= '1' && e.key <= '9') {
      e.preventDefault();
      const index = parseInt(e.key) - 1;
      const state = useBrowserStore.getState();
      if (index < state.tabs.length) {
        state.setActiveTab(state.tabs[index].id);
      }
    }

    // Ctrl+Shift+S: Screenshot tool
    if (isCtrl && e.shiftKey && e.key === 'S') {
      e.preventDefault();
      useBrowserStore.getState().setScreenshot({ isOpen: true });
    }

    // Ctrl+Shift+P: Pin/Unpin tab
    if (isCtrl && e.shiftKey && e.key === 'P') {
      e.preventDefault();
      if (activeTabId) {
        const tab = useBrowserStore.getState().tabs.find(t => t.id === activeTabId);
        if (tab) {
          if (tab.pinned) {
            useBrowserStore.getState().unpinTab(activeTabId);
            addToast({ type: 'info', title: 'تم إلغاء تثبيت التبويب' });
          } else {
            useBrowserStore.getState().pinTab(activeTabId);
            addToast({ type: 'info', title: 'تم تثبيت التبويب' });
          }
        }
      }
    }

    // Ctrl+J: Open downloads
    if (isCtrl && e.key === 'j') {
      e.preventDefault();
      toggleSidebar('downloads');
    }

    // Ctrl+E: Web search
    if (isCtrl && e.key === 'e') {
      e.preventDefault();
      toggleSidebar('web-search');
    }

    // Ctrl+Shift+L: Autofill
    if (isCtrl && e.shiftKey && e.key === 'L') {
      e.preventDefault();
      if (activeTab?.url) {
        try {
          const domain = new URL(activeTab.url).hostname.replace(/^www\./, '');
          const hasPasswords = useBrowserStore.getState().passwords.some(
            (p) => p.site.toLowerCase().includes(domain.toLowerCase()) || domain.toLowerCase().includes(p.site.toLowerCase())
          );
          if (hasPasswords) {
            openAutofillPopup({
              x: window.innerWidth / 2 - 140,
              y: 120,
              domain,
              fieldId: 'autofill-shortcut',
              fieldType: 'username',
            });
          } else {
            addToast({ type: 'info', title: 'لا توجد بيانات محفوظة لهذا الموقع' });
          }
        } catch {
          // Invalid URL
        }
      }
    }

    // Ctrl+P: Print
    if (isCtrl && e.key === 'p' && !e.shiftKey) {
      e.preventDefault();
      window.print();
    }

    // Ctrl+Tab: Switch to next tab
    if (isCtrl && e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const state = useBrowserStore.getState();
      const { tabs, activeTabId: currentTabId } = state;
      if (tabs.length > 1 && currentTabId) {
        const currentIndex = tabs.findIndex((t) => t.id === currentTabId);
        const nextIndex = (currentIndex + 1) % tabs.length;
        state.setActiveTab(tabs[nextIndex].id);
      }
    }

    // Ctrl+Shift+Tab: Switch to previous tab
    if (isCtrl && e.shiftKey && e.key === 'Tab') {
      e.preventDefault();
      const state = useBrowserStore.getState();
      const { tabs, activeTabId: currentTabId } = state;
      if (tabs.length > 1 && currentTabId) {
        const currentIndex = tabs.findIndex((t) => t.id === currentTabId);
        const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        state.setActiveTab(tabs[prevIndex].id);
      }
    }
  }, [activeTabId, activeTab, addTab, removeTab, refresh, toggleSidebar, setFind, addToast, setCommandPaletteOpen, commandPaletteOpen, setShortcutsOverlayOpen, openAutofillPopup]);

  return handleKeyDown;
}
