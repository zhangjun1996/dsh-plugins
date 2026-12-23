import assert from 'node:assert/strict'
import test from 'node:test'

import plugin, {
  PLUGIN_NAME,
  applyForVersion,
  classifyDshVersion,
  inject
} from '../lib/index.js'

test('keeps the Host half inert outside the audited release line', () => {
  assert.equal(classifyDshVersion('0.3.0-rc.1+local').supported, true)
  assert.equal(classifyDshVersion('0.3.0-rc.1+local').verified, true)
  assert.equal(classifyDshVersion('0.3.0-rc.4').verified, true, '0.3.0-rc.4 已在本机真机核对（0.8.0 的 ⋯ 菜单开关），必须列入清单')
  assert.equal(classifyDshVersion('0.3.0-alpha.2').supported, true)
  assert.equal(classifyDshVersion('0.3.0-alpha.2').verified, false, 'same line but not individually verified')
  assert.equal(classifyDshVersion('0.3.0-rc.2').supported, true)
  assert.equal(classifyDshVersion('0.3.0-rc.2').verified, false, 'not individually audited on this line')
  // 下界是 alpha：同线内更小的 alpha 序列号一律在门外，beta/rc 在门内。
  assert.equal(classifyDshVersion('0.3.0-alpha.0').supported, false, 'a smaller alpha sequence sits below the floor')
  assert.equal(classifyDshVersion('0.3.0-beta.1').supported, true, 'beta sits above the alpha floor')
  assert.equal(classifyDshVersion('0.3.0').supported, true, 'the GA release of the line is inside the door')
  assert.equal(classifyDshVersion('0.3.0').verified, false, 'GA is inside but not individually listed')
  assert.equal(classifyDshVersion('0.2.2-rc.5').supported, false, 'previous release line is now outside')
  assert.equal(classifyDshVersion('0.3.1-alpha.1').supported, false, 'the next patch line is outside')
  assert.equal(classifyDshVersion(undefined).supported, false)

  let warnings = 0
  applyForVersion({ logger: { warn() { warnings += 1 } } }, '0.2.2-rc.5')
  assert.equal(warnings, 1, 'below the line: warn and stay inert')
  applyForVersion({ logger: { warn() { warnings += 1 } } }, '0.3.0')
  assert.equal(warnings, 2, 'same line but unlisted: warn but still run')
  applyForVersion({ logger: { warn() { warnings += 1 } } }, '0.3.0-rc.1')
  assert.equal(warnings, 2, 'the verified version is silent')
  applyForVersion({ logger: { warn() { warnings += 1 } } }, '0.3.0-rc.4')
  assert.equal(warnings, 2, '0.3.0-rc.4 已真机核对，不应警告')
})

test('exports an inert Host half for the client-only feature', () => {
  assert.equal(PLUGIN_NAME, 'dsh-auto-load-history')
  assert.deepEqual(inject, [])
  assert.equal(plugin.name, PLUGIN_NAME)
  assert.deepEqual(plugin.inject, [])
  assert.equal(typeof plugin.apply, 'function')
  assert.doesNotThrow(() => plugin.apply({}))
})
