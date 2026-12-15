import assert from 'node:assert/strict'
import { test } from 'node:test'

import { readSessionInputBytes, translateRetitleError } from '../lib/index.js'

test('provider 的超限报错翻译成可操作提示，并附建议上限', () => {
  const error = translateRetitleError(new Error('session-title-llm: input is 4697 bytes, exceeding maxInputBytes 4096'))
  assert.equal(error.code, 'title-input-over-limit')
  assert.equal(error.status, 409)
  assert.equal(error.detail.inputBytes, 4697)
  assert.equal(error.detail.inputLimit, 4096)
  assert.equal(error.detail.suggestedLimit, 5120)
  assert.match(error.message, /4697/u)
  assert.match(error.message, /5120/u)
})

test('报错文案没匹配上时，用预检数据兜底', () => {
  const error = translateRetitleError(new Error('boom'), 5000, 4096)
  assert.equal(error.code, 'title-input-over-limit')
  assert.equal(error.detail.suggestedLimit, 5120)
})

test('与超限无关的失败保持原样', () => {
  const error = translateRetitleError(new Error('network down'))
  assert.equal(error.code, 'retitle-failed')
  assert.equal(error.status, 500)
  assert.equal(error.detail, undefined)
})

test('抬过上限之后不再把失败归因为超限', () => {
  const error = translateRetitleError(new Error('missing api key'), 4768, 4096, false, 5120)
  assert.equal(error.code, 'retitle-failed')
  assert.equal(error.detail.raisedLimit, 5120)
  assert.match(error.message, /已调到 5120/u)
  assert.match(error.message, /missing api key/u)
})

test('没抬过上限时，预检数据仍可兜底成超限结论', () => {
  const error = translateRetitleError(new Error('something else'), 4768, 4096, true)
  assert.equal(error.code, 'title-input-over-limit')
  assert.equal(error.detail.suggestedLimit, 5120)
})

/** 造一个带 `titleInput` 状态的只读会话视图；`entry` 为 undefined 表示该 key 未注册。 */
function sessionWithTitleInput(entry) {
  const keys = []
  const session = {
    readonlyView() {
      return {
        getState(key) {
          keys.push(key)
          return entry
        }
      }
    }
  }
  return { session, keys }
}

test('readSessionInputBytes 走 session.readonlyView().getState(\'titleInput\')，不再用已弃用的投影注册表', () => {
  const { session, keys } = sessionWithTitleInput({
    value: { first: { seq: 9, text: 'abc' }, count: 1, lastSeq: 9 },
    meta: { seq: 9, stateVersion: 3, registered: true, error: false }
  })
  assert.equal(readSessionInputBytes(session), 91, '与 titleInputBytes(9, abc) 同口径')
  assert.deepEqual(keys, ['titleInput'])
})

test('readSessionInputBytes 对未注册 / 空 / stopped / 缺视图的会话 fail closed 返回 undefined', () => {
  const empty = sessionWithTitleInput(undefined)
  assert.equal(readSessionInputBytes(empty.session), undefined)

  const noFirst = sessionWithTitleInput({
    value: { first: null, count: 0, lastSeq: null },
    meta: { seq: -1, stateVersion: 3, registered: true, error: false }
  })
  assert.equal(readSessionInputBytes(noFirst.session), undefined)

  const stopped = sessionWithTitleInput({
    value: { first: { seq: 9, text: 'abc' }, count: 1, lastSeq: 9 },
    meta: { seq: 9, stateVersion: 3, registered: true, error: true },
    error: new Error('unit stopped')
  })
  assert.equal(readSessionInputBytes(stopped.session), undefined)

  assert.equal(readSessionInputBytes({}), undefined, '没有 readonlyView 的旧形状')
  assert.equal(readSessionInputBytes({
    readonlyView() {
      throw new Error('disposed')
    }
  }), undefined, '视图读取抛错时静默降级')
})
