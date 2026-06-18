'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Shield,
  ShieldCheck,
  BookmarkPlus,
  BookmarkCheck,
  Loader2,
  Search,
  BookOpen,
  Clock,
  Settings,
  Download,
  EyeOff,
  Wifi,
  ZoomIn,
  ZoomOut,
  KeyRound,
  MessageSquare,
  StickyNote,
  Command,
  Columns2,
  Keyboard,
  Sun,
  Moon,
  Camera,
  Globe,
  Music,
  Bell,
  Search as SearchIcon,
  MoreVertical,
  Printer,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';

// ── Menu item type for the mobile "more" dropdown ──────────────
interface MoreMenuItem {
  id: string;
  icon: LucideIcon;
  label: string;
  className?: string;
  onClick: () => void;
}

export function AddressBar() {
  const tabs = useBrowserStore((s) => s.tabs);
  const activeTabId = useBrowserStore((s) => s.activeTabId);
  const navigateTo = useBrowserStore((s) => s.navigateTo);
  const goBack = useBrowserStore((s) => s.goBack);
  const goForward = useBrowserStore((s) => s.goForward);
  const refresh = useBrowserStore((s) => s.refresh);
  const toggleSidebar = useBrowserStore((s) => s.toggleSidebar);
  const updateTab = useBrowserStore((s) => s.updateTab);
  const bookmarkedUrls = useBrowserStore((s) => s.bookmarkedUrls);
  const toggleBookmarkedUrl = useBrowserStore((s) => s.toggleBookmarkedUrl);
  const settings = useBrowserStore((s) => s.settings);
  const updateSettings = useBrowserStore((s) => s.updateSettings);
  const zoomIn = useBrowserStore((s) => s.zoomIn);
  const zoomOut = useBrowserStore((s) => s.zoomOut);
  const zoomReset = useBrowserStore((s) => s.zoomReset);
  const setFind = useBrowserStore((s) => s.setFind);
  const setCommandPaletteOpen = useBrowserStore((s) => s.setCommandPaletteOpen);
  const setShortcutsOverlayOpen = useBrowserStore((s) => s.setShortcutsOverlayOpen);
  const setScreenshot = useBrowserStore((s) => s.setScreenshot);
  const addToast = useBrowserStore((s) => s.addToast);
  const notifications = useBrowserStore((s) => s.notifications);
  const passwords = useBrowserStore((s) => s.passwords);
  const openAutofillPopup = useBrowserStore((s) => s.openAutofillPopup);

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [bookmarkAnim, setBookmarkAnim] = useState(false);
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsTimeoutRef = useRef<NodeJS.Timeout>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const zoomMenuRef = useRef<HTMLDivElement>(null);

  const isCurrentPageBookmarked = activeTab?.url
    ? bookmarkedUrls.includes(activeTab.url)
    : false;

  // Determine effective theme
  const isDarkTheme = (() => {
    if (settings.themeMode === 'system') {
      if (typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      return true;
    }
    return settings.themeMode === 'dark';
  })();

  // Close more menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
      if (zoomMenuRef.current && !zoomMenuRef.current.contains(e.target as Node)) {
        setShowZoomMenu(false);
      }
    };
    if (showMoreMenu || showZoomMenu) {
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }
  }, [showMoreMenu, showZoomMenu]);

  const fetchSuggestions = async (query: string) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch {
      setSuggestions([]);
    }
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setShowSuggestions(true);
    if (suggestionsTimeoutRef.current) clearTimeout(suggestionsTimeoutRef.current);
    suggestionsTimeoutRef.current = setTimeout(() => fetchSuggestions(value), 300);
  };

  const searchEngineUrls: Record<string, string> = {
    duckduckgo: 'https://duckduckgo.com/?q=',
    google: 'https://www.google.com/search?q=',
    bing: 'https://www.bing.com/search?q=',
    startpage: 'https://www.startpage.com/sp/search?q=',
  };

  const handleNavigate = (url?: string) => {
    const targetUrl = url || inputValue;
    if (!targetUrl || !activeTabId) return;

    let finalUrl = targetUrl.trim();
    if (finalUrl.includes(' ') || (!finalUrl.includes('.') && !finalUrl.startsWith('http'))) {
      const searchUrl = searchEngineUrls[settings.searchEngine] || searchEngineUrls.duckduckgo;
      finalUrl = `${searchUrl}${encodeURIComponent(finalUrl)}`;
    } else if (!finalUrl.startsWith('http')) {
      finalUrl = `https://${finalUrl}`;
    }

    navigateTo(activeTabId, finalUrl);
    setShowSuggestions(false);
    inputRef.current?.blur();
  };

  const handleBookmarkToggle = async () => {
    if (!activeTab?.url || !activeTabId) return;

    toggleBookmarkedUrl(activeTab.url);
    setBookmarkAnim(true);
    setTimeout(() => setBookmarkAnim(false), 600);

    if (!isCurrentPageBookmarked) {
      try {
        await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: activeTab.title || activeTab.url,
            url: activeTab.url,
          }),
        });
      } catch {
        // silent
      }
    } else {
      try {
        const res = await fetch('/api/bookmarks');
        const bookmarks = await res.json();
        const bm = Array.isArray(bookmarks)
          ? bookmarks.find((b: { url: string }) => b.url === activeTab.url)
          : null;
        if (bm) {
          await fetch('/api/bookmarks', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: bm.id }),
          });
        }
      } catch {
        // silent
      }
    }
  };

  const canGoBack = activeTab ? activeTab.historyIndex > 0 : false;
  const canGoForward = activeTab ? activeTab.historyIndex < activeTab.history.length - 1 : false;
  const isSecure = activeTab?.url?.startsWith('https://');
  const displayValue = isFocused ? inputValue : (activeTab?.url || '');
  const isLoading = activeTab?.loading;
  const currentZoom = activeTab?.zoom || 100;
  const isZoomed = currentZoom !== 100;

  // Autofill: count matching passwords for current domain
  const autofillMatchCount = useMemo(() => {
    if (!activeTab?.url) return 0;
    try {
      const domain = new URL(activeTab.url).hostname.replace(/^www\./, '');
      return passwords.filter((p) =>
        p.site.toLowerCase().includes(domain.toLowerCase()) || domain.toLowerCase().includes(p.site.toLowerCase())
      ).length;
    } catch {
      return 0;
    }
  }, [activeTab, passwords]);

  const handleAutofillFromBar = useCallback(() => {
    if (!activeTab?.url || !activeTabId) return;
    try {
      const domain = new URL(activeTab.url).hostname.replace(/^www\./, '');
      openAutofillPopup({
        x: window.innerWidth / 2 - 140,
        y: 120,
        domain,
        fieldId: 'autofill-address-bar',
        fieldType: 'username',
      });
    } catch {
      // Invalid URL
    }
  }, [activeTab, activeTabId, openAutofillPopup]);

  // ── Build the "more" menu items (for mobile) ─────────────────
  const moreMenuItems: MoreMenuItem[] = [
    {
      id: 'screenshot',
      icon: Camera,
      label: 'التقاط شاشة',
      className: 'text-[var(--browser-text-muted)] hover:text-teal-400',
      onClick: () => { setScreenshot({ isOpen: true }); setShowMoreMenu(false); },
    },
    {
      id: 'chat',
      icon: MessageSquare,
      label: 'المساعد الذكي',
      className: 'text-purple-400',
      onClick: () => { toggleSidebar('chat'); setShowMoreMenu(false); },
    },
    {
      id: 'privacy',
      icon: ShieldCheck,
      label: 'لوحة الخصوصية',
      className: 'text-teal-400',
      onClick: () => { toggleSidebar('privacy'); setShowMoreMenu(false); },
    },
    {
      id: 'bookmarks',
      icon: BookmarkPlus,
      label: 'المفضلة',
      onClick: () => { toggleSidebar('bookmarks'); setShowMoreMenu(false); },
    },
    {
      id: 'reading-list',
      icon: BookOpen,
      label: 'قائمة القراءة',
      className: 'text-teal-400/60',
      onClick: () => { toggleSidebar('reading-list'); setShowMoreMenu(false); },
    },
    {
      id: 'notes',
      icon: StickyNote,
      label: 'الملاحظات',
      className: 'text-amber-400/60',
      onClick: () => { toggleSidebar('notes'); setShowMoreMenu(false); },
    },
    {
      id: 'passwords',
      icon: KeyRound,
      label: 'كلمات المرور',
      onClick: () => { toggleSidebar('passwords'); setShowMoreMenu(false); },
    },
    {
      id: 'permissions',
      icon: Globe,
      label: 'أذونات المواقع',
      onClick: () => { toggleSidebar('permissions'); setShowMoreMenu(false); },
    },
    {
      id: 'media',
      icon: Music,
      label: 'مشغل الوسائط',
      onClick: () => { toggleSidebar('media'); setShowMoreMenu(false); },
    },
    {
      id: 'history',
      icon: Clock,
      label: 'السجل',
      onClick: () => { toggleSidebar('history'); setShowMoreMenu(false); },
    },
    {
      id: 'downloads',
      icon: Download,
      label: 'التنزيلات',
      onClick: () => { toggleSidebar('downloads'); setShowMoreMenu(false); },
    },
    {
      id: 'split-view',
      icon: Columns2,
      label: 'عرض مقسّم',
      className: settings.splitView ? 'text-teal-400' : undefined,
      onClick: () => {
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
        setShowMoreMenu(false);
      },
    },
    {
      id: 'shortcuts',
      icon: Keyboard,
      label: 'اختصارات لوحة المفاتيح',
      onClick: () => { setShortcutsOverlayOpen(true); setShowMoreMenu(false); },
    },
    {
      id: 'settings',
      icon: Settings,
      label: 'الإعدادات',
      onClick: () => { toggleSidebar('settings'); setShowMoreMenu(false); },
    },
    {
      id: 'notifications',
      icon: Bell,
      label: 'الإشعارات',
      className: notifications.some(n => !n.read) ? 'text-amber-400' : undefined,
      onClick: () => { toggleSidebar('notifications'); setShowMoreMenu(false); },
    },
    {
      id: 'web-search',
      icon: SearchIcon,
      label: 'بحث في الويب',
      className: 'text-teal-400/60',
      onClick: () => { toggleSidebar('web-search'); setShowMoreMenu(false); },
    },
    {
      id: 'command-palette',
      icon: Command,
      label: 'لوحة الأوامر',
      className: 'text-teal-400/80',
      onClick: () => { setCommandPaletteOpen(true); setShowMoreMenu(false); },
    },
    {
      id: 'print',
      icon: Printer,
      label: 'طباعة',
      className: 'text-[var(--browser-text-muted)]',
      onClick: () => { window.print(); setShowMoreMenu(false); },
    },
  ];

  return (
    <div className="relative">
      <div className="flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 bg-[var(--browser-bg-tertiary)] border-b border-[var(--browser-border)]">
        {/* Incognito indicator */}
        {activeTab?.isIncognito && (
          <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-400">
            <EyeOff className="w-3 h-3" />
            <span className="text-[10px] font-medium">سري</span>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex items-center gap-0 sm:gap-0.5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            className={`p-1 sm:p-1.5 rounded-md transition-colors ${
              canGoBack ? 'text-[var(--browser-text-secondary)] hover:bg-white/10' : 'text-gray-600 cursor-not-allowed'
            }`}
            onClick={() => activeTabId && goBack(activeTabId)}
            disabled={!canGoBack}
            title="رجوع (Alt+→)"
          >
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className={`p-1 sm:p-1.5 rounded-md transition-colors ${
              canGoForward ? 'text-[var(--browser-text-secondary)] hover:bg-white/10' : 'text-gray-600 cursor-not-allowed'
            }`}
            onClick={() => activeTabId && goForward(activeTabId)}
            disabled={!canGoForward}
            title="أمام (Alt+←)"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="p-1 sm:p-1.5 rounded-md text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => activeTabId && refresh(activeTabId)}
            title="تحديث (Ctrl+R)"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
            ) : (
              <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </motion.button>
          {/* Home button - hidden on mobile */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => activeTabId && navigateTo(activeTabId, '')}
            title="الرئيسية"
          >
            <Home className="w-4 h-4" />
          </motion.button>
        </div>

        {/* URL bar */}
        <div className="flex-1 min-w-0 relative">
          <div
            className={`
              flex items-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-3 py-1 sm:py-1.5 transition-all duration-300
              ${isFocused ? 'bg-[var(--browser-input-bg)] ring-2 ring-[var(--browser-accent)]/40 shadow-[0_0_12px_rgba(20,184,166,0.15)]' : 'bg-[var(--browser-input-bg)]/50 hover:bg-[var(--browser-input-bg)]/70 ring-1 ring-transparent'}
            `}
          >
            {/* Security indicator */}
            {activeTab?.url && !isFocused && (
              <div className={`flex-shrink-0 hidden sm:block ${isSecure ? 'animate-security-pulse' : ''}`}>
                {isSecure ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                ) : (
                  <Shield className="w-3.5 h-3.5 text-yellow-500" />
                )}
              </div>
            )}
            {isFocused && (
              <div className="flex-shrink-0">
                <Search className="w-3.5 h-3.5 text-teal-400" />
              </div>
            )}

            <input
              ref={inputRef}
              type="text"
              value={displayValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onFocus={() => {
                setIsFocused(true);
                setInputValue(activeTab?.url || '');
                setShowSuggestions(true);
                setTimeout(() => inputRef.current?.select(), 0);
              }}
              onBlur={() => {
                setTimeout(() => {
                  setIsFocused(false);
                  setShowSuggestions(false);
                }, 200);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNavigate();
                if (e.key === 'Escape') {
                  setIsFocused(false);
                  inputRef.current?.blur();
                }
              }}
              placeholder="ابحث أو أدخل عنوان URL... (Ctrl+L)"
              className="flex-1 bg-transparent text-xs sm:text-sm text-[var(--browser-text-primary)] outline-none placeholder:text-[var(--browser-text-muted)] min-w-0"
              dir="ltr"
            />

            {/* Proxy indicator - hidden on mobile */}
            {activeTab?.url && (settings.proxyMode || activeTab.proxyMode) && !isFocused && (
              <div className="flex-shrink-0 hidden sm:block" title="وضع البروكسي مفعّل">
                <Wifi className="w-3.5 h-3.5 text-teal-400" />
              </div>
            )}

            {/* Reader mode toggle - hidden on mobile */}
            {activeTab?.url && (
              <button
                className={`hidden sm:block flex-shrink-0 p-0.5 rounded transition-colors ${
                  activeTab.readerMode
                    ? 'text-teal-400 hover:text-teal-300'
                    : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)]'
                }`}
                onClick={() => {
                  if (activeTabId) {
                    updateTab(activeTabId, { readerMode: !activeTab.readerMode });
                  }
                }}
                title="وضع القراءة"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Autofill indicator in URL bar */}
            {autofillMatchCount > 0 && !isFocused && (
              <button
                className="flex-shrink-0 hidden sm:flex items-center gap-0.5 p-0.5 rounded text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
                onClick={handleAutofillFromBar}
                title={`ملء تلقائي (${autofillMatchCount} بيانات) - Ctrl+Shift+L`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="text-[9px] font-medium leading-none">{autofillMatchCount}</span>
              </button>
            )}

            {/* Zoom indicator - hidden on mobile */}
            {isZoomed && (
              <button
                className="hidden sm:block flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-colors"
                onClick={() => setShowZoomMenu(!showZoomMenu)}
                title="التكبير/التصغير"
              >
                {currentZoom}%
              </button>
            )}
          </div>

          {/* Search suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--browser-bg-tertiary)] rounded-lg border border-[var(--browser-border)] shadow-xl z-50 overflow-hidden">
              {suggestions.map((suggestion, i) => (
                <button
                  key={i}
                  className="w-full text-left px-3 py-2 text-sm text-[var(--browser-text-secondary)] hover:bg-teal-500/10 hover:text-white transition-colors flex items-center gap-2"
                  onMouseDown={() => handleNavigate(suggestion)}
                  dir="ltr"
                >
                  <Search className="w-3 h-3 text-[var(--browser-text-muted)] flex-shrink-0" />
                  <span className="truncate">{suggestion}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons - desktop: all visible, mobile: only bookmark + theme + more */}
        <div className="flex items-center gap-0.5">
          {/* Bookmark button - always visible */}
          {activeTab?.url && (
            <motion.button
              animate={bookmarkAnim ? { scale: [1, 1.3, 0.9, 1.15, 1] } : { scale: 1 }}
              transition={{ duration: 0.5 }}
              className={`p-1 sm:p-1.5 rounded-md transition-colors ${
                isCurrentPageBookmarked
                  ? 'text-amber-400 hover:text-amber-300'
                  : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10'
              }`}
              onClick={handleBookmarkToggle}
              data-bookmark-btn
              title={isCurrentPageBookmarked ? 'إزالة من المفضلة' : 'إضافة للمفضلة (Ctrl+D)'}
            >
              {isCurrentPageBookmarked ? (
                <BookmarkCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </motion.button>
          )}

          {/* Zoom button - desktop only */}
          <div className="relative hidden sm:block" ref={zoomMenuRef}>
            <motion.button
              whileTap={{ scale: 0.9 }}
              className={`p-1.5 rounded-md transition-colors ${
                isZoomed ? 'text-amber-400 hover:text-amber-300' : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10'
              }`}
              onClick={() => setShowZoomMenu(!showZoomMenu)}
              title="التكبير/التصغير (Ctrl++)"
            >
              <ZoomIn className="w-4 h-4" />
            </motion.button>

            {/* Zoom dropdown */}
            {showZoomMenu && (
              <div className="absolute top-full left-0 mt-1 bg-[var(--browser-bg-tertiary)] rounded-lg border border-[var(--browser-border)] shadow-xl z-50 p-2 min-w-[160px] animate-dropdown-open" style={{ animation: 'dropdown-open 0.15s ease-out forwards' }}>
                <div className="flex items-center justify-between gap-2 mb-2 px-1">
                  <span className="text-[10px] text-[var(--browser-text-muted)]">التكبير</span>
                  <span className="text-xs font-medium text-[var(--browser-text-primary)] tabular-nums">{currentZoom}%</span>
                </div>
                <div className="flex items-center gap-1 mb-2">
                  <button
                    className="p-1.5 rounded-md text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
                    onClick={() => activeTabId && zoomOut(activeTabId)}
                    title="تصغير"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <div className="flex-1 h-1.5 bg-[var(--browser-bg-primary)] rounded-full relative">
                    <div
                      className="absolute top-0 h-1.5 bg-teal-500 rounded-full transition-all"
                      style={{ width: `${((currentZoom - 25) / 275) * 100}%` }}
                    />
                  </div>
                  <button
                    className="p-1.5 rounded-md text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
                    onClick={() => activeTabId && zoomIn(activeTabId)}
                    title="تكبير"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>
                <button
                  className="w-full py-1.5 rounded-md text-[11px] text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-white/5 transition-colors"
                  onClick={() => activeTabId && zoomReset(activeTabId)}
                >
                  إعادة تعيين (100%)
                </button>
              </div>
            )}
          </div>

          {/* Theme toggle - always visible */}
          <button
            className="p-1 sm:p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => {
              updateSettings({ themeMode: isDarkTheme ? 'light' : 'dark' });
              addToast({ type: 'info', title: isDarkTheme ? 'تم التبديل للوضع الفاتح' : 'تم التبديل للوضع الداكن' });
            }}
            title={isDarkTheme ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {isDarkTheme ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>

          {/* ── Desktop-only action buttons ────────────────────── */}
          {/* Screenshot */}
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-teal-400 hover:bg-teal-400/10 transition-colors"
            onClick={() => setScreenshot({ isOpen: true })}
            title="التقاط شاشة (Ctrl+⇧+S)"
          >
            <Camera className="w-4 h-4" />
          </button>

          <button
            className="hidden sm:block p-1.5 rounded-md text-purple-400 hover:text-purple-300 hover:bg-purple-400/10 transition-colors"
            onClick={() => toggleSidebar('chat')}
            title="المساعد الذكي"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-teal-400 hover:text-teal-300 hover:bg-teal-400/10 transition-colors"
            onClick={() => toggleSidebar('privacy')}
            title="لوحة الخصوصية"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('bookmarks')}
            title="المفضلة (Ctrl+B)"
          >
            <BookmarkPlus className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-teal-400/60 hover:text-teal-300 hover:bg-teal-400/10 transition-colors"
            onClick={() => toggleSidebar('reading-list')}
            title="قائمة القراءة"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-amber-400/60 hover:text-amber-300 hover:bg-amber-400/10 transition-colors"
            onClick={() => toggleSidebar('notes')}
            title="الملاحظات"
          >
            <StickyNote className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('passwords')}
            title="كلمات المرور"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('permissions')}
            title="أذونات المواقع"
          >
            <Globe className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('media')}
            title="مشغل الوسائط"
          >
            <Music className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('history')}
            title="السجل (Ctrl+H)"
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('downloads')}
            title="التنزيلات"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            className={`hidden sm:block p-1.5 rounded-md transition-colors ${
              settings.splitView ? 'text-teal-400 hover:text-teal-300 bg-teal-400/10' : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10'
            }`}
            onClick={() => {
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
            }}
            title="عرض مقسّم"
          >
            <Columns2 className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => setShortcutsOverlayOpen(true)}
            title="اختصارات لوحة المفاتيح (F1)"
          >
            <Keyboard className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
            onClick={() => toggleSidebar('settings')}
            title="الإعدادات"
          >
            <Settings className="w-4 h-4" />
          </button>
          {/* Notification bell - desktop */}
          <div className="relative hidden sm:block">
            <button
              className={`p-1.5 rounded-md transition-colors ${
                notifications.some(n => !n.read)
                  ? 'text-amber-400 hover:text-amber-300 hover:bg-amber-400/10'
                  : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10'
              }`}
              onClick={() => toggleSidebar('notifications')}
              title="الإشعارات"
            >
              <Bell className="w-4 h-4" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>
          </div>
          {/* Web Search - desktop */}
          <button
            className="hidden sm:block p-1.5 rounded-md text-teal-400/60 hover:text-teal-300 hover:bg-teal-400/10 transition-colors"
            onClick={() => toggleSidebar('web-search')}
            title="بحث في الويب"
          >
            <SearchIcon className="w-4 h-4" />
          </button>
          <button
            className="hidden sm:block p-1.5 rounded-md text-teal-400/80 hover:text-teal-300 hover:bg-teal-400/10 transition-colors"
            onClick={() => setCommandPaletteOpen(true)}
            title="لوحة الأوامر (Ctrl+K)"
          >
            <Command className="w-4 h-4" />
          </button>

          {/* ── Mobile "More" button ─────────────────────────── */}
          <div className="relative sm:hidden" ref={moreMenuRef}>
            <button
              className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-white/10 transition-colors"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              title="المزيد"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Mobile dropdown menu */}
            {showMoreMenu && (
              <div className="absolute top-full right-0 mt-1 bg-[var(--browser-bg-primary)] rounded-lg border border-[var(--browser-border)] shadow-xl z-50 py-1 min-w-[200px] max-h-[70vh] overflow-y-auto">
                {moreMenuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--browser-text-secondary)] hover:bg-teal-500/10 hover:text-white transition-colors ${item.className || ''}`}
                      onClick={item.onClick}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Loading progress bar */}
      {isLoading && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-500/20 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 animate-loading-bar" />
        </div>
      )}
    </div>
  );
}
