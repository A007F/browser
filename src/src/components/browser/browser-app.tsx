'use client';

import { useEffect, useCallback, useRef, useSyncExternalStore } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { syncFromDatabase, syncToDatabase } from '@/lib/data-sync';
import { TabBar } from './tab-bar';
import { AddressBar } from './address-bar';
import { ContentArea } from './content-area';
import { Sidebar } from './sidebar';
import { FindBar } from './find-bar';
import { ContextMenu } from './context-menu';
import { CommandPalette } from './command-palette';
import { ShortcutsOverlay } from './shortcuts-overlay';
import { ScreenshotTool } from './screenshot-tool';
import { MobileBottomBar } from './mobile-bottom-bar';
import { AutofillPopup } from './autofill-popup';
import { AutofillIndicator } from './autofill-indicator';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { useContextMenu } from '@/hooks/use-context-menu';
import {
  Shield,
  Lock,
  Wifi,
  EyeOff,
  Globe,
  Zap,
  Columns2,
  ShieldOff,
  Sun,
  Moon,
  Bell,
  Timer,
  Cookie,
  Activity,
  Download,
  BarChart3,
  KeyRound,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function BrowserApp() {
  const tabs = useBrowserStore((s) => s.tabs);
  const activeTabId = useBrowserStore((s) => s.activeTabId);
  const addTab = useBrowserStore((s) => s.addTab);
  const removeTab = useBrowserStore((s) => s.removeTab);
  const navigateTo = useBrowserStore((s) => s.navigateTo);
  const refresh = useBrowserStore((s) => s.refresh);
  const toggleSidebar = useBrowserStore((s) => s.toggleSidebar);
  const privacyStats = useBrowserStore((s) => s.privacyStats);
  const settings = useBrowserStore((s) => s.settings);
  const updateSettings = useBrowserStore((s) => s.updateSettings);
  const openContextMenu = useBrowserStore((s) => s.openContextMenu);
  const closeContextMenu = useBrowserStore((s) => s.closeContextMenu);
  const setFind = useBrowserStore((s) => s.setFind);
  const addToast = useBrowserStore((s) => s.addToast);
  const setCommandPaletteOpen = useBrowserStore((s) => s.setCommandPaletteOpen);
  const commandPaletteOpen = useBrowserStore((s) => s.commandPaletteOpen);
  const setShortcutsOverlayOpen = useBrowserStore((s) => s.setShortcutsOverlayOpen);
  const addDownload = useBrowserStore((s) => s.addDownload);
  const saveSession = useBrowserStore((s) => s.saveSession);
  const restoreSession = useBrowserStore((s) => s.restoreSession);
  const sessionRestored = useBrowserStore((s) => s.sessionRestored);
  const notifications = useBrowserStore((s) => s.notifications);
  const cookies = useBrowserStore((s) => s.cookies);
  const networkRequests = useBrowserStore((s) => s.networkRequests);
  const addNetworkRequest = useBrowserStore((s) => s.addNetworkRequest);
  const downloads = useBrowserStore((s) => s.downloads);
  const incrementPagesVisited = useBrowserStore((s) => s.incrementPagesVisited);
  const addTimeSpent = useBrowserStore((s) => s.addTimeSpent);
  const addDomainVisit = useBrowserStore((s) => s.addDomainVisit);
  const passwords = useBrowserStore((s) => s.passwords);
  const autofillPopup = useBrowserStore((s) => s.autofillPopup);
  const openAutofillPopup = useBrowserStore((s) => s.openAutofillPopup);
  const closeAutofillPopup = useBrowserStore((s) => s.closeAutofillPopup);

  const activeTab = tabs.find((t) => t.id === activeTabId);

  // Determine effective theme using useSyncExternalStore to avoid hydration mismatch
  const subscribeDarkMode = useCallback((callback: () => void) => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', callback);
    return () => mql.removeEventListener('change', callback);
  }, []);
  const getDarkModeSnapshot = useCallback(() => window.matchMedia('(prefers-color-scheme: dark)').matches, []);
  const getDarkModeServerSnapshot = useCallback(() => false, []);
  const prefersDark = useSyncExternalStore(subscribeDarkMode, getDarkModeSnapshot, getDarkModeServerSnapshot);
  const isDarkTheme = settings.themeMode === 'dark' || (settings.themeMode === 'system' && prefersDark);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-browser-theme', isDarkTheme ? 'dark' : 'light');
    document.documentElement.setAttribute('data-accent', settings.accentColor || 'teal');
  }, [isDarkTheme, settings.accentColor]);

  // Sync darkMode setting with computed theme (separate effect to avoid re-render loop)
  const prevDarkModeRef = useRef(settings.darkMode);
  useEffect(() => {
    if (settings.darkMode !== isDarkTheme && prevDarkModeRef.current !== isDarkTheme) {
      prevDarkModeRef.current = isDarkTheme;
      updateSettings({ darkMode: isDarkTheme });
    }
  }, [isDarkTheme, settings.darkMode, updateSettings]);

  // Listen for system theme changes when in system mode (handled by useSyncExternalStore above)

  // Track if DB sync has been performed to avoid duplicate loads
  const dbSyncDone = useRef(false);

  // Restore session on mount
  useEffect(() => {
    if (!sessionRestored) {
      restoreSession();
    }
  }, [sessionRestored, restoreSession]);

  // Sync from database after session restore
  useEffect(() => {
    if (sessionRestored && !dbSyncDone.current) {
      dbSyncDone.current = true;
      syncFromDatabase().then((dbData) => {
        if (!dbData) return;
        const state = useBrowserStore.getState();
        // Only overwrite store if DB has data and store is mostly empty (first load)
        if (dbData.notes.length > 0 && state.notes.length === 0) {
          state.notes = dbData.notes;
          useBrowserStore.setState({ notes: dbData.notes });
        }
        if (dbData.readingList.length > 0 && state.readingList.length === 0) {
          useBrowserStore.setState({ readingList: dbData.readingList });
        }
        if (dbData.sitePermissions.length > 0 && state.sitePermissions.length === 0) {
          useBrowserStore.setState({ sitePermissions: dbData.sitePermissions });
        }
        if (dbData.customQuickLinks.length > 0 && state.customQuickLinks.length === 0) {
          useBrowserStore.setState({ customQuickLinks: dbData.customQuickLinks });
        }
        if (dbData.tabGroups.length > 0 && state.tabGroups.length === 0) {
          useBrowserStore.setState({ tabGroups: dbData.tabGroups });
        }
        if (dbData.passwords.length > 0 && state.passwords.length === 0) {
          useBrowserStore.setState({ passwords: dbData.passwords });
        }
      });
    }
  }, [sessionRestored]);

  // Auto-save session periodically (localStorage + database)
  useEffect(() => {
    const interval = setInterval(() => {
      saveSession();
      // Also persist to database for reliability
      const state = useBrowserStore.getState();
      syncToDatabase({
        passwords: state.passwords,
        notes: state.notes,
        readingList: state.readingList,
        sitePermissions: state.sitePermissions,
        customQuickLinks: state.customQuickLinks,
        tabGroups: state.tabGroups,
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [saveSession]);

  // Save session on visibility change (localStorage + database)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        saveSession();
        const state = useBrowserStore.getState();
        syncToDatabase({
          passwords: state.passwords,
          notes: state.notes,
          readingList: state.readingList,
          sitePermissions: state.sitePermissions,
          customQuickLinks: state.customQuickLinks,
          tabGroups: state.tabGroups,
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [saveSession]);

  // Track time spent: increment every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      addTimeSpent(30);
    }, 30000);
    return () => clearInterval(interval);
  }, [addTimeSpent]);

  // Track pages visited when navigation occurs
  useEffect(() => {
    if (activeTab?.url && activeTab.url !== '' && !activeTab.loading) {
      incrementPagesVisited();
      try {
        const domain = new URL(activeTab.url).hostname;
        addDomainVisit(domain);
      } catch {
        // Invalid URL
      }
    }
  }, [activeTab?.url, activeTab?.loading, incrementPagesVisited, addDomainVisit]);

  // Periodic privacy notifications
  useEffect(() => {
    const interval = setInterval(() => {
      const state = useBrowserStore.getState();
      const totalBlocked = Object.values(state.privacyStats).reduce((a, b) => a + b, 0);
      if (totalBlocked > 0 && Math.random() < 0.3) {
        const types = ['privacy', 'security'] as const;
        const type = types[Math.floor(Math.random() * types.length)];
        const messages = {
          privacy: { title: 'حظر متتبعات', description: `تم حظر ${Math.floor(Math.random() * 5) + 1} متتبعات جديدة` },
          security: { title: 'اتصال آمن', description: 'تم ترقية اتصالك إلى HTTPS مشفّر' },
        };
        state.addNotification({ ...messages[type], type });
      }
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcuts (extracted into custom hook)
  const handleKeyDown = useKeyboardShortcuts({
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
  });

  // Context menu handler (extracted into custom hook)
  const handleContextMenu = useContextMenu({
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
  });

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('contextmenu', handleContextMenu);
    
    const handleClick = () => closeContextMenu();
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('click', handleClick);
    };
  }, [handleKeyDown, handleContextMenu, closeContextMenu]);

  const totalBlocked = Object.values(privacyStats).reduce((a, b) => a + b, 0);
  const isIncognito = activeTab?.isIncognito;
  const currentZoom = activeTab?.zoom || 100;
  const unreadNotifs = notifications.filter(n => !n.read).length;
  const networkRequestCount = networkRequests.length;
  const activeDownloads = downloads.filter(d => d.status === 'downloading');

  // Autofill handler for indicator
  const handleOpenAutofill = useCallback(() => {
    if (activeTab?.url) {
      try {
        const domain = new URL(activeTab.url).hostname.replace(/^www\./, '');
        openAutofillPopup({
          x: window.innerWidth / 2 - 140,
          y: 120,
          domain,
          fieldId: 'autofill-indicator',
          fieldType: 'username',
        });
      } catch {
        // Invalid URL
      }
    }
  }, [activeTab, openAutofillPopup]);

  // Detect login data on navigation
  useEffect(() => {
    if (!activeTab?.url || activeTab.loading) return;
    try {
      const domain = new URL(activeTab.url).hostname.replace(/^www\./, '');
      const hasPasswords = passwords.some(
        (p) => p.site.toLowerCase().includes(domain.toLowerCase()) || domain.toLowerCase().includes(p.site.toLowerCase())
      );
      if (hasPasswords && !autofillPopup.isOpen) {
        addToast({
          type: 'info',
          title: 'تم العثور على بيانات تسجيل الدخول',
          description: 'اضغط Ctrl+Shift+L للملء التلقائي',
        });
      }
    } catch {
      // Invalid URL
    }
  }, [activeTab, passwords]);

  // Simulated request tracking: generate random network requests when pages load
  useEffect(() => {
    if (!activeTab?.loading || !activeTab?.url || activeTab.url === '') return;

    const generateRequests = (tabId: string, url: string) => {
      const types: Array<import('@/lib/browser-store').NetworkRequest['type']> = ['document', 'stylesheet', 'script', 'image', 'xhr', 'font'];
      const domains = ['cdn.example.com', 'api.example.com', 'fonts.googleapis.com', 'analytics.example.com'];

      // Main document request
      addNetworkRequest({
        url: url,
        method: 'GET',
        status: 200,
        type: 'document',
        size: `${(Math.random() * 50 + 5).toFixed(1)} KB`,
        startTime: Date.now(),
        endTime: Date.now() + Math.round(Math.random() * 400 + 100),
        tabId,
        blocked: false,
      });

      // Sub-resources
      const numResources = Math.floor(Math.random() * 5) + 3;
      for (let i = 0; i < numResources; i++) {
        const type = types[Math.floor(Math.random() * types.length)];
        const isBlocked = Math.random() < 0.15;
        const blockedReasons = ['متتبع محظور', 'إعلان محظور', 'بكسل تتبع محظور', 'متتبع تحليلات محظور'];
        const subDomain = domains[Math.floor(Math.random() * domains.length)];
        const paths: Record<string, string[]> = {
          stylesheet: ['/styles/main.css', '/css/app.css', '/styles/responsive.css'],
          script: ['/js/app.js', '/js/chunk.js', '/js/analytics.js', '/js/tracker.min.js'],
          image: ['/images/hero.png', '/images/logo.svg', '/img/banner.jpg'],
          xhr: ['/api/v1/data', '/api/v1/user', '/api/feed'],
          font: ['/fonts/custom.woff2', '/css2?family=Inter'],
          document: ['/'],
        };
        const pathList = paths[type] || ['/resource'];
        const path = pathList[Math.floor(Math.random() * pathList.length)];
        const statusOptions = isBlocked ? [0] : [200, 200, 200, 304, 404, 201];
        const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];

        setTimeout(() => {
          addNetworkRequest({
            url: `https://${subDomain}${path}`,
            method: type === 'xhr' && Math.random() > 0.5 ? 'POST' : 'GET',
            status,
            type,
            size: isBlocked ? '—' : `${(Math.random() * 200 + 0.5).toFixed(1)} KB`,
            startTime: Date.now(),
            endTime: isBlocked ? Date.now() + Math.round(Math.random() * 10) : Date.now() + Math.round(Math.random() * 800 + 50),
            tabId,
            blocked: isBlocked,
            blockedReason: isBlocked ? blockedReasons[Math.floor(Math.random() * blockedReasons.length)] : undefined,
          });
        }, i * Math.round(Math.random() * 300 + 50));
      }
    };

    generateRequests(activeTab.id, activeTab.url);
  }, [activeTab?.loading, activeTab?.url, activeTab?.id, addNetworkRequest]);

  return (
    <div className={`h-screen w-screen flex flex-col overflow-hidden ${
      isIncognito
        ? 'bg-[var(--browser-bg-incognito)]'
        : 'bg-[var(--browser-bg-primary)]'
    }`}>
      {/* Tab bar */}
      <TabBar />

      {/* Address bar */}
      <AddressBar />

      {/* Content area */}
      <div
        className="flex-1 flex overflow-hidden relative"
        data-content-area
      >
        <div className="flex-1 flex overflow-hidden">
          <ContentArea />
        </div>
        <FindBar />
        {/* Loading shimmer overlay */}
        {activeTab?.loading && (
          <div className="absolute inset-0 pointer-events-none z-10 animate-shimmer" />
        )}
      </div>

      {/* Mobile Bottom Bar */}
      <MobileBottomBar />

      {/* Sidebar overlay */}
      <Sidebar />

      {/* Context menu */}
      <ContextMenu />

      {/* Command palette */}
      <CommandPalette />

      {/* Shortcuts overlay */}
      <ShortcutsOverlay />

      {/* Screenshot tool */}
      <ScreenshotTool />

      {/* Autofill popup */}
      <AutofillPopup />

      {/* Toast notifications */}
      <ToastContainer />

      {/* Status bar - hidden on mobile */}
      <div className={`hidden sm:flex items-center justify-between px-3 py-1 border-t border-[var(--browser-border)] transition-all duration-300 ${
        isIncognito ? 'bg-[var(--browser-bg-incognito-active)]' : 'bg-[var(--browser-bg-tertiary)]'
      }`}>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[var(--browser-text-muted)] flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full animate-vpn-pulse ${
              isIncognito ? 'bg-purple-400' : 'bg-teal-500'
            }`} />
            <span className="font-medium">{isIncognito ? 'SafeBrowse سري' : 'SafeBrowse'}</span>
          </span>
          {settings.proxyMode && (
            <span className="text-[10px] text-teal-500/60 flex items-center gap-1">
              <Wifi className="w-2.5 h-2.5" />
              بروكسي
            </span>
          )}
          {settings.adBlocker && (
            <span className="text-[10px] text-rose-500/60 flex items-center gap-1">
              <ShieldOff className="w-2.5 h-2.5" />
              حظر إعلانات
            </span>
          )}
          {settings.splitView && (
            <span className="text-[10px] text-teal-500/60 flex items-center gap-1">
              <Columns2 className="w-2.5 h-2.5" />
              عرض مقسّم
            </span>
          )}
          {currentZoom !== 100 && (
            <span className="text-[10px] text-amber-500/60 flex items-center gap-1">
              {currentZoom}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-[10px] text-[var(--browser-text-muted)] animate-status-slide">
          {activeTab?.url?.startsWith('https://') && (
            <span className="flex items-center gap-1 text-emerald-500/60">
              <Lock className="w-2.5 h-2.5" />
              مشفر
            </span>
          )}
          {settings.trackerBlocking && (
            <span className="flex items-center gap-1 text-teal-500/60">
              <Shield className="w-2.5 h-2.5" />
              {totalBlocked} محظور
            </span>
          )}
          {cookies.length > 0 && (
            <button
              className="flex items-center gap-0.5 text-amber-500/60 hover:text-amber-400 transition-colors cursor-pointer"
              onClick={() => toggleSidebar('cookies')}
            >
              <Cookie className="w-2.5 h-2.5" />
              {cookies.length}
            </button>
          )}
          {networkRequestCount > 0 && (
            <button
              className="flex items-center gap-0.5 text-sky-500/60 hover:text-sky-400 transition-colors cursor-pointer"
              onClick={() => toggleSidebar('network')}
              title="مراقب الشبكة (Ctrl+Shift+N)"
            >
              <Activity className="w-2.5 h-2.5" />
              {networkRequestCount}
            </button>
          )}
          {activeDownloads.length > 0 && (
            <button
              className="flex items-center gap-0.5 text-[var(--browser-accent)]/80 hover:text-[var(--browser-accent)] transition-colors cursor-pointer"
              onClick={() => toggleSidebar('downloads')}
              title="التنزيلات (Ctrl+J)"
            >
              <Download className="w-2.5 h-2.5" />
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-[var(--browser-accent)]" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--browser-accent)]" />
              </span>
              {activeDownloads.length}
            </button>
          )}
          {activeTab?.url && (
            <span className="flex items-center gap-1">
              <Globe className="w-2.5 h-2.5" />
              {(() => {
                try {
                  return new URL(activeTab.url).hostname;
                } catch {
                  return '';
                }
              })()}
            </span>
          )}
          {activeTab?.loadTime !== undefined && !activeTab.loading && (
            <span className={`flex items-center gap-1 ${
              activeTab.loadTime < 500 ? 'text-emerald-500' : activeTab.loadTime < 2000 ? 'text-amber-500' : 'text-red-500'
            }`}>
              <Timer className="w-2.5 h-2.5" />
              {activeTab.loadTime < 1000 ? `${activeTab.loadTime}ms` : `${(activeTab.loadTime / 1000).toFixed(1)}s`}
            </span>
          )}
          <span>•</span>
          <span>{tabs.length} تبويب</span>
          {/* Notification indicator */}
          {unreadNotifs > 0 && (
            <button
              className="flex items-center gap-0.5 text-amber-400/80 hover:text-amber-300 transition-colors cursor-pointer"
              onClick={() => toggleSidebar('notifications')}
            >
              <Bell className="w-2.5 h-2.5" />
              {unreadNotifs}
            </button>
          )}
          {/* Stats indicator */}
          <button
            className="flex items-center gap-0.5 text-violet-500/60 hover:text-violet-400 transition-colors cursor-pointer"
            onClick={() => toggleSidebar('stats')}
            title="إحصائيات التصفح"
          >
            <BarChart3 className="w-2.5 h-2.5" />
            إحصائيات
          </button>
          <button
            className="flex items-center gap-0.5 hover:text-[var(--browser-text-secondary)] transition-colors cursor-pointer"
            onClick={() => {
              updateSettings({ themeMode: isDarkTheme ? 'light' : 'dark' });
              addToast({ type: 'info', title: isDarkTheme ? 'تم التبديل للوضع الفاتح' : 'تم التبديل للوضع الداكن' });
            }}
            title={isDarkTheme ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
          >
            {isDarkTheme ? <Sun className="w-2.5 h-2.5" /> : <Moon className="w-2.5 h-2.5" />}
            {isDarkTheme ? 'فاتح' : 'داكن'}
          </button>
          {/* Autofill indicator in status bar */}
          {activeTab?.url && (() => {
            try {
              const domain = new URL(activeTab.url).hostname.replace(/^www\./, '');
              const matchCount = passwords.filter((p) =>
                p.site.toLowerCase().includes(domain.toLowerCase()) || domain.toLowerCase().includes(p.site.toLowerCase())
              ).length;
              if (matchCount > 0) {
                return (
                  <button
                    className="flex items-center gap-0.5 text-[var(--browser-accent)]/60 hover:text-[var(--browser-accent)] transition-colors cursor-pointer"
                    onClick={handleOpenAutofill}
                    title="ملء تلقائي (Ctrl+Shift+L)"
                  >
                    <KeyRound className="w-2.5 h-2.5" />
                    {matchCount}
                  </button>
                );
              }
            } catch {
              // Invalid URL
            }
            return null;
          })()}
          <span className="flex items-center gap-0.5">
            <Zap className="w-2.5 h-2.5 text-teal-500/60" />
            {isIncognito ? 'وضع سري' : 'آمن'}
          </span>
        </div>
      </div>
    </div>
  );
}

// Toast notification container
function ToastContainer() {
  const toasts = useBrowserStore((s) => s.toasts);
  const removeToast = useBrowserStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  const typeConfig = {
    success: { bg: 'bg-emerald-500/20 border-emerald-500/30', text: 'text-emerald-400' },
    error: { bg: 'bg-red-500/20 border-red-500/30', text: 'text-red-400' },
    info: { bg: 'bg-[var(--browser-accent-dim)]', text: 'text-[var(--browser-accent)]' },
    warning: { bg: 'bg-amber-500/20 border-amber-500/30', text: 'text-amber-400' },
  };

  return (
    <div className="fixed bottom-10 left-4 z-50 flex flex-col gap-2 max-w-xs">
      <AnimatePresence>
        {toasts.map((toast) => {
          const config = typeConfig[toast.type];
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={`${config.bg} border rounded-xl px-4 py-3 shadow-lg shadow-black/20`}
            >
              <div className="flex items-start gap-2">
                <div className={`text-xs font-medium ${config.text}`}>{toast.title}</div>
                <button
                  className="text-gray-500 hover:text-white text-xs ml-auto"
                  onClick={() => removeToast(toast.id)}
                >
                  ✕
                </button>
              </div>
              {toast.description && (
                <div className="text-[10px] text-gray-400 mt-0.5">{toast.description}</div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
