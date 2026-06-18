'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import type { TabGroup } from '@/lib/browser-store';
import { X, Plus, Globe, EyeOff, Loader2, Pin, PinOff, ChevronDown, ChevronLeft, Lock, Shield, ExternalLink, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateThumbnailFromUrl } from '@/lib/thumbnail-utils';

// ── Group color palette ──────────────────────────────────────────────
const GROUP_COLORS = ['teal', 'rose', 'amber', 'violet', 'sky', 'emerald', 'orange', 'pink'] as const;
type GroupColor = (typeof GROUP_COLORS)[number];

const colorClasses: Record<GroupColor, { dot: string; light: string; text: string; ring: string }> = {
  teal:    { dot: 'bg-teal-500',    light: 'bg-teal-500/15',    text: 'text-teal-400',    ring: 'ring-teal-500/30' },
  rose:    { dot: 'bg-rose-500',    light: 'bg-rose-500/15',    text: 'text-rose-400',    ring: 'ring-rose-500/30' },
  amber:   { dot: 'bg-amber-500',   light: 'bg-amber-500/15',   text: 'text-amber-400',   ring: 'ring-amber-500/30' },
  violet:  { dot: 'bg-violet-500',  light: 'bg-violet-500/15',  text: 'text-violet-400',  ring: 'ring-violet-500/30' },
  sky:     { dot: 'bg-sky-500',     light: 'bg-sky-500/15',     text: 'text-sky-400',     ring: 'ring-sky-500/30' },
  emerald: { dot: 'bg-emerald-500', light: 'bg-emerald-500/15', text: 'text-emerald-400', ring: 'ring-emerald-500/30' },
  orange:  { dot: 'bg-orange-500',  light: 'bg-orange-500/15',  text: 'text-orange-400',  ring: 'ring-orange-500/30' },
  pink:    { dot: 'bg-pink-500',    light: 'bg-pink-500/15',    text: 'text-pink-400',    ring: 'ring-pink-500/30' },
};

const getColors = (color: string) => colorClasses[color as GroupColor] ?? colorClasses.teal;

// ── Local UI state types ─────────────────────────────────────────────
interface CtxMenuState {
  open: boolean;
  x: number;
  y: number;
  tabId: string;
}

interface GroupFormState {
  open: boolean;
  tabId: string;
  name: string;
  color: GroupColor;
  x: number;
  y: number;
}

interface HoverTooltip {
  open: boolean;
  tabId: string;
  x: number;
  y: number;
}

const INIT_CTX: CtxMenuState = { open: false, x: 0, y: 0, tabId: '' };
const INIT_FORM: GroupFormState = { open: false, tabId: '', name: '', color: 'teal', x: 0, y: 0 };
const INIT_HOVER: HoverTooltip = { open: false, tabId: '', x: 0, y: 0 };

// ── Tab Thumbnail Preview Component ────────────────────────────────────
function TabThumbnailPreview({
  colors,
  pattern,
  label,
  isLoading,
  hasError,
  isIncognito,
}: {
  colors: [string, string];
  pattern: 'gradient' | 'grid' | 'dots' | 'lines';
  label: string;
  isLoading: boolean;
  hasError: boolean;
  isIncognito: boolean;
}) {
  const gradientStyle = {
    background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
  };

  // ── SVG Pattern definitions ──────────────────────────────────────
  const patternId = `thumb-pat-${label.replace(/[^a-zA-Z0-9]/g, '')}`;

  const renderPatternOverlay = () => {
    if (pattern === 'gradient') return null;

    return (
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {pattern === 'grid' && (
            <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          )}
          {pattern === 'dots' && (
            <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="1.5" fill="white" />
            </pattern>
          )}
          {pattern === 'lines' && (
            <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="10" stroke="white" strokeWidth="1" />
            </pattern>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    );
  };

  // ── Loading shimmer ──────────────────────────────────────────────
  if (isLoading) {
    return (
      <div
        className="relative w-[200px] h-[120px] overflow-hidden"
        style={gradientStyle}
      >
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            <span className="text-[11px] text-white/80 font-medium">جارٍ التحميل...</span>
          </div>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────
  if (hasError) {
    return (
      <div
        className="relative w-[200px] h-[120px] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${colors[0]}44, #ef444466)`,
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-1.5">
            <AlertTriangle className="w-6 h-6 text-red-400/80" />
            <span className="text-[11px] text-white/70 font-medium">خطأ في التحميل</span>
          </div>
        </div>
        {/* Diagonal red stripes */}
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={`${patternId}-err`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="14" stroke="#ef4444" strokeWidth="3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId}-err)`} />
        </svg>
      </div>
    );
  }

  // ── Normal thumbnail ─────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="relative w-[200px] h-[120px] overflow-hidden"
      style={gradientStyle}
    >
      {/* Pattern overlay */}
      {renderPatternOverlay()}

      {/* Subtle inner border */}
      <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />

      {/* Domain label centered */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-1.5">
          {isIncognito && (
            <EyeOff className="w-4 h-4 text-white/60" />
          )}
          <span
            className="text-white/90 font-semibold text-sm px-2 py-0.5 rounded-md bg-black/20 backdrop-blur-sm truncate max-w-[170px] text-center"
            dir="ltr"
          >
            {label}
          </span>
        </div>
      </div>

      {/* Subtle top-left corner highlight */}
      <div
        className="absolute top-0 left-0 w-16 h-16 opacity-20"
        style={{
          background: 'radial-gradient(circle at top left, white, transparent 70%)',
        }}
      />
    </motion.div>
  );
}

// ── Component ────────────────────────────────────────────────────────
export function TabBar() {
  const tabs = useBrowserStore((s) => s.tabs);
  const activeTabId = useBrowserStore((s) => s.activeTabId);
  const setActiveTab = useBrowserStore((s) => s.setActiveTab);
  const removeTab = useBrowserStore((s) => s.removeTab);
  const addTab = useBrowserStore((s) => s.addTab);
  const reorderTabs = useBrowserStore((s) => s.reorderTabs);
  const settings = useBrowserStore((s) => s.settings);
  const tabGroups = useBrowserStore((s) => s.tabGroups);
  const pinTab = useBrowserStore((s) => s.pinTab);
  const unpinTab = useBrowserStore((s) => s.unpinTab);
  const addTabGroup = useBrowserStore((s) => s.addTabGroup);
  const toggleTabGroupCollapsed = useBrowserStore((s) => s.toggleTabGroupCollapsed);
  const addTabToGroup = useBrowserStore((s) => s.addTabToGroup);
  const removeTabFromGroup = useBrowserStore((s) => s.removeTabFromGroup);

  const activeTab = tabs.find(t => t.id === activeTabId);
  const isIncognito = activeTab?.isIncognito;

  // ── Local state ──────────────────────────────────────────────────
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [ctx, setCtx] = useState<CtxMenuState>(INIT_CTX);
  const [grpForm, setGrpForm] = useState<GroupFormState>(INIT_FORM);
  const [hover, setHover] = useState<HoverTooltip>(INIT_HOVER);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ctxRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (e.button === 2) {
        // Right-click: close current menus; new context menu will open via onContextMenu
        setCtx(c => ({ ...c, open: false }));
        setGrpForm(f => ({ ...f, open: false }));
        return;
      }
      if (ctxRef.current && !ctxRef.current.contains(e.target as Node)) {
        setCtx(c => ({ ...c, open: false }));
      }
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setGrpForm(f => ({ ...f, open: false }));
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // ── Categorise tabs ──────────────────────────────────────────────
  const validGroupIds = new Set(tabGroups.map(g => g.id));

  const pinnedTabs = tabs.filter(t => t.pinned);
  const ungroupedTabs = tabs.filter(t => !t.pinned && (!t.groupId || !validGroupIds.has(t.groupId)));

  const groupedTabsMap = new Map<string, typeof tabs>();
  tabs.forEach(t => {
    if (t.groupId && !t.pinned && validGroupIds.has(t.groupId)) {
      const arr = groupedTabsMap.get(t.groupId) ?? [];
      arr.push(t);
      groupedTabsMap.set(t.groupId, arr);
    }
  });

  const hasNonPinned = tabs.some(t => !t.pinned);
  const idxOf = useCallback((id: string) => tabs.findIndex(t => t.id === id), [tabs]);

  // ── Drag handlers ────────────────────────────────────────────────
  const onDragStart = useCallback((e: React.DragEvent<HTMLDivElement>, i: number) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(i));
    setDraggedIndex(i);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>, i: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIndex !== null && draggedIndex !== i) setDropTargetIndex(i);
  }, [draggedIndex]);

  const onDragLeave = useCallback(() => setDropTargetIndex(null), []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>, to: number) => {
    e.preventDefault();
    const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!isNaN(from) && from !== to) reorderTabs(from, to);
    setDraggedIndex(null);
    setDropTargetIndex(null);
  }, [reorderTabs]);

  const onDragEnd = useCallback(() => { setDraggedIndex(null); setDropTargetIndex(null); }, []);

  // ── Context menu ─────────────────────────────────────────────────
  const openCtx = useCallback((e: React.MouseEvent, tabId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const x = Math.min(e.clientX, window.innerWidth - 220);
    const y = Math.min(e.clientY, window.innerHeight - 260);
    setCtx({ open: true, x, y, tabId });
    setGrpForm(f => ({ ...f, open: false }));
    setHover(INIT_HOVER);
  }, []);

  // ── Hover tooltip ────────────────────────────────────────────────
  const showHover = useCallback((e: React.MouseEvent, tabId: string) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    hoverTimerRef.current = setTimeout(() => {
      setHover({ open: true, tabId, x: rect.left, y: rect.bottom + 4 });
    }, 400);
  }, []);

  const hideHover = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setHover(INIT_HOVER);
  }, []);

  // Cleanup hover timer on unmount
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  // ── Group creation ───────────────────────────────────────────────
  const createGroup = useCallback(() => {
    const gid = addTabGroup(grpForm.name || 'مجموعة جديدة', grpForm.color);
    addTabToGroup(grpForm.tabId, gid);
    setGrpForm(INIT_FORM);
  }, [addTabGroup, addTabToGroup, grpForm]);

  // ── Tab icon renderer ────────────────────────────────────────────
  const icon = (tab: typeof tabs[0], sz = 'w-3.5 h-3.5') => {
    if (tab.loading) return <Loader2 className={`${sz} animate-spin ${tab.isIncognito ? 'text-purple-400' : 'text-teal-400'}`} />;
    if (tab.isIncognito) return <EyeOff className={`${sz} text-purple-400`} />;
    return <Globe className={`${sz} text-[var(--browser-text-muted)]`} />;
  };

  // ── Helpers for tab element classes ──────────────────────────────
  const dragCls = (tabIdx: number) =>
    `${draggedIndex === tabIdx ? 'opacity-70 shadow-lg shadow-black/20' : ''} ${
      dropTargetIndex === tabIdx && draggedIndex !== tabIdx
        ? 'border-l-2 border-teal-400'
        : 'border-l-2 border-l-transparent'
    }`;

  const activeCls = (tab: typeof tabs[0], isActive: boolean) =>
    isActive
      ? tab.isIncognito
        ? 'bg-[var(--browser-bg-incognito-active)] text-white ring-1 ring-purple-500/20'
        : 'bg-[var(--browser-bg-tab-active)] text-[var(--browser-text-primary)]'
      : 'bg-transparent text-[var(--browser-text-muted)] hover:bg-[var(--browser-bg-tertiary)]/40 hover:text-[var(--browser-text-secondary)]';

  const dragProps = (tabIdx: number) => ({
    draggable: true as const,
    onDragStart: (e: React.DragEvent<HTMLDivElement>) => onDragStart(e, tabIdx),
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => onDragOver(e, tabIdx),
    onDragLeave: onDragLeave,
    onDrop: (e: React.DragEvent<HTMLDivElement>) => onDrop(e, tabIdx),
    onDragEnd: onDragEnd,
  });

  // ── Context menu tab reference ───────────────────────────────────
  const ctxTab = tabs.find(t => t.id === ctx.tabId);

  // ── Build ordered render list ────────────────────────────────────
  type RenderItem =
    | { kind: 'pinned'; tab: typeof tabs[0]; idx: number }
    | { kind: 'separator'; key: string }
    | { kind: 'group-chip'; group: TabGroup }
    | { kind: 'group-tab'; tab: typeof tabs[0]; idx: number; group: TabGroup }
    | { kind: 'group-add'; group: TabGroup }
    | { kind: 'ungrouped'; tab: typeof tabs[0]; idx: number };

  const items: RenderItem[] = [];

  pinnedTabs.forEach(tab => items.push({ kind: 'pinned', tab, idx: idxOf(tab.id) }));

  if (pinnedTabs.length > 0 && hasNonPinned) items.push({ kind: 'separator', key: 'sep-pinned' });

  tabGroups.forEach(group => {
    const gTabs = groupedTabsMap.get(group.id);
    if (!gTabs || gTabs.length === 0) return;
    items.push({ kind: 'group-chip', group });
    if (!group.collapsed) {
      gTabs.forEach(tab => items.push({ kind: 'group-tab', tab, idx: idxOf(tab.id), group }));
    }
    items.push({ kind: 'group-add', group });
  });

  ungroupedTabs.forEach(tab => items.push({ kind: 'ungrouped', tab, idx: idxOf(tab.id) }));

  // ── Render ───────────────────────────────────────────────────────
  return (
    <div className="relative">
      {/* Scrollable tab strip */}
      <div
        className={`flex items-center gap-0.5 px-2 pt-1.5 overflow-x-auto scrollbar-none ${
          isIncognito ? 'bg-[var(--browser-bg-incognito)]' : 'bg-[var(--browser-bg-tab)]'
        }`}
      >
        <AnimatePresence initial={false}>
          {items.map(item => {
            // ── Pinned tab ─────────────────────────────────────────
            if (item.kind === 'pinned') {
              const { tab, idx } = item;
              const isActive = tab.id === activeTabId;
              return (
                <motion.div
                  key={tab.id}
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 36, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  {...dragProps(idx)}
                  className={`
                    flex items-center justify-center w-9 h-8 rounded-t-lg cursor-pointer
                    transition-shadow duration-200 select-none relative flex-shrink-0
                    ${dragCls(idx)} ${activeCls(tab, isActive)}
                  `}
                  onClick={() => setActiveTab(tab.id)}
                  onContextMenu={e => openCtx(e, tab.id)}
                  onMouseEnter={e => showHover(e, tab.id)}
                  onMouseLeave={hideHover}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className={`absolute top-0 left-1 right-1 h-0.5 rounded-b ${
                        tab.isIncognito ? 'bg-purple-400' : 'bg-teal-400'
                      }`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      style={{ originX: 0 }}
                    />
                  )}
                  <Pin className="absolute -top-0.5 -right-0.5 w-2 h-2 text-teal-400 rotate-45" />
                  {icon(tab, 'w-4 h-4')}
                </motion.div>
              );
            }

            // ── Separator ──────────────────────────────────────────
            if (item.kind === 'separator') {
              return (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  exit={{ opacity: 0, scaleX: 0 }}
                  className="w-px h-5 bg-[var(--browser-border)] mx-1 flex-shrink-0"
                />
              );
            }

            // ── Group chip ─────────────────────────────────────────
            if (item.kind === 'group-chip') {
              const { group } = item;
              const c = getColors(group.color);
              return (
                <motion.div
                  key={`chip-${group.id}`}
                  layout
                  className={`
                    hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full cursor-pointer
                    select-none text-[11px] font-medium flex-shrink-0
                    ${c.light} ${c.text} hover:brightness-110 transition-all
                  `}
                  onClick={() => toggleTabGroupCollapsed(group.id)}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${c.dot} flex-shrink-0`} />
                  <span className="max-w-[80px] truncate">{group.name}</span>
                  {group.collapsed
                    ? <ChevronLeft className="w-3 h-3 flex-shrink-0" />
                    : <ChevronDown className="w-3 h-3 flex-shrink-0" />}
                </motion.div>
              );
            }

            // ── Grouped tab ────────────────────────────────────────
            if (item.kind === 'group-tab') {
              const { tab, idx, group } = item;
              const isActive = tab.id === activeTabId;
              const c = getColors(group.color);
              return (
                <motion.div
                  key={tab.id}
                  initial={{ width: 0, opacity: 0, scaleX: 0 }}
                  animate={{ width: 'auto', opacity: 1, scaleX: 1 }}
                  exit={{ width: 0, opacity: 0, scaleX: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  {...dragProps(idx)}
                  className={`
                    group flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-t-lg cursor-pointer
                    min-w-0 max-w-[200px] transition-shadow duration-200 select-none relative
                    ${dragCls(idx)} ${activeCls(tab, isActive)}
                  `}
                  onClick={() => setActiveTab(tab.id)}
                  onContextMenu={e => openCtx(e, tab.id)}
                  onMouseEnter={e => showHover(e, tab.id)}
                  onMouseLeave={hideHover}
                >
                  {/* Group color bar or active indicator on top */}
                  {isActive ? (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className={`absolute top-0 left-2 right-2 h-0.5 rounded-b ${
                        tab.isIncognito ? 'bg-purple-400' : 'bg-teal-400'
                      }`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      style={{ originX: 0 }}
                    />
                  ) : (
                    <div className="hidden sm:block absolute top-0 left-2 right-2 h-0.5 rounded-b bg-teal-500/40" />
                  )}
                  <div className="flex-shrink-0">{icon(tab, 'w-3.5 h-3.5 sm:w-3.5 sm:h-3.5')}</div>
                  {/* Title - hidden on mobile */}
                  <span className="hidden sm:block text-xs truncate flex-1">{tab.title}</span>
                  <button
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 hover:bg-white/10 rounded p-0.5 transition-all"
                    onClick={e => { e.stopPropagation(); removeTab(tab.id); }}
                  >
                    <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.15 }}>
                      <X className="w-3 h-3" />
                    </motion.div>
                  </button>
                </motion.div>
              );
            }

            // ── Add tab to group button ─────────────────────────────
            if (item.kind === 'group-add') {
              const { group } = item;
              const c = getColors(group.color);
              return (
                <motion.button
                  key={`add-${group.id}`}
                  layout
                  className={`hidden sm:flex-shrink-0 sm:flex p-0.5 rounded-md ${c.text} ${c.light} hover:brightness-125 transition-all`}
                  onClick={() => addTab('', false, group.id)}
                  title={`إضافة تبويب إلى ${group.name}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </motion.button>
              );
            }

            // ── Ungrouped tab ──────────────────────────────────────
            if (item.kind === 'ungrouped') {
              const { tab, idx } = item;
              const isActive = tab.id === activeTabId;
              return (
                <motion.div
                  key={tab.id}
                  initial={{ width: 0, opacity: 0, scaleX: 0 }}
                  animate={{ width: 'auto', opacity: 1, scaleX: 1 }}
                  exit={{ width: 0, opacity: 0, scaleX: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  {...dragProps(idx)}
                  className={`
                    group flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-t-lg cursor-pointer
                    min-w-0 max-w-[200px] transition-shadow duration-200 select-none relative
                    ${dragCls(idx)} ${activeCls(tab, isActive)}
                  `}
                  onClick={() => setActiveTab(tab.id)}
                  onContextMenu={e => openCtx(e, tab.id)}
                  onMouseEnter={e => showHover(e, tab.id)}
                  onMouseLeave={hideHover}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className={`absolute top-0 left-1 sm:left-2 right-1 sm:right-2 h-0.5 rounded-b ${
                        tab.isIncognito ? 'bg-purple-400' : 'bg-teal-400'
                      }`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      style={{ originX: 0 }}
                    />
                  )}
                  <div className="flex-shrink-0">{icon(tab, 'w-3.5 h-3.5 sm:w-3.5 sm:h-3.5')}</div>
                  {/* Title - hidden on mobile */}
                  <span className="hidden sm:block text-xs truncate flex-1">{tab.title}</span>
                  <button
                    className="flex-shrink-0 sm:opacity-0 sm:group-hover:opacity-100 opacity-70 hover:bg-white/10 rounded p-0.5 transition-all"
                    onClick={e => { e.stopPropagation(); removeTab(tab.id); }}
                  >
                    <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.15 }}>
                      <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    </motion.div>
                  </button>
                </motion.div>
              );
            }

            return null;
          })}
        </AnimatePresence>

        {/* New tab button - smaller on mobile */}
        <motion.button
          whileHover={{ scale: 1.1, y: -1 }}
          whileTap={{ scale: 0.9 }}
          className="flex-shrink-0 p-1 sm:p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-white/10 transition-colors"
          onClick={() => addTab()}
          title="تبويب جديد (Ctrl+T)"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </motion.button>

        {/* Incognito tab button - smaller on mobile */}
        <motion.button
          whileHover={{ scale: 1.1, y: -1 }}
          whileTap={{ scale: 0.9 }}
          className="flex-shrink-0 p-1 sm:p-1.5 rounded-md text-purple-400 hover:text-purple-300 hover:bg-purple-400/10 transition-colors ml-0.5 sm:ml-1"
          onClick={() => addTab('', true)}
          title="تبويب سري (Ctrl+Shift+N)"
        >
          <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </motion.button>
      </div>

      {/* ── Right-click context menu ──────────────────────────────── */}
      <AnimatePresence>
        {ctx.open && ctxTab && (
          <motion.div
            ref={ctxRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="fixed z-50 min-w-[200px] rounded-lg border border-[var(--browser-border)] bg-[var(--browser-bg-primary)] shadow-xl py-1 text-xs"
            style={{ left: ctx.x, top: ctx.y }}
          >
            {/* Pin / Unpin */}
            {ctxTab.pinned ? (
              <button
                className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] transition-colors"
                onClick={() => { unpinTab(ctxTab.id); setCtx(c => ({ ...c, open: false })); }}
              >
                <PinOff className="w-3.5 h-3.5" />
                <span>إلغاء تثبيت التبويب</span>
              </button>
            ) : (
              <button
                className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] transition-colors"
                onClick={() => {
                  pinTab(ctxTab.id);
                  if (ctxTab.groupId) removeTabFromGroup(ctxTab.id);
                  setCtx(c => ({ ...c, open: false }));
                }}
              >
                <Pin className="w-3.5 h-3.5" />
                <span>تثبيت التبويب</span>
              </button>
            )}

            {/* Group actions (only for non-pinned tabs) */}
            {!ctxTab.pinned && (
              <>
                <div className="my-1 h-px bg-[var(--browser-border)]" />

                {ctxTab.groupId ? (
                  /* Remove from group */
                  <button
                    className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] transition-colors"
                    onClick={() => { removeTabFromGroup(ctxTab.id); setCtx(c => ({ ...c, open: false })); }}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>إزالة من المجموعة</span>
                  </button>
                ) : (
                  <>
                    {/* Add to existing group */}
                    {tabGroups.length > 0 && (
                      <>
                        {tabGroups.map(group => {
                          const c = getColors(group.color);
                          return (
                            <button
                              key={group.id}
                              className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] transition-colors"
                              onClick={() => { addTabToGroup(ctxTab.id, group.id); setCtx(c2 => ({ ...c2, open: false })); }}
                            >
                              <span className={`w-2.5 h-2.5 rounded-full ${c.dot} flex-shrink-0`} />
                              <span>{group.name}</span>
                            </button>
                          );
                        })}
                        <div className="my-1 h-px bg-[var(--browser-border)]" />
                      </>
                    )}
                    {/* Add to new group */}
                    <button
                      className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-primary)] transition-colors"
                      onClick={() => {
                        const fx = Math.min(ctx.x, window.innerWidth - 270);
                        const fy = Math.min(ctx.y, window.innerHeight - 220);
                        setGrpForm({ open: true, tabId: ctxTab.id, name: '', color: 'teal', x: fx, y: fy });
                        setCtx(c => ({ ...c, open: false }));
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة إلى مجموعة جديدة</span>
                    </button>
                  </>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Group creation form ────────────────────────────────────── */}
      <AnimatePresence>
        {grpForm.open && (
          <motion.div
            ref={formRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="fixed z-50 w-64 rounded-lg border border-[var(--browser-border)] bg-[var(--browser-bg-primary)] shadow-xl p-3"
            style={{ left: grpForm.x, top: grpForm.y }}
          >
            <div className="text-xs font-medium text-[var(--browser-text-primary)] mb-2">مجموعة جديدة</div>

            {/* Name input */}
            <input
              type="text"
              value={grpForm.name}
              onChange={e => setGrpForm(f => ({ ...f, name: e.target.value }))}
              placeholder="اسم المجموعة"
              className="w-full px-2 py-1.5 text-xs rounded-md border border-[var(--browser-border)] bg-[var(--browser-bg-secondary)] text-[var(--browser-text-primary)] placeholder:text-[var(--browser-text-muted)] focus:outline-none focus:ring-1 focus:ring-teal-400 mb-2"
              autoFocus
              onKeyDown={e => {
                if (e.key === 'Enter') createGroup();
                if (e.key === 'Escape') setGrpForm(INIT_FORM);
              }}
            />

            {/* Color picker */}
            <div className="flex items-center gap-1.5 mb-3">
              {GROUP_COLORS.map(color => (
                <button
                  key={color}
                  className={`w-5 h-5 rounded-full ${colorClasses[color].dot} transition-all ${
                    grpForm.color === color
                      ? 'ring-2 ring-white ring-offset-1 ring-offset-[var(--browser-bg-primary)] scale-110'
                      : 'hover:scale-110'
                  }`}
                  onClick={() => setGrpForm(f => ({ ...f, color }))}
                />
              ))}
            </div>

            {/* Create button */}
            <button
              className="w-full px-3 py-1.5 text-xs font-medium rounded-md bg-teal-500 text-white hover:bg-teal-600 transition-colors"
              onClick={createGroup}
            >
              إنشاء المجموعة
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Hover tooltip with thumbnail ─────────────────────────────── */}
      <AnimatePresence>
        {hover.open && (() => {
          const hoverTab = tabs.find(t => t.id === hover.tabId);
          if (!hoverTab) return null;
          const thumbnail = generateThumbnailFromUrl(hoverTab.url);
          const isSecure = hoverTab.url ? hoverTab.url.startsWith('https://') : false;
          let hostname = '';
          try { hostname = hoverTab.url ? new URL(hoverTab.url).hostname : ''; } catch { hostname = hoverTab.url || ''; }

          return (
            <motion.div
              ref={tooltipRef}
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.15, type: 'spring', stiffness: 400, damping: 25 }}
              className="fixed z-40 rounded-xl border border-[var(--browser-border)] bg-[var(--browser-bg-primary)] shadow-2xl overflow-hidden pointer-events-none"
              style={{ left: Math.min(hover.x, window.innerWidth - 240), top: hover.y }}
            >
              {/* ── Thumbnail Preview ──────────────────────────────────── */}
              <TabThumbnailPreview
                colors={thumbnail.colors}
                pattern={thumbnail.pattern}
                label={thumbnail.label}
                isLoading={hoverTab.loading}
                hasError={!!hoverTab.error}
                isIncognito={hoverTab.isIncognito}
              />

              {/* ── Tooltip Info ──────────────────────────────────────── */}
              <div className="px-3 py-2 text-xs">
                <div className="font-medium text-[var(--browser-text-primary)] truncate mb-0.5 max-w-[200px]">{hoverTab.title || 'تبويب جديد'}</div>
                {hostname && (
                  <div className="flex items-center gap-1.5 text-[var(--browser-text-muted)]" dir="ltr">
                    {isSecure ? (
                      <Lock className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <Shield className="w-3 h-3 text-amber-400 flex-shrink-0" />
                    )}
                    <span className="truncate">{hostname}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 mt-0.5">
                  {hoverTab.isIncognito && (
                    <div className="flex items-center gap-0.5 text-purple-400">
                      <EyeOff className="w-2.5 h-2.5" />
                      <span className="text-[10px]">سري</span>
                    </div>
                  )}
                  {hoverTab.loadTime !== undefined && (
                    <div className="text-[10px] text-[var(--browser-text-muted)]">
                      {hoverTab.loadTime < 1000 ? `${hoverTab.loadTime}ms` : `${(hoverTab.loadTime / 1000).toFixed(1)}s`}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
