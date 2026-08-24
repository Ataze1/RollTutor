# RollTutor · 设计文档

- 日期：2026-08-24
- 状态：草案 v1（待用户评审）
- 范围：v1 实现目标

## 1. 项目定位

RollTutor 是一个**纯 Web 单机自学的钢琴卷帘式音乐教学应用**。

学习者打开网页后：
1. 从课程库选一首歌（贝斯 / 钢琴 / 鼓）
2. 演示窗口播放"标准演奏"的光标轨迹
3. 操作窗口跟随弹奏，MIDI 键盘实时输入，系统判定对错

音色由 SoundFont 提供（用户自备），辅以 Web Audio 合成作为兜底。

## 2. 核心决策（已确认）

| 决策点 | 选型 |
|---|---|
| 平台 | 纯 Web（浏览器） |
| 部署 | GitHub Pages（静态托管） |
| 教学场景 | 单机自学 |
| 跟弹模式 | 实时跟弹 + 小节循环 + 自由模式 |
| 乐器呈现 | 单乐器聚焦 + 其他乐器伴奏 |
| 课程来源 | MIDI 文件导入（仓库托管示例） |
| 音源 | SoundFont (SF2/SF3) + Web Audio 合成 双模式 |
| UI 布局 | 单窗口双栏（演示 \| 操作） |
| 持久化 | IndexedDB |
| 前端框架 | React + Vite + TypeScript |
| 音频引擎 | Tone.js + @tonejs/soundfont |

## 3. 用户场景

### 主流程

```
打开网页
  ↓
[首次] 自动加载 lessons/manifest.json + samples/manifest.json
  ↓
首页：选课（按乐器/难度筛选）
  ↓
进入课程
  ├─ 模式：实时跟弹 | 小节循环 | 自由模式
  ├─ 乐器：钢琴 | 贝斯 | 鼓
  └─ 设置：音源（SF2/Synth）、容差、主题
  ↓
演示窗口开始扫光标 + 操作窗口跟弹
  ↓
判定反馈实时叠加
  ↓
结束 → 写入 progress（最佳准确率、最近尝试时间）
```

### 角色

v1 不区分角色。学生 = 用户自己。无老师后台、无云端账号。

## 4. 架构总览

### 三层结构

```
┌─────────────────────────────────────────────────────────┐
│  Presentation Layer (React UI)                          │
│  - DemoPanel · PracticePanel · Library · Settings      │
├─────────────────────────────────────────────────────────┤
│  Domain Layer (Core Modules, 纯 TS)                     │
│  - midi/parser · audio/engine · judgment/matcher       │
│  - persistence/db · library/loader                      │
├─────────────────────────────────────────────────────────┤
│  Data Sources                                           │
│  - GitHub repo: lessons/ · samples/                     │
│  - Browser: IndexedDB                                   │
└─────────────────────────────────────────────────────────┘
```

### 数据流

```
GitHub raw (lessons/manifest.json)
    ↓ fetch
library/loader ──→ IndexedDB (lessons, samples)
    ↓
midi/parser  →  Lesson 对象 (Track[] / Note[])
    ↓
DemoPanel ──→ 钢琴卷帘 + 播放头
PracticePanel ──→ MIDI 输入 ──→ judgment/matcher ──→ 反馈渲染
    ↓
audio/engine ──→ SoundFont(SF2) | Synth ──→ 扬声器
```

### 模块依赖图

```
App
 ├── Library (加载 manifest、显示课程列表)
 ├── DemoPanel (只读钢琴卷帘 + 播放头)
 │    └── audio/engine (Tone.Transport)
 ├── PracticePanel (只读钢琴卷帘 + MIDI 输入 + 判定)
 │    ├── midi/parser
 │    ├── judgment/matcher
 │    └── audio/engine
 ├── Settings (音色选择、容差、主题)
 └── persistence/db (IndexedDB)
      └── library/loader
```

## 5. 核心模块

### 5.1 core/midi/parser

**职责**：解析标准 MIDI 文件（.mid）→ 内部数据模型；可序列化回 MIDI。

**输入**：`ArrayBuffer`（来自 fetch 或 FileReader）

**输出**：`Lesson` 对象：
```ts
type Lesson = {
  id: string;
  title: string;
  bpm: number;
  timeSignature: [number, number];
  tracks: Track[];
  durationSec: number;
};

type Track = {
  id: string;
  name: string;
  instrument: 'piano' | 'bass' | 'drums' | 'other';
  notes: Note[];
};

type Note = {
  pitch: number;
  startSec: number;
  durationSec: number;
  velocity: number;
  channel: number;
};
```

**依赖**：`@tonejs/midi`

**不负责**：播放、判定、UI。

### 5.2 core/audio/engine

**职责**：管理 Tone.Transport 与音色调度；支持 SoundFont 与 Synth 两种音源。

**接口**：
```ts
interface AudioEngine {
  init(): Promise<void>;
  loadInstrument(id: 'piano' | 'bass' | 'drums', source: 'sf' | 'synth'): Promise<void>;
  scheduleTrack(track: Track, startSec: number): void;
  triggerNote(trackId: string, pitch: number, velocity: number, startSec: number, durationSec: number): void;
  start(): void;
  stop(): void;
  setBpm(bpm: number): void;
  setVolume(volume: number): void;
  dispose(): void;
}
```

**SoundFont 加载**：通过 `@tonejs/soundfont` 的 `Soundfont.instrument()` 加载 SF2 文件并取得 Sampler 实例。

**Synth 模式**：Tone.PolySynth + 对应 oscillator 配置（钢琴用三角波+ADSR，鼓用 noise+MembraneSynth）。

**不负责**：判定、UI。

### 5.3 core/judgment/matcher

**职责**：实时匹配用户按下键 vs 当前时刻应弹音符，输出命中判定。

**接口**：
```ts
interface JudgmentEvent {
  note: Note;
  status: 'hit' | 'miss' | 'early' | 'late';
  deltaMs: number;
  pressedAt: number;
}

interface Matcher {
  bind(notes: Note[], audioStartSec: number): void;
  feed(midiEvent: { pitch: number; velocity: number; timestampMs: number }): JudgmentEvent | null;
  tick(currentTimeMs: number): JudgmentEvent[];
  reset(): void;
  setToleranceMs(ms: number): void;
}
```

**判定逻辑**：
- 用户按键时 → 在 ±toleranceMs 内找最近未匹配的 Note → 比较 pitch 完全相等 → 输出 hit/early/late
- 周期性 tick → 找出已过期 > toleranceMs 的未匹配 Note → 输出 miss
- 鼓的判定：忽略 pitch，只按时值窗口判定（按通道或 GM 鼓位映射）

**不负责**：UI 渲染、播放。

### 5.4 core/persistence/db

**职责**：IndexedDB 封装。

**Schema**：

| Object Store | Key | 索引 | 字段 |
|---|---|---|---|
| `lessons` | id | addedAt | id, title, bpm, timeSignature, durationSec, focusInstrument, difficulty, midiBlob, addedAt |
| `samples` | id | — | id, name, type, sfBlob, addedAt |
| `progress` | lessonId | lastPlayedAt | lessonId, bestAccuracy, attempts, barScores (Record<number,number>), lastPlayedAt |
| `settings` | key | — | key, value |

**接口**：
```ts
{
  getLesson(id): Promise<Lesson | null>;
  putLesson(lesson): Promise<void>;
  listLessons(): Promise<LessonMeta[]>;
  getSample(id): Promise<SampleBlob | null>;
  putSample(sample): Promise<void>;
  getProgress(lessonId): Promise<Progress | null>;
  putProgress(progress): Promise<void>;
  getSetting(key): Promise<unknown>;
  putSetting(key, value): Promise<void>;
}
```

**依赖**：`idb`（轻量 IndexedDB Promise 封装）

### 5.5 core/library/loader

**职责**：从 GitHub raw URL 拉 manifest 和资源文件 → 缓存进 IndexedDB。

**接口**：
```ts
{
  loadManifest(): Promise<LessonManifest>;
  ensureLesson(id): Promise<Lesson>;
  ensureSample(id): Promise<SampleBlob>;
  listRemoteLessons(): Promise<LessonMeta[]>;
}
```

**仓库结构**（约定）：
```
repo-root/
├── lessons/
│   ├── manifest.json
│   └── *.mid
├── samples/
│   ├── manifest.json
│   └── *.sf2
├── src/
├── public/
├── index.html
├── package.json
└── ...
```

**GitHub raw URL 规则**：通过 `import.meta.env.VITE_GITHUB_RAW_BASE` 配置。

**manifest 格式**：
```json
// lessons/manifest.json
{
  "version": 1,
  "lessons": [
    {
      "id": "twinkle-piano",
      "title": "小星星 · 钢琴",
      "midi": "twinkle-twinkle-piano.mid",
      "focusInstrument": "piano",
      "backingTracks": ["bass", "drums"],
      "difficulty": "beginner",
      "bpm": 100
    }
  ]
}
```

```json
// samples/manifest.json
{
  "version": 1,
  "instruments": [
    { "id": "piano", "name": "钢琴", "file": "piano.sf2", "type": "sf" },
    { "id": "bass", "name": "贝斯", "file": "bass.sf2", "type": "sf" },
    { "id": "drums", "name": "鼓", "file": "drums.sf2", "type": "sf" }
  ]
}
```

## 6. UI 设计

### 6.1 整体布局

```
┌─────────────────────────────────────────────────────────────────┐
│  TopBar                                                         │
│  [课程▼] [钢琴▼] [实时跟弹▼] [▶ 播放] [音量──] [⚙ 设置]      │
├──────────────────────────────────┬──────────────────────────────┤
│                                  │                              │
│  DemoPanel                       │  PracticePanel               │
│  ┌────────────────────────────┐  │  ┌────────────────────────┐  │
│  │ 钢琴卷帘（只读）           │  │  │ 钢琴卷帘（只读+输入） │  │
│  │  ─── 播放头 ──►            │  │  │ 用户弹奏判定叠加      │  │
│  │   ░░ ░░░ ░░                │  │  │ ▓▓ (hit)              │  │
│  │  ░░ ░░                     │  │  │ ░░ (miss)             │  │
│  └────────────────────────────┘  │  └────────────────────────┘  │
│  ┌─────┐                        │  ┌─────┐                      │
│  │ 88键│                        │  │ 88键│                      │
│  └─────┘                        │  └─────┘                      │
│  Backing tracks (bass + drums)  │  Your input                   │
└──────────────────────────────────┴──────────────────────────────┘
```

### 6.2 组件清单

```
App
├── TopBar
├── DemoPanel
│   ├── PianoRollView
│   ├── MiniKeyboard
│   └── TransportControls
├── PracticePanel
│   ├── PianoRollView
│   ├── MiniKeyboard
│   ├── MidiInput
│   └── JudgmentOverlay
├── Library
│   ├── LessonList
│   └── LessonCard
├── Settings
│   ├── InstrumentPicker
│   ├── SourceToggle (SF/Synth)
│   ├── ToleranceSlider
│   └── ThemeToggle
└── shared/
    ├── PianoRollView
    ├── MiniKeyboard
    └── Button / Slider / Modal
```

### 6.3 钢琴卷帘渲染方案

- **技术**：HTML5 Canvas 2D（自实现轻量钢琴卷帘）
- **数据**：传入 `Note[]` + `playbackHeadSec`
- **交互**：滚轮缩放、拖拽滚动、点击跳转播放头
- **样式**：暗色背景、彩色音符（按乐器着色）、半透明判定叠加

### 6.4 MIDI 输入

- **优先**：Web MIDI API（`navigator.requestMIDIAccess()`）
- **降级**：屏幕虚拟键盘（点击/触摸按键）
- **UI**：在 PracticePanel 底部显示可用 MIDI 设备下拉 + 屏幕键盘开关

## 7. 教学模式细节

### 7.1 实时跟弹

```
用户按 ▶
  ↓
audio.engine.start()        # 伴奏轨立即播放
  ↓
Tone.Transport 推进
  ↓
每帧：DemoPanel 播放头 = Transport.seconds
  ↓
MIDI 输入 → judgment.matcher.feed()
  ↓
判定结果 → PracticePanel 高亮音符
  ↓
miss（过期未弹） → matcher.tick() 输出 → 红色高亮
  ↓
结束 → 统计准确率 → 写入 progress
```

**容差**：默认 ±120ms，可设置 50/120/200ms。

### 7.2 小节循环

```
用户点击"小节循环"
  ↓
选择起始小节、结束小节（默认 1-1）
  ↓
audio.engine 设置 Transport.loopStart / loopEnd
  ↓
反复循环该区间
  ↓
每轮结束 → 算该区间准确率 → 显示进度
  ↓
准确率 ≥ 阈值（默认 90%）连续 N 轮（默认 3）→ 解锁下小节
  ↓
用户可手动跳到下一小节 / 上一小节
```

### 7.3 自由模式

```
用户按 ▶ → 播放
用户按 ⏸ → 暂停
用户拖播放头 → 跳转
用户按 MIDI 键 → 立即发声（无判定）
```

**用途**：熟悉音色、听示范、查某段落的音。

## 8. 判定算法

### 8.1 实时匹配

```
事件流：
  - MIDI 输入事件 (pitch, velocity, timestampMs)
  - 周期性 tick (currentTimeMs)

算法（按 timestampMs 顺序）：
  pendingNotes = []  // 当前尚未匹配的 Note
  feed(event):
    1. 找最近 Note：pendingNotes 中 event.timestampMs 对应时间 ±toleranceMs 内、pitch 完全相等的最近 Note
    2. 找到 → 计算 deltaMs = event.timestampMs - note.startSec*1000
       → 状态 = |deltaMs| <= toleranceMs ? hit : (deltaMs < 0 ? early : late)
       → 从 pendingNotes 移除
       → 返回 JudgmentEvent
    3. 找不到 → 返回 null（输入无效，不计入统计）
  tick(currentMs):
    1. 遍历 pendingNotes
    2. 若 note.startSec*1000 + toleranceMs < currentMs → 输出 miss
    3. 移除 miss 的 note
```

### 8.2 准确率计算

```
totalNotes = 应弹音符总数
hitCount = status in {hit, early, late} 且 |deltaMs| <= toleranceMs 的数量
accuracy = hitCount / totalNotes
missCount = status === 'miss' 的数量
wrongKey = feed() 找到不同 pitch 的 Note 但 pitch 不匹配次数（计入失误但不计入 miss）
```

显示：
- 准确率 %
- 错音数
- 平均 deltaMs
- 节奏稳定性（标准差）

### 8.3 鼓的判定

鼓轨无音高 → 忽略 pitch → 仅按时值窗口判定 note-on。
建议：鼓轨 `track.instrument === 'drums'` 时，`matcher` 在 feed 时跳过 pitch 比较。

## 9. 持久化策略

### 9.1 数据流

```
首次访问：
  fetch manifest.json → 展示课程列表（不含 midi 内容）
  点击课程 → library.ensureLesson(id)
    → 检查 IDB lessons 表
    → 命中 → 直接返回
    → 未命中 → fetch midi → parser → 存 IDB → 返回

音色同理：首次访问 settings 选音色 → library.ensureSample(id)
```

### 9.2 缓存失效

- 启动时对比 manifest.json 的 `version` 与 IDB 中缓存的 `version`
- 不一致 → 清空 lessons/samples 表 → 重新拉取
- 进度数据永远保留

### 9.3 数据迁移

v1 暂不考虑 schema 迁移。后续如需，引入 `schemaVersion` 字段。

## 10. 构建与部署

### 10.1 技术栈

- React 18 + TypeScript
- Vite 5
- Tone.js + @tonejs/midi + @tonejs/soundfont
- Zustand（轻量状态管理）
- idb（IndexedDB 封装）
- 样式：CSS Modules（最小依赖）

### 10.2 脚本

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "deploy": "vite build && gh-pages -d dist"
  }
}
```

### 10.3 部署

- 主分支：`main`
- Pages 分支：`gh-pages`（用 `gh-pages` npm 包自动推送）
- v1 选 `gh-pages` 包手动部署，简单直观

### 10.4 仓库配置

- `vite.config.ts` 设 `base: '/RollTutor/'`（仓库名决定）
- GitHub Pages 启用 Pages 服务，选择 `gh-pages` 分支根目录
- 应用启动时根据 `import.meta.env.VITE_GITHUB_RAW_BASE` 读取资源

### 10.5 环境变量

```env
VITE_GITHUB_RAW_BASE=https://raw.githubusercontent.com/<user>/RollTutor/main
```

## 11. 错误处理与边界

| 场景 | 处理 |
|---|---|
| MIDI 文件解析失败 | Toast 提示 + 跳过该课程 |
| SoundFont 下载失败 | 自动降级到 Synth 模式 + Toast |
| Web MIDI 不可用（Firefox/Safari） | 显示屏幕键盘作为唯一输入 |
| IndexedDB 不可用（隐私模式） | 提示用户关闭隐私模式，仅做只读浏览 |
| 用户没有 MIDI 设备 | 屏幕键盘一直可用 |
| manifest.json 404 | 显示空课程列表 + 友好提示 |

## 12. 性能预算

- 首次加载 < 3s（首页 + manifest）
- 课程加载 < 2s（典型 50KB MIDI）
- 音色加载 < 5s（典型 5MB SF2）+ 进度条
- 60 FPS 钢琴卷帘滚动（典型 1000 音符以内）

## 13. 范围外（v1 不做）

- 用户账号 / 云端同步（IndexedDB 即可）
- 应用内 MIDI 编辑器（只导入 + 播放 + 跟弹）
- 师生远程联机（已确认不需要）
- 录屏 / 录像回放
- 多乐器同时跟弹（仅聚焦乐器 + 其他伴奏）
- 移动端适配（v1 仅桌面 Chrome / Edge / Firefox）
- 应用内课程编辑器 / 谱面编辑器
- 排行榜 / 多人对比
- i18n（v1 仅中文）
- PWA 离线模式

## 14. 开放问题（v1 落地时再决策）

- 是否需要可视化"键盘指法提示"（数字 1-5 标在键上）？
- 是否需要"BPM 自适应"（连续多次成功自动提速）？
- 小节循环的 90% × 3 阈值是否过严？后续看用户反馈调整。
- 课程上传流程：v1 手动把 .mid 放进 `lessons/` 目录 → 更新 `manifest.json` → commit。后续可加自动化脚本。

## 15. 参考

- Tone.js：https://tonejs.github.io/
- @tonejs/midi：https://github.com/Tonejs/midi
- Web MIDI API：https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API
- IndexedDB API：https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
