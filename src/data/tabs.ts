import type { GuitarTab } from '../types';

export const INITIAL_TABS: GuitarTab[] = [
  {
    id: 'ex-anchor-progression',
    title: '色彩和弦锚点切换练习',
    artist: 'Week 1 核心练习',
    category: 'exercise',
    format: 'gp',
    gpUrl: 'tabs/anchor-progression.gp',
    gpFileName: 'anchor-progression.gp',
    genre: '日系独立 / 清音扫弦',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 65,
    difficulty: 1,
    tags: ['Guitar Pro', '开放和弦', '色彩和弦', '锚点手指'],
    favorite: true,
    notes:
      '全程将无名指按在二弦 3 品、小指按在一弦 3 品保持不动，只移动食指与中指。先 0.75x～1.0x 每拍下扫，流畅后提速。\n换弦要点：Em7 → Cadd9（食指 D2、中指 A3）；Cadd9 → G（食指与中指同步上移一根弦至 A2 / E3）；G → Dsus4（锚点不动，食指移至 G2）。',
    content: '',
    updatedAt: '2026-12-06',
    isBuiltin: true,
  },
  {
    id: 'ex-arpeggio-em7-cadd9',
    title: 'Em7 & Cadd9 清音分解和弦',
    artist: 'Week 2 核心练习',
    category: 'exercise',
    format: 'gp',
    gpUrl: 'tabs/arpeggio-em7-cadd9.gp',
    gpFileName: 'arpeggio-em7-cadd9.gp',
    genre: 'Dream Pop / 分解和弦',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 60,
    difficulty: 2,
    tags: ['Guitar Pro', '分解和弦', '交替拨弦', '延音控制'],
    favorite: true,
    notes:
      '每个音为八分音符（每小节 8 音，全程 Let Ring 自然延音）。先全下拨练干净，熟练后改交替拨弦（下-上-下-上）；可框选前两小节（Em7）或后两小节（Cadd9）单独循环。',
    content: '',
    updatedAt: '2026-12-06',
    isBuiltin: true,
  },
  {
    id: 'ex-power-chords',
    title: 'G5 → A5 → C5 → D5 强力和弦与闷音',
    artist: 'Week 2–3 核心练习',
    category: 'exercise',
    format: 'gp',
    gpUrl: 'tabs/power-chords.gp',
    gpFileName: 'power-chords.gp',
    genre: '日系动画摇滚 / 节奏吉他',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 75,
    difficulty: 2,
    tags: ['Guitar Pro', 'Power Chord', 'Palm Muting', '八分音符'],
    favorite: true,
    notes:
      '使用轻微过载（Crunch）。1–4 小节为四分音符定位，5–8 小节为八分音符 Palm Muting（重音落在 1、3 拍）。左手食指指腹轻触闷住高音弦，弹 C5 / D5 时用食指指尖轻顶 6 弦防空弦共鸣。',
    content: '',
    updatedAt: '2026-12-06',
    isBuiltin: true,
  },
  {
    id: 'ex-octave-legato',
    title: '八度音移动与 5h7p5 击勾弦入门',
    artist: 'Stage 2 进阶预热',
    category: 'riff',
    format: 'gp',
    gpUrl: 'tabs/octave-legato.gp',
    gpFileName: 'octave-legato.gp',
    genre: 'Math Rock / 日系摇滚',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 70,
    difficulty: 3,
    tags: ['Guitar Pro', '八度音', '击勾弦', 'Midwest Emo'],
    favorite: false,
    notes:
      '1–2 小节为 6 弦 + 4 弦八度音滑行（食指轻触闷住 5 弦）；3–4 小节为 5h7p5 三连音击勾弦，右手只需拨响第一个 5 品，食指按稳不动，无名指快速击下 7 品再向侧下方勾开，确保三个音音量接近。',
    content: '',
    updatedAt: '2026-12-06',
    isBuiltin: true,
  },
  {
    id: 'song-hikarutoki',
    title: '光るとき (Hikarutoki) · 练习笔记',
    artist: '羊文学',
    category: 'song',
    genre: '日系独立摇滚 / Shoegaze',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 96,
    difficulty: 2,
    tags: ['羊文学', 'Week 3', '清音扫弦', '优先曲目'],
    favorite: true,
    sourceUrl: 'https://www.ufret.jp/song.php?data=103715',
    sourceLabel: 'U-FRET 初学者和弦谱',
    notes: '建议作为第一首落地曲目。先只练主歌或副歌 8 小节，不追求原曲速度，用清音把每小节第一拍扫稳。可在下方编辑区贴入你自己扒的或整理的简化谱。',
    content: `# 《光るとき》学习备忘（简化伴奏路线）
# 推荐音色：Clean 清音 + 极轻 Reverb，拨片扫弦力度均匀

[练习拆分]
1. 第一步（Day 3）：对照 U-FRET 简化谱，圈出主歌前 4 小节和弦，70 BPM 每拍一下下扫。
2. 第二步（Day 4）：扩展到完整 8 小节，加入稳定的八分音符扫弦律动：
   ↓  -  ↓  ↑  -  ↑  ↓  ↑
   1  &  2  &  3  &  4  &
3. 第三步（Day 5）：在安静段落尝试将和弦改为分解，体会动态起伏。

[自定义段落草稿 — 点击右上角「编辑」即可随时补充你的 TAB]
e|--------------------------------|--------------------------------|
B|--------------------------------|--------------------------------|
G|--------------------------------|--------------------------------|
D|--------------------------------|--------------------------------|
A|--------------------------------|--------------------------------|
E|--------------------------------|--------------------------------|`,
    updatedAt: '2026-12-05',
    isBuiltin: true,
  },
  {
    id: 'song-chronostasis',
    title: 'クロノスタシス (Chronostasis)',
    artist: 'きのこ帝国 (蘑菇帝国)',
    category: 'song',
    format: 'gp',
    gpUrl: 'tabs/chronostasis.gp',
    gpFileName: 'Chronostasis.gp',
    genre: 'Shoegaze / Dream Pop',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 173,
    difficulty: 3,
    tags: ['蘑菇帝国', 'Guitar Pro', '双吉他清音', 'Week 4'],
    favorite: true,
    sourceUrl: 'https://www.ufret.jp/song.php?data=51620',
    sourceLabel: 'U-FRET 简化和弦参考',
    notes: '完整 Guitar Pro 8 多轨乐谱（两把 Clean Guitar + Electric Bass，158 小节）。建议先降速至 0.5x 或 0.75x，在谱面上拖动框选 4～8 小节循环练习清音分解与双吉他配合。',
    content: '',
    updatedAt: '2026-12-05',
    isBuiltin: true,
  },
  {
    id: 'song-girl-meets-number-girl',
    title: 'Girl meets NUMBER GIRL',
    artist: 'きのこ帝国 (蘑菇帝国)',
    category: 'song',
    format: 'gp',
    gpUrl: 'tabs/girl-meets-number-girl.gp',
    gpFileName: 'Girl Meets Number Girl.gp',
    genre: 'Shoegaze / 另类摇滚',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 151,
    difficulty: 2,
    tags: ['蘑菇帝国', 'Guitar Pro', '开放和弦', 'Palm Muting', '新手推荐'],
    favorite: true,
    notes:
      '完整 Guitar Pro 8 双吉他乐谱（187 小节，零大横按）。\n新手推荐先练第 2 轨（节奏吉他）：全程仅 1～3 品的 G / Cadd9 / Am7 / Em 开放和弦 + 八分闷音扫弦，建议先降速至 0.5x～0.75x 练习；第 1 轨含前奏分解、高把位主旋律与后段八度音推拍，适合第 4～6 周进阶。',
    content: '',
    updatedAt: '2026-12-06',
    isBuiltin: true,
  },
  {
    id: 'song-out-of-love-zato',
    title: 'Out of Love (Z.A.T.O. OP)',
    artist: 'SCENE',
    category: 'song',
    format: 'gp',
    gpUrl: 'tabs/out-of-love-zato.gp',
    gpFileName: 'out-of-love-zato.gp',
    genre: '游戏原声 / 6/8 清音分解',
    tuning: 'Standard (E A D G B e)',
    capo: 3,
    bpm: 110,
    difficulty: 2,
    tags: ['Z.A.T.O.', 'Guitar Pro', 'Capo 3', '6/8拍', '分解和弦', '新手推荐'],
    favorite: true,
    notes:
      'Z.A.T.O. 主题曲完整 33 小节 Guitar Pro 交互谱（Capo 3 实际音高、6/8 拍、零大横按、全程仅 0～3 品）。\n1–16 小节为三弦循环分解（注意第 8 小节 0/2 滑音与第 16 小节闷音切拍）；17–33 小节在低音分解上叠加 1～2 弦主旋律，可用指弹或「拨片 + 中指混合拨弦」演奏，非常适合作为第一首 100% 弹完的完整曲目。',
    content: '',
    updatedAt: '2026-12-07',
    isBuiltin: true,
  },
  {
    id: 'song-mayoiuta',
    title: '迷星叫 · 节奏伴奏简化指南',
    artist: 'MyGO!!!!!',
    category: 'song',
    genre: '日系动画摇滚 / 乐队番',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 80,
    difficulty: 3,
    tags: ['MyGO!!!!!', 'Week 4', 'Power Chord', 'Palm Muting'],
    favorite: true,
    sourceUrl: 'https://www.ufret.jp/song.php?data=125760',
    sourceLabel: 'U-FRET 初学者和弦谱',
    notes: '现阶段只还原一把节奏吉他的根音 + 五度强力和弦，不硬啃双吉他全部声部。先在 80 BPM 左右练到整齐不糊。',
    content: `# 《迷星叫》节奏简化练习指南
# 推荐音色：Crunch 轻过载（Gain 控制在中低档，保留颗粒感）

[练习步骤]
1. 对照简化和弦谱提取主歌 / 副歌的和弦根音走向。
2. 全部先替换为 6 弦 / 5 弦根音的 Power Chord。
3. 主歌段落加入 Palm Muting（手掌轻靠琴桥），副歌松开手掌释放动态对比。
4. 达标后再逐步向原曲速度靠拢。`,
    updatedAt: '2026-12-05',
    isBuiltin: true,
  },
  {
    id: 'song-haruhikage',
    title: '春日影 · 旋律 / 简化伴奏备忘',
    artist: 'MyGO!!!!!',
    category: 'song',
    genre: '日系动画摇滚 / 叙事旋律',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 95,
    difficulty: 3,
    tags: ['MyGO!!!!!', '单音旋律', 'Stage 2'],
    favorite: false,
    sourceUrl: 'https://www.kanpu8.com/cn/chords/haruhikage/',
    sourceLabel: '简谱 / 和弦谱参考',
    notes: '适合发挥已有的单音旋律基础，重点练换弦顺畅度与长音延音；想练伴奏时再切回简化开放和弦版本。',
    content: `# 《春日影》学习备忘
# 路线二选一：
# A. 主旋律单音版 — 重点在“唱得出、弹得连”，长音不要提前松手。
# B. 简化伴奏版   — 用基础开放和弦先把主歌与副歌串连起来。

[个人摘录]
(点击「编辑」记录你整理出的主旋律 TAB 或关键转折小节)`,
    updatedAt: '2026-12-05',
    isBuiltin: true,
  },
  {
    id: 'song-continue',
    title: '游戏继续 · 分解乐句进阶目标',
    artist: 'Chinese Football',
    category: 'song',
    genre: 'Midwest Emo / Math Rock',
    tuning: 'Standard (E A D G B e)',
    capo: 0,
    bpm: 84,
    difficulty: 4,
    tags: ['Chinese Football', '跨弦分解', '进阶目标'],
    favorite: false,
    sourceUrl: 'https://www.guitarworld.com.cn/pu/q49618',
    sourceLabel: '简化弹唱谱参考',
    notes: '作为第 7～8 周的进阶目标。只取 4～8 小节循环，先单练低音走向，再叠高音开放弦，不急着完整扒双吉他编配。',
    content: `# 《游戏继续》拆解思路（第 7～8 周进阶）
# 推荐音色：Clean 清音，拾音器切到琴颈或中间档，突出开放弦晶莹感

[拆层练习法]
1. 只弹低音弦（6 / 5 / 4 弦），用节拍器把低音律动和重音位置踩准。
2. 加入高音开放弦，注意不要用左手无意闷住相邻空弦。
3. 遇到击勾弦乐句时，先降速至 60% 保证前后音音量一致。`,
    updatedAt: '2026-12-05',
    isBuiltin: true,
  },
];
