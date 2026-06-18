'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useBrowserStore, type NoteItem } from '@/lib/browser-store';
import {
  X,
  StickyNote,
  Plus,
  Trash2,
  Globe,
  Save,
  Link2,
  Edit3,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function formatTimestamp(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
    if (diffHour < 24) return `منذ ${diffHour} ساعة`;
    if (diffDay < 7) return `منذ ${diffDay} يوم`;
    return date.toLocaleDateString('ar-SA');
  } catch {
    return dateStr;
  }
}

export function NotesPanel() {
  const {
    notes,
    addNote,
    updateNote,
    removeNote,
    activeTabId,
    tabs,
    closeSidebar,
    addToast,
  } = useBrowserStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const currentUrl = activeTab?.url || '';

  // Focus textarea when editing starts
  useEffect(() => {
    if (editingId && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [editingId]);

  const handleAddNote = useCallback(() => {
    const now = new Date().toISOString();
    const newNote: NoteItem = {
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content: '',
      createdAt: now,
      updatedAt: now,
    };
    addNote(newNote);
    setEditingId(newNote.id);
    setEditContent('');
  }, [addNote]);

  const handleStartEdit = useCallback(
    (note: NoteItem) => {
      setEditingId(note.id);
      setEditContent(note.content);
    },
    []
  );

  const handleSave = useCallback(
    (id: string) => {
      const trimmed = editContent.trim();
      if (!trimmed) {
        // Don't save empty notes — remove them instead
        removeNote(id);
        setEditingId(null);
        setEditContent('');
        return;
      }
      updateNote(id, {
        content: trimmed,
        updatedAt: new Date().toISOString(),
      });
      setEditingId(null);
      setEditContent('');
      addToast({ type: 'success', title: 'تم حفظ الملاحظة' });
    },
    [editContent, updateNote, removeNote, addToast]
  );

  const handleDelete = useCallback(
    (id: string) => {
      removeNote(id);
      if (editingId === id) {
        setEditingId(null);
        setEditContent('');
      }
      addToast({ type: 'info', title: 'تم حذف الملاحظة' });
    },
    [removeNote, editingId, addToast]
  );

  const handleLinkToPage = useCallback(
    (id: string) => {
      if (!currentUrl) return;
      updateNote(id, {
        url: currentUrl,
        updatedAt: new Date().toISOString(),
      });
      addToast({ type: 'success', title: 'تم ربط الملاحظة بالصفحة' });
    },
    [currentUrl, updateNote, addToast]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, id: string) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleSave(id);
      }
      if (e.key === 'Escape') {
        handleSave(id);
      }
    },
    [handleSave]
  );

  const handleBlur = useCallback(
    (id: string) => {
      // Small delay to allow button clicks to register before saving
      setTimeout(() => {
        if (editingId === id) {
          handleSave(id);
        }
      }, 150);
    },
    [editingId, handleSave]
  );

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <StickyNote className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">الملاحظات</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 rounded-md text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
            onClick={handleAddNote}
            title="ملاحظة جديدة"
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

      {/* New note button */}
      {notes.length > 0 && (
        <div className="px-3 pt-3">
          <button
            onClick={handleAddNote}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-xs hover:bg-[var(--browser-accent-dim)]/80 transition-colors ring-1 ring-[var(--browser-accent)]/20"
          >
            <Plus className="w-3.5 h-3.5" />
            ملاحظة جديدة
          </button>
        </div>
      )}

      {/* Notes list */}
      <div className="flex-1 overflow-y-auto p-3">
        <AnimatePresence mode="popLayout">
          {notes.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center py-10"
            >
              <StickyNote className="w-10 h-10 text-[var(--browser-text-muted)] mx-auto mb-3" />
              <p className="text-xs text-[var(--browser-text-muted)]">لا توجد ملاحظات</p>
              <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">
                أنشئ ملاحظة جديدة لتدوين أفكارك أثناء التصفح
              </p>
              <button
                onClick={handleAddNote}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-xs hover:bg-[var(--browser-accent-dim)]/80 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                ملاحظة جديدة
              </button>
            </motion.div>
          ) : (
            <div className="space-y-1.5">
              {notes.map((note, index) => {
                const isEditing = editingId === note.id;
                const preview = note.content.slice(0, 60) || 'ملاحظة فارغة';

                return (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.2 }}
                    className="rounded-lg bg-[var(--browser-bg-tertiary)]/40 ring-1 ring-[var(--browser-border)] overflow-hidden"
                  >
                    {isEditing ? (
                      /* Editing mode */
                      <div className="p-3 space-y-2.5">
                        <textarea
                          ref={textareaRef}
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, note.id)}
                          onBlur={() => handleBlur(note.id)}
                          placeholder="اكتب ملاحظتك هنا..."
                          className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-sm text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-[var(--browser-accent)]/50 placeholder:text-[var(--browser-text-muted)] resize-none min-h-24"
                          dir="rtl"
                        />
                        {/* Link to current page button */}
                        {currentUrl && !note.url && (
                          <button
                            onMouseDown={(e) => {
                              e.preventDefault(); // Prevent blur
                              handleLinkToPage(note.id);
                            }}
                            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--browser-bg-primary)] text-[var(--browser-text-secondary)] text-[11px] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors ring-1 ring-[var(--browser-border)]"
                          >
                            <Link2 className="w-3 h-3" />
                            ربط بالصفحة الحالية
                          </button>
                        )}
                        {note.url && (
                          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--browser-bg-primary)] ring-1 ring-[var(--browser-border)]">
                            <Globe className="w-3 h-3 text-[var(--browser-accent)]/60 flex-shrink-0" />
                            <span className="text-[10px] text-[var(--browser-text-secondary)] truncate" dir="ltr">
                              {extractDomain(note.url)}
                            </span>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <button
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSave(note.id);
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-[11px] hover:bg-[var(--browser-accent-dim)]/80 transition-colors"
                          >
                            <Save className="w-3 h-3" />
                            حفظ
                          </button>
                          <button
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleDelete(note.id);
                            }}
                            className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-red-500/10 text-red-400 text-[11px] hover:bg-red-500/20 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-[9px] text-[var(--browser-text-muted)] text-center">
                          Ctrl+Enter للحفظ • Escape للإغلاق
                        </div>
                      </div>
                    ) : (
                      /* Display mode */
                      <div
                        className="group cursor-pointer hover:bg-[var(--browser-bg-tertiary)]/60 transition-colors"
                        onClick={() => handleStartEdit(note)}
                      >
                        <div className="px-3 py-2.5">
                          {/* Content preview */}
                          <div className="flex items-start gap-2">
                            <Edit3 className="w-3 h-3 text-[var(--browser-text-muted)] mt-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <p className="text-xs text-[var(--browser-text-secondary)] leading-relaxed flex-1">
                              {preview}
                              {note.content.length > 60 && (
                                <span className="text-[var(--browser-text-muted)]">...</span>
                              )}
                            </p>
                          </div>

                          {/* URL badge */}
                          {note.url && (
                            <div className="flex items-center gap-1.5 mt-1.5 mr-5">
                              <Globe className="w-3 h-3 text-[var(--browser-accent)]/60 flex-shrink-0" />
                              <span className="text-[10px] text-[var(--browser-text-muted)] truncate" dir="ltr">
                                {extractDomain(note.url)}
                              </span>
                            </div>
                          )}

                          {/* Timestamp & actions */}
                          <div className="flex items-center justify-between mt-1.5 mr-5">
                            <span className="text-[10px] text-[var(--browser-text-muted)]">
                              {formatTimestamp(note.updatedAt)}
                            </span>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                className="p-1 rounded text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(note.id);
                                }}
                                title="حذف"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      {notes.length > 0 && (
        <div className="p-3 border-t border-[var(--browser-border)]">
          <div className="flex items-center justify-between text-[10px] text-[var(--browser-text-muted)]">
            <span>{notes.length} ملاحظة</span>
            <div className="flex items-center gap-1">
              <StickyNote className="w-3 h-3 text-[var(--browser-accent)]/60" />
              <span>ملاحظات سريعة</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
