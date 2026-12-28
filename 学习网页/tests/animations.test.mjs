import assert from 'node:assert/strict'
import { test } from 'node:test'

import { requestFrames } from '../web/animations/request-model.js'
import { newTerminal, runCommand } from '../web/animations/venv-model.js'

const stations = (frames) => frames.map((frame) => frame.at)
const last = (frames) => frames.at(-1)

test('GET / 走完全程，返回 200 和欢迎语，日志在函数处理完之后出现', () => {
  const frames = requestFrames({ path: '/', running: true })
  assert.deepEqual(stations(frames), ['browser', 'uvicorn', 'app', 'function', 'app', 'uvicorn', 'browser'])
  assert.equal(frames[3].functionName, 'home')
  assert.equal(last(frames).page, '{"message":"欢迎来到我的博客"}')
  assert.deepEqual(frames.map((frame) => frame.log ?? null).filter(Boolean), ['INFO:     127.0.0.1:60408 - "GET / HTTP/1.1" 200 OK'])
  assert.equal(frames.findIndex((frame) => frame.log), 5)
})

test('GET /about 由 about() 处理', () => {
  const frames = requestFrames({ path: '/about', running: true })
  assert.equal(frames[3].functionName, 'about')
  assert.equal(last(frames).page, '{"author":"你的名字","blog":"我的博客"}')
})

test('没写的路径到 app 就折返，返回 404', () => {
  const frames = requestFrames({ path: '/abc', running: true })
  assert.deepEqual(stations(frames), ['browser', 'uvicorn', 'app', 'uvicorn', 'browser'])
  assert.equal(last(frames).page, '{"detail":"Not Found"}')
  assert.match(frames.find((frame) => frame.log).log, /"GET \/abc HTTP\/1\.1" 404 Not Found$/)
})

test('服务没启动：到不了 uvicorn，没有日志', () => {
  const frames = requestFrames({ path: '/', running: false })
  assert.deepEqual(stations(frames), ['browser', 'gap', 'browser'])
  assert.equal(last(frames).failed, true)
  assert.ok(frames.every((frame) => !frame.log))
})

test('新终端用电脑上的 3.14', () => {
  const terminal = runCommand(newTerminal(), 'version')
  assert.equal(terminal.active, false)
  assert.equal(terminal.lines.at(-1).text, 'Python 3.14.7')
})

test('激活后提示符带 (.venv)，python 是 3.12', () => {
  const terminal = runCommand(runCommand(newTerminal(), 'activate'), 'version')
  assert.equal(terminal.active, true)
  assert.match(terminal.prompt, /^\(\.venv\) PS /)
  assert.equal(terminal.lines.at(-1).text, 'Python 3.12.10')
  assert.deepEqual(terminal.path[0], { dir: '.venv\\Scripts', python: '3.12.10' })
})

test('激活只影响这个终端，不影响新开的终端', () => {
  runCommand(newTerminal(), 'activate')
  assert.equal(newTerminal().active, false)
  assert.equal(newTerminal().path.length, 1)
})
