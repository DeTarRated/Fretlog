import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Disc3,
  SlidersHorizontal,
} from 'lucide-react';
import {
  FUTURE_ROADMAP,
  MUSIC_TASTE_PROFILE,
  STAGE_CHECKLIST,
  STUDY_WEEKS,
  TONE_TIPS,
} from '../data/studyPlan';
import type { GuitarTab } from '../types';
import { FinderTabTile } from './FinderTabTile';
import { TabScoreDetail } from './TabScoreDetail';

interface StudyPlanViewProps {
  tabs: GuitarTab[];
  darkMode: boolean;
  completedDays: string[];
  onToggleDay: (dayId: string) => void;
  completedChecks: string[];
  onToggleCheck: (checkId: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function StudyPlanView({
  tabs,
  darkMode,
  completedDays,
  onToggleDay,
  completedChecks,
  onToggleCheck,
  onToggleFavorite,
}: StudyPlanViewProps) {
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [selectedPracticeId, setSelectedPracticeId] = useState<string | null>(null);

  const practiceTabs = useMemo(
    () => tabs.filter((t) => t.category !== 'song'),
    [tabs]
  );

  const activePracticeTab = selectedPracticeId
    ? practiceTabs.find((t) => t.id === selectedPracticeId) ?? null
    : null;

  const totalDays = STUDY_WEEKS.reduce((acc, w) => acc + w.days.length, 0);
  const checklistPct = Math.round((completedChecks.length / STAGE_CHECKLIST.length) * 100);
  const currentWeek = STUDY_WEEKS.find((w) => w.week === activeWeek) ?? STUDY_WEEKS[0];

  if (activePracticeTab) {
    return (
      <TabScoreDetail
        tab={activePracticeTab}
        darkMode={darkMode}
        backLabel="返回学习路线"
        onBack={() => setSelectedPracticeId(null)}
        onToggleFavorite={onToggleFavorite}
      />
    );
  }

  return (
    <div className="space-y-10 pb-16">
      {/* 01 · Practice TABs (Exercises & Riffs) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
              练习 TAB 谱
            </h1>
            <span className="font-mono-tab text-xs text-[var(--ink-muted)]">
              {practiceTabs.length} 项
            </span>
          </div>
          <span className="font-mono-tab text-xs text-[var(--ink-muted)]">
            打卡 {completedDays.length}/{totalDays} 天
          </span>
        </div>

        <div className="rounded-2xl border bg-[var(--surface)] p-4 sm:p-6">
          {practiceTabs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
              暂无练习 TAB 谱。
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
              {practiceTabs.map((tab) => (
                <FinderTabTile
                  key={tab.id}
                  tab={tab}
                  compact
                  onOpen={(clicked) => setSelectedPracticeId(clicked.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 02 · Four-Week Interactive Schedule */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
            四周阶梯练习计划
          </h2>

          <div className="flex flex-wrap gap-2">
            {STUDY_WEEKS.map((w) => {
              const weekDone = w.days.filter((d) => completedDays.includes(d.id)).length;
              const isSelected = w.week === activeWeek;
              return (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setActiveWeek(w.week)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>第 {w.week} 周</span>
                  <span className="ml-1.5 font-mono-tab opacity-70">
                    {weekDone}/{w.days.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border bg-[var(--surface)] overflow-hidden">
          <div className="border-b bg-[var(--surface-elevated)] px-6 py-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono-tab text-xs text-[var(--ink-muted)]">
                {currentWeek.subtitle}
              </div>
              <h3 className="mt-0.5 text-lg font-semibold text-[var(--ink)]">
                第 {currentWeek.week} 周：{currentWeek.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                重点：{currentWeek.focus}
              </p>
            </div>
            <div className="rounded-lg border bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)] max-w-sm">
              <span className="font-medium text-[var(--ink)]">本周达标：</span>
              {currentWeek.milestone}
            </div>
          </div>

          <div className="divide-y">
            {currentWeek.days.map((task) => {
              const checked = completedDays.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleDay(task.id)}
                  className="flex w-full items-start gap-4 px-6 py-4 text-left transition hover:bg-[var(--surface-subtle)]/60 cursor-pointer"
                >
                  <div className="mt-0.5 shrink-0">
                    {checked ? (
                      <CheckCircle2 className="h-5 w-5 text-[var(--sage)]" />
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--border-strong)]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 grid gap-1 sm:grid-cols-[80px_1fr_1.2fr] sm:items-baseline sm:gap-4">
                    <span className="font-mono-tab text-xs font-medium text-[var(--ink-muted)]">
                      {task.day}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        checked ? 'line-through text-[var(--ink-muted)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      {task.focus}
                    </span>
                    <span className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {task.goal}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 · Two-column: Stage Checklist + Musical Taste & Tone */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Stage Checklist */}
        <div className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial text-2xl text-[var(--ink)]">
              四周阶段自测清单
            </h2>
            <span className="font-mono-tab text-sm font-medium text-[var(--ink-secondary)]">
              {checklistPct}%
            </span>
          </div>

          <div className="space-y-2">
            {STAGE_CHECKLIST.map((item) => {
              const done = completedChecks.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleCheck(item.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
                    done
                      ? 'bg-[var(--sage-soft)]/50 border-[var(--sage)]/30'
                      : 'bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      done
                        ? 'border-[var(--sage)] bg-[var(--sage)] text-white'
                        : 'border-[var(--border-strong)] bg-[var(--surface)]'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={`flex-1 text-sm leading-snug ${
                      done ? 'line-through text-[var(--ink-muted)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {item.text}
                  </span>
                  <span className="font-mono-tab text-[11px] text-[var(--ink-muted)]">
                    {item.weekHint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Taste & Tone + Future Roadmap */}
        <div className="space-y-6">
          <div className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Disc3 className="h-4 w-4 text-[var(--accent)]" />
              <h3 className="font-serif-editorial text-xl text-[var(--ink)]">
                音乐审美与训练映射
              </h3>
            </div>
            <div className="space-y-3">
              {MUSIC_TASTE_PROFILE.map((row) => (
                <div
                  key={row.genre}
                  className="rounded-xl border bg-[var(--surface-elevated)] p-3.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink)]">{row.genre}</span>
                    <span className="font-mono-tab text-xs text-[var(--accent)]">
                      {row.artists}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {row.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[var(--slate)]" />
              <h3 className="font-serif-editorial text-xl text-[var(--ink)]">
                四周之后的进阶路线
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {FUTURE_ROADMAP.map((stage) => (
                <div
                  key={stage.phase}
                  className="rounded-xl border bg-[var(--surface-elevated)] p-4 space-y-2"
                >
                  <div className="font-mono-tab text-xs uppercase text-[var(--slate)]">
                    {stage.phase}
                  </div>
                  <div className="text-sm font-semibold text-[var(--ink)]">{stage.title}</div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {stage.points.map((pt) => (
                      <li key={pt} className="flex gap-1.5">
                        <span className="text-[var(--ink-muted)]">·</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border bg-[var(--surface)] p-6 space-y-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[var(--ink-secondary)]" />
              <h3 className="font-serif-editorial text-xl text-[var(--ink)]">
                音色与设备备忘
              </h3>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {TONE_TIPS.map((tip) => (
                <div key={tip.label} className="rounded-lg bg-[var(--surface-subtle)] p-3">
                  <div className="font-mono-tab text-xs font-medium text-[var(--ink)]">
                    {tip.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {tip.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
