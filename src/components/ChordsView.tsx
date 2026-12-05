import { useState } from 'react';
import { Music, Sliders, Volume2 } from 'lucide-react';
import { CHORD_CATEGORIES, CHORD_SHAPES, TAB_SYMBOLS } from '../data/chords';
import type { ChordCategory } from '../types';
import { playChord, transposeChordName } from '../utils/audio';
import { ChordDiagram } from './ChordDiagram';

export function ChordsView() {
  const [category, setCategory] = useState<ChordCategory | 'all'>('all');
  const [capo, setCapo] = useState<number>(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [tabFretInput, setTabFretInput] = useState<number>(3);

  const filteredChords =
    category === 'all'
      ? CHORD_SHAPES
      : CHORD_SHAPES.filter((c) => c.category === category);

  const handlePlay = (id: string, frets: readonly number[], mode: 'strum' | 'arpeggio') => {
    setPlayingId(`${id}-${mode}`);
    playChord(frets, capo, mode);
    window.setTimeout(() => {
      setPlayingId((prev) => (prev === `${id}-${mode}` ? null : prev));
    }, 650);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header & Controls */}
      <div className="flex flex-col gap-5 rounded-2xl border bg-[var(--surface)] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--accent)]">
            Interactive Fretboard Atlas
          </p>
          <h1 className="mt-1 font-serif-editorial text-3xl text-[var(--ink)]">
            常用和弦与指型速查
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            点击任意和弦即可清音试听扫弦或分解音色；调整变调夹可实时预览实际听感音高。
          </p>
        </div>

        {/* Capo Selector */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-[var(--surface-subtle)] px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
            <Sliders className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Capo 变调夹</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCapo((c) => Math.max(0, c - 1))}
              className="h-7 w-7 rounded-md border bg-[var(--surface)] font-mono-tab text-sm text-[var(--ink)] hover:bg-[var(--surface-elevated)] cursor-pointer"
            >
              -
            </button>
            <span className="w-12 text-center font-mono-tab text-sm font-semibold text-[var(--ink)]">
              {capo === 0 ? 'OFF' : `+${capo}`}
            </span>
            <button
              type="button"
              onClick={() => setCapo((c) => Math.min(9, c + 1))}
              className="h-7 w-7 rounded-md border bg-[var(--surface)] font-mono-tab text-sm text-[var(--ink)] hover:bg-[var(--surface-elevated)] cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CHORD_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Chord Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredChords.map((chord) => {
          const fretCode = chord.frets.map((f) => (f < 0 ? 'x' : String(f))).join('');
          const soundingName =
            capo > 0 && !chord.name.includes('八度')
              ? transposeChordName(chord.name, capo)
              : null;

          return (
            <article
              key={chord.id}
              className="flex flex-col justify-between rounded-2xl border bg-[var(--surface)] p-5 transition hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <h2 className="font-serif-editorial text-2xl text-[var(--ink)]">
                        {chord.name}
                      </h2>
                      {soundingName && (
                        <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono-tab text-xs font-medium text-[var(--accent)]">
                          实音 {soundingName}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">{chord.fullName}</p>
                  </div>

                  <div className="text-right">
                    <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-1 font-mono-tab text-xs font-medium text-[var(--ink)]">
                      {fretCode}
                    </span>
                    <div className="mt-1 font-mono-tab text-[10px] text-[var(--ink-muted)]">
                      Stage {chord.stage}
                    </div>
                  </div>
                </div>

                {/* Diagram centered */}
                <div className="my-4 flex justify-center rounded-xl bg-[var(--surface-elevated)] py-3 border">
                  <ChordDiagram chord={chord} />
                </div>

                {/* Notes & Tip */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[var(--ink-muted)]">组成音:</span>
                    {Array.from(new Set(chord.notes)).map((note) => (
                      <span
                        key={note}
                        className="rounded border bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono-tab text-[11px] text-[var(--ink-secondary)]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs font-medium text-[var(--ink)]">{chord.vibe}</p>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {chord.tip}
                  </p>
                </div>
              </div>

              {/* Audio Preview Buttons */}
              <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => handlePlay(chord.id, chord.frets, 'strum')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                    playingId === `${chord.id}-strum`
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'bg-[var(--surface-elevated)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>扫弦试听</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlay(chord.id, chord.frets, 'arpeggio')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                    playingId === `${chord.id}-arpeggio`
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'bg-[var(--surface-elevated)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  <span>分解试听</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Reference Strip: TAB Symbols & Capo Fret Math */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-[var(--surface)] p-6">
          <h3 className="font-serif-editorial text-xl text-[var(--ink)]">
            六线谱（TAB）常用符号速查
          </h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {TAB_SYMBOLS.map((item) => (
              <div
                key={item.symbol}
                className="flex items-center gap-3 rounded-lg bg-[var(--surface-subtle)] px-3.5 py-2.5"
              >
                <span className="w-14 shrink-0 font-mono-tab text-xs font-semibold text-[var(--accent)]">
                  {item.symbol}
                </span>
                <span className="text-xs text-[var(--ink-secondary)]">{item.meaning}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-[var(--surface)] p-6 space-y-4">
          <h3 className="font-serif-editorial text-xl text-[var(--ink)]">
            变调夹品位换算
          </h3>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            实际按弦品位 = 变调夹品位 + 六线谱数字。当前顶部变调夹为{' '}
            <span className="font-mono-tab font-semibold text-[var(--ink)]">Capo {capo}</span>。
          </p>
          <div className="rounded-xl border bg-[var(--surface-subtle)] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-secondary)]">谱面标记品位</span>
              <input
                type="number"
                min={0}
                max={15}
                value={tabFretInput}
                onChange={(e) => setTabFretInput(Math.max(0, Math.min(15, Number(e.target.value) || 0)))}
                className="w-16 rounded-md border bg-[var(--surface)] px-2 py-1 text-center font-mono-tab text-sm text-[var(--ink)]"
              />
            </div>
            <div className="flex items-center justify-between border-t pt-3 text-sm">
              <span className="text-[var(--ink-secondary)]">指板实际品位</span>
              <span className="font-mono-tab text-lg font-semibold text-[var(--accent)]">
                第 {capo + tabFretInput} 品
              </span>
            </div>
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">
            左手手指编号仅用于和弦图：1 = 食指，2 = 中指，3 = 无名指，4 = 小指。
          </p>
        </div>
      </section>
    </div>
  );
}
