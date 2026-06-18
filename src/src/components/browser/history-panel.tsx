'use client';

import { useState, useEffect } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import {
  X,
  Clock,
  Trash2,
  ExternalLink,
  Globe,
  Search,
} from 'lucide-react';

interface HistoryEntry {
  id: string;
  title: string;
  url: string;
  favicon?: string | null;
  visitedAt: string;
}

export function HistoryPanel() {
  const { navigateTo, activeTabId, closeSidebar } = useBrowserStore();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const clearHistory = async () => {
    try {
      await fetch('/api/history', { method: 'DELETE' });
      setHistory([]);
    } catch {
      // silent
    }
  };

  const openHistory = (url: string) => {
    if (activeTabId) {
      navigateTo(activeTabId, url);
      closeSidebar();
    }
  };

  const filtered = searchQuery
    ? history.filter(
        (h) =>
          h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          h.url.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : history;

  // Group by date
  const grouped = filtered.reduce((acc, entry) => {
    const date = new Date(entry.visitedAt).toLocaleDateString('ar', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(entry);
    return acc;
  }, {} as Record<string, HistoryEntry[]>);

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">السجل</h2>
        </div>
        <div className="flex items-center gap-1">
          {history.length > 0 && (
            <button
              className="p-1.5 rounded-md text-red-400 hover:bg-red-400/10 transition-colors"
              onClick={clearHistory}
              title="مسح السجل"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      {history.length > 0 && (
        <div className="px-3 pt-3">
          <div className="flex items-center gap-2 bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-1.5 ring-1 ring-[var(--browser-border)]">
            <Search className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث في السجل..."
              className="flex-1 bg-transparent text-xs text-[var(--browser-text-primary)] outline-none placeholder:text-[var(--browser-text-muted)]"
              dir="rtl"
            />
            {searchQuery && (
              <button
                className="p-0.5 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors flex-shrink-0"
                onClick={() => setSearchQuery('')}
                title="مسح البحث"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {searchQuery && (
            <div className="text-[10px] text-[var(--browser-text-muted)] mt-1.5 px-1">
              {filtered.length} نتيجة من {history.length}
            </div>
          )}
        </div>
      )}

      {/* History list */}
      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-[var(--browser-accent)]/30 border-t-[var(--browser-accent)] rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-8 h-8 text-[var(--browser-text-muted)] mx-auto mb-2" />
            <p className="text-xs text-[var(--browser-text-muted)]">لا يوجد سجل تصفح</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">سيظهر هنا المواقع التي تزورها</p>
          </div>
        ) : (
          Object.entries(grouped).map(([date, items]) => (
            <div key={date} className="mb-4">
              <div className="text-[11px] font-medium text-[var(--browser-text-secondary)] px-2 mb-2">{date}</div>
              <div className="space-y-0.5">
                {items.map((entry) => (
                  <div
                    key={entry.id}
                    className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--browser-bg-tertiary)]/50 cursor-pointer transition-colors"
                    onClick={() => openHistory(entry.url)}
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[var(--browser-text-primary)] truncate">{entry.title}</div>
                      <div className="text-[10px] text-[var(--browser-text-muted)] truncate" dir="ltr">{entry.url}</div>
                    </div>
                    <button
                      className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(entry.url, '_blank');
                      }}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
