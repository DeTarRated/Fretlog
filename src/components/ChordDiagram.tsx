import type { ChordShape } from '../types';

interface ChordDiagramProps {
  chord: ChordShape;
  size?: 'sm' | 'md';
}

export function ChordDiagram({ chord, size = 'md' }: ChordDiagramProps) {
  const baseFret = chord.baseFret ?? 1;
  const numFrets = 5;
  const width = size === 'sm' ? 148 : 176;
  const height = size === 'sm' ? 170 : 198;

  const padLeft = 28;
  const padRight = 18;
  const padTop = 34;
  const padBottom = 22;

  const gridWidth = width - padLeft - padRight;
  const gridHeight = height - padTop - padBottom;
  const stringGap = gridWidth / 5;
  const fretGap = gridHeight / numFrets;

  const stringLabels = ['E', 'A', 'D', 'G', 'B', 'e'];

  const getStringX = (idx: number) => padLeft + idx * stringGap;
  const getFretY = (relFret: number) => padTop + (relFret - 0.5) * fretGap;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="select-none"
      width={width}
      height={height}
      aria-label={`${chord.name} 吉他指型图`}
    >
      {/* Nut or base fret indicator */}
      {baseFret === 1 ? (
        <line
          x1={padLeft - 1}
          y1={padTop}
          x2={padLeft + gridWidth + 1}
          y2={padTop}
          stroke="var(--ink)"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      ) : (
        <>
          <line
            x1={padLeft}
            y1={padTop}
            x2={padLeft + gridWidth}
            y2={padTop}
            stroke="var(--border-strong)"
            strokeWidth={1.5}
          />
          <text
            x={padLeft - 8}
            y={padTop + fretGap * 0.65}
            textAnchor="end"
            fill="var(--ink-secondary)"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
          >
            {baseFret}fr
          </text>
        </>
      )}

      {/* Fret horizontal lines */}
      {Array.from({ length: numFrets }, (_, i) => {
        const y = padTop + (i + 1) * fretGap;
        return (
          <line
            key={i}
            x1={padLeft}
            y1={y}
            x2={padLeft + gridWidth}
            y2={y}
            stroke="var(--border-strong)"
            strokeWidth={1}
          />
        );
      })}

      {/* 6 vertical strings with subtle thickness taper */}
      {stringLabels.map((label, idx) => {
        const x = getStringX(idx);
        const strokeWidth = 1.8 - idx * 0.16;
        return (
          <g key={label + idx}>
            <line
              x1={x}
              y1={padTop}
              x2={x}
              y2={padTop + gridHeight}
              stroke="var(--ink-muted)"
              strokeWidth={strokeWidth}
              opacity={0.7}
            />
            <text
              x={x}
              y={height - 5}
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* Barre indicator */}
      {chord.barre && (
        <rect
          x={getStringX(chord.barre.fromString) - 7}
          y={getFretY(chord.barre.fret - baseFret + 1) - 7}
          width={
            getStringX(chord.barre.toString) - getStringX(chord.barre.fromString) + 14
          }
          height={14}
          rx={7}
          fill="var(--accent)"
          opacity={0.92}
        />
      )}

      {/* Open / Muted indicators and fret dots */}
      {chord.frets.map((fret, idx) => {
        const x = getStringX(idx);
        const finger = chord.fingers[idx];

        if (fret === -1) {
          return (
            <text
              key={idx}
              x={x}
              y={padTop - 11}
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="500"
            >
              ×
            </text>
          );
        }

        if (fret === 0) {
          return (
            <circle
              key={idx}
              cx={x}
              cy={padTop - 15}
              r={4.2}
              fill="none"
              stroke="var(--ink-secondary)"
              strokeWidth={1.5}
            />
          );
        }

        const relFret = fret - baseFret + 1;
        if (relFret < 1 || relFret > numFrets) return null;

        const isCoveredByBarre =
          chord.barre &&
          chord.barre.fret === fret &&
          idx >= chord.barre.fromString &&
          idx <= chord.barre.toString;

        const cy = getFretY(relFret);

        return (
          <g key={idx}>
            {!isCoveredByBarre && (
              <circle
                cx={x}
                cy={cy}
                r={size === 'sm' ? 7.2 : 8.2}
                fill="var(--accent)"
              />
            )}
            {finger > 0 && (
              <text
                x={x}
                y={cy + 3.2}
                textAnchor="middle"
                fill="var(--accent-ink)"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
