'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { NewTabPage } from './new-tab-page';
import { Loader2, AlertTriangle, ExternalLink, BookOpen, EyeOff, Wifi, Type, Minus, Plus, Sun, Moon, Coffee, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import DOMPurify from 'dompurify';

function TabContent({ tabId }: { tabId: string }) {
  const tab = useBrowserStore((s) => s.tabs.find((t) => t.id === tabId));
  const updateTab = useBrowserStore((s) => s.updateTab);
  const navigateTo = useBrowserStore((s) => s.navigateTo);
  const incrementTrackers = useBrowserStore((s) => s.incrementTrackers);
  const incrementCookies = useBrowserStore((s) => s.incrementCookies);
  const incrementAds = useBrowserStore((s) => s.incrementAds);
  const settings = useBrowserStore((s) => s.settings);
  const activeTabId = useBrowserStore((s) => s.activeTabId);
  const findState = useBrowserStore((s) => s.find);
  const setFindAction = useBrowserStore((s) => s.setFind);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [proxyHtml, setProxyHtml] = useState<string | null>(null);
  const loadStartRef = useRef<number>(0);
  const readerContentRef = useRef<HTMLDivElement>(null);
  const isQueryChangeRef = useRef(false);
  // Track which loadId we've already loaded, to prevent double-loading
  const loadedLoadIdRef = useRef<number | undefined>(undefined);

  // ── Core page loading function ──
  // Uses the URL and proxy mode passed directly (not from refs) to avoid stale closures
  const loadPage = useCallback(async (
    url: string,
    useProxy: boolean,
    adBlockerEnabled: boolean,
    currentTabId: string
  ) => {
    if (!url || !currentTabId) return;

    loadStartRef.current = performance.now();

    try {
      // Simulate privacy blocking
      if (settings.trackerBlocking) {
        const blocked = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < blocked; i++) useBrowserStore.getState().incrementTrackers();
      }
      if (settings.cookieBlocking) {
        const blocked = Math.floor(Math.random() * 5) + 1;
        for (let i = 0; i < blocked; i++) useBrowserStore.getState().incrementCookies();
      }

      if (useProxy) {
        try {
          const res = await fetch('/api/proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, adBlocker: adBlockerEnabled }),
          });

          const data = await res.json();

          const elapsedMs = loadStartRef.current ? Math.round(performance.now() - loadStartRef.current) : undefined;

          if (!res.ok) {
            // Proxy returned an error — show error state with the message
            setProxyHtml(null);
            useBrowserStore.getState().updateTab(currentTabId, {
              loading: false,
              loadTime: elapsedMs,
              error: data.error || `فشل التحميل عبر البروكسي (${res.status})`,
            });
          } else {
            // Count ads blocked from proxy response
            if (data.adsBlocked > 0) {
              for (let i = 0; i < data.adsBlocked; i++) useBrowserStore.getState().incrementAds();
            }

            if (data.type === 'html') {
              setProxyHtml(data.html);
              useBrowserStore.getState().updateTab(currentTabId, {
                title: data.title || url,
                loading: false,
                loadTime: elapsedMs,
              });
            } else {
              // Non-HTML content (e.g., image, PDF)
              setProxyHtml(null);
              useBrowserStore.getState().updateTab(currentTabId, {
                loading: false,
                loadTime: elapsedMs,
                error: 'هذا المحتوى لا يمكن عرضه في المتصفح (ليس صفحة HTML)',
              });
            }
          }
        } catch (err) {
          // Proxy fetch error (timeout, network, etc.) — show error
          const elapsedMs = loadStartRef.current ? Math.round(performance.now() - loadStartRef.current) : undefined;
          setProxyHtml(null);
          useBrowserStore.getState().updateTab(currentTabId, {
            loading: false,
            loadTime: elapsedMs,
            error: 'فشل الاتصال بالبروكسي. تحقق من اتصالك بالإنترنت.',
          });
        }
      } else {
        // Direct mode — no proxy
        const elapsedMs = loadStartRef.current ? Math.round(performance.now() - loadStartRef.current) : undefined;
        setProxyHtml(null);
        useBrowserStore.getState().updateTab(currentTabId, { loading: false, loadTime: elapsedMs });
      }

      // Add to history (if not incognito)
      const currentTab = useBrowserStore.getState().tabs.find(t => t.id === currentTabId);
      if (currentTab && !currentTab.isIncognito) {
        try {
          await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: currentTab.title || currentTab.url,
              url: currentTab.url,
            }),
          });
        } catch {
          // Silent fail
        }
      }
    } catch (error) {
      const elapsedMs = loadStartRef.current ? Math.round(performance.now() - loadStartRef.current) : undefined;
      useBrowserStore.getState().updateTab(currentTabId, {
        loading: false,
        error: error instanceof Error ? error.message : 'حدث خطأ أثناء تحميل الصفحة',
        loadTime: elapsedMs,
      });
    }
  }, [settings.trackerBlocking, settings.cookieBlocking]);

  // ── Navigation trigger: fire loadPage whenever loadId changes ──
  // loadId is a monotonically increasing counter that changes on every
  // navigateTo / goBack / goForward / refresh call, guaranteeing this
  // effect always fires when the user navigates.
  useEffect(() => {
    if (!tab) return;

    // Prevent double-loading the same navigation
    if (tab.loadId === loadedLoadIdRef.current) return;

    loadedLoadIdRef.current = tab.loadId;

    if (!tab.url) {
      // No URL — clear proxy HTML to show NTP on next render
      // Using a microtask to avoid synchronous setState in effect
      queueMicrotask(() => setProxyHtml(null));
      return;
    }

    const useProxy = settings.proxyMode || tab.proxyMode;
    // Data fetching inside an effect is the standard React pattern for loading data
    // when props/state change (see: https://react.dev/learn/synchronizing-with-effects#fetching-data).
    // The async loadPage function calls setState after await, which is correct.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPage(tab.url, useProxy, settings.adBlocker, tabId);
  }, [tab?.loadId, tab?.url, tab?.proxyMode, settings.proxyMode, settings.adBlocker, tabId, loadPage]);

  // Load reader mode content when toggled
  useEffect(() => {
    if (!tab || !tabId || !tab.readerMode || !tab.url) return;
    if (tab.readerContent) return;

    const loadReaderContent = async () => {
      updateTab(tabId, { loading: true });
      try {
        const res = await fetch('/api/read-page', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: tab.url }),
        });
        const data = await res.json();
        if (res.ok && data.html) {
          updateTab(tabId, {
            readerContent: { title: data.title || tab.url, html: data.html, url: data.url },
            loading: false,
          });
        } else {
          updateTab(tabId, { loading: false, readerMode: false });
        }
      } catch {
        updateTab(tabId, { loading: false, readerMode: false });
      }
    };

    loadReaderContent();
  }, [tab?.readerMode, tabId]);

  // ── Find-in-page: count matches when query changes ──
  useEffect(() => {
    if (!findState.isOpen || !findState.query || tabId !== activeTabId) return;

    isQueryChangeRef.current = true;

    const query = findState.query;
    let matchCount = 0;

    const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (proxyHtml && iframeRef.current?.contentDocument) {
      try {
        const text = iframeRef.current.contentDocument.body?.textContent || '';
        const regex = new RegExp(escapeRegex(query), 'gi');
        const matches = text.match(regex);
        matchCount = matches ? matches.length : 0;

        const sel = iframeRef.current.contentWindow?.getSelection();
        sel?.removeAllRanges();
        if (matchCount > 0 && iframeRef.current.contentWindow) {
          iframeRef.current.contentWindow.find(query, false, false, true);
        }
      } catch {
        // Cross-origin access denied
      }
    }
    else if (tab?.readerMode && tab.readerContent && readerContentRef.current) {
      const text = readerContentRef.current.textContent || '';
      const regex = new RegExp(escapeRegex(query), 'gi');
      const matches = text.match(regex);
      matchCount = matches ? matches.length : 0;

      const sel = window.getSelection();
      sel?.removeAllRanges();
      if (matchCount > 0) {
        window.find(query, false, false, true);
      }
    }

    setFindAction({ matchCount, currentMatch: 0, direction: 'forward' });
  }, [findState.isOpen, findState.query, activeTabId, tabId, proxyHtml, tab?.readerMode, tab?.readerContent, setFindAction]);

  // ── Find-in-page: navigate to match when currentMatch changes ──
  useEffect(() => {
    if (isQueryChangeRef.current) {
      isQueryChangeRef.current = false;
      return;
    }
    if (!findState.isOpen || !findState.query || findState.matchCount === 0 || tabId !== activeTabId) return;

    const query = findState.query;
    const isBackward = findState.direction === 'backward';

    if (proxyHtml && iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.find(query, false, isBackward, true);
      } catch {
        // Cross-origin
      }
    }
    else if (tab?.readerMode && tab.readerContent) {
      window.find(query, false, isBackward, true);
    }
  }, [findState.currentMatch]);

  // ── Clear find highlights when find bar closes ──
  useEffect(() => {
    if (!findState.isOpen && tabId === activeTabId) {
      try {
        iframeRef.current?.contentWindow?.getSelection()?.removeAllRanges();
      } catch {
        // Cross-origin
      }
      window.getSelection()?.removeAllRanges();
    }
  }, [findState.isOpen, activeTabId, tabId]);

  // ── Listen for postMessage from proxy iframe (navigation, title updates) ──
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!tabId) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'navigate' && typeof data.url === 'string') {
        const url = data.url;
        if (url.startsWith('javascript:') || url.startsWith('data:')) return;
        // Use getState().navigateTo to avoid stale closure
        useBrowserStore.getState().navigateTo(tabId, url);
      } else if (data.type === 'title' && typeof data.title === 'string') {
        const cleanTitle = data.title.replace(/<[^>]*>/g, '').slice(0, 200);
        useBrowserStore.getState().updateTab(tabId, { title: cleanTitle });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [tabId]);

  // ── No active tab ──
  if (!tab) return null;

  const zoom = tab.zoom || 100;

  // ── Empty URL = new tab page ──
  if (!tab.url) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex-1 h-full overflow-hidden"
      >
        <NewTabPage />
      </motion.div>
    );
  }

  // ── Loading state ──
  if (tab.loading) {
    return (
      <div className="flex-1 h-full flex items-center justify-center bg-[var(--browser-bg-primary)]">
        <div className="text-center">
          <div className="relative w-12 h-12 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full animate-gradient-spin"
              style={{
                background: 'conic-gradient(from 0deg, transparent 0%, var(--browser-accent) 50%, transparent 100%)',
                WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 3px))',
                mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 3px))',
              }}
            />
          </div>
          <p className="text-sm text-[var(--browser-text-secondary)]">
            {tab.readerMode ? 'جارٍ تحميل وضع القراءة...' : 'جارٍ التحميل...'}
          </p>
          {settings.trackerBlocking && !tab.readerMode && (
            <p className="text-xs text-teal-500 mt-1 flex items-center justify-center gap-1">
              <EyeOff className="w-3 h-3" /> حظر المتتبعات...
            </p>
          )}
          {settings.adBlocker && !tab.readerMode && (
            <p className="text-xs text-rose-500 mt-1 flex items-center justify-center gap-1">
              حظر الإعلانات...
            </p>
          )}
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (tab.error) {
    return (
      <div className="flex-1 h-full flex items-center justify-center bg-[var(--browser-bg-primary)]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center max-w-md px-6"
        >
          <motion.div
            animate={{ x: [0, -5, 5, -5, 5, 0] }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-lg font-medium text-[var(--browser-text-primary)] mb-2">لم يتم تحميل الصفحة</h2>
          <p className="text-sm text-[var(--browser-text-secondary)] mb-4">{tab.error}</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              className="px-4 py-2 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 text-sm transition-colors"
              onClick={() => {
                updateTab(tabId, { proxyMode: true, error: undefined });
                navigateTo(tabId, tab.url);
              }}
            >
              <Wifi className="w-4 h-4 inline-block mr-1" />
              إعادة المحاولة عبر البروكسي
            </button>
            <button
              className="px-4 py-2 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 text-sm transition-colors inline-flex items-center"
              onClick={() => {
                updateTab(tabId, { proxyMode: false, error: undefined });
                navigateTo(tabId, tab.url);
              }}
            >
              <ExternalLink className="w-4 h-4 ml-1" />
              تحميل مباشر بدون بروكسي
            </button>
            <a
              href={tab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 text-sm transition-colors inline-flex items-center"
            >
              فتح في نافذة جديدة
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Reader mode with content ──
  if (tab.readerMode && tab.readerContent) {
    const readerThemeStyles: Record<string, React.CSSProperties> = {
      default: { background: 'var(--browser-bg-secondary)', color: 'var(--browser-text-primary)' },
      light: { background: '#ffffff', color: '#1a1a2e' },
      sepia: { background: '#f4ecd8', color: '#5b4636' },
      dark: { background: '#1a1a2e', color: '#e0e0e0' },
    };
    const readerTheme = settings.readerTheme || 'default';
    const fontSize = settings.readerFontSize || 18;
    const fontFamily = settings.readerFontFamily || 'serif';

    return (
      <div className="flex-1 h-full flex flex-col" style={zoom !== 100 ? { transform: `scale(${zoom / 100})`, transformOrigin: 'top left' } : {}}>
        <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--browser-border)] bg-[var(--browser-bg-tertiary)]">
          <div className="flex items-center gap-2 text-teal-400">
            <BookOpen className="w-4 h-4" />
            <span className="text-xs font-medium">وضع القراءة</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-[var(--browser-bg-primary)] rounded-lg px-1.5 py-0.5">
              <button
                className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] transition-colors"
                onClick={() => useBrowserStore.getState().updateSettings({ readerFontSize: Math.max(12, fontSize - 2) })}
                title="تصغير الخط"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-[10px] text-[var(--browser-text-secondary)] tabular-nums min-w-[28px] text-center">{fontSize}px</span>
              <button
                className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] transition-colors"
                onClick={() => useBrowserStore.getState().updateSettings({ readerFontSize: Math.min(32, fontSize + 2) })}
                title="تكبير الخط"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <button
              className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-primary)] transition-colors"
              onClick={() => useBrowserStore.getState().updateSettings({ readerFontFamily: fontFamily === 'serif' ? 'sans-serif' : 'serif' })}
              title="تغيير نوع الخط"
            >
              <Type className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-0.5 bg-[var(--browser-bg-primary)] rounded-lg p-0.5">
              {[
                { id: 'light' as const, icon: Sun, label: 'فاتح' },
                { id: 'sepia' as const, icon: Coffee, label: 'بني' },
                { id: 'dark' as const, icon: Moon, label: 'داكن' },
              ].map(theme => {
                const isActive = readerTheme === theme.id;
                const Icon = theme.icon;
                return (
                  <button
                    key={theme.id}
                    className={`p-1 rounded transition-colors ${isActive ? 'bg-teal-500/20 text-teal-400' : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)]'}`}
                    onClick={() => useBrowserStore.getState().updateSettings({ readerTheme: theme.id })}
                    title={theme.label}
                  >
                    <Icon className="w-3 h-3" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div
          ref={readerContentRef}
          className="flex-1 overflow-y-auto scrollbar-thin"
          style={readerThemeStyles[readerTheme]}
        >
          <div className="max-w-2xl mx-auto px-6 py-10">
            <h1 className="text-2xl font-bold mb-4" style={{ fontSize: `${fontSize + 8}px` }}>{tab.readerContent.title}</h1>
            <article
              style={{ fontSize: `${fontSize}px`, fontFamily, lineHeight: 1.8 }}
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(tab.readerContent.html) }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── Proxy mode - render HTML via srcdoc ──
  if (proxyHtml) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="flex-1 h-full overflow-hidden" style={zoom !== 100 ? { width: `${10000 / zoom}%`, height: `${10000 / zoom}%` } : undefined}
      >
        <iframe
          ref={iframeRef}
          srcDoc={proxyHtml}
          className="w-full h-full border-0 bg-white"
          style={zoom !== 100 ? { transform: `scale(${zoom / 100})`, transformOrigin: 'top left', width: `${100 / (zoom / 100)}%`, height: `${100 / (zoom / 100)}%` } : undefined}
          sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
          referrerPolicy="no-referrer"
          title={tab.title}
        />
      </motion.div>
    );
  }

  // ── Direct iframe mode (no proxy / non-HTML fallback) ──
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="flex-1 h-full relative overflow-hidden" style={zoom !== 100 ? { width: `${10000 / zoom}%`, height: `${10000 / zoom}%` } : undefined}
    >
      <iframe
        ref={iframeRef}
        src={tab.url}
        className="border-0 bg-white"
        style={zoom !== 100 ? { transform: `scale(${zoom / 100})`, transformOrigin: 'top left', width: `${100 / (zoom / 100)}%`, height: `${100 / (zoom / 100)}%` } : { width: '100%', height: '100%' }}
        sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
        referrerPolicy="no-referrer"
        title={tab.title}
      />
      {tab.isIncognito && (
        <div className="absolute top-2 right-2 bg-gray-900/80 backdrop-blur-sm rounded-lg px-2.5 py-1 flex items-center gap-1.5">
          <EyeOff className="w-3 h-3 text-teal-400" />
          <span className="text-[10px] text-teal-300">وضع سري</span>
        </div>
      )}
    </motion.div>
  );
}

// ── Resizable Split View Component ──────────────────────────────────
function ResizableSplitView({
  leftTabId,
  rightTabId,
}: {
  leftTabId: string;
  rightTabId: string;
}) {
  const [splitRatio, setSplitRatio] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const ratio = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.max(20, Math.min(80, ratio)));
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!containerRef.current) return;
      const touch = e.touches[0];
      const rect = containerRef.current.getBoundingClientRect();
      const ratio = ((touch.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.max(20, Math.min(80, ratio)));
    };

    const handleEnd = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
    document.addEventListener('touchcancel', handleEnd);

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleEnd);
      document.removeEventListener('touchcancel', handleEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  return (
    <div ref={containerRef} className="flex-1 flex overflow-hidden relative">
      <div
        className="overflow-hidden"
        style={{ width: `${splitRatio}%` }}
      >
        <TabContent tabId={leftTabId} />
      </div>

      <div
        className={`
          flex-shrink-0 relative group
          transition-all duration-200
          ${isDragging
            ? 'bg-teal-500/60 animate-divider-glow'
            : 'bg-[var(--browser-border)] hover:bg-teal-500/40 hover:shadow-[0_0_8px_rgba(20,184,166,0.3)]'
          }
        `}
        style={{ width: '4px', cursor: 'col-resize', touchAction: 'none' }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`
              flex flex-col items-center gap-[2px] transition-opacity duration-150
              ${isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            `}
          >
            <div className={`w-[2px] h-[2px] rounded-full ${isDragging ? 'bg-white' : 'bg-teal-400'}`} />
            <div className={`w-[2px] h-[2px] rounded-full ${isDragging ? 'bg-white' : 'bg-teal-400'}`} />
            <div className={`w-[2px] h-[2px] rounded-full ${isDragging ? 'bg-white' : 'bg-teal-400'}`} />
            <div className={`w-[2px] h-[2px] rounded-full ${isDragging ? 'bg-white' : 'bg-teal-400'}`} />
            <div className={`w-[2px] h-[2px] rounded-full ${isDragging ? 'bg-white' : 'bg-teal-400'}`} />
          </div>
        </div>
        <div className="absolute -left-2 -right-2 top-0 bottom-0" style={{ cursor: 'col-resize', touchAction: 'none' }} />
      </div>

      <div
        className="overflow-hidden flex-1"
      >
        <TabContent tabId={rightTabId} />
      </div>
    </div>
  );
}

export function ContentArea() {
  const tabs = useBrowserStore((s) => s.tabs);
  const activeTabId = useBrowserStore((s) => s.activeTabId);
  const settings = useBrowserStore((s) => s.settings);
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const splitTab = settings.splitTabId ? tabs.find((t) => t.id === settings.splitTabId) : null;

  if (settings.splitView && splitTab) {
    return (
      <ResizableSplitView
        leftTabId={activeTabId}
        rightTabId={splitTab.id}
      />
    );
  }

  return (
    <div className="flex-1 flex overflow-hidden relative">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className="flex-1 flex overflow-hidden absolute inset-0"
          style={{ display: tab.id === activeTabId ? 'flex' : 'none' }}
        >
          <TabContent tabId={tab.id} />
        </div>
      ))}
    </div>
  );
}
