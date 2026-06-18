'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBrowserStore, type ScreenshotState } from '@/lib/browser-store';
import { Camera, X, Monitor, FileText, MousePointer, Download, Copy, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import html2canvas from 'html2canvas-pro';

const captureModes = [
  {
    id: 'visible' as const,
    label: 'المنطقة المرئية',
    description: 'التقاط المنطقة المرئية من الصفحة الحالية',
    icon: Monitor,
  },
  {
    id: 'full' as const,
    label: 'الصفحة كاملة',
    description: 'التقاط الصفحة بالكامل مع التمرير',
    icon: FileText,
  },
  {
    id: 'selection' as const,
    label: 'تحديد منطقة',
    description: 'تحديد منطقة مخصصة لالتقاطها',
    icon: MousePointer,
  },
];

export function ScreenshotTool() {
  const { screenshot, setScreenshot, addToast } = useBrowserStore();
  const [capturing, setCapturing] = useState(false);
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectionRect, setSelectionRect] = useState<{ startX: number; startY: number; endX: number; endY: number } | null>(null);
  const [fullPageImageUrl, setFullPageImageUrl] = useState<string | null>(null);
  const selectionRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (capturedImageUrl && capturedImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(capturedImageUrl);
      }
      if (fullPageImageUrl && fullPageImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(fullPageImageUrl);
      }
    };
  }, [capturedImageUrl, fullPageImageUrl]);

  const captureVisibleArea = useCallback(async () => {
    setCapturing(true);
    try {
      // Try to capture the content area
      const contentArea = document.querySelector('[data-content-area]') || document.querySelector('.flex-1.flex.overflow-hidden');
      let canvas: HTMLCanvasElement;

      if (contentArea) {
        canvas = await html2canvas(contentArea as HTMLElement, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          logging: false,
        });
      } else {
        // Fallback: capture the whole document body
        canvas = await html2canvas(document.body, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          logging: false,
        });
      }

      const dataUrl = canvas.toDataURL('image/png');
      setCapturedImageUrl(dataUrl);
      setCapturing(false);
    } catch (error) {
      console.error('Screenshot capture failed:', error);
      setCapturing(false);
      addToast({ type: 'error', title: 'فشل التقاط الشاشة', description: 'تعذر التقاط محتوى الصفحة' });
    }
  }, [addToast]);

  const captureFullPage = useCallback(async () => {
    setCapturing(true);
    try {
      let canvas: HTMLCanvasElement;

      // Try iframe content first (same-origin via srcdoc)
      const iframe = document.querySelector('iframe');
      if (iframe?.contentDocument?.body) {
        try {
          canvas = await html2canvas(iframe.contentDocument.body, {
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            logging: false,
            windowHeight: iframe.contentDocument.body.scrollHeight,
            height: iframe.contentDocument.body.scrollHeight,
          });
        } catch {
          // Cross-origin, fall back to content area
          const contentArea = document.querySelector('[data-content-area]') || document.querySelector('.flex-1.flex.overflow-hidden');
          canvas = await html2canvas((contentArea || document.body) as HTMLElement, {
            useCORS: true,
            allowTaint: true,
            backgroundColor: null,
            logging: false,
            scrollY: -window.scrollY,
            windowHeight: document.documentElement.scrollHeight,
          });
        }
      } else {
        const contentArea = document.querySelector('[data-content-area]') || document.querySelector('.flex-1.flex.overflow-hidden');
        canvas = await html2canvas((contentArea || document.body) as HTMLElement, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          logging: false,
          scrollY: -window.scrollY,
          windowHeight: document.documentElement.scrollHeight,
        });
      }

      const dataUrl = canvas.toDataURL('image/png');
      setFullPageImageUrl(dataUrl);
      setCapturedImageUrl(dataUrl);
      setCapturing(false);
    } catch (error) {
      console.error('Full page screenshot failed:', error);
      setCapturing(false);
      addToast({ type: 'error', title: 'فشل التقاط الشاشة', description: 'تعذر التقاط الصفحة بالكامل' });
    }
  }, [addToast]);

  const startSelectionMode = useCallback(() => {
    setSelectionMode(true);
    setScreenshot({ mode: 'selection' });
  }, [setScreenshot]);

  const handleSelectionMouseDown = useCallback((e: React.MouseEvent) => {
    if (!selectionMode) return;
    isDraggingRef.current = true;
    setSelectionRect({ startX: e.clientX, startY: e.clientY, endX: e.clientX, endY: e.clientY });
  }, [selectionMode]);

  const handleSelectionMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDraggingRef.current || !selectionRect) return;
    setSelectionRect(prev => prev ? { ...prev, endX: e.clientX, endY: e.clientY } : null);
  }, [selectionRect]);

  const handleSelectionMouseUp = useCallback(async () => {
    if (!isDraggingRef.current || !selectionRect) return;
    isDraggingRef.current = false;

    const x = Math.min(selectionRect.startX, selectionRect.endX);
    const y = Math.min(selectionRect.startY, selectionRect.endY);
    const width = Math.abs(selectionRect.endX - selectionRect.startX);
    const height = Math.abs(selectionRect.endY - selectionRect.startY);

    if (width < 20 || height < 20) {
      setSelectionRect(null);
      return;
    }

    setSelectionMode(false);
    setCapturing(true);

    try {
      // First capture the whole visible area
      const contentArea = document.querySelector('[data-content-area]') || document.querySelector('.flex-1.flex.overflow-hidden');
      let canvas: HTMLCanvasElement;

      if (contentArea) {
        canvas = await html2canvas(contentArea as HTMLElement, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          logging: false,
        });
      } else {
        canvas = await html2canvas(document.body, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: null,
          logging: false,
        });
      }

      // Crop to selection
      const contentRect = (contentArea || document.body).getBoundingClientRect();
      const scaleX = canvas.width / contentRect.width;
      const scaleY = canvas.height / contentRect.height;

      const cropX = (x - contentRect.left) * scaleX;
      const cropY = (y - contentRect.top) * scaleY;
      const cropWidth = width * scaleX;
      const cropHeight = height * scaleY;

      const croppedCanvas = document.createElement('canvas');
      croppedCanvas.width = cropWidth;
      croppedCanvas.height = cropHeight;
      const ctx = croppedCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(canvas, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
      }

      const dataUrl = croppedCanvas.toDataURL('image/png');
      setCapturedImageUrl(dataUrl);
      setSelectionRect(null);
      setCapturing(false);
    } catch (error) {
      console.error('Selection screenshot failed:', error);
      setSelectionRect(null);
      setCapturing(false);
      addToast({ type: 'error', title: 'فشل التقاط المنطقة المحددة' });
    }
  }, [selectionRect, addToast]);

  const handleModeSelect = async (mode: ScreenshotState['mode']) => {
    setScreenshot({ mode });

    if (mode === 'visible') {
      await captureVisibleArea();
    } else if (mode === 'full') {
      await captureFullPage();
    } else if (mode === 'selection') {
      startSelectionMode();
    }
  };

  const handleCopy = async () => {
    if (!capturedImageUrl) return;

    try {
      const response = await fetch(capturedImageUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      addToast({ type: 'success', title: 'تم نسخ لقطة الشاشة إلى الحافظة' });
    } catch {
      // Fallback: try copying as data URL
      try {
        await navigator.clipboard.writeText(capturedImageUrl);
        addToast({ type: 'success', title: 'تم نسخ لقطة الشاشة' });
      } catch {
        addToast({ type: 'error', title: 'فشل نسخ لقطة الشاشة' });
      }
    }
  };

  const handleDownload = () => {
    if (!capturedImageUrl) return;

    const link = document.createElement('a');
    link.href = capturedImageUrl;
    link.download = `screenshot-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast({ type: 'success', title: 'تم تنزيل لقطة الشاشة' });
  };

  const handleClose = () => {
    setScreenshot({ isOpen: false });
    if (capturedImageUrl && capturedImageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(capturedImageUrl);
    }
    setCapturedImageUrl(null);
    setCapturing(false);
    setSelectionMode(false);
    setSelectionRect(null);
    setFullPageImageUrl(null);
  };

  // Selection overlay mode — render full-screen overlay for area selection
  if (selectionMode) {
    return (
      <div
        className="fixed inset-0 z-[80] cursor-crosshair"
        onMouseDown={handleSelectionMouseDown}
        onMouseMove={handleSelectionMouseMove}
        onMouseUp={handleSelectionMouseUp}
        style={{ background: 'rgba(0,0,0,0.3)' }}
      >
        {/* Instructions */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[var(--browser-bg-secondary)] rounded-xl px-4 py-2 shadow-lg ring-1 ring-[var(--browser-border)] z-10">
          <p className="text-xs text-[var(--browser-text-primary)]">اسحب لتحديد المنطقة المطلوب التقاطها</p>
          <button
            className="text-xs text-rose-400 hover:text-rose-300 mt-1"
            onClick={() => {
              setSelectionMode(false);
              setSelectionRect(null);
            }}
          >
            إلغاء
          </button>
        </div>

        {/* Selection rectangle */}
        {selectionRect && (
          <div
            className="absolute border-2 border-teal-400 bg-teal-400/10"
            style={{
              left: Math.min(selectionRect.startX, selectionRect.endX),
              top: Math.min(selectionRect.startY, selectionRect.endY),
              width: Math.abs(selectionRect.endX - selectionRect.startX),
              height: Math.abs(selectionRect.endY - selectionRect.startY),
            }}
          >
            {/* Dimension label */}
            <div className="absolute -top-6 left-0 bg-teal-500 text-white text-[10px] px-1.5 py-0.5 rounded">
              {Math.abs(selectionRect.endX - selectionRect.startX)} × {Math.abs(selectionRect.endY - selectionRect.startY)}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!screenshot.isOpen) return null;

  return (
    <AnimatePresence>
      {screenshot.isOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={handleClose}
          dir="rtl"
        >
          <motion.div
            className="max-w-md w-full mx-4 bg-[var(--browser-bg-secondary)] rounded-2xl ring-1 ring-[var(--browser-border)] shadow-2xl shadow-black/50 overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--browser-border)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
                  <Camera className="w-4 h-4 text-teal-400" />
                </div>
                <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">
                  أداة التقاط الشاشة
                </h2>
              </div>
              <button
                className="p-1.5 rounded-lg text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-white/10 transition-colors"
                onClick={handleClose}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
              {!capturedImageUrl && !capturing && (
                <div className="space-y-3">
                  <p className="text-xs text-[var(--browser-text-secondary)]">
                    اختر طريقة الالتقاط
                  </p>
                  <div className="space-y-2">
                    {captureModes.map((mode) => {
                      const Icon = mode.icon;
                      const isActive = screenshot.mode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl bg-[var(--browser-bg-tertiary)]/30 ring-1 ring-[var(--browser-border)] transition-all hover:bg-[var(--browser-bg-tertiary)]/50 ${
                            isActive ? 'ring-teal-500/50 bg-teal-500/10' : ''
                          }`}
                          onClick={() => handleModeSelect(mode.id)}
                        >
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                              isActive ? 'bg-teal-500/20' : 'bg-white/5'
                            }`}
                          >
                            <Icon
                              className={`w-4.5 h-4.5 ${
                                isActive ? 'text-teal-400' : 'text-[var(--browser-text-muted)]'
                              }`}
                            />
                          </div>
                          <div className="text-right">
                            <p
                              className={`text-xs font-medium ${
                                isActive
                                  ? 'text-teal-400'
                                  : 'text-[var(--browser-text-primary)]'
                              }`}
                            >
                              {mode.label}
                            </p>
                            <p className="text-[11px] text-[var(--browser-text-muted)] mt-0.5">
                              {mode.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {capturing && (
                <div className="flex flex-col items-center justify-center py-8 space-y-3">
                  <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
                  <p className="text-xs text-[var(--browser-text-secondary)]">
                    جارٍ الالتقاط...
                  </p>
                  <p className="text-[10px] text-[var(--browser-text-muted)]">
                    يتم التقاط محتوى الصفحة الحالية
                  </p>
                </div>
              )}

              {capturedImageUrl && !capturing && (
                <div className="space-y-4">
                  {/* Preview area with real image */}
                  <div className="rounded-xl bg-[var(--browser-bg-tertiary)]/30 ring-1 ring-[var(--browser-border)] p-3 space-y-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400" />
                      <p className="text-sm font-medium text-[var(--browser-text-primary)]">
                        تم الالتقاط بنجاح!
                      </p>
                    </div>
                    <div className="w-full max-h-64 rounded-lg overflow-hidden ring-1 ring-[var(--browser-border)] bg-[var(--browser-bg-tertiary)]/50">
                      <img
                        src={capturedImageUrl}
                        alt="لقطة الشاشة"
                        className="w-full h-auto object-contain"
                        style={{ maxHeight: '256px' }}
                      />
                    </div>
                    <p className="text-[10px] text-[var(--browser-text-muted)] text-center">
                      {screenshot.mode === 'visible' && 'المنطقة المرئية'}
                      {screenshot.mode === 'full' && 'الصفحة كاملة'}
                      {screenshot.mode === 'selection' && 'منطقة محددة'}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <button
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--browser-bg-tertiary)]/30 ring-1 ring-[var(--browser-border)] text-xs font-medium text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors"
                      onClick={handleCopy}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      نسخ للحافظة
                    </button>
                    <button
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-teal-500 text-xs font-medium text-white hover:bg-teal-600 transition-colors"
                      onClick={handleDownload}
                    >
                      <Download className="w-3.5 h-3.5" />
                      تنزيل
                    </button>
                  </div>

                  {/* Retake button */}
                  <button
                    className="w-full text-center text-xs text-[var(--browser-text-muted)] hover:text-[var(--browser-text-secondary)] transition-colors py-1"
                    onClick={() => {
                      setCapturedImageUrl(null);
                      setFullPageImageUrl(null);
                      setScreenshot({ mode: screenshot.mode });
                    }}
                  >
                    إعادة الالتقاط
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
