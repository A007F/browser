'use client';

import { useState } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import {
  X,
  BookOpen,
  BookCheck,
  Plus,
  Trash2,
  Check,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function ReadingListPanel() {
  const {
    readingList,
    addToReadingList,
    removeFromReadingList,
    toggleReadStatus,
    navigateTo,
    activeTabId,
    closeSidebar,
    addToast,
  } = useBrowserStore();

  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const activeTab = useBrowserStore((s) =>
    s.tabs.find((t) => t.id === s.activeTabId)
  );
  const hasActiveUrl = activeTab?.url && activeTab.url !== '';

  const handleSaveCurrentPage = () => {
    if (!activeTab?.url) return;
    const exists = readingList.some((item) => item.url === activeTab.url);
    if (exists) {
      addToast({
        type: 'info',
        title: 'الصفحة موجودة مسبقاً',
        description: 'هذه الصفحة موجودة بالفعل في قائمة القراءة',
      });
      return;
    }
    addToReadingList({
      id: `rl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: activeTab.title || activeTab.url,
      url: activeTab.url,
      addedAt: new Date().toISOString(),
      read: false,
    });
    addToast({
      type: 'success',
      title: 'تم الحفظ',
      description: 'تمت إضافة الصفحة إلى قائمة القراءة',
    });
  };

  const handleAddItem = () => {
    if (!newUrl.trim()) return;
    const exists = readingList.some((item) => item.url === newUrl.trim());
    if (exists) {
      addToast({
        type: 'info',
        title: 'الرابط موجود مسبقاً',
        description: 'هذا الرابط موجود بالفعل في قائمة القراءة',
      });
      return;
    }
    addToReadingList({
      id: `rl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: newTitle.trim() || newUrl.trim(),
      url: newUrl.trim(),
      addedAt: new Date().toISOString(),
      read: false,
    });
    setNewUrl('');
    setNewTitle('');
    setShowAdd(false);
    addToast({
      type: 'success',
      title: 'تمت الإضافة',
      description: 'تمت إضافة العنصر إلى قائمة القراءة',
    });
  };

  const openItem = (url: string) => {
    if (activeTabId) {
      navigateTo(activeTabId, url);
      closeSidebar();
    }
  };

  const handleDelete = (id: string) => {
    removeFromReadingList(id);
    addToast({
      type: 'info',
      title: 'تم الحذف',
      description: 'تمت إزالة العنصر من قائمة القراءة',
    });
  };

  const handleToggleRead = (id: string) => {
    toggleReadStatus(id);
  };

  // Group items: unread first, then read
  const unreadItems = readingList.filter((item) => !item.read);
  const readItems = readingList.filter((item) => item.read);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('ar', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">قائمة القراءة</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 rounded-md text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
            onClick={() => setShowAdd(!showAdd)}
            title="إضافة رابط"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add to reading list form */}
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
                className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-[var(--browser-accent)]/50"
                dir="ltr"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddItem();
                }}
              />
              <input
                type="text"
                placeholder="العنوان (اختياري)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-[var(--browser-accent)]/50"
                dir="rtl"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddItem();
                }}
              />
              <button
                onClick={handleAddItem}
                disabled={!newUrl.trim()}
                className="w-full py-2 rounded-lg bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-xs hover:bg-[var(--browser-accent-dim)]/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                حفظ في قائمة القراءة
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save current page button */}
      {hasActiveUrl && (
        <div className="px-3 pt-3">
          <button
            onClick={handleSaveCurrentPage}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[var(--browser-bg-tertiary)] ring-1 ring-[var(--browser-border)] text-xs text-[var(--browser-text-secondary)] hover:text-[var(--browser-accent)] hover:ring-[var(--browser-accent)]/30 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            حفظ الصفحة الحالية
          </button>
        </div>
      )}

      {/* Reading list items */}
      <div className="flex-1 overflow-y-auto p-3">
        {readingList.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="w-8 h-8 text-[var(--browser-text-muted)] mx-auto mb-2" />
            <p className="text-xs text-[var(--browser-text-muted)]">قائمة القراءة فارغة</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">
              احفظ المقالات لقراءتها لاحقاً
            </p>
          </div>
        ) : (
          <>
            {/* Unread section */}
            {unreadItems.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-1.5 px-2 mb-2">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--browser-accent)]/70" />
                  <span className="text-[11px] font-medium text-[var(--browser-text-secondary)]">
                    غير مقروء
                  </span>
                  <span className="text-[10px] text-[var(--browser-text-muted)] mr-1">
                    ({unreadItems.length})
                  </span>
                </div>
                <div className="space-y-1">
                  {unreadItems.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--browser-bg-tertiary)]/50 cursor-pointer transition-colors"
                      onClick={() => openItem(item.url)}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[var(--browser-accent)] flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-[var(--browser-text-primary)] truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)] truncate" dir="ltr">
                          {item.url}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)] mt-0.5">
                          {formatDate(item.addedAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)]"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleRead(item.id);
                          }}
                          title="تحديد كمقروء"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50"
                          onClick={(e) => {
                            e.stopPropagation();
                            openItem(item.url);
                          }}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </button>
                        <button
                          className="p-1 rounded text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Read section */}
            {readItems.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-1.5 px-2 mb-2">
                  <BookCheck className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
                  <span className="text-[11px] font-medium text-[var(--browser-text-secondary)]">
                    مقروء
                  </span>
                  <span className="text-[10px] text-[var(--browser-text-muted)] mr-1">
                    ({readItems.length})
                  </span>
                </div>
                <div className="space-y-1">
                  {readItems.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--browser-bg-tertiary)]/50 cursor-pointer transition-colors"
                      onClick={() => openItem(item.url)}
                    >
                      <BookCheck className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-[var(--browser-text-muted)] truncate line-through">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)] truncate" dir="ltr">
                          {item.url}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)] mt-0.5">
                          {formatDate(item.addedAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)]"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleRead(item.id);
                          }}
                          title="تحديد كغير مقروء"
                        >
                          <BookOpen className="w-3 h-3" />
                        </button>
                        <button
                          className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50"
                          onClick={(e) => {
                            e.stopPropagation();
                            openItem(item.url);
                          }}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </button>
                        <button
                          className="p-1 rounded text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer with counts */}
      {readingList.length > 0 && (
        <div className="px-4 py-2.5 border-t border-[var(--browser-border)]">
          <div className="text-[10px] text-[var(--browser-text-muted)] text-center">
            {unreadItems.length} غير مقروء، {readItems.length} مقروء
          </div>
        </div>
      )}
    </div>
  );
}
