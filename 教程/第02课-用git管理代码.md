# 第 2 课：用 git 管理代码

**目标**：`my-blog` 成为一个 git 仓库，第 1 课写好的代码保存成第一个版本，推到 GitHub 上你自己的私有仓库；再用"开分支 → 改 → 提交 → 合并 → 推送"的节奏加一份 `README.md`。以后每一课都照这个节奏做。

**环境**：Windows 11，git 2.x，VS Code，PowerShell 终端，一个 GitHub 账号（没有的话 5.1 里注册）。

**承接**：[第01课-后端环境与第一个接口.md](第01课-后端环境与第一个接口.md) 交下来的项目文件夹 `my-blog/`：里面的 `backend/app/main.py` 能启动、能在浏览器里访问。阶段 1 装好的 git。**第 1 课没做完，先回去做完。**

**交给第 3 课**：一个 git 仓库 `my-blog/`，`main` 分支和 GitHub 上的 `my-blog` 仓库同步；一套每课都用的分支节奏（任务 6）。第 3 课开工前，先按任务 6 的 6.1 开一个新分支。

**本课在整条链路的位置**：

```
                ★ 本课：给代码存档，并备份到网上
你的电脑                                                          GitHub
my-blog/ ──git add──▶ 暂存区 ──git commit──▶ 本地仓库 .git/ ──git push──▶ 远程仓库 my-blog（私有）
（你改的文件）        （准备存的）          （存好的版本）                （网上的备份）
```

**本课用到的几个词**：

| 词 | 大白话 |
|---|---|
| 仓库（repository） | 被 git 管起来的项目文件夹。git 把每个版本都存在它里面一个隐藏的 `.git` 文件夹里 |
| 提交（commit） | 存一个版本，就像游戏存档。每个提交有一个编号（例如 `c1d91d7`）和一句说明 |
| 暂存区（staging area） | "这次要存哪些文件"的清单。`git add` 把文件放进清单，`git commit` 把清单里的文件存成一个版本 |
| 分支（branch） | 另开一份草稿。在草稿上随便改，改坏了也不影响主线 `main` |
| 远程仓库（remote） | 放在 GitHub 网站上的仓库副本。电脑坏了，代码还在；第 12 课部署时，服务器也从这里取代码 |

本课一共 6 个任务，按顺序做，前一个任务的产出是后一个任务的起点：

```
任务 1 打开项目、确认 git ─▶ 任务 2 告诉 git 你是谁 ─▶ 任务 3 建仓库、写 .gitignore ─▶ 任务 4 第一次提交 ─▶ 任务 5 推到 GitHub ─▶ 任务 6 用分支加 README（以后每课的节奏）
```

每个任务开头有一张"任务步骤总览"表，先花十秒看懂整条链，再逐步做。每一步都写了"承接上一步"（要用到前面哪一步的产出）和"交给下一步"（这一步产出什么、后面哪一步用）。某一步没做成，不要往下做，按"看不到时"回到出问题的那一步。

> 本课的命令都在项目根目录 `my-blog` 执行，**不进 `backend`，也不用激活虚拟环境**。原因：git 管的是整个项目，以后的前端也在 `my-blog` 里，仓库要建在最外层。

---

## 任务 1：打开项目，确认 git 能用

**任务目标**：VS Code 的终端停在 `my-blog>`，`git --version` 输出 `git version 2.` 开头的一行。

**承接**：第 1 课交下来的 `my-blog/backend/app/main.py`；阶段 1 装好的 git。

**交给**：一个停在 `my-blog>` 的终端，交给任务 2 设置身份、任务 3 建仓库。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 1.1 | 打开 VS Code，确认左侧是 `MY-BLOG` | git 命令要在项目根目录执行 | 第 1 课的 `my-blog/` | 打开了 `my-blog` 的 VS Code → 1.2 |
| 1.2 | 菜单 Terminal → New Terminal | 新终端停在项目根目录，不在 `backend` 里 | 1.1 打开的 `my-blog` | 停在 `my-blog>` 的终端 → 1.3 |
| 1.3 | `git --version` | 确认 git 能用 | 1.2 的终端 + 阶段 1 装好的 git | 能用的 `git` 命令 → 任务 2 的 2.1 |

### 1.1 打开 VS Code，确认打开的是 `my-blog`

- **承接上一步**：第 1 课交下来的项目文件夹 `my-blog/`。
- **为什么**：VS Code 打开哪个文件夹，左侧就显示它的文件，新终端也停在那里。git 仓库要建在项目最外层的 `my-blog`。
- **在哪执行**：Windows 桌面。

操作：点"开始" → 搜 `Visual Studio Code` → 点 **Visual Studio Code**。已经开着就直接切过去。

- **这一步做什么**：打开 VS Code。它通常会自动打开上次的文件夹。
- **应该看到**：左侧"资源管理器"最上面是 `MY-BLOG`，下面有 `backend` 文件夹。
- **看不到时**：最上面不是 `MY-BLOG`：点菜单 **File** → **Open Folder...**（**文件** → **打开文件夹...**），选中 `my-blog` 文件夹，点 **Select Folder**（**选择文件夹**）。找不到 `my-blog`：回到阶段 1 任务 2.1。
- **交给下一步**：打开了 `my-blog` 的 VS Code，1.2 在这里开一个新终端。

### 1.2 开一个新终端

- **承接上一步**：1.1 打开的 `my-blog`。确认：左侧最上面是 `MY-BLOG`。看不到时：回到 1.1。
- **为什么**：第 1 课用过的终端可能还停在 `backend` 里。新开的终端一定停在项目根目录 `my-blog`，git 命令要在这里执行。
- **在哪执行**：VS Code 窗口。

操作：点顶部菜单 **Terminal** → **New Terminal**（**终端** → **新建终端**）。快捷键是 `` Ctrl + Shift + ` ``。

- **这一步做什么**：在 VS Code 下方新开一个 PowerShell 终端。
- **应该看到**：最后一行以 `my-blog>` 结尾，例如 `PS D:\Claude\my-blog>`（`D:\Claude` 这部分每个人不一样）。前面有没有 `(.venv)` 都不影响本课。
- **看不到时**：最后一行以 `backend>` 结尾：你看的是旧终端。在终端里输入 `cd ..` 回车，回到 `my-blog>`。以别的名字结尾：回到 1.1 重新打开文件夹。
- **交给下一步**：停在 `my-blog>` 的终端，1.3 在这里确认 git。

### 1.3 确认 git 能用

- **承接上一步**：1.2 的终端，停在 `my-blog>`；阶段 1 任务 1.2 装好的 git。
- **为什么**：本课所有命令都是 `git` 开头。先确认它在，后面报错时就不用怀疑是不是没装。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git --version
```

- **这条命令做什么**：显示 git 的版本号。
- **应该看到**：`git version 2.` 开头的一行，例如：

  ```text
  git version 2.53.0.windows.3
  ```

  数字每个人可能不一样，`2.` 开头就行。
- **看不到时**：报 `git : The term 'git' is not recognized as the name of a cmdlet, function, script file, or operable program.`：VS Code 是装 git 之前打开的，读不到新的 PATH。关掉所有 VS Code 窗口，从 1.1 重新做。还不行，回到阶段 1 任务 1.2。
- **交给下一步**：能用的 `git` 命令，交给任务 2 的 2.1。

---

## 任务 2：告诉 git 你是谁

**任务目标**：`git config --global --get-regexp "^user\."` 输出两行：你的名字和邮箱。

**承接**：任务 1 交下来的、停在 `my-blog>` 的终端。

**交给**：设好的名字和邮箱。任务 4 第一次提交时，git 把它们记进提交里。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 2.1 | `git config --global --get-regexp "^user\."` | 先查有没有设过 | 1.3 确认能用的 git | 已设 → 任务 3；没设 → 2.2 |
| 2.2 | `git config --global user.name "你的名字"` | 每个提交都要记"谁存的" | 2.1 确认"没设" | 设好的名字 → 2.3 |
| 2.3 | `git config --global user.email "你的邮箱"` | 邮箱和名字一起标明作者 | 2.2 之后的终端 | 设好的邮箱 → 2.4 |
| 2.4 | `git config --global --get-regexp "^user\."` | 确认两项都设对了 | 2.2 的名字 + 2.3 的邮箱 | 两行输出 → 任务 3 的 3.1 |

### 2.1 查一下有没有设过名字和邮箱

- **承接上一步**：1.3 确认能用的 git；终端停在 `my-blog>`。
- **为什么**：git 每存一个版本，都要记下"谁存的"。这台电脑以前可能已经设过，设过就跳过。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git config --global --get-regexp "^user\."
```

- **这条命令做什么**：在 git 的全局设置里，找出所有以 `user.` 开头的设置项。`--global` 表示"这台电脑上所有仓库共用的设置"。
- **应该看到**（二选一）：
  - 已经设过：两行，例如：

    ```text
    user.name Xiao Ming
    user.email xiaoming@example.com
    ```

    名字和邮箱是你自己的。**任务 2 到此完成，直接做任务 3。**
  - 没设过：没有任何输出，直接回到提示符。接着做 2.2。
- **看不到时**：只有一行（只有名字或只有邮箱）：做 2.2、2.3 里缺的那一步，再做 2.4。
- **交给下一步**：知道设没设过。已设 → 任务 3；没设 → 2.2。

### 2.2 设名字

- **承接上一步**：2.1 确认没设过名字。
- **为什么**：以后看版本历史时，每个提交旁边都显示这个名字。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

把命令里的 `Xiao Ming` 换成你自己的名字（英文或拼音，引号保留）：

```powershell
git config --global user.name "Xiao Ming"
```

- **这条命令做什么**：把全局设置里的 `user.name` 设成引号里的名字。
- **应该看到**：没有输出，直接回到提示符。没有输出就是成功。
- **看不到时**：报 `error: ...`：检查两个引号是不是英文半角的 `"`，改好再执行一次。
- **交给下一步**：设好的名字，2.3 接着设邮箱。

### 2.3 设邮箱

- **承接上一步**：2.2 设好的名字。
- **为什么**：GitHub 按邮箱认人。邮箱和你的 GitHub 账号一致，GitHub 上的提交才会显示你的头像。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

把 `xiaoming@example.com` 换成你注册 GitHub 用的邮箱（还没注册的话，用你准备注册 GitHub 的邮箱）：

```powershell
git config --global user.email "xiaoming@example.com"
```

- **这条命令做什么**：把全局设置里的 `user.email` 设成引号里的邮箱。
- **应该看到**：没有输出，直接回到提示符。
- **看不到时**：同 2.2。
- **交给下一步**：设好的邮箱，2.4 把名字和邮箱一起确认一遍。

### 2.4 确认名字和邮箱

- **承接上一步**：2.2 设好的名字、2.3 设好的邮箱。
- **为什么**：打错一个字母，以后每个提交都带着错的作者。现在看一眼最省事。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git config --global --get-regexp "^user\."
```

- **这条命令做什么**：同 2.1。
- **应该看到**：两行，是你刚设的名字和邮箱：

  ```text
  user.name Xiao Ming
  user.email xiaoming@example.com
  ```

- **看不到时**：哪一项不对，就回到对应的 2.2 或 2.3 重新设一次（新值会覆盖旧值），再做本步。
- **交给下一步**：设好的身份，任务 4 第一次提交时用到。接着做任务 3。

---

## 任务 3：把 `my-blog` 变成仓库，写好 `.gitignore`

**任务目标**：`git status --short --untracked-files=all` 只列出 3 个文件：`.gitignore`、`backend/app/main.py`、`backend/requirements.txt`。`.venv` 里的文件一个都不出现。

**承接**：任务 1 停在 `my-blog>` 的终端；第 1 课的 `backend/`。

**交给**：一个空仓库，加上一份把 `.venv/` 等文件排除在外的 `.gitignore`，交给任务 4 提交。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 3.1 | `git init -b main` | 让 git 开始管这个文件夹，主线分支叫 `main` | 1.2 停在 `my-blog>` 的终端 | 隐藏文件夹 `my-blog/.git/` → 3.2 |
| 3.2 | `git status` | 看 git 现在发现了哪些文件 | 3.1 建好的仓库 | 看到未跟踪的 `backend/` → 3.3 |
| 3.3 | 在 `my-blog` 里新建 `.gitignore`，输入内容，保存 | 告诉 git 哪些文件永远不存 | 3.2 看到的 `backend/`（里面有 `.venv/`） | 文件 `my-blog/.gitignore` → 3.4 |
| 3.4 | `Get-Content -Encoding utf8 .gitignore`，和最终样式对照 | 写错一个字符，规则就不生效 | 3.3 的 `.gitignore` | 内容正确的 `.gitignore` → 3.5 |
| 3.5 | `git status --short --untracked-files=all` | 逐个列出将要存的文件，确认 `.venv` 不在里面 | 3.4 的 `.gitignore` + 3.1 的仓库 | 只有 3 个文件的清单 → 任务 4 的 4.1 |

### 3.1 建仓库

- **承接上一步**：1.2 的终端，停在 `my-blog>`。确认：

  ```powershell
  Get-Location
  ```

  应该看到 `Path` 下面那一行以 `my-blog` 结尾。看不到时：回到 1.2。**这一步一定要在 `my-blog` 里执行**，在别的文件夹执行，仓库就建错了地方。
- **为什么**：执行之前，`my-blog` 只是一个普通文件夹，git 不管它。执行之后，git 才开始记录它里面的变化。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git init -b main
```

- **这条命令做什么**：
  - `git init`：在当前文件夹里建一个空仓库，版本记录都存进新建的隐藏文件夹 `.git`。
  - `-b main`：把主线分支命名为 `main`。不加的话，这台电脑上的 git 默认叫 `master`，而 GitHub 默认叫 `main`，两边名字不一样，推送时容易出错。
- **应该看到**（路径每个人不一样）：

  ```text
  Initialized empty Git repository in D:/Claude/my-blog/.git/
  ```

  VS Code 左侧默认不显示 `.git` 文件夹，这是正常的：它归 git 管，不用手动改。
- **看不到时**：
  - 显示 `warning: re-init: ignored --initial-branch=main` 和 `Reinitialized existing Git repository in ...`：这个文件夹以前已经建过仓库。做 3.2，第一行是 `On branch main` 就不影响，接着往下做；是别的分支名，把输出原文发给我。
  - 路径不是以 `my-blog/.git/` 结尾：建错了地方，把输出原文发给我，不要往下做。
- **交给下一步**：一个空仓库 `my-blog/.git/`，3.2 看看 git 发现了什么。

### 3.2 看 git 发现了哪些文件

- **承接上一步**：3.1 建好的仓库。确认：

  ```powershell
  Test-Path .git
  ```

  应该看到 `True`。看到 `False`：回到 3.1。
- **为什么**：`git status` 是 git 里最常用的命令：现在在哪个分支、哪些文件变了、哪些还没存。每做一个 git 操作前后，都先看一眼它。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git status
```

- **这条命令做什么**：显示仓库的当前状态。
- **应该看到**：

  ```text
  On branch main

  No commits yet

  Untracked files:
    (use "git add <file>..." to include in what will be committed)
  	backend/

  nothing added to commit but untracked files present (use "git add" to track)
  ```

  读法：`On branch main` 是当前在 `main` 分支；`No commits yet` 是还没存过任何版本；`Untracked files` 是 git 发现了、但还没开始管的文件，这里只显示最外层的 `backend/`。问题是：`backend/` 里面还有 `.venv/`，几千个文件。现在直接存，会把它们全存进去。
- **看不到时**：报 `fatal: not a git repository (or any of the parent directories): .git`：终端不在 `my-blog`，回到 1.2，再从 3.1 做起。
- **交给下一步**：知道了 `backend/` 整个会被存进去，包括 `.venv/`。3.3 写 `.gitignore` 把不该存的排除掉。

### 3.3 新建 `my-blog/.gitignore`

- **承接上一步**：3.2 看到的未跟踪文件夹 `backend/`（里面有 `.venv/`）。
- **为什么**：
  - `.venv/`：几千个文件，而且只能在你这台电脑上用。别人拿到代码后，按 `requirements.txt` 自己建一个就行。
  - `__pycache__/`：Python 运行时自动生成的缓存，第 1 课 2.4 导入代码时已经生成了一个，删了会自动再生成。
  - `.env`：以后放密码和密钥的文件。一旦提交，推到 GitHub 上就等于公开了，而且从历史里很难删干净。
  - `*.db`：第 3 课开始生成的 SQLite 数据库文件，里面是你本机的数据，不是代码。

  `.gitignore` 必须在第一次提交之前写好。原因：已经提交过的文件，再写进 `.gitignore` 也不会自动从仓库里消失。
- **在哪执行**：VS Code。

操作：

1. 在左侧"资源管理器"里，`backend` 下方的空白处右键 → **New File...**（**新建文件...**）→ 输入 `.gitignore`（开头有一个点）→ 回车。VS Code 会打开这个空文件。
2. 把下面"最终完整内容"一字不差地输入进去。`#` 开头的是注释，也要输入，以后看到就知道每条规则为什么在这里。
3. 按 `Ctrl + S` 保存。

逐行解释：

| 内容 | 含义 |
|---|---|
| `# ...` | 注释，git 不读 |
| `.venv/` | 不管哪一层，名字叫 `.venv` 的文件夹整个排除。末尾的 `/` 表示"文件夹" |
| `__pycache__/` | 同上，排除所有 `__pycache__` 文件夹 |
| `.env` | 排除名字正好是 `.env` 的文件 |
| `*.db` | `*` 表示"任意字符"，排除所有以 `.db` 结尾的文件 |

#### ✅ 最终样式：`my-blog/.gitignore`

**文件位置**：

```
my-blog/
├── .gitignore   ★  本文件（和 backend 并列，不在 backend 里面）
└── backend/
```

**最终完整内容**（保存后文件里应该一字不差是这些）：

```gitignore
# 虚拟环境：每台电脑按 requirements.txt 自己重建，不提交
.venv/

# Python 运行时自动生成的缓存
__pycache__/

# 放密码和密钥的配置文件，绝不提交
.env

# SQLite 数据库文件
*.db
```

**对照方法**：在 3.4 用终端打印出来逐行对比。

**产出效果**：在 3.5 看到：`git status --short --untracked-files=all` 里没有 `.venv` 和 `__pycache__` 的文件。

- **这一步做什么**：写好"哪些文件永远不存"的规则。
- **应该看到**：左侧 `backend` 下面、和它并列的位置出现 `.gitignore`；标签页上的文件名后面没有白色圆点。
- **看不到时**：`.gitignore` 出现在 `backend` 里面（缩进了一层）：说明右键点在了 `backend` 上。把它拖到 `backend` 下方的空白处，就移到了 `my-blog` 里。文件名写成了 `gitignore`（没有点）或 `.gitignore.txt`：右键 → **Rename...**（**重命名...**）改成 `.gitignore`。
- **交给下一步**：文件 `my-blog/.gitignore`，3.4 打印出来对照。

### 3.4 打印 `.gitignore`，和最终样式对照

- **承接上一步**：3.3 保存好的 `.gitignore`。确认：

  ```powershell
  Test-Path .gitignore
  ```

  应该看到 `True`。看到 `False`：回到 3.3 检查文件名和位置。
- **为什么**：规则写错一个字符（例如 `.venv/` 写成 `venv/`）就不生效，git 照样把 `.venv` 存进去。打印硬盘上真正保存的内容最可靠。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
Get-Content -Encoding utf8 .gitignore
```

- **这条命令做什么**：用 UTF-8 编码读出 `.gitignore` 并显示，中文注释能正常显示。
- **应该看到**：和 3.3 的"最终完整内容"逐行一样，共 11 行。
- **看不到时**：有任何一处不一样：回到 3.3 改好、保存，再做一次本步。
- **交给下一步**：内容正确的 `.gitignore`，3.5 检查它有没有生效。

### 3.5 逐个列出将要存的文件

- **承接上一步**：3.4 对照无误的 `.gitignore`；3.1 建好的仓库。
- **为什么**：3.2 的 `git status` 只显示到 `backend/` 这一层，看不出 `.venv` 有没有被排除。加上 `--untracked-files=all`，git 把每个文件都列出来，这时才看得清。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git status --short --untracked-files=all
```

- **这条命令做什么**：
  - `--short`：每个文件一行，用简短格式显示。
  - `--untracked-files=all`：把未跟踪文件夹里的每个文件都展开列出来。
- **应该看到**：

  ```text
  ?? .gitignore
  ?? backend/app/main.py
  ?? backend/requirements.txt
  ```

  `??` 表示"未跟踪"：git 发现了它，但还没开始管。只有这 3 个文件，说明 `.venv/` 和 `__pycache__/` 都被排除了。
- **看不到时**：
  - 出现一长串 `backend/.venv/...`：`.gitignore` 没生效。检查它是不是在 `my-blog` 里（不是 `backend` 里）、`.venv/` 那一行有没有写错，回到 3.3。
  - 出现 `backend/app/__pycache__/...`：`__pycache__/` 那一行写错了，回到 3.3。
  - 多出别的文件（例如做第 1 课练习时建的文件）：把文件名发给我，确认要不要存。
- **交给下一步**：只有 3 个文件的清单，交给任务 4 的 4.1 放进暂存区。

---

## 任务 4：第一次提交

**任务目标**：`git log --oneline` 显示一行：`(HEAD -> main) feat: initial backend with GET /`。

**承接**：任务 3 交下来的仓库和 3 个待存的文件；任务 2 设好的名字和邮箱。

**交给**：`main` 分支上的第一个版本，交给任务 5 推到 GitHub。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 4.1 | `git add .` | 把要存的文件放进暂存区 | 3.5 确认的 3 个文件 | 暂存区里的 3 个文件 → 4.2 |
| 4.2 | `git status` | 存之前最后确认一遍清单 | 4.1 的暂存区 | 确认是 3 个 `new file` → 4.3 |
| 4.3 | `git commit -m "feat: initial backend with GET /"` | 把暂存区存成一个版本 | 4.2 确认的暂存区 + 任务 2 的身份 | 第一个提交 → 4.4 |
| 4.4 | `git log --oneline` | 确认版本存进了历史 | 4.3 的提交 | 历史里的一行记录 → 任务 5 |

### 4.1 把文件放进暂存区

- **承接上一步**：3.5 确认的 3 个待存文件。
- **为什么**：git 存版本分两步：先挑出这次要存哪些文件（放进暂存区），再一起存。这样一次改了很多文件时，可以只挑一部分存。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git add .
```

- **这条命令做什么**：把当前文件夹（`.` 表示"当前文件夹"）里所有变化的文件放进暂存区。`.gitignore` 里排除的文件不会被放进去。
- **应该看到**：没有输出，直接回到提示符。
- **看不到时**：出现 `warning: in the working copy of '...', LF will be replaced by CRLF the next time Git touches it`：这是换行符的提醒，不影响，接着做 4.2。其他报错，把原文发给我。
- **交给下一步**：暂存区里的 3 个文件，4.2 确认一遍。

### 4.2 存之前确认暂存区

- **承接上一步**：4.1 放进暂存区的文件。
- **为什么**：提交之后再发现多存了文件，要撤回很麻烦。存之前看一眼，几秒钟的事。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git status
```

- **这条命令做什么**：显示当前状态，这次会列出暂存区里的文件。
- **应该看到**：

  ```text
  On branch main

  No commits yet

  Changes to be committed:
    (use "git rm --cached <file>..." to unstage)
  	new file:   .gitignore
  	new file:   backend/app/main.py
  	new file:   backend/requirements.txt

  ```

  `Changes to be committed` 下面就是这次要存的文件，`new file` 表示新文件。
- **看不到时**：列表里有 `.venv` 的文件：`.gitignore` 没生效。执行 `git rm -r --cached .` 把暂存区清空（不会删你的文件），回到 3.3 修好 `.gitignore`，再从 3.5 做起。
- **交给下一步**：确认过的暂存区，4.3 把它存成一个版本。

### 4.3 提交第一个版本

- **承接上一步**：4.2 确认的暂存区（3 个 `new file`）；任务 2 设好的名字和邮箱。
- **为什么**：提交就是存档。以后代码改坏了，随时能回到这个版本。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git commit -m "feat: initial backend with GET /"
```

- **这条命令做什么**：
  - `git commit`：把暂存区里的文件存成一个版本。
  - `-m "..."`：这个版本的说明。`feat:` 是前缀，表示"新功能"；以后改文档用 `docs:`，修 bug 用 `fix:`。真实项目里大家都这样写，翻历史时一眼能看出每个提交是干什么的。说明用英文写，避免中文在终端里显示乱码。
- **应该看到**（第一行方括号里的 7 位编号每个人不一样）：

  ```text
  [main (root-commit) c1d91d7] feat: initial backend with GET /
   3 files changed, 26 insertions(+)
   create mode 100644 .gitignore
   create mode 100644 backend/app/main.py
   create mode 100644 backend/requirements.txt
  ```

  `root-commit` 表示这是仓库的第一个提交；`26 insertions(+)` 是新增了 26 行。做过第 1 课练习的话，`main.py` 更长，这个数字会更大。
- **看不到时**：出现 `Author identity unknown` 和 `*** Please tell me who you are.`：任务 2 没做完，回到 2.1，做完再执行一次本步。
- **交给下一步**：`main` 上的第一个提交，4.4 在历史里看到它。

### 4.4 看版本历史

- **承接上一步**：4.3 的提交。
- **为什么**：确认版本真的存进了历史。以后要回到某个版本，就是从这里找它的编号。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git log --oneline
```

- **这条命令做什么**：显示提交历史，每个提交一行。
- **应该看到**（编号每个人不一样）：

  ```text
  c1d91d7 (HEAD -> main) feat: initial backend with GET /
  ```

  `HEAD -> main` 表示"你现在在 `main` 分支的这个版本上"。
- **看不到时**：报 `fatal: your current branch 'main' does not have any commits yet`：4.3 没提交成功，回到 4.3 看报错。
- **交给下一步**：`main` 上的第一个版本，交给任务 5 推到 GitHub。

---

## 任务 5：推到 GitHub

**任务目标**：在 GitHub 网站上打开你的私有仓库 `my-blog`，能看到 `.gitignore` 和 `backend` 文件夹，看不到 `.venv`。

**承接**：任务 4 交下来的 `main` 分支上的第一个版本。

**交给**：和 GitHub 上的 `my-blog` 仓库连好的本地仓库，交给任务 6 做"合并后推送"。

> 本任务要用你自己的 GitHub 账号，我没法替你在 GitHub 网站上操作，5.1–5.5 的按钮名和 5.8 弹出的登录窗口我没有实际看到，按 GitHub 目前的页面写。页面上的字和这里不一样时，截图发给我。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 5.1 | 浏览器打开 `https://github.com/new`，登录 | 在 GitHub 上建仓库要先登录 | 你的 GitHub 账号 | "Create a new repository"页面 → 5.2 |
| 5.2 | Repository name 填 `my-blog` | 和本地文件夹同名，好认 | 5.1 的页面 | 填好的名字 → 5.3 |
| 5.3 | 可见性选 **Private** | 练习项目不公开 | 5.2 的页面 | 选好的 Private → 5.4 |
| 5.4 | 不加 README、.gitignore、license，点 **Create repository** | 建一个空仓库，才能直接推本地的版本 | 5.3 的页面 | 空的远程仓库 → 5.5 |
| 5.5 | 复制 HTTPS 地址 | 本地仓库要知道推到哪里 | 5.4 建好的仓库页面 | 剪贴板里的地址 → 5.6 |
| 5.6 | `git remote add origin <地址>` | 给本地仓库登记远程仓库 | 5.5 的地址 + 任务 4 的仓库 | 名叫 `origin` 的远程仓库 → 5.7 |
| 5.7 | `git remote -v` | 确认地址没贴错 | 5.6 的 `origin` | 两行 `origin` 地址 → 5.8 |
| 5.8 | `git push -u origin main` | 把本地的 `main` 传上去 | 5.7 确认的 `origin` + 4.3 的提交 | GitHub 上有了 `main` → 5.9 |
| 5.9 | 刷新 GitHub 仓库页面 | 亲眼确认传上去的文件 | 5.8 推上去的 `main` | 网上能看到代码 → 任务 6 |

### 5.1 打开 GitHub 的新建仓库页面

- **承接上一步**：4.4 确认的第一个版本还在。确认：

  ```powershell
  git log --oneline
  ```

  应该看到 `feat: initial backend with GET /` 那一行。看不到时：回到 4.3。
- **为什么**：本地仓库只在你这台电脑上。GitHub 上的远程仓库是网上的备份，第 12 课部署时，服务器也从它取代码。
- **在哪执行**：浏览器。

操作：在地址栏输入 `https://github.com/new` → 回车。没登录时会先跳到登录页：输入用户名和密码 → 点 **Sign in**。还没有 GitHub 账号：打开 `https://github.com/signup`，按页面提示用 2.3 设的邮箱注册，注册完再打开 `https://github.com/new`。

- **这一步做什么**：打开 GitHub 的"新建仓库"页面。
- **应该看到**：页面标题是 **Create a new repository**，下面有 **Owner**（你的用户名）和 **Repository name** 输入框。
- **看不到时**：停在登录页：用户名或密码不对，点 **Forgot password?** 找回。
- **交给下一步**："Create a new repository"页面，5.2 填名字。

### 5.2 填仓库名 `my-blog`

- **承接上一步**：5.1 打开的"Create a new repository"页面。
- **为什么**：远程仓库和本地文件夹同名，以后不会搞混。
- **在哪执行**：浏览器，新建仓库页面。

操作：在 **Repository name** 输入框里输入 `my-blog`。

- **这一步做什么**：给远程仓库起名。
- **应该看到**：输入框旁边出现绿色的对勾，或一行 `my-blog is available.`。
- **看不到时**：显示 `The repository my-blog already exists on this account.`：你以前建过同名仓库。换一个名字（例如 `my-blog-2`），后面 5.5 复制地址时以页面上的为准。
- **交给下一步**：填好名字的页面，5.3 选可见性。

### 5.3 选 Private

- **承接上一步**：5.2 填好名字的页面。
- **为什么**：Public（公开）的仓库谁都能看。练习项目选 Private（私有），只有你自己能看。
- **在哪执行**：浏览器，新建仓库页面。

操作：找到 **Public** / **Private** 的选择（可能是两个单选项，也可能是一个下拉框），选 **Private**。

- **这一步做什么**：把仓库设成私有。
- **应该看到**：**Private** 被选中。
- **看不到时**：找不到这个选项：往下滚动页面再找，还找不到就截图发给我。
- **交给下一步**：设成私有的页面，5.4 建仓库。

### 5.4 不加任何文件，点 Create repository

- **承接上一步**：5.3 选好 Private 的页面。
- **为什么**：本地已经有 `.gitignore`，下一个任务还会自己写 README。这里勾了任何一项，GitHub 上就会先多出一个提交，和本地的历史对不上，5.8 推送时会被拒绝。
- **在哪执行**：浏览器，新建仓库页面。

操作：确认 **Add README**（或 **Add a README file**）是关着的，**.gitignore** 是 **No .gitignore**，**License** 是 **No license**，都保持默认不动 → 点页面最下面的绿色按钮 **Create repository**。

- **这一步做什么**：在 GitHub 上建一个空仓库。
- **应该看到**：跳到新仓库页面，上面有一块 **Quick setup**，里面有一个以 `https://github.com/` 开头、以 `my-blog.git` 结尾的地址。
- **看不到时**：页面上已经有 `README.md` 文件，没有 **Quick setup**：说明勾了 README。打开仓库的 **Settings**，拉到最下面 **Delete this repository** 删掉，回到 5.1 重建。
- **交给下一步**：空的远程仓库页面，5.5 复制它的地址。

### 5.5 复制仓库的 HTTPS 地址

- **承接上一步**：5.4 建好的空仓库页面，上面有 **Quick setup**。
- **为什么**：本地 git 要知道"推到哪里"，这个地址就是答案。
- **在哪执行**：浏览器，新仓库页面。

操作：在 **Quick setup** 那一块，确认选中的是 **HTTPS**（不是 SSH）→ 点地址右边的复制图标。

- **这一步做什么**：把地址复制到剪贴板。地址的样子是 `https://github.com/你的用户名/my-blog.git`。
- **应该看到**：复制图标变成一个对勾。
- **看不到时**：地址以 `git@github.com:` 开头：选成了 SSH，点 **HTTPS** 再复制。
- **交给下一步**：剪贴板里的地址，5.6 登记到本地仓库。

### 5.6 给本地仓库登记远程地址

- **承接上一步**：5.5 复制的地址；任务 4 的仓库，终端停在 `my-blog>`。
- **为什么**：本地仓库还不知道 GitHub 上有个"另一半"。登记之后，以后 `git push` 就知道推到哪里。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

输入 `git remote add origin `（`origin` 后面有一个空格），再按右键或 `Ctrl + V` 粘贴 5.5 复制的地址，回车。完整命令长这样（`你的用户名` 换成你自己的）：

```powershell
git remote add origin https://github.com/你的用户名/my-blog.git
```

- **这条命令做什么**：给本地仓库添加一个远程仓库，起名叫 `origin`。`origin` 是约定俗成的名字，意思是"代码的大本营"。
- **应该看到**：没有输出，直接回到提示符。
- **看不到时**：报 `error: remote origin already exists.`：以前登记过。执行 `git remote set-url origin` 加空格再粘贴地址，改成新地址，再做 5.7。
- **交给下一步**：名叫 `origin` 的远程仓库，5.7 确认地址。

### 5.7 确认远程地址

- **承接上一步**：5.6 登记的 `origin`。
- **为什么**：地址贴错一个字符，5.8 就会报"仓库找不到"。推之前先看一眼。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git remote -v
```

- **这条命令做什么**：列出登记过的远程仓库和地址。`-v` 表示"显示地址"。
- **应该看到**（`你的用户名` 是你自己的）：

  ```text
  origin	https://github.com/你的用户名/my-blog.git (fetch)
  origin	https://github.com/你的用户名/my-blog.git (push)
  ```

  `fetch` 是"从这里取"，`push` 是"推到这里"，两个地址一样。
- **看不到时**：地址和 GitHub 页面上的不一样：回到 5.6 的"看不到时"，用 `git remote set-url origin` 改成对的地址。
- **交给下一步**：确认无误的 `origin`，5.8 推送。

### 5.8 推送 `main` 到 GitHub

- **承接上一步**：5.7 确认的 `origin`；4.3 提交的第一个版本。
- **为什么**：前面的提交只存在你电脑的 `.git` 里。推送之后，GitHub 上才有一份。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git push -u origin main
```

- **这条命令做什么**：
  - `git push origin main`：把本地的 `main` 分支推到 `origin`。
  - `-u`：记住"本地 `main` 对应 `origin` 的 `main`"。以后在 `main` 上只要输入 `git push`，不用再写后面的部分。
- **应该看到**：
  1. 第一次推送时，会弹出一个 **Connect to GitHub** 的窗口（git 自带的 Git Credential Manager）。点 **Sign in with your browser** → 浏览器打开授权页 → 点 **Authorize git-ecosystem**（或类似的 **Authorize** 按钮）→ 看到授权成功后回到 VS Code。以后再推送不用再登录。
  2. 终端输出（前面还会有几行 `Enumerating objects`、`Counting objects`、`Writing objects` 开头的进度，数字每个人不一样）：

     ```text
     To https://github.com/你的用户名/my-blog.git
      * [new branch]      main -> main
     branch 'main' set up to track 'origin/main'.
     ```

     `[new branch] main -> main` 表示 GitHub 上新建了 `main` 分支，内容来自你本地的 `main`。
- **看不到时**：
  - 报 `remote: Repository not found.`：地址不对，或仓库是另一个账号建的。回到 5.7 核对地址；地址没错的话，在登录窗口里登录的要是建仓库的那个账号。
  - 报 `! [rejected]        main -> main (fetch first)`：5.4 建仓库时勾了 README。按 5.4 的"看不到时"删掉仓库重建，再从 5.5 做起。
  - 登录窗口没出现，终端一直停着不动：按 `Ctrl + C` 停掉，再执行一次本步。
- **交给下一步**：GitHub 上的 `main` 分支，5.9 在网页上确认。

### 5.9 在 GitHub 上看推上去的文件

- **承接上一步**：5.8 推上去的 `main`。
- **为什么**：命令说成功了，还要亲眼看一次。最重要的是确认 `.venv` 没有被传上去。
- **在哪执行**：浏览器，5.4 那个仓库页面。

操作：按 `F5` 刷新页面。

- **这一步做什么**：重新加载仓库页面，显示推上去的内容。
- **应该看到**：**Quick setup** 不见了，换成文件列表：`backend` 文件夹和 `.gitignore` 文件，旁边写着提交说明 `feat: initial backend with GET /`。点进 `backend`，只有 `app` 和 `requirements.txt`，**没有 `.venv`**。
- **看不到时**：还是 **Quick setup**：5.8 没推成功，回到 5.8 看终端报错。能看到 `.venv`：`.gitignore` 没生效就提交了，把情况发给我，我告诉你怎么从仓库里去掉它。
- **交给下一步**：和 GitHub 连好的本地仓库，任务 6 用分支做一次改动，最后推上来。

---

## 任务 6：用分支加一份 README（以后每课的节奏）

**任务目标**：`git log --oneline --graph` 显示一个分叉再合拢的图；GitHub 仓库首页显示 README 的内容。

**承接**：任务 5 交下来的、和 GitHub 连好的本地仓库，当前在 `main` 分支。

**交给第 3 课**：`main` 分支和 GitHub 同步；一套每课都用的节奏：开工前 6.1 开分支，做完后 6.7–6.10 合并、推送。

为什么要用分支：`main` 是"一直能跑"的那一份。每课的改动先在分支上做，做完、跑通了再合并回 `main`。改到一半发现做错了，直接丢掉这个分支，`main` 不受影响。真实团队里，所有人都这样协作。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 6.1 | `git switch -c lesson-02-readme` | 开一份草稿，改动不碰 `main` | 5.8 推好的 `main` | 新分支 `lesson-02-readme` → 6.2 |
| 6.2 | 在 `my-blog` 里新建 `README.md`，输入内容，保存 | 项目说明书，GitHub 首页会显示它 | 6.1 的新分支 | 文件 `my-blog/README.md` → 6.3 |
| 6.3 | `Get-Content -Encoding utf8 README.md`，和最终样式对照 | 发现漏字 | 6.2 的 `README.md` | 内容正确的 `README.md` → 6.4 |
| 6.4 | `git status` | 确认在新分支上、README 是新文件 | 6.3 的 `README.md` + 6.1 的分支 | 确认无误 → 6.5 |
| 6.5 | `git add README.md` | 放进暂存区 | 6.4 确认的 `README.md` | 暂存区里的 README → 6.6 |
| 6.6 | `git commit -m "docs: add README"` | 在分支上存一个版本 | 6.5 的暂存区 | 分支上的新提交 → 6.7 |
| 6.7 | `git switch main` | 合并要站在 `main` 上做 | 6.6 存好的分支 | 回到 `main`，README 暂时消失 → 6.8 |
| 6.8 | `git merge --no-ff --no-edit lesson-02-readme` | 把分支的改动合并进 `main` | 6.7 的 `main` + 6.6 的提交 | `main` 上有了 README → 6.9 |
| 6.9 | `git log --oneline --graph` | 看懂分叉再合拢的历史 | 6.8 的合并 | 一张历史图 → 6.10 |
| 6.10 | `git push` | 把合并后的 `main` 推上去 | 6.8 的 `main` + 5.8 记住的 `origin/main` | GitHub 上的 `main` 更新 → 6.11 |
| 6.11 | 刷新 GitHub 仓库页面 | 确认 README 显示出来 | 6.10 推上去的 `main` | 首页显示 README → 第 3 课 |

### 6.1 开一个新分支

- **承接上一步**：5.8 推好的 `main`。确认：

  ```powershell
  git status
  ```

  第一行是 `On branch main`，第二行是 `Your branch is up to date with 'origin/main'.`，最后一行是 `nothing to commit, working tree clean`。看不到时：回到 5.8。
- **为什么**：改动先在草稿上做，`main` 始终保持能跑的状态。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git switch -c lesson-02-readme
```

- **这条命令做什么**：
  - `git switch`：切换到另一个分支。
  - `-c`：先新建（create）这个分支，再切过去。新分支从当前的 `main` 复制出来，一开始和 `main` 一模一样。
  - `lesson-02-readme`：分支名，格式是 `lesson-课号-做什么`。以后每课都这样起名。
- **应该看到**：

  ```text
  Switched to a new branch 'lesson-02-readme'
  ```

  VS Code 左下角的分支名也从 `main` 变成 `lesson-02-readme`。
- **看不到时**：报 `fatal: a branch named 'lesson-02-readme' already exists`：以前建过。执行 `git switch lesson-02-readme`（不带 `-c`）切过去，接着做 6.2。
- **交给下一步**：当前在 `lesson-02-readme` 分支上，6.2 在这里写 README。

### 6.2 新建 `my-blog/README.md`

- **承接上一步**：6.1 切到的 `lesson-02-readme` 分支。确认：VS Code 左下角显示 `lesson-02-readme`。看不到时：回到 6.1。
- **为什么**：README 是项目的说明书：这是什么项目、怎么在本机跑起来。GitHub 会把它显示在仓库首页。别人（包括几个月后的你）拿到代码，先看它。
- **在哪执行**：VS Code。

操作：

1. 在左侧"资源管理器"里，`.gitignore` 下方的空白处右键 → **New File...**（**新建文件...**）→ 输入 `README.md` → 回车。
2. 把下面"最终完整内容"一字不差地输入进去。
3. 按 `Ctrl + S` 保存。

逐行解释：

| 内容 | 含义 |
|---|---|
| `# my-blog` | 一级标题：项目名 |
| `## 本地运行` | 二级标题 |
| 三个反引号加 `powershell` 开头、三个反引号结尾 | 代码块。GitHub 会把中间的命令显示成一块灰底的代码 |
| 代码块里的 5 条命令 | 别人拿到代码后，从零跑起来的步骤：进 `backend` → 建虚拟环境 → 激活 → 按清单装依赖 → 启动。这正是 `.venv` 不用提交的原因 |

#### ✅ 最终样式：`my-blog/README.md`

**文件位置**：

```
my-blog/
├── .gitignore
├── README.md    ★  本文件（和 backend 并列）
└── backend/
```

**最终完整内容**（保存后文件里应该一字不差是这些）：

````markdown
# my-blog

个人博客的后端：FastAPI + SQLModel + SQLite。

## 本地运行

需要 Python 3.12。在项目根目录 `my-blog` 执行：

```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

浏览器打开 http://127.0.0.1:8000/docs 查看全部接口。
````

**对照方法**：在 6.3 用终端打印出来逐行对比。

**产出效果**：在 6.11 看到：GitHub 仓库首页的文件列表下面，显示一个标题为 `my-blog` 的说明，命令显示在一块灰底的代码框里。

- **这一步做什么**：写好项目说明书。
- **应该看到**：左侧和 `backend`、`.gitignore` 并列的位置出现 `README.md`；标签页上的文件名后面没有白色圆点。
- **看不到时**：`README.md` 跑进了 `backend` 里面：把它拖到 `backend` 下方的空白处。
- **交给下一步**：文件 `my-blog/README.md`，6.3 打印出来对照。

### 6.3 打印 `README.md`，和最终样式对照

- **承接上一步**：6.2 保存好的 `README.md`。确认：

  ```powershell
  Test-Path README.md
  ```

  应该看到 `True`。看到 `False`：回到 6.2 检查文件名和位置。
- **为什么**：打印的是硬盘上真正保存的内容，漏字、少一个反引号，现在最好找。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
Get-Content -Encoding utf8 README.md
```

- **这条命令做什么**：用 UTF-8 编码读出 `README.md` 并显示。
- **应该看到**：和 6.2 的"最终完整内容"逐行一样，共 17 行。
- **看不到时**：有任何一处不一样：回到 6.2 改好、保存，再做一次本步。
- **交给下一步**：内容正确的 `README.md`，6.4 看 git 怎么看待它。

### 6.4 看状态：确认分支和新文件

- **承接上一步**：6.3 对照无误的 `README.md`；6.1 切到的分支。
- **为什么**：提交之前确认两件事：在新分支上（不是 `main`），要存的是 `README.md`。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git status
```

- **这条命令做什么**：显示当前状态。
- **应该看到**：

  ```text
  On branch lesson-02-readme
  Untracked files:
    (use "git add <file>..." to include in what will be committed)
  	README.md

  nothing added to commit but untracked files present (use "git add" to track)
  ```

- **看不到时**：第一行是 `On branch main`：没切到新分支，回到 6.1。`Untracked files` 下面没有 `README.md`：回到 6.2 检查保存了没有。
- **交给下一步**：确认在 `lesson-02-readme` 上、`README.md` 待存。6.5 把它放进暂存区。

### 6.5 把 README 放进暂存区

- **承接上一步**：6.4 确认的待存文件 `README.md`。
- **为什么**：这次只改了一个文件，就只放这一个。写清文件名，比 `git add .` 更不容易误放别的文件。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git add README.md
```

- **这条命令做什么**：把 `README.md` 放进暂存区。
- **应该看到**：没有输出，直接回到提示符。
- **看不到时**：报 `fatal: pathspec 'README.md' did not match any files`：文件名或位置不对，回到 6.3。
- **交给下一步**：暂存区里的 `README.md`，6.6 提交。

### 6.6 在分支上提交

- **承接上一步**：6.5 放进暂存区的 `README.md`。
- **为什么**：先在分支上存好版本，才能把它合并进 `main`。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git commit -m "docs: add README"
```

- **这条命令做什么**：把暂存区存成一个版本。`docs:` 表示改的是文档。
- **应该看到**（方括号里的编号每个人不一样）：

  ```text
  [lesson-02-readme ce30b39] docs: add README
   1 file changed, 17 insertions(+)
   create mode 100644 README.md
  ```

  方括号里的 `lesson-02-readme` 说明这个版本存在新分支上。
- **看不到时**：方括号里是 `main`：存到了主线上。把情况发给我，不要往下做。
- **交给下一步**：`lesson-02-readme` 上的新提交，6.7 回到 `main` 准备合并。

### 6.7 切回 `main`

- **承接上一步**：6.6 在 `lesson-02-readme` 上存好的提交。
- **为什么**：合并是"把别的分支拿进当前分支"。要把改动合进 `main`，就要先站在 `main` 上。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git switch main
```

- **这条命令做什么**：切换到 `main` 分支。
- **应该看到**：

  ```text
  Switched to branch 'main'
  Your branch is up to date with 'origin/main'.
  ```

  同时左侧的 `README.md` **消失了**，左下角显示 `main`。这是正常的：`main` 上还没有 README，它只在 `lesson-02-readme` 分支上。git 切分支时，会把文件夹里的文件换成那个分支的样子。
- **看不到时**：报 `error: Your local changes to the following files would be overwritten by checkout`：有改动没提交，回到 6.4 看状态。
- **交给下一步**：站在 `main` 上的终端，6.8 把分支合并进来。

### 6.8 把分支合并进 `main`

- **承接上一步**：6.7 切到的 `main`；6.6 在分支上的提交。
- **为什么**：分支上的改动做完、确认没问题了，合并进 `main`，它才成为"正式版本"的一部分。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git merge --no-ff --no-edit lesson-02-readme
```

- **这条命令做什么**：
  - `git merge lesson-02-readme`：把 `lesson-02-readme` 分支的改动合并进当前的 `main`。
  - `--no-ff`：一定新建一个"合并提交"。翻历史时，一眼能看出"这几个提交是第 2 课一起合进来的"。
  - `--no-edit`：合并提交的说明直接用默认的 `Merge branch 'lesson-02-readme'`，不打开编辑器。不加的话，git 会打开一个命令行编辑器让你写说明，新手很容易卡在里面退不出来。
- **应该看到**：

  ```text
  Merge made by the 'ort' strategy.
   README.md | 17 +++++++++++++++++
   1 file changed, 17 insertions(+)
   create mode 100644 README.md
  ```

  左侧的 `README.md` 又出现了：现在它已经在 `main` 上了。
- **看不到时**：报 `merge: lesson-02-readme - not something we can merge`：分支名打错了，对照 6.1 的分支名再执行一次。
- **交给下一步**：合并了 README 的 `main`，6.9 看历史图。

### 6.9 看分叉再合拢的历史

- **承接上一步**：6.8 的合并。
- **为什么**：用图看一次，就明白分支是怎么分出去、又合回来的。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git log --oneline --graph
```

- **这条命令做什么**：显示提交历史，`--graph` 在左边画出分支的走向。
- **应该看到**（编号每个人不一样）：

  ```text
  *   e5a484e (HEAD -> main) Merge branch 'lesson-02-readme'
  |\
  | * ce30b39 (lesson-02-readme) docs: add README
  |/
  * c1d91d7 (origin/main) feat: initial backend with GET /
  ```

  从下往上读：`c1d91d7` 是任务 4 的第一个提交，`origin/main` 表示 GitHub 上的 `main` 还停在这里；`ce30b39` 是 6.6 在分支上的提交，从主线分出去（`|\`）；`e5a484e` 是 6.8 的合并提交，又合回主线（`|/`）。
- **看不到时**：没有 `|\` 和 `|/` 的分叉图，只是一条直线：6.8 漏了 `--no-ff`。不影响使用，接着做 6.10；下一课合并时记得加上。
- **交给下一步**：领先 GitHub 两个提交的 `main`，6.10 推上去。

### 6.10 推送合并后的 `main`

- **承接上一步**：6.8 合并后的 `main`；5.8 的 `-u` 记住的 `origin/main`。
- **为什么**：6.9 的图里 `origin/main` 还停在第一个提交，说明 GitHub 上还是旧的。推上去才同步。
- **在哪执行**：VS Code 终端，`my-blog` 文件夹。

```powershell
git push
```

- **这条命令做什么**：把当前分支推到它对应的远程分支。5.8 用 `-u` 记住了 `main` 对应 `origin/main`，所以这里不用再写。
- **应该看到**（前面还会有几行进度；编号每个人不一样）：

  ```text
  To https://github.com/你的用户名/my-blog.git
     c1d91d7..e5a484e  main -> main
  ```

  `c1d91d7..e5a484e` 表示 GitHub 上的 `main` 从第一个提交更新到了合并提交。
- **看不到时**：报 `fatal: The current branch main has no upstream branch.`：5.8 时漏了 `-u`。执行 `git push -u origin main` 代替本步。
- **交给下一步**：GitHub 上更新了的 `main`，6.11 在网页上确认。

### 6.11 在 GitHub 上看 README

- **承接上一步**：6.10 推上去的 `main`。
- **为什么**：确认合并后的版本真的到了 GitHub，也看看 README 显示出来是什么样。
- **在哪执行**：浏览器，GitHub 上的 `my-blog` 仓库页面。

操作：按 `F5` 刷新页面。

- **这一步做什么**：重新加载仓库首页。
- **应该看到**：文件列表里多了 `README.md`。文件列表下面显示 README 的内容：

  ```text
  ┌──────────────────────────────────────────────┐
  │ README                                       │
  │                                              │
  │ my-blog                        （大号标题）   │
  │ 个人博客的后端：FastAPI + SQLModel + SQLite。 │
  │                                              │
  │ 本地运行                        （小号标题）   │
  │ 需要 Python 3.12。在项目根目录 my-blog 执行：  │
  │ ┌──────────────────────────────────────────┐ │
  │ │ cd backend                    （灰底代码） │ │
  │ │ py -3.12 -m venv .venv                   │ │
  │ │ ...                                      │ │
  │ └──────────────────────────────────────────┘ │
  │ 浏览器打开 http://127.0.0.1:8000/docs ...     │
  └──────────────────────────────────────────────┘
  ```

- **看不到时**：没有 `README.md`：6.10 没推成功，回到 6.10 看终端输出。命令没显示在灰底框里，而是挤成一段文字：代码块的反引号少了，回到 6.2 修好，再按"每课的节奏"（新开一个分支 → 改 → 提交 → 合并 → 推送）提交一次。
- **交给下一步**：`main` 和 GitHub 同步，本课完成。第 3 课开工前，按 6.1 开分支 `lesson-03-<名字>`；做完后按 6.7–6.10 合并、推送。

---

## 以后每一课的节奏（速查）

开工前（在 `my-blog` 根目录，当前在 `main`）：

```powershell
git switch -c lesson-NN-<名字>
```

做完、跑通后：

```powershell
git status
git add .
git commit -m "feat: <这一课做了什么>"
git switch main
git merge --no-ff --no-edit lesson-NN-<名字>
git push
```

每条命令的作用和"应该看到"，见本课任务 6 对应的步骤。

---

## 练习

1. **基础：亲眼确认 `.gitignore` 能保护密钥。**
   1. 在 `my-blog` 里新建文件 `.env`（和 `.gitignore` 并列），写一行 `SECRET_KEY=abc123`，保存。
   2. 终端执行 `git status`。应该看到 `nothing to commit, working tree clean`：git 完全看不到这个文件。
   3. 终端执行 `git check-ignore -v .env`。应该看到 `.gitignore:8:.env	.env`：是 `.gitignore` 第 8 行的规则 `.env` 排除了它。
   4. 在左侧右键 `.env` → **Delete**（**删除**），删掉这个练习文件。
2. **挑战：自己走一遍每课的节奏。** 开一个分支 `lesson-02-practice`，在 `README.md` 最后加一段：
   ```markdown
   ## 作者

   你的名字
   ```
   然后提交、合并回 `main`、推送。刷新 GitHub，README 下面出现"作者"。最后执行 `git log --oneline --graph`，图里应该有两个分叉。

## 完成后提交给老师

- [ ] 有没有遇到报错。如果有，贴出报错原文，并说明是第几步。
- [ ] `git log --oneline --graph` 的完整输出。
- [ ] GitHub 仓库首页有没有显示 README；`backend` 里有没有 `.venv`。
- [ ] 回答两个问题：
  1. `git commit` 和 `git push` 有什么区别？只 commit 不 push，电脑坏了会怎样？
  2. `.venv` 没有提交，别人从 GitHub 拿到代码后，怎么得到同样的依赖？

## 本课自查清单

- [ ] `git config --global --get-regexp "^user\."` 输出了你的名字和邮箱
- [ ] `git init -b main` 输出 `Initialized empty Git repository in ...my-blog/.git/`
- [ ] `Get-Content -Encoding utf8 .gitignore` 的输出和 3.3 的"✅ 最终样式"逐行一致
- [ ] `git status --short --untracked-files=all` 只列出 3 个文件，没有 `.venv`
- [ ] 第一个提交的说明是 `feat: initial backend with GET /`
- [ ] GitHub 上的 `my-blog` 是 **Private**，里面没有 `.venv`
- [ ] `Get-Content -Encoding utf8 README.md` 的输出和 6.2 的"✅ 最终样式"逐行一致
- [ ] `git log --oneline --graph` 里有 `|\` 和 `|/` 的分叉图
- [ ] GitHub 仓库首页显示了 README
- [ ] 完成练习 1
- [ ] 完成练习 2（挑战）
