import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Disc3,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  DAILY_ROUTINE,
  FUTURE_ROADMAP,
  MUSIC_TASTE_PROFILE,
  STAGE_CHECKLIST,
  STUDY_WEEKS,
  TONE_TIPS,
} from '../data/studyPlan';
import type { NavTab } from '../types';

interface StudyPlanViewProps {
  completedDays: string[];
  onToggleDay: (dayId: string) => void;
  completedChecks: string[];
  onToggleCheck: (checkId: string) => void;
  onNavigate: (tab: NavTab) => void;
  totalTabsCount: number;
}

export function StudyPlanView({
  completedDays,
  onToggleDay,
  completedChecks,
  onToggleCheck,
  onNavigate,
  totalTabsCount,
}: StudyPlanViewProps) {
  const [activeWeek, setActiveWeek] = useState<number>(1);

  const totalDays = STUDY_WEEKS.reduce((acc, w) => acc + w.days.length, 0);
  const progressPct = Math.round((completedDays.length / totalDays) * 100);
  const checklistPct = Math.round((completedChecks.length / STAGE_CHECKLIST.length) * 100);
  const currentWeek = STUDY_WEEKS.find((w) => w.week === activeWeek) ?? STUDY_WEEKS[0];

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Editorial Section */}
      <section className="rounded-2xl border bg-[var(--surface)] p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.9fr] lg:items-end">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border bg-[var(--surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Shoegaze · 日系独立 · 动画摇滚学习路线</span>
            </div>
            <h1 className="font-serif-editorial text-3xl leading-tight tracking-tight text-[var(--ink)] sm:text-5xl">
              先把和弦与律动弹干净，
              <br />
              再用一首喜欢的歌把它们串起来。
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              每天 35 分钟、每周 5～6 天。现阶段把注意力留给开放与色彩和弦、均匀分解和弦和干净的 Power Chord，
              把节奏与手型打牢，再去攻克更复杂的双吉他编配与 Midwest Emo 乐句。
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-sm font-medium text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
              >
                <span>进入今日 35 分钟练习台</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tabs')}
                className="inline-flex items-center gap-2 rounded-lg border bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                <span>打开我的 TAB 谱库 ({totalTabsCount})</span>
              </button>
            </div>
          </div>

          {/* Progress Metrics Panel */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border bg-[var(--surface-subtle)] p-4 sm:p-5">
            <div className="rounded-lg bg-[var(--surface)] p-4 border">
              <div className="text-xs text-[var(--ink-muted)]">四周打卡进度</div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono-tab text-2xl font-semibold text-[var(--ink)]">
                  {completedDays.length}
                </span>
                <span className="font-mono-tab text-xs text-[var(--ink-muted)]">/ {totalDays} 天</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg bg-[var(--surface)] p-4 border">
              <div className="text-xs text-[var(--ink-muted)]">阶段目标达成</div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono-tab text-2xl font-semibold text-[var(--ink)]">
                  {completedChecks.length}
                </span>
                <span className="font-mono-tab text-xs text-[var(--ink-muted)]">
                  / {STAGE_CHECKLIST.length} 项
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--sage)] transition-all duration-300"
                  style={{ width: `${checklistPct}%` }}
                />
              </div>
            </div>

            <div className="col-span-2 rounded-lg bg-[var(--surface)] p-3.5 border">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>每日结构</span>
                <span className="font-mono-tab text-[var(--ink)]">35 MIN</span>
              </div>
              <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                {DAILY_ROUTINE.map((step, idx) => {
                  const palette = [
                    'bg-[var(--ink-muted)]',
                    'bg-[var(--accent)]',
                    'bg-[var(--slate)]',
                    'bg-[var(--sage)]',
                    'bg-[var(--ink)]',
                  ];
                  return (
                    <div
                      key={step.id}
                      className={palette[idx % palette.length]}
                      style={{ width: `${(step.minutes / 35) * 100}%` }}
                      title={`${step.title} (${step.minutes} 分钟)`}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--ink-secondary)]">
                {DAILY_ROUTINE.map((s) => (
                  <span key={s.id}>
                    {s.title.slice(0, 4)} {s.minutes}m
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four-Week Interactive Schedule */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--accent)]">
              01 · 4-Week Curriculum
            </p>
            <h2 className="mt-1 font-serif-editorial text-2xl sm:text-3xl text-[var(--ink)]">
              四周阶梯练习计划
            </h2>
          </div>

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

      {/* Two-column: Stage Checklist + Musical Taste & Tone */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Stage Checklist */}
        <div className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--sage)]">
                02 · Self Assessment
              </p>
              <h2 className="mt-1 font-serif-editorial text-2xl text-[var(--ink)]">
                四周阶段自测清单
              </h2>
            </div>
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
                  <div className="font-mono-tab text-[11px] uppercase text-[var(--slate)]">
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
