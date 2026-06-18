'use client';

import { useBrowserStore, type DownloadItem } from '@/lib/browser-store';
import {
  X,
  Download,
  FileText,
  Image,
  File,
  CheckCircle2,
  Clock,
  AlertCircle,
  Pause,
  Play,
  Trash2,
  Film,
  Music,
  FolderOpen,
  RotateCw,
  ArrowDown,
  Inbox,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useCallback } from 'react';

// File type icon mapping
const typeIcons: Record<DownloadItem['type'], typeof FileText> = {
  document: FileText,
  image: Image,
  video: Film,
  audio: Music,
  file: File,
};

// File type color mapping (background + text + progress bar)
const typeColorConfig: Record<DownloadItem['type'], { bg: string; text: string; bar: string; barBg: string }> = {
  document: {
    bg: 'bg-blue-500/15',
    text: 'text-blue-400',
    bar: 'bg-blue-500',
    barBg: 'bg-blue-500/20',
  },
  image: {
    bg: 'bg-purple-500/15',
    text: 'text-purple-400',
    bar: 'bg-purple-500',
    barBg: 'bg-purple-500/20',
  },
  video: {
    bg: 'bg-rose-500/15',
    text: 'text-rose-400',
    bar: 'bg-rose-500',
    barBg: 'bg-rose-500/20',
  },
  audio: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    bar: 'bg-amber-500',
    barBg: 'bg-amber-500/20',
  },
  file: {
    bg: 'bg-gray-500/15',
    text: 'text-gray-400',
    bar: 'bg-gray-500',
    barBg: 'bg-gray-500/20',
  },
};

// Status badge configuration
const statusConfig: Record<DownloadItem['status'], { icon: typeof CheckCircle2; label: string; color: string; pulse?: boolean }> = {
  downloading: { icon: Clock, label: 'جارٍ التنزيل', color: 'text-[var(--browser-accent)]', pulse: true },
  completed: { icon: CheckCircle2, label: 'مكتمل', color: 'text-emerald-400' },
  failed: { icon: AlertCircle, label: 'فشل', color: 'text-red-400' },
  paused: { icon: Pause, label: 'متوقف', color: 'text-amber-400' },
};

// Parse size string to number (MB)
function parseSizeMB(size: string): number {
  const match = size.match(/([\d.]+)\s*(MB|KB|GB|B)/i);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  if (unit === 'GB') return val * 1024;
  if (unit === 'MB') return val;
  if (unit === 'KB') return val / 1024;
  if (unit === 'B') return val / (1024 * 1024);
  return 0;
}

// Format size in MB
function formatSizeMB(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${(mb * 1024).toFixed(0)} KB`;
}

// Simulated speed generator (realistic pattern: fast start, slow middle, fast end)
function getSimulatedSpeed(progress: number): number {
  if (progress < 20) return 3.2 + Math.random() * 2.0; // fast start: 3.2-5.2 MB/s
  if (progress < 60) return 1.5 + Math.random() * 1.0; // slow middle: 1.5-2.5 MB/s
  if (progress < 85) return 2.0 + Math.random() * 1.5; // picking up: 2.0-3.5 MB/s
  return 4.0 + Math.random() * 2.0; // fast end: 4.0-6.0 MB/s
}

function getDownloadType(url: string): DownloadItem['type'] {
  const ext = url.split('.').pop()?.toLowerCase() || '';
  if (['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'pptx', 'csv'].includes(ext)) return 'document';
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp'].includes(ext)) return 'image';
  if (['mp4', 'webm', 'avi', 'mov', 'mkv'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) return 'audio';
  return 'file';
}

function getFileName(url: string): string {
  try {
    const path = new URL(url).pathname;
    const parts = path.split('/');
    const name = parts[parts.length - 1] || 'download';
    return decodeURIComponent(name);
  } catch {
    return url.split('/').pop() || 'download';
  }
}

export function DownloadsPanel() {
  const {
    closeSidebar,
    downloads,
    removeDownload,
    updateDownload,
    clearCompletedDownloads,
    addToast,
  } = useBrowserStore();

  // Track active download intervals for progress simulation
  const intervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
  const speedsRef = useRef<Map<string, { current: number; downloaded: number }>>(new Map());

  // Progress simulation for downloading items
  useEffect(() => {
    const downloadingItems = downloads.filter(d => d.status === 'downloading');
    const currentIds = new Set(downloadingItems.map(d => d.id));

    // Clear intervals for items that are no longer downloading
    intervalsRef.current.forEach((interval, id) => {
      if (!currentIds.has(id)) {
        clearInterval(interval);
        intervalsRef.current.delete(id);
        speedsRef.current.delete(id);
      }
    });

    // Set up intervals for new downloading items
    for (const item of downloadingItems) {
      if (!intervalsRef.current.has(item.id)) {
        const totalSizeMB = parseSizeMB(item.size);
        speedsRef.current.set(item.id, {
          current: getSimulatedSpeed(item.progress),
          downloaded: (item.progress / 100) * totalSizeMB,
        });

        const interval = setInterval(() => {
          const state = useBrowserStore.getState();
          const dl = state.downloads.find(d => d.id === item.id);

          if (!dl || dl.status !== 'downloading') {
            clearInterval(interval);
            intervalsRef.current.delete(item.id);
            speedsRef.current.delete(item.id);
            return;
          }

          const speed = getSimulatedSpeed(dl.progress);
          const totalMB = parseSizeMB(dl.size);
          const incrementMB = (speed * 0.5) / 1024; // 500ms interval
          const newDownloaded = (speedsRef.current.get(item.id)?.downloaded ?? (dl.progress / 100) * totalMB) + incrementMB;
          speedsRef.current.set(item.id, { current: speed, downloaded: newDownloaded });

          let newProgress = totalMB > 0 ? (newDownloaded / totalMB) * 100 : dl.progress + Math.random() * 3;
          newProgress = Math.min(newProgress, 100);

          if (newProgress >= 100) {
            state.updateDownload(item.id, { progress: 100, status: 'completed' });
            clearInterval(interval);
            intervalsRef.current.delete(item.id);
            speedsRef.current.delete(item.id);
          } else {
            state.updateDownload(item.id, { progress: Math.round(newProgress) });
          }
        }, 500);

        intervalsRef.current.set(item.id, interval);
      }
    }

    return () => {
      // Cleanup on unmount
      intervalsRef.current.forEach((interval) => clearInterval(interval));
    };
  }, [downloads]);

  // Computed stats
  const totalCount = downloads.length;
  const activeCount = downloads.filter(d => d.status === 'downloading').length;
  const completedDownloads = downloads.filter(d => d.status === 'completed');
  const totalCompletedSize = completedDownloads.reduce((sum, d) => sum + parseSizeMB(d.size), 0);

  // Get simulated speed for a download item
  const getSpeed = useCallback((id: string): number => {
    return speedsRef.current.get(id)?.current ?? 0;
  }, []);

  // Get downloaded size for a download item
  const getDownloadedSize = useCallback((item: DownloadItem): string => {
    const totalMB = parseSizeMB(item.size);
    if (totalMB <= 0) return '—';
    const downloaded = (item.progress / 100) * totalMB;
    return `${formatSizeMB(downloaded)} / ${item.size}`;
  }, []);

  // Estimate remaining time
  const getRemainingTime = useCallback((item: DownloadItem): string => {
    const totalMB = parseSizeMB(item.size);
    if (totalMB <= 0) return '—';
    const speed = getSpeed(item.id);
    if (speed <= 0) return '—';
    const remainingMB = totalMB * (1 - item.progress / 100);
    const remainingSeconds = (remainingMB * 1024) / speed; // speed in MB/s → KB/s conversion
    if (remainingSeconds < 60) return `${Math.ceil(remainingSeconds)} ثانية متبقية`;
    if (remainingSeconds < 3600) return `${Math.ceil(remainingSeconds / 60)} دقيقة متبقية`;
    return `${Math.ceil(remainingSeconds / 3600)} ساعة متبقية`;
  }, [getSpeed]);

  // Handle pause/resume
  const handlePauseResume = (item: DownloadItem) => {
    if (item.status === 'downloading') {
      updateDownload(item.id, { status: 'paused' });
    } else if (item.status === 'paused') {
      updateDownload(item.id, { status: 'downloading' });
    }
  };

  // Handle retry
  const handleRetry = (item: DownloadItem) => {
    updateDownload(item.id, { status: 'downloading', progress: 0 });
  };

  // Handle open folder
  const handleOpenFolder = (item: DownloadItem) => {
    addToast({ type: 'info', title: 'فتح المجلد', description: item.name });
  };

  // Handle download file
  const handleDownloadFile = async (download: DownloadItem) => {
    try {
      const response = await fetch('/api/download?url=' + encodeURIComponent(download.url));
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = download.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast({ type: 'success', title: `تم تنزيل ${download.name}` });
    } catch {
      addToast({ type: 'error', title: 'فشل التنزيل', description: 'لا يمكن تنزيل الملف' });
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">التنزيلات</h2>
          {activeCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-[10px] font-medium">
              {activeCount} نشط
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {completedDownloads.length > 0 && (
            <button
              className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
              onClick={clearCompletedDownloads}
              title="مسح المكتملة"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
            onClick={closeSidebar}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Header */}
      {totalCount > 0 && (
        <div className="px-4 py-3 border-b border-[var(--browser-border)] bg-[var(--browser-bg-tertiary)]/30">
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className="text-lg font-bold text-[var(--browser-text-primary)] tabular-nums">{totalCount}</div>
              <div className="text-[10px] text-[var(--browser-text-muted)]">إجمالي</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-[var(--browser-accent)] tabular-nums">{activeCount}</div>
              <div className="text-[10px] text-[var(--browser-text-muted)]">نشط</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-emerald-400 tabular-nums">{formatSizeMB(totalCompletedSize)}</div>
              <div className="text-[10px] text-[var(--browser-text-muted)]">مكتمل</div>
            </div>
          </div>
          {activeCount > 0 && (
            <div className="mt-2 flex items-center gap-1.5 justify-center">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-[var(--browser-accent)]" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--browser-accent)]" />
              </span>
              <span className="text-[10px] text-[var(--browser-text-muted)]">جارٍ تنزيل {activeCount} ملف{activeCount > 2 ? 'ات' : activeCount > 1 ? 'ين' : ''}</span>
            </div>
          )}
        </div>
      )}

      {/* Download List */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {downloads.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 px-4"
          >
            <div className="w-20 h-20 rounded-2xl bg-[var(--browser-bg-tertiary)]/50 flex items-center justify-center mx-auto mb-4 ring-1 ring-[var(--browser-border)]">
              <Inbox className="w-10 h-10 text-[var(--browser-text-muted)]" />
            </div>
            <p className="text-sm font-medium text-[var(--browser-text-secondary)] mb-1">لا توجد تنزيلات</p>
            <p className="text-[11px] text-[var(--browser-text-muted)] mb-3">ستظهر الملفات المنزّلة هنا تلقائياً</p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--browser-bg-tertiary)]/50 ring-1 ring-[var(--browser-border)] text-[10px] text-[var(--browser-text-muted)]">
              <ArrowDown className="w-3 h-3" />
              <span>Ctrl+J لفتح التنزيلات</span>
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            {downloads.map((item, index) => {
              const Icon = typeIcons[item.type];
              const colors = typeColorConfig[item.type];
              const status = statusConfig[item.status];
              const StatusIcon = status.icon;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0, padding: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="group mb-2 rounded-xl bg-[var(--browser-bg-tertiary)]/30 ring-1 ring-[var(--browser-border)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors overflow-hidden"
                >
                  <div className="px-3 py-3">
                    {/* Top row: icon + name + status */}
                    <div className="flex items-start gap-3">
                      {/* File type icon with colored background */}
                      <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-5 h-5 ${colors.text}`} />
                      </div>

                      {/* File info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[var(--browser-text-primary)] truncate">
                            {item.name}
                          </span>
                          {/* Status badge */}
                          <div className={`flex items-center gap-1 flex-shrink-0 text-[10px] font-medium ${status.color}`}>
                            {status.pulse && (
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-[var(--browser-accent)]" />
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--browser-accent)]" />
                              </span>
                            )}
                            <StatusIcon className={`w-3 h-3 ${status.pulse ? 'animate-spin' : ''}`} style={status.pulse ? { animationDuration: '3s' } : undefined} />
                            <span>{status.label}</span>
                          </div>
                        </div>

                        {/* File size / Downloaded info */}
                        <div className="flex items-center gap-1.5 text-[10px] text-[var(--browser-text-muted)] mt-0.5">
                          <span>{item.status === 'downloading' || item.status === 'paused' ? getDownloadedSize(item) : item.size}</span>
                          <span>•</span>
                          <span>{item.date}</span>
                        </div>

                        {/* Progress bar for downloading/paused items */}
                        {(item.status === 'downloading' || item.status === 'paused') && (
                          <div className="mt-2">
                            <div className={`w-full h-1.5 rounded-full ${colors.barBg} overflow-hidden`}>
                              <motion.div
                                className={`h-full rounded-full ${colors.bar} relative`}
                                initial={false}
                                animate={{ width: `${item.progress}%` }}
                                transition={{ duration: 0.3, ease: 'easeOut' }}
                              >
                                {/* Shimmer animation for active downloads */}
                                {item.status === 'downloading' && (
                                  <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                    animate={{ x: ['-100%', '200%'] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                  />
                                )}
                              </motion.div>
                            </div>
                            {/* Speed and time remaining */}
                            {item.status === 'downloading' && (
                              <div className="flex items-center justify-between mt-1 text-[10px] text-[var(--browser-text-muted)]">
                                <span>{getSpeed(item.id).toFixed(1)} ميجابايت/ث</span>
                                <span>{item.progress}%</span>
                                <span>{getRemainingTime(item)}</span>
                              </div>
                            )}
                            {item.status === 'paused' && (
                              <div className="flex items-center justify-between mt-1 text-[10px] text-[var(--browser-text-muted)]">
                                <span>متوقف مؤقتاً</span>
                                <span>{item.progress}%</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Failed reason */}
                        {item.status === 'failed' && (
                          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-red-400/80">
                            <AlertCircle className="w-3 h-3" />
                            <span>فشل الاتصال بالخادم</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action buttons row */}
                  <div className="flex items-center justify-between px-3 py-1.5 border-t border-[var(--browser-border)]/50 bg-[var(--browser-bg-primary)]/20">
                    <div className="flex items-center gap-1">
                      {/* Pause/Resume button for downloading/paused */}
                      {(item.status === 'downloading' || item.status === 'paused') && (
                        <button
                          className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
                          onClick={() => handlePauseResume(item)}
                          title={item.status === 'downloading' ? 'إيقاف مؤقت' : 'استئناف'}
                        >
                          {item.status === 'downloading' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      {/* Retry button for failed */}
                      {item.status === 'failed' && (
                        <button
                          className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-amber-400 hover:bg-amber-400/10 transition-colors"
                          onClick={() => handleRetry(item)}
                          title="إعادة المحاولة"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Open folder button for completed */}
                      {item.status === 'completed' && (
                        <button
                          className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors"
                          onClick={() => handleOpenFolder(item)}
                          title="فتح المجلد"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Download/re-download button for completed */}
                      {item.status === 'completed' && (
                        <button
                          className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)] transition-colors"
                          onClick={() => handleDownloadFile(item)}
                          title="تنزيل الملف"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Delete button */}
                    <button
                      className="p-1.5 rounded-md text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      onClick={() => removeDownload(item.id)}
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Footer */}
      {downloads.length > 0 && (
        <div className="px-4 py-2.5 border-t border-[var(--browser-border)] bg-[var(--browser-bg-tertiary)]/30">
          <div className="flex items-center justify-between text-[10px] text-[var(--browser-text-muted)]">
            <span>{completedDownloads.length} مكتمل</span>
            <span>{totalCount} إجمالي</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Utility function to create a download item from a URL
export function createDownloadFromUrl(url: string): DownloadItem {
  return {
    id: `dl-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    name: getFileName(url),
    url,
    size: '—',
    type: getDownloadType(url),
    status: 'downloading',
    progress: 0,
    date: new Date().toLocaleDateString('ar-SA', { weekday: 'short', day: 'numeric', month: 'short' }),
  };
}
