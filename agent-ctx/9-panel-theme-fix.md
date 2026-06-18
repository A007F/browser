# Task 9: Fix remaining panel components theming for light/dark mode support

## Agent: panel-theme-fix

## Work Completed

### Files Modified
1. **bookmarks-panel.tsx** - 17 replacements:
   - bg-[#0f1b2e] → bg-[var(--browser-bg-secondary)]
   - bg-[#16213e] → bg-[var(--browser-bg-tertiary)] (2 inputs)
   - text-white → text-[var(--browser-text-primary)] (header + 2 inputs)
   - text-gray-300 → text-[var(--browser-text-secondary)] (bookmark title)
   - text-gray-400 → text-[var(--browser-text-muted)] (close button)
   - text-gray-500 → text-[var(--browser-text-muted)] (globe icon, action buttons)
   - text-gray-600 → text-[var(--browser-text-muted)] (URL, empty states)
   - border-white/5 → border-[var(--browser-border)] (header + form border)
   - ring-white/5 → ring-[var(--browser-border)] (2 input fields)
   - hover:bg-[#16213e]/50 → hover:bg-[var(--browser-bg-tertiary)] (bookmark row)
   - hover:text-white → hover:text-[var(--browser-text-primary)] (close + external link buttons)
   - hover:bg-white/10 → hover:bg-[var(--browser-bg-tertiary)] (close + external link buttons)

2. **context-menu.tsx** - 4 replacements:
   - bg-[#16213e] → bg-[var(--browser-bg-secondary)]
   - ring-white/10 → ring-[var(--browser-border)]
   - border-white/5 → border-[var(--browser-border)]
   - text-gray-300 → text-[var(--browser-text-secondary)]
   - text-gray-500 → text-[var(--browser-text-muted)]

3. **find-bar.tsx** - 11 replacements:
   - bg-[#16213e] → bg-[var(--browser-bg-secondary)]
   - bg-[#0f3460] → bg-[var(--browser-bg-tertiary)]
   - ring-white/10 → ring-[var(--browser-border)]
   - ring-white/5 → ring-[var(--browser-border)]
   - text-gray-200 → text-[var(--browser-text-primary)]
   - text-gray-400 → text-[var(--browser-text-muted)]
   - text-gray-500 → text-[var(--browser-text-muted)]
   - placeholder:text-gray-500 → placeholder:text-[var(--browser-text-muted)]
   - bg-white/10 → bg-[var(--browser-border)] (separators)
   - hover:text-gray-200 → hover:text-[var(--browser-text-secondary)]
   - hover:bg-white/10 → hover:bg-[var(--browser-bg-tertiary)]
   - Fixed syntax error (missing closing brace on onClick prop)

4. **mobile-bottom-bar.tsx** - 2 replacements:
   - text-gray-600 → text-[var(--browser-text-muted)] (disabled back/forward buttons)

### Preserved Colors
- teal-*, amber-*, red-*, purple-* accent/brand colors left unchanged

### Verification
- `bun run lint` passes with zero errors
