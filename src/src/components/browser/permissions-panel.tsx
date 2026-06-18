'use client';

import { useState } from 'react';
import { useBrowserStore, SitePermission } from '@/lib/browser-store';
import {
  X,
  Shield,
  Eye,
  Cookie,
  ShieldOff,
  Fingerprint,
  Globe,
  Plus,
  Trash2,
  Wifi,
  Lock,
} from 'lucide-react';

interface NewPermissionForm {
  domain: string;
  trackersBlocked: boolean;
  cookiesBlocked: boolean;
  adsBlocked: boolean;
  fingerprintProtected: boolean;
  proxyEnabled: boolean;
}

const defaultForm: NewPermissionForm = {
  domain: '',
  trackersBlocked: true,
  cookiesBlocked: true,
  adsBlocked: true,
  fingerprintProtected: false,
  proxyEnabled: false,
};

export function PermissionsPanel() {
  const { sitePermissions, addSitePermission, removeSitePermission, closeSidebar } = useBrowserStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewPermissionForm>(defaultForm);

  const handleSave = () => {
    const domain = form.domain.trim();
    if (!domain) return;

    const newPermission: SitePermission = {
      id: `perm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      domain,
      trackersBlocked: form.trackersBlocked,
      cookiesBlocked: form.cookiesBlocked,
      adsBlocked: form.adsBlocked,
      fingerprintProtected: form.fingerprintProtected,
      proxyEnabled: form.proxyEnabled,
      lastVisited: new Date().toISOString(),
    };

    addSitePermission(newPermission);
    setForm(defaultForm);
    setShowForm(false);
  };

  const toggleFormField = (key: keyof NewPermissionForm) => {
    if (key === 'domain') return;
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getActiveProtectionCount = (perm: SitePermission) => {
    let count = 0;
    if (perm.trackersBlocked) count++;
    if (perm.cookiesBlocked) count++;
    if (perm.adsBlocked) count++;
    if (perm.fingerprintProtected) count++;
    if (perm.proxyEnabled) count++;
    return count;
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'الآن';
      if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
      if (diffHours < 24) return `منذ ${diffHours} ساعة`;
      if (diffDays < 7) return `منذ ${diffDays} يوم`;
      return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const toggleItems: { key: keyof NewPermissionForm; icon: React.ElementType; label: string; color: string }[] = [
    { key: 'trackersBlocked', icon: Eye, label: 'حظر المتتبعات', color: 'text-teal-400' },
    { key: 'cookiesBlocked', icon: Cookie, label: 'حظر الكوكيز', color: 'text-amber-400' },
    { key: 'adsBlocked', icon: ShieldOff, label: 'حظر الإعلانات', color: 'text-rose-400' },
    { key: 'fingerprintProtected', icon: Fingerprint, label: 'حماية البصمة', color: 'text-purple-400' },
    { key: 'proxyEnabled', icon: Wifi, label: 'بروكسي', color: 'text-cyan-400' },
  ];

  const permissionBadges: { key: keyof SitePermission; icon: React.ElementType; label: string; color: string }[] = [
    { key: 'trackersBlocked', icon: Eye, label: 'متتبعات', color: 'bg-teal-400' },
    { key: 'cookiesBlocked', icon: Cookie, label: 'كوكيز', color: 'bg-amber-400' },
    { key: 'adsBlocked', icon: ShieldOff, label: 'إعلانات', color: 'bg-rose-400' },
    { key: 'fingerprintProtected', icon: Fingerprint, label: 'بصمة', color: 'bg-purple-400' },
    { key: 'proxyEnabled', icon: Lock, label: 'بروكسي', color: 'bg-cyan-400' },
  ];

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">أذونات المواقع</h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {/* Add Site Button */}
        {!showForm && (
          <button
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--browser-accent-dim)] ring-1 ring-[var(--browser-accent)]/20 text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)]/80 text-xs font-medium transition-colors"
            onClick={() => setShowForm(true)}
          >
            <Plus className="w-4 h-4" />
            إضافة موقع
          </button>
        )}

        {/* Inline Add Form */}
        {showForm && (
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-xl p-4 ring-1 ring-[var(--browser-accent)]/20 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-[var(--browser-text-primary)]">موقع جديد</span>
              <button
                className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
                onClick={() => {
                  setShowForm(false);
                  setForm(defaultForm);
                }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Domain Input */}
            <div className="relative">
              <Globe className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--browser-text-muted)]" />
              <input
                type="text"
                value={form.domain}
                onChange={(e) => setForm((prev) => ({ ...prev, domain: e.target.value }))}
                placeholder="example.com"
                className="w-full bg-[var(--browser-bg-primary)] text-[var(--browser-text-primary)] text-xs rounded-lg pr-8 pl-3 py-2.5 ring-1 ring-[var(--browser-border)] focus:ring-[var(--browser-accent)]/40 focus:outline-none placeholder:text-[var(--browser-text-muted)] transition-all"
                dir="ltr"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                }}
              />
            </div>

            {/* Toggle Switches */}
            <div className="space-y-2">
              {toggleItems.map((item) => {
                const enabled = form[item.key] as boolean;
                return (
                  <div key={item.key} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <item.icon className={`w-3.5 h-3.5 ${enabled ? item.color : 'text-[var(--browser-text-muted)]'}`} />
                      <span className={`text-[11px] font-medium ${enabled ? 'text-[var(--browser-text-primary)]' : 'text-[var(--browser-text-muted)]'}`}>
                        {item.label}
                      </span>
                    </div>
                    <button
                      className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
                        enabled ? 'bg-[var(--browser-accent)]' : 'bg-[var(--browser-bg-tertiary)]'
                      }`}
                      onClick={() => toggleFormField(item.key)}
                    >
                      <div
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                          enabled ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Save Button */}
            <button
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--browser-accent)] text-white hover:bg-[var(--browser-accent)]/80 text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              onClick={handleSave}
              disabled={!form.domain.trim()}
            >
              حفظ
            </button>
          </div>
        )}

        {/* Empty State */}
        {sitePermissions.length === 0 && !showForm && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-14 h-14 rounded-full bg-[var(--browser-bg-tertiary)]/30 flex items-center justify-center mb-4 ring-1 ring-[var(--browser-border)]">
              <Globe className="w-7 h-7 text-[var(--browser-text-muted)]" />
            </div>
            <p className="text-sm text-[var(--browser-text-secondary)] mb-1">لا توجد مواقع مخصصة</p>
            <p className="text-[11px] text-[var(--browser-text-muted)] max-w-[200px]">
              أضف موقعاً لتخصيص إعدادات الخصوصية
            </p>
          </div>
        )}

        {/* Permissions List */}
        {sitePermissions.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-[var(--browser-text-secondary)] px-1">
              المواقع ({sitePermissions.length})
            </h3>
            {sitePermissions.map((perm) => {
              const activeCount = getActiveProtectionCount(perm);
              return (
                <div
                  key={perm.id}
                  className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-lg bg-[var(--browser-bg-primary)] flex items-center justify-center flex-shrink-0">
                        <Globe className={`w-4 h-4 ${activeCount > 0 ? 'text-[var(--browser-accent)]' : 'text-[var(--browser-text-muted)]'}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-[var(--browser-text-primary)] truncate" dir="ltr">
                          {perm.domain}
                        </div>
                        <div className="text-[10px] text-[var(--browser-text-muted)] mt-0.5">
                          {formatDate(perm.lastVisited)}
                        </div>
                      </div>
                    </div>
                    <button
                      className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
                      onClick={() => removeSitePermission(perm.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Active Protections as Badges */}
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {permissionBadges.map((badge) => {
                      const isActive = perm[badge.key] as boolean;
                      if (!isActive) return null;
                      return (
                        <div
                          key={badge.key}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--browser-bg-primary)] ring-1 ring-[var(--browser-border)]"
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${badge.color}`} />
                          <span className="text-[9px] text-[var(--browser-text-secondary)]">{badge.label}</span>
                        </div>
                      );
                    })}
                    {activeCount === 0 && (
                      <span className="text-[10px] text-[var(--browser-text-muted)]">بدون حماية</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
