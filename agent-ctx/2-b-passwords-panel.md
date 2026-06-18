# Task 2-b: Passwords Panel Component

## Summary
Created `/home/z/my-project/src/components/browser/passwords-panel.tsx` - a Password Vault panel for the SafeBrowse browser sidebar.

## What was done

1. **Created `passwords-panel.tsx`** with full RTL Arabic UI, dark theme matching existing panels:
   - **Header**: KeyRound icon, title "خزنة كلمات المرور", add button, close button
   - **Add password form** (animated expand/collapse with AnimatePresence):
     - Site input (dir="ltr"), Username input (dir="ltr"), Password input with Eye/EyeOff toggle
     - Generate password button (RefreshCw icon, generates random 16-char password)
     - Strength indicator bar (weak/red, medium/yellow, strong/emerald)
     - Save button (disabled until all fields filled)
   - **Password list items**:
     - Globe icon placeholder for favicon, site name, username, Shield strength icon
     - Click to expand showing details
     - Hidden password with eye toggle to reveal
     - Copy buttons for username and password (with Check icon feedback)
     - Password strength bar in expanded view
     - Delete button with Arabic label
     - Date display
   - **Empty state**: KeyRound icon with "لا توجد كلمات مرور محفوظة"
   - **Footer**: Password count + encrypted badge

2. **Helper functions**:
   - `generatePassword()`: Generates 16-char random password with mixed chars and specials
   - `getPasswordStrength()`: Calculates strength based on length, uppercase, lowercase, numbers, special chars

3. **Updated `sidebar.tsx`**: Added PasswordsPanel import and rendering for `sidebarPanel === 'passwords'`

## Store Integration
- Uses `useBrowserStore` from `@/lib/browser-store`
- Consumes: `passwords`, `addPassword`, `removePassword`, `closeSidebar`
- All PasswordEntry fields used (id, site, username, password, createdAt)

## Lint
All lint checks pass.
