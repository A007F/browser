'use client';

import { useCallback } from 'react';
import { useBrowserStore, type ContextMenuItem, type Tab, type BrowserSettings, type SidebarPanelType, type FindState, type DownloadItem } from '@/lib/browser-store';

interface UseContextMenuParams {
  activeTab: Tab | undefined;
  activeTabId: string | undefined;
  tabs: Tab[];
  settings: BrowserSettings;
  isDarkTheme: boolean;
  refresh: (id: string) => void;
  toggleSidebar: (panel?: SidebarPanelType) => void;
  setFind: (state: FindState) => void;
  addToast: (toast: { type: 'success' | 'error' | 'info' | 'warning'; title: string; description?: string }) => void;
  addTab: (url?: string, incognito?: boolean) => void;
  addDownload: (download: DownloadItem) => void;
  openContextMenu: (x: number, y: number, items: ContextMenuItem[]) => void;
  updateSettings: (settings: Partial<BrowserSettings>) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setShortcutsOverlayOpen: (open: boolean) => void;
}

export function useContextMenu({
  activeTab,
  activeTabId,
  tabs,
  settings,
  isDarkTheme,
  refresh,
  toggleSidebar,
  setFind,
  addToast,
  addTab,
  addDownload,
  openContextMenu,
  updateSettings,
  setCommandPaletteOpen,
  setShortcutsOverlayOpen,
}: UseContextMenuParams) {
  const handleContextMenu = useCallback((e: MouseEvent) => {
    e.preventDefault();

    const items: ContextMenuItem[] = [];

    if (activeTab?.url) {
      items.push(
        { id: 'back', label: 'رجوع', shortcut: 'Alt+→', action: () => activeTabId && useBrowserStore.getState().goBack(activeTabId) },
        { id: 'forward', label: 'أمام', shortcut: 'Alt+←', action: () => activeTabId && useBrowserStore.getState().goForward(activeTabId) },
        { id: 'refresh', label: 'تحديث', shortcut: 'Ctrl+R', action: () => activeTabId && refresh(activeTabId) },
        { id: 'sep1', label: '', separator: true, action: () => {} },
        { id: 'bookmark', label: 'إضافة للمفضلة', shortcut: 'Ctrl+D', action: () => {
          const bookmarkBtn = document.querySelector('[data-bookmark-btn]');
          if (bookmarkBtn instanceof HTMLButtonElement) bookmarkBtn.click();
        }},
        { id: 'reading-list', label: 'حفظ لقراءة لاحقة', action: () => {
          if (activeTabId) {
            const tab = useBrowserStore.getState().tabs.find(t => t.id === activeTabId);
            if (tab?.url) {
              useBrowserStore.getState().addToReadingList({
                id: `rl-${Date.now()}`,
                title: tab.title || tab.url,
                url: tab.url,
                addedAt: new Date().toISOString(),
                read: false,
              });
              addToast({ type: 'success', title: 'تم الحفظ في قائمة القراءة' });
            }
          }
        }},
        { id: 'note', label: 'إضافة ملاحظة', action: () => toggleSidebar('notes') },
        { id: 'find', label: 'بحث في الصفحة', shortcut: 'Ctrl+F', action: () => setFind({ isOpen: true, query: '', matchCount: 0, currentMatch: 0 }) },
        { id: 'sep2', label: '', separator: true, action: () => {} },
        { id: 'screenshot', label: 'التقاط شاشة', shortcut: 'Ctrl+⇧+S', action: () => {
          useBrowserStore.getState().setScreenshot({ isOpen: true });
        }},
        { id: 'web-search', label: 'بحث في الويب', shortcut: 'Ctrl+E', action: () => toggleSidebar('web-search') },
        { id: 'download', label: 'تنزيل الصفحة', action: () => {
          if (activeTab?.url) {
            addDownload({
              id: `dl-${Date.now()}`,
              name: activeTab.title || 'page.html',
              url: activeTab.url,
              size: '—',
              type: 'document',
              status: 'downloading',
              progress: 0,
              date: new Date().toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }),
            });
            let progress = 0;
            const interval = setInterval(() => {
              progress += Math.random() * 25;
              if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                const state = useBrowserStore.getState();
                const dl = state.downloads.find(d => d.url === activeTab.url);
                if (dl) state.updateDownload(dl.id, { status: 'completed', progress: 100, size: 'تم' });
              } else {
                const state = useBrowserStore.getState();
                const dl = state.downloads.find(d => d.url === activeTab.url);
                if (dl) state.updateDownload(dl.id, { progress: Math.round(progress) });
              }
            }, 500);
            addToast({ type: 'info', title: 'بدء التنزيل', description: activeTab.title || activeTab.url });
          }
        }},
        { id: 'copy-url', label: 'نسخ الرابط', action: () => {
          navigator.clipboard.writeText(activeTab.url);
          addToast({ type: 'success', title: 'تم نسخ الرابط' });
        }},
        { id: 'sep3', label: '', separator: true, action: () => {} },
        { id: 'pin', label: activeTab?.pinned ? 'إلغاء تثبيت التبويب' : 'تثبيت التبويب', shortcut: 'Ctrl+⇧+P', action: () => {
          if (activeTabId) {
            if (activeTab?.pinned) {
              useBrowserStore.getState().unpinTab(activeTabId);
            } else {
              useBrowserStore.getState().pinTab(activeTabId);
            }
          }
        }},
        { id: 'theme', label: isDarkTheme ? 'الوضع الفاتح' : 'الوضع الداكن', action: () => {
          updateSettings({ themeMode: isDarkTheme ? 'light' : 'dark' });
          addToast({ type: 'info', title: isDarkTheme ? 'تم التبديل للوضع الفاتح' : 'تم التبديل للوضع الداكن' });
        }},
        { id: 'split-view', label: settings.splitView ? 'إغلاق العرض المقسّم' : 'عرض مقسّم', action: () => {
          if (settings.splitView) {
            updateSettings({ splitView: false, splitTabId: null });
          } else if (tabs.length > 1) {
            const otherTab = tabs.find(t => t.id !== activeTabId);
            if (otherTab) {
              updateSettings({ splitView: true, splitTabId: otherTab.id });
              addToast({ type: 'info', title: 'تم تفعيل العرض المقسّم' });
            }
          } else {
            addToast({ type: 'warning', title: 'يجب فتح تبويبين على الأقل' });
          }
        }},
        { id: 'ad-blocker', label: settings.adBlocker ? 'تعطيل حظر الإعلانات' : 'تفعيل حظر الإعلانات', action: () => {
          updateSettings({ adBlocker: !settings.adBlocker });
          addToast({ type: settings.adBlocker ? 'warning' : 'success', title: settings.adBlocker ? 'تم تعطيل حظر الإعلانات' : 'تم تفعيل حظر الإعلانات' });
        }},
        { id: 'sep4', label: '', separator: true, action: () => {} },
        { id: 'permissions', label: 'أذونات المواقع', action: () => toggleSidebar('permissions') },
        { id: 'media', label: 'مشغل الوسائط', action: () => toggleSidebar('media') },
        { id: 'notifications', label: 'الإشعارات', action: () => toggleSidebar('notifications') },
        { id: 'sep5', label: '', separator: true, action: () => {} },
        { id: 'new-tab', label: 'تبويب جديد', shortcut: 'Ctrl+T', action: () => addTab() },
        { id: 'incognito', label: 'تبويب سري', shortcut: 'Ctrl+⇧+N', action: () => {
          addTab('', true);
          addToast({ type: 'info', title: 'تم فتح تبويب سري' });
        }},
        { id: 'sep6', label: '', separator: true, action: () => {} },
        { id: 'privacy', label: 'لوحة الخصوصية', action: () => toggleSidebar('privacy') },
        { id: 'chat', label: 'المساعد الذكي', action: () => toggleSidebar('chat') },
        { id: 'shortcuts', label: 'اختصارات لوحة المفاتيح', shortcut: 'F1', action: () => setShortcutsOverlayOpen(true) },
        { id: 'command', label: 'لوحة الأوامر', shortcut: 'Ctrl+K', action: () => setCommandPaletteOpen(true) },
      );
    } else {
      items.push(
        { id: 'new-tab', label: 'تبويب جديد', shortcut: 'Ctrl+T', action: () => addTab() },
        { id: 'incognito', label: 'تبويب سري', shortcut: 'Ctrl+⇧+N', action: () => addTab('', true) },
        { id: 'sep1', label: '', separator: true, action: () => {} },
        { id: 'theme', label: isDarkTheme ? 'الوضع الفاتح' : 'الوضع الداكن', action: () => {
          updateSettings({ themeMode: isDarkTheme ? 'light' : 'dark' });
          addToast({ type: 'info', title: isDarkTheme ? 'تم التبديل للوضع الفاتح' : 'تم التبديل للوضع الداكن' });
        }},
        { id: 'web-search', label: 'بحث في الويب', action: () => toggleSidebar('web-search') },
        { id: 'privacy', label: 'لوحة الخصوصية', action: () => toggleSidebar('privacy') },
        { id: 'chat', label: 'المساعد الذكي', action: () => toggleSidebar('chat') },
        { id: 'notifications', label: 'الإشعارات', action: () => toggleSidebar('notifications') },
        { id: 'shortcuts', label: 'اختصارات لوحة المفاتيح', shortcut: 'F1', action: () => setShortcutsOverlayOpen(true) },
        { id: 'command', label: 'لوحة الأوامر', shortcut: 'Ctrl+K', action: () => setCommandPaletteOpen(true) },
      );
    }

    openContextMenu(e.clientX, e.clientY, items);
  }, [activeTab, activeTabId, refresh, setFind, addToast, addTab, toggleSidebar, openContextMenu, setCommandPaletteOpen, setShortcutsOverlayOpen, settings.splitView, settings.adBlocker, updateSettings, addDownload, tabs, isDarkTheme]);

  return handleContextMenu;
}
