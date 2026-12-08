// 极简 REST API 服务器：只用 Node 自带模块，不需要 npm install
// 运行：node server.js  然后打开 http://localhost:3000

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---- 数据：先放在内存里，重启服务器就会清空 ----
let todos = [
  { id: 1, title: '读懂 server.js', done: false },
  { id: 2, title: '读懂 app.js', done: false },
];
let nextId = 3;

// ---- 工具函数 ----

// 把 JS 对象转成 JSON 发回给浏览器
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

// 统一的错误格式：{ error: { code, message } }
function sendError(res, status, code, message) {
  sendJson(res, status, { error: { code, message } });
}

// 读取请求体（浏览器 fetch 里的 body），并解析成 JSON
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      // 先把所有字节拼起来再按 UTF-8 解码，避免一个中文字被切成两半
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('请求体不是合法的 JSON'));
      }
    });
  });
}

// 发送 public/ 目录下的静态文件（index.html、style.css、app.js）
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
function serveStatic(req, res) {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = path.join(PUBLIC_DIR, urlPath);
  // 防止 ../ 读到 public 以外的文件
  if (!filePath.startsWith(PUBLIC_DIR)) return sendError(res, 403, 'FORBIDDEN', '禁止访问');
  fs.readFile(filePath, (err, content) => {
    if (err) return sendError(res, 404, 'NOT_FOUND', '文件不存在');
    const type = MIME[path.extname(filePath)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
    res.end(content);
  });
}

// ---- 路由：根据「方法 + 路径」决定做什么 ----
//   GET    /api/todos       查全部
//   POST   /api/todos       新建
//   PATCH  /api/todos/:id   修改（标题或完成状态）
//   DELETE /api/todos/:id   删除
async function handleApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const match = url.pathname.match(/^\/api\/todos(?:\/(\d+))?$/);
  if (!match) return sendError(res, 404, 'NOT_FOUND', '没有这个接口');
  const id = match[1] ? Number(match[1]) : null;

  // GET /api/todos
  if (req.method === 'GET' && id === null) {
    return sendJson(res, 200, todos);
  }

  // POST /api/todos
  if (req.method === 'POST' && id === null) {
    const body = await readJsonBody(req);
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) return sendError(res, 400, 'VALIDATION_FAILED', 'title 不能为空');
    const todo = { id: nextId++, title, done: false };
    todos.push(todo);
    return sendJson(res, 201, todo); // 201 = 已创建
  }

  // 下面的接口都需要 id
  if (id === null) return sendError(res, 405, 'METHOD_NOT_ALLOWED', '不支持这个方法');
  const todo = todos.find((t) => t.id === id);
  if (!todo) return sendError(res, 404, 'NOT_FOUND', `找不到 id=${id} 的待办`);

  // PATCH /api/todos/:id
  if (req.method === 'PATCH') {
    const body = await readJsonBody(req);
    if (body.title !== undefined) {
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      if (!title) return sendError(res, 400, 'VALIDATION_FAILED', 'title 不能为空');
      todo.title = title;
    }
    if (body.done !== undefined) {
      if (typeof body.done !== 'boolean') {
        return sendError(res, 400, 'VALIDATION_FAILED', 'done 必须是 true 或 false');
      }
      todo.done = body.done;
    }
    return sendJson(res, 200, todo);
  }

  // DELETE /api/todos/:id
  if (req.method === 'DELETE') {
    todos = todos.filter((t) => t.id !== id);
    res.writeHead(204); // 204 = 成功，但没有内容返回
    return res.end();
  }

  return sendError(res, 405, 'METHOD_NOT_ALLOWED', '不支持这个方法');
}

// ---- 启动服务器 ----
const server = http.createServer(async (req, res) => {
  // 每个请求都在终端打印一行，方便对照浏览器的 Network 面板
  console.log(new Date().toLocaleTimeString(), req.method, req.url);

  // 故意加 500ms 延迟，让你能看见页面上的「加载中」状态
  await new Promise((r) => setTimeout(r, 500));

  try {
    if (req.url.startsWith('/api/')) {
      await handleApi(req, res);
    } else {
      serveStatic(req, res);
    }
  } catch (err) {
    sendError(res, 400, 'BAD_REQUEST', err.message);
  }
});

server.listen(PORT, () => {
  console.log(`服务器已启动：http://localhost:${PORT}`);
});
