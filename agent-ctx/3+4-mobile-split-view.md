# Task 3+4: Enhanced Mobile Experience & Resizable Split View

## Agent: Enhanced mobile & split view

## Work Summary

### Part A: Enhanced Mobile Experience

**address-bar.tsx changes:**
- On mobile (sm and below), most action buttons hidden via `hidden sm:block` Tailwind classes
- Only visible on mobile: back, forward, refresh, bookmark, theme toggle, and new "MoreVertical" menu button
- Mobile "more" dropdown with 17 items: screenshot, chat, privacy, bookmarks, reading list, notes, passwords, permissions, media, history, downloads, split view, shortcuts, settings, notifications, web search, command palette
- Navigation buttons smaller on mobile (w-3.5 h-3.5 → sm:w-4 sm:h-4, p-1 → sm:p-1.5)
- URL bar takes more horizontal space (tighter gaps, smaller padding, smaller text on mobile)
- Secondary indicators hidden on mobile (security indicator, proxy, reader mode, zoom, home button, incognito label)
- Outside-click dismiss for more menu

**tab-bar.tsx changes:**
- Mobile: tabs show only icon + close button (title text hidden with `hidden sm:block`)
- Group chips and group-add buttons hidden on mobile (`hidden sm:flex`)
- Close button always visible on mobile (opacity-70) vs desktop (hover-only)
- New tab and incognito buttons smaller on mobile
- Active tab indicator adjusted for compact mobile layout

### Part B: Resizable Split View

**content-area.tsx changes:**
- New `ResizableSplitView` component replaces fixed 50/50 split
- Split ratio in useState (default 50%), constrained 20-80%
- 4px draggable divider with cursor-col-resize
- Hover highlight (teal-500/40), active/dragging highlight (teal-500/60)
- 5-dot visual grip indicator visible on hover/drag
- Proper mouse event handling: mousemove + mouseup in useEffect with cleanup
- Body cursor and user-select managed during drag to prevent jank
- Wider invisible hit area (-1.5px each side) for easier grabbing

## Files Modified
- `/home/z/my-project/src/components/browser/address-bar.tsx`
- `/home/z/my-project/src/components/browser/tab-bar.tsx`
- `/home/z/my-project/src/components/browser/content-area.tsx`

## Status: Complete ✅
- Lint passes with zero errors
- Dev server compiling successfully
