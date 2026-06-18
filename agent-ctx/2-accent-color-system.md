# Task 2: Custom Accent Color System

## Summary
Added a custom accent color picker system that allows users to choose from 6 accent colors (teal, emerald, violet, rose, amber, sky) which change the browser's primary accent color throughout the UI.

## Changes Made

### 1. Zustand Store (`src/lib/browser-store.ts`)
- Added `AccentColor` type: `'teal' | 'emerald' | 'violet' | 'rose' | 'amber' | 'sky'`
- Added `accentColor` field to `BrowserSettings` interface with default `'teal'`
- No new actions needed — uses existing `updateSettings`

### 2. CSS Variables (`src/app/globals.css`)
- Added accent color CSS variable overrides for all 6 colors, each with dark/light theme variants
- Uses `[data-accent="X"][data-browser-theme="Y"]` selectors to override `--browser-accent` and `--browser-accent-dim`
- Updated `vpn-pulse` keyframe to use `var(--browser-accent-dim)` instead of hardcoded teal

### 3. Browser App (`src/components/browser/browser-app.tsx`)
- Theme useEffect now also sets `data-accent` attribute on `documentElement`
- Updated info toast colors from hardcoded teal to `var(--browser-accent-dim)` / `var(--browser-accent)`

### 4. Settings Panel (`src/components/browser/settings-panel.tsx`)
- Added `Palette` and `Check` icon imports
- Added `accentColors` array with 6 color definitions (value, Arabic label, dark/light hex values)
- Added accent color picker section after theme mode selector with:
  - 6 color circles with check icon on selected
  - Ring highlight with dynamic color on selection
  - Smooth scale transitions
  - Arabic labels below each circle
- Replaced all hardcoded teal Tailwind classes with CSS variable-based alternatives:
  - Search engine selector, theme mode selector, toggle switches, setting icons
  - Reader mode font/theme selectors
  - About section logo gradient

## Color Mapping
| Color   | Dark Hex  | Light Hex | Arabic Label |
|---------|-----------|-----------|--------------|
| teal    | #14b8a6   | #0d9488   | تركوازي      |
| emerald | #10b981   | #059669   | زمردي        |
| violet  | #8b5cf6   | #7c3aed   | بنفسجي       |
| rose    | #f43f5e   | #e11d48   | وردي         |
| amber   | #f59e0b   | #d97706   | عنبري        |
| sky     | #0ea5e9   | #0284c7   | سماوي        |

## Status
- Lint: ✅ Passing
- Dev Server: ✅ Compiling successfully
