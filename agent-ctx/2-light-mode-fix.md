# Task 2: Fix hardcoded dark colors in sidebar panels

## Agent: light-mode-fix

## Summary
Fixed 6 sidebar panel components that used hardcoded dark-mode colors, replacing them with CSS variables for proper light/dark theme support.

## Files Modified
1. `src/components/browser/passwords-panel.tsx` - All hardcoded colors replaced with CSS variables
2. `src/components/browser/media-panel.tsx` - All hardcoded colors replaced with CSS variables
3. `src/components/browser/web-search-panel.tsx` - All hardcoded colors replaced with CSS variables
4. `src/components/browser/reading-list-panel.tsx` - All hardcoded colors replaced with CSS variables
5. `src/components/browser/notes-panel.tsx` - All hardcoded colors replaced with CSS variables
6. `src/components/browser/permissions-panel.tsx` - All hardcoded colors replaced with CSS variables

## Files Already Correct (no changes needed)
- `cookies-panel.tsx` - Already uses CSS variables
- `network-panel.tsx` - Already uses CSS variables
- `stats-panel.tsx` - Already uses CSS variables
- `notifications-panel.tsx` - Already uses CSS variables
- `downloads-panel.tsx` - Already uses CSS variables

## Files Skipped (per instructions)
- `new-tab-page.tsx` - Already has isDarkTheme handling
- `browser-app.tsx` - Per instructions
- `content-area.tsx` - Per instructions
- `settings-panel.tsx` - Already uses CSS variables

## Replacement Pattern Applied
- `bg-[#0a0a1a]` → `bg-[var(--browser-bg-primary)]`
- `bg-[#0f1b2e]` → `bg-[var(--browser-bg-secondary)]`
- `bg-[#16213e]` → `bg-[var(--browser-bg-tertiary)]`
- `text-white` (body text) → `text-[var(--browser-text-primary)]`
- `text-gray-300` → `text-[var(--browser-text-secondary)]`
- `text-gray-400` → `text-[var(--browser-text-muted)]` or `text-[var(--browser-text-secondary)]`
- `text-gray-500` → `text-[var(--browser-text-muted)]`
- `text-gray-600` → `text-[var(--browser-text-muted)]`
- `border-white/5` → `border-[var(--browser-border)]`
- `ring-white/5` → `ring-[var(--browser-border)]`
- `ring-white/10` → `ring-[var(--browser-border)]`
- `hover:bg-white/10` → `hover:bg-[var(--browser-bg-tertiary)]/50`
- `hover:text-white` → `hover:text-[var(--browser-text-primary)]`
- `placeholder:text-gray-600` → `placeholder:text-[var(--browser-text-muted)]`
- `placeholder:text-gray-500` → `placeholder:text-[var(--browser-text-muted)]`
- `text-teal-400` (icons/accents) → `text-[var(--browser-accent)]`
- `bg-teal-500/20` → `bg-[var(--browser-accent-dim)]`
- `bg-teal-500` (buttons) → `bg-[var(--browser-accent)]`
- `bg-gray-700` → `bg-[var(--browser-bg-tertiary)]`

## Verification
- `bun run lint` passes with zero errors
- Zero remaining hardcoded hex colors in the 6 fixed files
