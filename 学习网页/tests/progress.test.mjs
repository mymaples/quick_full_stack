import assert from 'node:assert/strict'
import { test } from 'node:test'

import { applyPatch, countToday, keyOf, lessonStatus } from '../web/progress.js'

const lesson = { file: '第01课.md', stepIds: ['1.1', '1.2'], selfChecks: ['清单/甲'] }

test('没学过的课：0 步，没通关', () => {
  assert.deepEqual(lessonStatus(lesson, { steps: {}, checks: {} }), {
    done: 0, total: 2, checksDone: 0, checksTotal: 1, passedAt: null,
  })
})

test('步骤都完成、清单没打勾，不算通关', () => {
  const steps = { '第01课.md/1.1': '2026-12-23T10:00:00', '第01课.md/1.2': '2026-12-23T11:00:00' }
  const status = lessonStatus(lesson, { steps, checks: {} })
  assert.equal(status.done, 2)
  assert.equal(status.passedAt, null)
})

test('全部完成就通关，日期取最后完成的那一项', () => {
  const steps = { '第01课.md/1.1': '2026-12-23T10:00:00', '第01课.md/1.2': '2026-12-25T11:00:00' }
  const checks = { '第01课.md/清单/甲': '2026-12-24T09:00:00' }
  assert.equal(lessonStatus(lesson, { steps, checks }).passedAt, '2026-12-25T11:00:00')
})

test('课文里已经没有的步骤和别的课不算进来', () => {
  const steps = { '第01课.md/9.9': '2026-12-23T10:00:00', '第02课.md/1.1': '2026-12-23T10:00:00' }
  assert.equal(lessonStatus(lesson, { steps, checks: {} }).done, 0)
})

test('今天完成的步数按本地日期算', () => {
  const now = new Date(2026, 11, 23, 9, 0)
  const steps = {
    a: new Date(2026, 11, 23, 0, 1).toISOString(),
    b: new Date(2026, 11, 22, 23, 59).toISOString(),
    c: new Date(2026, 11, 23, 8, 0).toISOString(),
  }
  assert.equal(countToday(steps, now), 2)
})

test('记录用的编号是文件名加步骤编号', () => {
  assert.equal(keyOf('第01课.md', '3.1'), '第01课.md/3.1')
})

test('合并改动：只动提到的条目，null 表示删掉', () => {
  const progress = { steps: { a: '1', b: '2' }, checks: { c: '3' }, last: { file: 'x', screen: '1' } }
  applyPatch(progress, { steps: { a: null, d: '4' } })
  assert.deepEqual(progress, { steps: { b: '2', d: '4' }, checks: { c: '3' }, last: { file: 'x', screen: '1' } })
  applyPatch(progress, { last: { file: 'y', screen: '2' } })
  assert.deepEqual(progress.last, { file: 'y', screen: '2' })
})
