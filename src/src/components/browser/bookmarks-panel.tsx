'use client';

import { useState, useEffect } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import {
  X,
  Star,
  Trash2,
  ExternalLink,
  FolderOpen,
  Plus,
  Globe,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  favicon?: string | null;
  folder?: string | null;
  createdAt: string;
}

export function BookmarksPanel() {
  const { navigateTo, activeTabId, closeSidebar } = useBrowserStore();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const fetchBookmarks = async () => {
    try {
      const res = await fetch('/api/bookmarks');
      const data = await res.json();
      setBookmarks(Array.isArray(data) ? data : []);
    } catch {
      setBookmarks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const addBookmark = async () => {
    if (!newUrl) return;
    try {
      await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle || newUrl, url: newUrl }),
      });
      setNewUrl('');
      setNewTitle('');
      setShowAdd(false);
      fetchBookmarks();
    } catch {
      // silent
    }
  };

  const removeBookmark = async (id: string) => {
    try {
      await fetch('/api/bookmarks', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      fetchBookmarks();
    } catch {
      // silent
    }
  };

  const openBookmark = (url: string) => {
    if (activeTabId) {
      navigateTo(activeTabId, url);
      closeSidebar();
    }
  };

  // Group by folder
  const folders = bookmarks.reduce((acc, bm) => {
    const folder = bm.folder || 'عام';
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(bm);
    return acc;
  }, {} as Record<string, Bookmark[]>);

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">المفضلة</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 rounded-md text-teal-400 hover:bg-teal-400/10 transition-colors"
            onClick={() => setShowAdd(!showAdd)}
            title="إضافة موقع"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add bookmark form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[var(--browser-border)]"
          >
            <div className="p-3 space-y-2">
              <input
                type="text"
                placeholder="عنوان URL"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-teal-500/50"
                dir="ltr"
              />
              <input
                type="text"
                placeholder="اسم الموقع (اختياري)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-teal-500/50"
                dir="rtl"
              />
              <button
                onClick={addBookmark}
                className="w-full py-2 rounded-lg bg-teal-500/20 text-teal-400 text-xs hover:bg-teal-500/30 transition-colors"
              >
                إضافة للمفضلة
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bookmarks list */}
      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-teal-400/30 border-t-teal-400 rounded-full animate-spin" />
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-8">
            <Star className="w-8 h-8 text-[var(--browser-text-muted)] mx-auto mb-2" />
            <p className="text-xs text-[var(--browser-text-muted)]">لا توجد مواقع مفضلة بعد</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">أضف مواقعك المفضلة للوصول السريع</p>
          </div>
        ) : (
          Object.entries(folders).map(([folder, items]) => (
            <div key={folder} className="mb-4">
              <div className="flex items-center gap-1.5 px-2 mb-2">
                <FolderOpen className="w-3.5 h-3.5 text-amber-400/60" />
                <span className="text-[11px] font-medium text-[var(--browser-text-secondary)]">{folder}</span>
              </div>
              <div className="space-y-1">
                {items.map((bookmark) => (
                  <div
                    key={bookmark.id}
                    className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--browser-bg-tertiary)] cursor-pointer transition-colors"
                    onClick={() => openBookmark(bookmark.url)}
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[var(--browser-text-secondary)] truncate">{bookmark.title}</div>
                      <div className="text-[10px] text-[var(--browser-text-muted)] truncate" dir="ltr">{bookmark.url}</div>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(bookmark.url, '_blank');
                        }}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        className="p-1 rounded text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeBookmark(bookmark.id);
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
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
