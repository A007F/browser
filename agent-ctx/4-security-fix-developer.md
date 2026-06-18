# Task 4 - Security Fix Developer

## Summary
Fixed 6 security vulnerabilities in browser-store.ts and content-area.tsx.

## Files Modified
- `/home/z/my-project/src/lib/browser-store.ts`
- `/home/z/my-project/src/components/browser/content-area.tsx`

## Changes Made

### browser-store.ts
1. **addPassword**: Replaced plaintext storage with `'•'.repeat(passwordLength)` placeholder. Encrypted version replaces placeholder async.
2. **updatePassword**: Same placeholder pattern. Previously stored plaintext temporarily.
3. **restoreSession**: Added `sessionDataSchema` Zod validation from `@/lib/input-validation`. Invalid session data is cleared from localStorage.
4. **saveSession**: Removed `cookies: state.cookies` from persisted session data. Cookies are memory-only for security.
5. Added import: `import { sessionDataSchema } from '@/lib/input-validation';`

### content-area.tsx
5. **DOMPurify SSR bypass**: Removed `typeof window !== 'undefined'` conditional. Now always uses `DOMPurify.sanitize()`.
6. **Iframe sandbox**: Removed `allow-popups-to-escape-sandbox` from both iframes. Changed to `sandbox="allow-scripts allow-forms allow-popups"`.

## Verification
- Lint passes with zero errors
- Dev server compiles successfully
