import { create } from 'zustand';
import { encryptPassword, decryptPassword } from '@/lib/crypto-utils';
import { sessionDataSchema } from '@/lib/input-validation';

export interface TabGroup {
  id: string;
  name: string;
  color: string;
  collapsed: boolean;
}

export interface Tab {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  loading: boolean;
  history: string[];
  historyIndex: number;
  isIncognito: boolean;
  readerMode: boolean;
  readerContent?: { title: string; html: string; url: string };
  error?: string;
  proxyMode: boolean;
  zoom: number;
  pinned: boolean;
  groupId?: string;
  loadTime?: number;
  /** Monotonically increasing ID that changes on every navigation — used as a reliable effect trigger */
  loadId: number;
}

export interface PrivacyStats {
  trackersBlocked: number;
  cookiesBlocked: number;
  fingerprintsBlocked: number;
  httpsUpgrades: number;
  adsBlocked: number;
}

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentColor = 'teal' | 'emerald' | 'violet' | 'rose' | 'amber' | 'sky';

export interface BrowserSettings {
  trackerBlocking: boolean;
  cookieBlocking: boolean;
  fingerprintProtection: boolean;
  httpsOnly: boolean;
  proxyMode: boolean;
  darkMode: boolean;
  themeMode: ThemeMode;
  searchEngine: 'duckduckgo' | 'google' | 'bing' | 'startpage';
  homePage: string;
  adBlocker: boolean;
  splitView: boolean;
  splitTabId: string | null;
  readerFontSize: number;
  readerFontFamily: string;
  readerTheme: 'default' | 'sepia' | 'dark' | 'light';
  accentColor: AccentColor;
}

export interface PasswordEntry {
  id: string;
  site: string;
  username: string;
  /** Encrypted password (AES-GCM, base64-encoded) */
  password: string;
  /** Length of the original plaintext password (stored for UI display without decrypting) */
  passwordLength?: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface FindState {
  query: string;
  matchCount: number;
  currentMatch: number;
  isOpen: boolean;
  direction?: 'forward' | 'backward';
}

export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
}

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  separator?: boolean;
  action?: () => void;
}

export interface ReadingListItem {
  id: string;
  title: string;
  url: string;
  addedAt: string;
  read: boolean;
}

export interface NoteItem {
  id: string;
  content: string;
  url?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SitePermission {
  id: string;
  domain: string;
  trackersBlocked: boolean;
  cookiesBlocked: boolean;
  adsBlocked: boolean;
  fingerprintProtected: boolean;
  proxyEnabled: boolean;
  lastVisited: string;
}

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  shortcut?: string;
  category: 'action' | 'navigation' | 'setting' | 'search';
  action: () => void;
}

export interface DownloadItem {
  id: string;
  name: string;
  url: string;
  size: string;
  type: 'document' | 'image' | 'video' | 'audio' | 'file';
  status: 'downloading' | 'completed' | 'failed' | 'paused';
  progress: number;
  date: string;
  blobUrl?: string;
}

export interface ScreenshotState {
  isOpen: boolean;
  mode: 'visible' | 'full' | 'selection';
  capturedUrl: string;
}

export interface MediaItem {
  id: string;
  tabId: string;
  title: string;
  url: string;
  type: 'audio' | 'video';
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  volume: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'privacy' | 'download' | 'security';
  timestamp: number;
  read: boolean;
  actionUrl?: string;
}

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface CustomQuickLink {
  id: string;
  name: string;
  url: string;
  color: string; // gradient class like 'from-teal-500 to-cyan-600'
}

export interface CookieEntry {
  id: string;
  domain: string;
  name: string;
  value: string;
  path: string;
  secure: boolean;
  httpOnly: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface NetworkRequest {
  id: string;
  url: string;
  method: string;
  status: number;
  type: 'document' | 'stylesheet' | 'script' | 'image' | 'xhr' | 'font' | 'other';
  size: string;
  startTime: number;
  endTime?: number;
  tabId: string;
  blocked: boolean;
  blockedReason?: string;
}

export interface BrowsingStats {
  pagesVisited: number;
  searchesMade: number;
  timeSpent: number; // seconds
  adsBlocked: number;
  trackersBlocked: number;
  cookiesBlocked: number;
  dataSaved: string;
  topDomains: { domain: string; visits: number }[];
  dailyActivity: { day: string; pages: number }[];
}

export interface AutofillPopup {
  isOpen: boolean;
  x: number;
  y: number;
  domain: string;
  fieldId: string;
  fieldType: 'username' | 'password' | 'email' | 'name';
}

export interface TabThumbnail {
  tabId: string;
  colors: [string, string];
  pattern: 'gradient' | 'grid' | 'dots' | 'lines';
  label: string;
}

export type SidebarPanelType = 'bookmarks' | 'history' | 'privacy' | 'settings' | 'downloads' | 'passwords' | 'chat' | 'reading-list' | 'notes' | 'permissions' | 'media' | 'web-search' | 'notifications' | 'cookies' | 'network' | 'stats';

interface BrowserState {
  tabs: Tab[];
  activeTabId: string;
  privacyStats: PrivacyStats;
  settings: BrowserSettings;
  sidebarOpen: boolean;
  sidebarPanel: SidebarPanelType;
  bookmarkedUrls: string[];
  find: FindState;
  contextMenu: ContextMenuState;
  passwords: PasswordEntry[];
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  toasts: ToastItem[];
  readingList: ReadingListItem[];
  notes: NoteItem[];
  commandPaletteOpen: boolean;
  downloads: DownloadItem[];
  shortcutsOverlayOpen: boolean;
  sitePermissions: SitePermission[];
  screenshot: ScreenshotState;
  mediaItems: MediaItem[];
  sessionRestored: boolean;
  tabGroups: TabGroup[];
  notifications: NotificationItem[];
  webSearchQuery: string;
  webSearchResults: WebSearchResult[];
  webSearchLoading: boolean;
  customQuickLinks: CustomQuickLink[];
  cookies: CookieEntry[];
  networkRequests: NetworkRequest[];
  browsingStats: BrowsingStats;
  autofillPopup: AutofillPopup;
  tabThumbnails: TabThumbnail[];
  
  // Tab actions
  addTab: (url?: string, incognito?: boolean, groupId?: string) => string;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTab: (id: string, updates: Partial<Tab>) => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
  pinTab: (id: string) => void;
  unpinTab: (id: string) => void;
  
  // Tab groups
  addTabGroup: (name: string, color: string) => string;
  removeTabGroup: (id: string) => void;
  updateTabGroup: (id: string, updates: Partial<TabGroup>) => void;
  toggleTabGroupCollapsed: (id: string) => void;
  addTabToGroup: (tabId: string, groupId: string) => void;
  removeTabFromGroup: (tabId: string) => void;
  
  // Navigation
  navigateTo: (tabId: string, url: string) => void;
  goBack: (tabId: string) => void;
  goForward: (tabId: string) => void;
  refresh: (tabId: string) => void;
  
  // Privacy
  incrementTrackers: () => void;
  incrementCookies: () => void;
  incrementFingerprints: () => void;
  incrementHttps: () => void;
  incrementAds: () => void;
  resetPrivacyStats: () => void;
  
  // Settings
  updateSettings: (settings: Partial<BrowserSettings>) => void;
  
  // Sidebar
  toggleSidebar: (panel?: SidebarPanelType) => void;
  closeSidebar: () => void;

  // Bookmarks quick check
  toggleBookmarkedUrl: (url: string) => void;
  setBookmarkedUrls: (urls: string[]) => void;

  // Find on page
  setFind: (find: Partial<FindState>) => void;
  closeFind: () => void;
  nextMatch: () => void;
  prevMatch: () => void;

  // Context menu
  openContextMenu: (x: number, y: number, items: ContextMenuItem[]) => void;
  closeContextMenu: () => void;

  // Zoom
  setZoom: (tabId: string, zoom: number) => void;
  zoomIn: (tabId: string) => void;
  zoomOut: (tabId: string) => void;
  zoomReset: (tabId: string) => void;

  // Passwords
  addPassword: (entry: PasswordEntry) => void;
  removePassword: (id: string) => void;
  updatePassword: (id: string, updates: Partial<PasswordEntry>) => void;

  // Chat
  addChatMessage: (message: ChatMessage) => void;
  setChatLoading: (loading: boolean) => void;
  clearChat: () => void;

  // Toasts
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;

  // Reading list
  addToReadingList: (item: ReadingListItem) => void;
  removeFromReadingList: (id: string) => void;
  toggleReadStatus: (id: string) => void;

  // Notes
  addNote: (note: NoteItem) => void;
  updateNote: (id: string, updates: Partial<NoteItem>) => void;
  removeNote: (id: string) => void;

  // Command palette
  setCommandPaletteOpen: (open: boolean) => void;

  // Downloads
  addDownload: (download: DownloadItem) => void;
  updateDownload: (id: string, updates: Partial<DownloadItem>) => void;
  removeDownload: (id: string) => void;
  clearCompletedDownloads: () => void;

  // Shortcuts overlay
  setShortcutsOverlayOpen: (open: boolean) => void;

  // Site permissions
  addSitePermission: (permission: SitePermission) => void;
  updateSitePermission: (id: string, updates: Partial<SitePermission>) => void;
  removeSitePermission: (id: string) => void;
  getSitePermission: (domain: string) => SitePermission | undefined;

  // Screenshot
  setScreenshot: (screenshot: Partial<ScreenshotState>) => void;

  // Media
  addMediaItem: (item: MediaItem) => void;
  updateMediaItem: (id: string, updates: Partial<MediaItem>) => void;
  removeMediaItem: (id: string) => void;

  // Session restore
  setSessionRestored: (restored: boolean) => void;
  saveSession: () => void;
  restoreSession: () => void;

  // Notifications
  addNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  getUnreadNotificationCount: () => number;

  // Web search
  setWebSearchQuery: (query: string) => void;
  setWebSearchResults: (results: WebSearchResult[]) => void;
  setWebSearchLoading: (loading: boolean) => void;

  // Custom quick links
  addCustomQuickLink: (link: Omit<CustomQuickLink, 'id'>) => void;
  removeCustomQuickLink: (id: string) => void;

  // Cookies
  addCookie: (cookie: Omit<CookieEntry, 'id'>) => void;
  removeCookie: (id: string) => void;
  updateCookie: (id: string, updates: Partial<CookieEntry>) => void;
  clearCookiesForDomain: (domain: string) => void;
  clearAllCookies: () => void;

  // Network requests
  addNetworkRequest: (request: Omit<NetworkRequest, 'id'>) => void;
  clearNetworkRequests: () => void;
  getRequestsForTab: (tabId: string) => NetworkRequest[];

  // Browsing stats
  incrementPagesVisited: () => void;
  incrementSearchesMade: () => void;
  addTimeSpent: (seconds: number) => void;
  addDomainVisit: (domain: string) => void;

  // Autofill
  openAutofillPopup: (popup: Omit<AutofillPopup, 'isOpen'>) => void;
  closeAutofillPopup: () => void;

  // Tab thumbnails
  setTabThumbnail: (thumbnail: TabThumbnail) => void;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
  duration?: number;
}

// Global monotonic counter for loadId
let _nextLoadId = 1;

const createTab = (url = '', incognito = false, groupId?: string): Tab => ({
  id: `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  title: incognito ? 'سري (Incognito)' : 'تبويب جديد',
  url,
  loading: false,
  history: url ? [url] : [],
  historyIndex: url ? 0 : -1,
  isIncognito: incognito,
  readerMode: false,
  proxyMode: false,
  zoom: 100,
  pinned: false,
  groupId,
  loadId: _nextLoadId++,
});

const initialTab = createTab();

export const useBrowserStore = create<BrowserState>((set, get) => ({
  tabs: [initialTab],
  activeTabId: initialTab.id,
  privacyStats: {
    trackersBlocked: 47,
    cookiesBlocked: 128,
    fingerprintsBlocked: 12,
    httpsUpgrades: 34,
    adsBlocked: 86,
  },
  settings: {
    trackerBlocking: true,
    cookieBlocking: true,
    fingerprintProtection: true,
    httpsOnly: true,
    proxyMode: true,
    darkMode: true,
    themeMode: 'dark',
    searchEngine: 'duckduckgo',
    homePage: '',
    adBlocker: true,
    splitView: false,
    splitTabId: null,
    readerFontSize: 18,
    readerFontFamily: 'serif',
    readerTheme: 'default',
    accentColor: 'teal',
  },
  sidebarOpen: false,
  sidebarPanel: 'bookmarks',
  bookmarkedUrls: [],
  find: { query: '', matchCount: 0, currentMatch: 0, isOpen: false, direction: 'forward' as const },
  contextMenu: { isOpen: false, x: 0, y: 0, items: [] },
  passwords: [
    // Demo password entries — passwords are encrypted at rest
    // Plaintext never stored in code; encrypted placeholders are populated on init
  ],
  chatMessages: [],
  chatLoading: false,
  toasts: [],
  readingList: [],
  notes: [],
  commandPaletteOpen: false,
  downloads: [
    // Sample downloads for demo
    { id: 'dl-demo-1', name: 'تقرير_الخصوصية_2025.pdf', url: 'https://example.com/docs/privacy-report-2025.pdf', size: '45.2 MB', type: 'document', status: 'completed', progress: 100, date: new Date(Date.now() - 3600000).toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }) },
    { id: 'dl-demo-2', name: 'فيديو_تعليمي.mp4', url: 'https://example.com/videos/tutorial.mp4', size: '128.7 MB', type: 'video', status: 'downloading', progress: 67, date: new Date(Date.now() - 1800000).toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }) },
    { id: 'dl-demo-3', name: 'صورة_خلفية.png', url: 'https://example.com/images/wallpaper-hd.png', size: '8.4 MB', type: 'image', status: 'paused', progress: 34, date: new Date(Date.now() - 900000).toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }) },
    { id: 'dl-demo-4', name: 'موسيقى_هادئة.mp3', url: 'https://example.com/audio/calm-music.mp3', size: '12.1 MB', type: 'audio', status: 'failed', progress: 45, date: new Date(Date.now() - 600000).toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }) },
    { id: 'dl-demo-5', name: 'دليل_المستخدم.docx', url: 'https://example.com/docs/user-guide.docx', size: '3.8 MB', type: 'document', status: 'completed', progress: 100, date: new Date(Date.now() - 300000).toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }) },
  ],
  shortcutsOverlayOpen: false,
  sitePermissions: [],
  screenshot: { isOpen: false, mode: 'visible', capturedUrl: '' },
  mediaItems: [],
  sessionRestored: false,
  tabGroups: [],
  notifications: [],
  webSearchQuery: '',
  webSearchResults: [],
  webSearchLoading: false,
  customQuickLinks: [],
  networkRequests: [
    // Sample network requests for demo
    { id: 'net-demo-1', url: 'https://www.example.com/', method: 'GET', status: 200, type: 'document', size: '24.5 KB', startTime: Date.now() - 5000, endTime: Date.now() - 4800, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-2', url: 'https://www.example.com/styles/main.css', method: 'GET', status: 200, type: 'stylesheet', size: '8.2 KB', startTime: Date.now() - 4790, endTime: Date.now() - 4650, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-3', url: 'https://www.example.com/js/app.bundle.js', method: 'GET', status: 200, type: 'script', size: '145.7 KB', startTime: Date.now() - 4780, endTime: Date.now() - 4200, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-4', url: 'https://cdn.example.com/tracker.min.js', method: 'GET', status: 0, type: 'script', size: '—', startTime: Date.now() - 4700, endTime: Date.now() - 4690, tabId: 'tab-demo', blocked: true, blockedReason: 'متتبع محظور' },
    { id: 'net-demo-5', url: 'https://www.example.com/images/hero.png', method: 'GET', status: 200, type: 'image', size: '256.3 KB', startTime: Date.now() - 4600, endTime: Date.now() - 3100, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-6', url: 'https://api.example.com/v1/user/profile', method: 'GET', status: 200, type: 'xhr', size: '2.1 KB', startTime: Date.now() - 4500, endTime: Date.now() - 4350, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-7', url: 'https://fonts.googleapis.com/css2?family=Inter', method: 'GET', status: 200, type: 'font', size: '4.8 KB', startTime: Date.now() - 4400, endTime: Date.now() - 4000, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-8', url: 'https://ads.example.com/banner.js', method: 'GET', status: 0, type: 'script', size: '—', startTime: Date.now() - 4300, endTime: Date.now() - 4295, tabId: 'tab-demo', blocked: true, blockedReason: 'إعلان محظور' },
    { id: 'net-demo-9', url: 'https://www.example.com/api/data', method: 'POST', status: 201, type: 'xhr', size: '512 B', startTime: Date.now() - 3800, endTime: Date.now() - 3650, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-10', url: 'https://www.example.com/images/logo.svg', method: 'GET', status: 200, type: 'image', size: '1.2 KB', startTime: Date.now() - 3500, endTime: Date.now() - 3400, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-11', url: 'https://analytics.example.com/collect', method: 'POST', status: 0, type: 'xhr', size: '—', startTime: Date.now() - 3000, endTime: Date.now() - 2990, tabId: 'tab-demo', blocked: true, blockedReason: 'متتبع تحليلات محظور' },
    { id: 'net-demo-12', url: 'https://www.example.com/styles/responsive.css', method: 'GET', status: 304, type: 'stylesheet', size: '0 B', startTime: Date.now() - 2800, endTime: Date.now() - 2750, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-13', url: 'https://www.example.com/js/lazy-loader.js', method: 'GET', status: 404, type: 'script', size: '1.5 KB', startTime: Date.now() - 2500, endTime: Date.now() - 2300, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-14', url: 'https://api.example.com/v1/feed', method: 'GET', status: 200, type: 'xhr', size: '32.4 KB', startTime: Date.now() - 2000, endTime: Date.now() - 1700, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-15', url: 'https://www.example.com/fonts/custom-regular.woff2', method: 'GET', status: 200, type: 'font', size: '18.6 KB', startTime: Date.now() - 1500, endTime: Date.now() - 1100, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-16', url: 'https://pixel.example.com/track.gif', method: 'GET', status: 0, type: 'image', size: '—', startTime: Date.now() - 1000, endTime: Date.now() - 995, tabId: 'tab-demo', blocked: true, blockedReason: 'بكسل تتبع محظور' },
    { id: 'net-demo-17', url: 'https://www.example.com/api/auth/refresh', method: 'POST', status: 401, type: 'xhr', size: '256 B', startTime: Date.now() - 800, endTime: Date.now() - 600, tabId: 'tab-demo', blocked: false },
    { id: 'net-demo-18', url: 'https://cdn.example.com/js/chunk-v2.js', method: 'GET', status: 200, type: 'script', size: '67.3 KB', startTime: Date.now() - 500, endTime: Date.now() - 200, tabId: 'tab-demo', blocked: false },
  ],
  browsingStats: {
    pagesVisited: 247,
    searchesMade: 38,
    timeSpent: 7230,
    adsBlocked: 86,
    trackersBlocked: 47,
    cookiesBlocked: 128,
    dataSaved: '14.2 MB',
    topDomains: [
      { domain: 'google.com', visits: 45 },
      { domain: 'github.com', visits: 32 },
      { domain: 'youtube.com', visits: 28 },
      { domain: 'wikipedia.org', visits: 19 },
      { domain: 'duckduckgo.com', visits: 15 },
    ],
    dailyActivity: [
      { day: 'السبت', pages: 28 },
      { day: 'الأحد', pages: 42 },
      { day: 'الاثنين', pages: 35 },
      { day: 'الثلاثاء', pages: 51 },
      { day: 'الأربعاء', pages: 38 },
      { day: 'الخميس', pages: 45 },
      { day: 'الجمعة', pages: 8 },
    ],
  },
  cookies: [
    // Sample cookies for demo: google.com (3 cookies)
    { id: 'cookie-g1', domain: 'google.com', name: 'SID', value: 'eyJhbGciOiJIUzI1NiJ9.dG9rZW4x', path: '/', secure: true, httpOnly: true, expiresAt: '2027-03-01T00:00:00Z', createdAt: '2025-03-01T10:00:00Z' },
    { id: 'cookie-g2', domain: 'google.com', name: 'HSID', value: 'AcX7kP9mL2nR4vQ1', path: '/', secure: true, httpOnly: true, expiresAt: '2027-03-01T00:00:00Z', createdAt: '2025-03-01T10:00:00Z' },
    { id: 'cookie-g3', domain: 'google.com', name: 'NID', value: '511=aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789', path: '/', secure: false, httpOnly: false, expiresAt: '2026-09-15T00:00:00Z', createdAt: '2025-09-15T08:30:00Z' },
    // github.com (2 cookies)
    { id: 'cookie-gh1', domain: 'github.com', name: '_gh_sess', value: 'xK9pL2mN4qR7sT0uV3wX6yZ', path: '/', secure: true, httpOnly: true, expiresAt: '2025-12-31T23:59:59Z', createdAt: '2025-06-10T14:20:00Z' },
    { id: 'cookie-gh2', domain: 'github.com', name: 'logged_in', value: 'no', path: '/', secure: true, httpOnly: false, expiresAt: '2027-01-01T00:00:00Z', createdAt: '2025-01-01T00:00:00Z' },
    // duckduckgo.com (2 cookies)
    { id: 'cookie-dd1', domain: 'duckduckgo.com', name: 'dcs', value: '1', path: '/', secure: true, httpOnly: false, expiresAt: '2026-06-01T00:00:00Z', createdAt: '2025-06-01T09:00:00Z' },
    { id: 'cookie-dd2', domain: 'duckduckgo.com', name: 'kl', value: 'wt-wt', path: '/', secure: true, httpOnly: false, expiresAt: '2026-06-01T00:00:00Z', createdAt: '2025-06-01T09:00:00Z' },
  ],
  autofillPopup: { isOpen: false, x: 0, y: 0, domain: '', fieldId: '', fieldType: 'username' },
  tabThumbnails: [],

  addTab: (url, incognito = false, groupId) => {
    const tab = createTab(url, incognito, groupId);
    set((state) => ({
      tabs: [...state.tabs, tab],
      activeTabId: tab.id,
    }));
    return tab.id;
  },

  removeTab: (id) => {
    const state = get();
    const tab = state.tabs.find(t => t.id === id);
    // Can't remove pinned tabs
    if (tab?.pinned) return;
    
    set((state) => {
      const newTabs = state.tabs.filter((t) => t.id !== id);
      if (newTabs.length === 0) {
        const newTab = createTab();
        return { tabs: [newTab], activeTabId: newTab.id };
      }
      const newActiveId = state.activeTabId === id ? newTabs[newTabs.length - 1].id : state.activeTabId;
      const newSettings = state.settings.splitTabId === id
        ? { ...state.settings, splitView: false, splitTabId: null }
        : state.settings;
      return { tabs: newTabs, activeTabId: newActiveId, settings: newSettings };
    });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  updateTab: (id, updates) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),

  reorderTabs: (fromIndex, toIndex) =>
    set((state) => {
      const newTabs = [...state.tabs];
      const [movedTab] = newTabs.splice(fromIndex, 1);
      newTabs.splice(toIndex, 0, movedTab);
      return { tabs: newTabs };
    }),

  pinTab: (id) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, pinned: true } : t)),
    })),

  unpinTab: (id) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, pinned: false } : t)),
    })),

  // Tab groups
  addTabGroup: (name, color) => {
    const id = `group-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    set((state) => ({
      tabGroups: [...state.tabGroups, { id, name, color, collapsed: false }],
    }));
    return id;
  },

  removeTabGroup: (id) =>
    set((state) => ({
      tabGroups: state.tabGroups.filter((g) => g.id !== id),
      tabs: state.tabs.map((t) => (t.groupId === id ? { ...t, groupId: undefined } : t)),
    })),

  updateTabGroup: (id, updates) =>
    set((state) => ({
      tabGroups: state.tabGroups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    })),

  toggleTabGroupCollapsed: (id) =>
    set((state) => ({
      tabGroups: state.tabGroups.map((g) =>
        g.id === id ? { ...g, collapsed: !g.collapsed } : g
      ),
    })),

  addTabToGroup: (tabId, groupId) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === tabId ? { ...t, groupId } : t)),
    })),

  removeTabFromGroup: (tabId) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === tabId ? { ...t, groupId: undefined } : t)),
    })),

  navigateTo: (tabId, url) =>
    set((state) => ({
      tabs: state.tabs.map((t) => {
        if (t.id !== tabId) return t;
        const newHistory = [...t.history.slice(0, t.historyIndex + 1), url];
        return {
          ...t,
          url,
          history: newHistory,
          historyIndex: newHistory.length - 1,
          loading: true,
          error: undefined,
          readerMode: false,
          readerContent: undefined,
          proxyMode: state.settings.proxyMode,
          loadTime: undefined,
          loadId: _nextLoadId++,
        };
      }),
    })),

  goBack: (tabId) =>
    set((state) => ({
      tabs: state.tabs.map((t) => {
        if (t.id !== tabId || t.historyIndex <= 0) return t;
        const newIndex = t.historyIndex - 1;
        return {
          ...t,
          url: t.history[newIndex],
          historyIndex: newIndex,
          loading: true,
          error: undefined,
          readerMode: false,
          loadTime: undefined,
          loadId: _nextLoadId++,
        };
      }),
    })),

  goForward: (tabId) =>
    set((state) => ({
      tabs: state.tabs.map((t) => {
        if (t.id !== tabId || t.historyIndex >= t.history.length - 1) return t;
        const newIndex = t.historyIndex + 1;
        return {
          ...t,
          url: t.history[newIndex],
          historyIndex: newIndex,
          loading: true,
          error: undefined,
          readerMode: false,
          loadTime: undefined,
          loadId: _nextLoadId++,
        };
      }),
    })),

  refresh: (tabId) =>
    set((state) => ({
      tabs: state.tabs.map((t) => {
        if (t.id !== tabId) return t;
        return { ...t, loading: true, error: undefined, readerMode: false, loadTime: undefined, loadId: _nextLoadId++ };
      }),
    })),

  incrementTrackers: () =>
    set((state) => ({
      privacyStats: { ...state.privacyStats, trackersBlocked: state.privacyStats.trackersBlocked + 1 },
    })),

  incrementCookies: () =>
    set((state) => ({
      privacyStats: { ...state.privacyStats, cookiesBlocked: state.privacyStats.cookiesBlocked + 1 },
    })),

  incrementFingerprints: () =>
    set((state) => ({
      privacyStats: { ...state.privacyStats, fingerprintsBlocked: state.privacyStats.fingerprintsBlocked + 1 },
    })),

  incrementHttps: () =>
    set((state) => ({
      privacyStats: { ...state.privacyStats, httpsUpgrades: state.privacyStats.httpsUpgrades + 1 },
    })),

  incrementAds: () =>
    set((state) => ({
      privacyStats: { ...state.privacyStats, adsBlocked: state.privacyStats.adsBlocked + 1 },
    })),

  resetPrivacyStats: () =>
    set({
      privacyStats: { trackersBlocked: 0, cookiesBlocked: 0, fingerprintsBlocked: 0, httpsUpgrades: 0, adsBlocked: 0 },
    }),

  updateSettings: (newSettings) =>
    set((state) => ({ settings: { ...state.settings, ...newSettings } })),

  toggleSidebar: (panel) =>
    set((state) => ({
      sidebarOpen: panel === state.sidebarPanel ? !state.sidebarOpen : true,
      sidebarPanel: panel || state.sidebarPanel,
    })),

  closeSidebar: () => set({ sidebarOpen: false }),

  toggleBookmarkedUrl: (url) =>
    set((state) => ({
      bookmarkedUrls: state.bookmarkedUrls.includes(url)
        ? state.bookmarkedUrls.filter((u) => u !== url)
        : [...state.bookmarkedUrls, url],
    })),

  setBookmarkedUrls: (urls) => set({ bookmarkedUrls: urls }),

  // Find on page
  setFind: (findUpdate) =>
    set((state) => ({ find: { ...state.find, ...findUpdate } })),
  closeFind: () =>
    set({ find: { query: '', matchCount: 0, currentMatch: 0, isOpen: false } }),
  nextMatch: () =>
    set((state) => ({
      find: {
        ...state.find,
        currentMatch: state.find.currentMatch < state.find.matchCount - 1
          ? state.find.currentMatch + 1
          : 0,
        direction: 'forward' as const,
      },
    })),
  prevMatch: () =>
    set((state) => ({
      find: {
        ...state.find,
        currentMatch: state.find.currentMatch > 0
          ? state.find.currentMatch - 1
          : state.find.matchCount - 1,
        direction: 'backward' as const,
      },
    })),

  // Context menu
  openContextMenu: (x, y, items) =>
    set({ contextMenu: { isOpen: true, x, y, items } }),
  closeContextMenu: () =>
    set({ contextMenu: { isOpen: false, x: 0, y: 0, items: [] } }),

  // Zoom
  setZoom: (tabId, zoom) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === tabId ? { ...t, zoom: Math.max(25, Math.min(300, zoom)) } : t
      ),
    })),
  zoomIn: (tabId) => {
    const tab = get().tabs.find((t) => t.id === tabId);
    if (tab) get().setZoom(tabId, tab.zoom + 10);
  },
  zoomOut: (tabId) => {
    const tab = get().tabs.find((t) => t.id === tabId);
    if (tab) get().setZoom(tabId, tab.zoom - 10);
  },
  zoomReset: (tabId) => get().setZoom(tabId, 100),

  // Passwords — passwords are encrypted before storage
  addPassword: (entry) => {
    const passwordLength = entry.password.length;
    // Use placeholder immediately — never store plaintext in state
    const placeholder = '•'.repeat(passwordLength);
    const safeEntry = { ...entry, password: placeholder, passwordLength };

    // Encrypt and replace placeholder
    encryptPassword(entry.password).then((encrypted) => {
      set((state) => ({
        passwords: state.passwords.map((p) =>
          p.id === entry.id ? { ...p, password: encrypted } : p
        ),
      }));
    });

    set((state) => ({ passwords: [...state.passwords, safeEntry] }));
  },
  removePassword: (id) =>
    set((state) => ({ passwords: state.passwords.filter((p) => p.id !== id) })),
  updatePassword: (id, updates) => {
    if (updates.password) {
      const passwordLength = updates.password.length;
      const placeholder = '•'.repeat(passwordLength);

      encryptPassword(updates.password).then((encrypted) => {
        set((state) => ({
          passwords: state.passwords.map((p) =>
            p.id === id ? { ...p, password: encrypted, passwordLength } : p
          ),
        }));
      });

      // Set placeholder immediately — never store plaintext
      set((state) => ({
        passwords: state.passwords.map((p) =>
          p.id === id ? { ...p, ...updates, password: placeholder, passwordLength } : p
        ),
      }));
    } else {
      set((state) => ({
        passwords: state.passwords.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      }));
    }
  },

  // Chat
  addChatMessage: (message) =>
    set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  setChatLoading: (loading) => set({ chatLoading: loading }),
  clearChat: () => set({ chatMessages: [] }),

  // Toasts
  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    const duration = toast.duration || 4000;
    setTimeout(() => {
      get().removeToast(id);
    }, duration);
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  // Reading list
  addToReadingList: (item) =>
    set((state) => ({ readingList: [item, ...state.readingList] })),
  removeFromReadingList: (id) =>
    set((state) => ({ readingList: state.readingList.filter((r) => r.id !== id) })),
  toggleReadStatus: (id) =>
    set((state) => ({
      readingList: state.readingList.map((r) =>
        r.id === id ? { ...r, read: !r.read } : r
      ),
    })),

  // Notes
  addNote: (note) =>
    set((state) => ({ notes: [note, ...state.notes] })),
  updateNote: (id, updates) =>
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    })),
  removeNote: (id) =>
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })),

  // Command palette
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  // Downloads
  addDownload: (download) =>
    set((state) => ({ downloads: [download, ...state.downloads] })),
  updateDownload: (id, updates) =>
    set((state) => ({
      downloads: state.downloads.map((d) => (d.id === id ? { ...d, ...updates } : d)),
    })),
  removeDownload: (id) =>
    set((state) => ({ downloads: state.downloads.filter((d) => d.id !== id) })),
  clearCompletedDownloads: () =>
    set((state) => ({ downloads: state.downloads.filter((d) => d.status !== 'completed') })),

  // Shortcuts overlay
  setShortcutsOverlayOpen: (open) => set({ shortcutsOverlayOpen: open }),

  // Site permissions
  addSitePermission: (permission) =>
    set((state) => ({ sitePermissions: [...state.sitePermissions, permission] })),
  updateSitePermission: (id, updates) =>
    set((state) => ({
      sitePermissions: state.sitePermissions.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),
  removeSitePermission: (id) =>
    set((state) => ({ sitePermissions: state.sitePermissions.filter((p) => p.id !== id) })),
  getSitePermission: (domain) => {
    return get().sitePermissions.find((p) => p.domain === domain);
  },

  // Screenshot
  setScreenshot: (screenshotUpdate) =>
    set((state) => ({ screenshot: { ...state.screenshot, ...screenshotUpdate } })),

  // Media
  addMediaItem: (item) =>
    set((state) => ({ mediaItems: [...state.mediaItems, item] })),
  updateMediaItem: (id, updates) =>
    set((state) => ({
      mediaItems: state.mediaItems.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    })),
  removeMediaItem: (id) =>
    set((state) => ({ mediaItems: state.mediaItems.filter((m) => m.id !== id) })),

  // Session restore
  setSessionRestored: (restored) => set({ sessionRestored: restored }),
  saveSession: () => {
    try {
      const state = get();
      const sessionData = {
        tabs: state.tabs.map(t => ({
          id: t.id,
          title: t.title,
          url: t.url,
          isIncognito: t.isIncognito,
          history: t.history,
          historyIndex: t.historyIndex,
          zoom: t.zoom,
          pinned: t.pinned,
          groupId: t.groupId,
        })),
        activeTabId: state.activeTabId,
        settings: state.settings,
        bookmarkedUrls: state.bookmarkedUrls,
        readingList: state.readingList,
        notes: state.notes,
        sitePermissions: state.sitePermissions,
        privacyStats: state.privacyStats,
        tabGroups: state.tabGroups,
        notifications: state.notifications,
        customQuickLinks: state.customQuickLinks,
        // Note: cookies are NOT persisted to localStorage for security.
        // They exist only in memory during the session.
      };
      localStorage.setItem('safebrowse-session', JSON.stringify(sessionData));
    } catch {
      // localStorage may not be available
    }
  },
  restoreSession: () => {
    try {
      const data = localStorage.getItem('safebrowse-session');
      if (!data) return;

      const rawSession = JSON.parse(data);
      // Validate session data against schema to prevent prototype pollution/tampering
      const validation = sessionDataSchema.safeParse(rawSession);
      if (!validation.success) {
        console.warn('[SafeBrowse] Invalid session data, clearing:', validation.error.errors[0]?.message);
        localStorage.removeItem('safebrowse-session');
        return;
      }
      const session = validation.data;

      if (session.tabs && session.tabs.length > 0) {
        const restoredTabs = session.tabs.map((t) => ({
          ...createTab(t.url, t.isIncognito, t.groupId),
          id: t.id,
          title: t.title,
          url: t.url,
          isIncognito: t.isIncognito,
          history: t.history,
          historyIndex: t.historyIndex,
          zoom: t.zoom || 100,
          pinned: t.pinned || false,
          groupId: t.groupId,
          loading: false,
          // loadId comes from createTab (fresh value), so no stale data
        }));

        set({
          tabs: restoredTabs,
          activeTabId: session.activeTabId || restoredTabs[0].id,
          settings: session.settings ? { ...get().settings, ...session.settings } : get().settings,
          bookmarkedUrls: session.bookmarkedUrls || [],
          readingList: session.readingList || [],
          notes: session.notes || [],
          sitePermissions: session.sitePermissions || [],
          privacyStats: session.privacyStats || get().privacyStats,
          tabGroups: session.tabGroups || [],
          notifications: session.notifications || [],
          customQuickLinks: session.customQuickLinks || [],
          cookies: get().cookies,
          sessionRestored: true,
        });
      }
    } catch {
      // Invalid session data — clear it
      try { localStorage.removeItem('safebrowse-session'); } catch {}
    }
  },

  // Notifications
  addNotification: (notification) => {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    set((state) => ({
      notifications: [{ ...notification, id, timestamp: Date.now(), read: false }, ...state.notifications],
    }));
  },
  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
  clearNotifications: () => set({ notifications: [] }),
  getUnreadNotificationCount: () => {
    return get().notifications.filter((n) => !n.read).length;
  },

  // Web search
  setWebSearchQuery: (query) => set({ webSearchQuery: query }),
  setWebSearchResults: (results) => set({ webSearchResults: results }),
  setWebSearchLoading: (loading) => set({ webSearchLoading: loading }),

  // Custom quick links
  addCustomQuickLink: (link) => {
    const id = `ql-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    set((state) => ({ customQuickLinks: [...state.customQuickLinks, { ...link, id }] }));
  },
  removeCustomQuickLink: (id) =>
    set((state) => ({ customQuickLinks: state.customQuickLinks.filter((l) => l.id !== id) })),

  // Cookies
  addCookie: (cookie) => {
    const id = `cookie-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    set((state) => ({ cookies: [...state.cookies, { ...cookie, id }] }));
  },
  removeCookie: (id) =>
    set((state) => ({ cookies: state.cookies.filter((c) => c.id !== id) })),
  updateCookie: (id, updates) =>
    set((state) => ({
      cookies: state.cookies.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),
  clearCookiesForDomain: (domain) =>
    set((state) => ({ cookies: state.cookies.filter((c) => c.domain !== domain) })),
  clearAllCookies: () => set({ cookies: [] }),

  // Network requests
  addNetworkRequest: (request) => {
    const id = `net-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    set((state) => {
      const newRequests = [...state.networkRequests, { ...request, id }];
      // Keep max 100 items (FIFO)
      if (newRequests.length > 100) {
        return { networkRequests: newRequests.slice(-100) };
      }
      return { networkRequests: newRequests };
    });
  },
  clearNetworkRequests: () => set({ networkRequests: [] }),
  getRequestsForTab: (tabId) => {
    return get().networkRequests.filter((r) => r.tabId === tabId);
  },

  // Browsing stats
  incrementPagesVisited: () =>
    set((state) => ({
      browsingStats: { ...state.browsingStats, pagesVisited: state.browsingStats.pagesVisited + 1 },
    })),

  incrementSearchesMade: () =>
    set((state) => ({
      browsingStats: { ...state.browsingStats, searchesMade: state.browsingStats.searchesMade + 1 },
    })),

  addTimeSpent: (seconds) =>
    set((state) => ({
      browsingStats: { ...state.browsingStats, timeSpent: state.browsingStats.timeSpent + seconds },
    })),

  addDomainVisit: (domain) =>
    set((state) => {
      const existing = state.browsingStats.topDomains.find((d) => d.domain === domain);
      let newTopDomains;
      if (existing) {
        newTopDomains = state.browsingStats.topDomains
          .map((d) => (d.domain === domain ? { ...d, visits: d.visits + 1 } : d))
          .sort((a, b) => b.visits - a.visits);
      } else {
        newTopDomains = [...state.browsingStats.topDomains, { domain, visits: 1 }]
          .sort((a, b) => b.visits - a.visits)
          .slice(0, 5);
      }
      return { browsingStats: { ...state.browsingStats, topDomains: newTopDomains } };
    }),

  // Autofill
  openAutofillPopup: (popup) =>
    set({ autofillPopup: { ...popup, isOpen: true } }),
  closeAutofillPopup: () =>
    set({ autofillPopup: { isOpen: false, x: 0, y: 0, domain: '', fieldId: '', fieldType: 'username' } }),

  // Tab thumbnails
  setTabThumbnail: (thumbnail) =>
    set((state) => {
      const existing = state.tabThumbnails.findIndex(t => t.tabId === thumbnail.tabId);
      if (existing >= 0) {
        const updated = [...state.tabThumbnails];
        updated[existing] = thumbnail;
        return { tabThumbnails: updated };
      }
      return { tabThumbnails: [...state.tabThumbnails, thumbnail] };
    }),
}));
