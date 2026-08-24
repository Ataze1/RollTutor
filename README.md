# RollTutor

钢琴卷帘式音乐教学 Web 应用。详见 [`docs/superpowers/specs/2026-08-24-rolltutor-design.md`](docs/superpowers/specs/2026-08-24-rolltutor-design.md)。

## 快速开始

```bash
npm install
npm run dev          # http://localhost:5173/RollTutor/
```

## 测试

```bash
npm test             # 一次
npm run test:watch   # 监听
```

## 构建与部署

### 自动（推荐）：GitHub Actions
推送到 `main` 后自动构建并发布到 GitHub Pages。
配置 `.github/workflows/deploy.yml` 已就位。

### 手动
```bash
npm run deploy       # 推送到 gh-pages 分支
```

## 课程与音源

- `lessons/`：MIDI 课程文件 + manifest.json
- `samples/`：SoundFont 音色文件（用户自备；无文件时自动用合成器）
  - 见 [`samples/README.md`](samples/README.md)

## 环境变量

- `VITE_GITHUB_RAW_BASE`：GitHub raw URL 基础路径
  - 例如：`https://raw.githubusercontent.com/<user>/RollTutor/main`

## 项目结构

```
src/
├── core/           # 纯 TS 领域模块（无 UI 依赖）
│   ├── midi/parser.ts       # MIDI 解析
│   ├── audio/engine.ts      # Tone.js 封装
│   ├── judgment/matcher.ts  # 实时判定
│   ├── persistence/db.ts    # IndexedDB
│   └── library/loader.ts    # GitHub manifest 加载
├── components/     # React UI
│   ├── shared/              # PianoRoll, MiniKeyboard
│   ├── TopBar, Library, Settings, BarLoopControls
│   ├── DemoPanel, PracticePanel
├── hooks/          # useMidiInput
├── store/          # zustand stores
└── types/          # 领域类型
```

## License

MIT
