# 积木拼图 · 宝宝形状乐园 (Block Puzzle) — AGENTS.md

## 项目定位
专为 3 岁男宝宝设计的木质积木拼图与自由搭积木网页小游戏（独立子域名 `puzzle.kvlab.cn`），兼顾手机、平板与电脑触控操作，零挫败、高饱和绘本风、支持离线 PWA。

## 技术栈
- React 19 + TypeScript + Vite 8
- Tailwind CSS v4（`@tailwindcss/vite`）
- `vite-plugin-pwa`（PWA 清单与离线缓存）
- `lucide-react`（图标）+ `canvas-confetti`（过关庆祝纸屑）
- Vitest + `@testing-library/react` + `jsdom`（单元测试与组件测试）
- `oxlint`（静态代码检查）

## 目录结构
- `public/`: `icon.svg`、`apple-touch-icon.png`、`pwa-192x192.png`、`pwa-512x512.png`
- `src/game/puzzles.ts`: 形状、颜色目录与 8 个主题积木拼图关卡定义（400x320 SVG 坐标系）
- `src/game/engine.ts`: 纯函数拼图引擎（槽位匹配、磁吸判定、提示、重玩、星星持久化）与自由搭积木状态操作
- `src/game/engine.test.ts`: 纯引擎单元测试
- `src/lib/audio.ts`、`src/lib/backgroundMusic.ts`: Web Audio API 合成音效和循环配乐，封装中文语音提示
- `src/components/`: `WoodenBlockSvg.tsx`（积木与凹槽 SVG 渲染）、`PuzzleBoard.tsx`、`FreeBuildCanvas.tsx`、`VictoryModal.tsx`
- `src/App.tsx` & `src/App.test.tsx`: 主界面、模式切换（拼图闯关 / 自由搭积木）与交互集成测试

## 常用命令
- 本地开发：`npm run dev -- --host`
- 运行测试：`npm test`
- 代码检查：`npm run lint`
- 生产构建：`npm run build`

## 已知约定
- `vite.config.ts` 支持 `VITE_BASE_PATH` 环境变量覆盖，默认为 `'/'`（适配独立域名部署）。
- 代码注释与标识符保持英文，UI 文本使用友好自然的简体中文。
- 拼图匹配支持同形同色同尺寸积木互换落槽（例如双车轮、双塔楼），确保 3 岁宝宝拖拽或点选无挫败。
