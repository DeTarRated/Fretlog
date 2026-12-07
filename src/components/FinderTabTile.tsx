import { Heart } from 'lucide-react';
import type { GuitarTab } from '../types';

interface FinderTabTileProps {
  tab: GuitarTab;
  onOpen: (tab: GuitarTab) => void;
  compact?: boolean;
}

/**
 * macOS Finder-inspired Icon View tile for guitar scores & exercises.
 * Renders a folded-corner sheet-music document icon with delicate 6-string TAB lines.
 */
export function FinderTabTile({ tab, onOpen, compact = false }: FinderTabTileProps) {
  const isGp = tab.format === 'gp' && Boolean(tab.gpUrl || tab.gpStorageId);

  return (
    <button
      type="button"
      onClick={() => onOpen(tab)}
      className={`group flex flex-col items-center rounded-2xl text-center transition-colors duration-150 hover:bg-[var(--surface-subtle)]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/50 cursor-pointer ${
        compact ? 'px-3 py-3.5' : 'px-3 py-4'
      }`}
    >
      {/* Document Sheet Icon */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-200 ease-out group-hover:-translate-y-1 ${
          compact ? 'h-[98px] w-[80px]' : 'h-[118px] w-[96px]'
        }`}
      >
        <svg
          viewBox="0 0 96 118"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full drop-shadow-[0_4px_10px_rgba(25,24,22,0.08)] dark:drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          {/* Paper sheet body with dog-ear fold */}
          <path
            d="M12 2H66L92 28V106C92 111.523 87.5228 116 82 116H12C6.47715 116 2 111.523 2 106V12C2 6.47715 6.47715 2 12 2Z"
            className="fill-[var(--surface)] stroke-[var(--border-strong)]"
            strokeWidth="1.5"
          />

          {/* Top accent ribbon for GP scores */}
          {isGp && (
            <path
              d="M12 2.75H65.6L91.25 28.4V31H2.75V12C2.75 6.89 6.89 2.75 12 2.75Z"
              className="fill-[var(--accent-soft)]"
              opacity="0.55"
            />
          )}

          {/* Folded dog-ear corner */}
          <path
            d="M66 2V20C66 24.4183 69.5817 28 74 28H92L66 2Z"
            className="fill-[var(--surface-subtle)] stroke-[var(--border-strong)]"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Delicate 6-string TAB staff lines */}
          {[42, 49, 56, 63, 70, 77].map((y) => (
            <line
              key={y}
              x1="15"
              y1={y}
              x2="80"
              y2={y}
              className="stroke-[var(--border-strong)]"
              strokeWidth="1"
              opacity="0.85"
            />
          ))}

          {/* Left barline & subtle beat barline */}
          <line
            x1="15"
            y1="42"
            x2="15"
            y2="77"
            className="stroke-[var(--ink-muted)]"
            strokeWidth="1.2"
            opacity="0.7"
          />
          <line
            x1="50"
            y1="42"
            x2="50"
            y2="77"
            className="stroke-[var(--border-strong)]"
            strokeWidth="1"
            opacity="0.8"
          />

          {/* Minimalist note markers on the 6 lines */}
          {isGp ? (
            <>
              <circle cx="25" cy="70" r="2.6" className="fill-[var(--accent)]" />
              <circle cx="34" cy="56" r="2.6" className="fill-[var(--ink)]" opacity="0.82" />
              <circle cx="43" cy="49" r="2.6" className="fill-[var(--ink)]" opacity="0.82" />
              <circle cx="59" cy="63" r="2.6" className="fill-[var(--accent)]" />
              <circle cx="68" cy="49" r="2.6" className="fill-[var(--ink)]" opacity="0.82" />
              <circle cx="75" cy="42" r="2.6" className="fill-[var(--ink)]" opacity="0.82" />
            </>
          ) : (
            <>
              <rect x="22" y="54" width="16" height="3" rx="1.5" className="fill-[var(--ink-muted)]" opacity="0.55" />
              <rect x="22" y="61" width="22" height="3" rx="1.5" className="fill-[var(--ink-muted)]" opacity="0.35" />
              <rect x="55" y="47" width="18" height="3" rx="1.5" className="fill-[var(--ink-muted)]" opacity="0.45" />
            </>
          )}
        </svg>

        {/* Format badge pinned cleanly near bottom of sheet */}
        <span
          className={`pointer-events-none absolute bottom-2.5 font-mono-tab text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
            isGp
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)] border'
          }`}
        >
          {isGp ? 'GP' : 'NOTE'}
        </span>

        {/* Subtle favorite indicator */}
        {tab.favorite && (
          <span
            className="pointer-events-none absolute left-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--surface)]/90"
            aria-label="已收藏"
          >
            <Heart className="h-2.5 w-2.5 fill-[var(--accent)] text-[var(--accent)]" />
          </span>
        )}
      </div>

      {/* Centered Finder-style Label */}
      <div className="mt-2.5 w-full max-w-[144px] space-y-0.5">
        <div className="line-clamp-2 rounded-md px-1 py-0.5 text-[13px] font-medium leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
          {tab.title}
        </div>
        <div className="truncate text-[11px] text-[var(--ink-secondary)]">{tab.artist}</div>
        <div className="font-mono-tab text-[10px] text-[var(--ink-muted)]">
          {tab.bpm} BPM{tab.capo > 0 ? ` · Capo ${tab.capo}` : ''}
        </div>
      </div>
    </button>
  );
}
