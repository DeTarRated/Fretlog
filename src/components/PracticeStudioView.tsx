import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DAILY_ROUTINE } from '../data/studyPlan';
import type { ChordChangeRecord, PracticeLogEntry } from '../types';
import {
  PrecisionMetronome,
  STANDARD_TUNING,
  playReferenceString,
} from '../utils/audio';

interface PracticeStudioViewProps {
  logs: PracticeLogEntry[];
  onAddLog: (entry: PracticeLogEntry) => void;
  onDeleteLog: (id: string) => void;
  chordRecords: ChordChangeRecord[];
  onAddChordRecord: (rec: ChordChangeRecord) => void;
}

const CHORD_PAIRS = [
  'Em7 ↔ Cadd9',
  'Cadd9 ↔ G',
  'G ↔ Dsus4',
  'Em ↔ Am',
  'C ↔ G',
];

const CLEAN_LABELS: Record<PracticeLogEntry['clean'], { text: string; cls: string }> = {
  clean: { text: '干净', cls: 'bg-[var(--sage-soft)] text-[var(--sage)]' },
  mostly: { text: '基本稳定', cls: 'bg-[var(--slate-soft)] text-[var(--slate)]' },
  'needs-work': { text: '需放慢', cls: 'bg-[var(--accent-soft)] text-[var(--accent)]' },
};

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PracticeStudioView({
  logs,
  onAddLog,
  onDeleteLog,
  chordRecords,
  onAddChordRecord,
}: PracticeStudioViewProps) {
  // --- Metronome State ---
  const [bpm, setBpm] = useState<number>(70);
  const [beatsPerBar, setBeatsPerBar] = useState<number>(4);
  const [subdivide, setSubdivide] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const [isSubFlash, setIsSubFlash] = useState<boolean>(false);
  const metroRef = useRef<PrecisionMetronome | null>(null);
  const tapTimesRef = useRef<number[]>([]);

  // --- Tuner reference highlight ---
  const [ringingString, setRingingString] = useState<number | null>(null);

  // --- Daily Routine Timer ---
  const [routineIdx, setRoutineIdx] = useState<number>(0);
  const [routineSeconds, setRoutineSeconds] = useState<number>(DAILY_ROUTINE[0].minutes * 60);
  const [routineRunning, setRoutineRunning] = useState<boolean>(false);

  // --- 1-Minute Chord Change Drill ---
  const [selectedPair, setSelectedPair] = useState<string>(CHORD_PAIRS[0]);
  const [drillSeconds, setDrillSeconds] = useState<number>(60);
  const [drillRunning, setDrillRunning] = useState<boolean>(false);
  const [drillCount, setDrillCount] = useState<number>(0);

  // --- Practice Log Form ---
  const [logItem, setLogItem] = useState('Em7 → Cadd9 → G → Dsus4');
  const [logBpm, setLogBpm] = useState(65);
  const [logClean, setLogClean] = useState<PracticeLogEntry['clean']>('mostly');
  const [logIssue, setLogIssue] = useState('');
  const [logNext, setLogNext] = useState('');
  const [copiedMd, setCopiedMd] = useState(false);

  // Sync metronome engine
  useEffect(() => {
    if (!metroRef.current) {
      metroRef.current = new PrecisionMetronome({
        bpm,
        beatsPerBar,
        subdivide,
        onTick: (beat, sub) => {
          setActiveBeat(beat);
          setIsSubFlash(sub);
        },
      });
    }
    metroRef.current.update({ bpm, beatsPerBar, subdivide });
  }, [bpm, beatsPerBar, subdivide]);

  useEffect(() => {
    if (isPlaying) {
      metroRef.current?.start();
    } else {
      metroRef.current?.stop();
      setActiveBeat(-1);
      setIsSubFlash(false);
    }
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      metroRef.current?.stop();
    };
  }, []);

  // Routine timer interval
  useEffect(() => {
    if (!routineRunning) return;
    const id = window.setInterval(() => {
      setRoutineSeconds((prev) => {
        if (prev <= 1) {
          setRoutineRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [routineRunning]);

  // 1-Minute drill interval
  useEffect(() => {
    if (!drillRunning) return;
    const id = window.setInterval(() => {
      setDrillSeconds((prev) => {
        if (prev <= 1) {
          setDrillRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [drillRunning]);

  const handleTapTempo = () => {
    const now = performance.now();
    const taps = tapTimesRef.current.filter((t) => now - t < 2400);
    taps.push(now);
    tapTimesRef.current = taps.slice(-5);
    if (taps.length >= 2) {
      const intervals = taps.slice(1).map((t, i) => t - taps[i]);
      const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const nextBpm = Math.round(60000 / avgMs);
      if (nextBpm >= 40 && nextBpm <= 220) {
        setBpm(nextBpm);
      }
    }
  };

  const selectRoutineStep = (index: number) => {
    setRoutineRunning(false);
    setRoutineIdx(index);
    setRoutineSeconds(DAILY_ROUTINE[index].minutes * 60);
  };

  const handleSaveDrill = () => {
    if (drillCount <= 0) return;
    onAddChordRecord({
      id: `cr-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      pair: selectedPair,
      count: drillCount,
    });
    setDrillRunning(false);
    setDrillSeconds(60);
    setDrillCount(0);
  };

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logItem.trim()) return;
    onAddLog({
      id: `log-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      item: logItem.trim(),
      bpm: logBpm,
      clean: logClean,
      issue: logIssue.trim() || '—',
      nextStep: logNext.trim() || '—',
    });
    setLogIssue('');
    setLogNext('');
  };

  const handleCopyMarkdownLogs = async () => {
    const header = '| 日期 | 练习项目 | BPM | 状态 | 主要问题 | 下次调整 |\n|---|---|---|---|---|---|';
    const rows = logs.map(
      (l) =>
        `| ${l.date} | ${l.item} | ${l.bpm} | ${CLEAN_LABELS[l.clean].text} | ${l.issue} | ${l.nextStep} |`
    );
    try {
      await navigator.clipboard.writeText([header, ...rows].join('\n'));
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  const currentStep = DAILY_ROUTINE[routineIdx];
  const stepProgress =
    100 - Math.round((routineSeconds / (currentStep.minutes * 60)) * 100);

  return (
    <div className="space-y-8 pb-16">
      {/* Top Row: Metronome + Standard Tuning Reference */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
        {/* Precision Metronome */}
        <section className="rounded-2xl border bg-[var(--surface)] p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--accent)]">
                Studio Metronome
              </p>
              <h1 className="mt-1 font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
                高精度节拍器
              </h1>
            </div>
            <div className="flex items-center gap-1.5">
              {[4, 3, 6].map((sig) => (
                <button
                  key={sig}
                  type="button"
                  onClick={() => setBeatsPerBar(sig)}
                  className={`rounded-md border px-2.5 py-1 font-mono-tab text-xs cursor-pointer ${
                    beatsPerBar === sig
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {sig}/{sig === 6 ? '8' : '4'}
                </button>
              ))}
            </div>
          </div>

          {/* Beat LEDs & BPM Readout */}
          <div className="rounded-xl border bg-[var(--surface-elevated)] p-5 space-y-5 studio-grid">
            <div className="flex items-center justify-center gap-3">
              {Array.from({ length: beatsPerBar }, (_, i) => {
                const lit = isPlaying && activeBeat === i && !isSubFlash;
                return (
                  <div
                    key={i}
                    className={`h-3.5 w-3.5 rounded-full border transition-all duration-75 ${
                      lit
                        ? i === 0
                          ? 'scale-125 border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]'
                          : 'scale-115 border-[var(--ink)] bg-[var(--ink)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface)]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-baseline justify-center gap-2">
              <span className="font-mono-tab text-5xl font-semibold tracking-tight text-[var(--ink)]">
                {bpm}
              </span>
              <span className="font-mono-tab text-xs uppercase text-[var(--ink-muted)]">
                BPM
              </span>
            </div>

            <div className="space-y-3">
              <input
                type="range"
                min={40}
                max={200}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {[-5, -1, 1, 5].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => setBpm((b) => Math.max(40, Math.min(220, b + delta)))}
                      className="rounded-md border bg-[var(--surface)] px-2.5 py-1 font-mono-tab text-xs text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {[60, 70, 80, 96].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBpm(preset)}
                      className={`rounded-md px-2 py-1 font-mono-tab text-[11px] cursor-pointer ${
                        bpm === preset
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition cursor-pointer ${
                isPlaying
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--ink)] text-[var(--bg)] hover:opacity-90'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? '停止节拍器' : '启动节拍器'}</span>
            </button>

            <button
              type="button"
              onClick={handleTapTempo}
              className="rounded-xl border bg-[var(--surface-elevated)] px-4 py-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              Tap 测速
            </button>

            <button
              type="button"
              onClick={() => setSubdivide((s) => !s)}
              className={`rounded-xl border px-3.5 py-3 font-mono-tab text-xs font-medium transition cursor-pointer ${
                subdivide
                  ? 'border-[var(--slate)] bg-[var(--slate-soft)] text-[var(--slate)]'
                  : 'bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              8分细分 {subdivide ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* Reference Tuner + 35-Minute Routine Timer */}
        <div className="space-y-6">
          {/* Standard Tuning Reference */}
          <section className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--slate)]">
                  Standard Tuning
                </p>
                <h2 className="mt-0.5 font-serif-editorial text-xl text-[var(--ink)]">
                  标准调弦基准音（E A D G B e）
                </h2>
              </div>
              <Volume2 className="h-4 w-4 text-[var(--ink-muted)]" />
            </div>

            <div className="grid grid-cols-6 gap-2">
              {STANDARD_TUNING.map((str) => {
                const active = ringingString === str.stringNum;
                return (
                  <button
                    key={str.stringNum}
                    type="button"
                    onClick={() => {
                      setRingingString(str.stringNum);
                      playReferenceString(str.midi);
                      window.setTimeout(() => {
                        setRingingString((prev) => (prev === str.stringNum ? null : prev));
                      }, 900);
                    }}
                    className={`flex flex-col items-center rounded-xl border py-3 transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="font-mono-tab text-[10px] text-[var(--ink-muted)]">
                      {str.stringNum}弦
                    </span>
                    <span className="mt-1 font-serif-editorial text-xl font-semibold">
                      {str.label}
                    </span>
                    <span className="mt-0.5 font-mono-tab text-[10px] text-[var(--ink-muted)]">
                      {Math.round(str.freq)}Hz
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Guided 35-Min Routine Timer */}
          <section className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="font-serif-editorial text-xl text-[var(--ink)]">
                  每日 35 分钟分段计时
                </h2>
              </div>
              <span className="font-mono-tab text-2xl font-semibold text-[var(--ink)]">
                {formatClock(routineSeconds)}
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${stepProgress}%` }}
              />
            </div>

            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              <strong className="text-[var(--ink)]">{currentStep.title}：</strong>
              {currentStep.detail}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {DAILY_ROUTINE.map((step, idx) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => selectRoutineStep(idx)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] transition cursor-pointer ${
                    idx === routineIdx
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {step.title.slice(0, 4)} · {step.minutes}m
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRoutineRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--bg)] hover:opacity-90 cursor-pointer"
              >
                {routineRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{routineRunning ? '暂停' : '开始本段'}</span>
              </button>
              <button
                type="button"
                onClick={() => selectRoutineStep(routineIdx)}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>重置</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row: 1-Minute Chord Change Drill + Practice Log Table */}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        {/* 1-Minute Chord Change Drill */}
        <section className="rounded-2xl border bg-[var(--surface)] p-6 space-y-5">
          <div>
            <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--sage)]">
              1-Minute Drill
            </p>
            <h2 className="mt-1 font-serif-editorial text-2xl text-[var(--ink)]">
              一分钟换和弦计数
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              只统计「按干净且无明显停顿」的切换次数，用来对比两周间的进步。
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CHORD_PAIRS.map((pair) => (
              <button
                key={pair}
                type="button"
                onClick={() => setSelectedPair(pair)}
                className={`rounded-md border px-2.5 py-1 font-mono-tab text-xs cursor-pointer ${
                  selectedPair === pair
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {pair}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border bg-[var(--surface-elevated)] p-4">
            <div className="text-center">
              <div className="text-[11px] text-[var(--ink-muted)]">倒计时</div>
              <div className="mt-1 font-mono-tab text-3xl font-semibold text-[var(--ink)]">
                {formatClock(drillSeconds)}
              </div>
            </div>
            <div className="text-center border-l">
              <div className="text-[11px] text-[var(--ink-muted)]">干净次数</div>
              <div className="mt-1 font-mono-tab text-3xl font-semibold text-[var(--accent)]">
                {drillCount}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (drillSeconds === 0) setDrillSeconds(60);
                setDrillRunning((r) => !r);
              }}
              className="rounded-lg bg-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--bg)] cursor-pointer"
            >
              {drillRunning ? '暂停' : '开始 60s'}
            </button>
            <button
              type="button"
              onClick={() => setDrillCount((c) => c + 1)}
              className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2 font-mono-tab text-xs font-semibold text-[var(--accent)] cursor-pointer"
            >
              +1 次
            </button>
            <button
              type="button"
              onClick={handleSaveDrill}
              disabled={drillCount === 0}
              className="rounded-lg border px-3 py-2 text-xs font-medium text-[var(--ink)] disabled:opacity-40 cursor-pointer"
            >
              记录成绩
            </button>
            <button
              type="button"
              onClick={() => {
                setDrillRunning(false);
                setDrillSeconds(60);
                setDrillCount(0);
              }}
              className="ml-auto rounded-lg p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              title="清零"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {chordRecords.length > 0 && (
            <div className="space-y-1.5 border-t pt-4">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">最近记录</div>
              <div className="max-h-36 space-y-1.5 overflow-y-auto tab-scroll">
                {chordRecords.slice(0, 6).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between rounded-lg bg-[var(--surface-subtle)] px-3 py-1.5 font-mono-tab text-xs"
                  >
                    <span className="text-[var(--ink)]">{rec.pair}</span>
                    <span className="text-[var(--accent)] font-semibold">{rec.count} 次</span>
                    <span className="text-[11px] text-[var(--ink-muted)]">{rec.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Practice Log Table */}
        <section className="rounded-2xl border bg-[var(--surface)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--ink-muted)]">
                Practice Journal
              </p>
              <h2 className="mt-1 font-serif-editorial text-2xl text-[var(--ink)]">
                练习复盘记录表
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopyMarkdownLogs}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              {copiedMd ? <Check className="h-3.5 w-3.5 text-[var(--sage)]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedMd ? '已复制 Markdown' : '复制为 Markdown'}</span>
            </button>
          </div>

          {/* Quick Add Entry */}
          <form onSubmit={handleAddLogSubmit} className="grid gap-2.5 rounded-xl border bg-[var(--surface-subtle)] p-3.5 sm:grid-cols-12">
            <input
              type="text"
              required
              value={logItem}
              onChange={(e) => setLogItem(e.target.value)}
              placeholder="练习项目"
              className="sm:col-span-5 rounded-lg border bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)]"
            />
            <input
              type="number"
              min={30}
              max={240}
              value={logBpm}
              onChange={(e) => setLogBpm(Number(e.target.value) || 60)}
              placeholder="BPM"
              className="sm:col-span-2 rounded-lg border bg-[var(--surface)] px-2.5 py-1.5 font-mono-tab text-xs text-[var(--ink)]"
            />
            <select
              value={logClean}
              onChange={(e) => setLogClean(e.target.value as PracticeLogEntry['clean'])}
              className="sm:col-span-3 rounded-lg border bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
            >
              <option value="clean">干净</option>
              <option value="mostly">基本稳定</option>
              <option value="needs-work">需放慢</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-xs font-medium text-[var(--bg)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>记录</span>
            </button>
            <input
              type="text"
              value={logIssue}
              onChange={(e) => setLogIssue(e.target.value)}
              placeholder="主要问题（例如：换 G 和弦略慢 / 2 弦闷音）"
              className="sm:col-span-6 rounded-lg border bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)]"
            />
            <input
              type="text"
              value={logNext}
              onChange={(e) => setLogNext(e.target.value)}
              placeholder="下次调整（例如：降至 60 BPM，无名指不离弦）"
              className="sm:col-span-6 rounded-lg border bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)]"
            />
          </form>

          {/* Table */}
          <div className="overflow-x-auto tab-scroll">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[var(--ink-muted)]">
                  <th className="pb-2.5 pr-3 font-medium">日期</th>
                  <th className="pb-2.5 pr-3 font-medium">项目</th>
                  <th className="pb-2.5 pr-3 font-medium">BPM</th>
                  <th className="pb-2.5 pr-3 font-medium">状态</th>
                  <th className="pb-2.5 pr-3 font-medium">问题 / 下次调整</th>
                  <th className="pb-2.5 w-8" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[var(--ink-muted)]">
                      还没有练习记录，练完 30 秒录音后写下第一条复盘吧。
                    </td>
                  </tr>
                ) : (
                  logs.map((entry) => (
                    <tr key={entry.id} className="align-top">
                      <td className="py-3 pr-3 font-mono-tab text-[11px] text-[var(--ink-muted)] whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="py-3 pr-3 font-medium text-[var(--ink)]">
                        {entry.item}
                      </td>
                      <td className="py-3 pr-3 font-mono-tab text-[var(--ink-secondary)]">
                        {entry.bpm}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${CLEAN_LABELS[entry.clean].cls}`}
                        >
                          {CLEAN_LABELS[entry.clean].text}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-[var(--ink-secondary)] leading-relaxed">
                        <div>{entry.issue}</div>
                        {entry.nextStep !== '—' && (
                          <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                            → {entry.nextStep}
                          </div>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteLog(entry.id)}
                          className="text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
                          title="删除记录"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
