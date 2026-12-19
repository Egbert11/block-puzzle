# 积木拼图 · 宝宝形状乐园 (Block Puzzle)

专为 3 岁男宝宝设计的木质积木拼图与自由搭积木网页小游戏，支持手机、平板与电脑触控流畅游玩。

## 游戏特色

- **8 大主题积木拼图**：小火箭、小火车、快乐小恐龙、消防车、海上小帆船、阳光城堡、蓝色小飞机、笑脸机器人，使用圆润可爱的木质几何积木拼出完整图案。
- **双模式零挫败操作**：
  - **拖一拖磁吸**：用手指把积木拖到画板对应位置，靠近自动磁吸落槽。
  - **点一点拼图**：点一下积木高亮对应槽位，再点一下槽位即可轻松放好，手机单手也能玩。
- **贴心辅助与鼓励**：内置「提示」动画高亮、「重玩」重置、星星收集计数、Web Audio API 温和木琴音效和过关彩带。中文语音用于关卡介绍、主动提示和过关鼓励（`speechSynthesis` 安全降级）。
- **背景音乐**：低音量木琴风配乐可离线循环播放。默认关闭，点击顶部「音乐关」开启。切出页面时停止，回到页面后重新播放。
- **自由搭积木模式**：一键切换「自由搭积木」，宝宝可以挑选 7 种几何形状与 8 种鲜艳颜色在草地天空画板上自由摆放、旋转和创作。

## 本地开发与校验

```bash
npm install
npm run dev -- --host
```

质量门禁：

```bash
npm test
npm run lint
npm run build
```

## 独立域名部署（1Panel 静态站点 + GitHub Actions）

本项目默认按独立域名根路径 `/` 构建（`vite.config.ts` 中 `base` 默认为 `'/'`，同时保留 `VITE_BASE_PATH` 环境变量覆盖能力）。推荐在 1Panel 中为独立子域名 `puzzle.kvlab.cn` 新建静态站点并配置 HTTPS。

### GitHub Actions 自动部署

推送至 `main` 分支后，`.github/workflows/deploy.yml` 会自动执行 `npm test`、`npm run lint`、`npm run build`，并通过 SSH 将 `dist/` 上传到云端服务器。

请在 GitHub 仓库 `Settings -> Secrets and variables -> Actions` 中配置：

- **Secrets**（必填）：
  - `SERVER_HOST`：服务器域名或公网 IP
  - `SERVER_USER`：SSH 登录用户名
  - `SERVER_SSH_KEY`：无密码部署私钥内容（工作流会自动清理 CRLF 与 UTF-8 BOM）
  - `SERVER_DEPLOY_PATH`：1Panel 静态站点根目录，例如 `/opt/1panel/www/sites/puzzle.kvlab.cn/index`
  - `SERVER_PORT`（可选）：SSH 端口，默认 `22`
- **Variables**（可选）：
  - `VITE_BASE_PATH`：默认 `'/'`；仅在需要改用非根路径时覆盖。

### 1Panel Nginx 配置建议

在 1Panel 独立静态站点 `puzzle.kvlab.cn` 配置中：
- 站点根目录指向 `SERVER_DEPLOY_PATH`（`/opt/1panel/www/sites/puzzle.kvlab.cn/index`）。
- 如需单页应用兜底，可配置 `try_files $uri $uri/ /index.html;`。
- 建议为 PWA Service Worker 添加不缓存响应头：

```nginx
location = /sw.js {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
}
```
