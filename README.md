# quick_full_stack

用 Python 从零学全栈的实操课程合集。每份文档都写到"敲哪条命令、应该看到什么、为什么这样做"，照着手动做就能把项目跑起来。

仓库里有两门课和一个小演示：

| 目录 | 内容 | 技术栈 | 状态 |
|---|---|---|---|
| [`教程/`](教程/00-课程路线.md) | 个人博客全栈项目 | FastAPI + SQLModel + SQLite + Vue 3 + Vite + Element Plus | 阶段 1、第 1–2 课已写好 |
| [`docs/superpowers/`](docs/superpowers/plans/员工资料管理系统/00-先读我.md) | 员工资料管理系统 | React + Fastify + PostgreSQL（pnpm 工作区） | 设计文档和 18 个任务已写好 |
| [`hello-rest/`](hello-rest/README.md) | 前端和 REST API 怎么沟通 | Node.js，零依赖 | 可直接运行 |

## 从哪里开始

**想学 Python 后端 + Vue 前端**：从博客课开始。

1. 打开 [`教程/00-课程路线.md`](教程/00-课程路线.md)，看清楚每课的节奏。
2. 先做 [`教程/阶段1-环境准备.md`](教程/阶段1-环境准备.md)：装好 Python 3.12、git、VS Code，建项目文件夹 `my-blog/` 和虚拟环境。
3. 再按顺序做第 01 课、第 02 课。

博客项目建在课程文件夹**旁边**的 `my-blog/` 里，不放进本仓库。

**想走一遍完整的生产流程（设计 → 数据库 → 接口 → 页面 → 登录 → 部署 → 监控 → 测试）**：看员工资料管理系统。

1. 先读 [`00-先读我.md`](docs/superpowers/plans/员工资料管理系统/00-先读我.md)，了解整体结构和五个阶段。
2. 设计决定写在 [`specs/2026-11-28-员工资料管理系统-design.md`](docs/superpowers/specs/2026-11-28-员工资料管理系统-design.md)。
3. 遇到看不懂的词，查 [`术语表.md`](docs/superpowers/plans/员工资料管理系统/术语表.md)。

**只想先弄懂"前端怎么调接口"**：跑一下 hello-rest。

```bash
cd hello-rest
node server.js
```

打开 http://localhost:3000 ，按 F12 切到 Network 面板，边点边看请求。练习题在 [`hello-rest/README.md`](hello-rest/README.md)。

## 学习环境

- Windows 11，终端用 PowerShell
- 博客课：Python 3.12
- 员工系统：Node 26、pnpm、Docker Desktop
- hello-rest：任意较新的 Node.js

文档里的命令按 Windows 11 + PowerShell 写，换系统需要自己调整。

## 目录结构

```text
quick_full_stack/
├── 教程/                                  # 博客课
│   ├── 00-课程路线.md                     # 课程总览和每课节奏
│   ├── 阶段1-环境准备.md
│   ├── 第01课-后端环境与第一个接口.md
│   └── 第02课-用git管理代码.md
├── docs/superpowers/
│   ├── specs/                             # 员工系统设计文档
│   └── plans/
│       ├── 2026-11-28-员工资料管理系统.md  # 完整实现计划（原版）
│       └── 员工资料管理系统/               # 拆成 18 个任务的大白话版本 + 术语表
└── hello-rest/                            # REST API 小演示
    ├── server.js
    └── public/
```

## 说明

- 这是练手项目，不用于生产。员工系统里只用假数据，不放真实个人信息。
- 文档里出现的 `SESSION_SECRET` 等值只是测试示例，真正部署时要自己生成。
- `hello-rest/server.js` 只适合在本机学习时运行，不要部署到公网。
