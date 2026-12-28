import { h } from '../dom.js'
import { requestFrames } from './request-model.js'

const FRAME_MS = 1800
const POSITION = { browser: 0, gap: 0.5, uvicorn: 1, app: 2, function: 3 }
const CODE = [
  ['', 'app = FastAPI()'],
  ['home', '@app.get("/")'],
  ['home', 'def home(): ...'],
  ['about', '@app.get("/about")'],
  ['about', 'def about(): ...'],
]

export function mountRequest(box) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let running = true
  let path = '/'
  let frames = []
  let index = -1
  let timer = null

  const stations = ['浏览器', 'uvicorn', 'app', '你的函数'].map((name) => h('li', {}, h('i'), h('span', {}, name)))
  const train = h('b', { class: 'train', hidden: true })
  const note = h('p', { class: 'play-note', 'aria-live': 'polite' })
  const page = h('div', { class: 'pane-body page' })
  const log = h('pre', { class: 'pane-body log', tabindex: '0' }, 'INFO:     Application startup complete.')
  const code = h('pre', { class: 'pane-body', tabindex: '0' }, CODE.map(([, line]) => h('span', {}, line)))
  const next = h('button', { type: 'button', onclick: () => { pause(); show(index + 1) } }, '下一格')
  const power = h('button', { type: 'button', onclick: togglePower })

  const choice = (value, label) => h('label', {},
    h('input', { type: 'radio', name: 'path', value, checked: value === path, onchange: () => { path = value; reset() } }), label)

  box.append(
    h('div', { class: 'play-controls' },
      h('fieldset', {}, h('legend', {}, '访问哪个网址'), choice('/', '/'), choice('/about', '/about（练习 1 会写）'), choice('/abc', '/abc（没写过）')),
      h('div', { class: 'play-buttons' }, h('button', { type: 'button', class: 'primary', onclick: send }, '发送请求'), next, power)),
    h('ol', { class: 'rail' }, stations, h('li', { class: 'rail-train', 'aria-hidden': 'true' }, train)),
    note,
    h('div', { class: 'panes' },
      h('div', { class: 'pane' }, h('h3', {}, '浏览器页面'), page),
      h('div', { class: 'pane' }, h('h3', {}, 'main.py'), code),
      h('div', { class: 'pane wide' }, h('h3', {}, '运行 uvicorn 的终端'), log)))

  function pause() {
    clearTimeout(timer)
    timer = null
  }

  function reset() {
    pause()
    frames = []
    index = -1
    train.hidden = true
    page.textContent = ''
    page.classList.remove('failed')
    note.textContent = '选一个网址，点"发送请求"。也可以先把服务停掉再发，看看会怎样。'
    paint({})
  }

  function paint(frame) {
    stations.forEach((station, i) => station.toggleAttribute('data-on', POSITION[frame.at] === i))
    stations[3].lastChild.textContent = frame.functionName ? `${frame.functionName}()` : '你的函数'
    ;[...code.children].forEach((line, i) => line.toggleAttribute('data-on', Boolean(frame.functionName) && CODE[i][0] === frame.functionName))
    box.toggleAttribute('data-off', !running)
    power.textContent = running ? '停掉服务' : '启动服务'
    next.disabled = index < 0 || index >= frames.length - 1
  }

  function show(i) {
    index = i
    const frame = frames[i]
    train.hidden = false
    train.style.setProperty('--at', POSITION[frame.at])
    train.toggleAttribute('data-back', i > frames.length / 2)
    note.textContent = frame.note
    if (frame.log) addLog(frame.log)
    if (frame.page) page.textContent = frame.page
    page.classList.toggle('failed', Boolean(frame.failed))
    paint(frame)
  }

  function addLog(line) {
    log.append(`\n${line}`)
    log.scrollTop = log.scrollHeight
  }

  function play() {
    timer = setTimeout(() => {
      show(index + 1)
      if (index < frames.length - 1) play()
    }, FRAME_MS)
  }

  function send() {
    reset()
    frames = requestFrames({ path, running })
    show(0)
    box.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }) // 让路线和终端日志同时看得到
    if (!calm) play()
  }

  function togglePower() {
    running = !running
    addLog(running ? 'INFO:     Application startup complete.' : 'INFO:     Application shutdown complete.')
    reset()
    note.textContent = running ? '服务启动了，8000 端口有人守着。再发一次试试。' : '服务停了，8000 端口没有人守着。现在发一个请求看看。'
  }

  reset()
  return pause
}
