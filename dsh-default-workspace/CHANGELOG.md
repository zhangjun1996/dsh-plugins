# 变更记录

本文件记录本项目的所有重要变更。

## [0.6.0] - 2026-12-15

### 变更

- **跨到 `0.3.0` 发布线**：兼容线从 `>=0.2.3-alpha.2 <0.2.4` 整体换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`；`0.2.3` 及更早版本留在 `0.5.x`，范围外继续 inert。
- 契约复核：`dsh-workspace`/`dsh-api-workspace-controller`/`dsh-atomic-write` 代码逐字未变，`workspaceRegistry`、`uiWorkspace.startSession(workspaceId, { clearPreviousDraft: false })`、`sidebar.footer.action` 槽仍在；业务代码未改。单测 19/19。

## [0.5.0] - 2026-11-26

### 变更

- **跨到 `0.2.3` 发布线**：兼容线从 `>=0.2.2-alpha.2 <0.2.3` 整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`；`0.2.2` 及更早版本留在 `0.4.x`，范围外继续 inert。
- **适配 0.2.3 的路由鉴权**：`connection.requestRejection()` 已删除，`/dsh-default-workspace/status` 改为显式 `auth: 'required'`、不再注入 `connection`，由壳层在 handler 之前完成鉴权。
- 四处同源声明与测试断言同步到新发布线。

## [0.4.0] - 2026-11-05

### 变更

- **跨到 `0.2.2` 发布线**：兼容线从 `>=0.2.1-alpha.2 <0.2.2` 整体换成 `>=0.2.2-alpha.2 <0.2.3`，逐版本核对 `0.2.2-alpha.2`；随后在 `0.2.2-rc.1` 上完成同线例行复核（`dsh-workspace` / `dsh-api-workspace-controller` 的 `startSession`、`rename` / `delete` / `insertBefore` / `unarchiveSession` 与 sidebar slot 均未变）。**这条线不再支持 `0.2.1` 及更早的 DSH**，旧线用户请留在 `0.3.x`；范围外保持 inert。
- 把 `0.2.2-rc.1` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 插件文档四处同源），安装该 prerelease 时不再提示「未逐版本核对」。
- **业务代码一行未改**：本版只有兼容线、验证清单与文档同步。

## [0.3.1] - 2026-10-20

### 变更

- 把 `0.2.1-rc.2` 加入逐版本验证清单：`dshCompatibility.verifiedVersions`、`lib/index.js` 的 `VERIFIED_DSH_VERSIONS`、`install.sh` 的 `DSH_VERIFIED_VERSIONS` 与文档四处同源，安装这个 prerelease 时不再打「未逐版本核对」警告。**业务代码与兼容范围（`>=0.2.1-alpha.2 <0.2.2`）均未变**，纯清单与文档同步。

## [0.3.0] - 2026-10-10

### 变更

- **跨到 `0.2.1` 发布线**：兼容线从 `>=0.2.0-rc.2 <0.2.1` 整体换成 `>=0.2.1-alpha.2 <0.2.2`，逐版本核对 `0.2.1-alpha.2`。**这条线不再支持 0.2.0 及更早的 DSH**——还在 0.2.0 上的话请留在 0.2.0 版本；插件在范围外保持 inert（不建受管 Workspace、不改任何标题与顺序、不注册状态接口），不会带病运行。
- 版本门由发布线与下界常量派生（`0.2.1` + `alpha.2`）：`0.2.1-alpha.0`/`alpha.1` 与整条 0.2.0 线都判为不支持，`0.2.1` 正式版与更高的 beta/rc 在门内。
- **适配 0.2.1 的 `uiWorkspace.startSession` 语义变化**：核心把单参数调用改成「总是新建一个空白会话」，只有 `{ clearPreviousDraft: false }` 才复用已有空白会话。「新建通用会话」入口因此补上这个参数，继续维持「已存在空白会话则直接复用」的行为（0.2.0 上多余参数被忽略，行为不变）。
- 0.2.1-alpha.2 上的其余契约面已逐项复核：`dsh-workspace`、`dsh-api-workspace-controller`、`dsh-client-ui-sidebar` 的挂载点、`requestRejection` 与 `register()` 均逐字相同。

## [0.2.0] - 2026-10-01

### 变更

- **跨到 `0.2.0` 发布线**：兼容线从 `>=0.1.7-alpha.1 <0.1.8` 整体换成 `>=0.2.0-rc.2 <0.2.1`，逐版本核对 `0.2.0-rc.2`。**这条线不再支持 0.1.7 及更早的 DSH**——还在 0.1.7 上的话请留在 0.1.4 版本；插件在范围外保持 inert（不建受管 Workspace、不改任何标题与顺序、不注册状态接口），不会带病运行。
- 版本门改为从发布线与下界常量派生：跨线只改常量与清单，判定逻辑不动。下界是 prerelease 时按档位优先级比较，因此 `0.2.0-rc.1`、`0.2.0-beta.*`、`0.2.0-alpha.*` 都判为不支持，`0.2.0` 正式版判为支持。
- 0.2.0-rc.2 上的契约面已逐项复核并实测：`dsh-workspace` 逐字相同，客户端 `workspaces` Controller 的补丁目标与 `sidebar.footer.action` 挂载点都没变，**功能本身没有变化**。

## [0.1.4] - 2026-09-28

### 变更

- **逐版本核对推进到 `0.1.7-rc.2`**：逐包内容比对确认 `dsh-workspace` 的 `initializeDefault(resolveDirectory)` 签名变了（返回值由 `{path,title}` 改为目录字符串），但本插件不调用它，只把它作为 `coreDefaultWorkspace` 能力探测如实报出，因此不受影响；`create`/`createCanonical` 与客户端 `workspaces` Controller 的补丁目标 `rename`/`delete`/`insertBefore` 都还在，`sidebar.footer.action` 仍由 `dsh-client-ui-sidebar` 声明。rc.2 新增的公开模块 `@deepseek-ai/dsh-api-workspace-controller/default-workspace`（核心首次使用的默认工作区）与本插件的受管「通用会话」不是同一个目录，分工说明不变。`0.1.7-rc.2` 因此进入逐版本验证清单，安装脚本不再对该版本打告警。

## [0.1.3] - 2026-09-22

### 变更

- **兼容线移到 `>=0.1.7-alpha.1 <0.1.8`**（`0.1.7-alpha.1` 已逐版本核对）：`package.json`、`engines.dsh`、`install.sh` 版本门与 `lib/index.js` 四处同源更新，范围外保持 inert。
- **图标名适配 0.1.7 的改名**（数字档位 → 字重档位）：按能力取用（`iconOf()` 候选序列），壳层自己的「新建会话」按钮在宽栏用 `IconNewChatOutlineMedium`、窄栏用 `IconNewChatOutlineRegular`，本插件跟随同一档位。
- **与核心新增的「默认工作区」划清分工**：0.1.7 核心在「工作区列表与会话历史都为空」时会自动建一个标题「默认工作区」的工作区（无重命名/删除保护、无独立入口）。插件仍负责受管的「通用会话」（固定目录、置顶、方法级保护、独立新建入口），并在 `/dsh-default-workspace/status` 的 `?debug=1` 里报告核心是否具备该能力（`coreDefaultWorkspace`），便于排查"两个默认工作区"。

## [0.1.2] - 2026-09-17

### 文档

- 全部文档改为纯中文，不再维护中英双语。
- `README.md` 收敛为「功能 → 要求 → 安装与卸载 → 使用 → 注意事项」，只描述当前行为。
- 安装入口改为官方命令 `dsh plugin --profile web add/remove dsh-default-workspace`；`./install.sh` 明确为源码 `link:` 开发路线。兼容说明中的发布线常量由 `0.1.6` 更正为 `0.1.7`。

## [0.1.1] - 2026-09-17

首个公开发布到 npm registry 的版本。

### 兼容性

- 在官方新增的 `package.json#engines.dsh` 字段第二次声明 DSH 兼容范围，并在 manifest 测试中守卫它与 `dshCompatibility.range` 同源。
- 针对 DSH `0.1.6-alpha.1` 重新核对 Workspace registry 与 entity、Web 认证、客户端 Workspace controller、`uiWorkspace.startSession`、`sidebar.footer.action` 与 UI primitives 契约：registry 只新增了 `unarchiveSession`，侧边栏与 workspace header 的 DOM 未变。兼容线下移到 `>=0.1.6-alpha.1 <0.1.7`，仅 `0.1.6-alpha.1` 逐版本验证。
- 兼容线收窄为 `>=0.1.5-alpha.1 <0.1.6`，仅 `0.1.5-alpha.1` 逐版本验证；确认显式 `uiWorkspace.startSession(workspaceId)`、Workspace 保护、首位固定与 wide/rail 底部布局不需要行为分叉。

### 变更

- 本地安装脚本在改动目标 DSH profile 之前先运行完整的 `publish:check` 发布闸门。

### 修复

- 注入的样式表补打 `data-plugin="dsh-default-workspace"`。DSH 会把未打标签的 `<style>` 认领给下一个物化的客户端 bundle，而热更新只删除 `style[data-plugin=<id>]`：未打标签的样式可能被交给别的插件随后被删除，或在升级后残留，表现为侧边栏入口一直沿用上一代 bundle 的规则，直到手动刷新才恢复。

## [0.1.0] - 本地候选

### 新增

- 为项目无关的会话提供受管 Workspace `$DSH_HOME/workspaces/default`，标题为 `通用会话`。
- 侧边栏底部的「新建通用会话」入口，走 DSH 原生的显式 Workspace 新建流程，并带可见的忙碌与重试状态。
- 分组视图首位固定，同时保留 DSH 标准的混排单列表。
- Host 与浏览器两侧对改名、删除、排序操作的保护。
- 可摘除的 Workspace interceptor dispatcher，注册顺序或移除顺序下清理都不越权。
- 官方 DSH profile bundle 元数据与浏览器客户端图元数据。
- 通过官方 profile manager 的本地 link 与准确 tarball 分发流程。
- Node.js 20/22 CI、语法与行为检查、manifest 断言，以及精确的七文件打包白名单。

### 变更

- 未公开的本地候选由 `dsh-recent-chats` 更名为 `dsh-default-workspace`。
- 把已存在的受管 Workspace 由「最近聊天」原地改名为「通用会话」，路径、ID、成员关系、日志与 cwd 全部保留；同路径上的其他自定义标题改为 fail closed，不再被覆盖。
- 移除此前对无参数 `startSession()` 的重定向，恢复 DSH 原生全局「新会话」行为。
- 清理时精确恢复安装前的 property descriptor，包括删除继承自 prototype 的实例 wrapper，避免遮蔽后续的 prototype HMR。

### 兼容性

- 支持已验证的 DeepSeek Harness Web 发布线 `>=0.1.2-alpha.3 <0.1.3`，其中 alpha.3 与 alpha.4 逐版本验证。
- 会话导航使用 `uiWorkspace`，Workspace 状态与变更保留给纯 `workspaces` Controller。
- 该发布线未向独立客户端插件开放行级 Workspace capabilities，因此标准菜单与拖动态可能仍然可见，但相应操作会被拒绝。

### 数据保留

- 卸载只移除 profile 依赖与可逆运行时策略，受管目录、Workspace 注册和历史会话保留。
