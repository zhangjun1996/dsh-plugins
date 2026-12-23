import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  DSH_COMPATIBILITY_RANGE,
  DSH_RELEASE_FLOOR,
  DSH_RELEASE_LINE,
  VERIFIED_DSH_VERSIONS
} from '../lib/index.js'

const manifest = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8')
)
const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
const installScript = await readFile(new URL('../install.sh', import.meta.url), 'utf8')
const uninstallScript = await readFile(new URL('../uninstall.sh', import.meta.url), 'utf8')
const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8')
const publishing = await readFile(new URL('../PUBLISHING.md', import.meta.url), 'utf8')

test('declares a publishable Web client bundle', () => {
  assert.equal(manifest.name, 'dsh-auto-load-history')
  assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/)
  assert.equal(manifest.license, 'MIT')
  assert.equal(manifest.engines.node, '>=20')
  assert.equal(manifest.publishConfig.access, 'public')
  assert.equal(manifest.main, 'lib/index.js')
  assert.equal(manifest.exports['.'], './lib/index.js')
  assert.equal(manifest.exports['./client'], './client.js')
  assert.equal(manifest.exports['./cordis.patch.yml'], './cordis.patch.yml')
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.deepEqual(manifest.dsh.client, {
    platform: 'web',
    inject: [
      '@deepseek-ai/dsh-api-session-controller',
      '@deepseek-ai/dsh-client-locale',
      '@deepseek-ai/dsh-client-ui-context-menu',
      '@deepseek-ai/dsh-client-ui-conversation',
      '@deepseek-ai/dsh-client-ui-settings-general'
    ]
  })
  assert.deepEqual(manifest.dshCompatibility, {
    policy: 'compatible-release-line',
    package: '@deepseek-ai/dsh',
    range: '>=0.3.0-alpha.1 <0.3.1',
    verifiedVersions: ['0.3.0-rc.1', '0.3.0-rc.4'],
    futureVersionsRequireCapabilityChecks: true
  })
  assert.equal(installScript.includes('DSH_COMPATIBILITY_RANGE=">=0.3.0-alpha.1 <0.3.1"'), true)
  // 字面量一份：改了清单却忘了改 install.sh 时这条会挂（另一条按 VERIFIED_DSH_VERSIONS 推导）。
  assert.equal(installScript.includes('DSH_VERIFIED_VERSIONS="0.3.0-rc.1 0.3.0-rc.4"'), true)
  assert.equal(manifest.engines.dsh, manifest.dshCompatibility.range, 'engines.dsh must stay in sync with the declared range')
  assert.equal(installScript.includes('(alpha|beta|rc)'), true)
  assert.equal(installScript.includes('--config.minimumReleaseAge=0'), true)
  assert.equal(uninstallScript.includes('remove dsh-auto-load-history'), true)
  assert.equal(uninstallScript.includes('--config.minimumReleaseAge=0'), true)
  assert.ok(manifest.files.includes('LICENSE'))
  assert.ok(manifest.files.includes('CHANGELOG.md'))
  assert.ok(manifest.files.includes('PUBLISHING.md'))
  assert.equal(manifest.scripts.prepublishOnly, 'npm run publish:check')
  assert.notEqual(manifest.private, true)
})

// 跨线时四处必须同时改：package.json 的 range 与 engines.dsh、install.sh 的五个版本门常量，
// 以及 lib/index.js 的 DSH_RELEASE_LINE / DSH_RELEASE_FLOOR / VERIFIED_DSH_VERSIONS。
// 这条守卫拦住"只换了 range 忘改下界"这类半改：下界是 rc 时 alpha/beta/更低 rc 必须仍在门外。
test('the release line, its floor, and the verified list stay in sync across all four places', () => {
  assert.equal(DSH_COMPATIBILITY_RANGE, manifest.dshCompatibility.range)
  assert.equal(DSH_COMPATIBILITY_RANGE, manifest.engines.dsh, 'engines.dsh must stay in sync with the declared range')
  assert.deepEqual(VERIFIED_DSH_VERSIONS, manifest.dshCompatibility.verifiedVersions)
  // 上界由发布线自身派生：0.2.2 线只服务 <0.2.3。
  const nextPatch = DSH_RELEASE_LINE.replace(/(\d+)$/u, (digits) => String(Number(digits) + 1))
  assert.equal(
    DSH_COMPATIBILITY_RANGE,
    `>=${DSH_RELEASE_LINE}-${DSH_RELEASE_FLOOR.channel}.${DSH_RELEASE_FLOOR.sequence} <${nextPatch}`
  )
  assert.equal(installScript.includes(`DSH_COMPATIBILITY_RANGE="${DSH_COMPATIBILITY_RANGE}"`), true)
  assert.equal(installScript.includes(`DSH_VERIFIED_VERSIONS="${VERIFIED_DSH_VERSIONS.join(' ')}"`), true)
  assert.equal(installScript.includes(`DSH_RELEASE_LINE="${DSH_RELEASE_LINE}"`), true)
  assert.equal(installScript.includes(`DSH_RELEASE_FLOOR_CHANNEL="${DSH_RELEASE_FLOOR.channel}"`), true)
  assert.equal(installScript.includes(`DSH_RELEASE_FLOOR_SEQUENCE=${DSH_RELEASE_FLOOR.sequence}`), true)
})

// 0.1.7 删除了 `historyIncomplete`/`compactTranscript` 门禁：折叠改由 `derivePresentationPolicy()`
// 按回合判定（`turnStarted || turnClosed`，紧凑档也在内），"历史不全就不折叠"已不存在——把
// 「折叠思考过程」写成插件目的的文案是错的，不只是过时。这条守卫拦住它回到用户可见的发布物里。
test('user-facing copy does not claim the plugin serves transcript folding', () => {
  const foldingCopy = /折叠|思考过程|可切回手动/u
  const surfaces = [
    ['package.json#description', manifest.description],
    ['README.md', readme],
    ['PUBLISHING.md', publishing],
    ['client.js', client]
  ]
  for (const [surface, text] of surfaces) {
    assert.equal(foldingCopy.test(text), false, `${surface} must not promise folding`)
  }
  assert.match(manifest.description, /整段历史/u, 'description must still state what the plugin loads')
  assert.match(manifest.description, /加载更早/u, 'description must still state the visible effect')
})

test('bundle patch inserts the package by its published name', () => {
  assert.equal(patch, '- insert:\n    - id: dsh-auto-load-history\n      name: dsh-auto-load-history\n')
})

test('the browser bundle loads under the package id without joining a Host route', () => {
  assert.match(client, /window\.__ModuleLoader__\.load\(\{\n {2}id: 'dsh-auto-load-history',/u)
  assert.equal(client.includes("exports.inject = inject"), true)
  assert.equal(client.includes('exports.apply = apply'), true)
  assert.equal(client.includes('webServer'), false)
})
