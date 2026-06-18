'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBrowserStore } from '@/lib/browser-store';
import {
  Search,
  X,
  Plus,
  EyeOff,
  Bookmark,
  History,
  Shield,
  Download,
  KeyRound,
  MessageSquare,
  BookOpen,
  StickyNote,
  ShieldOff,
  Cookie,
  Globe,
  Lock,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize,
  Columns2,
  Keyboard,
  Camera,
  Sun,
  Moon,
  Music,
} from 'lucide-react';

interface CommandEntry {
  id: string;
  label: string;
  description: string;
  category: 'action' | 'navigation' | 'setting';
  shortcut?: string;
  icon: React.ReactNode;
  iconColor: string;
  action: () => void;
}

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    addTab,
    navigateTo,
    activeTabId,
    tabs,
    toggleSidebar,
    closeSidebar,
    privacyStats,
    settings,
    updateSettings,
    addToast,
    readingList,
    addToReadingList,
    setShortcutsOverlayOpen,
  } = useBrowserStore();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Reset state when opening
  useEffect(() => {
    if (commandPaletteOpen) {
      // Use micro-delay to avoid synchronous setState in effect
      const timer = setTimeout(() => {
        setQuery('');
        setActiveIndex(0);
        inputRef.current?.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [commandPaletteOpen]);

  // Build the commands list
  const commands = useMemo<CommandEntry[]>(() => {
    const cmds: CommandEntry[] = [];

    // === Actions (إجراءات) ===
    cmds.push({
      id: 'new-tab',
      label: 'تبويب جديد',
      description: 'فتح تبويب تصفح جديد',
      category: 'action',
      shortcut: 'Ctrl+T',
      icon: <Plus className="w-3.5 h-3.5" />,
      iconColor: 'bg-teal-400',
      action: () => {
        addTab();
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'new-incognito',
      label: 'تبويب سري جديد',
      description: 'فتح تبويب تصفح سري',
      category: 'action',
      shortcut: 'Ctrl+⇧+N',
      icon: <EyeOff className="w-3.5 h-3.5" />,
      iconColor: 'bg-purple-400',
      action: () => {
        addTab('', true);
        addToast({ type: 'info', title: 'تم فتح تبويب سري', description: 'لن يتم حفظ سجل التصفح' });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'bookmarks',
      label: 'المفضلة',
      description: 'عرض وإدارة المفضلات',
      category: 'action',
      shortcut: 'Ctrl+B',
      icon: <Bookmark className="w-3.5 h-3.5" />,
      iconColor: 'bg-amber-400',
      action: () => {
        toggleSidebar('bookmarks');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'history',
      label: 'السجل',
      description: 'عرض سجل التصفح',
      category: 'action',
      shortcut: 'Ctrl+H',
      icon: <History className="w-3.5 h-3.5" />,
      iconColor: 'bg-blue-400',
      action: () => {
        toggleSidebar('history');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'privacy-panel',
      label: 'لوحة الخصوصية',
      description: 'عرض إحصائيات وإعدادات الخصوصية',
      category: 'action',
      icon: <Shield className="w-3.5 h-3.5" />,
      iconColor: 'bg-emerald-400',
      action: () => {
        toggleSidebar('privacy');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'downloads',
      label: 'التنزيلات',
      description: 'عرض ملفات التنزيل',
      category: 'action',
      icon: <Download className="w-3.5 h-3.5" />,
      iconColor: 'bg-cyan-400',
      action: () => {
        toggleSidebar('downloads');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'passwords',
      label: 'كلمات المرور',
      description: 'إدارة كلمات المرور المحفوظة',
      category: 'action',
      icon: <KeyRound className="w-3.5 h-3.5" />,
      iconColor: 'bg-yellow-400',
      action: () => {
        toggleSidebar('passwords');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'ai-chat',
      label: 'المساعد الذكي',
      description: 'محادثة مع المساعد الذكي',
      category: 'action',
      icon: <MessageSquare className="w-3.5 h-3.5" />,
      iconColor: 'bg-violet-400',
      action: () => {
        toggleSidebar('chat');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'reading-list',
      label: 'قائمة القراءة',
      description: 'عرض المقالات المحفوظة للقراءة',
      category: 'action',
      icon: <BookOpen className="w-3.5 h-3.5" />,
      iconColor: 'bg-orange-400',
      action: () => {
        toggleSidebar('reading-list');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'notes',
      label: 'الملاحظات',
      description: 'عرض وتحرير الملاحظات',
      category: 'action',
      icon: <StickyNote className="w-3.5 h-3.5" />,
      iconColor: 'bg-lime-400',
      action: () => {
        toggleSidebar('notes');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'shortcuts',
      label: 'اختصارات لوحة المفاتيح',
      description: 'عرض جميع اختصارات لوحة المفاتيح',
      category: 'action',
      shortcut: 'F1',
      icon: <Keyboard className="w-3.5 h-3.5" />,
      iconColor: 'bg-gray-400',
      action: () => {
        setShortcutsOverlayOpen(true);
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'screenshot',
      label: 'التقاط شاشة',
      description: 'أداة التقاط لقطة شاشة',
      category: 'action',
      shortcut: 'Ctrl+⇧+S',
      icon: <Camera className="w-3.5 h-3.5" />,
      iconColor: 'bg-rose-400',
      action: () => {
        useBrowserStore.getState().setScreenshot({ isOpen: true });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'permissions',
      label: 'أذونات المواقع',
      description: 'إدارة أذونات الخصوصية لكل موقع',
      category: 'action',
      icon: <Globe className="w-3.5 h-3.5" />,
      iconColor: 'bg-sky-400',
      action: () => {
        toggleSidebar('permissions');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'media-player',
      label: 'مشغل الوسائط',
      description: 'التحكم في تشغيل الوسائط',
      category: 'action',
      icon: <Music className="w-3.5 h-3.5" />,
      iconColor: 'bg-purple-400',
      action: () => {
        toggleSidebar('media');
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'toggle-theme',
      label: settings.themeMode === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن',
      description: settings.themeMode === 'dark' ? 'تفعيل المظهر الفاتح' : 'تفعيل المظهر الداكن',
      category: 'setting',
      icon: settings.themeMode === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />,
      iconColor: 'bg-amber-400',
      action: () => {
        updateSettings({ themeMode: settings.themeMode === 'dark' ? 'light' : 'dark' });
        addToast({ type: 'info', title: settings.themeMode === 'dark' ? 'تم التبديل للوضع الفاتح' : 'تم التبديل للوضع الداكن' });
        setCommandPaletteOpen(false);
      },
    });

    // === Navigation (تنقل) - using tabs ===
    tabs.forEach((tab) => {
      cmds.push({
        id: `tab-${tab.id}`,
        label: tab.title || 'تبويب جديد',
        description: tab.url || 'بدون عنوان',
        category: 'navigation',
        icon: <Globe className="w-3.5 h-3.5" />,
        iconColor: tab.isIncognito ? 'bg-purple-400' : 'bg-teal-400',
        action: () => {
          useBrowserStore.getState().setActiveTab(tab.id);
          setCommandPaletteOpen(false);
        },
      });
    });

    // === Settings (إعدادات) ===
    cmds.push({
      id: 'toggle-tracker-blocking',
      label: settings.trackerBlocking ? 'تعطيل حظر المتتبعين' : 'تفعيل حظر المتتبعين',
      description: settings.trackerBlocking
        ? `تم حظر ${privacyStats.trackersBlocked} متتبع`
        : 'حماية من المتتبعين والإعلانات',
      category: 'setting',
      icon: <ShieldOff className="w-3.5 h-3.5" />,
      iconColor: 'bg-rose-400',
      action: () => {
        updateSettings({ trackerBlocking: !settings.trackerBlocking });
        addToast({
          type: settings.trackerBlocking ? 'warning' : 'success',
          title: settings.trackerBlocking ? 'تم تعطيل حظر المتتبعين' : 'تم تفعيل حظر المتتبعين',
        });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'toggle-cookie-blocking',
      label: settings.cookieBlocking ? 'تعطيل حظر ملفات تعريف الارتباط' : 'تفعيل حظر ملفات تعريف الارتباط',
      description: settings.cookieBlocking
        ? `تم حظر ${privacyStats.cookiesBlocked} ملف تعريف ارتباط`
        : 'حماية من تتبع ملفات تعريف الارتباط',
      category: 'setting',
      icon: <Cookie className="w-3.5 h-3.5" />,
      iconColor: 'bg-pink-400',
      action: () => {
        updateSettings({ cookieBlocking: !settings.cookieBlocking });
        addToast({
          type: settings.cookieBlocking ? 'warning' : 'success',
          title: settings.cookieBlocking ? 'تم تعطيل حظر الكوكيز' : 'تم تفعيل حظر الكوكيز',
        });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'toggle-proxy',
      label: settings.proxyMode ? 'تعطيل وضع البروكسي' : 'تفعيل وضع البروكسي',
      description: settings.proxyMode
        ? 'تصفح عبر الخادم الوكيل'
        : 'اتصال مباشر بدون وسيط',
      category: 'setting',
      icon: <Globe className="w-3.5 h-3.5" />,
      iconColor: 'bg-sky-400',
      action: () => {
        updateSettings({ proxyMode: !settings.proxyMode });
        addToast({
          type: settings.proxyMode ? 'warning' : 'success',
          title: settings.proxyMode ? 'تم تعطيل البروكسي' : 'تم تفعيل البروكسي',
        });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'toggle-https-only',
      label: settings.httpsOnly ? 'تعطيل HTTPS فقط' : 'تفعيل HTTPS فقط',
      description: settings.httpsOnly
        ? `تم ترقية ${privacyStats.httpsUpgrades} اتصال`
        : 'فرض استخدام الاتصالات المشفرة',
      category: 'setting',
      icon: <Lock className="w-3.5 h-3.5" />,
      iconColor: 'bg-emerald-400',
      action: () => {
        updateSettings({ httpsOnly: !settings.httpsOnly });
        addToast({
          type: settings.httpsOnly ? 'warning' : 'success',
          title: settings.httpsOnly ? 'تم تعطيل HTTPS فقط' : 'تم تفعيل HTTPS فقط',
        });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'toggle-ad-blocker',
      label: settings.adBlocker ? 'تعطيل حظر الإعلانات' : 'تفعيل حظر الإعلانات',
      description: settings.adBlocker
        ? `تم حظر ${privacyStats.adsBlocked} إعلان`
        : 'إزالة الإعلانات والنوافذ المنبثقة',
      category: 'setting',
      icon: <ShieldOff className="w-3.5 h-3.5" />,
      iconColor: 'bg-rose-400',
      action: () => {
        updateSettings({ adBlocker: !settings.adBlocker });
        addToast({
          type: settings.adBlocker ? 'warning' : 'success',
          title: settings.adBlocker ? 'تم تعطيل حظر الإعلانات' : 'تم تفعيل حظر الإعلانات',
        });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'toggle-split-view',
      label: settings.splitView ? 'إغلاق العرض المقسّم' : 'تفعيل العرض المقسّم',
      description: settings.splitView
        ? 'العودة لعرض تبويب واحد'
        : 'عرض تبويبين جنبًا إلى جنب',
      category: 'setting',
      icon: <Columns2 className="w-3.5 h-3.5" />,
      iconColor: 'bg-cyan-400',
      action: () => {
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
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'clear-privacy-stats',
      label: 'مسح إحصائيات الخصوصية',
      description: 'إعادة تعيين جميع عدادات الحظر',
      category: 'setting',
      icon: <Trash2 className="w-3.5 h-3.5" />,
      iconColor: 'bg-red-400',
      action: () => {
        useBrowserStore.getState().resetPrivacyStats();
        addToast({ type: 'success', title: 'تم مسح الإحصائيات' });
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'zoom-in',
      label: 'تكبير الصفحة',
      description: 'زيادة مستوى التكبير',
      category: 'setting',
      shortcut: 'Ctrl++',
      icon: <ZoomIn className="w-3.5 h-3.5" />,
      iconColor: 'bg-indigo-400',
      action: () => {
        if (activeTabId) useBrowserStore.getState().zoomIn(activeTabId);
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'zoom-out',
      label: 'تصغير الصفحة',
      description: 'تقليل مستوى التكبير',
      category: 'setting',
      shortcut: 'Ctrl+-',
      icon: <ZoomOut className="w-3.5 h-3.5" />,
      iconColor: 'bg-indigo-400',
      action: () => {
        if (activeTabId) useBrowserStore.getState().zoomOut(activeTabId);
        setCommandPaletteOpen(false);
      },
    });

    cmds.push({
      id: 'zoom-reset',
      label: 'إعادة تعيين التكبير',
      description: 'العودة إلى مستوى التكبير الافتراضي',
      category: 'setting',
      shortcut: 'Ctrl+0',
      icon: <Maximize className="w-3.5 h-3.5" />,
      iconColor: 'bg-indigo-400',
      action: () => {
        if (activeTabId) useBrowserStore.getState().zoomReset(activeTabId);
        setCommandPaletteOpen(false);
      },
    });

    return cmds;
  }, [
    addTab,
    addToast,
    activeTabId,
    closeSidebar,
    navigateTo,
    privacyStats,
    readingList,
    setCommandPaletteOpen,
    setShortcutsOverlayOpen,
    settings,
    tabs,
    toggleSidebar,
    updateSettings,
  ]);

  // Fuzzy search filtering
  const filtered = useMemo(() => {
    if (!query.trim()) return commands;

    const q = query.trim().toLowerCase();
    const terms = q.split(/\s+/);

    return commands.filter((cmd) => {
      const labelLower = cmd.label.toLowerCase();
      const descLower = cmd.description.toLowerCase();

      // Check if all terms match somewhere in label or description
      return terms.every(
        (term) => labelLower.includes(term) || descLower.includes(term)
      );
    });
  }, [commands, query]);

  // Group filtered results by category
  const grouped = useMemo(() => {
    const groups: { category: CommandEntry['category']; label: string; items: CommandEntry[] }[] = [];
    const categoryOrder: { key: CommandEntry['category']; label: string }[] = [
      { key: 'action', label: 'إجراءات' },
      { key: 'navigation', label: 'تنقل' },
      { key: 'setting', label: 'إعدادات' },
    ];

    for (const { key, label } of categoryOrder) {
      const items = filtered.filter((c) => c.category === key);
      if (items.length > 0) {
        groups.push({ category: key, label, items });
      }
    }

    return groups;
  }, [filtered]);

  // Flatten for index-based navigation
  const flatItems = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  // Handle query change - reset active index
  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    setActiveIndex(0);
  }, []);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev < flatItems.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : flatItems.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = flatItems[activeIndex];
        if (item) {
          item.action();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }
    },
    [flatItems, activeIndex, setCommandPaletteOpen]
  );

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current || flatItems.length === 0) return;
    const activeElement = listRef.current.querySelector(`[data-command-index="${activeIndex}"]`);
    if (activeElement) {
      activeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeIndex, flatItems.length]);

  // Global Ctrl+K shortcut to toggle
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  // Close on backdrop click
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        setCommandPaletteOpen(false);
      }
    },
    [setCommandPaletteOpen]
  );

  // Compute the global flat index offset for an item within a group
  const getGlobalIndex = useCallback(
    (category: CommandEntry['category'], itemIndexInGroup: number) => {
      let offset = 0;
      for (const group of grouped) {
        if (group.category === category) {
          return offset + itemIndexInGroup;
        }
        offset += group.items.length;
      }
      return offset;
    },
    [grouped]
  );

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={handleBackdropClick}
          dir="rtl"
        >
          <motion.div
            className="max-w-lg w-full mx-4 bg-[var(--browser-bg-secondary)] rounded-2xl ring-1 ring-[var(--browser-border)] shadow-2xl shadow-black/50 overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onKeyDown={handleKeyDown}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--browser-border)]">
              <Search className="w-5 h-5 text-[var(--browser-text-muted)] flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="اكتب أمراً أو ابحث..."
                className="flex-1 bg-transparent text-base text-[var(--browser-text-primary)] outline-none placeholder:text-[var(--browser-text-muted)]"
                dir="rtl"
                spellCheck={false}
                autoComplete="off"
              />
              {query && (
                <button
                  className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
                  onClick={() => {
                    handleQueryChange('');
                    inputRef.current?.focus();
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[var(--browser-bg-tertiary)] text-[10px] text-[var(--browser-text-muted)] font-mono ring-1 ring-[var(--browser-border)]">
                ESC
              </kbd>
            </div>

            {/* Results list */}
            <div
              ref={listRef}
              className="max-h-80 overflow-y-auto scrollbar-thin py-2"
            >
              {flatItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-[var(--browser-text-muted)]">
                  <Search className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-sm">لا توجد نتائج</p>
                  <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">جرّب كلمات بحث مختلفة</p>
                </div>
              ) : (
                grouped.map((group) => (
                  <div key={group.category}>
                    {/* Category header */}
                    <div className="px-4 py-1.5">
                      <span className="text-[10px] font-medium text-[var(--browser-text-muted)] uppercase tracking-wider">
                        {group.label}
                      </span>
                    </div>

                    {/* Category items */}
                    {group.items.map((item, itemIdx) => {
                      const globalIdx = getGlobalIndex(group.category, itemIdx);
                      const isActive = globalIdx === activeIndex;

                      return (
                        <button
                          key={item.id}
                          data-command-index={globalIdx}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-right transition-all duration-100 cursor-pointer ${
                            isActive
                              ? 'bg-teal-500/20 ring-1 ring-teal-500/30'
                              : 'hover:bg-teal-500/10'
                          }`}
                          onClick={() => item.action()}
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                        >
                          {/* Colored dot icon area */}
                          <span
                            className={`w-[3px] h-[3px] rounded-full flex-shrink-0 ${item.iconColor}`}
                            aria-hidden="true"
                          />

                          {/* Icon */}
                          <span className={`flex-shrink-0 ${isActive ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                            {item.icon}
                          </span>

                          {/* Label and description */}
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm truncate ${isActive ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-secondary)]'}`}>
                              {item.label}
                            </div>
                            <div className="text-[10px] text-[var(--browser-text-muted)] truncate">
                              {item.description}
                            </div>
                          </div>

                          {/* Shortcut */}
                          {item.shortcut && (
                            <kbd className="flex-shrink-0 px-1.5 py-0.5 rounded-md bg-[var(--browser-bg-tertiary)] text-[10px] text-[var(--browser-text-muted)] font-mono ring-1 ring-[var(--browser-border)]">
                              {item.shortcut}
                            </kbd>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--browser-border)] text-[10px] text-[var(--browser-text-muted)]">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 rounded bg-[var(--browser-bg-tertiary)] font-mono ring-1 ring-[var(--browser-border)]">↑↓</kbd>
                  تنقل
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 rounded bg-[var(--browser-bg-tertiary)] font-mono ring-1 ring-[var(--browser-border)]">↵</kbd>
                  تنفيذ
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 rounded bg-[var(--browser-bg-tertiary)] font-mono ring-1 ring-[var(--browser-border)]">esc</kbd>
                  إغلاق
                </span>
              </div>
              <span className="text-[var(--browser-text-muted)]">
                {flatItems.length} أمر
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
