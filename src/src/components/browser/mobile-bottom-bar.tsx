'use client';

import { useBrowserStore } from '@/lib/browser-store';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Search,
  BookmarkPlus,
  Shield,
  Layers,
  MessageSquare,
} from 'lucide-react';

export function MobileBottomBar() {
  const {
    tabs,
    activeTabId,
    goBack,
    goForward,
    refresh,
    navigateTo,
    toggleSidebar,
    addTab,
    toggleBookmarkedUrl,
    bookmarkedUrls,
    settings,
  } = useBrowserStore();

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const canGoBack = activeTab ? activeTab.historyIndex > 0 : false;
  const canGoForward = activeTab ? activeTab.historyIndex < activeTab.history.length - 1 : false;
  const isBookmarked = activeTab?.url ? bookmarkedUrls.includes(activeTab.url) : false;

  return (
    <div className="sm:hidden flex items-center justify-around px-2 py-2 border-t border-[var(--browser-border)] bg-[var(--browser-bg-tertiary)] safe-area-bottom">
      <button
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-colors ${
          canGoBack ? 'text-[var(--browser-text-secondary)]' : 'text-[var(--browser-text-muted)]'
        }`}
        onClick={() => activeTabId && goBack(activeTabId)}
        disabled={!canGoBack}
      >
        <ArrowRight className="w-5 h-5" />
        <span className="text-[9px]">رجوع</span>
      </button>

      <button
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-colors ${
          canGoForward ? 'text-[var(--browser-text-secondary)]' : 'text-[var(--browser-text-muted)]'
        }`}
        onClick={() => activeTabId && goForward(activeTabId)}
        disabled={!canGoForward}
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-[9px]">أمام</span>
      </button>

      <button
        className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[var(--browser-text-secondary)]"
        onClick={() => activeTabId && refresh(activeTabId)}
      >
        <RotateCw className="w-5 h-5" />
        <span className="text-[9px]">تحديث</span>
      </button>

      <button
        className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[var(--browser-text-secondary)]"
        onClick={() => activeTabId && navigateTo(activeTabId, '')}
      >
        <Home className="w-5 h-5" />
        <span className="text-[9px]">الرئيسية</span>
      </button>

      <button
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-colors ${
          isBookmarked ? 'text-amber-400' : 'text-[var(--browser-text-secondary)]'
        }`}
        onClick={() => activeTab?.url && toggleBookmarkedUrl(activeTab.url)}
      >
        <BookmarkPlus className="w-5 h-5" />
        <span className="text-[9px]">مفضلة</span>
      </button>

      <button
        className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-teal-400"
        onClick={() => toggleSidebar('privacy')}
      >
        <Shield className="w-5 h-5" />
        <span className="text-[9px]">خصوصية</span>
      </button>

      <button
        className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-purple-400"
        onClick={() => toggleSidebar('chat')}
      >
        <MessageSquare className="w-5 h-5" />
        <span className="text-[9px]">مساعد</span>
      </button>

      <div className="relative">
        <button
          className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-[var(--browser-text-secondary)]"
          onClick={() => toggleSidebar('bookmarks')}
        >
          <Layers className="w-5 h-5" />
          <span className="text-[9px]">تبويبات</span>
        </button>
        {tabs.length > 1 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 flex items-center justify-center rounded-full bg-teal-500 text-[9px] text-white font-medium px-1">
            {tabs.length}
          </span>
        )}
      </div>
    </div>
  );
}
