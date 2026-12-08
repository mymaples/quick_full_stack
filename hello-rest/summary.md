# 总结：前端事件和 API 分别在哪个文件

## 一句话

- **前端触发事件**：`public/app.js`
- **后端 API**：`server.js`

## 前端：`public/app.js`

| 用户操作 | 事件绑定 | 调用的函数 | 发出的请求 |
|---|---|---|---|
| 打开页面 | 第 143 行 `run(loadTodos)` | `loadTodos()`（第 45 行） | `GET /api/todos` |
| 点「添加」 | 第 134 行 表单 `submit` | `createTodo()`（第 50 行） | `POST /api/todos` |
| 勾选框 | 第 81 行 `change` | `toggleTodo()`（第 55 行） | `PATCH /api/todos/:id` |
| 点「删除」 | 第 90 行 `click` | `deleteTodo()`（第 60 行） | `DELETE /api/todos/:id` |

两个辅助函数：

- `api()`（第 13 行）：所有请求都经过它，真正调用 `fetch` 的地方
- `run()`（第 101 行）：负责显示「加载中」和错误信息

## 后端：`server.js`

| 位置 | 作用 |
|---|---|
| 第 69 行 `handleApi()` | 按「方法 + 路径」把请求分到下面 4 个分支 |
| 第 76 行 GET | 返回全部待办 |
| 第 81 行 POST | 校验标题，新建一条 |
| 第 96 行 PATCH | 修改标题或完成状态 |
| 第 113 行 DELETE | 删除一条 |

## 建议阅读顺序（以「添加」为例）

1. `public/app.js` 第 134 行：表单提交事件
2. `createTodo()` → `api()`：看请求怎么发出去
3. `server.js` 第 81 行：看后端怎么接收、校验、返回

> 行号以当前代码为准，改代码后行号可能会变。
