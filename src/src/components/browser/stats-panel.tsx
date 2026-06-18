'use client';

import { useBrowserStore } from '@/lib/browser-store';
import { motion } from 'framer-motion';
import {
  X,
  BarChart3,
  TrendingUp,
  Search,
  Clock,
  Shield,
  Globe,
  Ban,
  Cookie,
  HardDrive,
} from 'lucide-react';
import { useState, useEffect } from 'react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export function StatsPanel() {
  const { browsingStats, privacyStats, closeSidebar, navigateTo, activeTabId } = useBrowserStore();
  const [sessionStart] = useState(Date.now());
  const [sessionPages, setSessionPages] = useState(0);
  const [sessionTime, setSessionTime] = useState(0);

  // Track session time
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionTime(Math.floor((Date.now() - sessionStart) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionStart]);

  // Track pages in this session by watching pagesVisited
  const prevPagesRef = useState(browsingStats.pagesVisited);
  useEffect(() => {
    const diff = browsingStats.pagesVisited - prevPagesRef[0];
    if (diff > 0) {
      setSessionPages((p) => p + diff);
    }
    prevPagesRef[1](browsingStats.pagesVisited);
  }, [browsingStats.pagesVisited]);

  // Format time as "Xh Ym"
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}س ${m}د`;
    return `${m}د`;
  };

  const formatSessionTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const maxDailyPages = Math.max(...browsingStats.dailyActivity.map((d) => d.pages), 1);
  const maxDomainVisits = Math.max(...browsingStats.topDomains.map((d) => d.visits), 1);
  const todayIndex = browsingStats.dailyActivity.length - 1; // الجمعة is last

  // Privacy impact totals
  const totalPrivacyBlocked = browsingStats.trackersBlocked + browsingStats.adsBlocked + browsingStats.cookiesBlocked;
  const privacyItems = [
    { icon: Shield, label: 'المتتبعات المحظورة', count: browsingStats.trackersBlocked, max: totalPrivacyBlocked, color: 'bg-[var(--browser-accent)]', bgClass: 'bg-[var(--browser-accent-dim)]' },
    { icon: Ban, label: 'الإعلانات المحظورة', count: browsingStats.adsBlocked, max: totalPrivacyBlocked, color: 'bg-rose-400', bgClass: 'bg-rose-400/20' },
    { icon: Cookie, label: 'الكوكيز المحظورة', count: browsingStats.cookiesBlocked, max: totalPrivacyBlocked, color: 'bg-amber-400', bgClass: 'bg-amber-400/20' },
  ];

  // Data saved percentage (simulated)
  const dataSavedPercent = 23;

  const handleDomainClick = (domain: string) => {
    if (activeTabId) {
      navigateTo(activeTabId, `https://${domain}`);
      closeSidebar();
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">إحصائيات التصفح</h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {/* Summary Cards - 2x2 Grid */}
        <motion.div
          className="grid grid-cols-2 gap-2.5"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Pages Visited */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-6 h-6 rounded-md bg-emerald-500/15 flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <span className="text-[10px] text-[var(--browser-text-muted)]">الصفحات المزارة</span>
            </div>
            <div className="text-xl font-bold text-emerald-400 tabular-nums">
              {browsingStats.pagesVisited}
            </div>
          </motion.div>

          {/* Searches */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-6 h-6 rounded-md bg-sky-500/15 flex items-center justify-center">
                <Search className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <span className="text-[10px] text-[var(--browser-text-muted)]">عمليات البحث</span>
            </div>
            <div className="text-xl font-bold text-sky-400 tabular-nums">
              {browsingStats.searchesMade}
            </div>
          </motion.div>

          {/* Browsing Time */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-6 h-6 rounded-md bg-violet-500/15 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <span className="text-[10px] text-[var(--browser-text-muted)]">وقت التصفح</span>
            </div>
            <div className="text-xl font-bold text-violet-400">
              {formatTime(browsingStats.timeSpent)}
            </div>
          </motion.div>

          {/* Data Saved */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-6 h-6 rounded-md bg-rose-500/15 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-rose-400" />
              </div>
              <span className="text-[10px] text-[var(--browser-text-muted)]">البيانات المحفوظة</span>
            </div>
            <div className="text-xl font-bold text-rose-400">
              {browsingStats.dataSaved}
            </div>
          </motion.div>
        </motion.div>

        {/* Weekly Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.35 }}
          className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-4 ring-1 ring-[var(--browser-border)]"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">النشاط الأسبوعي</h3>
            <span className="text-[10px] text-[var(--browser-text-muted)]">
              {browsingStats.dailyActivity.reduce((a, b) => a + b.pages, 0)} صفحة
            </span>
          </div>
          <div className="space-y-2">
            {browsingStats.dailyActivity.map((day, index) => {
              const barWidth = (day.pages / maxDailyPages) * 100;
              const isToday = index === todayIndex;
              return (
                <div key={day.day} className="flex items-center gap-2">
                  <span className={`text-[10px] w-14 text-left flex-shrink-0 ${
                    isToday ? 'text-[var(--browser-accent)] font-medium' : 'text-[var(--browser-text-muted)]'
                  }`}>
                    {day.day}
                  </span>
                  <div className="flex-1 h-4 bg-[var(--browser-bg-primary)] rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${isToday ? 'bg-[var(--browser-accent)]' : 'bg-[var(--browser-accent)]/40'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.6, delay: 0.4 + index * 0.06, ease: 'easeOut' }}
                    />
                  </div>
                  <span className={`text-[10px] w-6 text-right tabular-nums flex-shrink-0 ${
                    isToday ? 'text-[var(--browser-accent)] font-medium' : 'text-[var(--browser-text-muted)]'
                  }`}>
                    {day.pages}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Top Domains */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.35 }}
          className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-4 ring-1 ring-[var(--browser-border)]"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">المواقع الأكثر زيارة</h3>
            <Globe className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
          </div>
          <div className="space-y-2.5">
            {browsingStats.topDomains.map((domain, index) => {
              const barWidth = (domain.visits / maxDomainVisits) * 100;
              const domainColors = [
                'text-emerald-400',
                'text-sky-400',
                'text-rose-400',
                'text-violet-400',
                'text-amber-400',
              ];
              const domainBgColors = [
                'bg-emerald-400',
                'bg-sky-400',
                'bg-rose-400',
                'bg-violet-400',
                'bg-amber-400',
              ];
              const domainBgDimColors = [
                'bg-emerald-400/15',
                'bg-sky-400/15',
                'bg-rose-400/15',
                'bg-violet-400/15',
                'bg-amber-400/15',
              ];
              return (
                <button
                  key={domain.domain}
                  className="w-full text-right group"
                  onClick={() => handleDomainClick(domain.domain)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-5 h-5 rounded-md ${domainBgDimColors[index]} flex items-center justify-center`}>
                        <Globe className={`w-3 h-3 ${domainColors[index]}`} />
                      </div>
                      <span className="text-[11px] text-[var(--browser-text-primary)] group-hover:text-[var(--browser-accent)] transition-colors">
                        {domain.domain}
                      </span>
                    </div>
                    <span className="text-[10px] text-[var(--browser-text-muted)] tabular-nums">
                      {domain.visits} زيارة
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[var(--browser-bg-primary)] rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${domainBgColors[index]}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.5, delay: 0.55 + index * 0.06, ease: 'easeOut' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Privacy Impact */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.35 }}
          className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-4 ring-1 ring-[var(--browser-border)]"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">تأثير الخصوصية</h3>
            <Shield className="w-3.5 h-3.5 text-[var(--browser-accent)]" />
          </div>
          <div className="space-y-3">
            {privacyItems.map((item) => {
              const barWidth = totalPrivacyBlocked > 0 ? (item.count / totalPrivacyBlocked) * 100 : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <item.icon className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
                      <span className="text-[10px] text-[var(--browser-text-secondary)]">{item.label}</span>
                    </div>
                    <span className="text-[10px] font-medium text-[var(--browser-text-primary)] tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className={`w-full h-1.5 rounded-full ${item.bgClass} overflow-hidden`}>
                    <motion.div
                      className={`h-full rounded-full ${item.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              );
            })}
            {/* Data saved percentage */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
                  <span className="text-[10px] text-[var(--browser-text-secondary)]">نسبة البيانات المحفوظة</span>
                </div>
                <span className="text-[10px] font-medium text-[var(--browser-accent)] tabular-nums">
                  {dataSavedPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--browser-accent-dim)] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[var(--browser-accent)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${dataSavedPercent}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Session Info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.35 }}
          className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
        >
          <div className="flex items-center gap-1.5 mb-2.5">
            <Clock className="w-3.5 h-3.5 text-[var(--browser-accent)]" />
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">الجلسة الحالية</h3>
            <span className="relative flex h-1.5 w-1.5 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-[var(--browser-accent)]" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--browser-accent)]" />
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[var(--browser-text-muted)]">بداية الجلسة</span>
              <span className="text-[10px] text-[var(--browser-text-primary)] tabular-nums">
                {new Date(sessionStart).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[var(--browser-text-muted)]">صفحات هذه الجلسة</span>
              <span className="text-[10px] text-[var(--browser-text-primary)] tabular-nums">
                {sessionPages}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[var(--browser-text-muted)]">وقت هذه الجلسة</span>
              <span className="text-[10px] text-[var(--browser-text-primary)] tabular-nums">
                {formatSessionTime(sessionTime)}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
