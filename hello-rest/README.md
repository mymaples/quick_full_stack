# hello-rest：前端和 REST API 怎么沟通

零依赖，不用 `npm install`。

## 运行

```bash
cd hello-rest
node server.js
```

打开 http://localhost:3000 ，再按 F12 打开 DevTools，切到 **Network** 面板。

## 文件

| 文件 | 作用 |
|---|---|
| `server.js` | 后端：REST API + 发送静态文件，数据存在内存里 |
| `public/index.html` | 页面结构 |
| `public/style.css` | 样式 |
| `public/app.js` | 前端逻辑：用 `fetch` 调 API，再把结果画到页面上 |

## 接口

| 方法 | 路径 | 请求体 | 成功 | 失败 |
|---|---|---|---|---|
| GET | `/api/todos` | 无 | 200 + 列表 | — |
| POST | `/api/todos` | `{ "title": "买菜" }` | 201 + 新建的那条 | 400 标题为空 |
| PATCH | `/api/todos/:id` | `{ "done": true }` 或 `{ "title": "..." }` | 200 + 改后的那条 | 400 / 404 |
| DELETE | `/api/todos/:id` | 无 | 204 无内容 | 404 |

错误统一长这样：`{ "error": { "code": "VALIDATION_FAILED", "message": "title 不能为空" } }`

## 一个请求的一生（以「添加」为例）

1. 你点「添加」→ `app.js` 里表单的 `submit` 事件触发
2. `createTodo()` 调 `api('POST', '/api/todos', { title })`
3. `api()` 把对象转成 JSON 字符串，用 `fetch` 发出去
4. `server.js` 收到请求，按「方法 + 路径」走到 POST 分支
5. 后端校验 `title`，存进 `todos` 数组，返回 201 和新数据
6. `api()` 检查 `res.ok`，解析 JSON
7. `loadTodos()` 再发一次 GET，`render()` 重画列表

## 动手练习（按顺序做）

1. **看 Network 面板**：点一个请求，看 Headers（方法、状态码）、Payload（发了什么）、Response（收到什么）。
2. **触发 400**：输入框留空直接点添加，看页面和日志显示什么。
3. **触发网络错误**：在终端按 `Ctrl+C` 停掉服务器，再点一下按钮。
4. **在 Console 里手动调 API**：
   ```js
   await fetch('/api/todos').then(r => r.json())
   await fetch('/api/todos/999', { method: 'DELETE' }).then(r => r.status)
   ```
5. **加一个新字段**：给待办加 `priority`（优先级），前后端都要改。
6. **加一个新接口**：`GET /api/todos/:id` 查单条。
7. **体验 CORS**：用另一个端口打开页面（例如 `npx serve public`），把 `app.js` 里的 URL 改成 `http://localhost:3000/api/todos`，看浏览器报什么错，再想想后端该怎么改。
