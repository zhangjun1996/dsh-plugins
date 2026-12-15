import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import test from 'node:test'

import {
  CLIENT_HEADER,
  DELETE_PATH,
  LEGACY_ARCHIVE_WORKSPACE_TITLE,
  RESTORE_PATH,
  STATUS_PATH,
  applyCompatibleRuntime as apply,
  applyForVersion,
  classifyDshVersion,
  legacyArchiveWorkspacePath,
  removeLegacyArchiveWorkspace,
  resolveDshHome,
  unarchiveBlockReason
} from '../lib/index.js'

class FakeRegistry {
  constructor(items = [], archivedSessionIds = []) {
    this.items = items
    this.archivedSessionIds = archivedSessionIds
    this.deleted = []
  }

  list() { return [...this.items] }

  async delete(id) {
    this.deleted.push(id)
    const before = this.items.length
    this.items = this.items.filter(item => item.id !== id)
    return this.items.length !== before
  }
}

test('resolves the legacy archive path below DSH_HOME', () => {
  assert.equal(resolveDshHome({ DSH_HOME: '  /tmp/custom-dsh  ' }, '/unused'), '/tmp/custom-dsh')
  assert.equal(legacyArchiveWorkspacePath('/tmp/custom-dsh'), '/tmp/custom-dsh/workspaces/archived')
})

test('refuses unarchive while a deletion transaction or quarantine owns the session', () => {
  assert.equal(unarchiveBlockReason(undefined), '')
  assert.equal(unarchiveBlockReason({ status: () => ({ quarantined: false, pending: false }) }), '')
  assert.match(
    unarchiveBlockReason({ status: () => ({ quarantined: true, pending: false }) }),
    /人工检查/u
  )
  assert.match(
    unarchiveBlockReason({ status: () => ({ quarantined: false, pending: true }) }),
    /正在进行/u
  )
  // quarantine 优先：日志需要人工检查时，不能只说"等它完成"。
  assert.match(
    unarchiveBlockReason({ status: () => ({ quarantined: true, pending: true }) }),
    /人工检查/u
  )
})

test('registers a workspace/session-unarchiving guard on the Host context', async () => {
  const listeners = []
  const cleanups = []
  const routes = []
  const registry = new WorkspaceRegistry()
  const context = {
    workspaceRegistry: registry,
    sessionPersistence: {},
    sessions: {},
    agents: {},
    storageDomain: {},
    connection: { requestRejection: () => undefined },
    logger: { info() {}, warn() {}, error() {} },
    effect(factory) { cleanups.push(factory()) },
    inject(names, callback) {
      callback({ webServer: { register(route) { routes.push(route); return () => {} } }, effect(factory) { factory() } })
    },
    on(event, listener) { listeners.push({ event, listener }) }
  }
  await apply(context)
  const guard = listeners.find(row => row.event === 'workspace/session-unarchiving')
  assert.ok(guard, 'the unarchive guard must be registered')
  // deletion service is unavailable in this fixture (no persistence runtime) → allow.
  assert.doesNotThrow(() => guard.listener({ sessionId: 'archived' }))
})

test('removes only the exact legacy archive Workspace registration', async () => {
  const archivedSessionIds = ['session-archived']
  const legacy = {
    id: 'legacy-archive',
    path: '/canonical/dsh/workspaces/archived',
    title: LEGACY_ARCHIVE_WORKSPACE_TITLE,
    sessionIds: []
  }
  const project = {
    id: 'project',
    path: '/project',
    title: 'project',
    sessionIds: ['session-active', 'session-archived']
  }
  const registry = new FakeRegistry([project, legacy], archivedSessionIds)

  const result = await removeLegacyArchiveWorkspace(registry, {
    path: '/configured/dsh/workspaces/archived',
    realpath: async () => '/canonical/dsh/workspaces/archived'
  })

  assert.deepEqual(result, {
    removed: true,
    workspaceId: 'legacy-archive',
    path: '/canonical/dsh/workspaces/archived'
  })
  assert.deepEqual(registry.deleted, ['legacy-archive'])
  assert.deepEqual(registry.list(), [project])
  assert.equal(project.sessionIds.includes('session-archived'), true)
  assert.equal(registry.archivedSessionIds, archivedSessionIds)
})

test('retains a path-and-title legacy collision when it still owns sessions', async () => {
  const legacy = {
    id: 'legacy-archive',
    path: '/canonical/archive',
    title: LEGACY_ARCHIVE_WORKSPACE_TITLE,
    sessionIds: ['user-session']
  }
  const registry = new FakeRegistry([legacy])
  const result = await removeLegacyArchiveWorkspace(registry, {
    path: '/canonical/archive',
    realpath: async value => value
  })

  assert.deepEqual(result, {
    removed: false,
    retained: true,
    workspaceId: 'legacy-archive',
    path: '/canonical/archive'
  })
  assert.deepEqual(registry.deleted, [])
})

test('leaves unrelated and user-renamed Workspace registrations alone', async () => {
  const sameTitle = {
    id: 'same-title', path: '/other', title: LEGACY_ARCHIVE_WORKSPACE_TITLE, sessionIds: []
  }
  const samePath = {
    id: 'same-path', path: '/canonical/archive', title: '个人归档', sessionIds: []
  }
  const registry = new FakeRegistry([sameTitle, samePath])

  const result = await removeLegacyArchiveWorkspace(registry, {
    path: '/configured/archive',
    realpath: async () => '/canonical/archive'
  })

  assert.deepEqual(result, { removed: false, path: '/canonical/archive' })
  assert.deepEqual(registry.deleted, [])
  assert.deepEqual(registry.list(), [sameTitle, samePath])
})

test('removes a stale legacy registration even when its directory is missing', async () => {
  const legacy = {
    id: 'stale-archive', path: '/missing/archive', title: LEGACY_ARCHIVE_WORKSPACE_TITLE, sessionIds: []
  }
  const registry = new FakeRegistry([legacy])
  const missing = Object.assign(new Error('missing'), { code: 'ENOENT' })

  const result = await removeLegacyArchiveWorkspace(registry, {
    path: '/missing/archive',
    realpath: async () => { throw missing }
  })

  assert.deepEqual(result, {
    removed: true,
    workspaceId: 'stale-archive',
    path: '/missing/archive'
  })
  assert.deepEqual(registry.deleted, ['stale-archive'])
})

test('treats an absent unregistered legacy directory as an already-complete migration', async () => {
  const registry = new FakeRegistry([])
  const missing = Object.assign(new Error('missing'), { code: 'ENOENT' })

  const result = await removeLegacyArchiveWorkspace(registry, {
    path: '/missing/archive',
    realpath: async () => { throw missing }
  })

  assert.deepEqual(result, { removed: false, path: '/missing/archive' })
  assert.deepEqual(registry.deleted, [])
})

class WorkspaceRegistry {
  constructor() {
    this.state = {
      initialized: true,
      workspaceIds: [],
      archivedSessionIds: ['archived']
    }
    this.operationTail = Promise.resolve()
  }

  list() { return [] }

  enqueueOperation(operation) {
    const result = this.operationTail.then(operation)
    this.operationTail = result.then(() => undefined, () => undefined)
    return result
  }

  requireState() { return this.state }

  async setState(state) { this.state = state }

  /** 复刻 DSH 0.1.6 的公开 API：自己串行、对未归档 id 幂等 no-op。 */
  unarchiveSession(sessionId) {
    return this.enqueueOperation(async () => {
      if (!this.requireState().archivedSessionIds.includes(sessionId)) return
      await this.setState({
        ...this.state,
        archivedSessionIds: this.state.archivedSessionIds.filter(id => id !== sessionId)
      })
    })
  }
}

function invokeRoute(route, method, body, options = {}) {
  return new Promise((resolve, reject) => {
    const request = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))])
    request.method = method
    request.authenticated = options.authenticated !== false
    request.headers = method === 'POST' && options.trusted !== false
      ? {
          host: '127.0.0.1:3080',
          origin: 'http://127.0.0.1:3080',
          'sec-fetch-site': 'same-origin',
          'content-type': 'application/json',
          [CLIENT_HEADER]: '1',
          ...options.headers
        }
      : (options.headers || {})
    let status
    const response = {
      writeHead(value) { status = value },
      end(value) {
        try {
          resolve({ status, body: JSON.parse(String(value)) })
        } catch (error) {
          reject(error)
        }
      }
    }
    route.handler(request, response)
  })
}

test('runtime version gate stays inert outside the audited release line', async () => {
  assert.deepEqual(classifyDshVersion('0.3.0-rc.1+local'), {
    supported: true, verified: true, normalized: '0.3.0-rc.1'
  })
  // 下界是 alpha.1：同线内更低的 alpha 序列号低于下界，更早/更晚的发布线都不在声明范围内。
  assert.equal(classifyDshVersion('0.3.0-alpha.0').supported, false, 'a lower alpha sequence is below the floor')
  // 线内更高的 prerelease 与正式版在门内，但未列入逐版本清单 → 只带警告运行。
  assert.equal(classifyDshVersion('0.3.0-alpha.2').supported, true)
  assert.equal(classifyDshVersion('0.3.0-alpha.2').verified, false)
  assert.equal(classifyDshVersion('0.3.0-alpha.3').supported, true)
  assert.equal(classifyDshVersion('0.3.0-alpha.3').verified, false)
  assert.equal(classifyDshVersion('0.3.0-beta.1').supported, true, 'beta is above an alpha floor')
  assert.equal(classifyDshVersion('0.3.0-rc.2').supported, true, 'rc is above an alpha floor')
  assert.equal(classifyDshVersion('0.3.0-rc.2').verified, false, 'not individually audited on this line')
  assert.deepEqual(classifyDshVersion('0.3.0'), {
    supported: true, verified: false, normalized: '0.3.0'
  })
  assert.equal(classifyDshVersion('0.2.2-rc.5').supported, false, 'previous release line is outside')
  assert.equal(classifyDshVersion('0.2.2').supported, false, 'previous release line is outside')
  assert.equal(classifyDshVersion('0.2.1-rc.4').supported, false, 'older release line is outside')
  assert.equal(classifyDshVersion('0.3.1-alpha.1').supported, false, 'the next line needs a re-verified release')
  assert.equal(classifyDshVersion('0.2.3-preview.1').supported, false, 'unknown channel is outside')

  let sideEffects = 0
  const ctx = {
    logger: { warn() {}, error() {} },
    inject() { sideEffects += 1 },
    effect() { sideEffects += 1 },
    workspaceRegistry: {
      list() { sideEffects += 1; return [] },
      async delete() { sideEffects += 1 }
    }
  }
  await applyForVersion(ctx, '0.1.8-rc.1')
  assert.equal(sideEffects, 0)
})

test('registers a restoration route even when permanent deletion is unsupported', async () => {
  const routes = []
  const cleanups = []
  const registry = new WorkspaceRegistry()
  const webContext = {
    webServer: {
      register(route) {
        routes.push(route)
        return () => {}
      }
    },
    effect(factory) {
      for (const cleanup of factory()) cleanups.push(cleanup)
    }
  }
  const context = {
    workspaceRegistry: registry,
    sessionPersistence: {},
    sessions: {},
    agents: {},
    storageDomain: {},
    connection: {
      requestRejection(request) {
        if (request.authenticated === false) return 401
        return request.headers?.host === '127.0.0.1:3080' ? undefined : 403
      }
    },
    logger: { info() {}, warn() {}, error() {} },
    effect(factory) { cleanups.push(factory()) },
    inject(names, callback) {
      assert.deepEqual(names, ['webServer'])
      callback(webContext)
    }
  }

  await apply(context)
  const statusRoute = routes.find(route => route.path === STATUS_PATH)
  const deleteRoute = routes.find(route => route.path === DELETE_PATH)
  const restoreRoute = routes.find(route => route.path === RESTORE_PATH)
  assert.ok(statusRoute)
  assert.ok(deleteRoute)
  assert.ok(restoreRoute)

  // 0.2.3 起登录与 trusted-host 由壳层在 handler 之前完成；路由必须显式声明 required。
  assert.equal(statusRoute.auth, 'required')
  assert.equal(deleteRoute.auth, 'required')
  assert.equal(restoreRoute.auth, 'required')

  const status = await invokeRoute(statusRoute, 'GET', undefined, {
    headers: { host: '127.0.0.1:3080' }
  })
  assert.equal(status.status, 200)
  assert.equal(status.body.deletionSupported, false)
  assert.equal(status.body.restorationSupported, true)

  const restored = await invokeRoute(restoreRoute, 'POST', { sessionId: 'archived' })
  assert.deepEqual(restored, {
    status: 200,
    body: { ok: true, sessionId: 'archived', archivedSessionIds: [] }
  })
  assert.deepEqual(registry.state.archivedSessionIds, [])

  const repeated = await invokeRoute(restoreRoute, 'POST', { sessionId: 'archived' })
  assert.equal(repeated.status, 409)
  assert.equal(repeated.body.code, 'session-not-archived')

  registry.state = { ...registry.state, archivedSessionIds: ['archived'] }
  const crossSite = await invokeRoute(
    restoreRoute,
    'POST',
    { sessionId: 'archived' },
    { headers: { 'sec-fetch-site': 'cross-site' } }
  )
  assert.equal(crossSite.status, 403)
  assert.equal(crossSite.body.code, 'forbidden-client')
  assert.deepEqual(registry.state.archivedSessionIds, ['archived'])

  const unauthenticated = await invokeRoute(
    restoreRoute,
    'POST',
    { sessionId: 'archived' },
    { trusted: false, headers: {} }
  )
  assert.equal(unauthenticated.status, 403)
  assert.equal(unauthenticated.body.code, 'forbidden-client')
  assert.deepEqual(registry.state.archivedSessionIds, ['archived'])

  // 0.2.3 起 trusted-host 白名单由壳层 admission 在 handler 之前执行；
  // 插件自己的校验只负责同源一致性与固定客户端头（见上面的 crossSite / missingClient）。
  assert.equal(restoreRoute.auth, 'required')

  const missingClient = await invokeRoute(
    restoreRoute,
    'POST',
    { sessionId: 'archived' },
    { trusted: false, headers: { 'content-type': 'application/json' } }
  )
  assert.equal(missingClient.status, 403)
  assert.equal(missingClient.body.code, 'forbidden-client')

  const invalidRoot = await invokeRoute(restoreRoute, 'POST', null)
  assert.equal(invalidRoot.status, 400)
  assert.equal(invalidRoot.body.code, 'invalid-json')

  const wrongContentType = await invokeRoute(
    restoreRoute,
    'POST',
    { sessionId: 'archived' },
    { headers: { 'content-type': 'text/plain' } }
  )
  assert.equal(wrongContentType.status, 415)
  assert.equal(wrongContentType.body.code, 'invalid-content-type')

  for (const cleanup of cleanups.reverse()) await cleanup?.()
})
