import { h } from '../dom.js'
import { newTerminal, runCommand } from './venv-model.js'

export function mountVenv(box) {
  let terminal = newTerminal()

  const screen = h('pre', { class: 'pane-body log', tabindex: '0' })
  const order = h('ol', { class: 'lookup' })
  const note = h('p', { class: 'play-note', 'aria-live': 'polite' })
  const activate = h('button', { type: 'button', class: 'primary', onclick: () => run('activate', '激活做的事：把 .venv\\Scripts 插到查找顺序的最前面。电脑上的 3.14 还在，只是排到后面了。') }, '激活')
  const version = h('button', { type: 'button', onclick: () => run('version', terminal.active
    ? '从上往下找，第一个找到的是 .venv 里的 3.12。装依赖也会装进 .venv。'
    : '从上往下找，只有电脑上的 3.14。这时装依赖，会装到全局。') }, 'python --version')
  const reopen = h('button', { type: 'button', onclick: () => {
    terminal = newTerminal()
    draw('新终端没有激活过，查找顺序又变回原样。所以每开一个新终端，都要重新激活。')
  } }, '关掉，开新终端')

  box.append(
    h('div', { class: 'play-controls' }, h('div', { class: 'play-buttons' }, activate, version, reopen)),
    note,
    h('div', { class: 'panes' },
      h('div', { class: 'pane wide' }, h('h3', {}, '终端'), screen),
      h('div', { class: 'pane wide' }, h('h3', {}, '输入 python 时，这个终端按什么顺序找'), order)))

  function run(command, text) {
    terminal = runCommand(terminal, command)
    draw(text)
  }

  function draw(text) {
    screen.textContent = [...terminal.lines.map((line) => (line.prompt ? `${line.prompt} ${line.text}` : line.text)), terminal.prompt].join('\n')
    screen.scrollTop = screen.scrollHeight
    const shown = order.children.length
    order.replaceChildren(...terminal.path.map((entry, i) =>
      h('li', { 'data-on': i === 0, 'data-new': i === 0 && terminal.path.length > shown && shown > 0 },
        h('code', {}, entry.dir), h('span', {}, `Python ${entry.python}`), i === 0 && h('em', {}, '用这个'))))
    activate.disabled = terminal.active
    note.textContent = text
  }

  draw('先点 python --version，看看现在用的是哪个 Python。再点"激活"，然后再看一次。')
}
