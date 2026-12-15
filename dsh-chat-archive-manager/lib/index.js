import { readFile, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { ArchiveDeleteError, createArchiveDeletionService } from './archive-deletion.js'
import { ArchiveRestoreError, createArchiveRestorationService } from './archive-restoration.js'

export const PLUGIN_NAME = 'dsh-chat-archive-manager'
export const LEGACY_ARCHIVE_WORKSPACE_TITLE = '已归档'
export const STATUS_PATH = '/dsh-chat-archive-manager/status'
export const DELETE_PATH = '/dsh-chat-archive-manager/delete'
export const RESTORE_PATH = '/dsh-chat-archive-manager/restore'
export const CLIENT_HEADER = 'x-dsh-chat-archive-manager-client'
/**
 * 兼容发布线：插件只声明**已逐包核对过契约的最窄区间**，范围内可用，范围外保持 inert。
 *
 * 这是工作区规则：一个插件版本只服务它验证过的那一条 DSH 发布线，不支持"同一版本跨两条线"。
 * 需要支持新的 DSH 版本时，重新读源码核对契约差异 → 补适配与回归测试 → 更新四处同源声明
 * （本文件的常量、`package.json#dshCompatibility`、`engines.dsh`、`install.sh`）→ 发新版本。
 * 范围外或版本来源不可验证时保持零副作用（不注册路由、不碰 registry、不做 legacy 迁移）。
 *
 * 能力探测仍然是权威判定：**线内**版本即使未逐条核对，也照常挂载并逐项 fail closed 降级。
 */
export const DSH_COMPATIBILITY_RANGE = '>=0.3.0-alpha.1 <0.3.1'
/** 逐版本核对过的版本；四处同源由 `test/manifest.test.js` 守卫。 */
export const VERIFIED_DSH_VERSIONS = ['0.3.0-rc.1']

/**
 * 兼容发布线的**发布线本体**：只覆盖这一个 patch 系列（`0.2.1`、`0.2.1-<channel>.N`）。
 * 语义与 `install.sh` 的 `DSH_RELEASE_LINE` 逐字对应，并与
 * `DSH_COMPATIBILITY_RANGE=">=0.2.2-alpha.2 <0.2.3"` 一致：**0.2.0 一线与 0.2.2 起都不算在内**
 * （上一线 0.2.0、下一线 0.2.2 都要重新核对契约后另发版本）。
 */
export const DSH_RELEASE_LINE = '0.3.0'

/**
 * 兼容线的下界：同线内更低 channel（仅指下界之上的 channel 优先于它）或更小序列号
 * 的版本都低于下界，判定为不支持。
 * 换线时只改 `DSH_RELEASE_LINE` 与这两个字段，判定逻辑不用动。
 * 下界是 alpha 时，同线内的 beta/rc 与更高序列号的 alpha 都在门内。
 */
export const DSH_RELEASE_FLOOR = { channel: 'alpha', sequence: 1 }

/** prerelease channel 的先后顺序；下标即优先级。与 `install.sh` 的 `prerelease_rank()` 同序。 */
const PRERELEASE_CHANNELS = ['alpha', 'beta', 'rc']

/**
 * 把运行中的 DSH 版本分类成"在不在兼容发布线上/是否逐条核对过"。
 *
 * 只按版本号形状判定，不猜"看起来差不多"的版本：`0.2.1` 正式版与
 * `0.2.1-{alpha,beta,rc}.N` 里够到或高于下界的那些算同线，其余一律 `supported: false`。
 * `build` 元数据（`+local.1`）不参与比较。
 *
 * @param version - `@deepseek-ai/dsh` 的版本号，或任何未知输入。
 * @returns `{ supported, verified, normalized }`；`supported: false` 时插件保持 inert。
 */
export function classifyDshVersion(version) {
  const normalized = typeof version === 'string' ? version.trim().split('+', 1)[0] : ''
  if (normalized === '') return { supported: false, verified: false, normalized: undefined }
  const verified = VERIFIED_DSH_VERSIONS.includes(normalized)
  if (normalized === DSH_RELEASE_LINE) return { supported: true, verified, normalized }
  const line = DSH_RELEASE_LINE.replace(/\./gu, '\\.')
  const prerelease = new RegExp(`^${line}-(alpha|beta|rc)\\.(0|[1-9]\\d*)$`, 'u').exec(normalized)
  if (prerelease === null) return { supported: false, verified: false, normalized }
  const rank = PRERELEASE_CHANNELS.indexOf(prerelease[1])
  const floorRank = PRERELEASE_CHANNELS.indexOf(DSH_RELEASE_FLOOR.channel)
  const supported = rank > floorRank
    || (rank === floorRank && Number(prerelease[2]) >= DSH_RELEASE_FLOOR.sequence)
  return { supported, verified: supported && verified, normalized }
}

export async function readDshPackage(entryPath = process.argv[1]) {
  if (typeof entryPath !== 'string' || entryPath.trim() === '') {
    throw new Error('cannot locate the DSH CLI entry path')
  }
  let directory = dirname(await realpath(entryPath))
  for (let depth = 0; depth < 4; depth += 1) {
    const manifestPath = join(directory, 'package.json')
    try {
      const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
      if (manifest?.name === '@deepseek-ai/dsh') {
        if (typeof manifest.version !== 'string' || manifest.version.trim() === '') {
          throw new Error('@deepseek-ai/dsh package.json has no version')
        }
        return { name: manifest.name, version: manifest.version }
      }
    } catch (error) {
      if (error instanceof SyntaxError) throw new Error(`cannot parse ${manifestPath}: ${error.message}`)
      if (error?.code !== 'ENOENT' && error?.code !== 'ENOTDIR') throw error
    }
    const parent = dirname(directory)
    if (parent === directory) break
    directory = parent
  }
  throw new Error('cannot locate @deepseek-ai/dsh/package.json from the DSH CLI entry')
}

export function resolveDshHome(env = process.env, home = homedir()) {
  const configured = typeof env.DSH_HOME === 'string' ? env.DSH_HOME.trim() : ''
  return resolve(configured || join(home, '.dsh'))
}

export function legacyArchiveWorkspacePath(dshHome = resolveDshHome()) {
  return join(dshHome, 'workspaces', 'archived')
}

function requestHeader(req, name) {
  const value = req.headers?.[name]
  if (Array.isArray(value)) return value[0]
  return typeof value === 'string' ? value : undefined
}

function assertTrustedMutationRequest(req) {
  const fetchSite = requestHeader(req, 'sec-fetch-site')
  const origin = requestHeader(req, 'origin')
  const host = requestHeader(req, 'host')
  let sameOrigin = fetchSite === undefined || fetchSite === 'same-origin'
  if (origin !== undefined) {
    try {
      const parsed = new URL(origin)
      sameOrigin = sameOrigin
        && host !== undefined
        && (parsed.protocol === 'http:' || parsed.protocol === 'https:')
        && parsed.host === host
    } catch {
      sameOrigin = false
    }
  }
  if (!sameOrigin || requestHeader(req, CLIENT_HEADER) !== '1') {
    throw new ArchiveDeleteError('forbidden-client', '归档修改请求未通过同源客户端校验', 403)
  }
}

function sendJson(res, status, value) {
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  })
  res.end(body)
}

async function readJsonBody(req, maxBytes = 32 * 1024) {
  const contentType = requestHeader(req, 'content-type') ?? ''
  if (!/^application\/json(?:\s*;|$)/iu.test(contentType)) {
    throw new ArchiveDeleteError('invalid-content-type', '请求必须使用 application/json', 415)
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > maxBytes) throw new ArchiveDeleteError('request-too-large', '请求内容过大', 413)
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('JSON root must be an object')
    }
    return value
  } catch (error) {
    throw new ArchiveDeleteError('invalid-json', '请求不是有效 JSON 对象', 400, { cause: error })
  }
}

export async function removeLegacyArchiveWorkspace(registry, options = {}) {
  const expectedTitle = options.title || LEGACY_ARCHIVE_WORKSPACE_TITLE
  const configuredPath = resolve(options.path || legacyArchiveWorkspacePath())
  const resolveRealpath = options.realpath || realpath
  let canonicalPath = configuredPath
  try {
    canonicalPath = await resolveRealpath(configuredPath)
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }

  const workspace = registry.list().find(item =>
    item.title === expectedTitle
      && (item.path === canonicalPath || item.path === configuredPath))
  if (workspace === undefined) return { removed: false, path: canonicalPath }
  if (!Array.isArray(workspace.sessionIds)
    || workspace.sessionIds.some(id => typeof id !== 'string' || id.trim() === '')) {
    throw new Error('legacy archive Workspace has an unsupported sessionIds shape')
  }
  if (workspace.sessionIds.length > 0) {
    return { removed: false, retained: true, workspaceId: workspace.id, path: workspace.path }
  }

  const removed = await registry.delete(workspace.id)
  return { removed, workspaceId: workspace.id, path: workspace.path }
}

function registerRoutes(ctx, snapshot, services) {
  const { deletionService, deletionUnavailable, restorationService, restorationUnavailable } = services
  const recoveryRestoreError = () => new ArchiveRestoreError(
    'deletion-recovery-required',
    '永久删除恢复日志需要人工检查，处理完成并重启 dsh web 后才能恢复聊天。',
    503
  )
  const deletionQuarantined = () => deletionService?.status().quarantined === true

  function currentSnapshot() {
    if (!deletionQuarantined()) return snapshot
    return {
      ...snapshot,
      deletionSupported: false,
      deletionCode: 'archive-delete-quarantined',
      deletionUnavailable: '永久删除已进入 quarantine；请人工检查恢复日志后重启 dsh web。',
      sessionQuiescenceSupported: false,
      restorationSupported: false,
      restorationCode: 'deletion-recovery-required',
      restorationUnavailable: recoveryRestoreError().message
    }
  }
  const statusRoute = {
    kind: 'exact',
    path: STATUS_PATH,
    auth: 'required',
    handler: (req, res) => {
      if (req.method !== 'GET') {
        sendJson(res, 405, { ok: false, error: 'method not allowed' })
        return
      }
      sendJson(res, 200, currentSnapshot())
    }
  }
  const deleteRoute = {
    kind: 'exact',
    path: DELETE_PATH,
    auth: 'required',
    handler: (req, res) => {
      void (async () => {
        assertTrustedMutationRequest(req)
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, code: 'method-not-allowed', error: 'method not allowed' })
          return
        }
        if (deletionService === undefined) throw deletionUnavailable
        const body = await readJsonBody(req)
        const result = await deletionService.delete(body.sessionId)
        sendJson(res, 200, { ok: true, ...result })
      })().catch((error) => {
        if (error instanceof ArchiveDeleteError) {
          sendJson(res, error.status, { ok: false, code: error.code, error: error.message })
          return
        }
        ctx.logger?.error?.(`${PLUGIN_NAME}: deletion failed: ${String(error)}`)
        sendJson(res, 500, {
          ok: false,
          code: 'archive-delete-incomplete',
          error: '永久删除未完成；恢复日志已保留，请重启 dsh web 后重试。'
        })
      })
    }
  }
  const restoreRoute = {
    kind: 'exact',
    path: RESTORE_PATH,
    auth: 'required',
    handler: (req, res) => {
      void (async () => {
        assertTrustedMutationRequest(req)
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, code: 'method-not-allowed', error: 'method not allowed' })
          return
        }
        if (deletionQuarantined()) throw recoveryRestoreError()
        if (restorationService === undefined) throw restorationUnavailable
        const body = await readJsonBody(req)
        const result = await restorationService.restore(body.sessionId)
        sendJson(res, 200, { ok: true, ...result })
      })().catch((error) => {
        if (error instanceof ArchiveRestoreError || error instanceof ArchiveDeleteError) {
          sendJson(res, error.status, { ok: false, code: error.code, error: error.message })
          return
        }
        ctx.logger?.error?.(`${PLUGIN_NAME}: restoration failed: ${String(error)}`)
        sendJson(res, 500, {
          ok: false,
          code: 'archive-restore-incomplete',
          error: '恢复归档聊天失败；请刷新页面后重试。'
        })
      })
    }
  }

  ctx.inject(['webServer'], (webContext) => {
    webContext.effect(function* () {
      yield webContext.webServer.register(statusRoute)
      yield webContext.webServer.register(deleteRoute)
      yield webContext.webServer.register(restoreRoute)
    }, `${PLUGIN_NAME}: HTTP routes`)
  })
}

export const inject = [
  'workspaceRegistry',
  'sessionPersistence',
  'sessions',
  'agents',
  'storageDomain'
]

/**
 * 判断一次「取消归档」是否必须被拒绝。
 *
 * 0.2.2-rc.2 的 `WorkspaceRegistry.unarchiveSession()` 会在写 state 之前分发
 * `workspace/session-unarchiving`（parallel）：任一监听器抛错都会保留归档状态。
 * 本插件用它覆盖 **DSH 原生恢复入口**（侧边栏 / 搜索结果里的恢复）——那些入口
 * 不经过插件的串行队列，删除事务进行中从原生入口恢复会与删除竞争同一批文件。
 *
 * 判定只读删除服务的状态，不做任何副作用；返回空串表示放行。
 * @param deletionService - `createArchiveDeletionService()` 的实例，或 undefined
 * @returns 拒绝原因；空串 = 放行
 */
export function unarchiveBlockReason(deletionService) {
  const status = typeof deletionService?.status === 'function' ? deletionService.status() : {}
  if (status?.quarantined === true) {
    return '永久删除恢复日志需要人工检查，暂不能恢复聊天；处理完成并重启 dsh web 后再试。'
  }
  if (status?.pending === true) {
    return '有永久删除事务正在进行，等它完成后再恢复聊天。'
  }
  return ''
}

export function createArchiveMutationCoordinator() {
  let tail = Promise.resolve()
  return function runExclusive(operation) {
    const result = tail.then(operation)
    tail = result.then(() => undefined, () => undefined)
    return result
  }
}

export async function applyCompatibleRuntime(ctx, compatibility = classifyDshVersion(undefined)) {
  const dshHome = resolveDshHome()
  const legacyWorkspace = await removeLegacyArchiveWorkspace(ctx.workspaceRegistry, {
    path: legacyArchiveWorkspacePath(dshHome)
  })
  const runArchiveMutation = createArchiveMutationCoordinator()

  let deletionService
  let deletionUnavailable
  let candidate
  try {
    candidate = createArchiveDeletionService(ctx, { dshHome, runExclusive: runArchiveMutation })
    await candidate.initialize()
    deletionService = candidate
    ctx.effect(
      () => () => deletionService.dispose(),
      `${PLUGIN_NAME}: deletion transaction guard`
    )
  } catch (error) {
    candidate?.disable()
    deletionUnavailable = error instanceof ArchiveDeleteError
      ? error
      : new ArchiveDeleteError(
          'deletion-recovery-required',
          '永久删除恢复需要人工检查；归档管理功能仍可使用。',
          503,
          { cause: error }
        )
    ctx.logger?.warn?.(`${PLUGIN_NAME}: deletion unavailable: ${String(error)}`)
  }

  let restorationService
  let restorationUnavailable
  if (candidate !== undefined && deletionService === undefined) {
    restorationUnavailable = new ArchiveRestoreError(
      'deletion-recovery-required',
      '永久删除恢复日志需要人工检查，处理完成并重启 dsh web 后才能恢复聊天。',
      503
    )
  } else {
    try {
      restorationService = createArchiveRestorationService(ctx.workspaceRegistry, { runExclusive: runArchiveMutation })
      ctx.effect(
        () => () => restorationService.dispose(),
        `${PLUGIN_NAME}: restoration transaction guard`
      )
    } catch (error) {
      restorationUnavailable = error instanceof ArchiveRestoreError
        ? error
        : new ArchiveRestoreError(
            'unsupported-runtime',
            '当前 DSH 不支持恢复归档聊天。',
            501,
            { cause: error }
          )
      ctx.logger?.warn?.(`${PLUGIN_NAME}: restoration unavailable: ${String(error)}`)
    }
  }

  // 覆盖 DSH 原生恢复入口：删除事务进行中或 quarantine 时，在 registry 层面拒绝取消归档。
  // 插件自己的恢复路径走共享串行队列，删除完成后 `pending` 已复位，因此不会被误伤。
  // `on` 按能力探测：宿主 ctx 一定有，但纯逻辑测试桩可能不提供。
  if (typeof ctx.on === 'function') {
    ctx.on('workspace/session-unarchiving', () => {
      const reason = unarchiveBlockReason(deletionService)
      if (reason !== '') throw new Error(reason)
    })
  }

  registerRoutes(ctx, {
    ok: true,
    workspaceProjection: false,
    legacyWorkspaceRemoved: legacyWorkspace.removed,
    deletionSupported: deletionService !== undefined,
    sessionQuiescenceSupported: deletionService?.status().quiescenceSupported === true,
    restorationSupported: restorationService !== undefined,
    // Version facts are diagnostics only: they never gate a capability. The
    // browser shows them, and `features` documents what this DSH can offer.
    dshVersion: compatibility.normalized ?? null,
    dshVersionVerified: compatibility.verified === true,
    dshCompatibilityRange: DSH_COMPATIBILITY_RANGE,
    ...(deletionUnavailable === undefined
      ? {}
      : { deletionCode: deletionUnavailable.code, deletionUnavailable: deletionUnavailable.message }),
    ...(restorationUnavailable === undefined
      ? {}
      : {
          restorationCode: restorationUnavailable.code,
          restorationUnavailable: restorationUnavailable.message
        })
  }, {
    deletionService,
    deletionUnavailable,
    restorationService,
    restorationUnavailable
  })

  if (legacyWorkspace.removed) {
    ctx.logger?.info?.(`${PLUGIN_NAME}: removed legacy archive Workspace registration at ${legacyWorkspace.path}`)
  } else if (legacyWorkspace.retained) {
    ctx.logger?.warn?.(`${PLUGIN_NAME}: retained non-empty legacy archive Workspace at ${legacyWorkspace.path}`)
  }
  ctx.logger?.info?.(`${PLUGIN_NAME}: Settings archive manager ready`)
}

export async function applyForVersion(ctx, version) {
  const compatibility = classifyDshVersion(version)
  if (!compatibility.supported) {
    ctx.logger?.warn?.(
      `${PLUGIN_NAME}: DSH ${compatibility.normalized ?? String(version)} is outside ${DSH_COMPATIBILITY_RANGE}; plugin remains inert`
    )
    return
  }
  if (!compatibility.verified) {
    ctx.logger?.warn?.(
      `${PLUGIN_NAME}: DSH ${compatibility.normalized} is inside ${DSH_COMPATIBILITY_RANGE} but is not individually verified; capability checks remain authoritative`
    )
  }
  return applyCompatibleRuntime(ctx, compatibility)
}

export async function applyForEntry(ctx, entryPath) {
  let manifest
  try {
    manifest = await readDshPackage(entryPath)
  } catch (error) {
    ctx.logger?.error?.(`${PLUGIN_NAME}: cannot verify the running DSH package; plugin remains inert: ${String(error)}`)
    return
  }
  return applyForVersion(ctx, manifest.version)
}

export async function apply(ctx) {
  return applyForEntry(ctx, process.argv[1])
}

export default {
  name: PLUGIN_NAME,
  inject,
  apply
}
