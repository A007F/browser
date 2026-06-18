'use client';

import { useBrowserStore, type AccentColor } from '@/lib/browser-store';
import { importDataSchema } from '@/lib/input-validation';
import {
  X,
  Settings,
  Eye,
  Cookie,
  Fingerprint,
  Lock,
  EyeOff,
  Globe,
  Moon,
  Sun,
  Shield,
  Zap,
  RotateCw,
  Server,
  Search,
  Download,
  Upload,
  ShieldOff,
  Columns2,
  Monitor,
  Camera,
  Music,
  Type,
  BookOpen,
  Palette,
  Check,
} from 'lucide-react';

const searchEngines = [
  { value: 'duckduckgo' as const, label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  { value: 'google' as const, label: 'Google', url: 'https://www.google.com/search?q=' },
  { value: 'bing' as const, label: 'Bing', url: 'https://www.bing.com/search?q=' },
  { value: 'startpage' as const, label: 'Startpage', url: 'https://www.startpage.com/sp/search?q=' },
];

const themeModes = [
  { value: 'dark' as const, label: 'داكن', icon: Moon },
  { value: 'light' as const, label: 'فاتح', icon: Sun },
  { value: 'system' as const, label: 'النظام', icon: Monitor },
];

const accentColors: { value: AccentColor; label: string; dark: string; light: string }[] = [
  { value: 'teal', label: 'تركوازي', dark: '#14b8a6', light: '#0d9488' },
  { value: 'emerald', label: 'زمردي', dark: '#10b981', light: '#059669' },
  { value: 'violet', label: 'بنفسجي', dark: '#8b5cf6', light: '#7c3aed' },
  { value: 'rose', label: 'وردي', dark: '#f43f5e', light: '#e11d48' },
  { value: 'amber', label: 'عنبري', dark: '#f59e0b', light: '#d97706' },
  { value: 'sky', label: 'سماوي', dark: '#0ea5e9', light: '#0284c7' },
];

export function SettingsPanel() {
  const { settings, updateSettings, resetPrivacyStats, closeSidebar, addToast, bookmarkedUrls, passwords, notes, readingList } = useBrowserStore();

  const handleExportData = () => {
    const data = {
      version: '5.0.0',
      exportDate: new Date().toISOString(),
      settings,
      bookmarkedUrls,
      passwords: passwords.map(p => ({ ...p, password: '••••••••' })),
      notes,
      readingList,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safebrowse-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'تم تصدير البيانات بنجاح' });
  };

  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const rawData = JSON.parse(text);
        
        // Validate imported data against schema to prevent injection attacks
        const validation = importDataSchema.safeParse(rawData);
        if (!validation.success) {
          addToast({ type: 'error', title: 'فشل استيراد البيانات', description: 'ملف غير صالح: ' + (validation.error.errors[0]?.message || 'بيانات غير صحيحة') });
          return;
        }
        
        const data = validation.data;
        if (data.settings) {
          updateSettings(data.settings);
        }
        addToast({ type: 'success', title: 'تم استيراد البيانات بنجاح', description: 'قد تحتاج لإعادة تحميل الصفحة' });
      } catch {
        addToast({ type: 'error', title: 'فشل استيراد البيانات', description: 'ملف غير صالح' });
      }
    };
    input.click();
  };

  const settingGroups = [
    {
      title: 'الخصوصية',
      icon: Shield,
      items: [
        {
          key: 'trackerBlocking' as const,
          icon: Eye,
          label: 'حظر المتتبعات',
          description: 'منع متتبعات الإعلانات والتحليلات',
          enabled: settings.trackerBlocking,
        },
        {
          key: 'cookieBlocking' as const,
          icon: Cookie,
          label: 'حظر الكوكيز من طرف ثالث',
          description: 'منع الكوكيز التي تتتبعك عبر المواقع',
          enabled: settings.cookieBlocking,
        },
        {
          key: 'fingerprintProtection' as const,
          icon: Fingerprint,
          label: 'حماية البصمة الرقمية',
          description: 'منع تعقبك عبر خصائص المتصفح الفريدة',
          enabled: settings.fingerprintProtection,
        },
        {
          key: 'httpsOnly' as const,
          icon: Lock,
          label: 'HTTPS فقط',
          description: 'ترقية جميع الاتصالات إلى HTTPS مشفر',
          enabled: settings.httpsOnly,
        },
        {
          key: 'adBlocker' as const,
          icon: ShieldOff,
          label: 'حظر الإعلانات',
          description: 'إزالة الإعلانات والنوافذ المنبثقة من الصفحات',
          enabled: settings.adBlocker,
        },
      ],
    },
    {
      title: 'الاتصال',
      icon: Globe,
      items: [
        {
          key: 'proxyMode' as const,
          icon: Server,
          label: 'وضع البروكسي',
          description: 'تحميل الصفحات عبر خادم وسيط لتجاوز القيود',
          enabled: settings.proxyMode,
        },
      ],
    },
    {
      title: 'المظهر',
      icon: Moon,
      items: [
        {
          key: 'darkMode' as const,
          icon: settings.darkMode ? Moon : Sun,
          label: 'الوضع الداكن',
          description: 'تفعيل المظهر الداكن للمتصفح',
          enabled: settings.darkMode,
        },
      ],
    },
  ];

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[var(--browser-text-muted)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">الإعدادات</h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-white/10 transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        {/* Search Engine Selector */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Search className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
            <span className="text-xs font-medium text-[var(--browser-text-muted)]">محرك البحث</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {searchEngines.map((engine) => (
              <button
                key={engine.value}
                className={`flex items-center gap-2 p-2.5 rounded-xl ring-1 transition-all ${
                  settings.searchEngine === engine.value
                    ? 'bg-[var(--browser-accent-dim)] ring-[var(--browser-accent)]/50 text-[var(--browser-accent)]'
                    : 'bg-[var(--browser-bg-tertiary)]/30 ring-[var(--browser-border)] text-[var(--browser-text-muted)] hover:bg-[var(--browser-bg-tertiary)]/50'
                }`}
                onClick={() => updateSettings({ searchEngine: engine.value })}
              >
                <Search className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">{engine.label}</span>
                {settings.searchEngine === engine.value && (
                  <Zap className="w-3 h-3 text-[var(--browser-accent)] mr-auto" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Mode Selector */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Moon className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
            <span className="text-xs font-medium text-[var(--browser-text-muted)]">المظهر</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {themeModes.map((mode) => (
              <button
                key={mode.value}
                className={`flex items-center gap-2 p-2.5 rounded-xl ring-1 transition-all ${
                  settings.themeMode === mode.value
                    ? 'bg-[var(--browser-accent-dim)] ring-[var(--browser-accent)]/50 text-[var(--browser-accent)]'
                    : 'bg-[var(--browser-bg-tertiary)]/30 ring-[var(--browser-border)] text-[var(--browser-text-muted)] hover:bg-[var(--browser-bg-tertiary)]/50'
                }`}
                onClick={() => updateSettings({ themeMode: mode.value })}
              >
                <mode.icon className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">{mode.label}</span>
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[var(--browser-text-muted)] mt-1.5">
            {settings.themeMode === 'system'
              ? 'يتبع إعدادات النظام تلقائياً'
              : settings.themeMode === 'dark'
              ? 'مظهر داكن مريح للعين'
              : 'مظهر فاتح نظيف'}
          </p>
        </div>

        {/* Accent Color Selector */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Palette className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
            <span className="text-xs font-medium text-[var(--browser-text-muted)]">لون التمييز</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {accentColors.map((color) => {
              const isSelected = (settings.accentColor || 'teal') === color.value;
              return (
                <button
                  key={color.value}
                  className="group relative flex flex-col items-center gap-1.5"
                  onClick={() => updateSettings({ accentColor: color.value })}
                  title={color.label}
                >
                  <span
                    className={`relative w-8 h-8 rounded-full transition-all duration-200 flex items-center justify-center ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-offset-[var(--browser-bg-secondary)] scale-110'
                        : 'ring-1 ring-white/10 hover:scale-105 hover:ring-white/20'
                    }`}
                    style={{
                      backgroundColor: color.dark,
                      ...(isSelected ? { '--tw-ring-color': color.dark } as React.CSSProperties : {}),
                    }}
                  >
                    {isSelected && (
                      <Check className="w-4 h-4 text-white drop-shadow-sm" />
                    )}
                  </span>
                  <span className={`text-[9px] transition-colors ${
                    isSelected ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'
                  }`}>
                    {color.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-[var(--browser-text-muted)] mt-1.5">
            تغيير اللون الأساسي لواجهة المتصفح
          </p>
        </div>

        {/* Setting groups */}
        {settingGroups.map((group) => (
          <div key={group.title}>
            <div className="flex items-center gap-1.5 mb-3">
              <group.icon className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
              <span className="text-xs font-medium text-[var(--browser-text-muted)]">{group.title}</span>
            </div>
            <div className="space-y-2">
              {group.items.map((item) => (
                <div
                  key={item.key}
                  className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[var(--browser-bg-primary)] flex items-center justify-center">
                        <item.icon
                          className={`w-4 h-4 ${item.enabled ? 'text-[var(--browser-accent)]' : 'text-gray-600'}`}
                        />
                      </div>
                      <div>
                        <div
                          className={`text-xs font-medium ${
                            item.enabled ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'
                          }`}
                        >
                          {item.label}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)] max-w-[180px]">
                          {item.description}
                        </div>
                      </div>
                    </div>
                    <button
                      className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
                        item.enabled ? 'bg-[var(--browser-accent)]' : 'bg-gray-700'
                      }`}
                      onClick={() => updateSettings({ [item.key]: !item.enabled })}
                    >
                      <div
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                          item.enabled ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Data Export/Import */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Download className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
            <span className="text-xs font-medium text-[var(--browser-text-muted)]">البيانات</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--browser-bg-tertiary)]/30 ring-1 ring-[var(--browser-border)] text-[var(--browser-text-muted)] hover:bg-[var(--browser-bg-tertiary)]/50 hover:text-[var(--browser-text-primary)] transition-all"
              onClick={handleExportData}
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">تصدير</span>
            </button>
            <button
              className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--browser-bg-tertiary)]/30 ring-1 ring-[var(--browser-border)] text-[var(--browser-text-muted)] hover:bg-[var(--browser-bg-tertiary)]/50 hover:text-[var(--browser-text-primary)] transition-all"
              onClick={handleImportData}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">استيراد</span>
            </button>
          </div>
          <p className="text-[10px] text-[var(--browser-text-muted)] mt-1.5">تصدير واستيراد الإعدادات والمفضلة والملاحظات</p>
        </div>

        {/* Reader Mode Settings */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <BookOpen className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
            <span className="text-xs font-medium text-[var(--browser-text-muted)]">وضع القراءة</span>
          </div>
          <div className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)] space-y-3">
            {/* Font size */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Type className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
                <span className="text-[10px] text-[var(--browser-text-muted)]">حجم الخط</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="px-2 py-0.5 rounded-md bg-[var(--browser-bg-primary)] text-[10px] text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-primary)]/80 transition-colors"
                  onClick={() => updateSettings({ readerFontSize: Math.max(12, (settings.readerFontSize || 18) - 2) })}
                >-</button>
                <span className="text-xs text-[var(--browser-text-primary)] tabular-nums min-w-[28px] text-center">{settings.readerFontSize || 18}px</span>
                <button
                  className="px-2 py-0.5 rounded-md bg-[var(--browser-bg-primary)] text-[10px] text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-primary)]/80 transition-colors"
                  onClick={() => updateSettings({ readerFontSize: Math.min(32, (settings.readerFontSize || 18) + 2) })}
                >+</button>
              </div>
            </div>
            {/* Font family */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[var(--browser-text-muted)]">نوع الخط</span>
              <div className="flex gap-1">
                {['serif', 'sans-serif'].map(family => (
                  <button
                    key={family}
                    className={`px-2 py-1 rounded-md text-[10px] transition-colors ${
                      settings.readerFontFamily === family
                        ? 'bg-[var(--browser-accent-dim)] text-[var(--browser-accent)]'
                        : 'bg-[var(--browser-bg-primary)] text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)]'
                    }`}
                    onClick={() => updateSettings({ readerFontFamily: family })}
                    style={{ fontFamily: family }}
                  >
                    {family === 'serif' ? ' Serif' : ' Sans'}
                  </button>
                ))}
              </div>
            </div>
            {/* Reader theme */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[var(--browser-text-muted)]">سمة القراءة</span>
              <div className="flex gap-1">
                {[
                  { id: 'light', label: 'فاتح', color: 'bg-white' },
                  { id: 'sepia', label: 'بني', color: 'bg-[#f4ecd8]' },
                  { id: 'dark', label: 'داكن', color: 'bg-[#1a1a2e]' },
                ].map(theme => (
                  <button
                    key={theme.id}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] transition-colors ${
                      settings.readerTheme === theme.id
                        ? 'ring-1 ring-[var(--browser-accent)]/50 text-[var(--browser-accent)]'
                        : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)]'
                    }`}
                    onClick={() => updateSettings({ readerTheme: theme.id as 'light' | 'sepia' | 'dark' })}
                  >
                    <span className={`w-2.5 h-2.5 rounded-sm ${theme.color} ring-1 ring-white/20`} />
                    {theme.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Keyboard shortcuts reference */}
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Zap className="w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
            <span className="text-xs font-medium text-[var(--browser-text-muted)]">اختصارات</span>
          </div>
          <div className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)] space-y-1.5">
            {[
              { keys: 'Ctrl+F', label: 'بحث في الصفحة' },
              { keys: 'Ctrl++', label: 'تكبير' },
              { keys: 'Ctrl+-', label: 'تصغير' },
              { keys: 'Ctrl+0', label: 'حجم أصلي' },
              { keys: 'Ctrl+⇧+S', label: 'التقاط شاشة' },
              { keys: 'Ctrl+⇧+P', label: 'تثبيت/إلغاء تثبيت' },
              { keys: 'Ctrl+E', label: 'بحث في الويب' },
              { keys: 'Ctrl+J', label: 'التنزيلات' },
              { keys: 'F1', label: 'اختصارات لوحة المفاتيح' },
              { keys: 'زر أيمن', label: 'قائمة سياق' },
            ].map((shortcut) => (
              <div key={shortcut.keys} className="flex items-center justify-between">
                <span className="text-[10px] text-[var(--browser-text-muted)]">{shortcut.label}</span>
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--browser-bg-primary)] text-[9px] text-[var(--browser-text-secondary)] font-mono">
                  {shortcut.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        {/* About section */}
        <div className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-4 ring-1 ring-[var(--browser-border)] text-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: 'linear-gradient(135deg, var(--browser-accent), color-mix(in srgb, var(--browser-accent) 70%, #10b981))' }}>
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-sm font-medium text-[var(--browser-text-primary)] mb-1">SafeBrowse</h3>
          <p className="text-[10px] text-[var(--browser-text-muted)] mb-1">متصفح آمن وخاص</p>
          <p className="text-[10px] text-[var(--browser-text-muted)]">الإصدار 5.0.0</p>
          <div className="flex items-center justify-center gap-3 mt-3 text-[10px] text-[var(--browser-text-muted)] flex-wrap">
            <div className="flex items-center gap-1">
              <EyeOff className="w-3 h-3" />
              <span>بدون تتبع</span>
            </div>
            <div className="flex items-center gap-1">
              <ShieldOff className="w-3 h-3" />
              <span>حظر إعلانات</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              <span>خفيف وسريع</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--browser-border)] text-[10px] text-[var(--browser-text-muted)]">
            v5.0 — مجموعات التبويبات • تثبيت التبويبات • إشعارات • بحث الويب • تحسين وضع القراءة • شريط جوال
          </div>
        </div>

        {/* Reset */}
        <button
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs transition-colors"
          onClick={resetPrivacyStats}
        >
          <RotateCw className="w-3.5 h-3.5" />
          إعادة تعيين جميع الإحصائيات
        </button>
      </div>
    </div>
  );
}
