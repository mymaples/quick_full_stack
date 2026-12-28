// 哪一课的哪一步放哪个动画。新动画写成一个文件，在这里加一行。
import { mountRequest } from './request.js'
import { mountVenv } from './venv.js'

const venv = { title: '动手看：激活改变了什么', mount: mountVenv }
const request = { title: '动手看：一个请求的旅程', mount: mountRequest }

const PLACES = {
  '阶段1-环境准备.md': { '3.1.2': venv, '5.1.4': venv },
  '第01课-后端环境与第一个接口.md': { '3.2': request, '3.3': request },
}

export function animationFor(file, stepId) {
  return PLACES[file]?.[stepId]
}
