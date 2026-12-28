// 一个请求经过的每一格。界面只负责把这些格子画出来。
const ROUTES = {
  '/': { functionName: 'home', body: '{"message":"欢迎来到我的博客"}' },
  '/about': { functionName: 'about', body: '{"author":"你的名字","blog":"我的博客"}' },
}

export function requestFrames({ path, running }) {
  const start = { at: 'browser', note: `浏览器发出请求：GET ${path}` }
  if (!running) {
    return [
      start,
      { at: 'gap', note: '请求到了 8000 端口，可是那里没有程序在等。' },
      { at: 'browser', note: '浏览器收不到回答，只能显示"无法访问此网站"。回到终端，把服务启动起来。', page: '无法访问此网站', failed: true },
    ]
  }

  const route = ROUTES[path]
  const status = route ? '200 OK' : '404 Not Found'
  const log = `INFO:     127.0.0.1:60408 - "GET ${path} HTTP/1.1" ${status}`
  const arrive = [
    start,
    { at: 'uvicorn', note: 'uvicorn 守着 8000 端口。它收下请求，交给你的程序 app。' },
  ]
  const leave = [
    { at: 'uvicorn', note: 'uvicorn 把结果发回去，并在终端记一行日志。', log },
    { at: 'browser', note: route ? '浏览器收到 JSON，显示在页面上。' : '浏览器收到 404：服务是好的，只是没有这个网址。', page: route?.body ?? '{"detail":"Not Found"}' },
  ]
  if (!route) {
    return [...arrive, { at: 'app', note: `app 把登记过的路径找了一遍，没有 GET ${path}，直接返回 404。`, miss: true }, ...leave]
  }
  const { functionName } = route
  return [
    ...arrive,
    { at: 'app', note: `app 查找登记过的路径，找到 @app.get("${path}")。`, functionName },
    { at: 'function', note: `运行 ${functionName}()，它返回一个 Python 字典。`, functionName },
    { at: 'app', note: 'FastAPI 把字典变成 JSON 文字。', functionName },
    ...leave,
  ]
}
