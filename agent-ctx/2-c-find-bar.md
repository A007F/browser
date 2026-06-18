# Task 2-c: Find Bar Component

## Task
Create `/home/z/my-project/src/components/browser/find-bar.tsx` - a Find on Page (Ctrl+F) search bar for SafeBrowse browser.

## Work Done
- Created the `FindBar` component at `/home/z/my-project/src/components/browser/find-bar.tsx`
- Features implemented:
  - Floating bar positioned absolutely at top-left (appears top-right in RTL layout)
  - Dark theme: `bg-[#16213e]`, `ring-1 ring-white/10`, `rounded-xl`
  - Layout: Search input (LTR) | Match counter | Separator | Prev (ChevronUp) | Next (ChevronDown) | Separator | Close (X)
  - Input: `bg-[#0f3460]`, `text-sm`, placeholder "بحث في الصفحة..."
  - Auto-focus when `find.isOpen` becomes true
  - Keyboard shortcuts: Enter = next match, Shift+Enter = prev match, Escape = close
  - Red text "0/0" when no matches found
  - Smooth slide-down animation using framer-motion AnimatePresence
  - Icons imported from lucide-react: X, ChevronUp, ChevronDown, Search
  - 'use client' directive
  - Uses `useBrowserStore` from `@/lib/browser-store` with `find`, `setFind`, `closeFind`, `nextMatch`, `prevMatch`
  - No new API routes or store files created
  - Compact and polished design consistent with existing dark theme patterns

## Lint
- All lint checks pass

## Dev Server
- Running successfully on port 3000
