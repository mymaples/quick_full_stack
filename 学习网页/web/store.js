// 进度存在哪里。本机版：存到 serve.py，它写进 progress.json。
// 线上版：没有服务器，存在这个浏览器里。build_site.py 放的 api/progress 只有一句 {"store": "browser"}，据此区分。

import { applyPatch } from './progress.js'

const KEY = 'quick-full-stack-learning/progress' // 同一个 github.io 网址下还有别的项目，名字要写全

export async function openStore() {
  const response = await fetch('api/progress')
  if (!response.ok) throw new Error(`api/progress：${response.status}`)
  const saved = await response.json()
  return saved.store === 'browser' ? browserStore() : { inBrowser: false, progress: saved, save: saveToServer }
}

async function saveToServer(patch) {
  const response = await fetch('api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  if (!response.ok) throw new Error(`api/progress：${response.status}`)
}

function browserStore() {
  let progress = emptyProgress()
  try {
    progress = readBrowser()
  } catch {
    // 浏览器不让存数据：课文照样能看，存进度时再提示
  }
  return {
    inBrowser: true,
    progress,
    // 每次先读再改，所以开着两个标签页也不会互相覆盖
    async save(patch) {
      localStorage.setItem(KEY, JSON.stringify(applyPatch(readBrowser(), patch)))
    },
  }
}

const emptyProgress = () => ({ steps: {}, checks: {}, last: null })
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

function readBrowser() {
  const text = localStorage.getItem(KEY)
  if (text === null) return emptyProgress()
  let saved = null
  try {
    saved = JSON.parse(text)
  } catch {
    // 下面当作损坏处理
  }
  if (isRecord(saved) && isRecord(saved.steps) && isRecord(saved.checks)) return saved
  localStorage.setItem(`${KEY}.broken`, text)
  return emptyProgress()
}
