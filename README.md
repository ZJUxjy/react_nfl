# Galactic Gridiron - NFL 经理游戏

一个基于 React 的 NFL 球队管理模拟游戏。

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动。

### 3. 构建生产版本

```bash
npm run build
```

### 4. 预览生产构建

```bash
npm run preview
```

## 技术栈

- **React 18** - UI 框架
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **Lucide React** - 图标库

## 项目结构

```
react_nfl/
├── src/
│   └── game/           # 游戏逻辑模块
│       ├── types.ts          # 类型定义
│       ├── constants.ts      # 常量数据（区域、球队配置等）
│       ├── dna.ts            # DNA 生成和解析系统
│       ├── player.ts         # 球员生成和评分系统
│       └── matchEngine.ts    # 比赛引擎
├── app.tsx            # 主应用组件（UI 和状态管理）
├── main.jsx           # React 入口文件
├── index.html         # HTML 模板
├── index.css          # 全局样式
├── package.json       # 依赖配置
├── vite.config.js     # Vite 配置
└── tailwind.config.js # Tailwind 配置
```

