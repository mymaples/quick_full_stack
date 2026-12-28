import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { openStore } from '../web/store.js'

const KEY = 'quick-full-stack-learning/progress'
const empty = { steps: {}, checks: {}, last: null }

// Node 自带一个 localStorage，这里换成测试用的
function fakeStorage(entries = {}) {
  const items = new Map(Object.entries(entries))
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, String(value)),
  }
}

function setUp({ answer, storage = fakeStorage() }) {
  const calls = []
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options })
    return answer(options)
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => {
    if (storage === 'blocked') throw new Error('SecurityError')
    return storage
  } })
  return calls
}

const online = () => Response.json({ store: 'browser' })
const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })

test('线上版：第一次打开是空的，存了以后再打开还在', async () => {
  const calls = setUp({ answer: online })
  const store = await openStore()
  assert.equal(store.inBrowser, true)
  assert.deepEqual(store.progress, empty)
  await store.save({ steps: { 'a.md/1.1': '2026-12-28T10:00:00Z' }, last: { file: 'a.md', screen: '1.1' } })
  assert.equal(calls.length, 1, '线上没有服务器，不该再发请求')
  assert.deepEqual((await openStore()).progress, {
    steps: { 'a.md/1.1': '2026-12-28T10:00:00Z' }, checks: {}, last: { file: 'a.md', screen: '1.1' },
  })
})

test('线上版：两个标签页各存各的，不互相覆盖；null 表示删掉', async () => {
  setUp({ answer: online })
  const [one, two] = [await openStore(), await openStore()]
  await one.save({ steps: { 'a.md/1.1': '甲' } })
  await two.save({ steps: { 'a.md/1.2': '乙' } })
  await two.save({ steps: { 'a.md/1.1': null } })
  assert.deepEqual((await openStore()).progress.steps, { 'a.md/1.2': '乙' })
})

test('线上版：存的内容坏了，改名留着，从头开始记', async () => {
  for (const broken of ['{坏的', '[]', '{"steps": 3}', 'null']) {
    const storage = fakeStorage({ [KEY]: broken })
    setUp({ answer: online, storage })
    assert.deepEqual((await openStore()).progress, empty)
    assert.equal(storage.items.get(`${KEY}.broken`), broken)
  }
})

test('线上版：浏览器不让存数据，课文照样能看，存的时候报错', async () => {
  setUp({ answer: online, storage: 'blocked' })
  const store = await openStore()
  assert.deepEqual(store.progress, empty)
  await assert.rejects(store.save({ steps: { 'a.md/1.1': '甲' } }))
})

test('本机版：进度从服务器来，存回服务器', async () => {
  const saved = { steps: { 'a.md/1.1': '甲' }, checks: {}, last: null }
  const storage = fakeStorage()
  const calls = setUp({ answer: () => Response.json(saved), storage })
  const store = await openStore()
  assert.equal(store.inBrowser, false)
  assert.deepEqual(store.progress, saved)
  await store.save({ checks: { 'a.md/清单/甲': null } })
  assert.equal(calls[1].url, 'api/progress')
  assert.equal(calls[1].options.method, 'POST')
  assert.deepEqual(JSON.parse(calls[1].options.body), { checks: { 'a.md/清单/甲': null } })
  assert.equal(storage.items.size, 0)
})

test('本机版：服务器不收，要报错', async () => {
  setUp({ answer: (options) => (options ? new Response('', { status: 400 }) : Response.json(empty)) })
  const store = await openStore()
  await assert.rejects(store.save({ steps: {} }))
})
