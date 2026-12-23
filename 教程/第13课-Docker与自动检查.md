# 第 13 课：Docker 打包与自动检查（GitHub Actions）

**目标**：把博客和它需要的 Python、依赖、网页文件装进一个"镜像"，在哪台电脑上运行都一样。再让 GitHub 在每次推送后自动跑测试，**测试通过了，网站才更新**。

**环境**：Windows 11，Python 3.12，VS Code，PowerShell 终端，git，浏览器，GitHub 账号，Render 账号。本课新装一个软件：Docker Desktop。

**承接**：[第12课-部署上线.md](第12课-部署上线.md) 交下来的公网网址，和仓库 `my-blog/`：推送到 `main` 就自动部署。**第 12 课没做完，先回去做完。**

**这是最后一课**：做完以后，你的博客就有了一条完整的上线流程。

**为什么要做这两件事**：第 12 课的做法能用，但留下两个问题。

| 问题 | 会怎样 | 本课怎么解决 |
|---|---|---|
| 线上的环境由 Render 准备，和你的电脑不是同一个 | 系统、版本稍有不同，就可能"我电脑上好好的，线上就不行" | **Docker**：把环境也写成文件，本地和线上都照它来 |
| 推送什么就上线什么 | 忘了跑 `pytest`，坏代码直接给读者用 | **GitHub Actions**：GitHub 替你跑测试，没通过就不部署 |

**做完以后，从推送到上线是这样的**：

```
你的电脑 ──git push──▶ GitHub ──▶ GitHub Actions ★
                                   ├─ test ：装依赖，跑 16 个测试
                                   └─ image：照 Dockerfile 构建镜像
                                        │
                         ┌──────────────┴──────────────┐
                    两项都通过 ✅                  有一项失败 ❌
                         ▼                             ▼
              Render 照 Dockerfile ★             到此为止，
              构建镜像、启动容器                 线上还是旧版本
```

**本课用到的几个词**：

| 词 | 大白话 |
|---|---|
| Docker | 一个工具：把程序和它需要的一切装在一起运行 |
| 镜像（image） | 装好的包，只能看，不能改。里面有 Linux 的文件、Python、依赖、你的代码 |
| 容器（container） | 照镜像启动起来的、正在运行的程序。一个镜像可以启动很多个容器，互不影响 |
| `Dockerfile` | 制作镜像的步骤，一行一步 |
| 层（layer） | `Dockerfile` 里每一步的结果。没变的层直接拿来用，不重做 |
| 卷（volume） | 放在容器外面的文件夹。容器删了，它还在 |
| CI（持续集成） | 每次推送都自动检查一遍代码。GitHub Actions 是 GitHub 自带的 CI |
| 工作流（workflow） | 告诉 GitHub Actions"什么时候、做什么"的文件 |

镜像和容器的关系，就像 Python 里的类和对象：一个是定义，一个是照着它建出来的。

**本课结束时的项目目录**（★ 新增，☆ 修改）：

```
my-blog/
├── .dockerignore             ★ 哪些文件不进镜像
├── .github/
│   └── workflows/
│       └── check.yml         ★ 每次推送后，GitHub 要做的检查
├── Dockerfile                ★ 制作镜像的步骤
├── backend/                  不改
└── frontend/
    └── src/
        └── App.vue           ☆ 任务 7：改页脚的一句话
```

后端代码一行都不用改。第 12 课已经把数据库地址、密钥、端口都改成从环境变量读，这正是 Docker 需要的。

本课一共 7 个任务，按顺序做：

```
任务 1 装 Docker ─▶ 任务 2 写 Dockerfile ─▶ 任务 3 在本地构建、运行 ─▶ 任务 4 写工作流，推送分支
   ─▶ 任务 5 故意改坏，看检查变红 ─▶ 任务 6 Render 改用 Docker，等检查通过再部署 ─▶ 任务 7 从头到尾走一遍
```

每个任务开头有一张"任务步骤总览"表，先花十秒看懂整条链，再逐步做。某一步没做成，不要往下做，按"看不到时"回到出问题的那一步。

---

## 任务 1：开分支，装 Docker

**任务目标**：当前在分支 `lesson-13-docker` 上；`docker run --rm hello-world` 显示 `Hello from Docker!`。

**承接**：第 12 课交下来的 `my-blog/`。

**交给**：能用的 `docker` 命令，任务 3 用它构建镜像。

> **装不上也能继续。** Docker 官网列出的系统是 Windows 11 专业版、企业版、教育版，没有写家庭版；同一页又说家庭版可以运行 Linux 容器，本课用的就是 Linux 容器。所以家庭版多半能用，但官方没有明确保证。
>
> 装不上时，把报错发给老师，跳过 1.3、1.4 和任务 3 的 3.1–3.5，其余照做：任务 4 起，镜像由 GitHub 和 Render 构建，不靠你的电脑。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 1.1 | `git status`，再 `git switch -c lesson-13-docker` | 从干净的 `main` 开草稿 | 第 12 课的 `my-blog/` | 分支 → 1.2 |
| 1.2 | `wsl --version` | Docker 要靠它运行 Linux | 1.1 的终端 | 确认有 WSL 2 → 1.3 |
| 1.3 | `winget install -e --id Docker.DockerDesktop` | 从官方来源安装 | 1.2 | 装好的 Docker Desktop → 1.4 |
| 1.4 | 打开 Docker Desktop，运行 `hello-world` | 确认真的能用 | 1.3 | 能用的 `docker` → 任务 3 |

### 1.1 开本课的分支

- **承接上一步**：第 12 课交下来的 `my-blog/`。
- **为什么**：Render 只看 `main`。在分支上怎么试，都不影响线上的网站。
- **在哪执行**：VS Code 终端（PowerShell），`my-blog` 文件夹。

```powershell
git status
git switch -c lesson-13-docker
```

- **应该看到**：先是 `On branch main` 和 `nothing to commit, working tree clean`，然后是 `Switched to a new branch 'lesson-13-docker'`。
- **看不到时**：在别的分支：先 `git switch main`。有没提交的改动：先按第 12 课 8.2 提交、合并、推送。
- **交给下一步**：分支 `lesson-13-docker`。

### 1.2 确认有 WSL 2

- **承接上一步**：1.1 的终端。
- **为什么**：镜像里是 Linux 程序，Windows 不能直接运行。WSL 2 是 Windows 自带的功能，能在 Windows 里运行 Linux，Docker Desktop 靠它工作。
- **在哪执行**：同一个终端。

```powershell
wsl --version
```

- **应该看到**：第一行是 `WSL version:` 加版本号，要在 `2.1.5` 以上。
- **看不到时**：
  - 没有版本号，或者说没有安装：在开始菜单搜 `PowerShell`，右键 → **以管理员身份运行**，执行 `wsl --install --no-distribution`，然后重启电脑。
  - 版本太旧：执行 `wsl --update`。
- **交给下一步**：能用的 WSL 2。

### 1.3 安装 Docker Desktop

- **承接上一步**：1.2 的 WSL 2。
- **为什么**：和装 Python 一样，用 winget 从官方来源装。
- **在哪执行**：同一个终端。**先保存好其他窗口里的工作**，装完可能要重启。

```powershell
winget install -e --id Docker.DockerDesktop
```

- **应该看到**：下载进度条走完，最后是 `Successfully installed`。安装包有几百 MB，要等几分钟。
- **看不到时**：提示要重启：重启后接着做 1.4。报错说系统不支持：看任务 1 开头的说明。
- **交给下一步**：装好的 Docker Desktop。

个人学习使用是免费的。超过 250 人，或者年收入超过 1000 万美元的公司，才需要付费。

### 1.4 打开 Docker Desktop，确认能用

- **承接上一步**：1.3 装好的软件。
- **为什么**：装好以后它不会自己启动。`docker` 命令只负责传话，真正干活的是 Docker Desktop，它没打开，命令就没有用。
- **在哪执行**：开始菜单搜 `Docker Desktop`，打开，看完协议点 **Accept**。要求登录时可以跳过，本课不需要账号。等左下角显示 **Engine running**，再**新开一个** VS Code 终端，进到 `my-blog`：

```powershell
docker run --rm hello-world
```

这条命令的意思是：运行镜像 `hello-world`；本地没有，就从 Docker Hub（公开放镜像的网站）下载；`--rm` 表示运行完就删掉这个容器。

- **应该看到**：

  ```text
  Unable to find image 'hello-world:latest' locally
  latest: Pulling from library/hello-world
  ……
  Hello from Docker!
  This message shows that your installation appears to be working correctly.
  ```

  第一行不是报错，是说"本地没有，我去下载"。
- **看不到时**：
  - `The term 'docker' is not recognized`：终端是装 Docker 之前开的。关掉 VS Code 再打开。
  - `failed to connect to the docker API`：Docker Desktop 没打开，或者还没启动完，等显示 **Engine running** 再试。
- **交给下一步**：能用的 `docker` 命令。

---

## 任务 2：写 `Dockerfile`

**任务目标**：`my-blog` 最外层有 `.dockerignore`（8 行）和 `Dockerfile`（23 行）。

**承接**：第 12 课 4.4 的两条长命令。

**交给**：两个文件，任务 3 照它们构建镜像。

**你其实已经会写了**。第 12 课填到 Render 上的命令，就是制作步骤。现在把它们搬进文件，和代码一起存在 git 里：

| 第 12 课填在网页上的 | 本课写在 `Dockerfile` 里的 |
|---|---|
| `NODE_VERSION` = `26.13.0` | `FROM node:26-slim` |
| `cd frontend && npm ci && npm run build` | `RUN npm ci`、`RUN npm run build` |
| `PYTHON_VERSION` = `3.12.10` | `FROM python:3.12-slim` |
| `cd ../backend && python -m pip install -r requirements.txt` | `RUN python -m pip install ...` |
| Start Command | 最后一行 `CMD` |

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 2.1 | 新建 `my-blog/.dockerignore` | 密钥、数据库、依赖文件夹不进镜像 | 第 12 课的 `.gitignore` | 排除清单 → 2.2 |
| 2.2 | 新建 `my-blog/Dockerfile` | 写下制作镜像的每一步 | 第 12 课 4.4 的命令 | 制作步骤 → 3.1 |

### 2.1 新建 `.dockerignore`

- **承接上一步**：1.1 的分支。
- **为什么**：构建时，Docker 会读取整个 `my-blog` 文件夹。有些东西不能带进去：
  - `.env`：镜像会传来传去，密钥装在里面，拿到镜像的人就拿到了密钥。
  - `node_modules/`、`.venv/`：里面有给 Windows 用的程序，在 Linux 里不能运行。
- **在哪执行**：VS Code，在左边文件列表**最下面的空白处**右键 → **New File...** → 输入 `.dockerignore`（开头有句点）→ 回车，输入下面的内容，按 `Ctrl + S`。

#### ✅ 最终样式：`.dockerignore`

**最终完整内容**（8 行）：

```text
# 构建镜像时不要发给 Docker 的文件
.git
**/.env
**/*.db
**/.venv
**/__pycache__
**/node_modules
**/dist
```

`**/` 表示"不管在哪一层文件夹里"。这里和 `.gitignore` 不同：在 `.gitignore` 里写 `.env`，所有文件夹里的都算；在 `.dockerignore` 里只写 `.env`，就只管最外层那一个。所以要加 `**/`。

- **应该看到**：它和 `.gitignore` 在同一层。
- **看不到时**：跑进了 `backend` 或 `frontend`：拖到最外层。
- **交给下一步**：排除清单。

### 2.2 新建 `Dockerfile`

- **承接上一步**：2.1 的文件旁边。
- **为什么**：见任务 2 开头。
- **在哪执行**：和 2.1 一样新建文件，名字是 `Dockerfile`：**D 大写，没有后缀**。VS Code 问要不要装 Docker 扩展，可以不装。

#### ✅ 最终样式：`Dockerfile`

**最终完整内容**（23 行）：

```dockerfile
# 第一段：用 Node.js 打包前端
FROM node:26-slim AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 第二段：用 Python 运行后端。最后的镜像里只有这一段
FROM python:3.12-slim
WORKDIR /src/backend
COPY backend/requirements.txt ./
RUN python -m pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app
COPY --from=frontend /src/frontend/dist /src/frontend/dist

# 数据放在 /data，和代码分开。程序用普通用户 blog 运行，只能写这个文件夹
RUN useradd blog && mkdir /data && chown blog /data
ENV DATABASE_URL=sqlite:////data/blog.db
USER blog

# Render 会设置 PORT；没有设置时用 10000
CMD ["sh", "-c", "exec uvicorn app.production:app --host 0.0.0.0 --port ${PORT:-10000}"]
```

每个命令的意思：

| 命令 | 意思 |
|---|---|
| `FROM` | 从哪个现成的镜像开始。`python:3.12-slim` 是官方做好的：一个小的 Linux，装好了 Python 3.12 |
| `AS frontend` | 给这一段起个名字，后面要用 |
| `WORKDIR` | 进入这个文件夹，没有就新建。相当于 `mkdir` 加 `cd` |
| `COPY 从哪里 到哪里` | 把你电脑上的文件复制进镜像。`./` 是当前文件夹，也就是 `WORKDIR` |
| `RUN` | **构建时**执行一条命令 |
| `ENV` | 设置环境变量 |
| `USER` | 后面用哪个用户运行 |
| `CMD` | **启动容器时**执行的命令，只有一条 |

有五处值得想一想：

**1. 为什么分两段？** 打包前端要 Node.js，运行博客不要。第一段用完就扔，`COPY --from=frontend` 只从里面拿走打包好的 `dist`。最后的镜像里没有 Node.js，也没有 `node_modules`，更小，能出漏洞的东西也更少。

**2. 为什么先复制 `requirements.txt`，装完依赖，再复制代码？** 为了少等。Docker 记住每一步的结果，从**第一个变了的步骤**起重做。代码天天改，依赖很少改。这样写，改代码时装依赖那一步不用重做，3.5 会亲眼看到。

**3. 为什么数据库放在 `/data`？** 第 12 课 8.3 说过：代码和数据要分开放。代码在 `/src`，数据在 `/data`。`sqlite:////data/blog.db` 有 4 个斜线：前 3 个是固定写法，第 4 个是 `/data` 的开头。

**4. 为什么要建用户 `blog`？** 不写 `USER`，程序就用 `root` 运行，那是 Linux 的管理员。万一程序有漏洞，别人得到的就是管理员的权限。换成普通用户，它只能写 `/data`，改不了你的代码。

**5. 最后一行为什么这么长？**

| 这一段 | 意思 |
|---|---|
| `["sh", "-c", "……"]` | 用 shell 执行引号里的命令。`${PORT:-10000}` 要靠 shell 换成值 |
| `exec` | 让 uvicorn 接替 shell。这样停止容器时，uvicorn 收得到通知，会好好关闭，不会等 10 秒再被强行结束 |
| `${PORT:-10000}` | 有 `PORT` 就用它，没有就用 `10000` |

> **版本为什么只写 `3.12`，不写 `3.12.10`？** 前两个数字定死了，用法就不会变。第三个数字只代表修错误和安全漏洞，写 `3.12` 就能在重新构建时自动拿到修复。

- **应该看到**：文件一共 23 行，和 `.dockerignore` 在同一层。
- **看不到时**：文件名成了 `Dockerfile.txt` 或 `dockerfile`：右键 → **Rename...** 改过来。
- **交给下一步**：制作步骤。

---

## 任务 3：在自己电脑上构建、运行

**任务目标**：不激活虚拟环境、不启动 Vite，只用 `docker run`，浏览器就能打开整个博客。

**承接**：1.4 的 `docker`；任务 2 的两个文件；第 6 课的 `backend/.env`。

**交给**：确认能用的 `Dockerfile`，任务 4 推送。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 3.1 | `docker build -t my-blog .` | 照步骤做出镜像 | 任务 2 的文件 | 镜像 `my-blog` → 3.2 |
| 3.2 | `docker run ...` | 照镜像启动容器 | 3.1 的镜像、`backend/.env` | 运行着的容器 → 3.3 |
| 3.3 | 浏览器注册、登录、写一篇 | 确认功能齐全 | 3.2 的容器 | 一篇文章 → 3.5 |
| 3.4 | `docker exec` 进到容器里看 | 用上第 12 课的 Linux 命令 | 3.2 的容器 | 知道里面有什么 → 3.5 |
| 3.5 | 停掉、改一行、重新构建、再运行 | 看缓存，也看数据 | 3.2 的容器、3.3 的文章 | 懂了层和数据 → 3.6 |
| 3.6 | 提交到分支 | 存好能用的版本 | 任务 2 的文件 | 一次提交 → 任务 4 |

### 3.1 构建镜像

- **承接上一步**：任务 2 的两个文件；1.4 打开的 Docker Desktop。
- **为什么**：`Dockerfile` 只是步骤，要执行一遍才有镜像。
- **在哪执行**：PowerShell 终端，`my-blog` 文件夹。**最后有一个句点**，前面有空格：它表示"用当前文件夹里的文件"。

```powershell
docker build -t my-blog .
```

`-t my-blog` 是给镜像起名字。

- **应该看到**：一行行步骤，编号和 `Dockerfile` 对得上。`frontend` 是第一段，`stage-1` 是第二段：

  ```text
   => [frontend 4/6] RUN npm ci
   => [frontend 6/6] RUN npm run build
   => [stage-1 4/7] RUN python -m pip install --no-cache-dir -r requirements.txt
   => [stage-1 6/7] COPY --from=frontend /src/frontend/dist /src/frontend/dist
   => exporting to image
   => => naming to docker.io/library/my-blog:latest
  ```

  第一次要下载两个官方镜像，等一两分钟是正常的。再执行 `docker images`，能看到 `my-blog`，大小约 260 MB。
- **看不到时**：
  - `open Dockerfile: no such file or directory`：不在 `my-blog` 里，或者文件名不对。
  - `unknown instruction: RUNN (did you mean RUN?)`：命令拼错了，上面会用 `>>>` 指出是哪一行。
  - `failed to connect to the docker API`：Docker Desktop 没打开。
  - 说少了参数（`requires 1 argument`）：漏了最后的句点。
- **交给下一步**：镜像 `my-blog`。

### 3.2 启动容器

- **承接上一步**：3.1 的镜像；第 6 课的 `backend/.env`。
- **为什么**：镜像里没有密钥，启动时才从外面给。同一个镜像，在你电脑上用一套密钥，在线上用另一套。
- **在哪执行**：同一个终端。平时开发用的后端如果还开着，不用关，端口不一样。

```powershell
docker run --rm -p 10000:10000 --env-file backend/.env --name blog my-blog
```

| 这一段 | 意思 |
|---|---|
| `--rm` | 容器停止后自动删掉 |
| `-p 10000:10000` | 冒号左边是你电脑的端口，右边是容器里的端口。不写，容器里的端口从外面打不开 |
| `--env-file backend/.env` | 把这个文件里的每一行变成容器里的环境变量。文件本身不会进去 |
| `--name blog` | 给容器起名字，后面用它指定是哪一个 |
| `my-blog` | 用哪个镜像 |

- **应该看到**：

  ```text
  INFO:     app.database - Database tables ready: sqlite:////data/blog.db
  INFO:     Application startup complete.
  INFO:     Uvicorn running on http://0.0.0.0:10000 (Press CTRL+C to quit)
  ```

- **看不到时**：
  - `KeyError: 'SECRET_KEY'`：漏了 `--env-file backend/.env`。
  - `open backend/.env: no such file or directory`：不在 `my-blog` 里。
  - `The container name "/blog" is already in use`：上一个还在。执行 `docker rm -f blog` 再来。
  - `port is already allocated`，或者说端口被占用：别的程序在用 `10000`。关掉它，或者把左边改成 `10001`，网址也跟着改。
- **交给下一步**：运行着的容器。这个终端先不要关。

### 3.3 在浏览器里用一遍

- **承接上一步**：3.2 的容器。
- **为什么**：和第 12 课 3.3 一样，确认前端、后端、数据库都通。
- **在哪执行**：浏览器。注册码在 `backend/.env` 里。

| 做什么 | 应该看到 |
|---|---|
| 1. 打开 `http://localhost:10000` | 博客首页，`还没有文章。` |
| 2. 打开 `http://localhost:10000/api/docs`，用 `POST /auth/register` 注册 | `201` |
| 3. 回到首页，登录，写一篇，标题 `容器里的文章` | 到了 `/posts/1` |
| 4. 按 `F5` | 还是这篇文章 |

首页是空的，因为容器用的是自己的 `/data/blog.db`，不是你平时的 `backend/blog.db`。

- **看不到时**：打不开网页：3.2 漏了 `-p 10000:10000`。注册是 `403`：注册码要用 `backend/.env` 里的，不是线上那个。
- **交给下一步**：一篇容器里的文章。

### 3.4 进到容器里看看

- **承接上一步**：3.2 的容器还在运行。
- **为什么**：第 12 课用 Git Bash 练命令，它不是 Linux。这次是真的 Linux。
- **在哪执行**：**新开一个** PowerShell 终端。`docker exec -it 容器名 命令` 是在运行着的容器里执行命令；`-it` 让你能继续输入；`bash` 打开一个终端。

```powershell
docker exec -it blog bash
```

提示符变成 `blog@` 加一串字符，后面是 `:/src/backend$`。你现在在容器里，逐条输入：

```bash
uname -a
whoami
ls -a /src/backend
ls -la /data
touch /src/backend/test.txt
exit
```

- **应该看到**：

  | 命令 | 结果 | 说明 |
  |---|---|---|
  | `uname -a` | `Linux` 开头 | 真的是 Linux |
  | `whoami` | `blog` | 不是管理员 |
  | `ls -a /src/backend` | 只有 `app` 和 `requirements.txt` | **没有 `.env`**，也没有 `tests` 和 `.venv` |
  | `ls -la /data` | `blog.db`，主人是 `blog` | 数据在这里 |
  | `touch ...`（新建一个空文件） | `Permission denied` | 代码所在的文件夹，程序写不进去。这正是我们要的 |

- **看不到时**：`No such container: blog`：3.2 的容器停了，回去重新启动。
- **交给下一步**：知道了容器里有什么。`exit` 之后回到 PowerShell。

### 3.5 改一行，重新构建，再运行

- **承接上一步**：3.2 的容器；3.3 的文章。
- **为什么**：一次看清两件事：哪些步骤会重做，数据去了哪里。
- **在哪执行**：回到 3.2 的终端，按 `Ctrl + C` 停掉容器。

打开 `frontend/src/App.vue`，在页脚的 `清空。` 后面随便加两个字，按 `Ctrl + S`，再构建：

```powershell
docker build -t my-blog .
```

- **应该看到**：这次只要几秒，很多行前面有 `CACHED`：

  ```text
   => CACHED [frontend 4/6] RUN npm ci
   => [frontend 5/6] COPY frontend/ ./
   => [frontend 6/6] RUN npm run build
   => CACHED [stage-1 4/7] RUN python -m pip install --no-cache-dir -r requirements.txt
   => CACHED [stage-1 5/7] COPY backend/app ./app
   => [stage-1 6/7] COPY --from=frontend /src/frontend/dist /src/frontend/dist
  ```

  `CACHED` 是"没变，直接用上次的"。最花时间的两步（装前端依赖、装后端依赖）都跳过了。

再启动一次（按键盘 `↑` 能找回命令）：

```powershell
docker run --rm -p 10000:10000 --env-file backend/.env --name blog my-blog
```

- **应该看到**：打开 `http://localhost:10000`，页脚变了，**文章没了**。和第 12 课 8.3 在线上看到的一样：新的容器是一份全新的文件。练习 2 会用卷把数据留下来。
- **看不到时**：页脚没变：`App.vue` 没保存，或者漏了重新构建。只重新 `run` 不够，镜像是构建时做好的，不会自己更新。`Ctrl + C` 停不下来：在另一个终端执行 `docker stop blog`。
- **交给下一步**：按 `Ctrl + C` 停掉容器，再把试验的改动撤销：

```powershell
git restore frontend/src/App.vue
```

### 3.6 提交到分支

- **承接上一步**：3.5 撤销之后的项目。
- **为什么**：`Dockerfile` 试过能用，先存一次。
- **在哪执行**：PowerShell 终端，`my-blog` 文件夹。

```powershell
git status
git add .
git commit -m "feat: add Dockerfile"
```

- **应该看到**：`git status` 里只有 `.dockerignore` 和 `Dockerfile` 两个新文件；提交后有 `2 files changed, 31 insertions(+)`。
- **看不到时**：有 `App.vue`：3.5 最后的 `git restore` 没做。
- **交给下一步**：分支上的一次提交。先不合并。

---

## 任务 4：写工作流，让 GitHub 自动检查

**任务目标**：GitHub 仓库的 **Actions** 页面上，`test` 和 `image` 两项都是绿色的勾。

**承接**：第 7.5 课的测试和 `requirements-dev.txt`；3.6 的提交。

**交给**：会自动检查的仓库，任务 5 故意让它失败一次。

**GitHub Actions 是什么**：你推送以后，GitHub 临时借你一台全新的 Linux 电脑，照工作流文件一步一步执行，做完就收回。每一步都成功，打勾；有一步失败，打叉，并发邮件告诉你。

**要花钱吗**：私有仓库每个月有 12 美元的免费额度，按普通 Linux 电脑每分钟 0.006 美元算，约 2000 分钟。本课推送一次只用几分钟，用不完。公开仓库不限。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 4.1 | 新建 `my-blog/.github/workflows/check.yml` | 告诉 GitHub 什么时候、做什么 | 第 7.5 课的 `pytest`、任务 2 的 `Dockerfile` | 工作流 → 4.2 |
| 4.2 | 提交，把**分支**推上去 | 先在分支上检查，不动 `main` | 4.1 的文件 | GitHub 上的分支 → 4.3 |
| 4.3 | 在 **Actions** 页面看结果 | 学会找到每一步的输出 | 4.2 的推送 | 两个绿勾 → 任务 5 |

### 4.1 新建 `check.yml`

- **承接上一步**：3.6 的分支。
- **为什么**：GitHub 只在 `.github/workflows/` 这个文件夹里找工作流，位置和名字都不能错。
- **在哪执行**：VS Code，在最外层空白处右键 → **New File...** → 输入 `.github/workflows/check.yml` → 回车。中间的文件夹会自动建好。输入内容，按 `Ctrl + S`。

`.yml` 文件用**缩进**表示谁属于谁，和 Python 一样。这里每一级缩进 2 个空格，不能用 Tab。

#### ✅ 最终样式：`.github/workflows/check.yml`

**最终完整内容**（30 行）：

```yaml
name: check

# 每次推送都执行，不管推到哪个分支
on: push

# 只给读代码的权限
permissions:
  contents: read

jobs:
  # 第一项检查：跑测试
  test:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
      - run: python -m pip install -r requirements-dev.txt
      - run: python -m pytest

  # 第二项检查：镜像能不能构建出来
  image:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: docker build -t my-blog .
```

| 代码 | 意思 |
|---|---|
| `on: push` | 什么时候执行：每次推送 |
| `permissions: contents: read` | 这台临时电脑只能读你的代码，不能改仓库。用不到的权限就不给 |
| `jobs:` | 下面有几项检查。`test` 和 `image` 各用一台电脑，同时进行 |
| `runs-on: ubuntu-latest` | 用 Linux，和线上一样 |
| `working-directory: backend` | 这一项里的命令都在 `backend` 里执行，相当于先 `cd backend` |
| `uses: actions/checkout@v7` | 用别人写好的一步。这一步是把你的代码取下来：临时电脑一开始是空的 |
| `uses: actions/setup-python@v7` | 装好 Python。`"3.12"` 要加引号，不然以后写 `3.20` 会被当成数字 `3.2` |
| `run:` | 执行一条命令，和你在终端里输入一样 |

两项检查各管一件事：`test` 查代码的行为对不对；`image` 查 `Dockerfile` 还能不能用，例如前端有语法错误、少装了依赖，构建时就会失败。

**没有 `.env` 也能跑测试**：第 7.5 课的 `conftest.py` 自己设了测试专用的密钥。所以不需要把真的密钥交给 GitHub。

- **应该看到**：文件一共 30 行。两个 `steps:` 前面都是 4 个空格。
- **看不到时**：有红色波浪线：多半是缩进不齐，逐行对照。
- **交给下一步**：工作流。

### 4.2 提交，推送分支

- **承接上一步**：4.1 的文件。
- **为什么**：以前都是先合并、再推送 `main`。这次先推送**分支**：检查通过了，再合并。
- **在哪执行**：PowerShell 终端，`my-blog` 文件夹。

```powershell
git add .
git commit -m "ci: run tests and build image on every push"
git push -u origin lesson-13-docker
```

`-u origin lesson-13-docker`：GitHub 上还没有这个分支，第一次推送要说清楚推到哪里。以后在这个分支上只写 `git push`。

- **应该看到**：提交后有 `1 file changed, 30 insertions(+)`；推送后有：

  ```text
   * [new branch]      lesson-13-docker -> lesson-13-docker
  branch 'lesson-13-docker' set up to track 'origin/lesson-13-docker'.
  ```

  中间几行 `Create a pull request` 是 GitHub 的提示，不用管。
- **看不到时**：报错里有 `without 'workflow' scope`：你登录 GitHub 的方式没有修改工作流的权限。在开始菜单搜 **Credential Manager**（凭据管理器）→ **Windows Credentials**，删掉 `git:https://github.com`，再推送一次，会重新弹出登录窗口。
- **交给下一步**：GitHub 上的分支。

### 4.3 看检查结果

- **承接上一步**：4.2 的推送。
- **为什么**：以后检查失败，就要来这里找原因。
- **在哪执行**：浏览器，打开 GitHub 仓库 `my-blog` → 上方的 **Actions**。

1. 列表最上面一行，标题就是你的提交说明。黄色是正在执行，等一两分钟。
2. 点进去，能看到 `test` 和 `image` 两项。
3. 点 `test`，再点开 `Run python -m pytest` 这一步。

- **应该看到**：两项都是绿色的勾；`pytest` 的最后一行有 `16 passed`，和在你电脑上一样。
- **看不到时**：
  - 列表是空的：文件不在 `.github/workflows/` 里，或者没提交。在 GitHub 的 **Code** 页面切到 `lesson-13-docker` 分支看一眼。
  - `Invalid workflow file`：缩进错了，它会说是第几行。
  - `No such file or directory: 'requirements-dev.txt'`：漏了 `working-directory: backend`。
  - 只有 `image` 失败：点开看，和 3.1 的报错是同一类。
- **交给下一步**：两个绿勾。

---

## 任务 5：故意改坏，看检查变红

**任务目标**：亲眼看到 `test` 变红，找得到原因；撤销以后又变绿；合并到 `main`。

**承接**：任务 4 会自动检查的分支。

**交给**：检查通过的 `main`，任务 6 让 Render 部署它。

**为什么要故意改坏**：和第 7.5 课任务 7 一样，没见过它失败，就不知道它真的有用。这次改同一个地方，但**故意不在本地跑 `pytest`**，假装忘了。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 5.1 | 去掉 `delete_post` 的登录检查，推送 | 制造一个真实会发生的错误 | 4.2 的分支 | 坏的提交 → 5.2 |
| 5.2 | 在 **Actions** 里找原因 | 学会读失败的检查 | 5.1 的推送 | 知道错在哪 → 5.3 |
| 5.3 | `git revert`，推送 | 撤销已经推送的提交 | 5.1 的提交 | 两个绿勾 → 5.4 |
| 5.4 | 合并到 `main`，推送 | 检查通过才合并 | 5.3 的分支 | 更新好的 `main` → 任务 6 |

### 5.1 改坏，推送

- **承接上一步**：4.3 全绿的分支。
- **为什么**：见任务 5 开头。
- **在哪执行**：VS Code，打开 `backend/app/routers/posts.py`，最下面的 `delete_post` 改两处，按 `Ctrl + S`：
  1. 参数里去掉 `, current_user: CurrentUserDep`。
  2. 日志那一行换成 `logger.info("Post deleted: id=%s", post_id)`。

然后在 PowerShell 终端执行：

```powershell
git add .
git commit -m "test: break delete_post on purpose"
git push
```

- **应该看到**：`1 file changed, 2 insertions(+), 2 deletions(-)`，推送成功。**没有任何报错**：git 不管代码对不对。
- **看不到时**：`nothing to commit`：文件没保存。
- **交给下一步**：一个坏的提交。

### 5.2 找出为什么失败

- **承接上一步**：5.1 的推送。
- **为什么**：以后收到"检查失败"的邮件，就按这个办法找。
- **在哪执行**：浏览器，GitHub 的 **Actions** → 最上面一行 → `test` → 红色的那一步。

- **应该看到**：`test` 是红叉，`image` 还是绿勾。最后几行是：

  ```text
  FAILED tests/test_posts.py::test_delete_post_requires_login - assert 204 == 401
  ================== 1 failed, 15 passed, 1 warning in 1.54s ===================
  ```

  意思和第 7.5 课一样：没登录也能删文章，应该是 `401`，却是 `204`。`image` 是绿的，因为镜像照样做得出来：**能运行，不等于行为正确**。所以两项检查都要有。
- **看不到时**：有 `NameError: name 'current_user' is not defined`：5.1 的第 2 处漏改了。不影响本步，结果同样是失败。
- **交给下一步**：知道了错在哪。

### 5.3 用 `git revert` 撤销

- **承接上一步**：5.1 的提交。
- **为什么**：第 7.5 课用 `git restore`，因为那时还没提交。现在已经提交、推送了，要用 `git revert`：它**新增一个提交**，内容正好反过来。历史里两个都看得到，不会让别人手里的代码对不上。
- **在哪执行**：PowerShell 终端，`my-blog` 文件夹。

```powershell
git revert --no-edit HEAD
git push
```

`HEAD` 是"最新的那个提交"；`--no-edit` 表示用自动生成的说明。

- **应该看到**：`Revert "test: break delete_post on purpose"`；**Actions** 里多了一行，等一会儿，两项都变绿。
- **看不到时**：还是红的：看看点开的是不是最新的那一行。
- **交给下一步**：两个绿勾。

### 5.4 合并到 `main`，推送

- **承接上一步**：5.3 的绿勾。
- **为什么**：检查通过，才合并。以后每次都按这个顺序。
- **在哪执行**：PowerShell 终端，`my-blog` 文件夹。

```powershell
git switch main
git merge --no-ff --no-edit lesson-13-docker
git push
```

- **应该看到**：合并后有 `3 files changed, 61 insertions(+)`，没有 `posts.py`，因为改坏和撤销抵消了。推送以后，GitHub 又检查一次 `main`；Render 也会部署一次，用的还是第 12 课的方式。
- **看不到时**：列表里有 `posts.py`：5.3 没做成，不要推送，回到 5.3。
- **交给下一步**：有 `Dockerfile` 和工作流的 `main`。

---

## 任务 6：Render 改用 Docker，等检查通过再部署

**任务目标**：Render 照 `Dockerfile` 构建；只有 GitHub 的检查全部通过，才开始部署。

**承接**：5.4 的 `main`；第 12 课建好的服务。

**交给**：完整的上线流程，任务 7 从头到尾走一遍。

> 和第 12 课一样，本任务的网页操作是照 Render 官方文档写的，**我没有实际点过**。按钮的名字和位置可能不同，按意思找。对不上时，截图发给老师。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 6.1 | **Auto-Deploy** 改成 **After CI Checks Pass** | 坏代码到不了线上 | 任务 4 的检查 | 会等检查的服务 → 7.2 |
| 6.2 | 把 **Runtime** 换成 **Docker** | 线上和本地用同一份步骤 | 任务 2 的 `Dockerfile` | 用 Docker 的服务 → 6.3 |
| 6.3 | 检查网站，重新注册 | 确认换了以后一切正常 | 6.2 的部署 | 能用的网站 → 任务 7 |

### 6.1 等检查通过再部署

- **承接上一步**：5.4 推送的 `main`，已经有检查了。
- **为什么**：第 12 课用的是 **On Commit**：一推送就部署，不管好坏。
- **在哪执行**：Render 控制台 → 你的服务 → **Settings** → **Auto-Deploy**，改成 **After CI Checks Pass**，保存。

- **应该看到**：**Auto-Deploy** 后面是 **After CI Checks Pass**。
- **交给下一步**：会等检查的服务。

规则有三条：全部通过，部署；有一项失败，不部署；**一项检查都没有，也不部署**。所以先做任务 4，再改这里。

### 6.2 换成 Docker

- **承接上一步**：5.4 的 `main` 里有 `Dockerfile`。
- **为什么**：从现在起，"怎么构建、怎么启动"写在 git 里，不在 Render 的网页上。换一家平台，也能照样运行。
- **在哪执行**：同一个 **Settings** 页面。

1. 往下找到 **Build** 部分，在 **Source** 旁边点 **Edit**。
2. 选原来的仓库 `my-blog`。
3. **Branch** 填 `main`，**Runtime** 选 **Docker**。构建命令和启动命令不用填了，都在 `Dockerfile` 里。
4. 点 **Deploy**。

再打开 **Environment**：

- `SECRET_KEY` 和 `REGISTRATION_CODE` **留着不动**。
- `PYTHON_VERSION` 和 `NODE_VERSION` 可以删掉，版本已经写在 `Dockerfile` 里了。

> ⚠️ 不要在 `Dockerfile` 里写 `ARG SECRET_KEY`。Render 构建时也会把环境变量传进去，写了 `ARG`，密钥就可能留在镜像里。我们的 `Dockerfile` 没有这样写。

- **应该看到**：日志里是和 3.1 一样的步骤，例如 `[stage-1 4/7] RUN python -m pip install`；最后有 `Database tables ready: sqlite:////data/blog.db`，状态变成 **Live**。
- **看不到时**：

  | 报错或现象 | 原因和做法 |
  |---|---|
  | `failed to read dockerfile` | `Dockerfile` 不在最外层，或者 **Root Directory** 不是空的 |
  | `KeyError: 'SECRET_KEY'` | 环境变量被删了，照第 12 课 6.1、6.4 重新加 |
  | 找不到 **Source** 的 **Edit** | 另建一个服务：照第 12 课 6.3、6.4，**Language** 选 **Docker**，两个命令不用填，只加 `SECRET_KEY` 和 `REGISTRATION_CODE`。旧的删掉。网址会变 |

- **交给下一步**：用 Docker 运行的网站，还是免费版。

### 6.3 检查网站，重新注册

- **承接上一步**：6.2 的部署。
- **为什么**：重新部署过，线上的数据又清空了。
- **在哪执行**：浏览器，照第 12 课 7.3 的第 1–3 行做：注册、登录、写一篇、按 `F5`。注册码用线上的那个。

- **应该看到**：和第 12 课一样，都正常。读者看不出你换了运行方式。
- **看不到时**：看 Render 的 **Logs**，再用任务 3 的方法在本地重现。现在本地和线上照同一份 `Dockerfile` 运行，线上有的问题，本地多半也看得到。
- **交给下一步**：能用的网站。

---

## 任务 7：从头到尾走一遍

**任务目标**：改一句话，看它自己通过检查、自己上线。

**承接**：任务 6 设好的服务；第 12 课 37 行的 `App.vue`。

**交给**：一条你自己搭好的上线流程。

**任务步骤总览**：

| 步 | 做什么 | 为什么 | 承接（用到哪一步的什么） | 产出（交给下一步） |
|---|---|---|---|---|
| 7.1 | 新分支上改页脚，推送分支 | 先检查 | 第 12 课的 `App.vue` | 绿勾 → 7.2 |
| 7.2 | 合并、推送 `main`，看 GitHub 和 Render | 看清先后顺序 | 7.1 的分支 | 更新了的网站 → 7.3 |
| 7.3 | 回头看整门课 | 知道自己学会了什么 | 全部课程 | 课程完成 |

### 7.1 改页脚，先推送分支

- **承接上一步**：6.3 的网站。
- **为什么**：以后每次改动，都照这个顺序：分支 → 检查 → 合并 → 上线。
- **在哪执行**：先在 PowerShell 终端开分支：

```powershell
git switch -c lesson-13-footer
```

打开 `frontend/src/App.vue`，把倒数第 2 行换成下面这行，按 `Ctrl + S`：

```vue
  <footer><small>这是练习用的博客，用 Docker 部署，文章和评论会不定期清空。</small></footer>
```

再提交、推送：

```powershell
git add .
git commit -m "feat: mention Docker in footer"
git push -u origin lesson-13-footer
```

- **应该看到**：`1 file changed, 1 insertion(+), 1 deletion(-)`；**Actions** 里两项都变绿。Render 没有动静，因为它只看 `main`。
- **看不到时**：有红叉：点开看原因，修好再推送，先不要合并。
- **交给下一步**：检查通过的分支。

### 7.2 合并，看它自己上线

- **承接上一步**：7.1 的绿勾。
- **为什么**：看清楚先检查、后部署。
- **在哪执行**：PowerShell 终端，然后**马上**打开两个网页：GitHub 的 **Actions**，和 Render 的 **Deploys**。

```powershell
git switch main
git merge --no-ff --no-edit lesson-13-footer
git push
```

- **应该看到**，按顺序：
  1. GitHub 开始检查，这时 Render 还没有新的部署。
  2. 两项都变绿。
  3. Render 才出现新的部署，几分钟后变成 **Live**。
  4. 刷新网站，页脚变了。
- **看不到时**：检查还没完，Render 就开始部署了：6.1 没保存。检查通过很久了还没部署：确认 6.1 选的不是 **Off**；还是不行，就用 **Manual Deploy** → **Deploy latest commit**，并告诉老师。
- **交给下一步**：更新了的网站。

### 7.3 回头看

- **承接上一步**：全部课程。
- **为什么**：做完一个项目，要能说清楚它是怎么工作的。
- **在哪执行**：不用执行。对着这张图，试着给别人讲一遍：

```
写代码 ─▶ git 分支 ─▶ GitHub Actions 检查 ─▶ 合并到 main ─▶ Render 构建镜像、启动容器
                                                                    │
读者的浏览器 ◀── https ── Vue 页面 ◀── /api ──▶ FastAPI ──▶ SQLModel ──▶ SQLite
```

**这个博客还缺什么**（想继续做，从这里选）：

| 缺什么 | 可以怎么做 |
|---|---|
| 线上的数据留不住 | 付费版加磁盘（第 12 课 8.4），或者换成单独的数据库，例如 PostgreSQL |
| 没有删评论的接口 | 照第 4 课的删文章接口写一个，要登录才能用，并写测试 |
| 登录没有次数限制 | 查一查"限流"（rate limiting） |
| 改了模型，旧的表不会跟着变 | 学数据库迁移工具 Alembic |

- **交给下一步**：课程完成。恭喜！

---

## 练习

1. **基础：坏代码真的到不了线上吗？** 任务 5 只在分支上试过，这次在 `main` 上试。
   1. 开分支 `lesson-13-practice`。改两处：页脚最后加上 `测试中。`；`backend/tests/test_posts.py` 的 `test_read_missing_post_returns_404` 里，把 `404` 改成 `200`。
   2. 提交（`test: check that failing tests block deploy`），**不推送分支、不等检查**，直接合并到 `main` 并推送。
   3. 等 GitHub 变红。打开 Render 的 **Deploys** 和你的网站：有没有新的部署？页脚变了吗？
   4. 切回 `lesson-13-practice`，把 `200` 改回 `404`，提交、合并、推送。这次呢？

2. **挑战：用卷留住数据。** 需要 Docker Desktop。
   1. 用 3.2 的命令启动容器，在 `--name blog` 前面加上 `-v blog-data:/data`。意思是：把名叫 `blog-data` 的卷，接到容器里的 `/data`。
   2. 注册、写一篇文章，按 `Ctrl + C` 停掉容器。
   3. 用同一条命令再启动。文章还在吗？
   4. 去掉 `-v blog-data:/data` 再启动一次。这次呢？
   5. 用 `docker volume ls` 找到这个卷。试完想清理，停掉容器后执行 `docker volume rm blog-data`。**这一步会永久删掉里面的文章。**
   6. 说一说：它和第 12 课 8.4 的付费磁盘有什么相同？

<details>
<summary>参考答案（自己写完再看）</summary>

练习 1：第 3 步，GitHub 上 `test` 是红的，`image` 是绿的。Render 没有新的部署，页脚也没变：线上还是上一个好的版本。第 4 步，检查变绿，Render 部署，页脚多了 `测试中。`：两次的改动一起上线了。

这也说明平时为什么要先推送分支：这次虽然没影响读者，但 `main` 有一段时间是坏的，别人从它开新分支，就会带上这个错误。

想把 `测试中。` 去掉，照任务 7 再走一遍。

练习 2：完整的命令：

```powershell
docker run --rm -p 10000:10000 --env-file backend/.env -v blog-data:/data --name blog my-blog
```

第 3 步，文章还在：容器是新的，但 `/data` 接的是同一个卷。第 4 步，文章没了：没有接卷，用的是容器自己的 `/data`；卷里的文章没有丢，加上 `-v` 又看得到。

和付费磁盘相同的地方：都是在容器外面准备一块地方，接到里面的某个文件夹。容器随时可以扔掉重来，数据留着。

</details>

## 完成后提交给老师

- [ ] 你的网址。
- [ ] 有没有遇到报错。如果有，贴出报错原文，并说明是第几步。**贴日志前，先看看里面有没有密钥。**
- [ ] 截图两张：**Actions** 页面，有红有绿；Render 的 **Deploys** 页面。**不要截 Environment 页面。**
- [ ] 回答五个问题：
  1. 镜像和容器有什么区别？
  2. 为什么 `Dockerfile` 里先复制 `requirements.txt`，再复制代码？
  3. `.env` 没有装进镜像，容器里的程序是怎么拿到密钥的？
  4. 任务 5 里，`image` 是绿的，`test` 是红的，说明什么？
  5. 已经推送的提交，为什么用 `git revert` 撤销？

## 本课自查清单

- [ ] `.dockerignore`（8 行）、`Dockerfile`（23 行）、`check.yml`（30 行）和"✅ 最终样式"一致
- [ ] `docker run` 以后，`http://localhost:10000` 能打开整个博客
- [ ] 容器里 `whoami` 是 `blog`，没有 `.env`
- [ ] 改一行前端代码再构建，看到了 `CACHED`
- [ ] **Actions** 里 `test` 有 `16 passed`
- [ ] 看过一次红叉，找得到是哪个测试
- [ ] `backend/app/routers/posts.py` 已经恢复，`delete_post` 要登录
- [ ] Render 的 **Auto-Deploy** 是 **After CI Checks Pass**
- [ ] Render 用的是 **Docker**，还是免费版
- [ ] 7.2 里，先检查、后部署
- [ ] 平时的 `uvicorn app.main:app --reload` 加 `npm run dev` 照样能用，`backend/blog.db` 里的文章都在
- [ ] 完成练习 1
- [ ] 完成练习 2（挑战）

## 版本说明

本课没有改动前端和后端的依赖。新用到的：

| 名字 | 版本 | 说明 |
|---|---|---|
| Docker Desktop | 4.103.0 | winget 在 2026-12-23 提供的版本 |
| `node:26-slim` | 当天是 Node.js 26.15.1 | 官方镜像 |
| `python:3.12-slim` | 当天是 Python 3.12.16，系统是 Debian 13 | 官方镜像 |
| `actions/checkout`、`actions/setup-python` | v7 | GitHub 官方的步骤 |

2026-12-23 验证，从第 12 课结束时的代码开始。

**实际跑过的**：

- 任务 3 的构建、启动、停止，以及练习 2 的卷。用的是 WSL（Ubuntu 24.04）里的 Docker 29.1.3，从 PowerShell 调用，项目文件在 Windows 的硬盘上。注册、登录、写文章是用脚本发请求做的。Windows 换行符的 `Dockerfile` 和 `.dockerignore` 也试过，能用。
- `check.yml` 的两项检查：用 `act`（在本机模拟 GitHub Actions 的工具）跑通，结果是 `16 passed` 和镜像构建成功；用 `actionlint` 检查过语法。
- 任务 5 和练习 1 的改法，各在本机跑过测试，都是 `1 failed, 15 passed`。
- 任务 3 到 5 的 git 流程，推到本机上模拟 GitHub 的仓库。
- 这些报错是故意弄错、实际看到的：没有 `Dockerfile`、命令拼错、漏了句点、漏了 `--env-file`、`.env` 路径不对、容器重名、端口被占用、容器不存在。其余的是按文档推断的。

**没有验证的**：

- **Docker Desktop 的安装和界面**（1.2–1.4）。验证用的电脑没有装。系统要求和费用来自[官方安装说明](https://docs.docker.com/desktop/setup/install/windows-install/)。在 Docker Desktop 里，端口被占用等报错的文字可能不同。
- **GitHub 网页和真正的 GitHub Actions**（4.3、5.2）。额度来自 [GitHub 的说明](https://docs.github.com/en/billing/concepts/product-billing/github-actions)。
- **Render 上的全部操作**（任务 6、7，练习 1 的线上部分）。照官方文档写的：[Docker](https://render.com/docs/docker)、[更换运行方式](https://render.com/docs/native-runtimes#changing-a-services-runtime)、[等检查通过再部署](https://render.com/docs/deploys#integrating-with-ci)。
