import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileAudio2,
  Heart,
  Link2,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { GuitarTab, TabCategory } from '../types';
import { PrecisionMetronome } from '../utils/audio';
import { deleteGpFile, saveGpFile } from '../utils/gpStorage';
import { GuitarProViewer } from './GuitarProViewer';

interface TabLibraryViewProps {
  tabs: GuitarTab[];
  darkMode: boolean;
  selectedTabId?: string;
  onSelectTab: (tabId: string, replace?: boolean) => void;
  onSaveTab: (tab: GuitarTab) => void;
  onDeleteTab: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onImportTabs: (imported: GuitarTab[]) => void;
}

const BLANK_TAB_BLOCK = `e|--------------------------------|--------------------------------|
B|--------------------------------|--------------------------------|
G|--------------------------------|--------------------------------|
D|--------------------------------|--------------------------------|
A|--------------------------------|--------------------------------|
E|--------------------------------|--------------------------------|`;

const CATEGORY_LABELS: Record<TabCategory | 'all', string> = {
  all: '全部',
  song: '曲目',
  exercise: '练习',
  riff: '乐句',
};

function createEmptyTab(): GuitarTab {
  return {
    id: `tab-${Date.now()}`,
    title: '',
    artist: '',
    category: 'song',
    format: 'text',
    genre: '日系独立 / 摇滚',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 80,
    difficulty: 2,
    tags: [],
    favorite: false,
    sourceUrl: '',
    sourceLabel: '',
    notes: '',
    content: BLANK_TAB_BLOCK,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

export function TabLibraryView({
  tabs,
  darkMode,
  selectedTabId,
  onSelectTab,
  onSaveTab,
  onDeleteTab,
  onToggleFavorite,
  onImportTabs,
}: TabLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<TabCategory | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Reader controls (for text tabs)
  const [fontSize, setFontSize] = useState<number>(14);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState<number>(28);
  const tabReaderRef = useRef<HTMLDivElement | null>(null);

  // Inline mini metronome (for text tabs)
  const [metroPlaying, setMetroPlaying] = useState(false);
  const [metroBpm, setMetroBpm] = useState<number>(80);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const metroRef = useRef<PrecisionMetronome | null>(null);

  // Modal editor & file uploads
  const [editingTab, setEditingTab] = useState<GuitarTab | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [importingGp, setImportingGp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const gpInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tabs.filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (onlyFavorites && !t.favorite) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [tabs, search, categoryFilter, onlyFavorites]);

  const activeTab =
    filteredTabs.find((t) => t.id === selectedTabId) ??
    tabs.find((t) => t.id === selectedTabId) ??
    filteredTabs[0] ??
    tabs[0] ??
    null;

  // Ensure URL reflects the active tab when landing on bare #/tabs
  useEffect(() => {
    if (activeTab && selectedTabId !== activeTab.id) {
      onSelectTab(activeTab.id, true);
    }
  }, [activeTab?.id, selectedTabId, onSelectTab]);

  const isGpTab = activeTab?.format === 'gp' && Boolean(activeTab.gpUrl || activeTab.gpStorageId);

  // Sync metronome BPM & stop text tools when switching tabs
  useEffect(() => {
    if (activeTab) {
      setMetroBpm(activeTab.bpm);
      setAutoScroll(false);
      if (activeTab.format === 'gp') {
        setMetroPlaying(false);
      }
    }
  }, [activeTab?.id, activeTab?.format]);

  // Mini metronome lifecycle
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

  // Auto-scroll loop for text tabs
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

  const openCreateModal = () => {
    const fresh = createEmptyTab();
    setEditingTab(fresh);
    setTagsInput('');
  };

  const openEditModal = (tab: GuitarTab) => {
    setEditingTab({ ...tab });
    setTagsInput(tab.tags.join(', '));
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTab || !editingTab.title.trim()) return;
    const cleanedTags = tagsInput
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const saved: GuitarTab = {
      ...editingTab,
      title: editingTab.title.trim(),
      artist: editingTab.artist.trim() || '个人整理',
      tags: cleanedTags,
      sourceUrl: editingTab.sourceUrl?.trim() || undefined,
      sourceLabel: editingTab.sourceLabel?.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onSaveTab(saved);
    onSelectTab(saved.id);
    setEditingTab(null);
  };

  const handleImportGpFile = async (file: File) => {
    setImportingGp(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const storageId = `gp-${Date.now()}`;
      await saveGpFile(storageId, bytes);

      let title = file.name.replace(/\.(gp|gpx|gp5|gp4|gp3|gtp)$/i, '');
      let artist = '本地导入';
      let bpm = 100;
      let tracksCount = 1;

      try {
        const alphaTab = await import('@coderline/alphatab');
        const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes);
        if (score.title?.trim()) title = score.title.trim();
        if (score.artist?.trim()) artist = score.artist.trim();
        if (score.tempo > 0) bpm = score.tempo;
        tracksCount = score.tracks.length;
      } catch {
        // Fallback to filename metadata if quick parse fails
      }

      const newTab: GuitarTab = {
        id: storageId,
        title,
        artist,
        category: 'song',
        format: 'gp',
        gpStorageId: storageId,
        gpFileName: file.name,
        genre: 'Guitar Pro 乐谱',
        tuning: 'Standard (按谱面音轨)',
        capo: 0,
        bpm,
        difficulty: 3,
        tags: ['Guitar Pro', `${tracksCount} 音轨`],
        favorite: false,
        notes: `已导入本地文件 ${file.name}（保存在当前浏览器本地，不上传服务器）。支持切换音轨、变速播放与框选小节循环。`,
        content: '',
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      onSaveTab(newTab);
      onSelectTab(newTab.id);
    } finally {
      setImportingGp(false);
    }
  };

  const handleDelete = (tab: GuitarTab) => {
    if (!window.confirm(`确定删除《${tab.title}》吗？`)) return;
    if (tab.gpStorageId) {
      void deleteGpFile(tab.gpStorageId);
    }
    onDeleteTab(tab.id);
  };

  const handleCopyContent = async () => {
    if (!activeTab) return;
    try {
      await navigator.clipboard.writeText(activeTab.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyLink = async () => {
    if (!activeTab) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#/tabs/${encodeURIComponent(activeTab.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(tabs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fretlog-tabs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportTabs(parsed as GuitarTab[]);
        }
      } catch {
        // Invalid JSON ignored
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--accent)]">
            Personal Tab Archive · Guitar Pro & Text
          </p>
          <h1 className="mt-1 font-serif-editorial text-3xl text-[var(--ink)]">
            收藏的 TAB 谱与专业乐谱库
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={importingGp}
            onClick={() => gpInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-ink)] transition hover:opacity-90 cursor-pointer disabled:opacity-60"
            title="导入本地 Guitar Pro 文件（.gp / .gpx / .gp5 / .gp4 / .gp3）"
          >
            <FileAudio2 className="h-3.5 w-3.5" />
            <span>{importingGp ? '导入中…' : '导入 .gp 乐谱'}</span>
          </button>
          <input
            ref={gpInputRef}
            type="file"
            accept=".gp,.gpx,.gp5,.gp4,.gp3,.gtp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportGpFile(f);
              e.target.value = '';
            }}
            className="hidden"
          />

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3.5 py-2 text-xs font-medium text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新建文本谱</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            title="导出全部谱库元信息与文本谱备份为 JSON"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            title="导入之前导出的 JSON 备份"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>导入 JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-[310px_1fr] lg:items-start">
        {/* Left: Searchable Library List */}
        <aside className="rounded-2xl border bg-[var(--surface)] overflow-hidden">
          <div className="space-y-3 border-b p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索歌名、乐队或标签…"
                className="w-full rounded-lg border bg-[var(--surface-subtle)] py-2 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'song', 'exercise', 'riff'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                  onlyFavorites
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--surface)] text-[var(--ink-secondary)]'
                }`}
              >
                <Heart className={`h-3 w-3 ${onlyFavorites ? 'fill-current' : ''}`} />
                <span>收藏</span>
              </button>
            </div>
          </div>

          <div className="max-h-[720px] divide-y overflow-y-auto tab-scroll">
            {filteredTabs.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
                没有匹配的谱子，试试更换关键词、新建文本谱或导入 `.gp` 文件。
              </div>
            ) : (
              filteredTabs.map((tab) => {
                const isSelected = activeTab?.id === tab.id;
                const isGp = tab.format === 'gp';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    className={`w-full px-4 py-3.5 text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)]/55 border-l-2 border-l-[var(--accent)]'
                        : 'hover:bg-[var(--surface-subtle)]/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-medium text-[var(--ink)]">
                            {tab.title}
                          </span>
                          {isGp && (
                            <span className="shrink-0 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono-tab text-[9px] font-semibold uppercase text-[var(--accent)]">
                              GP
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                          {tab.artist}
                        </div>
                      </div>
                      {tab.favorite && (
                        <Heart className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-[var(--accent)] text-[var(--accent)]" />
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 font-mono-tab text-[10px] text-[var(--ink-muted)]">
                      <span>{CATEGORY_LABELS[tab.category]}</span>
                      <span>·</span>
                      <span>{tab.bpm} BPM</span>
                      {tab.capo > 0 && (
                        <>
                          <span>·</span>
                          <span>Capo {tab.capo}</span>
                        </>
                      )}
                      <span className="ml-auto">Lv.{tab.difficulty}/5</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: TAB Reader / Guitar Pro Stage */}
        {activeTab ? (
          <section className="rounded-2xl border bg-[var(--surface)] overflow-hidden min-w-0">
            {/* Header Meta */}
            <div className="border-b p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 font-mono-tab text-[11px] text-[var(--ink-secondary)]">
                      {CATEGORY_LABELS[activeTab.category]}
                    </span>
                    {isGpTab && (
                      <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono-tab text-[11px] font-semibold text-[var(--accent)]">
                        Guitar Pro 交互谱
                      </span>
                    )}
                    <span className="text-xs text-[var(--ink-muted)]">{activeTab.genre}</span>
                  </div>
                  <h2 className="mt-1.5 font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
                    {activeTab.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{activeTab.artist}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs transition cursor-pointer ${
                      copiedLink
                        ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                        : 'bg-[var(--surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                    title="复制这首谱的直达链接"
                  >
                    {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{copiedLink ? '已复制链接' : '直达链接'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(activeTab.id)}
                    className={`rounded-lg border p-2 transition cursor-pointer ${
                      activeTab.favorite
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'bg-[var(--surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                    title="收藏 / 取消收藏"
                  >
                    <Heart className={`h-4 w-4 ${activeTab.favorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(activeTab)}
                    className="rounded-lg border bg-[var(--surface-elevated)] p-2 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                    title="编辑元信息或笔记"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(activeTab)}
                    className="rounded-lg border bg-[var(--surface-elevated)] p-2 text-[var(--ink-secondary)] hover:text-red-600 cursor-pointer"
                    title="删除谱子"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Metadata Pills */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md border bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tab text-[var(--ink-secondary)]">
                  Tuning: {activeTab.tuning}
                </span>
                <span className="rounded-md border bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tab text-[var(--ink-secondary)]">
                  Capo: {activeTab.capo === 0 ? 'None' : activeTab.capo}
                </span>
                <span className="rounded-md border bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tab text-[var(--ink-secondary)]">
                  难度 {activeTab.difficulty}/5
                </span>
                {activeTab.gpFileName && (
                  <span className="rounded-md border bg-[var(--surface-subtle)] px-2.5 py-1 font-mono-tab text-[var(--ink-secondary)]">
                    {activeTab.gpFileName}
                  </span>
                )}
                {activeTab.sourceUrl && (
                  <a
                    href={activeTab.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--slate)]/30 bg-[var(--slate-soft)] px-2.5 py-1 font-medium text-[var(--slate)] hover:opacity-85"
                  >
                    <span>{activeTab.sourceLabel || '外部谱源'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {activeTab.notes && (
                <p className="whitespace-pre-line rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {activeTab.notes}
                </p>
              )}
            </div>

            {/* Body: Guitar Pro Viewer OR Classic Monospace Text TAB */}
            {isGpTab ? (
              <GuitarProViewer
                key={activeTab.id}
                gpUrl={activeTab.gpUrl}
                gpStorageId={activeTab.gpStorageId}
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
                  className="max-h-[540px] overflow-auto bg-[var(--tab-bg)] p-5 sm:p-7 tab-scroll"
                >
                  <pre
                    className="font-mono-tab leading-[1.75] text-[var(--ink)] whitespace-pre"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {activeTab.content}
                  </pre>
                </div>
              </>
            )}

            {/* Tags Footer */}
            {activeTab.tags.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-xs text-[var(--ink-muted)]">
                <div className="flex flex-wrap gap-1.5">
                  {activeTab.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span className="font-mono-tab text-[11px]">更新于 {activeTab.updatedAt}</span>
              </div>
            )}
          </section>
        ) : (
          <div className="rounded-2xl border bg-[var(--surface)] p-12 text-center text-sm text-[var(--ink-muted)]">
            谱库为空，点击右上角「导入 .gp 乐谱」或「新建文本谱」开始收藏。
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editingTab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleSubmitEdit}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border bg-[var(--surface)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h3 className="font-serif-editorial text-xl text-[var(--ink)]">
                {tabs.some((t) => t.id === editingTab.id) ? '编辑 TAB 谱' : '新建文本 TAB 谱'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTab(null)}
                className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6 tab-scroll">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">标题 *</span>
                  <input
                    required
                    type="text"
                    value={editingTab.title}
                    onChange={(e) => setEditingTab({ ...editingTab, title: e.target.value })}
                    placeholder="例如：光るとき 副歌简化"
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">乐队 / 作者</span>
                  <input
                    type="text"
                    value={editingTab.artist}
                    onChange={(e) => setEditingTab({ ...editingTab, artist: e.target.value })}
                    placeholder="例如：羊文学 / 蘑菇帝国"
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">分类</span>
                  <select
                    value={editingTab.category}
                    onChange={(e) =>
                      setEditingTab({ ...editingTab, category: e.target.value as TabCategory })
                    }
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-2.5 py-2 text-xs text-[var(--ink)]"
                  >
                    <option value="song">曲目</option>
                    <option value="exercise">练习</option>
                    <option value="riff">乐句 / Riff</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">BPM</span>
                  <input
                    type="number"
                    min={40}
                    max={240}
                    value={editingTab.bpm}
                    onChange={(e) =>
                      setEditingTab({ ...editingTab, bpm: Number(e.target.value) || 80 })
                    }
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-2.5 py-2 font-mono-tab text-xs text-[var(--ink)]"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">Capo</span>
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={editingTab.capo}
                    onChange={(e) =>
                      setEditingTab({
                        ...editingTab,
                        capo: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-2.5 py-2 font-mono-tab text-xs text-[var(--ink)]"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">难度 (1–5)</span>
                  <select
                    value={editingTab.difficulty}
                    onChange={(e) =>
                      setEditingTab({
                        ...editingTab,
                        difficulty: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                      })
                    }
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-2.5 py-2 font-mono-tab text-xs text-[var(--ink)]"
                  >
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl} / 5
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">调弦 (Tuning)</span>
                  <input
                    type="text"
                    value={editingTab.tuning}
                    onChange={(e) => setEditingTab({ ...editingTab, tuning: e.target.value })}
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 font-mono-tab text-xs text-[var(--ink)]"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">标签（逗号分隔）</span>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Shoegaze, 清音, 分解和弦"
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">外部谱源链接（可选）</span>
                  <input
                    type="url"
                    value={editingTab.sourceUrl ?? ''}
                    onChange={(e) => setEditingTab({ ...editingTab, sourceUrl: e.target.value })}
                    placeholder="https://www.ufret.jp/..."
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-[var(--ink-secondary)]">谱源名称（可选）</span>
                  <input
                    type="text"
                    value={editingTab.sourceLabel ?? ''}
                    onChange={(e) => setEditingTab({ ...editingTab, sourceLabel: e.target.value })}
                    placeholder="例如：U-FRET / Ultimate Guitar"
                    className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="text-[var(--ink-secondary)]">练习提示 / 音色备注</span>
                <textarea
                  rows={3}
                  value={editingTab.notes}
                  onChange={(e) => setEditingTab({ ...editingTab, notes: e.target.value })}
                  placeholder="记录音色设置、难点小节、扫弦节奏型等"
                  className="w-full rounded-lg border bg-[var(--surface-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              {editingTab.format !== 'gp' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink-secondary)]">TAB / 和弦谱内容（等宽排版）</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingTab({
                          ...editingTab,
                          content: `${editingTab.content.trimEnd()}\n\n${BLANK_TAB_BLOCK}`,
                        })
                      }
                      className="font-mono-tab text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      + 插入空白六线谱小节
                    </button>
                  </div>
                  <textarea
                    rows={11}
                    value={editingTab.content}
                    onChange={(e) => setEditingTab({ ...editingTab, content: e.target.value })}
                    spellCheck={false}
                    className="w-full rounded-xl border bg-[var(--tab-bg)] p-3.5 font-mono-tab text-xs leading-relaxed text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingTab(null)}
                className="rounded-lg border px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[var(--ink)] px-5 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90 cursor-pointer"
              >
                保存到谱库
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
