'use client';

import { useBrowserStore } from '@/lib/browser-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Shield,
  Eye,
  Cookie,
  Fingerprint,
  Lock,
  EyeOff,
  Zap,
  RotateCw,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  ShieldOff,
  Radio,
} from 'lucide-react';
import { useEffect, useRef, useState, useCallback } from 'react';

interface FloatingPlusOne {
  id: string;
  key: string;
  x: number;
}

export function PrivacyPanel() {
  const { privacyStats, settings, updateSettings, resetPrivacyStats, closeSidebar } = useBrowserStore();

  const totalBlocked = Object.values(privacyStats).reduce((a, b) => a + b, 0);

  // Track previous stats for change detection
  const prevStatsRef = useRef(privacyStats);
  const [floatingPlusOnes, setFloatingPlusOnes] = useState<FloatingPlusOne[]>([]);
  const [totalPulse, setTotalPulse] = useState(false);

  // Detect stats changes and trigger animations
  useEffect(() => {
    const prev = prevStatsRef.current;
    const keys: (keyof typeof privacyStats)[] = [
      'trackersBlocked',
      'cookiesBlocked',
      'fingerprintsBlocked',
      'httpsUpgrades',
      'adsBlocked',
    ];

    const newFloats: FloatingPlusOne[] = [];
    let changed = false;
    for (const key of keys) {
      if (privacyStats[key] > prev[key]) {
        changed = true;
        const id = `float-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        newFloats.push({ id, key, x: Math.random() * 30 + 10 });
      }
    }

    if (changed) {
      // Schedule state updates outside the synchronous effect body
      const timers: ReturnType<typeof setTimeout>[] = [];
      timers.push(setTimeout(() => {
        setFloatingPlusOnes((prev) => [...prev, ...newFloats]);
        for (const f of newFloats) {
          timers.push(setTimeout(() => {
            setFloatingPlusOnes((prev) => prev.filter((item) => item.id !== f.id));
          }, 1200));
        }
        setTotalPulse(true);
        timers.push(setTimeout(() => setTotalPulse(false), 600));
      }, 0));
      prevStatsRef.current = privacyStats;
      return () => {
        timers.forEach(clearTimeout);
      };
    }

    prevStatsRef.current = privacyStats;
  }, [privacyStats]);

  const getPrivacyScore = () => {
    let score = 0;
    if (settings.trackerBlocking) score += 20;
    if (settings.cookieBlocking) score += 20;
    if (settings.fingerprintProtection) score += 20;
    if (settings.httpsOnly) score += 20;
    if (settings.adBlocker) score += 20;
    return score;
  };

  // Protection score based on actual blocking activity
  const getProtectionScore = useCallback(() => {
    if (totalBlocked === 0) return 0;
    return Math.min(100, Math.round((totalBlocked / Math.max(totalBlocked, 100)) * 100));
  }, [totalBlocked]);

  const score = getPrivacyScore();
  const protectionScore = getProtectionScore();
  const scoreColor = score >= 80 ? 'text-[var(--browser-accent)]' : score >= 50 ? 'text-amber-400' : 'text-red-400';
  const ScoreIcon = score >= 80 ? ShieldCheck : score >= 50 ? ShieldAlert : ShieldX;
  const scoreLabel = score >= 80 ? 'ممتاز' : score >= 50 ? 'جيد' : 'يحتاج تحسين';

  // Protection score color
  const protectionColor =
    protectionScore > 80 ? 'var(--browser-accent)' : protectionScore >= 50 ? '#fbbf24' : '#ef4444';

  const protections = [
    {
      key: 'trackerBlocking' as const,
      statsKey: 'trackersBlocked' as const,
      icon: Eye,
      label: 'المتتبعات',
      fullLabel: 'حظر المتتبعات',
      description: 'منع المتتبعات من مراقبة نشاطك',
      color: 'var(--browser-accent)',
      colorClass: 'text-[var(--browser-accent)]',
      barColor: 'bg-[var(--browser-accent)]',
      barBg: 'bg-[var(--browser-accent-dim)]',
      enabled: settings.trackerBlocking,
      blocked: privacyStats.trackersBlocked,
    },
    {
      key: 'cookieBlocking' as const,
      statsKey: 'cookiesBlocked' as const,
      icon: Cookie,
      label: 'الكوكيز',
      fullLabel: 'حظر الكوكيز',
      description: 'منع الكوكيز من الطرف الثالث',
      color: '#fbbf24',
      colorClass: 'text-amber-400',
      barColor: 'bg-amber-400',
      barBg: 'bg-amber-400/20',
      enabled: settings.cookieBlocking,
      blocked: privacyStats.cookiesBlocked,
    },
    {
      key: 'adBlocker' as const,
      statsKey: 'adsBlocked' as const,
      icon: ShieldOff,
      label: 'الإعلانات',
      fullLabel: 'حظر الإعلانات',
      description: 'إزالة الإعلانات والنوافذ المنبثقة',
      color: '#f43f5e',
      colorClass: 'text-rose-400',
      barColor: 'bg-rose-400',
      barBg: 'bg-rose-400/20',
      enabled: settings.adBlocker,
      blocked: privacyStats.adsBlocked,
    },
    {
      key: 'fingerprintProtection' as const,
      statsKey: 'fingerprintsBlocked' as const,
      icon: Fingerprint,
      label: 'البصمة الرقمية',
      fullLabel: 'حماية البصمة الرقمية',
      description: 'منع تعقبك عبر بصمة المتصفح',
      color: '#a78bfa',
      colorClass: 'text-purple-400',
      barColor: 'bg-purple-400',
      barBg: 'bg-purple-400/20',
      enabled: settings.fingerprintProtection,
      blocked: privacyStats.fingerprintsBlocked,
    },
    {
      key: 'httpsOnly' as const,
      statsKey: 'httpsUpgrades' as const,
      icon: Lock,
      label: 'HTTPS',
      fullLabel: 'HTTPS فقط',
      description: 'ترقية الاتصالات إلى HTTPS مشفر',
      color: '#34d399',
      colorClass: 'text-emerald-400',
      barColor: 'bg-emerald-400',
      barBg: 'bg-emerald-400/20',
      enabled: settings.httpsOnly,
      blocked: privacyStats.httpsUpgrades,
    },
  ];

  const maxBlocked = Math.max(...protections.map((p) => p.blocked), 1);

  // Circular progress SVG
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (protectionScore / 100) * circumference;

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">الخصوصية والحماية</h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {/* Protection Score + Total Count */}
        <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-4 ring-1 ring-[var(--browser-border)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[var(--browser-text-secondary)]">مستوى الحماية</span>
            <div className="flex items-center gap-1">
              <Zap className={`w-3.5 h-3.5 ${scoreColor}`} />
              <span className={`text-xs font-medium ${scoreColor}`}>{scoreLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Circular Progress Indicator */}
            <div className="relative flex-shrink-0">
              <svg width="76" height="76" className="-rotate-90">
                <circle
                  cx="38"
                  cy="38"
                  r={radius}
                  stroke="var(--browser-bg-primary)"
                  strokeWidth="5"
                  fill="none"
                />
                <circle
                  cx="38"
                  cy="38"
                  r={radius}
                  stroke={protectionColor}
                  strokeWidth="5"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={totalPulse ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  <ScoreIcon className={`w-7 h-7 ${scoreColor}`} />
                </motion.div>
              </div>
            </div>
            <div>
              <motion.div
                className={`text-2xl font-bold ${scoreColor}`}
                animate={totalPulse ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                {score}%
              </motion.div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <motion.div
                  className="text-[10px] text-[var(--browser-text-muted)]"
                  animate={totalPulse ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {totalBlocked} تهديد محظور
                </motion.div>
              </div>
              {/* Protection score subtitle */}
              <div className="text-[10px] text-[var(--browser-text-muted)] mt-0.5 flex items-center gap-1">
                <span>معدل الحماية:</span>
                <span className="font-medium" style={{ color: protectionColor }}>
                  {protectionScore}%
                </span>
              </div>
            </div>
          </div>
          {/* Linear progress bar */}
          <div className="mt-3 w-full bg-[var(--browser-bg-primary)] rounded-full h-1.5">
            <div
              className="h-1.5 rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${score}%`,
                backgroundColor: protectionScore > 80 ? 'var(--browser-accent)' : protectionScore >= 50 ? '#fbbf24' : '#ef4444',
              }}
            />
          </div>
        </div>

        {/* Mini Bar Chart */}
        <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-4 ring-1 ring-[var(--browser-border)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">التهديدات المحظورة</h3>
            {/* Per-Session Label with live dot */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-[var(--browser-text-muted)]">هذه الجلسة</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-[var(--browser-accent)]" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--browser-accent)]" />
              </span>
            </div>
          </div>
          <div className="space-y-2.5">
            {protections.map((protection) => {
              const barWidth = maxBlocked > 0 ? (protection.blocked / maxBlocked) * 100 : 0;
              const isFlashing = floatingPlusOnes.some((f) => f.key === protection.statsKey);

              return (
                <div key={protection.key} className="relative">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <protection.icon className={`w-3 h-3 ${protection.enabled ? protection.colorClass : 'text-[var(--browser-text-muted)]'}`} />
                      <span className={`text-[10px] font-medium ${protection.enabled ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                        {protection.label}
                      </span>
                    </div>
                    <div className="relative">
                      <motion.span
                        className={`text-[10px] font-bold tabular-nums ${protection.enabled ? protection.colorClass : 'text-[var(--browser-text-muted)]'}`}
                        animate={isFlashing ? { scale: [1, 1.3, 1] } : {}}
                        transition={{ duration: 0.3 }}
                      >
                        {protection.blocked}
                      </motion.span>
                      {/* Floating +1 animation */}
                      <AnimatePresence>
                        {floatingPlusOnes
                          .filter((f) => f.key === protection.statsKey)
                          .map((f) => (
                            <motion.span
                              key={f.id}
                              className="absolute text-[9px] font-bold pointer-events-none"
                              style={{ color: protection.color, right: f.x, top: -4 }}
                              initial={{ opacity: 1, y: 0 }}
                              animate={{ opacity: 0, y: -18 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 1, ease: 'easeOut' }}
                            >
                              +1
                            </motion.span>
                          ))}
                      </AnimatePresence>
                    </div>
                  </div>
                  {/* Bar track */}
                  <div className={`w-full h-2 rounded-full ${protection.barBg} overflow-hidden`}>
                    <motion.div
                      className={`h-full rounded-full ${protection.barColor} relative`}
                      initial={false}
                      animate={{
                        width: `${barWidth}%`,
                        opacity: protection.enabled ? 1 : 0.3,
                      }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    >
                      {/* Flash effect on increment */}
                      <AnimatePresence>
                        {isFlashing && (
                          <motion.div
                            className="absolute inset-0 rounded-full bg-white/40"
                            initial={{ opacity: 1 }}
                            animate={{ opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                          />
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Protections Detail */}
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-[var(--browser-text-secondary)] px-1">الحمايات</h3>
          {protections.map((protection) => (
            <div
              key={protection.key}
              className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-lg bg-[var(--browser-bg-primary)] flex items-center justify-center`}>
                    <protection.icon className={`w-4 h-4 ${protection.enabled ? protection.colorClass : 'text-[var(--browser-text-muted)]'}`} />
                  </div>
                  <div>
                    <div className={`text-xs font-medium ${protection.enabled ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                      {protection.fullLabel}
                    </div>
                    <div className="text-[10px] text-[var(--browser-text-muted)]">{protection.description}</div>
                  </div>
                </div>
                <button
                  className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
                    protection.enabled ? 'bg-[var(--browser-accent)]' : 'bg-[var(--browser-bg-primary)]'
                  }`}
                  onClick={() =>
                    updateSettings({ [protection.key]: !protection.enabled })
                  }
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                      protection.enabled ? 'translate-x-4.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              {protection.enabled && protection.blocked > 0 && (
                <div className="mt-2 flex items-center gap-1 text-[10px] text-[var(--browser-text-muted)]">
                  <EyeOff className="w-3 h-3" />
                  <span>{protection.blocked} محظور</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Proxy mode */}
        <div className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--browser-bg-primary)] flex items-center justify-center">
                <EyeOff className={`w-4 h-4 ${settings.proxyMode ? 'text-[var(--browser-accent)]' : 'text-[var(--browser-text-muted)]'}`} />
              </div>
              <div>
                <div className={`text-xs font-medium ${settings.proxyMode ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                  وضع البروكسي
                </div>
                <div className="text-[10px] text-[var(--browser-text-muted)]">تحميل الصفحات عبر خادم وسيط</div>
              </div>
            </div>
            <button
              className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
                settings.proxyMode ? 'bg-[var(--browser-accent)]' : 'bg-[var(--browser-bg-primary)]'
              }`}
              onClick={() => updateSettings({ proxyMode: !settings.proxyMode })}
            >
              <div
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                  settings.proxyMode ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Quick Toggle Buttons */}
        <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-3 ring-1 ring-[var(--browser-border)]">
          <div className="flex items-center gap-1.5 mb-3">
            <Radio className="w-3 h-3 text-[var(--browser-accent)]" />
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)]">تبديل سريع</h3>
          </div>
          <div className="space-y-1">
            {protections.map((protection) => (
              <div
                key={`toggle-${protection.key}`}
                className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-[var(--browser-bg-primary)]/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <protection.icon className={`w-3.5 h-3.5 ${protection.enabled ? protection.colorClass : 'text-[var(--browser-text-muted)]'}`} />
                  <span className={`text-[11px] ${protection.enabled ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                    {protection.label}
                  </span>
                </div>
                <button
                  className={`relative w-8 h-[18px] rounded-full transition-colors duration-200 flex-shrink-0 ${
                    protection.enabled ? 'bg-[var(--browser-accent)]' : 'bg-[var(--browser-bg-primary)]'
                  }`}
                  onClick={() =>
                    updateSettings({ [protection.key]: !protection.enabled })
                  }
                >
                  <div
                    className={`absolute top-[1px] w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      protection.enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
            {/* Proxy toggle */}
            <div className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-[var(--browser-bg-primary)]/50 transition-colors">
              <div className="flex items-center gap-2">
                <EyeOff className={`w-3.5 h-3.5 ${settings.proxyMode ? 'text-[var(--browser-accent)]' : 'text-[var(--browser-text-muted)]'}`} />
                <span className={`text-[11px] ${settings.proxyMode ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                  البروكسي
                </span>
              </div>
              <button
                className={`relative w-8 h-[18px] rounded-full transition-colors duration-200 flex-shrink-0 ${
                  settings.proxyMode ? 'bg-[var(--browser-accent)]' : 'bg-[var(--browser-bg-primary)]'
                }`}
                onClick={() => updateSettings({ proxyMode: !settings.proxyMode })}
              >
                <div
                  className={`absolute top-[1px] w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    settings.proxyMode ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Reset stats */}
        <button
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--browser-bg-tertiary)]/30 text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 ring-1 ring-[var(--browser-border)] text-xs transition-colors"
          onClick={resetPrivacyStats}
        >
          <RotateCw className="w-3.5 h-3.5" />
          إعادة تعيين الإحصائيات
        </button>
      </div>
    </div>
  );
}
