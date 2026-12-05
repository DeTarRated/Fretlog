import type { ChecklistItem, RoutineStep, StudyWeek } from '../types';

export const MUSIC_TASTE_PROFILE = [
  {
    genre: 'Shoegaze / Dream Pop / 日系独立',
    artists: '蘑菇帝国、羊文学',
    focus: '开放和弦、色彩延伸和弦（add9 / m7）、清音分解与轻微空间感音色',
  },
  {
    genre: 'Midwest Emo / Math Rock',
    artists: 'Chinese Football',
    focus: '跨弦分解、开放弦延音、Hammer-on / Pull-off，进阶后再入 Tapping',
  },
  {
    genre: '日系动画摇滚 / 乐队番',
    artists: 'MyGO!!!!!、脑洞学生会主题曲',
    focus: 'Power Chord、八度音、Palm Muting、紧凑不糊的八分音符节奏',
  },
  {
    genre: '游戏原声音乐',
    artists: 'Z.A.T.O.',
    focus: '先提炼 8 小节清晰主旋律，再拆解对应和弦与低音走向',
  },
];

export const DAILY_ROUTINE: RoutineStep[] = [
  {
    id: 'warmup',
    title: '热身与手指独立',
    minutes: 5,
    detail: '半音阶 1-2-3-4，交替拨弦，60～80 BPM，重点在手腕放松与贴近品丝。',
  },
  {
    id: 'chord-switch',
    title: '和弦切换专项',
    minutes: 10,
    detail: '选两组和弦对，4 拍一换 + 1 分钟计数，保留锚点手指不整手松开。',
  },
  {
    id: 'technique',
    title: '核心技巧训练',
    minutes: 8,
    detail: '分解和弦、Power Chord 或 Palm Muting 三选一，清音或轻过载监听杂音。',
  },
  {
    id: 'song-loop',
    title: '曲目 4～8 小节循环',
    minutes: 9,
    detail: '只攻克一段主歌或副歌，慢速弹连贯，不急着通篇硬啃。',
  },
  {
    id: 'review',
    title: '录音与复盘',
    minutes: 3,
    detail: '手机录 30 秒回听杂音、停顿与抢拍，并在练习记录里写下一次调整。',
  },
];

export const STUDY_WEEKS: StudyWeek[] = [
  {
    week: 1,
    title: '开放和弦与锚点切换',
    subtitle: 'Week 01 · Foundation',
    focus: 'Em、C、G、D、Am，以及 Em7 (022033) → Cadd9 → G → Dsus4',
    milestone: '5 个基础和弦按干净；色彩进行在 60～70 BPM 下循环 5 次无明显停顿。',
    days: [
      { id: 'w1d1', day: 'Day 1', focus: 'Em、C、G、D、Am 单和弦按压', goal: '逐根拨弦确认每个音清晰，C 和弦二弦 1 品按实、一弦空弦响亮' },
      { id: 'w1d2', day: 'Day 2', focus: 'Em ↔ Am、C ↔ G 一分钟切换', goal: '利用共同手指与锚点，避免整只手松开重新抓' },
      { id: 'w1d3', day: 'Day 3', focus: 'Em7 (022033)、Cadd9、Dsus4', goal: '适应无名指 + 小指固定在二、一弦 3 品的稳定手感' },
      { id: 'w1d4', day: 'Day 4', focus: 'Em7 → Cadd9 → G → Dsus4 (60 BPM)', goal: '4 拍一换，连续循环 3 次不停顿' },
      { id: 'w1d5', day: 'Day 5', focus: '同一进行提升至 70 BPM + 录音', goal: '连续循环 5 次，回听无明显断点' },
      { id: 'w1d6', day: 'Day 6', focus: '复习 + 无节拍器自由弹奏', goal: '放松弹 2 分钟，感受不同和弦的色彩差异' },
    ],
  },
  {
    week: 2,
    title: '分解和弦与 Power Chord',
    subtitle: 'Week 02 · Arpeggio & Drive',
    focus: 'Em7 / Cadd9 八分音符分解；G5 → A5 → C5 → D5 移动指型',
    milestone: '两种分解和弦 60 BPM 连弹 4 小节；Power Chord 进行 70 BPM 循环 4 次且无串音。',
    days: [
      { id: 'w2d1', day: 'Day 1', focus: 'Em7 分解和弦（全下拨）', goal: '让前面的音自然延音，空弦不被左手闷死' },
      { id: 'w2d2', day: 'Day 2', focus: 'Em7 分解和弦（交替拨弦）', goal: '60 BPM 八分音符，音量与时值均匀' },
      { id: 'w2d3', day: 'Day 3', focus: 'Cadd9 分解和弦（完整 8 拍型）', goal: '五弦 3 品按实，结尾准确落回四弦 2 品' },
      { id: 'w2d4', day: 'Day 4', focus: 'G5 → A5 → C5 → D5 (70 BPM)', goal: '左手食指自然闷住无关琴弦，换把位不拖拍' },
      { id: 'w2d5', day: 'Day 5', focus: 'Power Chord + 八分音符推拍', goal: '每和弦 8 下，手腕轻松摆动不用整臂僵硬发力' },
      { id: 'w2d6', day: 'Day 6', focus: '分解与强力和弦各录 30 秒', goal: '对比清音与轻过载下的杂音控制' },
    ],
  },
  {
    week: 3,
    title: '闷音节奏与第一首完整段落',
    subtitle: 'Week 03 · Groove & First Song',
    focus: 'Palm Muting 琴桥闷音；羊文学《光るとき》简化段落',
    milestone: '能用简化和弦连贯弹完《光るとき》8 小节；闷音颗粒清晰不发糊。',
    days: [
      { id: 'w3d1', day: 'Day 1', focus: 'Power Chord + Palm Muting', goal: '右手掌侧轻贴琴桥鞍座，找到短促有弹性的临界点' },
      { id: 'w3d2', day: 'Day 2', focus: 'G5 → A5 → C5 → D5 (80 BPM)', goal: '交替开放与闷音，连续循环 4 次' },
      { id: 'w3d3', day: 'Day 3', focus: '《光るとき》4 小节和弦循环', goal: '慢速把每小节第一拍弹稳，换和弦干净' },
      { id: 'w3d4', day: 'Day 4', focus: '《光るとき》扩展至 8 小节', goal: '保持均匀扫弦律动，不急着追原曲 BPM' },
      { id: 'w3d5', day: 'Day 5', focus: '清音分解融入歌曲伴奏', goal: '尝试在安静段落用分解代替扫弦' },
      { id: 'w3d6', day: 'Day 6', focus: '录制 30～60 秒完整片段', goal: '自检抢拍、漏拍与多余空弦噪音' },
    ],
  },
  {
    week: 4,
    title: '双曲风格对比与阶段复盘',
    subtitle: 'Week 04 · Style & Review',
    focus: 'MyGO!!!!!《迷星叫》简化节奏；蘑菇帝国《クロノスタシス》清音色彩',
    milestone: '流畅演奏 1 首曲目的 8 小节简化段，并跟上另一首的 4～8 小节；规划下月进阶目标。',
    days: [
      { id: 'w4d1', day: 'Day 1', focus: '《迷星叫》简化节奏 4 小节', goal: '只弹根音与五度强力和弦，先定准节奏型' },
      { id: 'w4d2', day: 'Day 2', focus: '《迷星叫》8 小节慢速串联', goal: '轻过载下保持清晰，换把位不抢拍' },
      { id: 'w4d3', day: 'Day 3', focus: '《クロノスタシス》4 小节色彩和弦', goal: '仔细听辨 m7 / maj7 与三和弦的氛围差异' },
      { id: 'w4d4', day: 'Day 4', focus: '《クロノスタシス》8 小节清音伴奏', goal: '加极少量 Chorus / Reverb，靠手控动态而非效果遮瑕' },
      { id: 'w4d5', day: 'Day 5', focus: '两首歌各录 30 秒对比', goal: '检查摇滚闷音与独立清音的切换掌控' },
      { id: 'w4d6', day: 'Day 6', focus: '四周复盘 + 自由演奏', goal: '勾选阶段清单，选定第 5 周主攻曲目' },
    ],
  },
];

export const STAGE_CHECKLIST: ChecklistItem[] = [
  { id: 'c1', text: '能按干净 Em、C、G、D、Am 五个基础开放和弦', weekHint: 'W1' },
  { id: 'c2', text: '能按干净 Em7 (022033)、Cadd9、Dsus4 三个色彩和弦', weekHint: 'W1' },
  { id: 'c3', text: 'Em7 → Cadd9 → G → Dsus4 在 70 BPM 下循环 5 次无停顿', weekHint: 'W1' },
  { id: 'c4', text: '能连贯弹奏 Em7 与 Cadd9 分解和弦，60 BPM 连续 4 小节', weekHint: 'W2' },
  { id: 'c5', text: '能弹 G5 → A5 → C5 → D5，80 BPM 下循环 4 次无明显串音', weekHint: 'W2–W3' },
  { id: 'c6', text: '能用 Palm Muting 弹出清晰稳定的八分音符摇滚节奏', weekHint: 'W3' },
  { id: 'c7', text: '能弹完羊文学《光るとき》的一个 8 小节简化段落', weekHint: 'W3' },
  { id: 'c8', text: '能跟上《迷星叫》或《クロノスタシス》的 4～8 小节简化段', weekHint: 'W4' },
  { id: 'c9', text: '30 秒录音中节奏基本稳定，没有明显多余空弦发声', weekHint: 'W4' },
  { id: 'c10', text: '练习后手腕与手指放松，没有持续刺痛或过度紧绷', weekHint: '全程' },
];

export const FUTURE_ROADMAP = [
  {
    phase: '第 5～6 周',
    title: '封闭和弦与八度音',
    points: [
      '循序加入 F、Bb 两个可移动 E 型 / A 型封闭和弦',
      '每天 5 分钟八度音平行滑行练习，适应日系摇滚连接句',
      '用 MyGO!!!!!《春日影》主旋律练习换弦与长音延音',
    ],
  },
  {
    phase: '第 7～8 周',
    title: '跨弦分解与击勾弦',
    points: [
      '练习 5h7p5 这类单次拨弦的 Hammer-on / Pull-off 乐句',
      '挑选 Chinese Football《游戏继续》4～8 小节，拆低音线与高音两层练',
      '对比第 1 周与第 8 周录音，检查噪音控制与律动稳度',
    ],
  },
];

export const TONE_TIPS = [
  { label: 'Clean 清音', desc: '练和弦、分解与换弦时的首选，最诚实地暴露按弦不实与拨弦不均。' },
  { label: 'Crunch 轻过载', desc: '练 Power Chord 与 MyGO 风格节奏，增益适中即可，避免糊成一团。' },
  { label: 'Mod / Space', desc: '蘑菇帝国、羊文学风格可加少量 Chorus / Delay / Reverb，但不要用来掩盖杂音。' },
  { label: '吉他 Setup', desc: '若高把位按弦极费力或音不准，优先检查弦距（Action）与八度音准。' },
];
