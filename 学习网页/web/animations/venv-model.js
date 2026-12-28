// 一个终端的状态。激活 = 在这个终端的查找顺序最前面，插进 .venv\Scripts。
const SYSTEM = { dir: 'C:\\Python314', python: '3.14.7' }
const VENV = { dir: '.venv\\Scripts', python: '3.12.10' }
const PROMPT = 'PS D:\\Claude\\my-blog\\backend>'

export function newTerminal() {
  return { active: false, prompt: PROMPT, path: [SYSTEM], lines: [] }
}

export function runCommand(terminal, command) {
  if (command === 'activate') {
    const lines = [...terminal.lines, { prompt: terminal.prompt, text: '.venv\\Scripts\\Activate.ps1' }]
    return { active: true, prompt: `(.venv) ${PROMPT}`, path: [VENV, SYSTEM], lines }
  }
  const lines = [
    ...terminal.lines,
    { prompt: terminal.prompt, text: 'python --version' },
    { text: `Python ${terminal.path[0].python}` },
  ]
  return { ...terminal, lines }
}
