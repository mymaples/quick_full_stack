import { animationFor } from './animations/index.js'
import { h } from './dom.js'
import { columnBreak, parseLesson, parseRoute, render, splitStepRefs } from './parse.js'
import { applyPatch, countToday, keyOf, lessonStatus } from './progress.js'
import { openStore } from './store.js'

const FINISH = '通关'
const SHORT_SECTION = 60 // 不超过这么多行的小节默认展开

const $ = (id) => document.getElementById(id)
const course = { lessons: [], progress: null }
let store = null // 进度存在哪里，见 store.js
let current = null // { lesson, screen }；通关页的 screen.kind 是 'finish'
let stopAnimation = null

// ---------- 启动 ----------

async function fetchText(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}：${response.status}`)
  return response.text()
}

async function start() {
  const lessonUrl = (file) => `lessons/${encodeURIComponent(file)}`
  const [routeText, opened] = await Promise.all([fetchText(lessonUrl('00-课程路线.md')), openStore()])
  store = opened
  course.progress = store.progress
  if (store.inBrowser) $('save-error-text').textContent = '进度没有存上：浏览器不让这个网页存数据。换成普通窗口（不是无痕窗口），或者允许网站数据，再点重试。'
  course.lessons = await Promise.all(
    parseRoute(routeText).map(async (entry) => {
      const lesson = parseLesson(await fetchText(lessonUrl(entry.file)), entry.file)
      const finish = { kind: 'finish', id: FINISH, title: '通关', checks: [] }
      lesson.groups.at(-1).screens.push(finish)
      return { ...lesson, screens: [...lesson.screens, finish], label: entry.label, name: entry.title, line: lineOf(entry.label) }
    }),
  )
  addEventListener('hashchange', openFromHash)
  openFromHash()
}

function lineOf(label) {
  const number = Number(label.match(/^第 ([\d.]+) 课$/)?.[1] ?? 0)
  if (number >= 12) return 'ship'
  return number >= 7 && number !== 7.5 ? 'front' : 'back'
}

// ---------- 走到哪一屏 ----------

function hashOf(lesson, screen) {
  return `#/${encodeURIComponent(lesson.file.replace(/\.md$/, ''))}/${encodeURIComponent(screen.id)}`
}

function find(file, screenId) {
  const lesson = course.lessons.find((l) => l.file === file)
  return lesson && { lesson, screen: lesson.screens.find((s) => s.id === screenId) ?? lesson.screens[0] }
}

function openFromHash() {
  const [, name, screenId] = location.hash.split('/').map(decodeURIComponent)
  const { last } = course.progress
  const target = (name && find(`${name}.md`, screenId)) || (last && find(last.file, last.screen)) || find(course.lessons[0].file)
  history.replaceState(null, '', hashOf(target.lesson, target.screen))
  current = target
  save({ last: { file: current.lesson.file, screen: current.screen.id } })
  closeMap()
  draw()
  scrollTo(0, 0)
  $('screen').querySelector('h1').focus({ preventScroll: true })
}

function go(lesson, screen) {
  location.hash = hashOf(lesson, screen)
}

function neighbour(offset) {
  const all = course.lessons.flatMap((lesson) => lesson.screens.map((screen) => ({ lesson, screen })))
  return all[all.findIndex((item) => item.screen === current.screen) + offset]
}

function move(offset) {
  const target = neighbour(offset)
  if (target) go(target.lesson, target.screen)
}

// ---------- 进度 ----------

const isDone = (lesson, id) => Boolean(course.progress.steps[keyOf(lesson.file, id)])

let unsaved = {}
let saving = false

function save(patch) {
  applyPatch(course.progress, patch)
  for (const section of ['steps', 'checks']) unsaved[section] = { ...unsaved[section], ...patch[section] }
  if (patch.last) unsaved.last = patch.last
  flush()
}

async function flush() {
  if (saving) return
  saving = true
  const sending = unsaved
  unsaved = {}
  let ok = false
  try {
    await store.save(sending)
    ok = true
  } catch {
    // 服务器没开着，或者浏览器不让存，下面统一处理
  }
  saving = false
  $('save-error').hidden = ok
  if (ok) {
    if (Object.keys(unsaved).length) flush()
    return
  }
  // 没存上的留着，下次一起存；期间新改的优先
  unsaved = {
    steps: { ...sending.steps, ...unsaved.steps },
    checks: { ...sending.checks, ...unsaved.checks },
    last: unsaved.last ?? sending.last,
  }
  if (!unsaved.last) delete unsaved.last
}

function finishStep() {
  const { lesson, screen } = current
  if (screen.kind === 'step' && !isDone(lesson, screen.id)) {
    save({ steps: { [keyOf(lesson.file, screen.id)]: new Date().toISOString() } })
  }
  move(1)
}

function undoStep() {
  save({ steps: { [keyOf(current.lesson.file, current.screen.id)]: null } })
  draw()
}

// ---------- 画面 ----------

function draw() {
  stopAnimation?.()
  stopAnimation = null
  const { lesson, screen } = current
  document.body.dataset.line = lesson.line
  document.title = `${screen.kind === 'step' ? `${screen.id} ` : ''}${screen.title}，${lesson.label}`
  drawMap()
  drawHeading()
  drawScreen()
  drawControls()
}

function drawMap() {
  const { lessons, progress } = course
  const statuses = lessons.map((lesson) => lessonStatus(lesson, progress))
  const done = statuses.reduce((sum, s) => sum + s.done, 0)
  const total = statuses.reduce((sum, s) => sum + s.total, 0)
  const today = countToday(progress.steps)

  const stations = lessons.map((lesson, i) => {
    const { done: lessonDone, total: lessonTotal, passedAt } = statuses[i]
    const isCurrent = lesson === current.lesson
    const state = passedAt ? 'passed' : lessonDone ? 'started' : 'new'
    const target = lesson.screens.find((s) => s.kind === 'step' && !isDone(lesson, s.id)) ?? lesson.screens.at(-1)
    return h('li', { class: 'station', 'data-line': lesson.line, 'data-state': state, 'data-current': isCurrent },
      h('a', { href: hashOf(lesson, lessonDone ? target : lesson.screens[0]), 'aria-current': isCurrent && 'true' },
        h('span', { class: 'station-label' }, lesson.label),
        h('span', { class: 'station-count' }, passedAt ? '通关' : `${lessonDone}/${lessonTotal}`),
        h('span', { class: 'station-name' }, lesson.name)),
      isCurrent && h('ol', { class: 'stops' }, lesson.groups.map((group) => stopOf(lesson, group))))
  })

  $('map').replaceChildren(
    h('div', { class: 'map-top' },
      h('p', { class: 'map-title' }, '个人博客全栈课'),
      h('p', { class: 'map-total' }, h('strong', {}, String(done)), ` / ${total} 步`),
      h('progress', { max: total, value: done, 'aria-label': '总进度' }),
      h('p', { class: 'map-today' }, today ? `今天完成了 ${today} 步` : '今天还没开始'),
      store.inBrowser && h('p', { class: 'map-today' }, '进度只存在这个浏览器里')),
    h('ol', { class: 'line-map' }, stations))
  const here = $('map').querySelector('.station[data-current]')
  $('map').scrollTop = Math.max(0, here.offsetTop - 230)
}

function stopOf(lesson, group) {
  const steps = group.screens.filter((s) => s.kind === 'step')
  const done = steps.filter((s) => isDone(lesson, s.id)).length
  const isCurrent = group.screens.includes(current.screen)
  const target = done ? steps.find((s) => !isDone(lesson, s.id)) ?? group.screens[0] : group.screens[0]
  return h('li', { class: 'stop', 'data-done': steps.length > 0 && done === steps.length, 'data-current': isCurrent },
    h('a', { href: hashOf(lesson, target), 'aria-current': isCurrent && 'true' },
      h('span', {}, group.title ? `${group.label.replace('任务 ', '')} ${group.title}` : group.label),
      steps.length > 0 && h('span', { class: 'stop-count' }, `${done}/${steps.length}`)))
}

function drawHeading() {
  const { lesson, screen } = current
  const group = lesson.groups.find((g) => g.screens.includes(screen))
  const steps = group.screens.filter((s) => s.kind === 'step')
  const position = steps.indexOf(screen)
  $('heading').replaceChildren(
    h('button', { type: 'button', class: 'map-button', onclick: openMap, 'aria-controls': 'map' }, '课程地图'),
    h('p', { class: 'where-am-i' },
      h('strong', {}, lesson.label), ` ${group.label}`,
      position >= 0 && h('span', {}, `第 ${position + 1} 步，共 ${steps.length} 步`)),
    h('ol', { class: 'track' }, group.screens.map((s) =>
      h('li', { 'data-kind': s.kind, 'data-done': s.kind === 'step' && isDone(lesson, s.id), 'data-current': s === screen },
        h('a', {
          href: hashOf(lesson, s),
          title: s.kind === 'step' ? `${s.id} ${s.title}` : s.title,
          'aria-label': s.kind === 'step' ? `${s.id} ${s.title}` : s.title,
          'aria-current': s === screen && 'step',
        })))))
}

function drawScreen() {
  const { lesson, screen } = current
  const title = h('h1', { tabindex: '-1' }, screen.kind === 'step' && h('span', { class: 'step-number' }, screen.id), h('span', {}, screen.title))
  let content
  if (screen.kind === 'finish') content = finishContent(title)
  else if (screen.kind === 'step') content = [title, ...stepContent(screen)]
  else content = [title, pageContent(screen)]
  $('screen').replaceChildren(...content)
  if (screen.kind !== 'finish') wireChecks()

  const animation = screen.kind === 'step' && animationFor(lesson.file, screen.id)
  if (animation) {
    const box = h('section', { class: 'play', 'aria-label': animation.title }, h('h2', {}, animation.title))
    // 动画要宽，单独占一整行；"为什么"跟在它后面
    $('screen').append(box, $('screen').querySelector('.folds'))
    stopAnimation = animation.mount(box)
  }
}

function pageContent(screen) {
  const at = columnBreak(screen)
  if (at < 0) return htmlOf(screen.tokens)
  return columns([htmlOf(screen.tokens.slice(0, at))], [htmlOf(screen.tokens.slice(at))], 'wide-right')
}

// 宽窗口里左右两栏，窄窗口里上下排
function columns(left, right, variant = '') {
  return h('div', { class: `columns ${variant}` }, h('div', {}, left), h('div', {}, right))
}

function stepContent(screen) {
  const folds = []
  const left = []
  const right = []
  const context = []
  const rightFrom = columnBreak(screen)
  for (const [i, part] of screen.parts.entries()) {
    const shown = i < rightFrom ? left : right
    const label = h('strong', { class: 'part-label' }, part.label ?? '')
    if (part.kind === 'why') folds.push(fold('为什么', htmlOf(part.tokens)))
    else if (part.kind === 'context' || part.kind === 'next') context.push(h('div', {}, label, htmlOf(part.tokens)))
    else if (part.kind === 'trouble') shown.push(fold('对不上？看原因', htmlOf(part.tokens), { class: 'trouble' }))
    else if (part.kind === 'table') {
      const { header } = part.tokens[0]
      const name = `对照表：${header.map((cell) => cell.text.replaceAll('`', '')).join('、')}（${part.rows} 行）`
      shown.push(part.rows > 4 ? fold(name, htmlOf(part.tokens)) : htmlOf(part.tokens))
    } else if (part.kind === 'section') {
      const lines = part.tokens.map((token) => token.raw).join('').split('\n').length
      shown.push(fold(part.label, htmlOf(part.tokens), { class: 'section', open: lines <= SHORT_SECTION }))
    } else if (part.kind === 'body') shown.push(htmlOf(part.tokens))
    else shown.push(h('div', { class: `part ${part.kind}` }, label, htmlOf(part.tokens)))
  }
  if (context.length) folds.push(fold('前后衔接', context))
  return [columns(left, [...right, h('div', { class: 'folds' }, folds)])]
}

function fold(name, content, attributes = {}) {
  return h('details', attributes, h('summary', {}, name), h('div', { class: 'fold-body' }, content))
}

function htmlOf(tokens) {
  const box = h('div', { class: 'text' })
  box.innerHTML = render(tokens) // 内容来自本机的课文，不是别人提交的
  for (const link of box.querySelectorAll('a[href]')) {
    const href = decodeURI(link.getAttribute('href'))
    const target = href.endsWith('.md') && find(href.split('/').at(-1))
    if (target) link.href = hashOf(target.lesson, target.screen)
    else {
      link.target = '_blank'
      link.rel = 'noreferrer'
    }
  }
  for (const pre of box.querySelectorAll('pre')) {
    pre.tabIndex = 0
    pre.dataset.lang = pre.firstElementChild.className.replace('language-', '')
  }
  for (const table of box.querySelectorAll('table')) {
    const scroller = h('div', { class: 'table-scroll', tabindex: '0' })
    table.replaceWith(scroller)
    scroller.append(table)
  }
  linkStepRefs(box)
  return box
}

function linkStepRefs(box) {
  const { lesson } = current
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  const texts = []
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('pre, code, a')) texts.push(walker.currentNode)
  for (const node of texts) {
    const pieces = splitStepRefs(node.data, lesson.stepIds)
    if (pieces.length < 2) continue
    node.replaceWith(...pieces.map((piece) =>
      typeof piece === 'string' ? piece : h('a', { href: hashOf(lesson, { id: piece.step }) }, piece.step)))
  }
}

function wireChecks() {
  const { lesson, screen } = current
  $('screen').querySelectorAll('input[type="checkbox"]').forEach((box, i) => {
    const key = keyOf(lesson.file, screen.checks[i])
    const item = box.closest('li')
    item.classList.add('check')
    box.disabled = false
    box.checked = Boolean(course.progress.checks[key])
    box.setAttribute('aria-label', screen.checks[i].split('/').slice(1).join('/').replaceAll('`', ''))
    box.addEventListener('change', () => {
      save({ checks: { [key]: box.checked ? new Date().toISOString() : null } })
      drawMap()
    })
    item.addEventListener('click', (event) => {
      if (!event.target.closest('a, input') && !getSelection().toString()) box.click()
    })
  })
}

function finishContent(title) {
  const { lesson } = current
  const status = lessonStatus(lesson, course.progress)
  const heading = title.lastElementChild
  if (status.passedAt) {
    heading.textContent = `${lesson.label}，通关`
    const date = new Date(status.passedAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
    const next = neighbour(1)?.lesson
    return [title, h('div', { class: 'arrival' },
      h('p', {}, `${date}，${status.total} 步和 ${status.checksTotal} 项自查全部完成。`),
      h('div', { class: 'arrival-line', 'aria-hidden': 'true' }, h('i'), h('i')),
      h('div', { class: 'arrival-names' },
        h('span', {}, lesson.name),
        h('span', {}, next ? `下一站，${next.label}：${next.name}` : '终点站。整个博客都做完了。')))]
  }
  heading.textContent = '离通关还差一点'
  const missing = lesson.screens.filter((s) => s.kind === 'step' && !isDone(lesson, s.id))
  const checksLeft = status.checksTotal - status.checksDone
  const checkPage = lesson.screens.find((s) => s.title.includes('自查清单'))
  return [title,
    missing.length > 0 && h('div', { class: 'text' },
      h('p', {}, `还有 ${missing.length} 步没标记完成：`),
      h('p', { class: 'missing' }, missing.map((s) => h('a', { href: hashOf(lesson, s), title: s.title }, s.id)))),
    checksLeft > 0 && h('div', { class: 'text' },
      h('p', {}, `自查清单还有 ${checksLeft} 项没打勾。`, h('a', { href: hashOf(lesson, checkPage) }, '去打勾'))),
  ].filter(Boolean)
}

function drawControls() {
  const { lesson, screen } = current
  const isStep = screen.kind === 'step'
  const done = isStep && isDone(lesson, screen.id)
  const next = neighbour(1)
  const label = isStep && !done ? '看到了，下一步' : next?.lesson === lesson ? '下一步' : next && `去${next.lesson.label}`
  $('controls').replaceChildren(
    h('button', { type: 'button', class: 'quiet', onclick: () => move(-1), disabled: !neighbour(-1) }, '上一步'),
    h('span', { class: 'done-note' }, done && ['这一步已完成 ', h('button', { type: 'button', class: 'link', onclick: undoStep }, '取消')]),
    label ? h('button', { type: 'button', class: 'primary', onclick: finishStep }, label) : '')
}

// ---------- 窄窗口里的地图、键盘 ----------

function openMap() {
  document.body.classList.add('map-open')
  $('map').querySelector('[aria-current]')?.focus()
}

function closeMap() {
  document.body.classList.remove('map-open')
}

$('map-shade').addEventListener('click', closeMap)
$('save-retry').addEventListener('click', flush)
addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMap()
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.target.closest?.('input, pre, .table-scroll, .play')) return
  if (event.key === 'ArrowRight') move(1)
  if (event.key === 'ArrowLeft') move(-1)
})

start().catch((error) => {
  $('screen').replaceChildren(
    h('h1', {}, '课文没读出来'),
    h('p', {}, '在自己电脑上打开的，确认启动用的黑色窗口还开着；在线打开的，确认网络通着。然后刷新页面。还是不行，把下面这行发给老师：'),
    h('pre', {}, String(error)))
})
