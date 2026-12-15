import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

const installPath = fileURLToPath(new URL('../install.sh', import.meta.url))
const pluginPath = dirname(installPath)

async function runInstaller(version) {
  const root = await mkdtemp(join(tmpdir(), 'dsh-default-workspace-install-'))
  const bin = join(root, 'bin')
  const log = join(root, 'invocations.log')
  await mkdir(bin)
  await writeFile(join(bin, 'dsh'), `#!/usr/bin/env bash
set -euo pipefail
if [[ "\${1:-}" == "--version" ]]; then
  printf '%s\\n' "\${FAKE_DSH_VERSION:?}"
  exit 0
fi
printf 'dsh:%s\\n' "$*" >> "\${FAKE_INVOCATION_LOG:?}"
`, { mode: 0o755 })
  await writeFile(join(bin, 'npm'), `#!/usr/bin/env bash
set -euo pipefail
printf 'npm:%s\\n' "$*" >> "\${FAKE_INVOCATION_LOG:?}"
`, { mode: 0o755 })

  const result = spawnSync('bash', [installPath], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${bin}:${process.env.PATH || ''}`,
      FAKE_DSH_VERSION: version,
      FAKE_INVOCATION_LOG: log
    }
  })
  let invocations = ''
  try {
    invocations = await readFile(log, 'utf8')
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }
  return {
    root,
    result,
    invocations,
    cleanup: () => rm(root, { recursive: true, force: true })
  }
}

test('installer accepts the verified release and runs the complete gate before profile add', async () => {
  const fixture = await runInstaller('0.3.0-rc.1+local.1')
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr)
    assert.equal(fixture.result.stderr, '')
    assert.deepEqual(fixture.invocations.trim().split('\n'), [
      `npm:run publish:check --prefix ${pluginPath}`,
      `dsh:plugin --profile web add link:${pluginPath} --config.minimumReleaseAge=0`
    ])
  } finally {
    await fixture.cleanup()
  }
})

test('installer warns for an unverified version within the compatible line', async () => {
  const fixture = await runInstaller('0.3.0-alpha.2')
  try {
    assert.equal(fixture.result.status, 0, fixture.result.stderr)
    assert.match(fixture.result.stderr, /尚未列入逐版本验证清单/u)
    assert.match(fixture.invocations, /npm:run publish:check/)
    assert.match(fixture.invocations, /dsh:plugin --profile web add link:/)
  } finally {
    await fixture.cleanup()
  }
})

test('installer rejects lower prereleases and adjacent release lines before profile changes', async () => {
  for (const version of ['0.1.7-rc.2', '0.2.0-rc.2', '0.2.0', '0.2.1', '0.2.1-rc.4', '0.2.2-rc.5', '0.2.2', '0.2.3-alpha.4', '0.2.3', '0.3.0-alpha.0', '0.3.1-alpha.1']) {
    const fixture = await runInstaller(version)
    try {
      assert.equal(fixture.result.status, 1)
      assert.match(fixture.result.stderr, />=0\.3\.0-alpha\.1 <0\.3\.1/u)
      assert.equal(fixture.invocations, '')
    } finally {
      await fixture.cleanup()
    }
  }
})
