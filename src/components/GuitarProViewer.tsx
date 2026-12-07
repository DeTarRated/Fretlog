import { useEffect, useRef, useState } from 'react';
import type * as AlphaTabTypes from '@coderline/alphatab';
import {
  Columns2,
  Loader2,
  Music2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Rows2,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { loadGpFile } from '../utils/gpStorage';

interface GuitarProViewerProps {
  gpUrl?: string;
  gpStorageId?: string;
  darkMode: boolean;
}

interface TrackSummary {
  index: number;
  name: string;
  muted: boolean;
  solo: boolean;
}

const SPEED_OPTIONS = [0.5, 0.75, 0.85, 1.0] as const;

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getThemeColors(darkMode: boolean) {
  if (darkMode) {
    return {
      mainGlyphColor: '#efece6',
      secondaryGlyphColor: '#9f998f',
      staffLineColor: '#48453e',
      barSeparatorColor: '#5c5850',
      barNumberColor: '#de734d',
      scoreInfoColor: '#efece6',
    };
  }
  return {
    mainGlyphColor: '#191816',
    secondaryGlyphColor: '#666159',
    staffLineColor: '#bdb6aa',
    barSeparatorColor: '#9e978b',
    barNumberColor: '#c45630',
    scoreInfoColor: '#191816',
  };
}

export function GuitarProViewer({ gpUrl, gpStorageId, darkMode }: GuitarProViewerProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<AlphaTabTypes.AlphaTabApi | null>(null);
  const alphaTabModRef = useRef<typeof AlphaTabTypes | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [endTimeMs, setEndTimeMs] = useState(0);
  const [scoreMeta, setScoreMeta] = useState<{ tempo: number; bars: number } | null>(null);

  const [tracks, setTracks] = useState<TrackSummary[]>([]);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState<number>(0);

  const [speed, setSpeed] = useState<number>(1.0);
  const [looping, setLooping] = useState<boolean>(false);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(false);
  const [countInOn, setCountInOn] = useState<boolean>(false);
  const [showStandardNotation, setShowStandardNotation] = useState<boolean>(false);
  const [horizontalLayout, setHorizontalLayout] = useState<boolean>(false);
  const [scale, setScale] = useState<number>(0.95);

  // Initialize alphaTab & load score
  useEffect(() => {
    let cancelled = false;
    const container = surfaceRef.current;
    const viewport = viewportRef.current;
    if (!container || !viewport) return;

    setLoading(true);
    setError(null);
    setPlayerReady(false);
    setIsPlaying(false);
    setCurrentTimeMs(0);
    setEndTimeMs(0);
    setTracks([]);
    setSelectedTrackIdx(0);

    async function init() {
      try {
        const alphaTab = await import('@coderline/alphatab');
        if (cancelled || !container || !viewport) return;
        alphaTabModRef.current = alphaTab;

        // Fetch or load GP bytes first
        let bytes: Uint8Array | null = null;
        if (gpStorageId) {
          bytes = await loadGpFile(gpStorageId);
        } else if (gpUrl) {
          const base = import.meta.env.BASE_URL || '/';
          const resolvedUrl = gpUrl.startsWith('http')
            ? gpUrl
            : `${base}${gpUrl.replace(/^\/+/, '')}`;
          const resp = await fetch(resolvedUrl);
          if (!resp.ok) {
            throw new Error(`无法加载乐谱文件（HTTP ${resp.status}）`);
          }
          bytes = new Uint8Array(await resp.arrayBuffer());
        }

        if (!bytes) {
          throw new Error('找不到本地缓存的 Guitar Pro 文件，请重新导入。');
        }
        if (cancelled) return;

        const base = import.meta.env.BASE_URL || '/';
        const colors = getThemeColors(darkMode);

        const settings: AlphaTabTypes.json.SettingsJson = {
          core: {
            fontDirectory: `${base}font/`,
            useWorkers: true,
          },
          display: {
            scale: 0.95,
            staveProfile: alphaTab.StaveProfile.Tab,
            layoutMode: alphaTab.LayoutMode.Page,
            resources: colors,
          },
          player: {
            playerMode: alphaTab.PlayerMode.EnabledSynthesizer,
            enableCursor: true,
            enableUserInteraction: true,
            soundFont: `${base}soundfont/sonivox.sf2`,
            scrollElement: viewport,
            scrollOffsetY: -24,
          },
        };

        const api = new alphaTab.AlphaTabApi(container, settings);
        apiRef.current = api;

        api.scoreLoaded.on((score) => {
          if (cancelled) return;
          setScoreMeta({
            tempo: score.tempo,
            bars: score.masterBars.length,
          });
          setTracks(
            score.tracks.map((t, i) => ({
              index: t.index,
              name: t.name || `Track ${i + 1}`,
              muted: false,
              solo: false,
            }))
          );
          setSelectedTrackIdx(0);
        });

        api.renderFinished.on(() => {
          if (!cancelled) setLoading(false);
        });

        api.error.on((err) => {
          if (!cancelled) {
            setLoading(false);
            setError(err instanceof Error ? err.message : '乐谱渲染失败');
          }
        });

        api.playerReady.on(() => {
          if (!cancelled) setPlayerReady(true);
        });

        api.playerStateChanged.on((args) => {
          if (!cancelled) {
            setIsPlaying(args.state === 1);
          }
        });

        api.playerPositionChanged.on((args) => {
          if (!cancelled) {
            setCurrentTimeMs(args.currentTime);
            setEndTimeMs(args.endTime);
          }
        });

        api.load(bytes, [0]);
      } catch (e) {
        if (!cancelled) {
          setLoading(false);
          setError(e instanceof Error ? e.message : '加载 Guitar Pro 乐谱失败');
        }
      }
    }

    void init();

    return () => {
      cancelled = true;
      if (apiRef.current) {
        try {
          apiRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        apiRef.current = null;
      }
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [gpUrl, gpStorageId]);

  // Sync dark/light theme colors without reloading the whole score
  useEffect(() => {
    const api = apiRef.current;
    const mod = alphaTabModRef.current;
    if (!api || !mod) return;
    const colors = getThemeColors(darkMode);
    const res = api.settings.display.resources;
    res.mainGlyphColor = mod.model.Color.fromJson(colors.mainGlyphColor) ?? res.mainGlyphColor;
    res.secondaryGlyphColor =
      mod.model.Color.fromJson(colors.secondaryGlyphColor) ?? res.secondaryGlyphColor;
    res.staffLineColor = mod.model.Color.fromJson(colors.staffLineColor) ?? res.staffLineColor;
    res.barSeparatorColor =
      mod.model.Color.fromJson(colors.barSeparatorColor) ?? res.barSeparatorColor;
    res.barNumberColor = mod.model.Color.fromJson(colors.barNumberColor) ?? res.barNumberColor;
    res.scoreInfoColor = mod.model.Color.fromJson(colors.scoreInfoColor) ?? res.scoreInfoColor;
    api.updateSettings();
    api.render();
  }, [darkMode]);

  // Sync playback & display controls
  useEffect(() => {
    if (apiRef.current) {
      apiRef.current.playbackSpeed = speed;
    }
  }, [speed]);

  useEffect(() => {
    if (apiRef.current) {
      apiRef.current.isLooping = looping;
    }
  }, [looping]);

  useEffect(() => {
    if (apiRef.current) {
      apiRef.current.metronomeVolume = metronomeOn ? 0.75 : 0;
    }
  }, [metronomeOn]);

  useEffect(() => {
    if (apiRef.current) {
      apiRef.current.countInVolume = countInOn ? 0.8 : 0;
    }
  }, [countInOn]);

  const handleToggleStaveProfile = () => {
    const api = apiRef.current;
    const mod = alphaTabModRef.current;
    if (!api || !mod) return;
    const next = !showStandardNotation;
    setShowStandardNotation(next);
    api.settings.display.staveProfile = next
      ? mod.StaveProfile.ScoreTab
      : mod.StaveProfile.Tab;
    api.updateSettings();
    api.render();
  };

  const handleToggleLayout = () => {
    const api = apiRef.current;
    const mod = alphaTabModRef.current;
    if (!api || !mod) return;
    const next = !horizontalLayout;
    setHorizontalLayout(next);
    api.settings.display.layoutMode = next
      ? mod.LayoutMode.Horizontal
      : mod.LayoutMode.Page;
    api.updateSettings();
    api.render();
  };

  const handleScaleChange = (delta: number) => {
    const api = apiRef.current;
    if (!api) return;
    const next = Math.max(0.7, Math.min(1.3, Number((scale + delta).toFixed(2))));
    setScale(next);
    api.settings.display.scale = next;
    api.updateSettings();
    api.render();
  };

  const handleSelectTrack = (index: number) => {
    const api = apiRef.current;
    if (!api || !api.score) return;
    const track = api.score.tracks[index];
    if (!track) return;
    setSelectedTrackIdx(index);
    api.renderTracks([track]);
  };

  const handleToggleMute = (index: number) => {
    const api = apiRef.current;
    if (!api || !api.score) return;
    const track = api.score.tracks[index];
    if (!track) return;
    setTracks((prev) =>
      prev.map((t) => {
        if (t.index !== index) return t;
        const nextMuted = !t.muted;
        api.changeTrackMute([track], nextMuted);
        return { ...t, muted: nextMuted };
      })
    );
  };

  const handleToggleSolo = (index: number) => {
    const api = apiRef.current;
    if (!api || !api.score) return;
    const track = api.score.tracks[index];
    if (!track) return;
    setTracks((prev) =>
      prev.map((t) => {
        if (t.index !== index) return t;
        const nextSolo = !t.solo;
        api.changeTrackSolo([track], nextSolo);
        return { ...t, solo: nextSolo };
      })
    );
  };

  const progressPct = endTimeMs > 0 ? Math.min(100, (currentTimeMs / endTimeMs) * 100) : 0;

  return (
    <div className="flex flex-col">
      {/* Player & Rendering Control Bar */}
      <div className="space-y-3 border-b bg-[var(--surface-elevated)] px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Transport Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!playerReady}
              onClick={() => apiRef.current?.playPause()}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer disabled:opacity-50 ${
                isPlaying
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--ink)] text-[var(--bg)] hover:opacity-90'
              }`}
            >
              {!playerReady ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>{!playerReady ? '加载音色…' : isPlaying ? '暂停' : '播放乐谱'}</span>
            </button>

            <button
              type="button"
              disabled={!playerReady}
              onClick={() => apiRef.current?.stop()}
              className="rounded-lg border bg-[var(--surface)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
              title="回到开头"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <span className="font-mono-tab text-xs text-[var(--ink-secondary)] px-1">
              {formatMs(currentTimeMs)} / {formatMs(endTimeMs)}
            </span>

            {/* Speed Multiplier */}
            <div className="flex items-center rounded-lg border bg-[var(--surface)] p-0.5">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSpeed(opt)}
                  className={`rounded-md px-2 py-1 font-mono-tab text-[11px] transition cursor-pointer ${
                    speed === opt
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt}x
                </button>
              ))}
            </div>
          </div>

          {/* Practice & View Toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLooping((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                looping
                  ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)] font-medium'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
              title="开启循环（可在谱面上拖动框选任意小节做 A-B 循环）"
            >
              <Repeat className="h-3.5 w-3.5" />
              <span>循环</span>
            </button>

            <button
              type="button"
              onClick={() => setMetronomeOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                metronomeOn
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              节拍器
            </button>

            <button
              type="button"
              onClick={() => setCountInOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                countInOn
                  ? 'border-[var(--slate)] bg-[var(--slate-soft)] text-[var(--slate)] font-medium'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              预备拍
            </button>

            <button
              type="button"
              onClick={handleToggleStaveProfile}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                showStandardNotation
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
              title="切换六线谱 / 五线+六线"
            >
              <Music2 className="h-3.5 w-3.5" />
              <span>{showStandardNotation ? '五线+六线' : '六线谱'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLayout}
              className="inline-flex items-center gap-1 rounded-lg border bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              title="切换瀑布分页 / 横向单行"
            >
              {horizontalLayout ? (
                <Rows2 className="h-3.5 w-3.5" />
              ) : (
                <Columns2 className="h-3.5 w-3.5" />
              )}
              <span>{horizontalLayout ? '横向' : '分页'}</span>
            </button>

            <div className="flex items-center rounded-lg border bg-[var(--surface)]">
              <button
                type="button"
                onClick={() => handleScaleChange(-0.1)}
                className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                title="缩小谱面"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-tab text-[11px] text-[var(--ink-muted)] px-1">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => handleScaleChange(0.1)}
                className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                title="放大谱面"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Playback Progress Bar */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Track Switcher & Mixer Strip */}
        {tracks.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--ink-muted)] mr-1">音轨:</span>
              {tracks.map((track, idx) => {
                const active = selectedTrackIdx === track.index;
                return (
                  <div
                    key={track.index}
                    className={`inline-flex items-center rounded-lg border text-xs overflow-hidden ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/70'
                        : 'bg-[var(--surface)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTrack(track.index)}
                      className={`px-2.5 py-1 font-medium cursor-pointer ${
                        active ? 'text-[var(--accent)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {idx + 1}. {track.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleMute(track.index)}
                      className={`border-l px-1.5 py-1 text-[10px] font-mono-tab cursor-pointer ${
                        track.muted
                          ? 'bg-[var(--ink)] text-[var(--bg)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                      title="静音该音轨"
                    >
                      {track.muted ? (
                        <VolumeX className="h-3 w-3" />
                      ) : (
                        <Volume2 className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSolo(track.index)}
                      className={`border-l px-1.5 py-1 text-[10px] font-mono-tab cursor-pointer ${
                        track.solo
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                      title="独奏该音轨"
                    >
                      S
                    </button>
                  </div>
                );
              })}
            </div>

            {scoreMeta && (
              <span className="font-mono-tab text-[11px] text-[var(--ink-muted)]">
                原速 {scoreMeta.tempo} BPM · 共 {scoreMeta.bars} 小节 · 拖动谱面可框选 A-B 循环
              </span>
            )}
          </div>
        )}
      </div>

      {/* Rendered Score Viewport */}
      <div
        ref={viewportRef}
        className="relative max-h-[680px] min-h-[380px] overflow-auto bg-[var(--tab-bg)] p-3 sm:p-5 tab-scroll"
      >
        {loading && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--tab-bg)]/85 backdrop-blur-[1px]">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" />
            <span className="text-xs text-[var(--ink-secondary)]">
              正在渲染 Guitar Pro 专业乐谱…
            </span>
          </div>
        )}

        {error && (
          <div className="flex min-h-[300px] items-center justify-center p-6 text-center">
            <div className="max-w-md space-y-2 rounded-xl border bg-[var(--surface)] p-5">
              <div className="text-sm font-medium text-[var(--ink)]">乐谱加载失败</div>
              <p className="text-xs text-[var(--ink-secondary)]">{error}</p>
            </div>
          </div>
        )}

        <div ref={surfaceRef} />
      </div>
    </div>
  );
}
