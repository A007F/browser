# Task 4-c: Notes Panel Component

## Task
Create `/home/z/my-project/src/components/browser/notes-panel.tsx` - a Notes sidebar panel for the SafeBrowse privacy browser.

## Work Completed

### Created `src/components/browser/notes-panel.tsx`

**Component**: `NotesPanel` (exported)

**Store Integration**: Uses `useBrowserStore` from `@/lib/browser-store`:
- `notes`, `addNote`, `updateNote`, `removeNote` — CRUD for notes
- `activeTabId`, `tabs` — to get current tab URL for linking
- `closeSidebar` — close the sidebar panel
- `addToast` — feedback on save/delete/link actions

**Features**:
1. **Header**: StickyNote icon (amber-400), title "الملاحظات", add button (Plus), close button (X)
2. **New Note button**: When notes exist, shows a full-width "ملاحظة جديدة" button with Plus icon; when empty, button is in the empty state
3. **Note List** (display mode):
   - First 60 chars of content as preview with "..." if truncated
   - Globe icon + domain name if note has a URL
   - Relative timestamp (الآن, منذ X دقيقة/ساعة/يوم, or date)
   - Edit3 icon appears on hover
   - Delete button (Trash2) on hover
   - Click to enter edit mode
4. **Editing Mode**:
   - Full textarea (bg-[#16213e], min-h-24, text-sm) with RTL direction
   - "ربط بالصفحة الحالية" button with Link2 icon — links note to current tab URL (only if activeTab has URL and note isn't already linked)
   - If note already has URL, shows domain badge
   - Save button (Save icon) + Delete button (Trash2 icon)
   - Ctrl+Enter to save, Escape to close/save
   - Save on blur (with 150ms delay for button clicks)
   - Empty notes are auto-removed on save
5. **Empty State**: StickyNote icon + "لا توجد ملاحظات" + create button
6. **Footer**: Count of notes with StickyNote icon

**Animations**: framer-motion AnimatePresence for:
- Empty state fade in/out
- Note items slide in/out with stagger
- Layout animations for smooth transitions

**Icons imported**: X, StickyNote, Plus, Trash2, Globe, Save, Link2, Edit3

**Color scheme**: Matches existing panels — bg-[#0f1b2e], bg-[#16213e], ring-white/5, teal accent, amber for StickyNote

**Lint**: ✅ All checks pass
