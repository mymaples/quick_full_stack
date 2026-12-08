// 前端逻辑：用 fetch 和后端的 REST API 沟通
// 整个文件的核心是 api() 这一个函数，其余都是「调用它 → 更新页面」

const listEl = document.getElementById('list');
const statusEl = document.getElementById('status');
const logEl = document.getElementById('log');
const formEl = document.getElementById('new-form');
const titleEl = document.getElementById('new-title');

// ============================================================
// 1. 通用请求函数：所有和后端的沟通都走这里
// ============================================================
async function api(method, url, body) {
  const options = { method, headers: {} };

  // 有数据要发时：转成 JSON 字符串，并告诉后端「我发的是 JSON」
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, options); // 真正发请求的就是这一行
  } catch (err) {
    // 只有网络断了、服务器没开时才会走到这里
    addLog(method, url, body, 'NETWORK', null);
    throw new Error('连不上服务器，确认 node server.js 还在运行');
  }

  // 204 没有响应体；其余情况把响应体解析成 JS 对象
  const data = res.status === 204 ? null : await res.json();
  addLog(method, url, body, res.status, data);

  // 注意：fetch 遇到 400/404/500 不会报错，要自己检查 res.ok（状态码 200–299）
  if (!res.ok) {
    throw new Error(data?.error?.message || `请求失败：${res.status}`);
  }
  return data;
}

// ============================================================
// 2. 四个操作，对应四个 REST 接口
// ============================================================
async function loadTodos() {
  const todos = await api('GET', '/api/todos');
  render(todos);
}

async function createTodo(title) {
  await api('POST', '/api/todos', { title });
  await loadTodos(); // 改完数据后重新拉一次列表，最简单可靠
}

async function toggleTodo(todo) {
  await api('PATCH', `/api/todos/${todo.id}`, { done: !todo.done });
  await loadTodos();
}

async function deleteTodo(todo) {
  await api('DELETE', `/api/todos/${todo.id}`);
  await loadTodos();
}

// ============================================================
// 3. 把数据画到页面上
// ============================================================
function render(todos) {
  listEl.innerHTML = '';
  if (todos.length === 0) {
    listEl.innerHTML = '<li>还没有待办</li>';
    return;
  }
  for (const todo of todos) {
    const li = document.createElement('li');
    if (todo.done) li.classList.add('done');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => run(() => toggleTodo(todo)));

    // 用 textContent 而不是 innerHTML：用户输入 <script> 也只会当文字显示
    const span = document.createElement('span');
    span.textContent = todo.title;

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = '删除';
    del.addEventListener('click', () => run(() => deleteTodo(todo)));

    li.append(checkbox, span, del);
    listEl.append(li);
  }
}

// ============================================================
// 4. 加载中 / 出错 的状态处理
// ============================================================
// 包一层：执行前显示「加载中」并禁用按钮，出错时显示错误信息
async function run(task) {
  setBusy(true);
  statusEl.className = 'status';
  statusEl.textContent = '加载中…';
  try {
    await task();
    statusEl.textContent = '';
  } catch (err) {
    statusEl.className = 'status error';
    statusEl.textContent = err.message;
  } finally {
    setBusy(false);
  }
}

function setBusy(busy) {
  document.querySelectorAll('button, input').forEach((el) => (el.disabled = busy));
}

// 把请求和响应记到页面上的「请求日志」里
function addLog(method, url, body, status, data) {
  const li = document.createElement('li');
  const ok = typeof status === 'number' && status < 400;
  li.className = ok ? 'ok' : 'fail';
  const sent = body !== undefined ? `  发送 ${JSON.stringify(body)}` : '';
  const got = data !== null ? `  收到 ${JSON.stringify(data)}` : '';
  li.textContent = `${method} ${url} → ${status}${sent}${got}`;
  logEl.prepend(li);
}

// ============================================================
// 5. 绑定事件 + 页面打开时先加载一次
// ============================================================
formEl.addEventListener('submit', (event) => {
  event.preventDefault(); // 阻止表单默认的「刷新页面」行为
  const title = titleEl.value;
  run(async () => {
    await createTodo(title);
    titleEl.value = '';
  });
});

run(loadTodos);
