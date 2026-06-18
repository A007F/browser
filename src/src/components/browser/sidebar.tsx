'use client';

import { useBrowserStore } from '@/lib/browser-store';
import { PrivacyPanel } from './privacy-panel';
import { BookmarksPanel } from './bookmarks-panel';
import { HistoryPanel } from './history-panel';
import { SettingsPanel } from './settings-panel';
import { DownloadsPanel } from './downloads-panel';
import { ChatPanel } from './chat-panel';
import { PasswordsPanel } from './passwords-panel';
import { ReadingListPanel } from './reading-list-panel';
import { NotesPanel } from './notes-panel';
import { PermissionsPanel } from './permissions-panel';
import { MediaPanel } from './media-panel';
import { WebSearchPanel } from './web-search-panel';
import { NotificationsPanel } from './notifications-panel';
import { CookiesPanel } from './cookies-panel';
import { NetworkPanel } from './network-panel';
import { StatsPanel } from './stats-panel';
import { motion, AnimatePresence } from 'framer-motion';

export function Sidebar() {
  const sidebarOpen = useBrowserStore((s) => s.sidebarOpen);
  const sidebarPanel = useBrowserStore((s) => s.sidebarPanel);
  const closeSidebar = useBrowserStore((s) => s.closeSidebar);

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-[var(--browser-overlay)] backdrop-blur-[2px] z-40"
            onClick={closeSidebar}
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: 320, opacity: 0, width: 320 }}
            animate={{ x: 0, opacity: 1, width: sidebarPanel === 'chat' ? 380 : 320 }}
            exit={{ x: 320, opacity: 0, width: 320 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 shadow-2xl shadow-black/30"
            style={{ overflow: 'hidden' }}
          >
            {sidebarPanel === 'privacy' && <PrivacyPanel />}
            {sidebarPanel === 'bookmarks' && <BookmarksPanel />}
            {sidebarPanel === 'history' && <HistoryPanel />}
            {sidebarPanel === 'settings' && <SettingsPanel />}
            {sidebarPanel === 'downloads' && <DownloadsPanel />}
            {sidebarPanel === 'chat' && <ChatPanel />}
            {sidebarPanel === 'passwords' && <PasswordsPanel />}
            {sidebarPanel === 'reading-list' && <ReadingListPanel />}
            {sidebarPanel === 'notes' && <NotesPanel />}
            {sidebarPanel === 'permissions' && <PermissionsPanel />}
            {sidebarPanel === 'media' && <MediaPanel />}
            {sidebarPanel === 'web-search' && <WebSearchPanel />}
            {sidebarPanel === 'notifications' && <NotificationsPanel />}
            {sidebarPanel === 'cookies' && <CookiesPanel />}
            {sidebarPanel === 'network' && <NetworkPanel />}
            {sidebarPanel === 'stats' && <StatsPanel />}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
