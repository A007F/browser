# Task 4-d: Add Drag-to-Reorder to TabBar

**Agent**: TabBar Drag-and-Drop Agent
**Status**: Completed

## Work Done

Updated `/home/z/my-project/src/components/browser/tab-bar.tsx` to support drag-to-reorder functionality.

### Changes Made

1. **Added imports**: `useState` and `useCallback` from React for managing drag state
2. **Added store import**: `reorderTabs` from `useBrowserStore` (already existed in store)
3. **Added drag state**:
   - `draggedIndex: number | null` — tracks which tab is being dragged
   - `dropTargetIndex: number | null` — tracks which tab is the current drop target
4. **Added HTML5 drag event handlers**:
   - `handleDragStart`: Sets `draggable={true}`, stores source index in `dataTransfer` and state
   - `handleDragOver`: Prevents default (to allow drop), sets `dropEffect = 'move'`, updates `dropTargetIndex`
   - `handleDragLeave`: Clears `dropTargetIndex`
   - `handleDrop`: Reads source index from `dataTransfer`, calls `reorderTabs(fromIndex, toIndex)`, clears state
   - `handleDragEnd`: Clears both `draggedIndex` and `dropTargetIndex`
5. **Visual feedback**:
   - Dragged tab: `opacity-50`
   - Drop target: `border-l-2 border-teal-400`
   - Non-target tabs: `border-l-2 border-l-transparent` (to prevent layout shift)
6. **All existing functionality preserved**: incognito theming, active indicator animation, close button, add buttons

### Lint
All lint checks pass with no errors.
