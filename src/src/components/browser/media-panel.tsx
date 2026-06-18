'use client';

import { useRef, useEffect } from 'react';
import { useBrowserStore, type MediaItem } from '@/lib/browser-store';
import {
  X,
  Music,
  Video,
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const typeIcons = {
  audio: Music,
  video: Video,
};

const typeColors = {
  audio: 'text-amber-400',
  video: 'text-purple-400',
};

const demoItems: MediaItem[] = [
  {
    id: 'media-1',
    tabId: '',
    title: 'موسيقى هادئة',
    url: 'https://example.com/music.mp3',
    type: 'audio',
    isPlaying: false,
    duration: 245,
    currentTime: 83,
    volume: 75,
  },
  {
    id: 'media-2',
    tabId: '',
    title: 'فيديو تعليمي',
    url: 'https://example.com/video.mp4',
    type: 'video',
    isPlaying: true,
    duration: 612,
    currentTime: 245,
    volume: 100,
  },
];

export function MediaPanel() {
  const {
    closeSidebar,
    mediaItems,
    addMediaItem,
    updateMediaItem,
    removeMediaItem,
  } = useBrowserStore();

  const demoAddedRef = useRef(false);

  useEffect(() => {
    if (!demoAddedRef.current && mediaItems.length === 0) {
      demoAddedRef.current = true;
      demoItems.forEach((item) => addMediaItem(item));
    }
  }, [mediaItems.length, addMediaItem]);

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">مشغل الوسائط</h2>
          {mediaItems.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] text-[10px] font-medium">
              {mediaItems.length}
            </span>
          )}
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {mediaItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-[var(--browser-bg-tertiary)]/50 flex items-center justify-center mx-auto mb-3">
              <Music className="w-8 h-8 text-[var(--browser-text-muted)]" />
            </div>
            <p className="text-xs text-[var(--browser-text-muted)]">لا توجد وسائط قيد التشغيل</p>
            <p className="text-[10px] text-[var(--browser-text-muted)] mt-1">
              سيتم عرض عناصر الوسائط هنا عند تشغيلها
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {mediaItems.map((item, index) => {
              const Icon = typeIcons[item.type];
              const colorClass = typeColors[item.type];
              const progressPercent = item.duration > 0 ? (item.currentTime / item.duration) * 100 : 0;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.03 }}
                  className="bg-[var(--browser-bg-tertiary)]/30 rounded-xl p-3 ring-1 ring-[var(--browser-border)] mb-3"
                >
                  {/* Top row: icon + title + url */}
                  <div className="flex items-start gap-2.5 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--browser-bg-primary)] flex items-center justify-center flex-shrink-0">
                      <Icon className={`w-4 h-4 ${colorClass}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[var(--browser-text-secondary)] truncate">{item.title}</div>
                      <div className="text-[10px] text-[var(--browser-text-muted)] truncate">{item.url}</div>
                    </div>
                    <button
                      className="p-1 rounded text-[var(--browser-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors flex-shrink-0"
                      onClick={() => removeMediaItem(item.id)}
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-[var(--browser-bg-primary)] rounded-full h-1 mb-2">
                    <div
                      className="h-1 bg-[var(--browser-accent)] rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  {/* Time display */}
                  <div className="flex items-center justify-between text-[10px] text-[var(--browser-text-muted)] mb-3 tabular-nums">
                    <span>{formatTime(item.currentTime)}</span>
                    <span>{formatTime(item.duration)}</span>
                  </div>

                  {/* Controls row */}
                  <div className="flex items-center gap-2">
                    <button
                      className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
                      onClick={() =>
                        updateMediaItem(item.id, {
                          currentTime: Math.max(0, item.currentTime - 10),
                        })
                      }
                      title="رجوع"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>

                    <button
                      className="p-1.5 rounded-full bg-[var(--browser-accent-dim)] text-[var(--browser-accent)] hover:bg-[var(--browser-accent-dim)]/80 transition-colors"
                      onClick={() =>
                        updateMediaItem(item.id, { isPlaying: !item.isPlaying })
                      }
                      title={item.isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                    >
                      {item.isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      className="p-1 rounded text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
                      onClick={() =>
                        updateMediaItem(item.id, {
                          currentTime: Math.min(item.duration, item.currentTime + 10),
                        })
                      }
                      title="تقديم"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>

                    {/* Volume */}
                    <div className="flex items-center gap-1.5 flex-1 mr-1">
                      {item.volume > 0 ? (
                        <Volume2 className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-[var(--browser-text-muted)] flex-shrink-0" />
                      )}
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={item.volume}
                        onChange={(e) =>
                          updateMediaItem(item.id, {
                            volume: Number(e.target.value),
                          })
                        }
                        className="w-full h-1 accent-[var(--browser-accent)] cursor-pointer"
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
