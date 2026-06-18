'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { X, Search, Globe, ExternalLink, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function WebSearchPanel() {
  const {
    webSearchQuery,
    webSearchResults,
    webSearchLoading,
    setWebSearchQuery,
    setWebSearchResults,
    setWebSearchLoading,
    activeTabId,
    navigateTo,
    closeSidebar,
  } = useBrowserStore();

  const [localQuery, setLocalQuery] = useState(webSearchQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSearch = useCallback(async () => {
    const trimmed = localQuery.trim();
    if (!trimmed || webSearchLoading) return;

    setWebSearchQuery(trimmed);
    setWebSearchLoading(true);
    setWebSearchResults([]);

    try {
      const res = await fetch('/api/web-search?q=' + encodeURIComponent(trimmed));
      if (!res.ok) throw new Error('Search failed');

      const data = await res.json();
      setWebSearchResults(data.results || []);
    } catch {
      setWebSearchResults([]);
    } finally {
      setWebSearchLoading(false);
    }
  }, [localQuery, webSearchLoading, setWebSearchQuery, setWebSearchResults, setWebSearchLoading]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearch();
      }
    },
    [handleSearch]
  );

  const handleResultClick = useCallback(
    (url: string) => {
      navigateTo(activeTabId, url);
      closeSidebar();
    },
    [activeTabId, navigateTo, closeSidebar]
  );

  const handleClear = useCallback(() => {
    setLocalQuery('');
    setWebSearchQuery('');
    setWebSearchResults([]);
    inputRef.current?.focus();
  }, [setWebSearchQuery, setWebSearchResults]);

  const getDomainFromUrl = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">بحث الويب</h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Input */}
      <div className="p-3 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ابحث في الويب..."
            disabled={webSearchLoading}
            className="flex-1 bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] text-sm placeholder:text-[var(--browser-text-muted)] rounded-xl px-4 py-2.5 border border-[var(--browser-border)] focus:border-[var(--browser-accent)]/40 focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/20 transition-colors disabled:opacity-50"
            dir="rtl"
          />
          {localQuery && (
            <button
              className="p-2 rounded-lg text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
              onClick={handleClear}
              title="مسح البحث"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleSearch}
            disabled={!localQuery.trim() || webSearchLoading}
            className="w-10 h-10 rounded-xl bg-[var(--browser-accent)] text-white flex items-center justify-center hover:bg-[var(--browser-accent)]/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            {webSearchLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {/* Loading State */}
        {webSearchLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-[var(--browser-accent)] animate-spin mb-3" />
            <p className="text-xs text-[var(--browser-text-muted)]">جارٍ البحث...</p>
          </div>
        )}

        {/* Empty State - No query yet */}
        {!webSearchLoading && webSearchQuery === '' && webSearchResults.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-[var(--browser-bg-tertiary)]/50 flex items-center justify-center mx-auto mb-3">
              <Search className="w-8 h-8 text-[var(--browser-text-muted)]" />
            </div>
            <p className="text-xs text-[var(--browser-text-muted)]">ابحث في الويب</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">اكتب استعلام البحث ثم اضغط Enter</p>
          </div>
        )}

        {/* No Results State */}
        {!webSearchLoading && webSearchQuery !== '' && webSearchResults.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-[var(--browser-bg-tertiary)]/50 flex items-center justify-center mx-auto mb-3">
              <Globe className="w-8 h-8 text-[var(--browser-text-muted)]" />
            </div>
            <p className="text-xs text-[var(--browser-text-muted)]">لا توجد نتائج</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">حاول البحث بكلمات مختلفة</p>
          </div>
        )}

        {/* Results List */}
        {!webSearchLoading && webSearchResults.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-1 mb-2">
              <span className="text-[10px] text-[var(--browser-text-muted)]">
                {webSearchResults.length} نتيجة لـ &quot;{webSearchQuery}&quot;
              </span>
            </div>
            <AnimatePresence>
              {webSearchResults.map((result, index) => (
                <motion.div
                  key={result.url}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.05, duration: 0.2 }}
                  className="group"
                >
                  <button
                    onClick={() => handleResultClick(result.url)}
                    className="w-full text-right px-3 py-2.5 rounded-lg hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
                  >
                    {/* URL */}
                    <div className="flex items-center gap-1.5 mb-1">
                      <Globe className="w-3 h-3 text-[var(--browser-text-muted)] flex-shrink-0" />
                      <span className="text-[10px] text-[var(--browser-text-muted)] truncate">
                        {getDomainFromUrl(result.url)}
                      </span>
                      <ExternalLink className="w-2.5 h-2.5 text-[var(--browser-text-muted)] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </div>
                    {/* Title */}
                    <h3 className="text-xs font-medium text-[var(--browser-accent)] group-hover:text-[var(--browser-accent)]/80 transition-colors leading-relaxed mb-1 line-clamp-2">
                      {result.title}
                    </h3>
                    {/* Snippet */}
                    <p className="text-[11px] text-[var(--browser-text-secondary)] leading-relaxed line-clamp-2">
                      {result.snippet}
                    </p>
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-[var(--browser-border)]">
        <div className="flex items-center justify-between text-[10px] text-[var(--browser-text-muted)]">
          <span>مدعوم بـ SafeBrowse Search</span>
          {webSearchResults.length > 0 && (
            <span>{webSearchResults.length} نتيجة</span>
          )}
        </div>
      </div>
    </div>
  );
}
