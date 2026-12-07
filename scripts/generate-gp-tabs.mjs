import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as alphaTab from '@coderline/alphatab';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/tabs');

/**
 * Built-in practice & riff scores converted from ASCII TABs into Guitar Pro 7/8 (.gp)
 * so they render and play identically to public/tabs/chronostasis.gp via alphaTab.
 */
const SCORES = [
  {
    fileName: 'anchor-progression.gp',
    tex: `
\\defaultSystemsLayout 4
\\defaultBarNumberDisplay AllBars
\\track ("Clean Guitar" "el.guit.") {
  color "#C45630"
  volume 11
  instrument electricguitarclean
}
  \\staff {
    score
    tabs
  }
    \\tuning (E4 B3 G3 D3 A2 E2) {
      label "Standard Tuning"
    }
    \\chord ("Em7" 3 3 0 2 2 0)
    \\chord ("Cadd9" 3 3 0 2 3 x)
    \\chord ("G" 3 3 0 0 2 3)
    \\chord ("Dsus4" 3 3 2 0 x x)
    \\ts (4 4)
    \\tempo 65
    \\ks g
    \\ro
    \\section ("A" "Em7 - Cadd9 - G - Dsus4")
    (0.6 2.5 2.4 0.3 3.2 3.1).4{ch "Em7" bd}
    (0.6 2.5 2.4 0.3 3.2 3.1).4{bd}
    (0.6 2.5 2.4 0.3 3.2 3.1).4{bd}
    (0.6 2.5 2.4 0.3 3.2 3.1).4{bd}
    |
    (3.5 2.4 0.3 3.2 3.1).4{ch "Cadd9" bd}
    (3.5 2.4 0.3 3.2 3.1).4{bd}
    (3.5 2.4 0.3 3.2 3.1).4{bd}
    (3.5 2.4 0.3 3.2 3.1).4{bd}
    |
    (3.6 2.5 0.4 0.3 3.2 3.1).4{ch "G" bd}
    (3.6 2.5 0.4 0.3 3.2 3.1).4{bd}
    (3.6 2.5 0.4 0.3 3.2 3.1).4{bd}
    (3.6 2.5 0.4 0.3 3.2 3.1).4{bd}
    |
    \\rc 2
    (0.4 2.3 3.2 3.1).4{ch "Dsus4" bd}
    (0.4 2.3 3.2 3.1).4{bd}
    (0.4 2.3 3.2 3.1).4{bd}
    (0.4 2.3 3.2 3.1).4{bd}
`,
  },
  {
    fileName: 'arpeggio-em7-cadd9.gp',
    tex: `
\\defaultSystemsLayout 2
\\defaultBarNumberDisplay AllBars
\\track ("Clean Guitar" "el.guit.") {
  color "#5B7A6B"
  volume 11
  instrument electricguitarclean
}
  \\staff {
    score
    tabs
  }
    \\tuning (E4 B3 G3 D3 A2 E2) {
      label "Standard Tuning"
    }
    \\chord ("Em7" 3 3 0 2 2 0)
    \\chord ("Cadd9" 3 3 0 2 3 x)
    \\ts (4 4)
    \\tempo 60
    \\ks g
    \\section ("A" "Em7 Arpeggio")
    0.6{lr}.8{ch "Em7"} 2.5{lr}.8 2.4{lr}.8 0.3{lr}.8 3.2{lr}.8 3.1{lr}.8 3.2{lr}.8 0.3{lr}.8
    |
    0.6{lr}.8 2.5{lr}.8 2.4{lr}.8 0.3{lr}.8 3.2{lr}.8 3.1{lr}.8 3.2{lr}.8 0.3{lr}.8
    |
    \\section ("B" "Cadd9 Arpeggio")
    3.5{lr}.8{ch "Cadd9"} 2.4{lr}.8 0.3{lr}.8 3.2{lr}.8 3.1{lr}.8 3.2{lr}.8 0.3{lr}.8 2.4{lr}.8
    |
    3.5{lr}.8 2.4{lr}.8 0.3{lr}.8 3.2{lr}.8 3.1{lr}.8 3.2{lr}.8 0.3{lr}.8 2.4{lr}.8
`,
  },
  {
    fileName: 'power-chords.gp',
    tex: `
\\defaultSystemsLayout 4
\\defaultBarNumberDisplay AllBars
\\track ("Overdrive Guitar" "od.guit.") {
  color "#C45630"
  volume 11
  instrument overdrivenguitar
}
  \\staff {
    score
    tabs
  }
    \\tuning (E4 B3 G3 D3 A2 E2) {
      label "Standard Tuning"
    }
    \\ts (4 4)
    \\tempo 75
    \\ks g
    \\section ("A" "Part 1: Quarter Notes")
    (3.6 5.5).4{ch "G5" sd} (3.6 5.5).4{sd} (3.6 5.5).4{sd} (3.6 5.5).4{sd}
    |
    (5.6 7.5).4{ch "A5" sd} (5.6 7.5).4{sd} (5.6 7.5).4{sd} (5.6 7.5).4{sd}
    |
    (3.5 5.4).4{ch "C5" sd} (3.5 5.4).4{sd} (3.5 5.4).4{sd} (3.5 5.4).4{sd}
    |
    (5.5 7.4).4{ch "D5" sd} (5.5 7.4).4{sd} (5.5 7.4).4{sd} (5.5 7.4).4{sd}
    |
    \\section ("B" "Part 2: 8th Notes + Palm Muting")
    (3.6{pm ac} 5.5{pm ac}).8{ch "G5" sd} (3.6{pm} 5.5{pm}).8{sd} (3.6{pm} 5.5{pm}).8{sd} (3.6{pm} 5.5{pm}).8{sd}
    (3.6{pm ac} 5.5{pm ac}).8{sd} (3.6{pm} 5.5{pm}).8{sd} (3.6{pm} 5.5{pm}).8{sd} (3.6{pm} 5.5{pm}).8{sd}
    |
    (5.6{pm ac} 7.5{pm ac}).8{ch "A5" sd} (5.6{pm} 7.5{pm}).8{sd} (5.6{pm} 7.5{pm}).8{sd} (5.6{pm} 7.5{pm}).8{sd}
    (5.6{pm ac} 7.5{pm ac}).8{sd} (5.6{pm} 7.5{pm}).8{sd} (5.6{pm} 7.5{pm}).8{sd} (5.6{pm} 7.5{pm}).8{sd}
    |
    (3.5{pm ac} 5.4{pm ac}).8{ch "C5" sd} (3.5{pm} 5.4{pm}).8{sd} (3.5{pm} 5.4{pm}).8{sd} (3.5{pm} 5.4{pm}).8{sd}
    (3.5{pm ac} 5.4{pm ac}).8{sd} (3.5{pm} 5.4{pm}).8{sd} (3.5{pm} 5.4{pm}).8{sd} (3.5{pm} 5.4{pm}).8{sd}
    |
    (5.5{pm ac} 7.4{pm ac}).8{ch "D5" sd} (5.5{pm} 7.4{pm}).8{sd} (5.5{pm} 7.4{pm}).8{sd} (5.5{pm} 7.4{pm}).8{sd}
    (5.5{pm ac} 7.4{pm ac}).8{sd} (5.5{pm} 7.4{pm}).8{sd} (5.5{pm} 7.4{pm}).8{sd} (5.5{pm} 7.4{pm}).8{sd}
`,
  },
  {
    fileName: 'octave-legato.gp',
    tex: `
\\defaultSystemsLayout 2
\\defaultBarNumberDisplay AllBars
\\track ("Clean Guitar" "el.guit.") {
  color "#52667A"
  volume 11
  instrument electricguitarclean
}
  \\staff {
    score
    tabs
  }
    \\tuning (E4 B3 G3 D3 A2 E2) {
      label "Standard Tuning"
    }
    \\ts (4 4)
    \\tempo 70
    \\ks g
    \\section ("A" "Octave Shapes (6th & 4th Strings)")
    (3.6 x.5 5.4).4{ch "G" sd} (5.6 x.5 7.4).4{ch "A" sd} (7.6 x.5 9.4).4{ch "B" sd} (8.6 x.5 10.4).4{ch "C" sd}
    |
    (7.6 x.5 9.4).4{ch "B" sd} (5.6 x.5 7.4).4{ch "A" sd} r.2
    |
    \\section ("B" "Legato 5h7p5 Triplets")
    5.3{h}.8{tu 3} 7.3{h}.8{tu 3} 5.3.8{tu 3}
    5.3{h}.8{tu 3} 7.3{h}.8{tu 3} 5.3.8{tu 3}
    5.4{h}.8{tu 3} 7.4{h}.8{tu 3} 5.4.8{tu 3}
    r.4
    |
    5.3{h}.8{tu 3} 7.3{h}.8{tu 3} 5.3.8{tu 3}
    5.3{h}.8{tu 3} 7.3{h}.8{tu 3} 5.3.8{tu 3}
    5.4{h}.8{tu 3} 7.4{h}.8{tu 3} 5.4.8{tu 3}
    r.4
`,
  },
  {
    fileName: 'out-of-love-zato.gp',
    tex: `
\\defaultSystemsLayout 4
\\defaultBarNumberDisplay AllBars
\\track ("Clean Guitar" "el.guit.") {
  color "#5B7A6B"
  volume 11
  instrument electricguitarclean
}
  \\staff {
    score
    tabs
  }
    \\tuning (E4 B3 G3 D3 A2 E2) {
      label "Standard Tuning"
    }
    \\capo 3
    \\ts (6 8)
    \\tempo 110
    \\ks c
    \\section ("A" "Intro Arpeggio")
    3.5.8 0.2.8 0.3.8 3.5.8 0.2.8 0.3.8
    | 3.5.8 0.2.8 0.3.8 3.5.8 0.2.8 0.3.8
    | 3.5.8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | 3.5.8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | 2.5.8 2.3.8 0.4.8 2.5.8 2.3.8 0.4.8
    | 2.5.8 2.3.8 0.4.8 2.5.8 2.3.8 0.4.8
    | 0.6.8 0.3.8 0.4.8 0.6.8 0.3.8 0.4.8
    | 0.6.8 0.3.8 0.4.8 0.6.8 0.3{sl}.8 2.3.8
    | 3.5.8 0.2.8 0.3.8 3.5.8 0.2.8 0.3.8
    | 3.5.8 0.2.8 0.3.8 3.5.8 0.2.8 0.3.8
    | 3.5.8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | 3.5.8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | 2.5.8 2.3.8 0.4.8 2.5.8 2.3.8 0.4.8
    | 2.5.8 2.3.8 0.4.8 2.5.8 2.3.8 0.4.8
    | 0.6.8 1.3.8 0.4.8 0.6.8 1.3.8 0.4.8
    | 0.3.4{d} (x.6 x.5 x.4 x.3 x.2 x.1).4{d}
    | \\section ("B" "Main Theme")
      (3.5 0.1).8 0.2.8 0.3.8 3.5.8 0.2.8 0.3.8
    | 3.5.8 0.2.8 0.3.8 (3.5 3.2{sl}).8 0.2.8 (0.3 0.1).8
    | (3.5 0.2).8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | (3.5 2.3).8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | (2.5 0.1).8 2.3.8 0.4.8 2.5.8 2.3.8 0.4.8
    | 2.5.8 2.3.8 0.4.8 (2.5 3.2).8 2.3.8 (0.4 0.1).8
    | (0.6 0.2).8 2.5.8 0.4.8 2.3.8 0.4.8 2.5.8
    | (3.6 2.3).8 2.5.8 0.4.8 0.3.8 2.5.8 0.4.8
    | (3.5 0.1).8 0.2.8 0.3.8 3.5.8 0.2.8 0.3.8
    | 3.5.8 0.2.8 0.3.8 (3.5 3.2{sl}).8 0.2.8 (0.3 0.1).8
    | (3.5 0.2).8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | (3.5 2.3).8 2.3.8 1.4.8 3.5.8 2.3.8 1.4.8
    | (2.5 0.1).8 2.3.8 0.4.8 2.5.8 2.3.8 0.4.8
    | 2.5.8 2.3.8 0.4.8 (2.5 3.2).8 2.3.8 (0.4 0.1).8
    | (0.6 0.2).8 2.5.8 0.4.8 2.3.8 0.4.8 2.5.8
    | (3.6 2.3).8 2.5.8 0.4.8 0.3.8 2.5.8 0.4.8
    | -.4.2{d}
`,
  },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const item of SCORES) {
  const settings = new alphaTab.Settings();
  const importer = new alphaTab.importer.AlphaTexImporter();
  importer.initFromString(item.tex, settings);
  const score = importer.readScore();

  const allDiagnostics = [
    ...(importer.lexerDiagnostics?.items ?? []),
    ...(importer.parserDiagnostics?.items ?? []),
    ...(importer.semanticDiagnostics?.items ?? []),
  ];
  if (allDiagnostics.length > 0) {
    throw new Error(
      `Diagnostics in ${item.fileName}:\n${JSON.stringify(allDiagnostics, null, 2)}`
    );
  }

  const exporter = new alphaTab.exporter.Gp7Exporter();
  const bytes = exporter.export(score, settings);

  // Round-trip verification
  const reloaded = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes);
  const outPath = path.join(OUT_DIR, item.fileName);
  fs.writeFileSync(outPath, bytes);

  console.log(
    `Generated ${item.fileName} (${bytes.length} bytes) — ${reloaded.tracks[0].name}, ${reloaded.tempo} BPM, ${reloaded.masterBars.length} bars`
  );
}
