'use client';

import { useState, useMemo, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { useBrowserStore } from '@/lib/browser-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  EyeOff,
  Search,
  ArrowRight,
  BookOpen,
  Lock,
  Zap,
  Fingerprint,
  Cookie,
  Newspaper,
  Code,
  GraduationCap,
  Globe,
  Wifi,
  Timer,
  Clock,
  Sun,
  Moon,
  CloudSun,
  Sparkles,
  MessageSquare,
  StickyNote,
  Command,
  Camera,
  Music,
  Bell,
  Search as SearchIcon,
  Pin,
  Plus,
  X,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Quote,
} from 'lucide-react';

const quickLinks = [
  { name: 'DuckDuckGo', url: 'https://duckduckgo.com', icon: Search, color: 'from-orange-500 to-red-500' },
  { name: 'ويكيبيديا', url: 'https://ar.wikipedia.org', icon: BookOpen, color: 'from-gray-500 to-gray-700' },
  { name: 'GitHub', url: 'https://github.com', icon: Code, color: 'from-purple-500 to-purple-700' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com', icon: Newspaper, color: 'from-amber-500 to-orange-600' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com', icon: GraduationCap, color: 'from-yellow-500 to-amber-600' },
  { name: 'MDN Docs', url: 'https://developer.mozilla.org', icon: BookOpen, color: 'from-teal-500 to-cyan-600' },
];

const privacyFeatures = [
  { icon: Shield, label: 'حظر المتتبعات', stat: 'trackersBlocked', color: 'text-teal-400' },
  { icon: Cookie, label: 'حظر الكوكيز', stat: 'cookiesBlocked', color: 'text-amber-400' },
  { icon: EyeOff, label: 'حظر الإعلانات', stat: 'adsBlocked', color: 'text-rose-400' },
  { icon: Lock, label: 'ترقية HTTPS', stat: 'httpsUpgrades', color: 'text-emerald-400' },
];

const quotes = [
  { text: 'الخصوصية ليست شيئاً نخجل منه، بل هي حق نحميه', author: 'SafeBrowse' },
  { text: 'في عالم مليء بالمتتبعين، كن أنت الاستثناء', author: 'SafeBrowse' },
  { text: 'البيانات الشخصية هي هويتك الرقمية، حافظ عليها', author: 'SafeBrowse' },
  { text: 'لا تفوض الآخرين للتحكم في بياناتك', author: 'SafeBrowse' },
  { text: 'الحرية الرقمية تبدأ من متصفحك', author: 'SafeBrowse' },
  { text: 'كل خطوة نحو الخصوصية هي خطوة نحو الحرية', author: 'SafeBrowse' },
  { text: 'إنترنت آمن ليس حلماً، بل هو قرار', author: 'SafeBrowse' },
  { text: 'حماية خصوصيتك ليست paranoia، بل حكمة', author: 'SafeBrowse' },
  { text: 'كن صاحب القرار في عالمك الرقمي', author: 'SafeBrowse' },
  { text: 'التصفح الآمن ليس رفاهية، بل ضرورة', author: 'SafeBrowse' },
  { text: 'لا تدع أحداً يراقبك بدون إذنك', author: 'SafeBrowse' },
  { text: 'الشفافية تبدأ من حماية بياناتك', author: 'SafeBrowse' },
];

const gradientPresets = [
  { name: 'تركوازي', value: 'from-teal-500 to-cyan-600' },
  { name: 'أخضر', value: 'from-emerald-500 to-green-600' },
  { name: 'بنفسجي', value: 'from-violet-500 to-purple-600' },
  { name: 'وردي', value: 'from-rose-500 to-pink-600' },
  { name: 'عنبري', value: 'from-amber-500 to-orange-600' },
  { name: 'سماوي', value: 'from-sky-500 to-blue-600' },
];

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

const TIMER_LABELS: Record<TimerMode, string> = {
  focus: 'تركيز',
  shortBreak: 'استراحة قصيرة',
  longBreak: 'استراحة طويلة',
};

function FocusTimer({ isDarkTheme }: { isDarkTheme: boolean }) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { addToast } = useBrowserStore();

  const totalTime = TIMER_DURATIONS[mode];
  const progress = 1 - timeLeft / totalTime;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // Circle dimensions
  const size = 140;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setHasFinished(true);
            addToast({
              type: 'success',
              title: mode === 'focus' ? 'انتهى وقت التركيز!' : 'انتهت الاستراحة!',
              description: mode === 'focus' ? 'حان وقت الاستراحة' : 'حان وقت العمل',
              duration: 5000,
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, addToast]);

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(TIMER_DURATIONS[newMode]);
    setHasFinished(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_DURATIONS[mode]);
    setHasFinished(false);
  };

  const handleToggle = () => {
    if (hasFinished) {
      handleReset();
      return;
    }
    setIsRunning(!isRunning);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="mb-8"
    >
      <div className={`rounded-2xl p-5 ring-1 ${
        isDarkTheme ? 'bg-[var(--browser-bg-secondary)]/50 ring-[var(--browser-border)]' : 'bg-white/50 ring-gray-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-[var(--browser-accent)]" />
            <span className={`text-sm font-medium text-[var(--browser-accent)]`}>مؤقت التركيز</span>
          </div>
          <Coffee className="w-3.5 h-3.5 text-[var(--browser-accent)] opacity-60" />
        </div>

        {/* Mode selector */}
        <div className="flex gap-1.5 mb-4 justify-center">
          {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => handleModeChange(m)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                mode === m
                  ? 'bg-[var(--browser-accent)] text-white shadow-md'
                  : isDarkTheme
                    ? 'bg-[var(--browser-bg-tertiary)]/50 text-gray-400 hover:bg-[var(--browser-bg-tertiary)]/70'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {TIMER_LABELS[m]}
            </button>
          ))}
        </div>

        {/* Circular timer */}
        <div className="flex flex-col items-center">
          <div className="relative" style={{ width: size, height: size }}>
            {/* Background circle */}
            <svg width={size} height={size} className="transform -rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={isDarkTheme ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'}
                strokeWidth={strokeWidth}
              />
              {/* Progress circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--browser-accent)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-linear"
                style={{ opacity: progress > 0 ? 1 : 0.2 }}
              />
            </svg>
            {/* Time display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-light tabular-nums tracking-wider ${
                isDarkTheme ? 'text-white' : 'text-gray-800'
              }`}>
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
              <span className={`text-[10px] mt-0.5 ${
                isDarkTheme ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {TIMER_LABELS[mode]}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 mt-4">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleReset}
              className={`p-2 rounded-full transition-colors ${
                isDarkTheme
                  ? 'bg-[var(--browser-bg-tertiary)]/50 hover:bg-[var(--browser-bg-tertiary)]/70 text-gray-400'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-500'
              }`}
              title="إعادة تعيين"
            >
              <RotateCcw className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleToggle}
              className="p-3 rounded-full bg-[var(--browser-accent)] text-white shadow-lg hover:opacity-90 transition-opacity"
              title={isRunning ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </motion.button>
            <div className="w-8" /> {/* Spacer for alignment */}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function NewTabPage() {
  const { navigateTo, activeTabId, privacyStats, settings, toggleSidebar, setCommandPaletteOpen, setScreenshot, customQuickLinks, addCustomQuickLink, removeCustomQuickLink, addToast } = useBrowserStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const timeRef = useRef<Date>(new Date());
  const [showAddLink, setShowAddLink] = useState(false);
  const [newLinkName, setNewLinkName] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkColor, setNewLinkColor] = useState(gradientPresets[0].value);

  // Use useSyncExternalStore for matchMedia to avoid hydration mismatch
  const subscribeDarkMode = useCallback((callback: () => void) => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', callback);
    return () => mql.removeEventListener('change', callback);
  }, []);

  const getDarkModeSnapshot = useCallback(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }, []);

  const getDarkModeServerSnapshot = useCallback(() => false, []);

  const prefersDark = useSyncExternalStore(subscribeDarkMode, getDarkModeSnapshot, getDarkModeServerSnapshot);

  const isDarkTheme = settings.themeMode === 'dark' || (settings.themeMode === 'system' && prefersDark);

  const tick = useCallback(() => {
    timeRef.current = new Date();
    setCurrentTime(timeRef.current);
  }, []);

  useEffect(() => {
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  // Random quote — uses deterministic index on SSR, random on client
  // suppressHydrationWarning on the quote element handles the mismatch
  const [quoteIndex] = useState(() => Math.floor(Math.random() * quotes.length));
  const randomQuote = quotes[quoteIndex];

  const timeGreeting = useMemo(() => {
    if (!currentTime) return 'مرحباً';
    const hour = currentTime.getHours();
    if (hour < 12) return 'صباح الخير';
    if (hour < 18) return 'مساء الخير';
    return 'مساء النور';
  }, [currentTime]);

  const timeIcon = useMemo(() => {
    if (!currentTime) return Sun;
    const hour = currentTime.getHours();
    if (hour >= 6 && hour < 18) return CloudSun;
    return Moon;
  }, [currentTime]);

  const searchEngineUrls: Record<string, string> = {
    duckduckgo: 'https://duckduckgo.com/?q=',
    google: 'https://www.google.com/search?q=',
    bing: 'https://www.bing.com/search?q=',
    startpage: 'https://www.startpage.com/sp/search?q=',
  };

  const handleSearch = () => {
    if (!searchQuery.trim() || !activeTabId) return;
    const searchUrl = searchEngineUrls[settings.searchEngine] || searchEngineUrls.duckduckgo;
    const url = `${searchUrl}${encodeURIComponent(searchQuery)}`;
    navigateTo(activeTabId, url);
  };

  const handleAddLink = () => {
    if (!newLinkName.trim() || !newLinkUrl.trim()) return;
    let url = newLinkUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    addCustomQuickLink({ name: newLinkName.trim(), url, color: newLinkColor });
    setNewLinkName('');
    setNewLinkUrl('');
    setNewLinkColor(gradientPresets[0].value);
    setShowAddLink(false);
    addToast({ type: 'success', title: 'تمت إضافة الرابط', duration: 2000 });
  };

  const totalBlocked = Object.values(privacyStats).reduce((a, b) => a + b, 0);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const TimeIcon = timeIcon;

  return (
    <div className={`h-full overflow-y-auto text-white scrollbar-thin ${
      isDarkTheme 
        ? 'bg-gradient-to-br from-[#0a0a1a] via-[#0f1b2e] to-[#0a1628]'
        : 'bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0]'
    }`}>
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Live Clock & Greeting */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          {/* Animated Shield with VPN rings */}
          <div className="relative flex items-center justify-center mb-5">
            <div className="absolute w-24 h-24 rounded-full border-2 border-teal-500/20 animate-vpn-pulse" />
            <div className="absolute w-18 h-18 rounded-full border border-teal-500/30" style={{ width: '72px', height: '72px' }} />
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/30 relative z-10"
            >
              <Shield className="w-9 h-9 text-white" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -bottom-1 -right-6 bg-emerald-500 rounded-full p-1 shadow-lg"
            >
              <Wifi className="w-3 h-3 text-white" />
            </motion.div>
          </div>

          <h1 className={`text-3xl font-bold mb-1 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`} suppressHydrationWarning>{timeGreeting}</h1>

          {/* Live Clock */}
          {currentTime && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-center gap-3 mb-2"
            >
              <TimeIcon className="w-5 h-5 text-teal-400" />
              <span className={`text-4xl font-light tabular-nums tracking-wider ${isDarkTheme ? 'text-white' : 'text-gray-800'}`} suppressHydrationWarning>
                {formatTime(currentTime)}
              </span>
            </motion.div>
          )}
          {currentTime && (
            <p className={`text-xs ${isDarkTheme ? 'text-gray-500' : 'text-gray-400'}`} suppressHydrationWarning>{formatDate(currentTime)}</p>
          )}

          <p className={`text-sm mt-1 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>تصفح بأمان وخصوصية تامة</p>

          {/* Connection status */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-4 mt-3 flex-wrap"
          >
            {settings.proxyMode && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-400">
                <Wifi className="w-3 h-3" />
                <span className="text-[10px] font-medium">بروكسي مفعّل</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
              <Lock className="w-3 h-3" />
              <span className="text-[10px] font-medium">اتصال مشفّر</span>
            </div>
            <button
              onClick={() => toggleSidebar('chat')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3 h-3" />
              <span className="text-[10px] font-medium">المساعد الذكي</span>
            </button>
          </motion.div>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className={`flex items-center gap-2 rounded-2xl px-4 py-3 ring-1 transition-all duration-300 group ${
            isDarkTheme
              ? 'bg-[var(--browser-bg-secondary)]/80 ring-[var(--browser-border)] hover:ring-teal-500/30 focus-within:ring-teal-500/50 focus-within:shadow-[0_0_16px_rgba(20,184,166,0.15)]'
              : 'bg-white/80 ring-gray-200 hover:ring-teal-500/30 focus-within:ring-teal-500/50 focus-within:shadow-[0_0_16px_rgba(20,184,166,0.1)] shadow-sm'
          }`}>
            <Search className={`w-5 h-5 transition-colors ${isDarkTheme ? 'text-gray-400 group-hover:text-teal-400 group-focus-within:text-teal-400' : 'text-gray-400 group-hover:text-teal-500 group-focus-within:text-teal-500'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={`ابحث بشكل آمن مع ${settings.searchEngine === 'duckduckgo' ? 'DuckDuckGo' : settings.searchEngine === 'google' ? 'Google' : settings.searchEngine === 'bing' ? 'Bing' : 'Startpage'}...`}
              className={`flex-1 bg-transparent outline-none text-sm ${isDarkTheme ? 'text-white placeholder:text-gray-500' : 'text-gray-900 placeholder:text-gray-400'}`}
              dir="rtl"
            />
            <button
              onClick={handleSearch}
              className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Privacy Shield Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className={`rounded-2xl p-5 ring-1 ${
            isDarkTheme ? 'bg-[var(--browser-bg-secondary)]/50 ring-[var(--browser-border)]' : 'bg-white/50 ring-gray-200 shadow-sm'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-teal-400" />
                <span className={`text-sm font-medium text-teal-300`}>درع الخصوصية</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span className="text-xs text-teal-400 font-medium">{totalBlocked} محظور</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {privacyFeatures.map(({ icon: Icon, label, stat, color }, index) => (
                <motion.div
                  key={stat}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.08 }}
                  className={`text-center p-3 rounded-xl transition-colors ${
                    isDarkTheme ? 'bg-[var(--browser-bg-tertiary)]/50 hover:bg-[var(--browser-bg-tertiary)]/70' : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${color} mx-auto mb-1.5`} />
                  <div className={`text-xl font-bold tabular-nums ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                    {privacyStats[stat as keyof typeof privacyStats]}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Motivational Quote Widget */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="mb-8"
        >
          <div className={`relative rounded-2xl p-5 ring-1 overflow-hidden ${
            isDarkTheme ? 'bg-[var(--browser-bg-secondary)]/40 ring-[var(--browser-border)]' : 'bg-white/40 ring-gray-200 shadow-sm'
          }`}>
            {/* Decorative border accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--browser-accent)] opacity-5 rounded-bl-full" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-[var(--browser-accent)] opacity-5 rounded-tr-full" />
            
            <div className="relative flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <div className={`w-8 h-8 rounded-lg bg-[var(--browser-accent)]/15 flex items-center justify-center`}>
                  <Quote className="w-4 h-4 text-[var(--browser-accent)]" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={quoteIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className={`text-base font-medium leading-relaxed mb-2 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}
                    dir="rtl"
                    suppressHydrationWarning
                  >
                    &ldquo;{randomQuote.text}&rdquo;
                  </motion.p>
                </AnimatePresence>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className={`text-xs font-medium text-[var(--browser-accent)]`}
                  dir="rtl"
                  suppressHydrationWarning
                >
                  — {randomQuote.author}
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Links + Custom Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className={`text-sm font-medium mb-3 ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>روابط سريعة</h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {quickLinks.map((link, index) => (
              <motion.button
                key={link.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + index * 0.06, duration: 0.3, ease: 'easeOut' }}
                whileHover={{ y: -2 }}
                onClick={() => activeTabId && navigateTo(activeTabId, link.url)}
                className={`group flex flex-col items-center gap-2 p-3 rounded-xl ring-1 transition-all duration-200 ${
                  isDarkTheme
                    ? 'bg-[var(--browser-bg-secondary)]/30 hover:bg-[var(--browser-bg-secondary)]/60 ring-[var(--browser-border)] hover:ring-teal-500/20 hover:shadow-md hover:shadow-teal-500/10'
                    : 'bg-white/60 hover:bg-white ring-gray-200 hover:ring-teal-500/30 hover:shadow-md shadow-sm'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${link.color} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:shadow-xl transition-all duration-200`}
                >
                  <link.icon className="w-5 h-5 text-white" />
                </div>
                <span className={`text-[11px] group-hover:text-gray-200 transition-colors ${isDarkTheme ? 'text-gray-400' : 'text-gray-500 group-hover:text-gray-700'}`}>
                  {link.name}
                </span>
              </motion.button>
            ))}

            {/* Custom Quick Links */}
            {customQuickLinks.map((link, index) => (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.35 + (quickLinks.length + index) * 0.06, duration: 0.3 }}
                whileHover={{ y: -2 }}
                className={`group relative flex flex-col items-center gap-2 p-3 rounded-xl ring-1 transition-all duration-200 ${
                  isDarkTheme
                    ? 'bg-[var(--browser-bg-secondary)]/30 hover:bg-[var(--browser-bg-secondary)]/60 ring-[var(--browser-border)] hover:ring-teal-500/20 hover:shadow-md hover:shadow-teal-500/10'
                    : 'bg-white/60 hover:bg-white ring-gray-200 hover:ring-teal-500/30 hover:shadow-md shadow-sm'
                }`}
              >
                {/* Remove button - visible on hover */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCustomQuickLink(link.id);
                  }}
                  className={`absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 ${
                    isDarkTheme
                      ? 'bg-red-500/80 hover:bg-red-500 text-white'
                      : 'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                >
                  <X className="w-3 h-3" />
                </button>
                <button
                  onClick={() => activeTabId && navigateTo(activeTabId, link.url)}
                  className="flex flex-col items-center gap-2"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${link.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-200`}
                  >
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <span className={`text-[11px] group-hover:text-gray-200 transition-colors truncate max-w-full ${isDarkTheme ? 'text-gray-400' : 'text-gray-500 group-hover:text-gray-700'}`}>
                    {link.name}
                  </span>
                </button>
              </motion.div>
            ))}

            {/* Add Link Button */}
            <motion.button
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + (quickLinks.length + customQuickLinks.length) * 0.06, duration: 0.3 }}
              whileHover={{ y: -2 }}
              onClick={() => setShowAddLink(true)}
              className={`group flex flex-col items-center gap-2 p-3 rounded-xl ring-1 border-dashed transition-all duration-200 ${
                isDarkTheme
                  ? 'bg-transparent hover:bg-[var(--browser-bg-secondary)]/30 ring-[var(--browser-border)] hover:ring-teal-500/20'
                  : 'bg-transparent hover:bg-white/40 ring-gray-300 hover:ring-teal-500/30'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                isDarkTheme
                  ? 'bg-[var(--browser-bg-secondary)]/50 group-hover:bg-[var(--browser-bg-secondary)] text-gray-500 group-hover:text-teal-400'
                  : 'bg-gray-100 group-hover:bg-gray-200 text-gray-400 group-hover:text-teal-500'
              }`}>
                <Plus className="w-5 h-5" />
              </div>
              <span className={`text-[11px] ${isDarkTheme ? 'text-gray-500 group-hover:text-gray-300' : 'text-gray-400 group-hover:text-gray-600'}`}>إضافة رابط</span>
            </motion.button>
          </div>

          {/* Add Link Inline Form */}
          <AnimatePresence>
            {showAddLink && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className={`rounded-xl p-4 ring-1 ${
                  isDarkTheme ? 'bg-[var(--browser-bg-secondary)]/50 ring-[var(--browser-border)]' : 'bg-white/60 ring-gray-200 shadow-sm'
                }`}>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={newLinkName}
                        onChange={(e) => setNewLinkName(e.target.value)}
                        placeholder="اسم الرابط"
                        className={`w-full px-3 py-2 rounded-lg text-sm outline-none ring-1 transition-all ${
                          isDarkTheme
                            ? 'bg-[var(--browser-bg-tertiary)]/50 text-white placeholder:text-gray-500 ring-[var(--browser-border)] focus:ring-teal-500/40'
                            : 'bg-gray-50 text-gray-900 placeholder:text-gray-400 ring-gray-200 focus:ring-teal-500/40'
                        }`}
                        dir="rtl"
                      />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={newLinkUrl}
                        onChange={(e) => setNewLinkUrl(e.target.value)}
                        placeholder="https://example.com"
                        className={`w-full px-3 py-2 rounded-lg text-sm outline-none ring-1 transition-all ${
                          isDarkTheme
                            ? 'bg-[var(--browser-bg-tertiary)]/50 text-white placeholder:text-gray-500 ring-[var(--browser-border)] focus:ring-teal-500/40'
                            : 'bg-gray-50 text-gray-900 placeholder:text-gray-400 ring-gray-200 focus:ring-teal-500/40'
                        }`}
                        dir="ltr"
                      />
                    </div>
                  </div>

                  {/* Color picker */}
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <span className={`text-[11px] ${isDarkTheme ? 'text-gray-500' : 'text-gray-400'}`}>اللون:</span>
                    {gradientPresets.map((preset) => (
                      <button
                        key={preset.value}
                        onClick={() => setNewLinkColor(preset.value)}
                        className={`w-6 h-6 rounded-full bg-gradient-to-br ${preset.value} transition-all ${
                          newLinkColor === preset.value
                            ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent scale-110'
                            : 'hover:scale-110'
                        }`}
                        title={preset.name}
                      />
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2 mt-3 justify-end">
                    <button
                      onClick={() => {
                        setShowAddLink(false);
                        setNewLinkName('');
                        setNewLinkUrl('');
                        setNewLinkColor(gradientPresets[0].value);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        isDarkTheme
                          ? 'bg-[var(--browser-bg-tertiary)]/50 text-gray-400 hover:bg-[var(--browser-bg-tertiary)]/70'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={handleAddLink}
                      disabled={!newLinkName.trim() || !newLinkUrl.trim()}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all ${
                        !newLinkName.trim() || !newLinkUrl.trim()
                          ? 'bg-gray-500/30 cursor-not-allowed'
                          : 'bg-[var(--browser-accent)] hover:opacity-90'
                      }`}
                    >
                      حفظ
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Focus Timer & Motivational Quote row - side by side on larger screens */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <FocusTimer isDarkTheme={isDarkTheme} />

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className={`rounded-2xl p-5 ring-1 h-full ${
              isDarkTheme ? 'bg-[var(--browser-bg-secondary)]/50 ring-[var(--browser-border)]' : 'bg-white/50 ring-gray-200 shadow-sm'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-[var(--browser-accent)]" />
                <span className={`text-sm font-medium text-[var(--browser-accent)]`}>إجراءات سريعة</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: MessageSquare, label: 'المساعد الذكي', action: () => toggleSidebar('chat'), color: 'from-purple-500 to-purple-700' },
                  { icon: Shield, label: 'لوحة الخصوصية', action: () => toggleSidebar('privacy'), color: 'from-teal-500 to-emerald-600' },
                  { icon: BookOpen, label: 'قائمة القراءة', action: () => toggleSidebar('reading-list'), color: 'from-teal-600 to-cyan-700' },
                  { icon: StickyNote, label: 'الملاحظات', action: () => toggleSidebar('notes'), color: 'from-amber-500 to-orange-600' },
                  { icon: Camera, label: 'التقاط شاشة', action: () => setScreenshot({ isOpen: true }), color: 'from-rose-500 to-pink-600' },
                  { icon: Music, label: 'مشغل الوسائط', action: () => toggleSidebar('media'), color: 'from-violet-500 to-purple-600' },
                  { icon: SearchIcon, label: 'بحث الويب', action: () => toggleSidebar('web-search'), color: 'from-teal-500 to-cyan-600' },
                  { icon: Bell, label: 'الإشعارات', action: () => toggleSidebar('notifications'), color: 'from-amber-500 to-yellow-600' },
                ].map((item, index) => (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 + index * 0.04 }}
                    onClick={item.action}
                    className={`group flex items-center gap-2.5 p-2.5 rounded-xl ring-1 transition-all ${
                      isDarkTheme
                        ? 'bg-[var(--browser-bg-tertiary)]/30 hover:bg-[var(--browser-bg-tertiary)]/60 ring-[var(--browser-border)] hover:ring-teal-500/20'
                        : 'bg-gray-50 hover:bg-gray-100 ring-gray-200 hover:ring-teal-500/30'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shadow-md group-hover:scale-110 transition-all duration-200`}>
                      <item.icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className={`text-[11px] group-hover:text-gray-200 transition-colors ${isDarkTheme ? 'text-gray-400' : 'text-gray-500 group-hover:text-gray-700'}`}>{item.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Keyboard shortcuts hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <div className={`rounded-xl p-4 ring-1 ${
            isDarkTheme ? 'bg-[var(--browser-bg-secondary)]/20 ring-[var(--browser-border)]' : 'bg-white/40 ring-gray-200'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              <Timer className="w-3.5 h-3.5 text-gray-500" />
              <span className={`text-[11px] font-medium ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>اختصارات لوحة المفاتيح</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { keys: 'Ctrl+T', label: 'تبويب جديد' },
                { keys: 'Ctrl+W', label: 'إغلاق التبويب' },
                { keys: 'Ctrl+L', label: 'شريط العنوان' },
                { keys: 'Ctrl+D', label: 'إضافة للمفضلة' },
                { keys: 'Ctrl+F', label: 'بحث في الصفحة' },
                { keys: 'Ctrl+K', label: 'لوحة الأوامر' },
                { keys: 'Ctrl+⇧+S', label: 'التقاط شاشة' },
                { keys: 'Ctrl+⇧+N', label: 'تبويب سري' },
                { keys: 'Ctrl+E', label: 'بحث الويب' },
                { keys: 'Ctrl+⇧+P', label: 'تثبيت تبويب' },
              ].map((shortcut) => (
                <div key={shortcut.keys} className="flex items-center gap-1.5">
                  <kbd className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                    isDarkTheme ? 'bg-[#0a0a1a] text-gray-400' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {shortcut.keys}
                  </kbd>
                  <span className={`text-[10px] ${isDarkTheme ? 'text-gray-500' : 'text-gray-400'}`}>{shortcut.label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Privacy features footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-8 flex items-center justify-center gap-4 flex-wrap text-[11px] text-gray-500"
        >
          <div className="flex items-center gap-1">
            <EyeOff className="w-3 h-3" />
            <span>بدون تتبع</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-3 h-3" />
            <span>حظر الإعلانات</span>
          </div>
          <div className="flex items-center gap-1">
            <Lock className="w-3 h-3" />
            <span>HTTPS فقط</span>
          </div>
          <div className="flex items-center gap-1">
            <Cookie className="w-3 h-3" />
            <span>حظر الكوكيز</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
