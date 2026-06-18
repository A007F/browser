# Task 1 - Upgrade Agent

## Task
Upgrade the browser store and make proxy mode the default for better browsing.

## Changes Made

### 1. `/home/z/my-project/src/lib/browser-store.ts`
- Changed `proxyMode: false` → `proxyMode: true` in default settings
- Added `bookmarkedUrls: string[]` state (initialized as empty array)
- Added `toggleBookmarkedUrl(url: string)` action — toggles URL in bookmarkedUrls array
- Added `setBookmarkedUrls(urls: string[])` action — bulk sets bookmarkedUrls
- Added `'downloads'` to sidebarPanel union type
- Updated `navigateTo` to set tab's `proxyMode` from `state.settings.proxyMode`
- Fixed `removeTab` to select last tab (not first) when active tab is removed

### 2. `/home/z/my-project/src/app/api/proxy/route.ts`
- Increased fetch timeout from 15s to 20s
- Strips X-Frame-Options meta tags from HTML
- Strips Content-Security-Policy meta tags that block framing
- Injects navigation interceptor script that:
  - Intercepts `<a>` link clicks and sends `{ type: 'navigate', url }` via postMessage
  - Intercepts GET form submissions and sends `{ type: 'navigate', url }` via postMessage
  - Observes document title changes and sends `{ type: 'title', title }` via postMessage

### 3. `/home/z/my-project/src/components/browser/content-area.tsx`
- Added `navigateTo` from store
- Added postMessage listener useEffect that handles:
  - `navigate` events → calls `navigateTo(activeTabId, url)`
  - `title` events → calls `updateTab(activeTabId, { title })`

## Verification
- `bun run lint` passes with no errors
- Dev server running successfully on port 3000
