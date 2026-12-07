import { useMemo, useRef, useState } from 'react';
import {
  Download,
  FileAudio2,
  Heart,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type { GuitarTab, TabCategory } from '../types';
import { deleteGpFile, saveGpFile } from '../utils/gpStorage';
import { FinderTabTile } from './FinderTabTile';
import { TabScoreDetail } from './TabScoreDetail';

interface TabLibraryViewProps {
  tabs: GuitarTab[];
  darkMode: boolean;
  selectedTabId?: string;
  onSelectTab: (tabId?: string, replace?: boolean) => void;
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

function createEmptySongTab(): GuitarTab {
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
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Modal editor & file uploads
  const [editingTab, setEditingTab] = useState<GuitarTab | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [importingGp, setImportingGp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const gpInputRef = useRef<HTMLInputElement | null>(null);

  // Only songs live in the TAB Library Finder grid (exercises & riffs live in StudyPlanView)
  const songTabs = useMemo(
    () => tabs.filter((t) => t.category === 'song'),
    [tabs]
  );

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return songTabs.filter((t) => {
      if (onlyFavorites && !t.favorite) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [songTabs, search, onlyFavorites]);

  // Support direct links to any tab ID, while default #/tabs shows the Finder icon grid
  const activeTab = selectedTabId
    ? tabs.find((t) => t.id === selectedTabId) ?? null
    : null;

  const openCreateModal = () => {
    const fresh = createEmptySongTab();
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
      let capo = 0;

      try {
        const alphaTab = await import('@coderline/alphatab');
        const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes);
        if (score.title?.trim()) title = score.title.trim();
        if (score.artist?.trim()) artist = score.artist.trim();
        if (score.tempo > 0) bpm = score.tempo;
        tracksCount = score.tracks.length;
        capo = score.tracks[0]?.staves[0]?.capo ?? 0;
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
        capo,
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
    onSelectTab(undefined, true);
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
    <>
      {activeTab ? (
        <TabScoreDetail
          tab={activeTab}
          darkMode={darkMode}
          backLabel="返回曲库"
          onBack={() => onSelectTab(undefined)}
          onToggleFavorite={onToggleFavorite}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      ) : (
        <div className="space-y-6 pb-16">
          {/* Quiet Minimal Top Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-baseline gap-2.5">
              <h1 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
                曲目谱库
              </h1>
              <span className="font-mono-tab text-xs text-[var(--ink-muted)]">
                {filteredSongs.length} 首
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索曲目或乐队…"
                  className="w-full sm:w-48 rounded-lg border bg-[var(--surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  onlyFavorites
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
                title="仅显示收藏"
              >
                <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">收藏</span>
              </button>

              <button
                type="button"
                disabled={importingGp}
                onClick={() => gpInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] transition hover:opacity-90 cursor-pointer disabled:opacity-60"
                title="导入本地 Guitar Pro 文件（.gp / .gpx / .gp5 / .gp4 / .gp3）"
              >
                <FileAudio2 className="h-3.5 w-3.5" />
                <span>{importingGp ? '导入中…' : '导入 .gp'}</span>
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
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-xs font-medium text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>新建</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="rounded-lg border bg-[var(--surface)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                title="导出全部谱库备份 (JSON)"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border bg-[var(--surface)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                title="导入 JSON 备份"
              >
                <Upload className="h-3.5 w-3.5" />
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

          {/* Finder-Style Icon Grid */}
          <section className="rounded-2xl border bg-[var(--surface)] p-5 sm:p-8">
            {filteredSongs.length === 0 ? (
              <div className="py-16 text-center text-xs text-[var(--ink-muted)]">
                没有匹配的曲目，试试更换关键词、导入 `.gp` 文件或新建曲目谱。
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {filteredSongs.map((tab) => (
                  <FinderTabTile
                    key={tab.id}
                    tab={tab}
                    onOpen={(clicked) => onSelectTab(clicked.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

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
    </>
  );
}
