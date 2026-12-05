# Fretlog — 个人电吉他学习志与 TAB 谱库

简洁、克制、偏纸感与深夜工作室双主题的电吉他个人学习网页。纯静态前端构建（Vite + React + TypeScript + Tailwind CSS），零后端依赖，支持直接部署到 GitHub Pages、Cloudflare Pages、Vercel 或任意自定义域名。

## 核心功能

- **学习路线（Study Plan）**：围绕日系独立 / Shoegaze / Midwest Emo / 动画摇滚定制的四周练习计划，支持每日打卡与阶段目标清单（自动保存在浏览器 `localStorage`）。
- **TAB 谱库（Tab Library）**：
  - 内置核心练习 TAB 与收藏曲目笔记（支持搜索、分类筛选、收藏）。
  - 支持在网页内直接 **新建 / 编辑 / 删除 TAB**，一键插入空白六线谱小节。
  - 阅读演奏模式：字号调节、**解放双手的自动滚屏**、内置跟随曲目 BPM 的迷你节拍器、一键复制与 JSON 备份导出/导入。
- **指型图谱（Chord Atlas）**：
  - 矢量 SVG 标准和弦与指型图（开放和弦、色彩延伸和弦、Power Chord、八度音、封闭和弦）。
  - **Web Audio 实时清音试听**（支持扫弦与分解两种模式）。
  - 全局变调夹（Capo）模拟器，实时显示实际听感和弦名称并同步变调播放。
- **练习台（Practice Studio）**：
  - 高精度 Web Audio 节拍器（Tap 测速、4/4·3/4·6/8 拍号、八分音符细分）。
  - 标准调弦基准音（E A D G B e）。
  - 每日 35 分钟分段计时器、一分钟换和弦计数与成绩记录、支持导出 Markdown 的练习复盘表。

## 本地运行

```bash
npm install
npm run dev
```

## 构建与部署到自定义域名

### 方式一：GitHub Pages + 自定义域名（`yumemuy.top`）
1. 项目已内置 `public/CNAME`（`yumemuy.top`）及 GitHub Actions 部署脚本 `.github/workflows/deploy.yml`。
2. 推送至 `https://github.com/DeTarRated/Fretlog` 的 `main` 分支后，在仓库 `Settings → Pages` 中将 **Source** 设为 **GitHub Actions**，并在 **Custom domain** 填入 `yumemuy.top`（勾选 **Enforce HTTPS**）。
3. 在域名 DNS 服务商处为根域名 `@` 添加 GitHub Pages 的 4 条 `A` 记录（可选同时配置 `www` 的 `CNAME` 指向 `detarrated.github.io`）：
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`

### 方式二：Cloudflare Pages / Vercel
直接连接 GitHub 仓库即可，构建命令 `npm run build`，输出目录 `dist`，绑定自定义域名即生效。
