// Standard tuning open string MIDI note numbers: E2, A2, D3, G3, B3, E4
const OPEN_STRING_MIDI = [40, 45, 50, 55, 59, 64] as const;

export const STANDARD_TUNING = [
  { stringNum: 6, label: 'E', octave: 'E2', midi: 40, freq: 82.41 },
  { stringNum: 5, label: 'A', octave: 'A2', midi: 45, freq: 110.0 },
  { stringNum: 4, label: 'D', octave: 'D3', midi: 50, freq: 146.83 },
  { stringNum: 3, label: 'G', octave: 'G3', midi: 55, freq: 196.0 },
  { stringNum: 2, label: 'B', octave: 'B3', midi: 59, freq: 246.94 },
  { stringNum: 1, label: 'e', octave: 'E4', midi: 64, freq: 329.63 },
] as const;

let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Synthesizes a warm, clean electric guitar pluck at a given start time.
 */
export function playGuitarNote(
  midi: number,
  startTimeOffset = 0,
  duration = 2.1,
  gainPeak = 0.16
): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime + startTimeOffset;
  const freq = midiToFreq(midi);

  // Dual oscillators for rich, clean electric guitar tone
  const oscMain = ctx.createOscillator();
  const oscHarmonic = ctx.createOscillator();
  oscMain.type = 'triangle';
  oscHarmonic.type = 'sawtooth';
  oscMain.frequency.setValueAtTime(freq, now);
  oscHarmonic.frequency.setValueAtTime(freq * 2, now);

  const mainGain = ctx.createGain();
  const harmGain = ctx.createGain();
  mainGain.gain.setValueAtTime(0.82, now);
  harmGain.gain.setValueAtTime(0.14, now);

  // Pluck brightness filter that mellows over time
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 9, 4600), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, 420), now + 0.45);
  filter.Q.setValueAtTime(1.2, now);

  // Amplitude envelope
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(gainPeak, now + 0.009);
  env.gain.exponentialRampToValueAtTime(gainPeak * 0.42, now + 0.35);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscMain.connect(mainGain);
  oscHarmonic.connect(harmGain);
  mainGain.connect(filter);
  harmGain.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  oscMain.start(now);
  oscHarmonic.start(now);
  oscMain.stop(now + duration + 0.05);
  oscHarmonic.stop(now + duration + 0.05);
}

export function playChord(
  frets: readonly number[],
  capo = 0,
  mode: 'strum' | 'arpeggio' = 'strum'
): void {
  const stepSeconds = mode === 'strum' ? 0.036 : 0.16;
  let playableIndex = 0;

  frets.forEach((fret, stringIndex) => {
    if (fret < 0) return;
    const midi = OPEN_STRING_MIDI[stringIndex] + fret + capo;
    playGuitarNote(midi, playableIndex * stepSeconds, mode === 'strum' ? 2.2 : 1.7, 0.13);
    playableIndex += 1;
  });
}

export function playReferenceString(midi: number): void {
  playGuitarNote(midi, 0, 2.8, 0.22);
}

/**
 * Clean woodblock/studio click for the precision metronome.
 */
export function scheduleMetronomeClick(
  ctx: AudioContext,
  time: number,
  kind: 'accent' | 'beat' | 'sub'
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const freq = kind === 'accent' ? 1320 : kind === 'beat' ? 920 : 660;
  const peak = kind === 'accent' ? 0.34 : kind === 'beat' ? 0.2 : 0.1;

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.032);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(peak, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.042);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + 0.05);
}

export interface MetronomeOptions {
  bpm: number;
  beatsPerBar: number;
  subdivide: boolean;
  onTick?: (beatIndex: number, isSubdivision: boolean) => void;
}

/**
 * Drift-free Web Audio look-ahead metronome engine.
 */
export class PrecisionMetronome {
  private timerId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private isRunning = false;
  private options: MetronomeOptions;

  constructor(options: MetronomeOptions) {
    this.options = options;
  }

  public update(partial: Partial<MetronomeOptions>): void {
    this.options = { ...this.options, ...partial };
  }

  public start(): void {
    if (this.isRunning) return;
    const ctx = getAudioContext();
    this.isRunning = true;
    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.04;
    this.scheduler();
    this.timerId = window.setInterval(() => this.scheduler(), 25);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduler(): void {
    if (!this.isRunning) return;
    const ctx = getAudioContext();
    const lookaheadSec = 0.1;

    while (this.nextNoteTime < ctx.currentTime + lookaheadSec) {
      const stepsPerBeat = this.options.subdivide ? 2 : 1;
      const totalSteps = this.options.beatsPerBar * stepsPerBeat;
      const stepInBar = this.currentStep % totalSteps;
      const isSub = this.options.subdivide && stepInBar % 2 === 1;
      const beatIndex = Math.floor(stepInBar / stepsPerBeat);

      const kind = isSub ? 'sub' : beatIndex === 0 ? 'accent' : 'beat';
      scheduleMetronomeClick(ctx, this.nextNoteTime, kind);

      const delayMs = Math.max(0, (this.nextNoteTime - ctx.currentTime) * 1000);
      const onTick = this.options.onTick;
      if (onTick) {
        window.setTimeout(() => {
          if (this.isRunning) {
            onTick(beatIndex, isSub);
          }
        }, delayMs);
      }

      const secondsPerBeat = 60 / Math.max(30, Math.min(240, this.options.bpm));
      this.nextNoteTime += secondsPerBeat / stepsPerBeat;
      this.currentStep += 1;
    }
  }
}

export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export function transposeChordName(chordName: string, semitones: number): string {
  if (semitones === 0) return chordName;
  const match = chordName.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chordName;
  const [, root, suffix] = match;
  const normalizedMap: Record<string, number> = {
    C: 0, 'C#': 1, Db: 1,
    D: 2, 'D#': 3, Eb: 3,
    E: 4,
    F: 5, 'F#': 6, Gb: 6,
    G: 7, 'G#': 8, Ab: 8,
    A: 9, 'A#': 10, Bb: 10,
    B: 11,
  };
  const idx = normalizedMap[root];
  if (idx === undefined) return chordName;
  const nextRoot = CHROMATIC_NOTES[(idx + semitones + 120) % 12];
  return `${nextRoot}${suffix}`;
}
