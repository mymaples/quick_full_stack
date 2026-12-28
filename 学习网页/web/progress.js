// 进度的计算。记录的样子：{ steps: { "文件/3.1": 时间 }, checks: { "文件/清单/内容": 时间 }, last: { file, screen } }

export const keyOf = (file, id) => `${file}/${id}`

export function lessonStatus(lesson, progress) {
  const times = (record, ids) => ids.map((id) => record[keyOf(lesson.file, id)]).filter(Boolean)
  const steps = times(progress.steps, lesson.stepIds)
  const checks = times(progress.checks, lesson.selfChecks)
  const complete = steps.length === lesson.stepIds.length && checks.length === lesson.selfChecks.length
  return {
    done: steps.length,
    total: lesson.stepIds.length,
    checksDone: checks.length,
    checksTotal: lesson.selfChecks.length,
    passedAt: complete ? [...steps, ...checks].sort().at(-1) : null,
  }
}

// 把改动合进进度。值为 null 表示删掉
export function applyPatch(progress, patch) {
  for (const section of ['steps', 'checks']) {
    for (const [key, value] of Object.entries(patch[section] ?? {})) {
      if (value === null) delete progress[section][key]
      else progress[section][key] = value
    }
  }
  if (patch.last) progress.last = patch.last
  return progress
}

export function countToday(steps, now = new Date()) {
  const today = now.toDateString()
  return Object.values(steps).filter((time) => new Date(time).toDateString() === today).length
}
