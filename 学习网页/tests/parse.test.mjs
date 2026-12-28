import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { columnBreak, parseLesson, parseRoute, render, splitStepRefs } from '../web/parse.js'

const lessonsDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '教程')
const read = (file) => readFileSync(join(lessonsDir, file), 'utf8')
const route = parseRoute(read('00-课程路线.md'))
const lessons = route.map(({ file }) => parseLesson(read(file), file))
const byPrefix = (prefix) => lessons.find((lesson) => lesson.file.startsWith(prefix))
const stepsOf = (lesson) => lesson.screens.filter((screen) => screen.kind === 'step')

const squash = (text) => text.replace(/\s+/g, '')
const plain = (html) => squash(html.replace(/<[^>]+>/g, ''))

const SMALL = `# 第 1 课：小样

开头。

## 任务 1：准备

总览。

### 1.1 建文件

- **承接上一步**：上一步的终端。
- **为什么**：要有文件。
- **在哪执行**：VS Code。

操作：新建。

| 代码 | 含义 |
|---|---|
| a | b |

#### ✅ 最终样式：\`a.py\`

\`\`\`python
### 9.9 这不是标题
\`\`\`

- **这一步做什么**：建文件。
- **应该看到**（编号不同）：有文件。
- **看不到时**：回到 1.1。
- **交给下一步**：文件。

## 本课自查清单

- [ ] 看到 \`a.py\`
- [ ] 完成练习
`

test('路线表给出 15 课，7.5 排在 7 和 8 之间', () => {
  assert.deepEqual(
    route.map((entry) => entry.label),
    ['阶段 1', ...['1', '2', '3', '4', '5', '6', '7', '7.5', '8', '9', '10', '11', '12', '13'].map((n) => `第 ${n} 课`)],
  )
  assert.equal(route[0].file, '阶段1-环境准备.md')
  assert.equal(route[1].title, '后端环境 + 第一个接口')
})

test('每课的步骤数和课文一致，共 502 步', () => {
  assert.deepEqual(
    lessons.map((lesson) => lesson.stepIds.length),
    [32, 17, 36, 38, 38, 49, 62, 44, 28, 38, 22, 21, 23, 29, 25],
  )
})

test('一课之内，画面编号不重复', () => {
  for (const lesson of lessons) {
    const ids = lesson.screens.map((screen) => screen.id)
    assert.equal(new Set(ids).size, ids.length, lesson.file)
  }
})

test('所有画面的原文拼起来就是整篇课文', () => {
  for (const lesson of lessons) {
    const joined = lesson.screens.map((screen) => screen.raw).join('')
    assert.equal(squash(joined), squash(read(lesson.file)), lesson.file)
  }
})

test('步骤拆成小块后，显示的文字一个不少、顺序不变', () => {
  for (const lesson of lessons) {
    for (const step of stepsOf(lesson)) {
      const shown = step.parts.map((part) => squash(part.label ?? '') + plain(render(part.tokens))).join('')
      const whole = plain(render(step.tokens))
      const withoutColon = (text) => text.replaceAll('：', '')
      assert.equal(withoutColon(shown), withoutColon(whole), `${lesson.file} ${step.id}`)
    }
  }
})

test('显示出来的正文里没有残留的 ** 记号', () => {
  for (const lesson of lessons) {
    for (const screen of lesson.screens) {
      const html = render(screen.tokens).replace(/<pre>[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>/g, '')
      assert.doesNotMatch(html, /\*\*/, `${lesson.file} ${screen.id}`)
    }
  }
})

test('步骤里的小块按用途分类', () => {
  const lesson = parseLesson(SMALL, 'x.md')
  const step = lesson.screens.find((screen) => screen.id === '1.1')
  assert.deepEqual(
    step.parts.map((part) => part.kind),
    ['context', 'why', 'where', 'body', 'table', 'section', 'what', 'expect', 'trouble', 'next'],
  )
  const expect = step.parts.find((part) => part.kind === 'expect')
  assert.equal(expect.label, '应该看到')
  assert.equal(plain(render(expect.tokens)), '（编号不同）：有文件。')
  assert.equal(plain(render(step.parts.find((part) => part.kind === 'why').tokens)), '要有文件。')
})

test('代码块里的 ### 不当成标题', () => {
  const lesson = parseLesson(SMALL, 'x.md')
  assert.deepEqual(lesson.stepIds, ['1.1'])
})

test('任务分组：课前、各任务、课末', () => {
  const groups = byPrefix('第01课').groups
  assert.deepEqual(
    groups.map((group) => [group.label, group.screens.filter((s) => s.kind === 'step').length]),
    [['开始之前', 0], ['任务 1', 5], ['任务 2', 4], ['任务 3', 7], ['任务 4', 1], ['课末', 0]],
  )
  assert.equal(groups[1].title, '接上阶段 1 的环境')
})

test('阶段 1 的任务是三级标题，步骤是四级标题', () => {
  const lesson = byPrefix('阶段1')
  assert.deepEqual(
    lesson.groups.map((group) => group.label),
    ['开始之前', '任务 1.1', '任务 1.2', '任务 1.3', '任务 2.1', '任务 2.2', '任务 3.1', '任务 5.1', '课末'],
  )
  assert.equal(lesson.stepIds[0], '1.1.1')
})

test('自查清单的每一项都有稳定的编号', () => {
  const lesson = parseLesson(SMALL, 'x.md')
  assert.deepEqual(lesson.selfChecks, ['本课自查清单/看到 `a.py`', '本课自查清单/完成练习'])
  for (const real of lessons) {
    assert.ok(real.selfChecks.length > 0, real.file)
    assert.equal(new Set(real.selfChecks).size, real.selfChecks.length, real.file)
  }
})

test('全部课文的 270 个勾选框都能对上编号', () => {
  const checks = lessons.flatMap((lesson) => lesson.screens.flatMap((screen) => screen.checks))
  assert.equal(checks.length, 270)
  const boxes = lessons.flatMap((lesson) => lesson.screens.map((s) => render(s.tokens).match(/type="checkbox"/g)?.length ?? 0))
  assert.equal(boxes.reduce((a, b) => a + b), 270)
})

test('"回到 1.4" 变成可以跳转的步骤，版本号和别课的编号不变', () => {
  assert.deepEqual(splitStepRefs('没激活，回到 1.4；用 3.12。', ['1.4', '3.12']), [
    '没激活，回到 ', { step: '1.4' }, '；用 3.12。',
  ])
  assert.deepEqual(splitStepRefs('回到阶段 1 任务 2.1', ['2.1']), ['回到阶段 1 任务 2.1'])
  assert.deepEqual(splitStepRefs('回到 8.8', ['1.4']), ['回到 8.8'])
})

test('分栏：步骤的左栏是要做的，右栏从"应该看到"或"看不到时"开始', () => {
  for (const lesson of lessons) {
    for (const step of stepsOf(lesson)) {
      const at = columnBreak(step)
      const left = step.parts.slice(0, at).map((part) => part.kind)
      assert.ok(left.some((kind) => !['context', 'why'].includes(kind)), `${lesson.file} ${step.id} 左栏是空的`)
      assert.ok(!left.includes('expect') && !left.includes('trouble'), `${lesson.file} ${step.id}`)
    }
  }
})

test('分栏：任务页的步骤表放右栏，清单页不分栏', () => {
  const lesson = byPrefix('第01课')
  const task = lesson.screens.find((screen) => screen.kind === 'task')
  const right = task.tokens.slice(columnBreak(task)).filter((token) => token.type !== 'space')
  assert.deepEqual(right.map((token) => token.type), ['paragraph', 'table'])
  assert.match(right[0].text, /任务步骤总览/, '表的小标题要跟着表走')
  assert.equal(columnBreak(lesson.screens.find((screen) => screen.title.includes('自查清单'))), -1)
})
