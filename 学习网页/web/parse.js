// 把一篇课文拆成：课 → 分组（任务）→ 画面（一屏）→ 小块。
// 只重新分组，不改内容：所有画面的 raw 拼起来就是原文。
import { marked } from './vendor/marked.esm.js'

const TASK = /^任务\s*(\d+)[：:]\s*(.*)$/
const NUMBERED = /^(\d+(?:\.\d+)+)\s*(.*)$/

const PART_KINDS = [
  [/^承接/, 'context'],
  [/^交给/, 'next'],
  [/^为什么$/, 'why'],
  [/^在哪执行$/, 'where'],
  [/^应该看到$/, 'expect'],
  [/^看不到时$/, 'trouble'],
  [/^这.+做什么$/, 'what'],
]

export function render(tokens) {
  return marked.parser(tokens)
}

export function parseRoute(markdown) {
  const table = marked
    .lexer(markdown)
    .find((token) => token.type === 'table' && token.header[0].text === '课')
  return table.rows.map(([number, topic]) => {
    const link = topic.tokens.find((token) => token.type === 'link')
    return {
      label: number.text.startsWith('阶段') ? number.text : `第 ${number.text} 课`,
      title: link.text,
      file: decodeURI(link.href),
    }
  })
}

export function parseLesson(markdown, file) {
  const tokens = marked.lexer(markdown.replace(/\r\n/g, '\n'))
  // 阶段 1 的步骤写在四级标题（3.1.2），其他课写在三级标题（3.2）
  const stepDepth = tokens.some((t) => t.type === 'heading' && t.depth === 4 && /^\d+\.\d+\.\d+\s/.test(t.text)) ? 4 : 3

  const groups = []
  let pending = []
  let group = null
  let screen = null
  let title = ''

  const openGroup = (label, name) => {
    group = { label, title: name, screens: pending }
    pending = []
    groups.push(group)
  }
  const openScreen = (kind, id, name) => {
    screen = { kind, id, title: name, tokens: [], raw: '' }
    const list = kind === 'page' ? pending : group.screens
    list.push(screen)
  }

  for (const token of tokens) {
    let isTitle = false
    if (token.type === 'heading') {
      const text = plainText(token.text)
      const task = token.depth === 2 && text.match(TASK)
      const numbered = text.match(NUMBERED)
      isTitle = true
      if (token.depth === 1) {
        title = text
        openScreen('page', '开头', text)
      } else if (task) {
        openGroup(`任务 ${task[1]}`, task[2])
        openScreen('task', `任务${task[1]}`, task[2])
      } else if (token.depth === stepDepth && numbered) {
        openScreen('step', numbered[1], numbered[2])
      } else if (stepDepth === 4 && token.depth === 3 && numbered) {
        openGroup(`任务 ${numbered[1]}`, numbered[2])
        openScreen('task', `任务${numbered[1]}`, numbered[2])
      } else if (token.depth === 2) {
        // 第一个任务之前的归"开始之前"；任务之间的归下一个任务；最后的归"课末"
        openScreen('page', text, text)
      } else {
        isTitle = false
      }
    }
    screen.raw += token.raw
    if (!isTitle) screen.tokens.push(token)
  }
  if (pending.length) openGroup('课末', '')

  // 第一个任务拿走了它之前的所有页面，把它们单独分成一组
  const first = groups[0]
  const lead = first.screens.filter((s) => s.kind === 'page')
  if (lead.length && first.label !== '课末') {
    first.screens = first.screens.filter((s) => s.kind !== 'page')
    groups.unshift({ label: '开始之前', title: '', screens: lead })
  }

  const screens = groups.flatMap((g) => g.screens)
  for (const s of screens) {
    s.checks = collectChecks(s)
    if (s.kind === 'step') s.parts = splitParts(s.tokens)
  }
  return {
    file,
    title,
    groups,
    screens,
    stepIds: screens.filter((s) => s.kind === 'step').map((s) => s.id),
    selfChecks: screens.filter((s) => s.title.includes('自查清单')).flatMap((s) => s.checks),
  }
}

function plainText(text) {
  return text.replaceAll('`', '')
}

function collectChecks(screen) {
  const checks = []
  marked.walkTokens(screen.tokens, (token) => {
    if (token.type === 'list_item' && token.task) checks.push(`${screen.id}/${token.text.split('\n')[0].replace(/^\[.\]\s*/, '')}`)
  })
  return checks
}

function splitParts(tokens) {
  const parts = []
  let section = null
  const add = (kind, token, extra = {}) => {
    const previous = parts.at(-1)
    if (kind === 'body' && previous?.kind === 'body') previous.tokens.push(token)
    else parts.push({ kind, tokens: [token], ...extra })
  }

  for (const token of tokens) {
    const labelled = token.type === 'list' && token.items.some((item) => kindOf(labelOf(item)))
    if (token.type === 'heading' && !(section && token.depth > section.depth)) {
      section = { kind: 'section', label: plainText(token.text), depth: token.depth, tokens: [] }
      parts.push(section)
    } else if (labelled) {
      section = null
      for (const item of token.items) {
        const label = labelOf(item)
        const kind = kindOf(label)
        if (kind) parts.push({ kind, label, tokens: withoutLabel(item) })
        else add('body', { ...token, items: [item] })
      }
    } else if (section) {
      section.tokens.push(token)
    } else if (token.type === 'table') {
      add('table', token, { rows: token.rows.length })
    } else if (token.type !== 'space') {
      add('body', token)
    }
  }
  return parts
}

// 宽窗口分左右两栏，返回右栏从第几块开始；-1 是不分栏。
// 步骤：左边是要做的，右边从"应该看到"开始。任务页和开头：左边是说明，右边从第一张表或第一段代码开始。
export function columnBreak(screen) {
  if (screen.kind === 'step') {
    const at = screen.parts.findIndex((part) => part.kind === 'expect' || part.kind === 'trouble')
    return at < 0 ? screen.parts.length : at
  }
  if (screen.kind !== 'task' && screen.id !== '开头') return -1
  let at = screen.tokens.findIndex((token) => token.type === 'table' || token.type === 'code')
  // 前一段以冒号结尾，是这张表的小标题，跟着表走
  const before = screen.tokens.findLastIndex((token, i) => i < at && token.type !== 'space')
  if (before >= 0 && /[：:]\**$/.test(screen.tokens[before].text ?? '')) at = before
  return at > 0 ? at : -1
}

function labelOf(item) {
  const first = item.tokens[0]?.tokens?.[0]
  return first?.type === 'strong' ? first.text : ''
}

function kindOf(label) {
  return PART_KINDS.find(([pattern]) => pattern.test(label))?.[1]
}

function withoutLabel(item) {
  const [first, ...rest] = item.tokens
  const [, next, ...others] = first.tokens
  const inline = next ? [next.type === 'text' ? trimColon(next) : next, ...others] : []
  return [{ ...first, type: 'paragraph', tokens: inline }, ...rest]
}

function trimColon(token) {
  const trim = (text) => text.replace(/^[：:]\s*/, '')
  return { ...token, raw: trim(token.raw), text: trim(token.text) }
}

// "回到 1.4" → ['回到 ', { step: '1.4' }]。只认本课真的有的步骤编号。
export function splitStepRefs(text, stepIds) {
  const pieces = []
  let from = 0
  for (const match of text.matchAll(/(回到\s*)(\d+(?:\.\d+)+)/g)) {
    if (!stepIds.includes(match[2])) continue
    const start = match.index + match[1].length
    pieces.push(text.slice(from, start), { step: match[2] })
    from = start + match[2].length
  }
  if (from < text.length) pieces.push(text.slice(from))
  return pieces
}
