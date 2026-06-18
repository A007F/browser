'use client';

import { useBrowserStore, type CookieEntry } from '@/lib/browser-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Cookie,
  Search,
  Trash2,
  Copy,
  Edit3,
  ChevronDown,
  ChevronLeft,
  Plus,
  Shield,
  Lock,
  Globe,
  Check,
} from 'lucide-react';
import { useState, useMemo } from 'react';

export function CookiesPanel() {
  const {
    cookies,
    addCookie,
    removeCookie,
    updateCookie,
    clearCookiesForDomain,
    clearAllCookies,
    closeSidebar,
    addToast,
  } = useBrowserStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedDomains, setCollapsedDomains] = useState<Set<string>>(new Set());
  const [editingCookieId, setEditingCookieId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCookie, setNewCookie] = useState({
    domain: '',
    name: '',
    value: '',
    path: '/',
    secure: false,
    httpOnly: false,
    expiresAt: '',
  });

  // Group cookies by domain
  const groupedCookies = useMemo(() => {
    const filtered = cookies.filter((c) =>
      c.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const groups: Record<string, CookieEntry[]> = {};
    for (const cookie of filtered) {
      if (!groups[cookie.domain]) {
        groups[cookie.domain] = [];
      }
      groups[cookie.domain].push(cookie);
    }
    return groups;
  }, [cookies, searchQuery]);

  const domainNames = Object.keys(groupedCookies).sort();
  const totalCookies = cookies.length;
  const totalDomains = new Set(cookies.map((c) => c.domain)).size;

  const toggleDomain = (domain: string) => {
    setCollapsedDomains((prev) => {
      const next = new Set(prev);
      if (next.has(domain)) {
        next.delete(domain);
      } else {
        next.add(domain);
      }
      return next;
    });
  };

  const handleCopyValue = (value: string) => {
    navigator.clipboard.writeText(value).then(() => {
      addToast({ type: 'success', title: 'تم نسخ القيمة' });
    });
  };

  const handleEditValue = (cookie: CookieEntry) => {
    setEditingCookieId(cookie.id);
    setEditValue(cookie.value);
  };

  const handleSaveEdit = (id: string) => {
    updateCookie(id, { value: editValue });
    setEditingCookieId(null);
    setEditValue('');
    addToast({ type: 'success', title: 'تم تحديث القيمة' });
  };

  const handleDeleteCookie = (id: string) => {
    removeCookie(id);
    addToast({ type: 'success', title: 'تم حذف ملف تعريف الارتباط' });
  };

  const handleDeleteDomain = (domain: string) => {
    clearCookiesForDomain(domain);
    addToast({ type: 'success', title: `تم حذف جميع ملفات ${domain}` });
  };

  const handleClearAll = () => {
    clearAllCookies();
    addToast({ type: 'success', title: 'تم حذف جميع ملفات تعريف الارتباط' });
  };

  const handleAddCookie = () => {
    if (!newCookie.domain || !newCookie.name || !newCookie.value) {
      addToast({ type: 'warning', title: 'يرجى ملء الحقول المطلوبة' });
      return;
    }
    addCookie({
      domain: newCookie.domain,
      name: newCookie.name,
      value: newCookie.value,
      path: newCookie.path || '/',
      secure: newCookie.secure,
      httpOnly: newCookie.httpOnly,
      expiresAt: newCookie.expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });
    setNewCookie({ domain: '', name: '', value: '', path: '/', secure: false, httpOnly: false, expiresAt: '' });
    setShowAddForm(false);
    addToast({ type: 'success', title: 'تمت إضافة ملف تعريف الارتباط' });
  };

  const truncateValue = (value: string, maxLen = 20) => {
    if (value.length <= maxLen) return value;
    return value.slice(0, maxLen) + '...';
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Domain favicon color map
  const domainColors: Record<string, string> = {
    'google.com': 'bg-blue-500/20 text-blue-400',
    'github.com': 'bg-purple-500/20 text-purple-400',
    'duckduckgo.com': 'bg-orange-500/20 text-orange-400',
  };

  const getDomainColor = (domain: string) => {
    return domainColors[domain] || 'bg-[var(--browser-accent-dim)] text-[var(--browser-accent)]';
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Cookie className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">
            إدارة ملفات تعريف الارتباط
          </h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)] text-center">
            <div className="text-lg font-bold text-[var(--browser-accent)]">{totalCookies}</div>
            <div className="text-[10px] text-[var(--browser-text-muted)]">ملف تعريف ارتباط</div>
          </div>
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)] text-center">
            <div className="text-lg font-bold text-[var(--browser-accent)]">{totalDomains}</div>
            <div className="text-[10px] text-[var(--browser-text-muted)]">نطاق</div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="البحث حسب النطاق أو الاسم..."
            className="w-full bg-[var(--browser-bg-tertiary)]/50 border border-[var(--browser-border)] rounded-lg pr-9 pl-3 py-2 text-xs text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50 transition-shadow"
            dir="rtl"
          />
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--browser-bg-tertiary)]/50 text-[var(--browser-text-muted)] hover:text-rose-400 hover:bg-rose-500/10 ring-1 ring-[var(--browser-border)] text-[11px] transition-colors"
            onClick={handleClearAll}
          >
            <Trash2 className="w-3.5 h-3.5" />
            حذف الكل
          </button>
          <button
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] hover:bg-[var(--browser-accent)]/20 ring-1 ring-[var(--browser-accent)]/20 text-[11px] transition-colors"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <Plus className="w-3.5 h-3.5" />
            إضافة
          </button>
        </div>

        {/* Add Cookie Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)] space-y-2">
                <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">إضافة ملف تعريف ارتباط جديد</h3>
                <input
                  type="text"
                  value={newCookie.domain}
                  onChange={(e) => setNewCookie({ ...newCookie, domain: e.target.value })}
                  placeholder="النطاق (مثل: example.com)"
                  className="w-full bg-[var(--browser-bg-primary)] border border-[var(--browser-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50"
                  dir="ltr"
                />
                <input
                  type="text"
                  value={newCookie.name}
                  onChange={(e) => setNewCookie({ ...newCookie, name: e.target.value })}
                  placeholder="الاسم"
                  className="w-full bg-[var(--browser-bg-primary)] border border-[var(--browser-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50"
                  dir="ltr"
                />
                <input
                  type="text"
                  value={newCookie.value}
                  onChange={(e) => setNewCookie({ ...newCookie, value: e.target.value })}
                  placeholder="القيمة"
                  className="w-full bg-[var(--browser-bg-primary)] border border-[var(--browser-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50"
                  dir="ltr"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCookie.path}
                    onChange={(e) => setNewCookie({ ...newCookie, path: e.target.value })}
                    placeholder="المسار"
                    className="flex-1 bg-[var(--browser-bg-primary)] border border-[var(--browser-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50"
                    dir="ltr"
                  />
                  <input
                    type="text"
                    value={newCookie.expiresAt}
                    onChange={(e) => setNewCookie({ ...newCookie, expiresAt: e.target.value })}
                    placeholder="تاريخ الانتهاء"
                    className="flex-1 bg-[var(--browser-bg-primary)] border border-[var(--browser-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50"
                    dir="ltr"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newCookie.secure}
                      onChange={(e) => setNewCookie({ ...newCookie, secure: e.target.checked })}
                      className="w-3.5 h-3.5 rounded border-[var(--browser-border)] accent-[var(--browser-accent)]"
                    />
                    <span className="text-[10px] text-[var(--browser-text-secondary)]">آمن</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newCookie.httpOnly}
                      onChange={(e) => setNewCookie({ ...newCookie, httpOnly: e.target.checked })}
                      className="w-3.5 h-3.5 rounded border-[var(--browser-border)] accent-[var(--browser-accent)]"
                    />
                    <span className="text-[10px] text-[var(--browser-text-secondary)]">HTTP فقط</span>
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    className="flex-1 py-1.5 rounded-lg bg-[var(--browser-accent)] text-white text-[11px] font-medium hover:bg-[var(--browser-accent)]/80 transition-colors"
                    onClick={handleAddCookie}
                  >
                    إضافة
                  </button>
                  <button
                    className="flex-1 py-1.5 rounded-lg bg-[var(--browser-bg-primary)] text-[var(--browser-text-muted)] text-[11px] hover:text-[var(--browser-text-primary)] transition-colors"
                    onClick={() => setShowAddForm(false)}
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cookies List Grouped by Domain */}
        {domainNames.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-[var(--browser-text-muted)]">
            <Cookie className="w-10 h-10 mb-2 opacity-40" />
            <span className="text-xs">
              {searchQuery ? 'لا توجد نتائج' : 'لا توجد ملفات تعريف ارتباط'}
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {domainNames.map((domain) => {
              const domainCookies = groupedCookies[domain];
              const isCollapsed = collapsedDomains.has(domain);
              const colorClass = getDomainColor(domain);

              return (
                <motion.div
                  key={domain}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl ring-1 ring-[var(--browser-border)] overflow-hidden"
                >
                  {/* Domain Header */}
                  <button
                    className="w-full flex items-center justify-between p-3 hover:bg-[var(--browser-bg-tertiary)]/30 transition-colors"
                    onClick={() => toggleDomain(domain)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${colorClass}`}>
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-medium text-[var(--browser-text-primary)]" dir="ltr">
                          {domain}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)]">
                          {domainCookies.length} ملف تعريف ارتباط
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDomain(domain);
                        }}
                        title={`حذف جميع ملفات ${domain}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                      <motion.div
                        animate={{ rotate: isCollapsed ? -90 : 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <ChevronDown className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
                      </motion.div>
                    </div>
                  </button>

                  {/* Cookies in Domain */}
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 pb-3 space-y-1.5">
                          {domainCookies.map((cookie, index) => (
                            <motion.div
                              key={cookie.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05, duration: 0.15 }}
                              className="bg-[var(--browser-bg-primary)]/50 rounded-lg p-2.5 ring-1 ring-[var(--browser-border)]"
                            >
                              {/* Cookie name and badges */}
                              <div className="flex items-start justify-between mb-1.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[11px] font-semibold text-[var(--browser-text-primary)]" dir="ltr">
                                    {cookie.name}
                                  </span>
                                  {cookie.secure && (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-medium">
                                      <Lock className="w-2 h-2" />
                                      آمن
                                    </span>
                                  )}
                                  {cookie.httpOnly && (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[9px] font-medium">
                                      <Shield className="w-2 h-2" />
                                      HTTP فقط
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-0.5 flex-shrink-0">
                                  <button
                                    className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
                                    onClick={() => handleCopyValue(cookie.value)}
                                    title="نسخ القيمة"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                  <button
                                    className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
                                    onClick={() => handleEditValue(cookie)}
                                    title="تعديل القيمة"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                  <button
                                    className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                    onClick={() => handleDeleteCookie(cookie.id)}
                                    title="حذف"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {/* Cookie value */}
                              {editingCookieId === cookie.id ? (
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  <input
                                    type="text"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="flex-1 bg-[var(--browser-bg-tertiary)] border border-[var(--browser-accent)]/30 rounded px-2 py-1 text-[10px] text-[var(--browser-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--browser-accent)]/50"
                                    dir="ltr"
                                    autoFocus
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveEdit(cookie.id);
                                      if (e.key === 'Escape') {
                                        setEditingCookieId(null);
                                        setEditValue('');
                                      }
                                    }}
                                  />
                                  <button
                                    className="p-1 rounded bg-[var(--browser-accent)] text-white"
                                    onClick={() => handleSaveEdit(cookie.id)}
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 mb-1.5">
                                  <span className="text-[10px] text-[var(--browser-text-muted)] font-medium">القيمة:</span>
                                  <code
                                    className="text-[10px] text-[var(--browser-text-secondary)] bg-[var(--browser-bg-tertiary)]/50 px-1.5 py-0.5 rounded font-mono cursor-pointer hover:bg-[var(--browser-bg-tertiary)] transition-colors"
                                    dir="ltr"
                                    onClick={() => handleCopyValue(cookie.value)}
                                    title={cookie.value}
                                  >
                                    {truncateValue(cookie.value)}
                                  </code>
                                </div>
                              )}

                              {/* Cookie details */}
                              <div className="flex items-center gap-3 text-[9px] text-[var(--browser-text-muted)]">
                                <span className="flex items-center gap-0.5" dir="ltr">
                                  المسار: {cookie.path}
                                </span>
                                <span>ينتهي: {formatDate(cookie.expiresAt)}</span>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
