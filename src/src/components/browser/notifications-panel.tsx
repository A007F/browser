'use client';

import { useState, useCallback } from 'react';
import { useBrowserStore, type NotificationItem } from '@/lib/browser-store';
import {
  X,
  Bell,
  Check,
  Trash2,
  Shield,
  Download,
  AlertTriangle,
  Info,
  CheckCircle2,
  Globe,
  Lock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type FilterTab = 'all' | 'unread' | 'privacy' | 'security';

const typeConfig: Record<NotificationItem['type'], { icon: typeof Bell; color: string; bg: string }> = {
  info: { icon: Info, color: 'text-teal-400', bg: 'bg-teal-500/15' },
  success: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
  warning: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/15' },
  error: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/15' },
  privacy: { icon: Globe, color: 'text-purple-400', bg: 'bg-purple-500/15' },
  download: { icon: Download, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
  security: { icon: Lock, color: 'text-orange-400', bg: 'bg-orange-500/15' },
};

function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 10) return 'الآن';
  if (seconds < 60) return `منذ ${seconds} ثانية`;
  if (minutes < 60) return `منذ ${minutes} دقيقة`;
  if (hours < 24) return `منذ ${hours} ساعة`;
  if (days < 7) return `منذ ${days} يوم`;
  return new Date(timestamp).toLocaleDateString('ar', {
    month: 'short',
    day: 'numeric',
  });
}

const filterTabs: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'unread', label: 'غير مقروء' },
  { key: 'privacy', label: 'الخصوصية' },
  { key: 'security', label: 'الأمان' },
];

export function NotificationsPanel() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    getUnreadNotificationCount,
    navigateTo,
    activeTabId,
    closeSidebar,
    addToast,
  } = useBrowserStore();

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const unreadCount = getUnreadNotificationCount();

  const filteredNotifications = useCallback(() => {
    switch (activeFilter) {
      case 'unread':
        return notifications.filter((n) => !n.read);
      case 'privacy':
        return notifications.filter((n) => n.type === 'privacy');
      case 'security':
        return notifications.filter((n) => n.type === 'security');
      default:
        return notifications;
    }
  }, [notifications, activeFilter])();

  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.read) {
      markNotificationRead(notification.id);
    }
    if (notification.actionUrl && activeTabId) {
      navigateTo(activeTabId, notification.actionUrl);
      closeSidebar();
    }
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
    addToast({
      type: 'success',
      title: 'تم التحديث',
      description: 'تم تحديد جميع الإشعارات كمقروءة',
    });
  };

  const handleClearAll = () => {
    clearNotifications();
    addToast({
      type: 'info',
      title: 'تم المسح',
      description: 'تم حذف جميع الإشعارات',
    });
  };

  const filterCount = (key: FilterTab): number => {
    switch (key) {
      case 'unread':
        return notifications.filter((n) => !n.read).length;
      case 'privacy':
        return notifications.filter((n) => n.type === 'privacy').length;
      case 'security':
        return notifications.filter((n) => n.type === 'security').length;
      default:
        return notifications.length;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">الإشعارات</h2>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-[10px] font-medium">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              className="p-1.5 rounded-md text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
              onClick={handleMarkAllRead}
              title="تحديد الكل كمقروء"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          {notifications.length > 0 && (
            <button
              className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
              onClick={handleClearAll}
              title="مسح الكل"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      {notifications.length > 0 && (
        <div className="flex items-center gap-1 px-3 pt-3">
          {filterTabs.map((tab) => {
            const count = filterCount(tab.key);
            return (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                  activeFilter === tab.key
                    ? 'bg-[var(--browser-accent-dim)] text-[var(--browser-accent)]'
                    : 'text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] hover:bg-[var(--browser-bg-tertiary)]'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`text-[9px] px-1 py-0.5 rounded-full ${
                      activeFilter === tab.key
                        ? 'bg-[var(--browser-accent)]/20 text-[var(--browser-accent)]'
                        : 'bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Notification List */}
      <div className="flex-1 overflow-y-auto p-3 max-h-96" style={{ maxHeight: 'calc(100vh - 160px)' }}>
        {notifications.length === 0 ? (
          /* Empty State */
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-[var(--browser-bg-tertiary)]/50 flex items-center justify-center mx-auto mb-3">
              <Bell className="w-8 h-8 text-[var(--browser-text-muted)]" />
            </div>
            <p className="text-xs text-[var(--browser-text-muted)]">لا توجد إشعارات</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1 opacity-60">
              ستظهر التنبيهات والإشعارات هنا
            </p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          /* Filtered Empty State */
          <div className="text-center py-12">
            <div className="w-12 h-12 rounded-xl bg-[var(--browser-bg-tertiary)]/50 flex items-center justify-center mx-auto mb-3">
              {activeFilter === 'unread' && <Check className="w-6 h-6 text-[var(--browser-text-muted)]" />}
              {activeFilter === 'privacy' && <Globe className="w-6 h-6 text-[var(--browser-text-muted)]" />}
              {activeFilter === 'security' && <Shield className="w-6 h-6 text-[var(--browser-text-muted)]" />}
            </div>
            <p className="text-xs text-[var(--browser-text-muted)]">
              {activeFilter === 'unread' && 'لا توجد إشعارات غير مقروءة'}
              {activeFilter === 'privacy' && 'لا توجد إشعارات خصوصية'}
              {activeFilter === 'security' && 'لا توجد إشعارات أمان'}
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredNotifications.map((notification, index) => {
              const config = typeConfig[notification.type];
              const Icon = config.icon;
              return (
                <motion.div
                  key={notification.id}
                  layout
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -20, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: index * 0.02 }}
                  className={`group flex items-start gap-3 px-3 py-3 rounded-lg mb-1 cursor-pointer transition-colors ${
                    notification.read
                      ? 'hover:bg-[var(--browser-bg-tertiary)]/40'
                      : 'bg-[var(--browser-bg-tertiary)]/30 hover:bg-[var(--browser-bg-tertiary)]/60'
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  {/* Type Icon */}
                  <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon className={`w-4 h-4 ${config.color}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {!notification.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1 animate-pulse" />
                        )}
                        <span className={`text-xs truncate ${
                          notification.read
                            ? 'text-[var(--browser-text-muted)]'
                            : 'text-[var(--browser-text-primary)] font-medium'
                        }`}>
                          {notification.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-[var(--browser-text-muted)] flex-shrink-0 whitespace-nowrap">
                        {getRelativeTime(notification.timestamp)}
                      </span>
                    </div>
                    {notification.description && (
                      <p className="text-[11px] text-[var(--browser-text-secondary)] mt-0.5 line-clamp-2 leading-relaxed">
                        {notification.description}
                      </p>
                    )}
                    {notification.actionUrl && (
                      <div className="mt-1.5">
                        <span className="text-[10px] text-[var(--browser-accent)] hover:underline">
                          عرض التفاصيل ←
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="px-4 py-2.5 border-t border-[var(--browser-border)]">
          <div className="flex items-center justify-between text-[10px] text-[var(--browser-text-muted)]">
            <span>{unreadCount} غير مقروء</span>
            <span>{notifications.length} إجمالي</span>
          </div>
        </div>
      )}
    </div>
  );
}
