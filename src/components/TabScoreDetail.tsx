import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Heart,
  Link2,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import type { GuitarTab, TabCategory } from '../types';
import { PrecisionMetronome } from '../utils/audio';
import { GuitarProViewer } from './GuitarProViewer';

interface TabScoreDetailProps {
  tab: GuitarTab;
  darkMode: boolean;
  backLabel: string;
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onEdit?: (tab: GuitarTab) => void;
  onDelete?: (tab: GuitarTab) => void;
}

const CATEGORY_LABELS: Record<TabCategory, string> = {
  song: '曲目',
  exercise: '练习',
  riff: '乐句',
};

export function TabScoreDetail({
  tab,
  darkMode,
  backLabel,
  onBack,
  onToggleFavorite,
  onEdit,
  onDelete,
}: TabScoreDetailProps) {
  const isGpTab = tab.format === 'gp' && Boolean(tab.gpUrl || tab.gpStorageId);

  // Reader controls (for text tabs)
  const [fontSize, setFontSize] = useState<number>(14);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState<number>(28);
  const tabReaderRef = useRef<HTMLDivElement | null>(null);

  // Inline mini metronome (for text tabs)
  const [metroPlaying, setMetroPlaying] = useState(false);
  const [metroBpm, setMetroBpm] = useState<number>(tab.bpm);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const metroRef = useRef<PrecisionMetronome | null>(null);

  useEffect(() => {
    setMetroBpm(tab.bpm);
    setAutoScroll(false);
    setMetroPlaying(false);
  }, [tab.id, tab.bpm]);

  useEffect(() => {
    if (!metroRef.current) {
      metroRef.current = new PrecisionMetronome({
        bpm: metroBpm,
        beatsPerBar: 4,
        subdivide: false,
        onTick: (beat) => setActiveBeat(beat),
      });
    }
    metroRef.current.update({ bpm: metroBpm });
  }, [metroBpm]);

  useEffect(() => {
    if (metroPlaying) {
      metroRef.current?.start();
    } else {
      metroRef.current?.stop();
      setActiveBeat(-1);
    }
  }, [metroPlaying]);

  useEffect(() => {
    return () => {
      metroRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!autoScroll || isGpTab) return;
    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const el = tabReaderRef.current;
      if (el) {
        el.scrollTop += scrollSpeed * dt;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
          setAutoScroll(false);
          return;
        }
      }
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [autoScroll, scrollSpeed, isGpTab]);

  const handleCopyContent = async () => {
    try {
      await navigator.clipboard.writeText(tab.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/tabs/${encodeURIComponent(tab.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-4 pb-16">
      {/* Top Exit Bar with refined Back Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2.5 rounded-full border bg-[var(--surface)] py-1.5 pl-1.5 pr-4 text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_2px_rgba(25,24,22,0.04)] transition-all duration-200 hover:border-[var(--border-strong)] hover:text-[var(--ink)] hover:shadow-[0_3px_10px_rgba(25,24,22,0.07)] cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--ink)] transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-[var(--ink)] group-hover:text-[var(--bg)]">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path
                d="M12.25 4.75L7 10L12.25 15.25"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition cursor-pointer ${
              copiedLink
                ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
            title="复制这首谱的直达链接"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? '已复制链接' : '直达链接'}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(tab.id)}
            className={`rounded-full border p-2 transition cursor-pointer ${
              tab.favorite
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
            title="收藏 / 取消收藏"
          >
            <Heart className={`h-3.5 w-3.5 ${tab.favorite ? 'fill-current' : ''}`} />
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(tab)}
              className="rounded-full border bg-[var(--surface)] p-2 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              title="编辑元信息或笔记"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(tab)}
              className="rounded-full border bg-[var(--surface)] p-2 text-[var(--ink-secondary)] hover:text-red-600 cursor-pointer"
              title="删除谱子"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Full-Width Score Container */}
      <section className="rounded-2xl border bg-[var(--surface)] overflow-hidden min-w-0">
        {/* Compact Header Meta */}
        <div className="border-b p-5 sm:p-6 space-y-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tab text-[11px] text-[var(--ink-secondary)]">
                  {CATEGORY_LABELS[tab.category]}
                </span>
                {isGpTab && (
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono-tab text-[11px] font-semibold text-[var(--accent)]">
                    Guitar Pro
                  </span>
                )}
                <span className="text-xs text-[var(--ink-muted)]">{tab.genre}</span>
              </div>
              <h1 className="mt-1.5 font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
                {tab.title}
              </h1>
              <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{tab.artist}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tab text-[var(--ink-secondary)]">
                {tab.tuning}
              </span>
              {tab.capo > 0 && (
                <span className="rounded-md border border-[var(--accent)]/30 bg-[var(--accent-soft)]/70 px-2.5 py-1 font-mono-tab font-medium text-[var(--accent)]">
                  Capo {tab.capo}
                </span>
              )}
              <span className="rounded-md border bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tab text-[var(--ink-secondary)]">
                难度 {tab.difficulty}/5
              </span>
              {tab.sourceUrl && (
                <a
                  href={tab.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--slate)]/30 bg-[var(--slate-soft)] px-2.5 py-1 font-medium text-[var(--slate)] hover:opacity-85"
                >
                  <span>{tab.sourceLabel || '外部谱源'}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {tab.notes && (
            <p className="whitespace-pre-line rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {tab.notes}
            </p>
          )}
        </div>

        {/* Body: Guitar Pro Viewer OR Classic Monospace Text TAB */}
        {isGpTab ? (
          <GuitarProViewer
            key={tab.id}
            gpUrl={tab.gpUrl}
            gpStorageId={tab.gpStorageId}
            darkMode={darkMode}
          />
        ) : (
          <>
            {/* Performance Toolbar for Text TABs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-[var(--surface-elevated)] px-5 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMetroPlaying((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    metroPlaying
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {metroPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span className="font-mono-tab">{metroBpm} BPM</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMetroBpm((b) => Math.max(40, b - 5))}
                    className="rounded border bg-[var(--surface)] px-1.5 py-1 font-mono-tab text-[11px] text-[var(--ink-secondary)] cursor-pointer"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetroBpm((b) => Math.min(220, b + 5))}
                    className="rounded border bg-[var(--surface)] px-1.5 py-1 font-mono-tab text-[11px] text-[var(--ink-secondary)] cursor-pointer"
                  >
                    +5
                  </button>
                </div>
                {metroPlaying && (
                  <div className="flex items-center gap-1 pl-1">
                    {[0, 1, 2, 3].map((b) => (
                      <span
                        key={b}
                        className={`h-2 w-2 rounded-full transition-transform ${
                          activeBeat === b
                            ? b === 0
                              ? 'scale-125 bg-[var(--accent)]'
                              : 'scale-110 bg-[var(--ink)]'
                            : 'bg-[var(--border-strong)]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoScroll((s) => !s)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    autoScroll
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                      : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {autoScroll ? '停止滚屏' : '自动滚屏'}
                </button>
                {autoScroll && (
                  <input
                    type="range"
                    min={12}
                    max={70}
                    value={scrollSpeed}
                    onChange={(e) => setScrollSpeed(Number(e.target.value))}
                    className="w-16 accent-[var(--sage)]"
                    title="滚屏速度"
                  />
                )}

                <div className="flex items-center rounded-lg border bg-[var(--surface)]">
                  <button
                    type="button"
                    onClick={() => setFontSize((f) => Math.max(11, f - 1))}
                    className="px-2 py-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                    title="缩小字号"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="font-mono-tab text-[11px] text-[var(--ink-muted)] px-1">
                    {fontSize}px
                  </span>
                  <button
                    type="button"
                    onClick={() => setFontSize((f) => Math.min(20, f + 1))}
                    className="px-2 py-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                    title="放大字号"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyContent}
                  className="inline-flex items-center gap-1 rounded-lg border bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[var(--sage)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? '已复制' : '复制'}</span>
                </button>
              </div>
            </div>

            {/* Monospace TAB Stage */}
            <div
              ref={tabReaderRef}
              className="max-h-[580px] overflow-auto bg-[var(--tab-bg)] p-5 sm:p-7 tab-scroll"
            >
              <pre
                className="font-mono-tab leading-[1.75] text-[var(--ink)] whitespace-pre"
                style={{ fontSize: `${fontSize}px` }}
              >
                {tab.content}
              </pre>
            </div>
          </>
        )}

        {/* Tags Footer */}
        {tab.tags.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-xs text-[var(--ink-muted)]">
            <div className="flex flex-wrap gap-1.5">
              {tab.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <span className="font-mono-tab text-[11px]">更新于 {tab.updatedAt}</span>
          </div>
        )}
      </section>
    </div>
  );
}
