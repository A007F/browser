'use client';

import { useState, useCallback } from 'react';
import { useBrowserStore, type PasswordEntry } from '@/lib/browser-store';
import { decryptPassword } from '@/lib/crypto-utils';
import { getPasswordStrength } from '@/lib/password-strength';
import {
  X,
  KeyRound,
  Plus,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  Check,
  Globe,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function generatePassword(length = 16): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}



function StrengthBar({ password }: { password: string }) {
  const strength = getPasswordStrength(password);
  if (!password) return null;

  const labelColor =
    strength.score <= 1
      ? 'text-red-400'
      : strength.score === 2
        ? 'text-amber-400'
        : 'text-emerald-400';

  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 flex gap-0.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              level <= strength.score ? strength.color : 'bg-[var(--browser-border)]'
            }`}
          />
        ))}
      </div>
      <span className={`text-[10px] font-medium ${labelColor}`}>
        {strength.label}
      </span>
    </div>
  );
}

export function PasswordsPanel() {
  const { passwords, addPassword, removePassword, closeSidebar } = useBrowserStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSite, setNewSite] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [decryptedPasswords, setDecryptedPasswords] = useState<Map<string, string>>(new Map());

  const handleGeneratePassword = useCallback(() => {
    setNewPassword(generatePassword(16));
    setShowNewPassword(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!newSite || !newUsername || !newPassword) return;
    const entry: PasswordEntry = {
      id: `pw-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      site: newSite,
      username: newUsername,
      password: newPassword,
      createdAt: new Date().toISOString(),
    };
    addPassword(entry);
    setNewSite('');
    setNewUsername('');
    setNewPassword('');
    setShowNewPassword(false);
    setShowAddForm(false);
  }, [newSite, newUsername, newPassword, addPassword]);

  const handleDelete = useCallback(
    (id: string) => {
      removePassword(id);
      if (expandedId === id) setExpandedId(null);
      revealedIds.delete(id);
      setRevealedIds(new Set(revealedIds));
    },
    [removePassword, expandedId, revealedIds]
  );

  const copyToClipboard = useCallback(async (text: string, fieldKey: string) => {
    try {
      // If copying a password field, decrypt it first
      let textToCopy = text;
      if (fieldKey.startsWith('pass-')) {
        const decrypted = await decryptPassword(text);
        textToCopy = decrypted || text;
      }
      await navigator.clipboard.writeText(textToCopy);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // fallback
    }
  }, []);

  const toggleReveal = useCallback((id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        // Decrypt password on reveal
        const entry = useBrowserStore.getState().passwords.find(p => p.id === id);
        if (entry) {
          decryptPassword(entry.password).then((decrypted) => {
            if (decrypted) {
              setDecryptedPasswords((prev) => new Map(prev).set(id, decrypted));
            }
          });
        }
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-teal-400" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">خزنة كلمات المرور</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 rounded-md text-teal-400 hover:bg-teal-400/10 transition-colors"
            onClick={() => setShowAddForm(!showAddForm)}
            title="إضافة كلمة مرور"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add password form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-[var(--browser-border)]"
          >
            <div className="p-3 space-y-2.5">
              <div>
                <label className="text-[10px] text-[var(--browser-text-muted)] mb-1 block">الموقع</label>
                <input
                  type="text"
                  placeholder="example.com"
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                  className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-teal-500/50 placeholder:text-[var(--browser-text-muted)]"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-[10px] text-[var(--browser-text-muted)] mb-1 block">اسم المستخدم</label>
                <input
                  type="text"
                  placeholder="user@email.com"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-teal-500/50 placeholder:text-[var(--browser-text-muted)]"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-[10px] text-[var(--browser-text-muted)] mb-1 block">كلمة المرور</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[var(--browser-bg-tertiary)] rounded-lg px-3 py-2 pr-9 text-xs text-[var(--browser-text-primary)] outline-none ring-1 ring-[var(--browser-border)] focus:ring-teal-500/50 placeholder:text-[var(--browser-text-muted)]"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-0.5 text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] transition-colors"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <StrengthBar password={newPassword} />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleGeneratePassword}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--browser-bg-primary)] text-[var(--browser-text-secondary)] text-[11px] hover:text-teal-400 hover:bg-teal-400/10 transition-colors ring-1 ring-[var(--browser-border)]"
                >
                  <RefreshCw className="w-3 h-3" />
                  توليد كلمة مرور
                </button>
                <button
                  onClick={handleSave}
                  disabled={!newSite || !newUsername || !newPassword}
                  className="flex-1 py-2 rounded-lg bg-teal-500/20 text-teal-400 text-[11px] hover:bg-teal-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  حفظ
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Passwords list */}
      <div className="flex-1 overflow-y-auto p-3">
        {passwords.length === 0 ? (
          <div className="text-center py-10">
            <KeyRound className="w-10 h-10 text-[var(--browser-text-muted)] mx-auto mb-3" />
            <p className="text-xs text-[var(--browser-text-muted)]">لا توجد كلمات مرور محفوظة</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">
              احفظ كلمات المرور الخاصة بك للوصول السريع والآمن
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {passwords.map((entry, index) => {
              const isExpanded = expandedId === entry.id;
              const isRevealed = revealedIds.has(entry.id);
              const decryptedPw = decryptedPasswords.get(entry.id) || '';
              const strength = getPasswordStrength(decryptedPw);

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="rounded-lg bg-[var(--browser-bg-tertiary)]/40 ring-1 ring-[var(--browser-border)] overflow-hidden"
                >
                  {/* Main row */}
                  <div
                    className="flex items-center gap-2.5 px-3 py-2.5 cursor-pointer hover:bg-[var(--browser-bg-tertiary)]/60 transition-colors"
                    onClick={() => toggleExpand(entry.id)}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--browser-bg-primary)] flex items-center justify-center flex-shrink-0">
                      <Globe className="w-4 h-4 text-[var(--browser-text-muted)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[var(--browser-text-secondary)] truncate" dir="ltr">
                        {entry.site}
                      </div>
                      <div className="text-[10px] text-[var(--browser-text-muted)] truncate" dir="ltr">
                        {entry.username}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield
                        className={`w-3.5 h-3.5 ${
                          strength.score >= 3
                            ? 'text-emerald-400'
                            : strength.score === 2
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Expanded details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 pb-3 pt-1 space-y-2 border-t border-[var(--browser-border)]">
                          {/* Username row */}
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[var(--browser-text-muted)] w-14 flex-shrink-0">
                              المستخدم
                            </span>
                            <span
                              className="flex-1 text-[11px] text-[var(--browser-text-secondary)] truncate bg-[var(--browser-bg-primary)] rounded px-2 py-1"
                              dir="ltr"
                            >
                              {entry.username}
                            </span>
                            <button
                              className="p-1 rounded text-[var(--browser-text-muted)] hover:text-teal-400 hover:bg-teal-400/10 transition-colors flex-shrink-0"
                              onClick={() => copyToClipboard(entry.username, `user-${entry.id}`)}
                              title="نسخ اسم المستخدم"
                            >
                              {copiedField === `user-${entry.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>

                          {/* Password row */}
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[var(--browser-text-muted)] w-14 flex-shrink-0">
                              كلمة المرور
                            </span>
                            <span
                              className="flex-1 text-[11px] text-[var(--browser-text-secondary)] truncate bg-[var(--browser-bg-primary)] rounded px-2 py-1 font-mono"
                              dir="ltr"
                            >
                              {isRevealed ? (decryptedPw || '••••••••••••') : '••••••••••••'}
                            </span>
                            <button
                              className="p-1 rounded text-[var(--browser-text-muted)] hover:text-teal-400 hover:bg-teal-400/10 transition-colors flex-shrink-0"
                              onClick={() => toggleReveal(entry.id)}
                              title={isRevealed ? 'إخفاء' : 'إظهار'}
                            >
                              {isRevealed ? (
                                <EyeOff className="w-3 h-3" />
                              ) : (
                                <Eye className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              className="p-1 rounded text-[var(--browser-text-muted)] hover:text-teal-400 hover:bg-teal-400/10 transition-colors flex-shrink-0"
                              onClick={() => copyToClipboard(entry.password, `pass-${entry.id}`)}
                              title="نسخ كلمة المرور"
                            >
                              {copiedField === `pass-${entry.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>

                          {/* Strength indicator */}
                          <StrengthBar password={decryptedPw} />

                          {/* Actions */}
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[9px] text-[var(--browser-text-muted)]" dir="ltr">
                              {new Date(entry.createdAt).toLocaleDateString('ar-SA')}
                            </span>
                            <button
                              className="flex items-center gap-1 px-2 py-1 rounded text-[10px] text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
                              onClick={() => handleDelete(entry.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                              حذف
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {passwords.length > 0 && (
        <div className="p-3 border-t border-[var(--browser-border)]">
          <div className="flex items-center justify-between text-[10px] text-[var(--browser-text-muted)]">
            <span>{passwords.length} كلمة مرور محفوظة</span>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-400/60" />
              <span>مشفرة</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
