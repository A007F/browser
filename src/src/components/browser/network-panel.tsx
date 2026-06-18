'use client';

import { useBrowserStore, type NetworkRequest } from '@/lib/browser-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Activity,
  Shield,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  Image as ImageIcon,
  Code,
  Type,
  Globe,
  Zap,
  CircleDot,
} from 'lucide-react';
import { useState, useMemo } from 'react';

type MethodFilter = 'ALL' | 'GET' | 'POST';
type TypeFilter = 'all' | 'document' | 'stylesheet' | 'script' | 'image' | 'xhr' | 'font';
type StatusFilter = 'all' | '2xx' | '3xx' | '4xx' | '5xx';

export function NetworkPanel() {
  const { networkRequests, clearNetworkRequests, closeSidebar, activeTabId } = useBrowserStore();

  const [methodFilter, setMethodFilter] = useState<MethodFilter>('ALL');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter requests
  const filteredRequests = useMemo(() => {
    return networkRequests.filter((req) => {
      if (methodFilter !== 'ALL' && req.method !== methodFilter) return false;
      if (typeFilter !== 'all' && req.type !== typeFilter) return false;
      if (statusFilter !== 'all') {
        if (req.blocked) {
          if (statusFilter !== '4xx' && statusFilter !== '5xx') return false;
        } else {
          const s = req.status;
          switch (statusFilter) {
            case '2xx': if (s < 200 || s >= 300) return false; break;
            case '3xx': if (s < 300 || s >= 400) return false; break;
            case '4xx': if (s < 400 || s >= 500) return false; break;
            case '5xx': if (s < 500 || s >= 600) return false; break;
          }
        }
      }
      return true;
    });
  }, [networkRequests, methodFilter, typeFilter, statusFilter]);

  // Stats
  const stats = useMemo(() => {
    const total = filteredRequests.length;
    const totalSize = filteredRequests.reduce((acc, r) => {
      if (r.blocked || r.size === '—' || r.size === '0 B') return acc;
      const match = r.size.match(/([\d.]+)\s*(KB|MB|B)/);
      if (!match) return acc;
      const val = parseFloat(match[1]);
      const unit = match[2];
      if (unit === 'MB') return acc + val * 1024;
      if (unit === 'KB') return acc + val;
      return acc + val / 1024;
    }, 0);
    const blocked = filteredRequests.filter((r) => r.blocked).length;
    const timings = filteredRequests
      .filter((r) => r.endTime && r.startTime && !r.blocked)
      .map((r) => r.endTime! - r.startTime);
    const avgTime = timings.length > 0
      ? Math.round(timings.reduce((a, b) => a + b, 0) / timings.length)
      : 0;

    return { total, totalSize, blocked, avgTime };
  }, [filteredRequests]);

  const formatSize = (kb: number) => {
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    if (kb >= 1) return `${kb.toFixed(1)} KB`;
    return `${(kb * 1024).toFixed(0)} B`;
  };

  const getStatusColor = (status: number, blocked: boolean) => {
    if (blocked) return 'text-[var(--browser-text-muted)]';
    if (status >= 200 && status < 300) return 'text-emerald-400';
    if (status >= 300 && status < 400) return 'text-amber-400';
    if (status >= 400 && status < 500) return 'text-rose-400';
    if (status >= 500) return 'text-red-500';
    return 'text-[var(--browser-text-muted)]';
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-emerald-500/20 text-emerald-400';
      case 'POST': return 'bg-amber-500/20 text-amber-400';
      case 'PUT': return 'bg-sky-500/20 text-sky-400';
      case 'DELETE': return 'bg-rose-500/20 text-rose-400';
      case 'PATCH': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-secondary)]';
    }
  };

  const getTypeIcon = (type: NetworkRequest['type']) => {
    switch (type) {
      case 'document': return <FileText className="w-3 h-3" />;
      case 'stylesheet': return <Type className="w-3 h-3" />;
      case 'script': return <Code className="w-3 h-3" />;
      case 'image': return <ImageIcon className="w-3 h-3" />;
      case 'xhr': return <Zap className="w-3 h-3" />;
      case 'font': return <Type className="w-3 h-3" />;
      default: return <CircleDot className="w-3 h-3" />;
    }
  };

  const getTypeColor = (type: NetworkRequest['type']) => {
    switch (type) {
      case 'document': return 'text-[var(--browser-accent)]';
      case 'stylesheet': return 'text-purple-400';
      case 'script': return 'text-amber-400';
      case 'image': return 'text-emerald-400';
      case 'xhr': return 'text-sky-400';
      case 'font': return 'text-rose-400';
      default: return 'text-[var(--browser-text-muted)]';
    }
  };

  const truncateUrl = (url: string, maxLen: number = 40) => {
    if (url.length <= maxLen) return url;
    try {
      const u = new URL(url);
      const path = u.pathname + u.search;
      if (path.length > maxLen - 3) return '...' + path.slice(-(maxLen - 3));
      return path;
    } catch {
      return url.length > maxLen ? '...' + url.slice(-(maxLen - 3)) : url;
    }
  };

  const getTiming = (req: NetworkRequest) => {
    if (!req.endTime || !req.startTime) return '—';
    const ms = req.endTime - req.startTime;
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  // Simulated headers for expanded view
  const getSimulatedHeaders = (req: NetworkRequest) => {
    const url = req.url;
    let host = '';
    try { host = new URL(url).host; } catch { host = url; }
    return {
      'Host': host,
      'User-Agent': 'SafeBrowse/5.0 (Secure Browser)',
      'Accept': req.type === 'document' ? 'text/html,application/xhtml+xml' :
                req.type === 'stylesheet' ? 'text/css,*/*;q=0.1' :
                req.type === 'script' ? '*/*' :
                req.type === 'image' ? 'image/avif,image/webp,image/*,*/*;q=0.8' :
                req.type === 'xhr' ? 'application/json,*/*' : '*/*',
      'Accept-Language': 'ar,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      ...(req.method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
    };
  };

  const getTimingBreakdown = (req: NetworkRequest) => {
    if (!req.endTime || !req.startTime) return null;
    const total = req.endTime - req.startTime;
    const dns = Math.round(total * 0.05);
    const connect = Math.round(total * 0.1);
    const tls = Math.round(total * 0.08);
    const send = Math.round(total * 0.02);
    const wait = Math.round(total * 0.55);
    const receive = total - dns - connect - tls - send - wait;
    return { dns, connect, tls, send, wait, receive, total };
  };

  return (
    <div className="h-full flex flex-col bg-[var(--browser-bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--browser-border)]">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[var(--browser-accent)]" />
          <h2 className="text-sm font-medium text-[var(--browser-text-primary)]">مراقب الشبكة</h2>
        </div>
        <button
          className="p-1 rounded-md text-[var(--browser-text-muted)] hover:text-[var(--browser-text-primary)] hover:bg-[var(--browser-bg-tertiary)] transition-colors"
          onClick={closeSidebar}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="px-4 pt-3 pb-2 space-y-2">
        {/* Method filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-[var(--browser-text-muted)] w-10 flex-shrink-0">الطريقة</span>
          <div className="flex gap-1">
            {(['ALL', 'GET', 'POST'] as MethodFilter[]).map((m) => (
              <button
                key={m}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                  methodFilter === m
                    ? 'bg-[var(--browser-accent)] text-white'
                    : 'bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-secondary)] hover:text-[var(--browser-text-primary)]'
                }`}
                onClick={() => setMethodFilter(m)}
              >
                {m === 'ALL' ? 'الكل' : m}
              </button>
            ))}
          </div>
        </div>
        {/* Type filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-[var(--browser-text-muted)] w-10 flex-shrink-0">النوع</span>
          <div className="flex gap-1 flex-wrap">
            {([
              { value: 'all', label: 'الكل' },
              { value: 'document', label: 'مستند' },
              { value: 'stylesheet', label: 'CSS' },
              { value: 'script', label: 'JS' },
              { value: 'image', label: 'صورة' },
              { value: 'xhr', label: 'XHR' },
              { value: 'font', label: 'خط' },
            ] as { value: TypeFilter; label: string }[]).map((t) => (
              <button
                key={t.value}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                  typeFilter === t.value
                    ? 'bg-[var(--browser-accent)] text-white'
                    : 'bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-secondary)] hover:text-[var(--browser-text-primary)]'
                }`}
                onClick={() => setTypeFilter(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {/* Status filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-[var(--browser-text-muted)] w-10 flex-shrink-0">الحالة</span>
          <div className="flex gap-1">
            {([
              { value: 'all', label: 'الكل' },
              { value: '2xx', label: '2xx' },
              { value: '3xx', label: '3xx' },
              { value: '4xx', label: '4xx' },
              { value: '5xx', label: '5xx' },
            ] as { value: StatusFilter; label: string }[]).map((s) => (
              <button
                key={s.value}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                  statusFilter === s.value
                    ? 'bg-[var(--browser-accent)] text-white'
                    : 'bg-[var(--browser-bg-tertiary)] text-[var(--browser-text-secondary)] hover:text-[var(--browser-text-primary)]'
                }`}
                onClick={() => setStatusFilter(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="px-4 py-2 border-b border-[var(--browser-border)]">
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-lg p-2 text-center ring-1 ring-[var(--browser-border)]">
            <div className="text-xs font-bold text-[var(--browser-text-primary)] tabular-nums">{stats.total}</div>
            <div className="text-[9px] text-[var(--browser-text-muted)]">طلبات</div>
          </div>
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-lg p-2 text-center ring-1 ring-[var(--browser-border)]">
            <div className="text-xs font-bold text-[var(--browser-text-primary)] tabular-nums">{formatSize(stats.totalSize)}</div>
            <div className="text-[9px] text-[var(--browser-text-muted)]">حجم</div>
          </div>
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-lg p-2 text-center ring-1 ring-[var(--browser-border)]">
            <div className="text-xs font-bold text-rose-400 tabular-nums">{stats.blocked}</div>
            <div className="text-[9px] text-[var(--browser-text-muted)]">محظور</div>
          </div>
          <div className="bg-[var(--browser-bg-tertiary)]/50 rounded-lg p-2 text-center ring-1 ring-[var(--browser-border)]">
            <div className="text-xs font-bold text-[var(--browser-text-primary)] tabular-nums">
              {stats.avgTime > 0 ? `${stats.avgTime}ms` : '—'}
            </div>
            <div className="text-[9px] text-[var(--browser-text-muted)]">متوسط</div>
          </div>
        </div>
      </div>

      {/* Request List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <AnimatePresence initial={false}>
          {filteredRequests.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-[var(--browser-text-muted)]"
            >
              <Globe className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-xs">لا توجد طلبات شبكة</p>
              <p className="text-[10px] mt-1 opacity-60">ابدأ بتصفح صفحة لرؤية الطلبات</p>
            </motion.div>
          ) : (
            filteredRequests.map((req, index) => {
              const isExpanded = expandedId === req.id;
              const timing = getTimingBreakdown(req);
              const headers = getSimulatedHeaders(req);

              return (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15, delay: index * 0.02 }}
                  className={`border-b border-[var(--browser-border)] ${
                    isExpanded ? 'bg-[var(--browser-bg-tertiary)]/30' : ''
                  } ${req.blocked ? 'opacity-70' : ''}`}
                >
                  {/* Request row */}
                  <button
                    className="w-full flex items-center gap-1.5 px-3 py-2 hover:bg-[var(--browser-bg-tertiary)]/50 transition-colors text-right"
                    onClick={() => setExpandedId(isExpanded ? null : req.id)}
                  >
                    {/* Expand icon */}
                    <span className="flex-shrink-0 text-[var(--browser-text-muted)]">
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </span>

                    {/* Blocked shield icon */}
                    {req.blocked && (
                      <Shield className="w-3 h-3 text-rose-400 flex-shrink-0" />
                    )}

                    {/* Method badge */}
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold flex-shrink-0 ${getMethodColor(req.method)}`}>
                      {req.method}
                    </span>

                    {/* Type icon */}
                    <span className={`flex-shrink-0 ${getTypeColor(req.type)}`}>
                      {getTypeIcon(req.type)}
                    </span>

                    {/* URL */}
                    <span className="text-[10px] text-[var(--browser-text-secondary)] truncate flex-1 min-w-0" dir="ltr">
                      {truncateUrl(req.url)}
                    </span>

                    {/* Status */}
                    <span className={`text-[10px] font-medium flex-shrink-0 tabular-nums ${getStatusColor(req.status, req.blocked)}`}>
                      {req.blocked ? 'محظور' : req.status}
                    </span>

                    {/* Size */}
                    <span className="text-[10px] text-[var(--browser-text-muted)] flex-shrink-0 w-14 text-left tabular-nums" dir="ltr">
                      {req.size}
                    </span>

                    {/* Time */}
                    <span className="text-[10px] text-[var(--browser-text-muted)] flex-shrink-0 w-12 text-left tabular-nums" dir="ltr">
                      {getTiming(req)}
                    </span>
                  </button>

                  {/* Expanded detail */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-3 space-y-3">
                          {/* Full URL */}
                          <div>
                            <div className="text-[10px] text-[var(--browser-text-muted)] mb-1">الرابط الكامل</div>
                            <div className="text-[11px] text-[var(--browser-text-secondary)] bg-[var(--browser-bg-primary)] rounded-lg p-2 break-all" dir="ltr">
                              {req.url}
                            </div>
                          </div>

                          {/* Blocked reason */}
                          {req.blocked && req.blockedReason && (
                            <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-2">
                              <div className="flex items-center gap-1.5">
                                <Shield className="w-3.5 h-3.5 text-rose-400" />
                                <span className="text-[11px] font-medium text-rose-400">{req.blockedReason}</span>
                              </div>
                              <p className="text-[10px] text-rose-400/70 mt-1">تم حظر هذا الطلب لحماية خصوصيتك</p>
                            </div>
                          )}

                          {/* Headers */}
                          <div>
                            <div className="text-[10px] text-[var(--browser-text-muted)] mb-1">الرؤوس</div>
                            <div className="bg-[var(--browser-bg-primary)] rounded-lg p-2 space-y-1">
                              {Object.entries(headers).map(([key, value]) => (
                                <div key={key} className="flex gap-2 text-[10px]" dir="ltr">
                                  <span className="text-[var(--browser-accent)] font-medium flex-shrink-0">{key}:</span>
                                  <span className="text-[var(--browser-text-secondary)] truncate">{value}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Timing breakdown */}
                          {timing && (
                            <div>
                              <div className="text-[10px] text-[var(--browser-text-muted)] mb-1">توقيت الطلب</div>
                              <div className="bg-[var(--browser-bg-primary)] rounded-lg p-2 space-y-1.5">
                                {[
                                  { label: 'DNS', value: timing.dns, color: 'bg-sky-400' },
                                  { label: 'اتصال', value: timing.connect, color: 'bg-amber-400' },
                                  { label: 'TLS', value: timing.tls, color: 'bg-purple-400' },
                                  { label: 'إرسال', value: timing.send, color: 'bg-emerald-400' },
                                  { label: 'انتظار', value: timing.wait, color: 'bg-[var(--browser-accent)]' },
                                  { label: 'استقبال', value: timing.receive, color: 'bg-rose-400' },
                                ].map((item) => (
                                  <div key={item.label} className="flex items-center gap-2">
                                    <span className="text-[10px] text-[var(--browser-text-secondary)] w-12 text-right">{item.label}</span>
                                    <div className="flex-1 h-1.5 bg-[var(--browser-bg-tertiary)] rounded-full overflow-hidden">
                                      <div
                                        className={`h-full rounded-full ${item.color}`}
                                        style={{ width: `${Math.max(2, (item.value / timing.total) * 100)}%` }}
                                      />
                                    </div>
                                    <span className="text-[9px] text-[var(--browser-text-muted)] w-12 tabular-nums" dir="ltr">{item.value}ms</span>
                                  </div>
                                ))}
                                <div className="flex items-center justify-between pt-1 border-t border-[var(--browser-border)]">
                                  <span className="text-[10px] font-medium text-[var(--browser-text-primary)]">الإجمالي</span>
                                  <span className="text-[10px] font-bold text-[var(--browser-accent)] tabular-nums" dir="ltr">{timing.total}ms</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Request metadata */}
                          <div className="flex items-center gap-3 text-[10px] text-[var(--browser-text-muted)]">
                            <span>النوع: <span className={getTypeColor(req.type)}>{req.type}</span></span>
                            <span>الحجم: {req.size}</span>
                            <span>التبويب: {req.tabId === 'tab-demo' ? 'عرض توضيحي' : req.tabId.slice(0, 8)}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Clear button */}
      <div className="p-3 border-t border-[var(--browser-border)]">
        <button
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-[var(--browser-bg-tertiary)]/30 text-[var(--browser-text-muted)] hover:text-rose-400 hover:bg-rose-500/10 ring-1 ring-[var(--browser-border)] text-xs transition-colors"
          onClick={clearNetworkRequests}
        >
          <Trash2 className="w-3.5 h-3.5" />
          مسح
        </button>
      </div>
    </div>
  );
}
