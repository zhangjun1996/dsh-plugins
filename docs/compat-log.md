# 插件兼容性检查 — 历史与证据

> 本文件是**历史档案**，不是指令。根 `AGENTS.md` 只保留「怎么做」（分级判据、固定动作、汇报格式、当前归属），每一轮的**结论、证据、踩坑**记在这里。
> 需要回顾某一轮做了什么、为什么这么判断、哪些结论已经被实测证伪时读它；执行一次例行的「检查插件的兼容性」**不需要**读它。
> 记录按时间倒序。新的一轮写完后，请只把**跨轮有效的规则**提炼进根 `AGENTS.md`，其余留在本文件。
> 2026-10-08 起两个未发布插件改名（`dsh-mcp-manager` → `dsh-mcp-console`、`dsh-default-overrides` → `dsh-default-tuner`，见 E1）。**早于该日期的段落已按新名同步替换**，所以它们描述改名前的状态时可能读起来自相矛盾（如「包名被第三方占用」说的一定是**旧名**）——遇到这类句子请对着 E1 的对照表回读。
> 2026-11-09 起 `dsh-mcp-console` 又改名为 `dsh-mcp-workbench`（见 E3）；**本轮之前的记录保留当时的名字 `dsh-mcp-console`**，不再回改。

## 目录

| 轮次 | 版本 | 结论 |
|---|---|---|
| V7（2026-12-15，弃用 + 清理） | 不涉及版本 | 用户要求把 `dsh-default-tuner` 也标记为弃用：README/AGENTS/CHANGELOG、根 `AGENTS.md` 与 `docs/compat-check.md` 同步，`install-all.sh` / `uninstall-all.sh` 的 `DEPRECATED_PLUGINS` 加入它。并从 `~/.dsh/profiles/web/cordis.patch.yml` 删除因卸载 `dsh-mcp-workbench` 而失效的顶层条目，`--dump-config` 不再报 `patch: entry not found`。 |
| V6（2026-12-15，弃用） | 不涉及版本 | 用户要求把 `dsh-mobile-compat` 也弃用：官方 DSH 已自带移动端适配，停更、不发布；`dsh-mcp-workbench` 与 `dsh-mobile-compat` 列入默认跳过名单（更新/兼容性核对/发版），`install-all.sh` / `uninstall-all.sh` 用 `DEPRECATED_PLUGINS` 跳过二者并在汇总里报跳过数；README/AGENTS/CHANGELOG 与根 `AGENTS.md` 规则同步。 |
| V5（2026-12-15，发布） | `0.3.0-rc.1` | 8 个插件按跨线 minor 发布到 0.3.0 线（auto-load-history 0.7.0 / chat-archive-manager 0.7.0 / default-tuner 0.6.0 / default-workspace 0.6.0 / extra-context 0.8.0 / local-plugin-manager 0.8.0 / sticky-user-bubble 0.8.0 / workspace-running-indicator 0.3.0）；逐包核对 registry 版本、SLSA provenance、GitHub Release 与 tag 命名空间通过。`dsh-mcp-workbench` 因官方 `dsh-client-ui-connectors` 内置 MCP 管理而弃用（不发布、已从本机 profile 移除）。 |
| V4（2026-12-15，收尾） | `0.3.0-rc.1`（重启后） | 真实宿主复核：9 个插件行全 `active`、6 条 status 路由 200、启动图 114 条含 9 个包。`sessionProjections.stateOf(session,'titleInput')` 弃用原因查清（状态迁 `ctx.sessionData`，旧方法为同一状态单元的兼容垫片）；`dsh-default-tuner` 改读 `session.readonlyView().getState('titleInput')` 并补 2 条单测（57/57）。今天 10:00 定时任务未读提醒缺失查明：turn 于 10:00:39 结束在**旧门** Host（插件当时 skipped），10:53 重启后 `SessionStatusService` 的内存 reading 记录清空 → `completionUnread=false`；隔离真实数据探针 `mark(unread)` 后收起工作区出现 `data-dsh-workspace-state="done"`、展开会话行 `data-state="done"`，非插件冲突。**未提交、未发版** |
| V3（2026-12-14，跨线） | `0.2.3-alpha.4 → 0.3.0-rc.1` | 9 个已装插件整体换到 `>=0.3.0-alpha.1 <0.3.1`。逐包规范化 diff（374 个共享包，364 个有差异）+ 升级指南两节复核后，**所有插件的业务代码零改动**：会话分页 API、`config-editor`、`settings`、`session-title`、JSONL 持久化、`AgentRegistry`/`detachEntered`、`mcp-manager`、聊天/会话面板 DOM 标记与 `--dsh-chat-flow-gap` 全部仍在。只改版本门（range/发布线/下界/验证清单四处同源 + 测试断言）、LPM 的 `dsh-atomic-write` 依赖升线与文档。离线网 9 包全绿（40/82/55/19/81/48/47/34/26），图标 234 个无漂移、四个导航图标六项全过；隔离宿主启动图 114 条含全部 9 个插件、combo bundle 全 200、6 条 status 路由全 200（归档三能力 `true`）、GUI 28/28、0 控制台报错。**未提交、未发版** |
| V2（2026-12-08，缺陷修复） | `0.2.3-alpha.3 → 0.2.3-alpha.4` | 用户报告归档聊天不能删除。定位：`0.2.2` 的 `JsonlSessionPersistence` 实例字段 `name = "session-persistence-jsonl"` 在 `0.2.3` 被移除，`persistence.name` 回到服务键 `sessionPersistence`；`dsh-chat-archive-manager` 的删除能力形状校验仍按旧后端标签判定，于是 `deletionSupported:false`（`unsupported-persistence`）、页面删除按钮从 `0.2.3-alpha.2` 起一直禁用。修复：双标签兼容 + 单测夹具改用运行时真实值；隔离宿主实测 status 三能力全 `true`、真实归档会话删除 200（目录/trash/journal/registry 全清）、恢复 200（文件保留）。单测 82/82、打包 9 文件。已发布 `0.6.1`（三项判据通过） |
| V1（2026-12-02，例行） | `0.2.3-alpha.2 → 0.2.3-alpha.3` | 同线 prerelease 核对：更新日志 33 项、25+13 个契约包逐文件比对；离线网 457 项单测、220 图标无漂移、四个导航图标六项全过；隔离宿主 100 条启动图、5 个插件分区/图标正常、吸顶气泡 y=92 与会话面板让位正常、0 控制台报错。**修好图标提取工具**（primitives 改动态 client bundle）并把 alpha.3 加入 9 个插件的验证清单；`dsh-default-tuner` 增加官方分区图标。已提交 `79e9796`、未发版 |
| U3（2026-12-01，功能新增） | `0.2.3-alpha.2` | `dsh-sticky-user-bubble` 增加设置 → 通用总开关（默认开启）：关闭后不渲染 layer/host、不绑定 Session/Chat、不注册测量监听；偏好存 `localStorage` 并跨标签页同步。单测 34/34、打包 8 文件；隔离宿主 + 无头 Chrome 实测开关前/关闭/恢复三态与 0 控制台报错。发布 `0.7.0`（三项核对通过） |
| U2（2026-11-26，遮挡修复） | `0.2.3-alpha.2` | 用户报告会话面板被吸顶气泡遮挡。定位：面板是 0.2.3 新增的 `aside[data-session-panel]`（`docked`/`overlay`），`overlay` 形态在会话内容层，吸顶气泡在 `shell.overlay`（z-index 20）必然盖住它；1180×713 实测相交 2520px²。修复在 `dsh-sticky-user-bubble`：相交时左移到面板左侧（8px 间隙，不越正文列左边界），放不下则隐藏，面板关闭恢复；`docked` 不触发。隔离宿主实测 1512/1180/900 三档 + 四档滚动位置全过，单测 30/30。已提交 `cec51b4`、发布 `0.6.0`（三项核对通过） |
| U1（2026-11-26，跨线升级） | `0.2.2 → 0.2.3-alpha.2` | 9 个已装插件逐条换线到 `>=0.2.3-alpha.2 <0.2.4`：版本门/四处同源、`connection.requestRejection()`→路由 `auth:'required'`（6 个宿主插件）、`uiSession.sessionStatus` 独立服务（running-indicator）、`dsh-atomic-write` 依赖升线（local-plugin-manager）。逐个 `publish:check` 全绿（77/19/40/26/54/48/28/81/47）；隔离宿主启动图含全部 9 个插件，6 条 status 路由带 cookie 全 200、无 cookie 401。**未提交、未发版**；真机 GUI（sticky 几何 / archive 删除恢复 / mcp 交互）与发版 bump 待用户检查 |
| N2（2026-11-26，跨线侦察） | `0.2.2-rc.2 → 0.2.3-alpha.2` | 运行版本越线：9 个插件自身门判 unsupported、host 半体 inert，但平台门按「预发布参与范围比较」判 compatible，9 个 client bundle 仍进启动图（**半装配**）。`0.2.2-rc.2→rc.5` 只 23 包变化、够不着契约；`rc.5→0.2.3-alpha.2` 329 包变化、新增 16、移除 5。0.2.3 删掉 `connection.requestRejection()`、样式认领改 `meta().stylesheets`、移除两个 settings-plugins 客户端包。**跨线需逐插件重做契约**；退回 npm `latest`（`0.2.2-rc.5`）仍是线内选择 |
| R2（2026-11-09，首发） | `0.2.2` 线 | `dsh-mcp-workbench@0.1.0`（改名后首发）与 `dsh-workspace-running-indicator@0.1.0` 首发：占位 `0.0.1` → `npm trust` 配 trusted publisher → tag 触发 OIDC。三项判据逐包通过（registry / SLSA provenance / GitHub Release），tag 命名空间一致（71/71） |
| E3（2026-11-09，改名） | 不涉及版本 | `dsh-mcp-console` → `dsh-mcp-workbench`：旧名被第三方 `dakuo` 的 `0.1.11` 占用，发布前必须改名；新名 `npm view` 实测 `E404`。八处落点全改，内部短前缀 `dmc` → `dmw`（顺带修掉与 `dsh-mobile-compat` 的 `.dmc-*` 撞前缀），目录 `git mv`。闸门：`publish:check` 104/104 + 打包 12 文件、图标重建无漂移、导航图标六项全过 |
| R1（2026-11-05，发布） | `0.2.2` 线首发 | 7 个已上架插件从 `0.2.1` 线跨到 `>=0.2.2-alpha.2 <0.2.3` 并发布（6 个 `0.4.0`、`local-plugin-manager` `0.5.0`）：registry、SLSA provenance、GitHub Release 三项逐包核对通过；`dsh-workspace-running-indicator` 闸门全绿但首发被 npm 登录/trusted publisher 阻塞，`dsh-mcp-console` 因撞名未包含 |
| N1（2026-11-05，例行） | `0.2.2-alpha.2 → 0.2.2-rc.1` | 同线 prerelease 例行核对（alpha→rc 是通道提升，**不跨线**）。194 个契约相关包逐文件比对（先抹版本号）：126 个逐字相同，68 个有差异，逐项判定后**没有一处够得着插件契约**。值得记的三处 API 变化：`entry.fiber` 起改为存 `registry.plugin()` 返回的 wrapper（`Object.create(fiber)`，属性读不变、身份比较失效）、`fiber.store` → `committed`/`provisions`、`dsh-settings.configure()` 把 owner 归一成 `owner.ctx.fiber`。**rc.1 起设置分区图标改由 `settings.section.icon` 槽渲染并包进 `span.navIcon[aria-hidden=true]`**，四个导航图标插件为此专门复核。离线网全绿（10 插件 497 项单测、图标 194 个无漂移、四个图标补丁六项全过），隔离宿主（3971）9 装 1 拒、启动图 82 条含全部 9 个插件、6 条 status 路由 200、设置面板 5 个分区顺序正确、0 控制台报错。9 个插件的四处声明补上 `0.2.2-rc.1`；`dsh-mobile-compat` 仍在 `0.2.0` 线门外，只记录不动 |
| M2（2026-10-29，L3 跨线） | `0.2.1-rc.2 → 0.2.2-alpha.2` | `dsh-mcp-console` 换到 `>=0.2.2-alpha.2 <0.2.3`。逐包 diff：`dsh-mcp-client` 只有 resources 能力判定的 15 行、Config/导出不变；`cordis` 只新增 `fiber.rawConfig/resolveConfig/effectiveConfig`；`ctx.loader.import`、`loader/volatile-update`、`ctx.tools.view()`、`entry.fiber.config` 都还在；设置类客户端包除 locale 外逐字相同。隔离宿主（3915）+ 真机 GUI **52/52**（导入、凭据、增删改、20 工具浮层与滚动、停用/删除、手写行未被触碰）。**实测抓到一个真实鉴权缺口**：`webCtx.get('connection')` 在 0.2.2 上返回 undefined（服务 fiber 尚未 active），`/status` 无 cookie 也回 200；改为把 `connection` 作为 `inject` 依赖并 fail closed（401），`gui-flow.mjs` 补会话 cookie 换取 |
| M1（2026-10-29，L2 跨线） | `0.2.1-rc.2 → 0.2.2-alpha.2` | `dsh-default-tuner` 换到 `>=0.2.2-alpha.2 <0.2.3`。逐包 diff：`dsh-config-editor` 只把 `waterfall + resolveConfig` 换成 `fiber.resolveConfig()`（公开 API 不变）；`dsh-session-title` 的 Config / `refresh()` 不变，投影注册改成 `Service.init` 里 await 并保留 handle，`stateOf(session,key)` 标 deprecated 但旧路径可用；`dsh-base` 的 `session-title-llm` / `session-title` 默认值与实验 bundle 的替代条目逐字未变。隔离宿主（3914）：`/status` 401→200、8 个输入框全可用、占位符 `4096/4096/60000/5/10/80/5/40`、写入与 `--dump-config` 一致、reset 逐字节一致；装实验 session-titles bundle 后 `activeId=optional-session-title-all-prompts` / `followed=true` / `maxOutputTokens=64`，GUI 0 报错 |

| K1（2026-10-28，跨线） | `0.2.1-rc.3 → 0.2.2-alpha.2` | 用户指定 6 个插件（`auto-load-history` / `chat-archive-manager` / `default-workspace` / `extra-context` / `local-plugin-manager` / `sticky-user-bubble`）整体换到 `>=0.2.2-alpha.2 <0.2.3`。逐包规范化 diff + 0.2.2 隔离宿主 + 真实 GUI：6 个插件的 Host 路由/状态、boot graph、设置分区与导航图标全部正常，长会话自动补齐 200→4356 行、吸顶气泡 `state=ready`，0 控制台报错；业务代码一字未改，只修版本门、测试/文档、`dsh-atomic-write` 依赖与图标提取工具（0.2.2 改成 sprite） |
| J6（2026-10-19，L2 实跑） | `0.2.1-rc.2` | `dsh-auto-load-history` 补上实跑（隔离宿主 3911 + headless Chrome 155/CDP 9391）：补齐到 `hasMore === false`（773→70510px / 4350 行，4.2–4.6s）、总开关关后回到默认分页（30s 稳在 200 行）、开关再开无需刷新即补齐，三项判据全过、控制台 0 报错。**顺带量出并修掉一个真实缺陷**：锚点补偿晚两帧，首个 prepend 会把读者位置推开 19173px 并保持 29–31ms（3/3 命中）；改成「落地当帧先补一次 + 随后两帧复验」后跨度 0.5px、偏差帧 0，帧间隔无退化 |
| J5（2026-10-19，收尾） | `0.2.1-rc.2` | 把 J1 遗留的「5 个插件尚未把 rc.2 列入验证清单」补齐：`auto-load-history` / `default-tuner` / `default-workspace` / `extra-context` / `local-plugin-manager` 的四处声明（`package.json`、lib 的 `VERIFIED_DSH_VERSIONS`、`install.sh`、插件文档）全部加上 `0.2.1-rc.2`，测试里的硬编码断言同步。**不采信 J1 的历史结论**：每个插件点名的契约符号重新在全仓探针一遍，再逐个写进各自 `AGENTS.md` 的新 rc.2 小节。五个插件 `classifyDshVersion('0.2.1-rc.2')` 由 `{supported:true, verified:false}` 变为 `verified:true`（启动时不再打「未逐条核对」警告），`evaluatePluginCompatibility()` 全返回 `undefined`，`publish:check` 全绿（37/54/19/75/47）。**业务代码一字未改，未提交、未发版** |
| J4（2026-10-19，修正） | 不涉及版本 | 修掉 J1 查出的两处 `settings.section` order 并列（**违反根 `AGENTS.md`「同一 slot 不复用同一档」**）：五个插件改成 100/110/120/130/140 连续分配（`extra-context` 100 / `local-plugin-manager` 110 / `default-tuner` 120 / `mcp-console` 130 / `chat-archive-manager` 140，后者的 `NAV_ICON_ORDER` 跟随），测试里的硬编码断言与文档同步；五个插件 `publish:check` 全绿。**改动触及 5 个 `client.js`，必须在用户机器生效就得按 minor 发版——发版待用户授权** |
| J3（2026-10-19，L3 专项） | `0.2.1-rc.2` | 两个带**不可逆 / 高耦合**契约的 L3 插件在 rc.2 上**实跑**（J1 只做了离线核对）：`dsh-chat-archive-manager` 隔离宿主 **轮次 A 38/38 + 轮次 B 20/20**（真实 rename 失败注入 → 冷启动 quarantine → 人工清理 → 功能恢复的完整闭环；目录 inode 全程未变、trash 未被清、journal 未被改写）；`dsh-mcp-console` 宿主侧 **22/22**（动态挂载 / 工具发现 / dispose + 凭据链闭环 + 明文 0 次入载荷 + 手写行未被触碰）+ 真机 GUI **52/52**。**一个真实失败点已定位并修复**：`gui-flow.mjs` 打开设置写的 `click('button','设置')` 假设入口常驻页面上，而它实际在**账号菜单**里（未展开时 DOM 里根本不存在）；逐包核对 `settings-account` 的菜单项实现，alpha.2 与 rc.2 **逐字相同**，故这**不是 rc.2 回归**，而是脚本一直存在的兼容缺口——补「先直接点、点不到再展开菜单」兜底后 52/52 全过。两插件业务代码**零改动** |
| J2（2026-10-19，L3 专项） | `0.2.1-rc.2` | L3 插件 `dsh-sticky-user-bubble` 承接 J1 的「建议真机复核」：在**四档视口（320×568 / 390×844 / 900×900 / 1024×768）× 两种场景（多附件气泡 / `@` 引用 token 气泡）**下重测六个几何常量，全部与 `0.2.1-alpha.2` **逐数一致、抖动 0**（出现边界 76 / 阅读线 92 / 让位清距 16 / push 上限 102 / `clip-path = inset(push−16)` / 折叠高 86 / 展开高 `incomingTop−16−92` / seat 限高）、控制台 0 error；rc.2 的 `conversation.user.text` 链式槽位只改变首帧渲染时机，**未移动任何 owner 层级**，无需修复。顺带查实注入会话的三个必要做法（同改 `spliced` 与 `user/message` 事件；按 header+批次分帧而非整包重压；清 `session_projcache`） |
| J1（2026-10-19，例行） | `0.2.1-alpha.2 → 0.2.1-rc.2` | 同线内 prerelease 例行核对（**不跨线、不改源码、刷新了图标快照**）。alpha→rc 是通道提升不是换线，但 82 个契约包版本整体上抬，逐包规范化 diff 后**三处实质变化**：① `dsh-app-boot` 把 `evaluatePluginCompatibility` 从「只查 peerDependencies」改成「`engines.dsh` 优先且单方面决定」——**不满足时进 `skippedBundles`（跳过）而非阻断启动**，别误判成启动拦截；② 用户气泡文本投影整体重构：primitives 的 `projectUserText` 被删除，改成 `conversation.user.text` 链式槽位 + `UserTextRun`/`ReferenceChip`（跨 7 个包，alpha.2 中出现 0 次），但**最终 DOM 与 CSS 与 alpha.2 一致**（只多一层不产生 DOM 的 React 槽位），`data-ref-chip`+`title` 保留；③ `dsh-api-workspace-controller` 的 `follow()` 变 async generator 并加 `remoteAccess` 过滤与 `replace` 帧。离线网全绿：9 插件 468 项单测、图标无漂移、4 个导航图标插件六项全过、9 个 `publish:check` 全过。**未做任何插件代码改动**；`dsh-mobile-compat` 按用户决定只记录（仍在门外 inert）。顺带查出两处**既有** order 并列违规 |
| I1（2026-10-10，发布审计） | `0.2.1-alpha.2` | 8 个已发布包换线后的独立收口校验：四处同源、458 项单测、图标网、8 个 `publish:check`、registry/provenance、`npm ci` 锁一致性全过；真实运行态由「路由 404」变「401/200」证明 8 个宿主半体都活了。**修掉 `release.yml` 一个看不见的 bug**（创建 Release 用 `github.ref_name` 而非校验过的 tag，手动派发时会产出 `main` 这种分支名 tag），并清理两个发布流程残骸 |
| B8（2026-10-10） | `0.2.1-alpha.2` | L3 插件 `dsh-chat-archive-manager` 换到 `>=0.2.1-alpha.2 <0.2.2`：296 个包两版逐文件 sha256 比对，删除事务路径上「逐字相同」与「改了但够不着」两类都逐行有证据（`dsh-agent-loop` 的 factory dispose 只把 `scope.dispose()` 挪进独立 `try/catch`；`dsh-session-persistence-jsonl` 的 4 个 hunk 只包装返回值 / 新增附加键；`dsh-workspace`+`dsh-agent`+`dsh-session-format*`+`dsh-session-persistence` 整包逐字相同）；隔离宿主**基线 5 + 轮次 A 68 + 轮次 B 65 全过**（含中途中断与可恢复性闭环）；`publish:check` 78 项 + tarball 9 文件全绿 |
| B7（2026-10-10） | `0.2.1-alpha.2` | L3 插件 `dsh-sticky-user-bubble` 换到 `>=0.2.1-alpha.2 <0.2.2`：chat 包 11.5k 行 diff 逐行分类为「位置搬移 + CSS 4 处无值级几何变化 + opt-in 折行动画」；六个几何常量在隔离宿主上重新量出且与 0.2.0 全线一致（含 push 上限 102 与候选交接帧）；业务代码一字未改 |
| G2（2026-10-10） | `0.2.1-alpha.2` | L3 插件 `dsh-mcp-console` 换到 `>=0.2.1-alpha.2 <0.2.2`：**「契约面逐字相同」这句话要拆开说**——`dsh-mcp-client` 的 `lib/index.js` 与 5 个 `.d.ts` 同哈希（835 行），但它运行时依赖的 `@modelcontextprotocol/client` 由 `2.0.0` 升到 **`2.2.0`**（这条用实测覆盖：动态挂载/工具发现/dispose 全通）；隔离宿主上单测 104/104、真机 GUI **52/52 连跑两轮**、鉴权/CSRF 12/12、volatile→对账、幂等、凭据链闭环，明文 0 次入载荷 |
| H1（2026-10-10） | `0.2.1-alpha.2` | L2 两个插件 `dsh-auto-load-history` + `dsh-default-tuner` 换到 `>=0.2.1-alpha.2 <0.2.2`：28 个契约包两版逐文件 sha256 比对（new 侧与运行安装全树逐字一致）；`configEditor`/`eventSource`/`register()`/锚点标记等契约面全部成立；唯一实质修复是官方默认值漂移（`maxOutputTokens` 64→4096）与随之的两处文案；隔离宿主上 DDT 的 `/status` 由 404 变 401→200（ALH 无 Host 路由，另证） |
| G1（2026-10-10） | `0.2.1-alpha.2` | L2 插件 `dsh-local-plugin-manager` 换到 `>=0.2.1-alpha.2 <0.2.2`：三处新结构（官方 `dependencySpec()`、`dsh-app-boot` 的运行时替换校验放宽、`dsh-hmr` 的 `package.json` 缓存失效）逐行有证据；业务逻辑只改了读侧 `link:` 记录形态归一；新增端到端脚本，隔离宿主上跑通「设置页摘除一个 `link:` 插件 → 官方插件页装回」**24 项全过** |
| F1（2026-10-10） | `0.2.1-alpha.2` | L1 两个插件 `dsh-default-workspace` + `dsh-extra-context` 整体换到 `>=0.2.1-alpha.2 <0.2.2`（换线不是放宽上界）；逐包 diff 后契约面只有 `uiWorkspace.startSession` 变了（单参数=总是新建空白会话），已按 `{clearPreviousDraft:false}` 保住复用语义；换线前两条 `/status` 404、换线后 200 |
| E1（2026-10-08，改名） | `0.2.0-rc.2` | 两个未发布插件在 npm 上撞名，整体改名：`dsh-mcp-manager` → `dsh-mcp-console`、`dsh-default-overrides` → `dsh-default-tuner`（新名同日实测未被占用）；包名/条目 id/bundle 注册名/设置条目 id/路由与头名/内部前缀/文档同步，**功能与版本号未动**，两包 `publish:check` 全绿；本机 web profile 已切到新名 |
| D1（2026-10-01） | `0.2.0-rc.2` | L2 插件 `dsh-default-tuner` 跨线完成（工作区最后一个停在旧线的插件）：契约面逐项有证据、门常量照基准形状改成从常量派生、13 档矩阵 + 四处同源全过；隔离宿主实测「范围外零注册（两种形态）」与「门内可写 profile 补丁」；顺带证伪了一条假守卫（文档腿 `includes` 判据）与一条错误取证方式（靠 cordis 日志） |
| C1（2026-10-01，收口） | `0.2.0-rc.2` | 全仓一致性收口：9 个插件的四处声明逐字核对完毕、门常量形状统一、离线网全绿、7 个已发布包的 registry/provenance/GitHub Release 三件事复核通过；`dsh-default-tuner` 明确留在 0.1.7 线（跨线另立一轮），两个被占用的包名写清阻塞 |
| B6（2026-10-01） | `0.2.0-rc.2` | L3 插件 `dsh-mobile-compat` 跨线完成：业务代码一字未改，全尺寸矩阵（9 档视口）在隔离宿主上全绿；顺带实测出「合成 PointerEvent 测不出真实触摸语义」与「下界从 alpha 换成 rc 时旧判定会静默放行」 |
| B5（2026-10-01） | `0.2.0-rc.2` | L3 插件 `dsh-chat-archive-manager` 跨线完成：本轮真正改动的两个包逐行核对为「不在删除事务路径上」，隔离宿主 61+39 项全过（含中途中断与可恢复性闭环） |
| B4（2026-10-01） | `0.2.0-rc.2` | L3 插件 `dsh-sticky-user-bubble` 跨线完成：六个几何常量在隔离宿主上重新量出且与 0.1.7 全线一致；顺带实测出「版本门盖不住纯客户端插件的浏览器半体」 |
| B3（2026-10-01） | `0.2.0-rc.2` | L3 插件 `dsh-mcp-console` 跨线完成：业务代码一字未改，GUI 52/52 两轮 + 凭据/对账链路实测 |
| B2（2026-10-01） | `0.2.0-rc.2` | L2 两个插件跨线完成：契约逐行有证据、隔离宿主端到端跑通 |
| B1（2026-10-01） | `0.2.0-rc.2` | L1 两个插件跨线完成，已实机验证 |
| A1–A3（2026-10-01） | `0.1.7-rc.2 → 0.2.0-rc.2` | 只做侦察 + 补一个缺失的版本门 |
| 例行（2026-09-28） | `0.1.7-alpha.2 → 0.1.7-rc.2` | L1 两个插件推进；L2/L3 交接 |

---

## V3：9 个插件跨到 `0.3.0` 线（2026-12-14）

**背景**：用户升级到 `0.3.0-rc.1` 后 9 个已装插件全部被版本门挡在门外（`plugin_manager` 报 `incompatible-version`，`engines.dsh` 仍是 `>=0.2.3-alpha.2 <0.2.4`）。这是跨发布线，不是线内例行：按规则重新读源码与实时契约。

**侦察**：

- 运行 `0.3.0-rc.1`；基线用 `npm install @deepseek-ai/dsh@0.2.3-alpha.4` 装到 `/tmp/dsh-compat-030/base`（archive-manager 已核对 alpha.4，其余插件止于 alpha.3，用 alpha.4 一次覆盖两个 delta）。
- 规范化 diff（抹掉版本号后按文件 sha256 比较）：374 个共享包中 **364 个有差异**、新增 15、移除 7（`dsh-environment*` → `dsh-exec-host*` 改名、新增 `dsh-working-directory-context`/`dsh-app-cast` 等）。
- 升级指南只有 `v0.2.3-alpha.4` 与 `v0.3.0-alpha.1` 两节；与本工作区相关的是 `sessionPanelActivities` 改名、投影状态迁到 `ctx.sessionData`、`cachedPredecessorTitle` 移除、agent 创建迁到 `ctx.agents`、exec-host 改名——9 个插件都**没有**使用这些被移除的名字（逐个全仓探针 0 命中）。

**逐包契约核对（与本工作区相关的结论）**：

| 包 | 变化 | 判定 |
|---|---|---|
| `dsh-workspace` / `dsh-api-workspace-controller` / `dsh-atomic-write` / `dsh-credentials` / `dsh-mcp-client` / `dsh-client-ui-settings` / `dsh-client-ui-slots` | 只有 `package.json`（或 sourcemap） | 逐字未变，插件契约不受影响 |
| `dsh-api-session-controller` | `handleRemoved(boolean)`（`removed` 可复位）、transient chunk 不再标脏、`getProjections`/`getProjectionsFromCache` 替代旧读门面 | `loadOlder`/`consumeOlder`/`loadThrough`/`historyLoadStatus`/`SessionSnapshot` 形状未变；ALH 的分页状态机不读 `removed` 翻转 |
| `dsh-session-projection` | 状态迁入 `sessionData`，`ProjectionSnapshot` 增 `meta`/`error` | `stateOf(session, key)` 仍在但 **deprecated**（tuner 每次调用打一条警告，功能正确） |
| `dsh-config-editor` | 新增「按 home patch 目标写入」 | `configuration()`/`edit()` 签名与语义不变；本机 home patch 只 insert 一条 `mcp-client`，tuner 的写入目标仍是 profile patch |
| `dsh-session-title` | `get()` 改读新的 host-only `titleSnapshot` 投影 | 返回形状未变；`titleInput` 键、`maxInputBytes` 与超限报错文本逐字未变 |
| `dsh-settings` / `dsh-system-prompt` / `dsh-llm` / `dsh-compaction-basic` | 注释、volatile persona、typert 产物 | extra-context 的 `section()`、`describe/configure`、`llm/stream` waterfall 仍成立 |
| `dsh-agent` / `dsh-session-store` | 注释与内部改动 | `AgentRegistry`、`detachEntered`（含 archive-manager 的结构化访问）仍在 |
| `dsh-session-persistence-jsonl` | header 校验新增 `origin: 'rewind'` | 删除事务读取的字段/标签/`locate`/`stat` 未变 |
| `dsh-mcp-manager` / `dsh-api-remotes` | 只有 typert 产物 / 客户端产物 | `Config.servers`、`watch`/`probe`/`restart`、`mcpManager` 命名空间仍在 |
| `dsh-client-ui-chat` / `session-panel` / `conversation` / `layout` / `sidebar` / `session-status` | 集中在 TurnNavigator、Markdown、面板活动区、输入编辑器 | 静态复核：`[data-conversation-scroll]`、`[data-composer-seat]`、`data-chat-anchor-key`、`aside[data-session-panel]`、`shell.overlay`、`sidebar.workspaces`、`uiSession.sessionStatus` 与 `--dsh-chat-flow-gap`（4/12/16）全部在位 |
| `dsh-app-boot` / `dsh-hmr` / `dsh-host-webserver` / `dsh-client-modules` | README/package.json；`client-modules` 只改 commit 常量 | LPM 的 profile/Loader 契约与插件路由不受影响 |

**改动**：

- 9 个插件：`DSH_COMPATIBILITY_RANGE` → `>=0.3.0-alpha.1 <0.3.1`，`DSH_RELEASE_LINE` → `0.3.0`，`DSH_RELEASE_FLOOR` → `{ channel: 'alpha', sequence: 1 }`；`VERIFIED_DSH_VERSIONS` 收窄为 `['0.3.0-rc.1']`（旧线版本已不在门内，继续留在清单里会被 manifest 同源断言判成「lib 不认」）。`package.json#dshCompatibility.range`/`engines.dsh`、`install.sh` 五个常量、插件文档逐字同源；测试里的版本矩阵与硬编码断言同步。
- `dsh-local-plugin-manager`：运行时依赖 `@deepseek-ai/dsh-atomic-write` 从 `~0.2.3-alpha.2` 升到 `~0.3.0-rc.1`，`npm install` 同步 `package-lock.json`（解析到 `0.3.0-rc.2`）。
- **业务代码零改动**：没有任何插件需要改 `lib/` 或 `client.js` 的逻辑。

**验证（全部本轮实跑）**：

- 单测：alh 40/40、archive 82/82、tuner 55/55、workspace 19/19、extra-context 81/81、LPM 48/48、mcp-workbench 47/47、sticky 34/34、running-indicator 26/26；9 个 `npm run publish:check` 全过。
- 图标：`tools/dsh-icons/build.js` 重建 234 个图标（Medium 117 / Regular 117），`check.js` 无漂移且工作区插件导入全部存在；四个导航图标补丁 `verify-nav-icon.js --measure` 六项全过。
- 隔离宿主（`DSH_HOME=/tmp/dsh-030/home`，profile 用 symlink 共享，`--port 0` → 57020，验证后停止）：启动图 114 条含全部 9 个插件的 client bundle（`url`/`rev`/`inject` 齐全），9 条 combo bundle 全 200；`/status` 逐包 200——workspace `ok`、extra-context `writable:true`、tuner `available:true`、archive `deletionSupported`/`sessionQuiescenceSupported`/`restorationSupported` 全 `true` 且 `dshVersionVerified:true`、mcp-workbench `runtime:'ready'`、LPM `available:true`；日志里没有 `disabling profile plugin` / `skipping profile bundle`。
- 无头 Chrome GUI：28/28——9 个插件样式全部注入、侧边栏「新建通用会话」入口、设置面板能打开、5 个插件分区与 `settings.section.icon`（9 个槽 + 三个官方槽标记）齐全、5 个分区内容真实渲染、通用设置里两行插件项在位、0 控制台报错。最初两条红是脚本断言文案过时（分区文案实际是「总开关」「会话标题命名模型」），不是产品回归。

**已知噪声与覆盖缺口**：

- `dsh-default-tuner` 读标题输入字节用的 `sessionProjections.stateOf(session, 'titleInput')` 在 0.3.0 已 deprecated（按 key 每注册表只警告一次）。**2026-12-15 已在 V4 迁到 `session.readonlyView().getState('titleInput')` 并补测**。
- 未覆盖（留待真机）：sticky 的六项几何（隔离 HOME 无会话）、archive 的永久删除/恢复事务（无归档数据）、mcp-workbench 的真实端点连接/探测、LPM 的摘除→装回、default-workspace 的点击建会话、running-indicator 的三态显示。
- `dsh-mobile-compat` 仍在上一线，未动。

**未提交、未发版**：registry 上仍是旧线版本；换线后的源码要发版才进用户机器（跨线按 minor）。

## V4：重启后真实宿主复核、`stateOf` 弃用迁移与定时任务未读提醒排查（2026-12-15）

**运行版本** `0.3.0-rc.1`；真实 Host `127.0.0.1:3080`（PID 62988，2026-12-15 10:53:04 启动，用户重启）。

### 1. 重启后真实宿主复核

- `plugin_manager list_plugins`（offset 230 起）：9 个插件行全是 `enabled:true` / `fiberPhase:'active'`（总 285 行，比重启前多 9 行）。
- 用 `~/.dsh/.credentials.yaml` 里 `client-connection/browser-session` 的 secret，按 `dsh-host-authentication-token` 的 v1 cookie 算法签了一个只读浏览器 cookie（只发 GET）：根页 200；6 条 status 路由全 200——workspace `ok`、extra-context `writable:true`、tuner `available:true`、archive 三能力 `true` + `dshVersionVerified:true`、mcp-workbench `runtime:'ready'`、LPM `available:true`。
- 启动图 114 条，9 个插件 bundle 全在（id/url/inject 齐全）。

### 2. `sessionProjections.stateOf(session, key)` 为什么被弃用

- 来源：`docs/upgrade-guide/v0.2.3-alpha.4/session-state-map`。0.3.0 起注册的 Session 状态（含 `titleInput`）由 `ctx.sessionData` 持有：`ctx.sessionData.register(def)` 返回可 await 的 handle（`handle.stateOf(session)`），只读视图 `ReadonlySessionData.getState(key)` / `getStates()` 返回 `{ value, meta, error? }`。
- 投影注册表只保留 view / 推送 / snapshot。`stateOf(session, key)` 留作兼容垫片：内部读 `session.readonlyView().getState(key)`——**同一份状态单元，没有重复计算、返回值一致**；按 key 每个注册表只打一次 deprecation 警告。官方建议改读「已 await 的注册 handle」或「拥有该状态的域服务」。
- 迁移：`dsh-default-tuner` 的 `readSessionInputBytes` 改为 `session.readonlyView().getState('titleInput')`，对 `meta.error` / 视图抛错 / key 未注册 fail closed 返回 `undefined`；导出该函数并补 2 条单测（57/57）。隔离真实数据宿主探针：`registered:true, stateVersion:3, metaError:false`，宿主日志 0 条 deprecation 警告。

### 3. 今天 10:00 定时任务为什么没看到未读提醒

- 时间线（均来自 `~/.dsh` 数据与进程启动时间）：定时任务 `schedule-1202c73c-…` 于 10:00:01 投递到 `session-97ededf3-…`，turn 44 于 **10:00:39** 结束（`turn/end`）。当时在跑的是旧 Host PID 30449（Dec 14 18:17 启动）——它加载的是改门前的版本门，9 个插件（含 `dsh-workspace-running-indicator`）当时都是 skipped。10:53:04 用户重启出 PID 62988，才加载到已换线的插件；10:54:00 该会话日志被追加 `session/end-seed`（会话被打开/恢复的标记）。
- 官方机制：`dsh-client-ui-session-status/src/index.ts` 的 `SessionStatusService` 把 reading 记录（`completedTurn/readTurn/manualUnread`）放在**进程内存**的 `Map`，`Service.init` 注释写明「History recorded before this service started is read: only a turn that ends while it runs can raise a reminder」。重启清空记录 → 客户端 `completionUnread = record !== undefined && (manualUnread || completedTurn > readTurn)` 对新进程里的会话为 false。该包从 0.2.3-alpha.4 到 0.3.0 只改了一条注释，行为不是本轮引入的。
- **排除插件冲突**：隔离 `DSH_HOME` 拷贝真实 `sessions`/`storages`，经 `--patch` 注入探针调用 `ctx.sessionStatus.mark(任务会话, {type:'unread'})`。收起「通用会话」行 → 插件指示器 `span[data-dsh-workspace-state="done"][data-state="done"]` 出现；展开 → 官方会话行 `data-state="done"`（「未读」）。说明 `uiSession.sessionStatus` 动态注入、状态映射与 DOM 同步在 0.3.0 + 9 插件全开时都正常。
- 结论：**不是插件冲突**。错过提醒 = 「任务完成时插件尚未激活（旧门）+ 随后重启清掉了 DSH 内存里的未读记录」叠加。重启后下一个定时任务若 Host 不再重启，`turn/end` 会照常置 `completedTurn`，收起的工作区行会显示「已完成待查看」。
- 迁移 `dsh-default-tuner/lib/index.js` 属 Host 改动，需用户再重启一次才在真实 Host 生效（本轮不代用户重启）。

### 4. 本轮改动

- `dsh-default-tuner/lib/index.js`（`readSessionInputBytes` 迁离弃用 API 并导出）、`test/retitle.test.js`（+2 条：57/57）、`AGENTS.md`（补记）。
- `dsh-workspace-running-indicator/AGENTS.md`（补录 done 态隔离实测）。
- 本文 V3 的「已知噪声」改为指向本轮迁移。
- **未提交、未发版**。

## V5：0.3.0 线 8 个插件发布 + `dsh-mcp-workbench` 弃用（2026-12-15）

**发布**：8 个插件按跨线 minor 升版并发布（`dsh-auto-load-history@0.7.0`、`dsh-chat-archive-manager@0.7.0`、`dsh-default-tuner@0.6.0`、`dsh-default-workspace@0.6.0`、`dsh-extra-context@0.8.0`、`dsh-local-plugin-manager@0.8.0`、`dsh-sticky-user-bubble@0.8.0`、`dsh-workspace-running-indicator@0.3.0`）：每个插件一个 `feat(<scope>): 跨到 0.3.0 发布线` 提交（含 package.json 版本、CHANGELOG、文档与测试），再由 `chore(icons)`、`docs(compat)` 提交收尾；推送 main 与 8 个 `dsh-<插件>-v<版本>` tag。

**工作流触发**：tag push 没有产生 Release run（GitHub 侧未看到 tag 触发的运行），改用 `gh workflow run release.yml -f tag=<tag>`；由于 `workflow_dispatch` 都落在 `github.ref=main` 的同一 concurrency 组，批量派发只会保留最后一个 pending、其余被 cancelled——改为**逐个派发并等它完成**，8 个 run 全部 success（首批被取消的 6 个是重复派发，无副作用）。

**逐包核对（三项判据）**：

| 包 | registry | provenance | GitHub Release |
|---|---|---|---|
| `dsh-auto-load-history@0.7.0` | 0.7.0 | SLSA v1 | `dsh-auto-load-history-v0.7.0` |
| `dsh-chat-archive-manager@0.7.0` | 0.7.0 | SLSA v1 | `dsh-chat-archive-manager-v0.7.0` |
| `dsh-default-tuner@0.6.0` | 0.6.0 | SLSA v1 | `dsh-default-tuner-v0.6.0` |
| `dsh-default-workspace@0.6.0` | 0.6.0 | SLSA v1 | `dsh-default-workspace-v0.6.0` |
| `dsh-extra-context@0.8.0` | 0.8.0 | SLSA v1 | `dsh-extra-context-v0.8.0` |
| `dsh-local-plugin-manager@0.8.0` | 0.8.0 | SLSA v1 | `dsh-local-plugin-manager-v0.8.0` |
| `dsh-sticky-user-bubble@0.8.0` | 0.8.0 | SLSA v1 | `dsh-sticky-user-bubble-v0.8.0` |
| `dsh-workspace-running-indicator@0.3.0` | 0.3.0 | SLSA v1 | `dsh-workspace-running-indicator-v0.3.0` |

- tag 命名空间：本地与远端 `git tag` 集合一致，无非 `<插件名>-v<版本>` 形状的 tag。

**`dsh-mcp-workbench` 弃用**：0.3.0 的官方 `@deepseek-ai/dsh-client-ui-connectors`（插件页「连接器」标签，web profile 已启用）已内置自定义 MCP 服务器管理：列出组合内所有 MCP 行、增删改、启停、测试连接（`probe`）、`${credential:...}` 凭据、OAuth 账号、从 Codex / Claude Code 导入——覆盖本插件的核心功能（本插件仅多"手动重启"等少量差异）。处理：不再发布 0.3.0 线版本（registry 停在 0.3.0，仍是旧线门，不会匹配 0.3.0）；仓库内 README/AGENTS/CHANGELOG 标注弃用；根 AGENTS 索引标弃用；`install-all.sh` 跳过它；已用 `dsh plugin --profile web remove dsh-mcp-workbench` 从本机 profile 移除（需重启 `dsh web` 生效）。

## V6：弃用 `dsh-mobile-compat`，两个弃用插件移出默认流程（2026-12-15）

- **用户要求**：把 `dsh-mobile-compat` 也弃用；未来更新和兼容性处理默认跳过 `dsh-mcp-workbench` 与 `dsh-mobile-compat`，除非用户明确要求更新它们；安装/卸载脚本也跳过这二者。
- **文档**：`dsh-mobile-compat` 的 README/AGENTS/CHANGELOG 顶部加弃用说明；根 `AGENTS.md` 的插件索引与版本规则补"已弃用插件默认跳过（用户规则）"条目；`docs/compat-check.md` 归属表把 `dsh-mobile-compat` 标为已弃用并写明默认跳过。
- **脚本**：`install-all.sh` 与 `uninstall-all.sh` 都有 `DEPRECATED_PLUGINS=(dsh-mcp-workbench dsh-mobile-compat)` + `is_deprecated()`，循环中跳过并计数，汇总多一行 `跳过（已弃用）: N`；`total == 0 && skipped == 0` 才报"未找到安装/卸载脚本"。用临时假插件目录验证：只有非弃用插件被执行，两个弃用插件被跳过。单个插件目录里的 `install.sh` / `uninstall.sh` 不改（显式调用仍可用）。
- **未发布、未提交（等用户授权提交/推送）**。

## V7：弃用 `dsh-default-tuner`，清理失效的 profile 补丁（2026-12-15）

- **用户要求**：把 `dsh-default-tuner` 也标记为弃用；检查并直接去掉因卸载插件而留在配置文件中、已不生效的条目。本机 `dsh-default-tuner` 已在此前经插件管理器的卸载操作移出 web profile（`package.json` 的依赖与 bundles 里都已无它）。
- **弃用同步**：`dsh-default-tuner` 的 README/AGENTS/CHANGELOG 顶部加弃用说明；根 `AGENTS.md` 的索引、「已弃用插件默认跳过」规则与版本规则加入它；`docs/compat-check.md` 归属表改为已弃用；`install-all.sh` / `uninstall-all.sh` 的 `DEPRECATED_PLUGINS` 加入 `dsh-default-tuner`。
- **失效配置清理**：`dsh --profile web --dump-config` 在改动前只报一条 `patch: entry "dsh-mcp-workbench" not found`；已从 `~/.dsh/profiles/web/cordis.patch.yml` 删除顶层条目 `- id: dsh-mcp-workbench`（`disabled:false` + `config: enabled:true, servers:[]`）。其余 17 个顶层 id 都能在组合中找到；`dsh-default-tuner` 管理的条目在补丁里没有任何残留覆盖。`headless` profile 的补丁无失效条目；`desktop` profile 由 Electron 独占无法 `--dump-config`，只读核对其补丁的有效条目 `llm-pi-ai`；home patch 的 `rea-mcp` insert 仍在组合中。清理后 `--dump-config` 无 `patch: entry ... not found` 警告。
- **未发布、未提交**。

## 当前发布记录（截至 2026-12-15）

| 包 | 版本 | 发布线 |
|---|---|---|
| `dsh-auto-load-history` | `0.7.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线） |
| `dsh-chat-archive-manager` | `0.7.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线） |
| `dsh-default-tuner` | `0.6.0` | **已弃用（2026-12-15）**：按用户决定停更，不再维护/发布；registry 停在 `0.6.0` |
| `dsh-default-workspace` | `0.6.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线） |
| `dsh-extra-context` | `0.8.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线） |
| `dsh-local-plugin-manager` | `0.8.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线；依赖 dsh-atomic-write `~0.3.0-rc.1`） |
| `dsh-sticky-user-bubble` | `0.8.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线） |
| `dsh-workspace-running-indicator` | `0.3.0` | `>=0.3.0-alpha.1 <0.3.1`（2026-12-15 跨线） |
| `dsh-mcp-workbench` | `0.3.0` | **已弃用（2026-12-15）**：不再发布新版本；registry 停在旧线 `0.2.3` 版本，官方 `@deepseek-ai/dsh-client-ui-connectors` 已内置 MCP 管理 |
| `dsh-mobile-compat` | `0.5.1` | **已弃用（2026-12-15）**：不再维护/发布；默认跳过更新与兼容性处理 |

发版前用 `npm view <包名> version maintainers` 复核；上表是历史快照，不是长期真相。

## V2：`dsh-chat-archive-manager` 永久删除缺陷修复（2026-12-08）

**用户报告**：归档的对话现在不能删除；运行版本 `0.2.3-alpha.4`（最新 alpha）。

**定位**：先在真实 Host 上用 `client-connection` 凭据里的 secret 按壳层算法签发浏览器 cookie，`GET /dsh-chat-archive-manager/status` 得到 `deletionSupported:false`、`sessionQuiescenceSupported:false`、`deletionCode:"unsupported-persistence"`。再起隔离宿主（`DSH_HOME=/tmp/dsh-probe/home`、profile 用 symlink 共享、`--patch` 注入一个只读探针插件），逐项复刻 `assertDeletionRuntime()` 的检查：唯一失败项是 `persistence.name === 'session-persistence-jsonl'`，实际值为 `sessionPersistence`。

**根因**：`0.2.2` 的 `JsonlSessionPersistence` 有实例字段 `name = "session-persistence-jsonl"`（注释明写 "shadows Service.name without changing the service key"）；`0.2.3` 起该字段被移除，`persistence.name` 回到 `Service` 构造器写入的服务键 `sessionPersistence`。插件的形状校验写成只接受旧后端标签，于是 `0.2.3` 线上删除能力从 `alpha.2` 起一直 fail closed。V1 与 `0.2.3-alpha.2` 适配轮都没发现，是因为只核对了归档列表/设置分区与单测（夹具自己写的也是旧标签），没有跑 status 三能力与删除 E2E。

**修复**：`lib/archive-deletion.js` 用 `JSONL_BACKEND_LABELS` 同时接受 `session-persistence-jsonl`（0.2.2 形状）与 `sessionPersistence`（0.2.3 形状）；后端类型仍由 `JsonlSessionPersistence` 构造器名、`JsonlBackendTracker` 类型与全部字段/tracker 形状 fail closed。`test/archive-deletion.test.js` 夹具改用运行时真实值，新增「两种标签都通过、未知标签拒绝」用例。四处同源把 `0.2.3-alpha.4` 加入验证清单（`package.json` / `lib/index.js` / `install.sh` / 文档），测试里作为「未验证样本」的 alpha.4 改为 alpha.5。版本 `0.6.0 → 0.6.1`。

**运行时证据**（隔离宿主 `0.2.3-alpha.4`，`--port 0`）：

- `/status`：`deletionSupported:true`、`sessionQuiescenceSupported:true`、`restorationSupported:true`、`dshVersionVerified:true`。
- 冷归档会话永久删除：`POST /delete` 200；会话目录消失、trash 空、journal 复位为 `null`、`storages/workspace.json` 的 `archivedSessionIds` 与 Workspace `sessionIds` 同步清空。
- 恢复：`POST /restore` 200；会话文件保留、归档集合清空、Workspace 成员席位保留。
- `npm run publish:check`：82/82 单测 + 打包 9 文件。

**未覆盖**：live（本进程打开过）会话的 quiescence 删除路径未在真机重跑；形状探针 `sessionQuiescenceSupported:true` 已确认服务级与实例级契约成立。

**发布**：`0.6.1` 已按 tag 驱动 OIDC 发布（`dsh-chat-archive-manager-v0.6.1`），三项判据通过：registry 版本、`dist.attestations` 的 SLSA provenance、GitHub Release；本地与远端 tag 命名空间一致。

## V1：`0.2.3-alpha.3` 同线例行核对（2026-12-02）

**版本**：运行 `0.2.3-alpha.3`；上一验证版本 `0.2.3-alpha.2`；9 个插件线内核对（`dsh-mobile-compat` 仍在 `0.2.0` 线门外，只记录不动）。

**更新日志来源**：安装包 `docs/upgrade-guide/README.md` 的 `v0.2.3-alpha.2` 一节（按「离开的版本」分节，共 33 项）。与插件相关的重点是：list slot 行根、Factory 根、hoc children 出口、React 19、通用设置分组 slot、`ui-slots`/`ui-primitives`/`ui-dockkit` 改动态插件包、会话面板角标、bundle 行包选择。

**逐包 diff**（两版 npm pack，抹掉 `0.2.3-alpha.*` 后比对）：25 个契约包全部有改动；补查的 `dsh-api-session-controller`（31 文件）、`dsh-agent`（9）、`dsh-config-editor`（3）、`dsh-mcp-client`（19）、`dsh-session-persistence-jsonl`（5）、`dsh-client-ui-session-status`（4）也逐一判定。关键结论：

- `dsh-api-session-controller` 的 `loadOlder`/`consumeOlder`/`loadThrough`/`historyLoadStatus`/`hasMore`/`prependWindow` 探针命中数不变；`dsh-api-workspace-controller`、`dsh-session-title*`、`dsh-workspace`、`dsh-session-projection` 逐字相同。
- `dsh-config-editor.configuration()` 新增只读 `inserted`（附加），`edit()` 增加删除条目时的注释迁移；`dsh-base` 只改 `tool-fs` 的 `applyPatch` 默认与 `repeat-tool-reminder`，8 个会话标题默认值未动。
- `dsh-client-ui-session-status` 只改状态类型/读取，`uiSession.sessionStatus` 服务仍在；`dsh-agent` 只改 consumed-work/model-selection，`AgentRegistry`/`detachEntered` 仍在。
- `dsh-session-persistence-jsonl` 只把 header 的 `origin` 扩成 `'subagent' | 'side'`；`dsh-session-format` 只改类型。
- `dsh-mcp-manager` 新增 `server-row`/`entry`，`watch`/`probe`/`restart`/`Config.servers` 仍在；`dsh-mcp-client` 的 `callTool`/`listTools`/`resources`/`connect` 仍在。

**离线网**：

- 10 个插件 `npm test` 共 **457/457**（含 mobile-compat 26；default-tuner 新增 1 条图标槽守卫）。
- `tools/dsh-icons/build.js` 在 alpha.3 上**先炸了**：primitives 从壳层静态 seed 改成动态插件包，产物在 `dsh-client-ui-primitives/lib/client.js`。已改为优先读动态 bundle、保留壳层 seed 兜底；重建 **220 个图标**（Medium 110 / Regular 110）、0 未渲染；`check.js` 无漂移、工作区插件导入全部存在。
- 四个导航图标补丁 `verify-nav-icon.js --measure` 六项全过（extra-context 首次 Chrome 启动失败，重试通过）。

**隔离宿主 + 无头 Chrome**（`dsh --profile web --port 0 --no-open`，共享当前 profile 的 `link:` 源码）：

- 启动图 100 条；`ui-slots`/`ui-primitives`/`ui-dockkit` 均为 `immediately: true`。
- 设置页：5 个插件分区全部渲染，5 个分区图标（含新加的 default-tuner 滑块）都走官方 `settings.section.icon`；两个 `settings.general.item` 行仍在「常规」组且未重复；5 个分区 0 slot 错误、0 控制台报错。
- 吸顶气泡：滚动 300px 后副本 `state=ready`、top 92（与旧阅读线一致）；打开会话面板（overlay）后 `occlusion=hidden`、`visibility:hidden`。
- 工作区状态指示器：9 个 `workspace:` 行命中、样式注入；隔离宿主无进行中会话，0 指示器符合预期。
- list 行根/Factory 根/hoc children 只增加 `display:contents` 层，聊天 `[data-chat-anchor-key]` 行与会话滚动几何未变。

**本轮修改**：

- `tools/dsh-icons/build.js`：动态 primitives bundle 定位 + 导出表解析（`source.kind`），图标快照重建。
- 9 个线内插件：`0.2.3-alpha.3` 加入 `verifiedVersions` / lib / `install.sh` / 文档四处同源；测试里作为「未验证样本」的 alpha.3 改为 alpha.4。
- `dsh-default-tuner`：新增官方 `settings.section.icon` 滑块图标（能力探测，取不到时不注册），单测 55/55。
- 未改任何插件业务逻辑；已提交 `79e9796`、未发版。

**覆盖缺口（交接）**：

- `dsh-chat-archive-manager` 的永久删除/恢复事务未在真机重跑（L3，需用户数据）。
- `dsh-mcp-workbench` 的真实连接/探测/重启与 GUI 交互未重跑（L3）。
- `dsh-sticky-user-bubble` 的四档视口 × 两种场景六项几何只补了 756×469 + 面板让位（L3）。
- `dsh-default-workspace` 的独立入口点击、`dsh-local-plugin-manager` 的摘除→装回端到端未重跑（L1/L2，逻辑由单测覆盖）。
- `dsh-mobile-compat` 仍在 `0.2.0` 线门外，按既有决定不动。

## U3：`dsh-sticky-user-bubble` 设置 → 通用总开关（2026-12-01，`0.2.3-alpha.2`）

**需求**：为吸顶气泡增加可关闭的总开关，设置项放在设置 → 通用。

**实现**（`0.7.0`，纯客户端）：
- `client.js` 新增 `localStorage['dsh-sticky-user-bubble.enabled']`（默认 `true`，只有显式 `false/off/0` 才关闭），`storage` 事件跨标签页同步；localStorage 不可用或写入被拒时保留内存值。
- `settings.general.item` 注册 `id: dsh-sticky-user-bubble/preference`、`order: 120`、`locale: dsh-sticky-user-bubble`；控件用官方 `Switch`，行样式复刻通用行并以 `data-plugin` 标记样式表，随 `ctx.effect` 卸载。
- 关闭时 `shell.overlay` entry 返回 `null`（layer/host 不渲染），测量 effect 直接返回，不绑定 Session/Chat、不注册任何监听；重新打开后按当前滚动位置恢复。
- `package.json` 升到 `0.7.0`，`dsh.client.inject` 补 `@deepseek-ai/dsh-client-locale` 与 `@deepseek-ai/dsh-client-ui-settings-general`。

**验证**：
- `npm run publish:check`：单测 34/34、打包 8 文件（33839 bytes）。
- 隔离 DSH 0.2.3-alpha.2 宿主 + 无头 Chrome：启动图含本包与 locale/settings-general 依赖；默认开启时 layer/host 与 `style[data-plugin="dsh-sticky-user-bubble"]` 存在，0 控制台报错；`localStorage=false` 重载后 layer/host 消失、样式保留，改回 `true` 后恢复。
- 用户在真实 GUI（未重启 `dsh web`，仅刷新）看到设置 → 通用开关并通过开启/关闭验证——再次确认客户端 bundle 从 `link:` 源码实时读取，`dsh.client.inject` 元数据不改变运行中宿主的功能。
- 设置行依赖的 `settings.general.item`、官方 `Switch`、`locale.register` 与 `dsh-auto-load-history` 的同款实现逐项核对。

**发布**：`0.7.0` 于 2026-12-01 由 tag `dsh-sticky-user-bubble-v0.7.0`（commit `d949fc2`）经 OIDC 发布；registry 版本、SLSA provenance、GitHub Release 三项核对通过，tag 命名空间一致。


## U2：会话面板被吸顶气泡遮挡（2026-11-26，`0.2.3-alpha.2`）

**问题**：用户报告「会话页面右上角的会话状态图标，点击弹出/收起状态，但状态被气泡挡住」。气泡即 `dsh-sticky-user-bubble` 的吸顶用户气泡；「会话状态」是 0.2.3 的会话面板（标题栏 `conversation.session.header.utilities` 里的 flat-list 开关）。

**定位**：
- 面板结构 `aside[data-session-panel]`：`docked` 在正文右侧留白（`.EvIC1a_asideSlot`，`position:sticky; z-index:9`）；`overlay` 在宽度不足时浮在正文右上（`position:absolute`，宽 280–300px）。
- 吸顶副本在 `shell.overlay`（frame 层，z-index 20），与内容层浮层相比始终在上层；1180×713 下副本（x1006–1066, y92–134）与面板（x885–1165, y88–162）相交 2520px²，`elementFromPoint` 命中气泡（`zZGsja_bubble`）。
- 复现方式：隔离宿主（`dsh --profile web --port 0 --no-open`，共享当前 profile 的 `link:` 源码）+ 独立无头 Chrome（`--remote-debugging-port=63638`）+ CDP 脚本导航到带 token 的 URL，点开会话、滚到长用户消息、打开面板。

**修复**（`dsh-sticky-user-bubble` 0.6.0，纯客户端）：
- `applyPanelYield(host, clone, pin)`：用副本自然矩形（`hostRect.left + pin.left`、真实 top、当前宽高）与面板矩形判断相交；相交先算 `panelRect.left - cloneWidth - 8`，不小于 `[data-chat-flow].left` 就左移并记 `data-dsh-sticky-user-bubble-occlusion="shifted"`，否则 `visibility:hidden` + `occlusion="hidden"`；不相交恢复 `pin.left`/`visible` 并移除属性。
- `trackPanelMotion()`：每次测量比较面板矩形；面板 `getAnimations()` 有 running 时持续 `schedule(false)`，避免让位停在 0.16s 入场动画的中途（首版实测停在动画中途，左移多算了 8px）。
- `renderPinnedClone` 里把 `applyCloneOffset` 移到 `visibility:visible` 之后，让遮挡判定拥有最终决定权。

**验证**（隔离宿主 + 无头 Chrome 158，真实长会话 469 行）：
- 1512×726：面板 `docked`（x1197–1497），副本 x1097–1157 不重叠，`occlusion` 缺失、`ready`——dock 模式不误伤。
- 1180×713：面板 `overlay`（x885–1165），副本左移到 x317（间隙 8），`shifted`。
- 900×613：面板 `overlay`（x605–885），450px 宽副本无空间左移，`hidden`、`visibility:hidden`。
- 面板打开后滚动 0.15/0.35/0.55/0.75：264/450/60/60px 宽副本分别 `shifted`/`hidden`/`shifted`/`shifted`，稳定无抖动；关闭面板恢复；点击副本跳回生效；控制台 0 报错。
- 单测新增 2 条（左移/隐藏 + 恢复），`npm run publish:check` 30/30、打包 8 文件全过。

**发布**：`0.6.0` 于 2026-11-27 由 tag `dsh-sticky-user-bubble-v0.6.0` 经 OIDC 发布；registry 版本、SLSA provenance、GitHub Release 三项核对通过，tag 命名空间一致。客户端改动刷新页面即生效（`link:` 源码路线）。

## U1：把 9 个已装插件升到 `0.2.3` 线（2026-11-26）

用户要求「直接开始插件的跨线升级，按难易程度一个个来」。9 个已装插件（`dsh-mobile-compat` 未装、按既有决定不动）从 `>=0.2.2-alpha.2 <0.2.3` 整体换到 `>=0.2.3-alpha.2 <0.2.4`，每个包完成后再开始下一个。**只改工作区源码，未提交、未打 tag、未发版。**

### 统一改动

- 版本门五常量 / `package.json#dshCompatibility` + `engines.dsh` / `install.sh` 五常量 / 插件 AGENTS.md + README 兼容段，四处同源；各插件测试的矩阵与清单断言同步。
- 宿主路由：0.2.3 删除 `connection.requestRejection()` 且默认 `auth: 'required'`。6 个有路由的插件（extra-context / default-workspace / default-tuner / local-plugin-manager / chat-archive-manager / mcp-workbench）改为显式 `auth: 'required'`、移除 `connection` 注入与自建 401 分支；保留同源/固定客户端头/CSRF 校验。`chat-archive-manager` 启动时缺 `requestRejection` 的 throw 一并移除。
- 纯客户端插件（auto-load-history / sticky-user-bubble）只换门与声明；`workspace-running-indicator` 另把动态注入改成 `['uiSession', 'uiSession.sessionStatus']`（0.2.3 起是独立服务）。`local-plugin-manager` 的 `@deepseek-ai/dsh-atomic-write` 依赖升到 `~0.2.3-alpha.2` 并 `npm install` 同步 lockfile。
- 版本号按跨线 minor 预置（extra-context 0.6.0 / default-workspace 0.5.0 / auto-load-history 0.6.0 / running-indicator 0.2.0 / default-tuner 0.5.0 / local-plugin-manager 0.7.0 / sticky 0.5.0 / chat-archive 0.6.0 / mcp-workbench 0.3.0），CHANGELOG 均写「未发布」段。

### 逐包闸门（全部 exit 0）

| 插件 | 单测 | 打包 |
|---|---|---|
| extra-context | 77/77 | 8 文件 |
| default-workspace | 19/19 | 7 文件 |
| auto-load-history | 40/40 | 8 文件 |
| running-indicator | 26/26 | 9 文件 |
| default-tuner | 54/54 | 8 文件 |
| local-plugin-manager | 48/48 | 10 文件 |
| sticky-user-bubble | 28/28 | 8 文件 |
| chat-archive-manager | 81/81 | 9 文件 |
| mcp-workbench | 47/47 | 10 文件 |

### 运行时证据（隔离宿主，`DSH_HOME=/tmp/dsh-upg/home`，`--port 0`）

- `dsh --profile web --dump-config` exit 0、无 skipped bundle、9 个条目齐全；每个插件的 `classifyDshVersion('0.2.3-alpha.2')` 均为 `supported:true, verified:true`。
- 隔离宿主（0.2.3-alpha.2）：`GET /?token=…` 200 并拿到 cookie；页面启动图里 9 个插件各命中；带 cookie 的 6 条 status 路由全 200（extra-context `writable:true`、tuner `available:true`、lpm `available:true`、archive `ok:true`、mcp `ok:true`、default-workspace `ok:true`）；无 cookie 的 status 路由 401（壳层鉴权生效）。验证后已停止该隔离进程（非 3080）。

### 交接（用户检查 / 下一步）

- **重启 `dsh web` 才生效**（宿主半体是启动时加载的）；`client.js` 改动刷新页面即可。
- 未覆盖的真机项：sticky 六项几何量测、archive 删除/恢复 E2E、mcp 设置面板交互、tuner/lpm 的真实写盘、图标补丁在真实设置页的目视；这些都需要用户重启后逐项确认。
- 发版前仍需：`git diff` 审阅、按跨线 minor 确认版本号、写 CHANGELOG 日期、逐包 tag + `release.yml`（OIDC）。

## N2：最新 alpha 越线侦察（2026-11-26，`0.2.2-rc.2 → 0.2.3-alpha.2`）

用户问「检查一下最新版本 dsh 的兼容性问题」。运行版本 `dsh --version` = **`0.2.3-alpha.2`**；npm dist-tags 为 `latest`/`next` = `0.2.2-rc.5`、`alpha` = `0.2.3-alpha.2`。9 个已装插件最后逐条验证点是 `0.2.2-rc.2`，`dsh-mobile-compat` 停在 `0.2.0-rc.2`（本机 profile 未装）。本轮只读核查，**没有改任何插件源码或版本声明**。

### 结论

- **9 个已装插件处于「半装配」**：平台门 `evaluatePluginCompatibility()` 的 `satisfies()` 让预发布参与范围比较，`0.2.3-alpha.2` 满足 `<0.2.3` → 9 个 bundle 都没被 skip（`dsh-app-boot/lib/index.js:7988`、`:8020`）；插件自己的 `classifyDshVersion()` 只认 `0.2.2` 线 → 9/9 `{supported:false}`，host 半体不动。`dsh-client-modules` 仍按 `dsh.client` 把 9 个 client bundle 放进启动图。
- **可见后果**：无 cookie 探针得到 5 个 host 路由 404（extra-context / chat-archive / default-tuner / default-workspace / mcp-workbench，路由未注册）；`/dsh-local-plugin-manager/status` 401（路由已注册），但它的 handler 未守卫 `connection.requestRejection()`，带 cookie 后会 TypeError（预计 500，未实测）。`auto-load-history` / `sticky-user-bubble` / `workspace-running-indicator` 的 host 半体本来就是 no-op，功能损失最小。
- **`0.2.2-rc.5`（npm `latest`）仍在 9 个插件声明的线内**（未逐条核对 → 只告警）。`rc.2 → rc.5` 只有 23 个包变化（含 `dsh-client-ui-workspace`/`sidebar` 与 `dsh-web` 的 web-search 选择、`dsh-api-session-controller` 的 typert 注释），没有够得着插件契约的改动。
- **0.2.3 是真正的跨线**：`rc.5 → alpha.2` 有 329 个包变化、新增 16、移除 5，`cordis` 4.1.0 → 4.2.0-alpha.1；不能靠放宽范围上界解决。

### 运行态证据（用户机器，只读）

- 9 个 client bundle 全部在启动图：按 `artifactRevision` 的 `sha1("plugin-artifact"\0 + frame(mtimeMs)+frame(ctimeMs)+frame(size))` 复算 12 位 rev，`GET /plugins/??<包名>/client.js&rev=<rev>` 全 200（错 rev 对照 404）。
- `/` 与 `/api/status` → 401「Connect to this Host」：0.2.3 新增 `dsh-client-remote-connection` / `dsh-host-authentication-token` / `dsh-deepseek-auth` 等，`dsh-host-webserver` 的 `authPolicy()` 对未声明 `auth` 的路由默认 `"required"`（`dsh-host-webserver/lib/index.js:653-654`）。插件路由从此自动受 cookie 保护；脚本要先用 `POST /` 换 cookie（token 在 `dsh web` 启动输出的 `#token` 里）。
- 设置页分区/通用行的内置 order 上限未变：分区 `remote-connection` 25 仍在插件 100+ 之前；通用行 `current-version` 100 仍是上限。

### 契约面变化（逐包 diff + 全仓符号探针）

- **删 `connection.requestRejection()`**（整树 0 命中）→ 新 `connection.admit(request) -> {peer}|{rejection}`（`dsh-client-connection/lib/index.js:412`）+ `webserver/authorize`、`webserver/request` waterfall。逐插件影响：`chat-archive-manager/lib/index.js:356` 启动即 throw；`local-plugin-manager/lib/index.js:46` 未守卫；`default-workspace/lib/index.js:317` 未守卫；`mcp-workbench/lib/index.js:437` fail-closed 401；`default-tuner/lib/index.js:87`、`extra-context/lib/index.js:523` 能力探测后 fail-open。
- **客户端样式机制换实现**：`dsh-client-modules` 不再 `claimStyles` / 按 `data-plugin` 认领，HMR 也不再按它删；新机制是模块 `meta().stylesheets`，由 `dsh-client-ui-renderer` 的 `DocumentStyles` 安装，仍写 `data-plugin`。手写 `<style data-plugin>` 仍渲染，但不再被 HMR 清理。
- 移除 `dsh-client-ui-settings-plugins`、`-settings-plugin-inventory`（官方插件页改由 `dsh-client-ui-plugin-manager` 承担）；新增 `client-ui-session-panel` / `-session-status` / `session-persistence-sqlite` / `timeline` 等。
- 改名/内联：`TITLE_INPUT_PREFIX` 内联；`IconPanelLeftOutline16` → `…Regular/Medium`；`projectUserText` 删除但 `data-ref-chip`+`title` 仍在。`data-user-bubble`/`data-chat-user-bubble`/`data-time-hover-root` 在 rc.2、rc.5、alpha.2 三棵树里都已不存在（不是本线新回归；sticky 主路径是 `data-chat-flow-kind`/`data-chat-anchor-key`）。
- 仍在：`loadThrough`/`loadOlder`/`hasMore`/`settings.section.icon`/`settings.general.item`/`data-row-key`/`sessionStatuses`/`conversation.user.text`/`entry.fiber`/`readProfileManifest`/`writePluginEnabled`/`dependencySpec`/`removeBundle`/`mcpManager`/`detachEntered`/`initializeDefault` 等约 130 个符号。

### 离线网

- 10 个插件 `npm test`：**446/446 全过**。
- 图标工具两处适配（`build.js` 接受 `wrap("<包名>",$Z)` seed 形态；`verify-nav-icon.js` 从 `meta.stylesheets` 模板字符串取 CSS），`build.js` → 210 图标、0 unrenderable，`check.js` 无漂移；对 0.2.2-rc.1 旧快照的真实漂移：新增 16、消失 0、162 图形变化。
- 4 个导航图标补丁 `--measure` 六项全过（extra-context / chat-archive-manager / local-plugin-manager / mcp-workbench）。

### 交接（跨线；L3 一会话一个）

| 插件 | 等级 | 结论 | 下一会话先读/先跑 |
|---|---|---|---|
| `dsh-chat-archive-manager` | L3 | host 启动即 throw（`requestRejection` 已删）；删除事务与 `session-query-sqlite` 索引的交互要重核 | 先读 `dsh-client-connection` 的 `admit`/Peer 与 `dsh-session-query-sqlite`；隔离宿主跑 38+20 项 |
| `dsh-mcp-workbench` | L3 | host fail-closed 401；官方 `mcp-manager` 契约仍在，需重核 `remote.mcpManager` 与设置鉴权 | 先读 `dsh-mcp-manager` 的 typert + `dsh-client-remote-connection`；52 项 GUI |
| `dsh-default-tuner` | L2 | 路由未注册；`connection` 检查 fail-open；profile 写入路径要重核（`entry.fiber.config` 变化） | 先读 `dsh-settings`/`dsh-config-editor`；隔离宿主 + 真实路由 |
| `dsh-local-plugin-manager` | L2 | 路由已注册但 `requestRejection` 未守卫 → 500；官方 settings-plugins 客户端包已移除 | 先读 `dsh-plugin-manager`/`dsh-app-boot`/`dsh-client-ui-plugin-manager` |
| `dsh-default-workspace` | L1 | `/status` 未守卫；`workspaceRegistry.initializeDefault` 等仍在 | 先读 `workspaceRegistry`；隔离宿主量 `/status` |
| `dsh-extra-context` | L1 | host inert（无 prompt 注入）；`systemPrompt.section`/`settings.configure` 仍在 | 先读 `systemPrompt`/`settings`；隔离宿主看注入与 `/status` |
| `dsh-auto-load-history` | L2 | host 本来是 no-op；`loadThrough`/`loadOlder` 都在，client 仍进图 | 先读会话 API；隔离宿主补齐到 `hasMore=false` |
| `dsh-sticky-user-bubble` | L3 | host no-op；几何契约需真机重量（聊天 DOM 的 `data-message-bubble` 等） | 四档视口 × 两场景，量六个常量 |
| `dsh-workspace-running-indicator` | L2（估） | host no-op；工作区行结构契约需重核（`data-row-key`/`sessionStatuses` 仍在） | 隔离宿主读启动图 + 行 DOM |
| `dsh-mobile-compat` | L3 | 不在本机 profile；平台门会整包 skip（`engines.dsh` 仍 0.2.0 线） | 按 0.2.3 壳层重跑尺寸矩阵，旧结论一条不能继承 |

**建议**：如果现在要用插件，把 DSH 退到 `0.2.2-rc.5`（`npm i -g @deepseek-ai/dsh@0.2.2-rc.5`，重启后 `node tools/dsh-icons/build.js` 重建图标快照）；如果留在 `0.2.3-alpha.2`，按上表逐插件开跨线会话。

## R3：P0–P3 改造发布（2026-11-12）

五个包经 tag 触发 `release.yml` 经 OIDC 发布，五个 run 全部 success（2–4 分钟）：

| 包 | 版本 | tag | registry | attestations | Release |
|---|---|---|---|---|---|
| `dsh-mcp-workbench` | 0.2.0 | `dsh-mcp-workbench-v0.2.0` | ✅ | ✅ | ✅ |
| `dsh-auto-load-history` | 0.5.0 | `dsh-auto-load-history-v0.5.0` | ✅ | ✅ | ✅ |
| `dsh-chat-archive-manager` | 0.5.0 | `dsh-chat-archive-manager-v0.5.0` | ✅ | ✅ | ✅ |
| `dsh-extra-context` | 0.5.0 | `dsh-extra-context-v0.5.0` | ✅ | ✅ | ✅ |
| `dsh-local-plugin-manager` | 0.6.0 | `dsh-local-plugin-manager-v0.6.0` | ✅ | ✅ | ✅ |

发版前已核 `npm view <包名> maintainers` 全部为 `zhaoliang233`；本地/远端 tag 集合一致、全部符合 `<包名>-v<版本>`；三项判据（registry 版本、`dist.attestations`、按 tag 名查到的 GitHub Release 非 draft）逐包核对通过。提交分组：`feat(mcp-workbench)` / `feat(auto-load-history)` / `feat(chat-archive-manager)` / `feat(extra-context)` / `feat(local-plugin-manager)` / `docs(compat)`。

## R2：首发两个未发布插件（2026-11-09）

用户要求「把未发布的两个插件都发布」。核实后只有 2 个未发布（见 E3），执行结果：

- **改名**：`dsh-mcp-console` → `dsh-mcp-workbench`（细节见 E3）。
- **占位版本**：两包各在临时目录发 `0.0.1`（`npm publish` 首次弹 2FA：npm 11 在 TTY 里给出 `https://www.npmjs.com/auth/cli/<id>`，浏览器完成认证后继续；第二次不再要求）。
- **trusted publisher**：`npm trust github <包> --file release.yml --repository zhaoliang233/dsh-plugins --allow-publish`，两包各一次。
- **正式发布**：commit `3309d76`，tag `dsh-mcp-workbench-v0.1.0` / `dsh-workspace-running-indicator-v0.1.0` 推送后由 `release.yml` 经 OIDC 发布；两个 run 均 success。
- **三项判据**：registry 读到 `0.1.0`；`dist.attestations` 存在且为 `slsa.dev/provenance/v1`；GitHub Release 按正确 tag 创建（`dsh-mcp-workbench@0.1.0` / `dsh-workspace-running-indicator@0.1.0`）；本地/远端 tag 集合一致（71/71）。
- 两条可复用的经验：① `npm publish` 的 2FA 用 TTY 里的 web 认证链接最省事（非 TTY 的报错输出会把 authId 脱敏成 `***`，拿不到完整链接）；② 改名迁移本机 profile 必须先 `remove` 旧名再动目录，否则 link 悬空导致 remove 失败（E1 的旧教训）。

## E3：`dsh-mcp-console` → `dsh-mcp-workbench`（2026-11-09）

用户要求「把未发布的两个插件都发布」。核实后 10 个插件里只有 2 个未发布：`dsh-workspace-running-indicator`（registry `E404`，可直接首发）与 `dsh-mcp-console`（名字被第三方 `dakuo <coderkuo@gmail.com>` 的 `0.1.11` 占用，仓库 `CoderKuo/dsh-mcp-console`，功能描述几乎逐字雷同）。用户选定新名 `dsh-mcp-workbench`（`npm view` 实测 `E404`）。

- 改名落点按 `dsh-mcp-workbench/AGENTS.md` 的八项表执行；`dmc` → `dmw` 同时消除了与 `dsh-mobile-compat` 的 CSS 前缀撞车（那个插件用 `.dmc-*` / `--dmc-*`，此前两个插件同时安装时类名重叠）。
- 本机 profile 这次按正确顺序迁移：**先** `dsh plugin remove dsh-mcp-console`（目录还在、link 未悬空），再 `git mv` 目录与改源码，再 `dsh plugin add link:` 新目录，并把 profile `cordis.patch.yml` 里 `- id:` 同步改成新 id。
- 验证：`publish:check` 104/104、`pack:check` 12 文件、`tools/dsh-icons/build.js` 重建后 `check.js` 无漂移（快照里旧名 0 残留）、`verify-nav-icon.js --plugin dsh-mcp-workbench --measure` 六项全过。
- 未重跑真机 GUI 52 项（bundle 注册名变了，首次安装后应补一次）。

## R1：把 7 个插件发到 `0.2.2` 线（2026-11-05）

用户拉取最新代码后要求「发布已经做了兼容处理的插件」。发布范围按授权：7 个已上架插件 + 首发 `dsh-workspace-running-indicator`；`dsh-mcp-console` 因名字被第三方占用未包含。

- **版本**：`auto-load-history` / `chat-archive-manager` / `default-tuner` / `default-workspace` / `extra-context` / `sticky-user-bubble` 均 `0.3.x → 0.4.0`，`local-plugin-manager` `0.4.2 → 0.5.0`（跨发布线按 minor）。内容为 0.2.2 线适配（sprite 图标壳、`0.2.2-alpha.3` 导航图标包装层）、`0.2.2-rc.1` 验证清单与文档，业务代码零改动。
- **发布**：commit `9699bb3`，7 个 tag 推送后由 `release.yml` 经 OIDC 发布。三项判据逐包核对通过：registry 已读到 7 个版本、`dist.attestations` 均为 `https://slsa.dev/provenance/v1`、7 个 GitHub Release 均按正确 tag 创建；本地/远端 tag 集合一致（69/69）；`main` 的 CI 成功。
- **未完成**：`dsh-workspace-running-indicator` 的 `publish:check` 26 项全绿，但本机 `npm whoami` 为 `ENEEDAUTH`，且 trusted publisher 只能在包已存在后配置，首发三步（占位 `0.0.1` → 配 trusted publisher → 推 tag）需要用户先登录 npm。
- **本机（Windows）闸门的平台差异**（CI 的 ubuntu 结果才是权威）：POSIX 路径假设（`chat-archive-manager` 的 legacy 路径用例）、symlink 权限与 SIGKILL 语义（`local-plugin-manager`）、真实 schemastery 需要 0.2.2 安装（`extra-context`）。其余 3 个插件本机 `publish:check` 全绿。

## N1：同线 prerelease 例行核对（2026-11-05，`0.2.2-alpha.2 → 0.2.2-rc.1`）

用户把 DSH 升到 npm `next` 通道的 **`0.2.2-rc.1`**（`dist-tags`：`latest=0.2.1-rc.5`、`next=0.2.2-rc.1`、`alpha=0.2.2-alpha.3`）。工作区 9 个插件的门是 `>=0.2.2-alpha.2 <0.2.3`、`dsh-workspace-running-indicator` 是 `>=0.2.2-alpha.3 <0.2.3`，都在门内 → 属**同线内未逐条核对的 prerelease**，按手册做例行核对；`dsh-mobile-compat`（`>=0.2.0-rc.2 <0.2.1`）在门外，按用户既有决定只记录。

### 逐包 diff（`npm pack` 两版到 `/tmp/dsh-022rc1/{old,new}`）

取 `@deepseek-ai/dsh` 直接依赖（87 个）+ 契约相关传递依赖（107 个，客户端 UI / `dsh-agent` / session 系列 / `dsh-config-editor` 等），共 **194 个包**，逐文件比对（`sed` 抹掉 `x.y.z-(alpha|rc).N` 与 `0.2.2` 版本字面量；`package.json` 额外抹掉所有 semver）。

- **126 个规范化后逐字相同**，含全部关键契约包：`dsh-mcp-client`、`dsh-workspace`、`dsh-api-workspace-controller`、`dsh-atomic-write`、`dsh-config-editor`、`dsh-session-title*`、`dsh-experimental-session-titles-bundle`、`dsh-agent`、`dsh-tools`、`dsh-client-connection`、`dsh-client-ui-settings-plugins`、`dsh-client-ui-settings-plugin-inventory`、`dsh-host-webserver` 等。
- **68 个有差异**，够得着契约的只有下面几条，其余是文档/README/locale/内部重构：

| 变化 | 结论 |
|---|---|
| `cordis` 4.0.6-alpha.1 → **4.1.0**：`Fiber.store` → `committed` + `provisions`；`update()` 改为 `Awaitable<void>`；`internal/config` waterfall 签名改成 `(fiber, next)` | 插件不读 `fiber.store`、不挂 `internal/*`；`ctx.effect`/`inject`/`on`/`get` 未变 |
| `cordis-plugin-loader` 1.1：`_init` 里 `entry.fiber = registry.plugin(...)`（**wrapper**，`Object.create(fiber)`）；`dispose()` 与 `_patchContext` 改 async | `entry.fiber` 的 `config`/`state`/`runtime`/`dispose`/`ctx` 走原型链，属性读取不变；**只有身份比较会失效**——官方自己已改成 `entry.fiber.ctx.fiber`，本工作区只有 `=== undefined` 判断 |
| `dsh-settings`：`configure(presentation, owner)` 内部改 `owner.ctx.fiber`；投影读 `entry.fiber.ctx.fiber` | `Fiber` 构造时 `parent.extend({ fiber: this })`，故 `fiber.ctx.fiber === fiber`；本工作区传 `ctx.fiber`，语义不变（隔离宿主实测 `writable:true`） |
| `dsh-client-ui-settings-general`：分区图标改走 **`settings.section.icon` 槽**（list/root/inline，`fallback` 仍是原 `navIcon`），fallback 图标外面多一层 `span.navIcon[aria-hidden=true]`，`navIcon` 类从 svg 挪到 span | 四个 DOM 补丁插件本来就同时隐藏「直接 svg」与「`>span[aria-hidden=true]` 包装层 + 内部 svg」，rc.1 上实测照旧生效 |
| `dsh-client-ui-chat`：新增文件路径解析（`sessionFilePath`/`resolveFilePath`）与右键菜单（`getTriggerProps`）；18 段 CSS 只改菜单浮层一段 | `[data-conversation-scroll]`/`[data-chat-flow]`/`data-chat-*`/`[data-composer-seat]`/`data-ref-chip` 计数与 alpha.2 完全相同 |
| `dsh-client-ui-workspace`：工作区菜单从 `Menu` 换成 `data-context-menu-trigger`，新增对话框与搜索行样式 | `[role=treeitem][data-row-key^="workspace:"]`、`aria-expanded`、`session:`/`empty`/`overflow:` 前缀、`sessionStatuses()` 顺序、`subagentCatalog` 未变 |
| `dsh-web-app`：新增 `ui-file-actions`/`ui-context-menu` 两个客户端条目 | 只增条目，不影响启动图里本工作区的 9 个包 |
| `dsh-base` / web-app 预设：`tool-fs` 加 `applyPatch:false`、`fs-observation-policy` 默认禁用 | `session-title-llm` 的 5 个默认值未漂移（`dsh-base` 只动这两行） |
| `dsh-session-persistence-jsonl`（worker.cjs）/ `dsh-api-session-controller` | 同一处 `walkJsonValue` 重写与控制帧批量字段；`locate`/`stat`/`list`/`loadThrough`/`loadOlder` 未动 |
| `dsh-session-format-v0-to-v1` | 只放宽 v0 `subagent/descriptor` 接受版本（1/2/3），删除路径不读 v0 迁移 |

### 离线网（三条全绿）

- 10 个插件 `npm test` 共 **497 项全过**；`publish:check` 10/10 通过。
- `tools/dsh-icons/build.js` + `check.js`：**194 个图标无漂移**（rc.1 比 alpha.2 多 2 个图标：192→194；`icons.json` 的 `dsh.version`、chunk 名 `index-BgUyXZcc.js`、sha1 与计数随之刷新，属预期快照更新）。
- 4 个导航图标插件 `verify-nav-icon.js --measure` **六项全过**（首次跑 `extra-context` 报「Chrome 没有公布调试地址」，是启动竞态，重跑即过——属仪器问题，不是插件问题）。

### 隔离宿主（`DSH_HOME=/tmp/dsh-022rc1/home`、端口 3971；用户 3080 全程未触碰）

- `install-all.sh`：**9 装 1 拒**——`dsh-mobile-compat` 被 `install.sh` 以「支持的 DSH 范围为 >=0.2.0-rc.2 <0.2.1」拒绝，证明门外插件确实装不进来。
- 启动图（`__DSH_BOOT__`，release `0.2.2-rc.1`、82 条）：9 个插件全部在列，combo URL 与 `inject` 正确；无 `dsh-mobile-compat`。
- 6 条 Host 路由：无 cookie 一律 401；带会话 cookie + 各自固定头后 `extra-context`/`local-plugin-manager`/`mcp-console`/`default-tuner`/`chat-archive-manager`/`default-workspace` **全部 200**；`local-plugin-manager.verifiedVersion:true`、`mcp-console.verifiedVersions` 含 `0.2.2-rc.1`、`chat-archive-manager.deletionSupported:true`。
- 真机 GUI（headless Chrome + CDP；占位凭据写进隔离 `.credentials.yaml` 的 `refs:`）：设置面板出现 **通用设置 / 模型 / 内置插件 / Agent 预设 → 额外上下文 / 插件开发 / 默认设置覆盖 / MCP 服务器 / 归档管理**，顺序与 `SECTION_ORDER` 表一致；四个补丁行的原 svg 分别 `display:none` / `opacity:0`，`data-*-nav-icon` 与 `--*-nav-icon-mask`（16×16）在真实 DOM 成立；页面 **0 控制台 error/warning**。

### 改了什么（未提交、未发版）

9 个在范围内插件的四处声明加 `0.2.2-rc.1`：`package.json#dshCompatibility.verifiedVersions`、`lib/*.js` 的 `VERIFIED_DSH_VERSIONS`、`install.sh` 的 `DSH_VERIFIED_VERSIONS`、各 `AGENTS.md` 的逐版本记录；同步 9 套测试里的硬编码断言（`classifyDshVersion('0.2.2-rc.1').verified` 由 false 改 true、清单 deepEqual、install 脚本字符串、`default-tuner` 文档的单组格式）；`tools/dsh-icons/{icons.json,preview.html}` 随 rc.1 刷新。**业务代码一行未改**。

### 踩坑与可复用技巧

1. **`entry.fiber` 不再是 Fiber 本身**：`registry.plugin()` 返回 `Fiber & PromiseLike` 的 wrapper（`Object.create(fiber)`），loader 与 HMR 都把 wrapper 存进 `entry.fiber`。属性读（`config`/`state`/`runtime`/`dispose`/`ctx`）不受影响，**只有 `entry.fiber === fiber` 这类身份比较会假**；以后写插件别拿 `entry.fiber` 做身份判断。
2. **`npm pack` 对 scoped 包的产物名是 `scope-name-version.tgz`**（`@deepseek-ai/dsh-hmr` → `deepseek-ai-dsh-hmr-0.2.2-rc.1.tgz`），按包名拼解包目录会 ENOENT；先读每个包自己的 `package.json#name` 建映射再比对。
3. **只比 `@deepseek-ai/dsh` 的直接依赖不够**：客户端 UI、`dsh-agent`、`dsh-config-editor` 等全在传递依赖里。用 `registry.npmjs.org/@deepseek-ai%2f<name>` 一次取版本表筛「alpha.2 已发布」的包，再只 pack 这些。
4. **隔离 GUI 验收前的第一件事仍是占位凭据**：`.credentials.yaml` 用 `version: 1` + `refs:` 结构（顶层裸键会被 `ignoredKeys` 丢掉），否则页面停在欢迎页、设置面板只有「添加 API Key / 登录」。
5. **设置图标补丁的验收要直接读 computed style**：`::before` 的 `maskImage` + 16×16 与行上的 `data-*-nav-icon` 才是真证据；只看「原 svg 被隐藏」会把「图标空白」判成通过。

### 未覆盖（交给后续轮次）

- `dsh-chat-archive-manager` 的真机删除/恢复事务（L3，需造隔离会话 artifact 并跑 quarantine 闭环）。
- `dsh-mcp-console` 的真机 GUI 52 项与真实 MCP 端点长连接。
- `dsh-sticky-user-bubble` 六个几何常量的真机复测（需长会话；本轮只证明 CSS 与 DOM 标记未变）。
- `dsh-workspace-running-indicator` 的真实运行态（有 running/pending 会话时指示器出现与让位）。
- `dsh-auto-load-history` 的真机长会话补齐；`dsh-default-workspace` 独立入口的实机点击。

## M2：L3 跨线 `dsh-mcp-console` 到 `0.2.2`（2026-10-29，`0.2.1-rc.2 → 0.2.2-alpha.2`）

用户要求把剩下两个仍在 `0.2.1` 线的插件也处理掉；`dsh-mobile-compat` 按用户决定暂不处理（官方 0.2.2 已自带移动端适配）。本轮先做逐包 diff 与离线网，再在隔离宿主上实跑。

### 契约面（逐包，读的是 0.2.2 实际安装包）

| 包 | 相对 `0.2.1-rc.2` | 结论 |
|---|---|---|
| `dsh-mcp-client` | `lib/index.js` 仅 15 行：`resources/list` 与 `resources/templates/list` 先看 `getServerCapabilities()?.resources`，没有就回空列表 | Config schema、`apply`、`createMcpToolDefinition`、`inject`、`name`、`serverName` 预留、`fiber.dispose()`、超时默认值全部不变 |
| `cordis` 4.0.6-alpha.1 | 只新增 `fiber.rawConfig` / `resolveConfig()` / `effectiveConfig`；`config` 仍发布同一个校验对象 | `ctx.plugin()`、`ctx.effect`、`fiber.dispose`、`ctx.inject` 不变 |
| `cordis-plugin-loader` | 新增 `.cordis/resolve.mjs` 原生 ESM 解析器；`import()` 签名与 `loader/volatile-update` 保持 | `ctx.loader.import` 与 volatile 对账不变 |
| `dsh-settings` | 投影改读 `entry.fiber.effectiveConfig`（与 `config` 是同一对象） | `describe/configure/.volatile()` 不变 |
| `dsh-tools` | 大改（执行器拆分、工具集/条件注册），`view(scope)` 仍返回 `{visible, registrations, knownNames, restrictableNames}` | 插件只读 `visible` 里的工具名，契约成立 |
| `dsh-config-editor` | 只把 `waterfall + resolveConfig` 换成 `fiber.resolveConfig(next)` | `entries/configuration/edit/documentPath` 不变 |
| `dsh-client-ui-settings` / `-settings-plugins` | 除新增 locale 文件外**逐字相同** | `configForms.get()`、`remote.credentials` 数据面不变 |
| `dsh-client-ui-settings-general` | 设置弹窗改 grid（移动端断点）、`navCell` 结构不变 | 导航图标补丁在 0.2.2 上六项全过，label 偏移 38/9 |

### 实跑与真实缺陷

隔离环境：`DSH_HOME=/tmp/dsh-022-remain/home-mcp`、0.2.2-alpha.2、端口 3915、headless Chrome 156/CDP 9336；profile 里手写两行 `dsh-mcp-client`（`patchy2` 的带 token URL + Authorization，另一个 20 工具 stdio fixture），用户 3080 全程未触碰。

- 修复前 `/dsh-mcp-console/status` **无 cookie 也回 200**（只校验同源 + 固定头），与验收判据「未认证 401」不符。根因不是路由逻辑，而是 `registerRoutes` 在 `ctx.inject(['webServer'])` 回调里 `webCtx.get('connection')` 抓一次：cordis 的 `get(name, strict)` 在服务 fiber 未 active（state !== 2）时返回 undefined，而 `webServer` 与 `connection` 是兄弟服务、启动顺序没有保证。0.2.1 线上这一抓恰好拿到了服务，所以历史验收没暴露。
- 修复：`ctx.inject(['webServer', 'connection'])` 等 `connection` 就绪；`clientRequestRejection` 在连接层不可用时 **fail closed（401）**，不再退化。修后实测：无 cookie 401、有 cookie 200、有 cookie 无固定头 403、错 CSRF 403。
- `scripts/gui-flow.mjs` 同步补会话 cookie（Node fetch 拿不到浏览器 HttpOnly cookie，先用带 token 的 URL 换一份），并在状态接口非 200 时给出可读错误而不是 `servers.length` 的 TypeError。
- 真机 GUI **52/52**：设置导航出现「MCP 服务器」且图标补丁只改本行、分区渲染、导入带凭据形态、保存前验证、20 工具浮层与滚动、编辑/停用/删除、手写两行全程未被触碰。

### 改了什么（未发版、未提交）

`package.json` / `engines.dsh` / `lib/dsh.js` 五常量 / `install.sh` 五常量 / `test/host.test.js` / `test/manifest.test.js` / README / AGENTS / CHANGELOG 换到 `>=0.2.2-alpha.2 <0.2.3`；`lib/index.js` 的 connection 注入与 fail closed、`scripts/gui-flow.mjs` 的会话 cookie 是**本轮唯一的业务代码改动**。

### 未覆盖

- 用户 3080 上的真机观感：`lib/index.js` 改了，必须重启 `dsh web` 才生效。
- 真实 MCP 端点（figma/jira）在 0.2.2 上的长连接稳定性未重跑（隔离环境里 URL 行是失败重连的假端点）。

## M1：L2 跨线 `dsh-default-tuner` 到 `0.2.2`（2026-10-29，`0.2.1-rc.2 → 0.2.2-alpha.2`）

### 契约面（逐包）

| 包 / 条目 | 相对 `0.2.1-rc.2` | 结论 |
|---|---|---|
| `dsh-config-editor` | 只把 `fiber.ctx.waterfall('internal/config') + resolveConfig` 换成 `fiber.resolveConfig(next)` | `edit()` 的公开行为（整块替换、`fiber.state !== 2` 拒绝、`!!js` 重建、reconcile 回写）不变 |
| `dsh-session-title` | Config schema、`refresh(session, signal)`、`get()` 不变；投影注册移进 `Service.init` 并 await，保留 handle | 读 `titleInput` 的旧路径 `sessionProjections.stateOf(session, key)` 标 deprecated 但保留 legacy 行为 |
| `dsh-session-title-first-prompt-llm` | 逐字节相同 | 白名单 5 个字段与提示不变 |
| `dsh-base/cordis.patch.yml` | `session-title-llm` 仍是 `targetWords 5 / targetCjkCharacters 10 / maxInputBytes 4096 / maxOutputTokens 4096 / timeoutMs 60000` | 默认值未漂移 |
| `dsh-experimental-session-titles-bundle` | 仍禁用 `session-title-llm`、插入 `optional-session-title-all-prompts`（`maxOutputTokens: 64`） | 候选跟随仍然必要 |
| `dsh-app-boot` | `evaluatePluginCompatibility()` 的 `engines.dsh` 优先逻辑不变；新增 `dsh.bundle.platforms` 校验 | 本插件无 `platforms` 字段，全平台放行 |

### 隔离宿主实测

`DSH_HOME=/tmp/dsh-022-remain/home`、端口 3914、headless Chrome 156/CDP 9335。

- 基础组合：`/status` 未认证 401、带 cookie 200；8 个输入框全可用，占位符 `4096 / 4096 / 60000 / 5 / 10 / 80 / 5 / 40`；控制台 0 报错。
- 写入路径：`apply session-title-llm.maxInputBytes=12288` → 补丁写入完整 5 字段块；`dsh --profile web --dump-config` 独立核对一致；`reset` 后补丁与写入前逐字节一致（补丁里另有 `dsh-default-tuner` 条目，验证了注释与其他条目保留）。
- 候选跟随：把 `@deepseek-ai/dsh-experimental-session-titles-bundle` 加进隔离 profile 并重启，`/status` 回 `activeId='optional-session-title-all-prompts'` / `followed=true` / `writable=true`，`maxOutputTokens` 默认值是实验条目的 **64**；写入落在替代条目、reset 逐字节恢复。
- 已知边界复现：补丁里只有本插件一个条目时，`reset` 会把顶部注释一起删掉（官方 `configEditor.edit()` + `yaml` 的既有行为，文档已记）。

### 改了什么（未发版、未提交）

`package.json` / `engines.dsh` / `lib/index.js` 五常量 / `install.sh` 五常量 / `test/version-gate.test.js` / `test/manifest.test.js` / README / AGENTS / CHANGELOG 换到 `>=0.2.2-alpha.2 <0.2.3`；业务代码一行未改。

### 未覆盖

- 真机 3080：宿主半体改动需重启 `dsh web`；重启后页面刷新即可。
- 标题重算的 `fallback` 会话列表仍用单测覆盖（隔离环境无模型凭证，造不出 provider 成功/兜底截断的真实会话）。

## K1：6 个插件跨到 `0.2.2` 线（2026-10-28，`0.2.1-rc.3 → 0.2.2-alpha.2`）

用户要求按最新 DSH `0.2.2-alpha.2` 先把 6 个插件的兼容性改好，目标是最小兼容修复；本机仍在 `0.2.1-rc.3`，所以验证用隔离 `DSH_HOME` + 临时安装的 `0.2.2-alpha.2`，用户的 3080 全程未触碰。

### 版本关系与 diff 方法

- 本地运行：`0.2.1-rc.3`；旧线最后发布：`0.2.1-rc.4`；新线：`0.2.2-alpha.2`。
- 用 `npm install @deepseek-ai/dsh@0.2.1-rc.4` 与 `@0.2.2-alpha.2` 各装一棵全量依赖树（306 个共同包、26 个新增包、1 个移除包、302 个包版本号变化），抹掉 `0.2.1-rc.4` / `0.2.2-alpha.2` 与 `cordis`/`schemastery` 版本号后再 `diff -rq`。
- 这次最大的「非契约」变化是**图标交付方式换了**：前端产物改为 `ICON_SYMBOLS` sprite + `T(name, weight)` 壳，原来的组件求值提取器全部报 `T is not defined`。按固定动作「工具自己坏了也算兼容性问题」先修 `tools/dsh-icons`（新增 sprite 解析、`definitionOf` 不动），`build.js` 重新生成 192 个图标（Medium/Regular 各 96），`check.js` 无漂移、工作区插件导入全部存在；`verify-nav-icon.js` 的 CSS 提取正则也补了转义引号（0.2.2 的 shell CSS 开始出现 `\"`）。

### 契约面结论（逐包）

| 包 | 0.2.2 相对 0.2.1-rc.4 | 结论 |
|---|---|---|
| `dsh-api-session-controller` | `loadOlder()`/`loadThrough()` 实现与签名逐字相同；`SessionSnapshot` 四字段仍在；`SessionBinding` 不变 | `auto-load-history` / `chat-archive-manager` 不受影响 |
| `dsh-client-ui-chat` | `data-chat-anchor-key` 5、`data-turn-tail`、`data-chat-flow` 等计数不变；「加载更早」按钮块仍是 `hasMore && …`；CSS 默认 flow gap 6→4、`.EvIC1a_scroll` 改 `clip auto` | `sticky` 的 `MIN_PUSH_GAP=16` 与实测 `top=92` 覆盖了这两处 |
| `dsh-client-ui-conversation` | `[data-conversation-scroll]` 仍是 `scrollBody`；`conversation.session.header.actions` 仍是 session-scope list；`data-composer-seat` 仍是 scrollport 直接子元素 | 两插件契约成立 |
| `dsh-client-ui-settings-general` | 设置弹窗改成 grid：`navTitle` 移出 `nav`、`.content` 包裹层删除；`navCell` 结构与内置 order 不变（section 上限 20、general 上限 100） | 4 个导航图标补丁 + 3 个设置分区继续成立 |
| `dsh-client-ui-workspace` / `-sidebar` | `workspaces.rename/delete/insertBefore/refresh`、`startSession(workspaceId, options)`、`{clearPreviousDraft:false}` 复用语义、`sidebar.footer.action` 均在；新增 access-control 只挡 UI 入口 | `default-workspace` 不受影响 |
| `dsh-workspace` / `dsh-api-workspace-controller` / `dsh-atomic-write` | 与 0.2.1-rc.4 **逐字相同** | `default-workspace` / `local-plugin-manager` 不受影响 |
| `dsh-plugin-manager` / `dsh-hmr` / `dsh-app-boot` | `writePluginEnabled()` 主体、`dependencySpec()`、profile 配置监听与 manifest 缓存失效均保持；`app-boot` 只新增 `dsh.bundle.platforms` 校验与 startup diagnostics | `local-plugin-manager` 不受影响；本工作区 bundle 无 `platforms` 字段 = 全平台放行 |
| `dsh-agent-loop` / `dsh-session` / `dsh-session-persistence-jsonl` | factory 卸载顺序仍是 cancel → whenIdle → scope.dispose → handle.close → detach；`detachEntered`/`inbox.hasPending` 仍在；JSONL `list()` 只新增 `location`；`dsh-session` 新增「announce 前只读」 | `chat-archive-manager` 删除链路的私有探针全部成立 |
| `dsh-system-prompt` / `dsh-settings` / `cordis-plugin-loader` / `dsh-compaction-basic` / `dsh-llm` | `section()`/`interpolate`、`describe()`/`configure()`/`.volatile()`、`summarizeWithLlm()`/`COMPACTION_INSTRUCTION`/`llm/stream` waterfall、surface 节点 0 保护均保持 | `extra-context` 不受影响 |

### 离线网

- 6 个插件 `npm test`：**285 项全过**（38 / 78 / 19 / 75 / 47 / 28），版本门矩阵按 `0.2.2` 线重设（下界 alpha.2、上一线 `0.2.1` 与下一线 `0.2.3` 在门外）。
- `node tools/dsh-icons/build.js --dsh <0.2.2 安装>` → 192 个图标；`check.js` 无漂移。
- 4 个带导航图标补丁的插件 `verify-nav-icon.js --measure` **六项全过**（label 偏移与壳层原生行一致：38/9；原 svg 隐藏、mask 生效、`::before` 16×16）。

### 隔离宿主 + 真实 GUI

环境：`DSH_HOME=/tmp/dsh-022-verify/home`、0.2.2-alpha.2、端口 3913、headless Chrome 156/CDP 9393、1512×813；6 个插件以绝对 `link:` 挂载，长会话从用户 `~/.dsh` **只读复制**。

- 5 个 Host 半体状态路由全部 200：`chat-archive-manager`（`deletionSupported/sessionQuiescenceSupported/restorationSupported` 全 true）、`default-workspace`、`extra-context`（`writable:true`）、`local-plugin-manager`（`dshVersion:"0.2.2-alpha.2"`、6 个插件 `manageable:true`）；`auto-load-history` 无 Host 路由，`/status` 404 是设计。
- boot graph 6 个包全部在列；设置页分区顺序：通用 → 模型 → 内置插件 → Agent 预设 → 额外上下文 → 插件开发 → 归档管理；`data-dec-nav-icon` / `data-dlpm-nav-icon` / `data-dac-archive-nav` 各 1 个，真实渲染生效。
- `auto-load-history`：打开 4356 行长会话，200 → 2668 → 4356 行，1 秒内开始、3 秒内 `hasMore=false`（「加载更早」消失），底部跟随，0 控制台报错；设置 → 通用「会话历史」行排在 `current-version` 之后，开关读写 `localStorage` 正常。
- `sticky-user-bubble`：滚到中段后 `state="ready"`，clone 宽 401.09 / 高 42 / top 92（阅读线），10 次采样稳定，0 报错。
- `default-workspace`：侧边栏「新建通用会话」按钮存在、受管 Workspace 状态正确；`local-plugin-manager` / `extra-context` / `chat-archive-manager` 三个设置分区都能打开并渲染。

### 改了什么（未发版、未提交）

- 6 个插件：`package.json#dshCompatibility` / `engines.dsh` / `install.sh` 五常量 / lib 五常量 / 测试断言 / README/AGENTS 全部换到 `>=0.2.2-alpha.2 <0.2.3`，`verifiedVersions` 只列 `0.2.2-alpha.2`。
- `dsh-local-plugin-manager`：`@deepseek-ai/dsh-atomic-write` 升到 `~0.2.2-alpha.2`，`package-lock.json` 已同步。
- `tools/dsh-icons`：新增 0.2.2 sprite 提取（`spriteTable()`）、修 shell CSS 转义引号解析；`icons.json`/`preview.html` 重新生成。
- 首轮 6 个插件业务代码一字未改；2026-10-29 的菜单图标修复只改了 4 个插件的 mask 生成（见下）。

### 2026-10-29 后续修复：设置菜单图标空白

用户升级后反馈「设置页面的几个菜单图标已经没了」。根因是 0.2.2 把图标改成 sprite：组件渲染出的 `<svg>` 只有 `<use href="#dsw-icon-…">`，四个插件把它的 `outerHTML` 直接做 `::before` 的 mask，得到一份**引用不存在符号的独立 SVG 文档**，mask 渲染为空白（标记、dataset、`::before` 尺寸全都在，所以上一轮的 `verify-nav-icon` 误判为通过）。

- 修复：`dsh-extra-context` / `dsh-chat-archive-manager` / `dsh-local-plugin-manager` / `dsh-mcp-console` 的 mask 生成改为优先读 `primitives.ICON_SYMBOLS`（按 `data-icon` 或 `<use href>` 的符号 id 取完整 SVG），旧线没有该导出时退回 `outerHTML` 并补 `xmlns`。
- 仪器修复：`verify-nav-icon.js` 的 `maskApplied` 原来只检查 `mask-image` 非空，现改为**解码 data URI 并拒绝残留 `<use>`、要求至少一个真实图形节点**；四个插件复跑六项全过。
- 真实 GUI 复核：隔离 0.2.2 宿主 + 1512×813 无头 Chrome，设置菜单七行全部有图标；三个插件行的 `::before` `mask-image` 已含 `<path>`、不含 `<use>`，截图人工确认。
- 回归测试：`dsh-extra-context` 与 `dsh-local-plugin-manager` 各加一条 sprite → 自包含 mask 的单测（76 / 48 项全过）。

### 未覆盖

- `chat-archive-manager` 的**真实永久删除**没在 0.2.2 上重跑（隔离环境可做，但会真删会话目录，属于可破坏操作；能力探测已证明私有 ABI 齐全）。
- `extra-context` 的压缩摘要语言 A/B 仍未跑（历史未覆盖项）。
- 设置页之外的 3080 观感、`sticky` 的折叠动画瞬时、`default-workspace` 的改名/删除保护点击仍需用户在真机确认。

## J6：`dsh-auto-load-history` 的实跑验证 + 锚点补偿的量化修复（2026-10-19，`0.2.1-rc.2`）

J1 对本插件只留了静态证据：`loadThrough`/`loadOlder`/`SessionSnapshot` 在 `dsh-api-session-controller` 里逐字相同，**一次真实加载都没跑过**。同批另外三个 L3 插件（sticky / archive / mcp-console）都做过隔离宿主实跑，它是这批里唯一只有静态证据的。本轮补上实跑，并把唯一的几何假设（`scrollTop` 锚点补偿）量出具体数值。

### 环境与归属证明

| 项 | 值 |
|---|---|
| 宿主 | `DSH_HOME=/tmp/dsh-alh-j6/home` + `dsh --profile web --port 3911 --no-open`（受管 background job） |
| 隔离 home 的构造 | 从真实 `~/.dsh` **只读**拷 `storages/`、`workspaces/` 与目标会话 `session-f8e6ec6b`（含 v3/v4 两个数据文件）；`.credentials.yaml` 只写占位 `DEEPSEEK_API_KEY` |
| 插件 | `dsh plugin --profile web add link:<插件目录>`（切换「工作区源码 / 实验副本」就是重跑这一条） |
| 浏览器 | headless Chrome 155 + CDP 9391，独立 `--user-data-dir=/tmp/dsh-alh-j6/chrome`，视口 1512×813 |
| 会话 | `session-f8e6ec6b`，补齐后 **4350 行 / 70510px**，一次运行 3 批（+19173 / +27812 / +13031 px） |
| 用户的 3080 | 全程未触碰：验证前后都是 PID 95049 的 `dsh web --no-open` |
| 收尾 | 3911 的监听进程按「端口 → `lsof -t` → 命令行含 `--port 3911` → `ps -Eww` 的 `DSH_HOME=/tmp/dsh-alh-j6/home`」三重核对后 `kill -TERM`；Chrome 按 `--user-data-dir` 证明归属后停止；未按进程名杀 |

### 三项判据的实测数据

| 判据 | 结果 |
|---|---|
| ① 补齐完成后「加载更早」不再常驻 | 从底部打开长会话 3 轮：773px → 70510px（+69737px），按钮消失 = `hasMore === false`；耗时 4217 / 4593 / 4292 ms |
| ② 补齐过程中 `scrollTop` 锚点不跳动 | **改前**：首个 prepend 后 2 帧（29–31 ms）锚点偏 19173px，3/3 命中；**改后**：锚点跨度 0.5px、相邻帧位移 0.5px、偏差帧 0，改后 6 轮（实验副本 3 + 工作区源码 3）全一致 |
| ③ 总开关关闭后回到默认分页 | 开关是 `settings.general.item` 13 个兄弟行里的**最后一行**（`order: 110`）；关后 `aria-checked` 与 `localStorage` 同步为 `false`，重开同一会话 **30 秒内稳在 200 行 / 5259px**、按钮常驻（40 次采样无一次消失），手动点原生按钮仍能分页（1678 行 / 11176px）；再打开开关**无需刷新**即补齐到 4350 行 |
| 额外：加载期帧间隔 | 改前 p50 16.7 / p95 32.7–39.3ms / 最差 440–791ms、7–10 个 longtask；改后 p50 16.6–16.7 / p95 42–49.5ms / 最差 434–550ms、8–10 个 longtask——**同步多一次测量没有带来可测的额外卡顿** |
| 额外：控制台 | 全程 0 个 error / warning / exception |

### 量出问题：补偿晚了两帧，`afterLayout` 改成「先同步补一次再复验两帧」

旧实现是 `afterLayout` 排两个 rAF 才补第一次。逐帧采样显示：**每次补齐的首个 prepend**（DSH 在这个时机还会折叠已关闭回合）落地后，锚点行被推开 **19173px 并保持 2 帧（29–31 ms）**，第三次 prepend 之前才归位；后续 prepend 都在落地当帧内到位。也就是说读者能看到的唯一一次跳变，恰好出现在第一批历史落地时。

改成先 `callback()` 同步补一次，再用两个 rAF 各复验一次（`restoreAnchor` 本来就只在行真的移动了才写 `scrollTop`，所以复验在行没动时是空操作、不会二次修正）。改后同一会话同一路径，三次 prepend 全部**落地当帧归位**，锚点跨度与相邻帧位移都是 0.5px。

### 仪器自身的两个坑（跨轮有效）

1. **读锚点与开始逐帧采样必须在同一个 CDP 求值里**。分两次求值时，补齐途中的滚动已经在两次往返之间发生，采到的基准带一个恒定偏移（本轮实测 400px），表现为「锚点整体偏了 400px」这种假漂移。第一版仪器就是这样，白跑了三轮。
2. **「每帧把视口强推回同一比例」会把 DSH 的 follow-tail 与补偿合成在一起**，测出来的是合成结果。要测补偿本身，就用**真实滚轮**（`Input.dispatchMouseEvent` 的 `mouseWheel`）接管视口一次，让 DSH 自己退出 follow-tail，之后不要再动视口。

另外两条踩坑：Chrome 的 `Log.entryAdded` 在宿主被 kill 后会持续报 `ERR_CONNECTION_REFUSED`，判定「本插件 0 报错」要按插件前缀过滤，不能直接数事件条数；`dsh plugin add link:` 换目录后必须重启宿主，否则 boot graph 里还是旧副本（本轮有一次 `EADDRINUSE` 就是旧宿主没退干净，按端口+命令行+`DSH_HOME` 三重核对后才 `kill`）。

### 改了什么

| 文件 | 改动 |
|---|---|
| `dsh-auto-load-history/client.js` | `afterLayout` 先同步调用一次回调，再排两个 rAF 复验（附实测依据的注释） |
| `dsh-auto-load-history/test/client.test.js` | 假行改为「流动位置 − `scrollTop`」的模型（原来固定 `rect`，补偿写入后不会跟着动，无法验证复验是空操作）；新增一条「补偿落在落地当帧」的用例 |
| `dsh-auto-load-history/AGENTS.md` | 锚点补偿段写明「必须落在落地当帧」与实测数值；「已知限制」加一条测量纪律；新增 `0.2.1-rc.2` 实机验证表；单测数 37 → 38 |

`npm test` 38/38、`npm run publish:check` 全绿。**未提交、未发版**（按根 `AGENTS.md`，提交与发版都要用户明确授权）。
## J5：把 `0.2.1-rc.2` 补进 5 个插件的验证清单（2026-10-19，`0.2.1-rc.2`）

J1 定级时说得很清楚：8 个插件在门内是 `supported:true, verified:false`——**能跑，但每次启动都打一条「未逐条核对」的警告**。J2/J3 把三个 L3 插件（sticky / chat-archive-manager / mcp-console）的真机验证做完并写进了清单，剩下 5 个 L1/L2 插件一直没补。本轮就是补齐这 5 个：`auto-load-history`、`default-tuner`、`default-workspace`、`extra-context`、`local-plugin-manager`。

### 不采信历史结论

J1 已经有这 5 个插件的离线契约结论，但按根 `AGENTS.md` 的「同线内未逐条核对的 prerelease 允许带警告运行」这条，宣称 `verified` 是对外声明「已逐条核对」，**不能靠翻自己的旧记录**。所以每个插件都重新做了一遍符号存在性探针，再逐条写进它自己的 `AGENTS.md` 新小节（「J5：同线 prerelease，只改清单不改代码」）。

探针结果（全仓 `grep -rl --include='*.js'`，DSH `0.2.1-rc.2` 安装树）：

| 插件 | 关键符号 | 文件数 |
|---|---|---|
| `auto-load-history` | `loadThrough` / `loadOlder` / `SessionSnapshot` | 12 / 7 / 4 |
| `default-tuner` | `configEditor` / `configForms` / `sessionTitle` / `maxTitleBytes` / `fallbackMaxWords` | 5 / 20 / 8 / 2 / 2 |
| `default-workspace` | `workspaceRegistry` / `initializeDefault` / `insertBefore` / `startSession` | 11 / 17 / 37 / 7 |
| `extra-context` | `systemPrompt` / `interpolate` / `settings.section` / `settings.action` | 58 / 33 / 12 / 2 |
| `local-plugin-manager` | `writeFileAtomic` / `withFileLock` / `entries()` / `include:` / `dependencySpec` | 11 / 8 / 272 / 12 / 3 |

### 四处同源的具体落点

每个插件四处，逐字一致：

1. `package.json#dshCompatibility.verifiedVersions` → `["0.2.1-alpha.2", "0.2.1-rc.2"]`
2. lib 侧的 `VERIFIED_DSH_VERSIONS`（`local-plugin-manager` 在 `lib/profile-manager.js`，其余在 `lib/index.js`）
3. `install.sh` 的 `DSH_VERIFIED_VERSIONS`（**空格分隔**：`"0.2.1-alpha.2 0.2.1-rc.2"`，脚本按词分割消费）
4. 插件 `AGENTS.md` 首段的核对声明 + 新增的 rc.2 小节；`README.md` 的兼容段

**踩到的两个坑**（都是测试守卫先红才发现的）：

- **`default-tuner` 的文档腿有格式要求**：它的 `test/manifest.test.js` 用正则 `/逐版本核对清单\s*`([^`]+)`/`u` 解析 AGENTS.md，要求**单组反引号、空格分隔**。我最初写成 `` `0.2.1-alpha.2`、`0.2.1-rc.2` ``（两个反引号组），解析器只吃到第一个，测试直接红。改成 `` `0.2.1-alpha.2 0.2.1-rc.2` `` 才对。`README.md` 同理（`/逐版本验证：\s*`([^`]+)`/u`）。
- **`default-tuner` 的 `test/version-gate.test.js` 有硬编码清单**：`assert.deepEqual(VERIFIED_DSH_VERSIONS, ['0.2.1-alpha.2'])`。这个不是文档腿、是常量断言，必须单独改。相比之下 `local-plugin-manager` 的测试是 `[...VERIFIED_DSH_VERSIONS]` 从常量派生的，改 lib 就自动跟上——**同一个工作区里两种写法并存，改之前先 `grep` 一眼**。

### 判定

五个插件 `classifyDshVersion('0.2.1-rc.2')` 全部由 `{supported:true, verified:false}` 变成 `{supported:true, verified:true}`；`evaluatePluginCompatibility()`（rc.2 的真实实现）对五个包全部返回 `undefined`（无 unmet）。也就是说启动时那条「位于兼容发布线内，但尚未列入逐版本验证清单」的警告会消失。

闸门：`auto-load-history` 37/37、`default-tuner` 54/54、`default-workspace` 19/19、`extra-context` 75/75、`local-plugin-manager` 47/47，五个 `publish:check` 全绿（含 `pack:check` 的 tarball 白名单）。

### 本轮没做什么

- **没改任何业务代码**：五个插件的 `lib/`、`client.js` 一字未动，只动声明与文档。
- **没改版本号、没提交、没发版**：改 `lib/` 要发新版本才在用户机器生效，属发布动作，需用户授权。
- **没重跑真机**：`local-plugin-manager` 的 `e2e:check` 与 `gui:check` 未重跑，结论按 `dsh-app-boot`/`dsh-hmr` 的 diff 同源推断（这两包在本轮的改动分别是「抽出 `readBundlePatches()`」与「新增 module-files」，都不在 `link:` 卸载/重装链路上）。

### 可复用技巧

- **`verified` 声明要用真实分类器验，不要用 semver**：`semver.satisfies('0.2.1-rc.2', '>=0.2.1-alpha.2 <0.2.2', {includePrerelease:true})` 返回 `true` 只说明「在门内」，`verified` 是另一回事——要跑插件自己的 `classifyDshVersion()`。
- **改清单前先看测试怎么读**：文档腿（正则解析 Markdown）与常量断言（`deepEqual` 硬编码）是两类，后者不会因为改文档而变绿。先 `grep -n '0\.2\.1-alpha\.2' <插件>/test/` 看清有几处。

---

## J4：`settings.section` order 并列表正（2026-10-19，不涉及 DSH 版本）

J1 例行核对时顺带查出两处**既有**的 order 并列（违反根 `AGENTS.md`「同一个 slot 里多个插件不要复用同一档 order」）。本轮只做这一件事：把五个插件的 `SECTION_ORDER` 改成 100/110/120/130/140 连续分配，**不改版本门、不改兼容线、不动业务逻辑**。

### 分配

| order | 插件 | 常量 | 修复前 |
|---|---|---|---|
| 100 | `dsh-extra-context` | `client.js` 的 `SECTION_ORDER` | 100（不变） |
| 110 | `dsh-local-plugin-manager` | `client.js` 的 `SECTION_ORDER` | 100 ⚠️ 与 extra-context 并列 |
| 120 | `dsh-default-tuner` | `client.js` 的 `SECTION_ORDER` | 110 ⚠️ 与 mcp-console 并列 |
| 130 | `dsh-mcp-console` | `client.js` 的 `SECTION_ORDER` | 110 ⚠️ 与 default-tuner 并列 |
| 140 | `dsh-chat-archive-manager` | `SECTION_ORDER` + `NAV_ICON_ORDER`（跟随） | 120（不冲突，本次仅有下移） |

`dsh-chat-archive-manager` 的 `NAV_ICON_ORDER = SECTION_ORDER` 是赋值而非字面量，改分区档位时它自动跟随——`settings.action` 那个挂载点只需要一个"排在壳层 open-document(0) 之后"的位次，不必与分区同值以外的语义。

### 改动面

- **代码**：5 个 `client.js` 的 `SECTION_ORDER` 常量（只有 `chat-archive-manager` 额外涉及 `NAV_ICON_ORDER` 的跟随语义，无需改字）。注释一并订正——原先有一句"同仓库其它插件用 100，这里 110 避免同档撞车"，那是并列已存在时打的补丁，已替换成指向根 `AGENTS.md` 分配表的说明。
- **测试**：`dsh-local-plugin-manager/test/client.test.js`（两处 `order: 100 → 110`）、`dsh-chat-archive-manager/test/client.test.js`（两处 `120 → 140`，第 974 行的 `deepEqual` 也一并改）、`dsh-mcp-console/test/client.test.js`（`110 → 130` 两处）。这三处都是 `assert.deepEqual` 的硬编码期望值，不改必红；`dsh-extra-context` 与 `dsh-default-tuner` 的测试用的是 `>= 100` / 正则取值的弱断言，无需改。
- **文档**：根 `AGENTS.md` 的 Slot 一节新增「`settings.section` 的当前分配」表（**权威表**，新增插件往下顺延），并把「需要固定次序就 100/110/120 往上排」改成「从 100 起按 10 递增连续分配」；五个插件的 `AGENTS.md` 同步（历史核对记录里的旧数字**保留原文 + 标注"该常量 X 起改为 N"**，因为那是当时的实测记录，不能改写成假证据）。

### 验证

| 检查 | 结果 |
|---|---|
| `dsh-extra-context` `publish:check` | 75/75 + tarball 8 文件 |
| `dsh-local-plugin-manager` `publish:check` | 47/47 + tarball 10 文件 |
| `dsh-default-tuner` `publish:check` | 54/54 + tarball 8 文件 |
| `dsh-mcp-console` `publish:check` | 104/104 + tarball 12 文件 |
| `dsh-chat-archive-manager` `publish:check` | 78/78 + tarball 9 文件 |

### 为什么这次必须要发版

`client.js` 在发布物里，浏览器侧 bundle 是**每次页面加载从磁盘/安装包重新取**的——所以：

- 本机 `link:` 开发路线：刷新页面即可看到新 order，无需重启 `dsh web`（`client.js` 不进 Host 进程）。
- 用户机器（registry 安装）：**只有发了新版本才会生效**。按工作区规则「同线内向后兼容的功能新增走 minor」，这五个包各发一个 minor。**发版属受限操作，待用户明确授权**（`commit`/`tag`/`push` 一律不自行执行）。

> 顺带记一条：`settings.section` 只影响设置菜单里插件分区的**相对顺序**，不影响任何功能；这项改动风险极低，但"改了 `client.js` 就必须发版"这条判断本身是发布流程的一部分，别因为"只改了一个数字"就跳过。

---

## J2：`dsh-sticky-user-bubble` 四档视口几何复核（2026-10-19，`0.2.1-rc.2`）

J1 把「用户气泡文本投影改成 `conversation.user.text` 链式槽位」列为 `dsh-sticky-user-bubble` 的最大风险点，并明确建议真机复核——理由是插件的气泡克隆吃的是 `getBoundingClientRect()` 而不是选择器，而槽位委托会改变首帧渲染时机，静态读码看不出来。本轮就是那次复核。**结论：结构等价成立，六个几何常量全线一致，未发现新的 owner 层级，无需修复。**

### 环境与隔离

`DSH_HOME=/tmp/dsh-sub-021rc2/home`（从真实 `~/.dsh` **只读**拷 `storages/`、`workspaces/`、目标会话 `session-f8e6ec6b-…` 与 11 个被引用的附件对象）+ `dsh web --port 50953 --no-open` + 无头 Chrome 155 / CDP 9381（独立 `--user-data-dir`）。**全程未触碰用户的 3080**：收尾复查时 3080 仍是用户自己的 `dsh web --no-open`（同一 PID），隔离宿主按 `lsof -nP -iTCP:50953 -sTCP:LISTEN -t` 取 PID 并**先核对命令行再 kill**，Chrome 按 `--user-data-dir` 证明归属后停止，未按进程名杀。

### 两个场景是怎么造出来的

目标会话 `f8e6ec6b` 里原本既没有多附件气泡也没有 `@` 引用气泡（`data-ref-chip` 活体计数 0），所以本轮**在隔离副本里注入**了两条消息：

- **多附件气泡**（`34d6bd91…`）：3 张真实附件（对象从真实附件库只读复制）+ 8 段正文。
- **`@` 引用气泡**（`4a68ec41…`）：同一段正文，首行含 `@docs/compat-log.md` 与 `@dsh-sticky-user-bubble/client.js` 两个 token。

**三个必须知道的坑**（这次各踩了一遍，合计排查近四十分钟）：

1. **注入必须同时改 `agent/inbox/spliced` 和 `user/message` 两类事件**。同一段用户消息在会话文件里有两个事件：前者是 inbox 队列（`data.inserted[]`），后者是真正渲染的那条（`data.content`）。只改前者会出现「`zstd -dc` 里明明改了、页面上纹丝不动」的假象。
2. **会话文件不能整包重压成单帧**。DSH 的 zstd 容器是「header 帧 + 事件批次帧」，用 `zstd -3` 整包压成一个帧会让会话**直接从侧边栏消失**（内容一字未改也一样，本轮用变体 D 证伪了「是内容写坏」的猜测）。正确做法：`zstdCompress` 分帧，第一帧只放 header（`session` 行），其后每 100 行一帧，参数 `{ params: { [ZSTD_c_checksumFlag]: 1 } }`。
3. **改完会话文件必须删 `storages/session_projcache`**。投影缓存会复用既有投影，导致新内容不生效、甚至会话不显示。

另有一条量测口径的经验：**窄视口不要用「先窄后宽」的方式打开会话**——320/390 下侧边栏是抽屉形态，脚本化的工作区展开会失败。本轮改成先在 1280×900 打开会话，再用 `Emulation.setDeviceMetricsOverride` 切到目标视口，四档都稳定。

### 六常量 × 四档 × 两场景

每档都在两个场景下各自跑完整六项，**两场景结果逐数相同**：

| 常量 | 320×568 | 390×844 | 900×900 | 1024×768 |
|---|---|---|---|---|
| 绘制边界 / 阅读线 | 76 / 92 | 76 / 92 | 76 / 92 | 76 / 92 |
| 出现翻转点 | 底边 77 隐藏 → 76 就绪（`边界 + EPSILON 0.75`） | 同左 | 同左 | 同左 |
| 让位清距 | 16 | 16 | 16 | 16 |
| push 上限 | 102（最后 ready 帧 101） | 同左 | 同左 | 同左 |
| `clip-path` | `inset(push−16)`，push ≤ 16 为 `none` | 同左 | 同左 | 同左 |
| 三行折叠 | 86px（源 790px） | 86px（源 548px） | 86px（源 306px） | 86px（源 306px） |
| 展开高（入卡 332/292/252/212/172/132） | 300/260/220/180/140/100 | 同左 | 同左 | 同左 |
| composer seat 顶 | 440（展开被限到 332） | 716（限到 548） | 772（不触发） | 640（不触发） |
| 控制台 | 0 error | 0 error | 0 error | 0 error |

展开高逐档等于 `incomingTop − 16 − 92`，**误差 0**；底边逐档等于 `incomingTop − 16`。三行折叠恒 86 = 3×22 + 20，内容 wrapper 恒 66px。这些数值与 `0.2.1-alpha.2`（B7）**逐数一致，抖动 0**，远小于完成标准允许的 0.5px。

### 静态契约：槽位委托确实发生了，但没有移动 DOM 盒

| 核对点 | 结论 |
|---|---|
| `projectUserText` | 安装目录内 `grep` 计数 **0**（已删除，与 J1 一致） |
| `conversation.user.text` / `.node` | 均为链式槽位，链上叶子 `display:contents`，**不产生 DOM 盒** |
| 用户行结构 | 仍是 `Sixlwa_userRow > [Sixlwa_userStack（attachmentRow + bubble）, xzv4MW_actions]`，与 alpha.2 **同构** |
| `data-ref-chip` + `title` | **均保留**：引用气泡渲染 2 个 chip，`title` 为 `@docs/compat-log.md` / `@dsh-sticky-user-bubble/client.js`；**clone 里原样保留 2 个 chip 与同样 title** |
| `.Sixlwa_bubble` CSS | `padding:10px 16px`、`line-height:calc(22px + …)`，**逐字未变** |
| `[data-chat-turn-spacer]` / `[data-chat-motion]` | 前者存在（计数 1），后者计数 0（静态回放，与 B7 一致） |
| `[data-composer-seat]` | 仍是 scrollBody 直接子元素、`position:sticky` |
| overlay 层 | 仍 `z-index:20 / pointer-events:none / absolute / inset:0` |

这直接回答了 J1 留下的疑问：**槽位委托确实改变了首帧渲染时机（`actions` 与 `content` 现在由不同 owner 出），但因为 React 槽位不落 DOM 盒，`getBoundingClientRect()` 读到的一切都没变**——包括最敏感的「三行折叠高度」与「让位清距」这类间接依赖源气泡自然高度的量。

### 本轮没做什么

- **复核阶段没改任何插件代码**，量测与结论都在这一步完成；清单更新见下一节。
- **没覆盖目视部分**：滚动流畅度、真实鼠标 hover 手感、非 1 缩放/自定义字号，以及折行动画进行中的那一瞬（`[data-chat-motion]` 静态计数 0，脚本化回放够不到）。
- 未提交任何 git 操作。

### 后续：把 rc.2 写入验证清单（同日，未发版）

落地结论时修正了一个判断：**把 rc.2 写进 `verifiedVersions` 并不等于发布动作**。`verified` 在 `classifyDshVersion()` 里只驱动 `applyForVersion()` 那行「未逐条核对」警告，`supported` 才是决定插件是否 inert 的判据——写入前后判定矩阵里 `supported` 一个都没变（rc.2 由 `verified=false` 翻成 `true`，仅此一项）。真正的发布动作是 `package.json#version` 加 git tag；版本号仍是 `0.3.0`、registry 上已存在，`npm publish` 会被直接拒绝，天然闸门。

于是按「文档会漂移、常量和测试不会」的理由写入：四处同源（`package.json` / `lib/index.js` / `install.sh` / `manifest.test.js` 逐字断言）外加 `host.test.js` 两条守卫（rc.2 判 `verified=true`、`applyForVersion` 静默），`npm run publish:check` 28/28。`[Unreleased]` 段是本轮新引入的 CHANGELOG 惯例，仓库其余 8 个包都没用过。

### 可复用技巧

- **判断「页面没变」是内容问题还是缓存问题**：先改 `user/message`（渲染源），再看 `storages/session_projcache` 是否被复用。两者都排除后，才怀疑压缩容器。
- **zstd 容器要分帧**，判据不是「`zstd -dc` 能解出来」，而是「会话出现在侧边栏」。整包重压能解出完整 6509 行却让会话消失。
- **注入场景时用唯一标记词**（本轮用 `MAGIC-MARKER-7731`）先验证数据通路，再放真实内容，能省掉很多「到底是没渲染还是没生效」的猜。
- **四档视口的量测脚本要把「先宽后窄」写死**：窄视口用抽屉导航，脚本化的工作区展开不可靠。

---

## J3：两个 L3 插件的 rc.2 实跑（2026-10-19，`0.2.1-rc.2`）

J1 对这两个插件只做了**离线核对**（源码逐行 + 符号探针）。用户当时的判断是对的，也点明了原因：

> 「chat-archive-manager 依赖的 6 个类名与 detachEntered 计数两版一致，dsh-workspace 的 candidateMatches/missingSessionPaths 改动不在删除事务路径；mcp-console 的 dsh-mcp-client 逐字相同。但一个带永久删除事务、一个带动态挂载 + 凭据链，都需要实跑。」

这两个插件的失效代价不是「功能不可用」而是**不可逆数据操作**或**静默失效的挂载链**，所以本轮按「隔离宿主 + 既有验收脚本」实跑。**结论：两个插件的业务代码零改动、全部通过；另有一个验收脚本的兼容缺口被这次实跑暴露并修掉。**

### 隔离环境

| 项 | chat-archive-manager | mcp-console |
|---|---|---|
| `DSH_HOME` | `/private/tmp/dsh-cam-021rc2/home` | `/private/tmp/dsh-mcp-021rc2/home` |
| 端口 | **5947** | **5922** |
| profile 来源 | `dsh --profile web` 首次初始化（自动生成 web 模板） | 同左 |
| 插件安装 | `dsh plugin --profile web add link:…` | 同左 |
| 数据 | **自造**（零用户会话）：`prep-data.mjs` 按 `projectKey()`/`encodeSegment()`/`sessionFormatLogFilename()` 写合法 artifact | **手写两行** `dsh-mcp-client`（patchy2 + stdio fixture 20 个工具） |
| 浏览器 | 无（纯 HTTP） | 无头 Chrome 155 + CDP 9333 |

用户自己的 `127.0.0.1:3080`（PID 95049）全程未触碰；隔离进程按「端口 → `lsof -t` → 核对命令行含 `--port <端口>`」证明归属后停止，最后删掉两个隔离目录。

### dsh-chat-archive-manager：轮次 A 38/38 + 轮次 B 20/20

**轮次 A（宿主路由与边界，38 项全过）**：

- status：未认证 401 / 认证 200；`deletionSupported` / `restorationSupported` / `sessionQuiescenceSupported` **三布尔全 true**；`dshVersion` 精确等于 `0.2.1-rc.2`。
- 鉴权与 CSRF：`POST /delete` 与 `POST /restore` 缺 `x-dsh-chat-archive-manager-client` → 403；跨源 `Origin` → 403；`GET /delete` → 405；坏 JSON → 400；缺 id → 400。
- 拒绝路径（**零副作用**）：未归档 → 409；归档但存储缺失 → 404；仅 v3 → 501 且文案里是运行期派生出的 v4；v0 legacy → 501；两次拒绝后目录仍在、journal 无事务、`deletionSupported` 仍 true、不 quarantine。
- 恢复：`POST /restore` → 200 且归档集合 6→5、会话目录未被搬走；重复 → 409 `session-not-archived`。
- **实删**：纯 v4 zstd → 200、目录消失、trash 清空、journal 归 `transaction: null`、归档集合与 Workspace 席位同步收缩；**v3+v4 并存 → 200，整段目录连同 v3 兄弟文件一起消失**。

**轮次 B（中途中断 + 可恢复性闭环，20 项全过）**——用户点名要覆盖的一条，用 `chflags uchg` 让 `rename()` 真实失败来制造中断（**不是手搓假 journal**，journal 由插件自己写出）：

| 阶段 | 实测 |
|---|---|
| 运行期中途失败 | `POST /delete` → **500 `archive-delete-quarantined`**；journal 落成 `phase: prepared`；trash 0 条目；会话目录 inode `154492970` 保持 |
| 冷启动 quarantine | `deletionSupported=false`、`deletionCode=**deletion-recovery-required**`、`sessionQuiescenceSupported=false`、`restorationSupported=false`；`delete` 与 `restore` 都回落 **503** |
| **零自动处理** | 目录 inode **未变**（154492970）、artifact 原封不动、journal 未被改写、`phase` 仍 `prepared`、trash 未被清 |
| 人工清理后恢复 | 把 journal 置 `transaction: null` + 重启：`deletionSupported=true`、无 quarantine code、quiescence 与 restore 都恢复 true；**中断的会话仍在原位**（证明前一步确实没动过），此时 `delete` → 200、目录真的消失 |

> 两个 quarantine code **不一样是设计**，不是缺陷：冷启动发现非空事务走 `assertNoPendingTransaction()` → `deletion-recovery-required`；运行期删除中途失败走 `deleteOne()` 的 catch → `archive-delete-quarantined`。两者都让 `deletionSupported=false` 并拒绝后续操作。

### dsh-mcp-console：宿主侧 22/22 + 真机 GUI 52/52

**宿主侧 22 项全过**，覆盖用户点名的三项：

- **① 动态挂载 / 工具发现 / dispose**：`runtime=ready`、`versionSupported=true`、`mcpModule.ok=true`（`loader-import`）、`settingsAvailable=true`；手写行被读成只读 `profileTargets`；停用后 `live.state` 不再是 `mounted`（dispose 生效）。
- **② 凭据链**：写入一条 `env: { RC2_CRED_PROBE_TOKEN: 'credential:RC2_CRED_PROBE_TOKEN' }` → 设置写入被接收、**缺凭据时被拦下并指名键名**；把值写进 `.credentials.yaml` 的 `refs:` 段后**无需手动对账即挂载**（`credentials/reference-updated` → 对账闭环）。
- **③ 明文 0 次入载荷**：凭据明文在**全部 13 份响应载荷**里出现 **0 次**；URL 里的 token 明文同样 0 次；隔离 `.credentials.yaml` 权限 0600。
- 另加鉴权/CSRF 8 项：缺自定义客户端头 / 头值非 1 / 跨源 Origin / `sec-fetch-site: cross-site` → 403；缺 CSRF / 错 CSRF → 403；未知动作 → 400；方法不符 → 405。

**真机 GUI 52/52 全过**（脚本修好后连跑两轮）：分区渲染、只读块文案无实现细节、`+` 打开弹窗且不落盘、错命令验证失败并就地显示、fixture 验证通过后挂载并列出 **20 个工具**、官方浮层 `279x205` 在面板 `472x335` 内（`insidePanel=true`）、清单溢出提示可滚动且 `scrollTop` 从 0 变 232、移开鼠标浮层消失、编辑预填、停用即卸载、删除后宿主清单为空、**配置文件里的两行手写条目全程未被触碰**。

### 本轮唯一修复：GUI 脚本打开设置的兼容缺口

**症状**：GUI 验收首跑 **39 项红**，第一条 `设置导航出现「MCP 服务器」` 就失败，后面全线崩（分区没渲染，所有依赖分区内容的断言都拿不到东西）。

**定位过程**（关键是**不要**先怀疑被测插件）：

1. 宿主侧 22/22 全过 → 插件宿主半体没问题。
2. 解析 `__DSH_BOOT__`：插件条目在启动图里（`url: plugins/??dsh-mcp-console/client.js`，`inject: ['@deepseek-ai/dsh-client-ui-settings']`，壳层 settings 包齐全）→ 客户端 bundle 也进来了。
3. CDP 打页面：**0 条控制台错误**，页面正常，但**按钮清单里没有文本或 `aria-label` 为「设置」的按钮**——甚至宽视口 1440×900 也没有。
4. 点开账号菜单（`aria-label="账号菜单"`）后，「设置」出现，`role=menuitem` 的 `BUTTON`，`textContent` 是 `设置⌥⌘,`；点它设置面板正常打开，导航行 `["通用设置","模型","内置插件","Agent 预设","MCP 服务器"]` 齐全。
5. 读实现确认：设置入口是 `dsh-client-ui-settings-account` 的 `AccountMenu` 的 `items` 首项（`id: "settings"` → `openSettings()`），**全仓只有这一处**提供它（`layout` / `settings` / `settings-shell` / `sidebar` 都没有常驻入口）。

**是不是 rc.2 的回归？——不是**。`npm pack` 拉回 alpha.2 的 `dsh-client-ui-settings-account`，规范化掉版本号后比对该段：`id: "settings"` 的菜单项定义与 `onSelect` 触发逻辑 **逐字相同**（整个文件唯一的实质差异是 rc.2 的 `AccountMenu` 多一个 `avatarFailed` 形参，与入口无关）；alpha.2 的 `layout` / `settings-shell` 里同样没有常驻设置入口。**也就是说这个脚本假设在 alpha.2 上一样不成立**——它是脚本一直带着的缺口，只是被此前的环境形态掩盖了。

**修复**（`scripts/gui-flow.mjs`，+17/−2）：先直接点一次（兼容入口常驻的形态），点不到就展开账号菜单再点，两条都失败才带候选清单报死：

```js
const direct = await evaluate(`__gui.click('button', '设置')`)
if (direct?.ok !== true) {
  await evaluate(`__gui.click('button', '账号菜单')`)
  await sleep(800)
  const viaMenu = await evaluate(`__gui.click('button', '设置')`)
  if (viaMenu?.ok !== true) fail(`账号菜单里也点不到「设置」：${JSON.stringify(viaMenu)}`)
}
```

> 这改的是 `scripts/gui-flow.mjs`，**不在 `files` 白名单里**（不进发布物），所以**不需要发版**。

### 本轮踩到的三个坑（都可复用）

1. **隔离环境必须能进「已配置」状态，否则设置页根本进不去**。全新 `DSH_HOME` 初始化后页面停在欢迎页（只有「添加 API Key / 登录」），**连设置按钮都没有**。补一个占位 `DEEPSEEK_API_KEY`（写进 `.credentials.yaml` 的 `refs:` 段 + `.env`）后，模型选择器出现，页面才进入正常主界面。GUI 验收不调模型，占位值足够。
2. **`.credentials.yaml` 是结构化 YAML，普通凭据在 `refs:` 下**，不是顶层裸键。写成 `${KEY}: value` 会被 `dsh-credentials-local` 读不到，表现为「凭据写进文件了但插件仍报缺键」——这条会让人误判成插件的凭据链坏了。
3. **造会话 artifact 有两个硬约束**（踩了很久才定位）：① 压缩方式必须与 profile 的 backend 一致，**连「v3+v4 并存」目录里的 v3 兄弟文件也要压成 `.jsonl.zstd`**，混入明文 `.jsonl` 会让 backend 在 open 时抛 `encodingMismatch`，整个 workspace domain 打不开、插件停在 pending；② **v0 的物理 header 不接受 `isSeeded`**（它用 `seedLength` 表示 seeded），带上会被 `assertReleasedV0Keys()` 判成未知键并抛错，于是 backend 的 `readGenerationHeader()` 把它读成 `undefined`、会话从 `list()` 里整个消失，插件只能回 **404** 而不是期望的 501。另外 workspace 记录的 `createdAt`/`updatedAt` 必须是 **ISO-8601 字符串**（写成数字会让 domain 打不开、插件停在 pending）。

### 两个插件都没有改动的原因

- `dsh-chat-archive-manager`：删除事务依赖的私有 ABI（`AgentRegistry`、`detachEntered` 计数、`JsonlSessionPersistence` 的字段形状）在 J1 已逐包核对与 alpha.2 一致，本轮所有实跑路径（含 quarantine 与恢复）都在 rc.2 上按预期工作，没有需要适配的行为差异。
- `dsh-mcp-console`：`dsh-mcp-client` 代码同哈希、MCP SDK 依赖未再变；动态挂载 → `loader/volatile-update` → 对账 → dispose 整条链在 rc.2 上逐项通过，凭据链与脱敏也没有回归。

---
## J1：同线 prerelease 例行核对（2026-10-19，`0.2.1-alpha.2 → 0.2.1-rc.2`）

一次**例行**检查，不是跨线：运行版本从 `0.2.1-alpha.2` 升到 `0.2.1-rc.2`，两者同属 `0.2.1` 线（通道由 alpha 提到 rc）。工作区 8 个插件的门是 `>=0.2.1-alpha.2 <0.2.2`，按判据这属于「同线内未逐条核对的 prerelease，允许带警告运行」，所以本轮把每个插件的契约面重过一遍。

### 逐包 diff

`npm view` 显示组件数 85 → 86（新增 `@deepseek-ai/dsh-experimental-plugin-market-bundle`，只进了 `OPTIONAL_BUNDLES`，当前 profile 未使用，不影响组成）。82 个组件版本号整体上抬，`cordis`/`schemastery`/`cordis-plugin-*` 从 `-alpha.1` 转正式版（这三组规范化后**逐字相同**）。

**直接比对原始文件没有意义**：每个 `.js` 里都嵌着版本号字符串，`diff -rq` 会报几乎全红。本轮的有效做法是先 `sed` 把 `0.2.1-(alpha.2|rc.2)` 与几个 `-alpha.1` 后缀统一成 `<VER>`，再比——这一步把噪声从 19 个包几十个文件压到下表。**没做规范化的那一次 diff 得出的「所有包都改了」是假结论。**

规范化后真正动了代码的包：

| 包 | 实质变化 | 触及哪个插件 |
|---|---|---|
| `dsh-app-boot` | `evaluatePluginCompatibility` 语义重写（见下）；新增 `readBundlePatches`/`recomposeProfile`/`MovedDirectories` | 全部（间接，经启动装配） |
| `dsh-api-workspace-controller` | `follow()` 由同步返回改 `async *`，加 `remoteAccess.allows()` 过滤与 `replace` 帧 | `dsh-default-workspace` |
| `dsh-client-ui-chat` | 用户文本改走槽位，新增 `conversation.chat.user.content` | `dsh-sticky-user-bubble` |
| `dsh-client-ui-primitives` | **删除 `projectUserText`**，新增 `UserTextRun`/`ReferenceChip`/`HoverCardGroup` | `dsh-sticky-user-bubble`（属性级） |
| `dsh-client-ui-conversation` | 新增 `conversation.user.text` + `.node` 槽位树（alpha.2 为 0 次） | `dsh-sticky-user-bubble` |
| `dsh-client-connection` | `client.js` 拆成 `client.node.js`/`client.browser.js`，新增 `openConnectionWebSocket` 与 `interactions` | `dsh-mobile-compat`（已在门外） |
| `dsh-workspace` | `sessionPath` 改 `candidateMatches` + `missingSessionPaths`（ENOENT 容错） | `dsh-chat-archive-manager`（间接） |
| `dsh-client-ui-workspace` | fork 失败改走 frame-wide notice；`connectBlank` 按 `agentPreset` 去重 | `dsh-default-workspace` |
| `dsh-session-persistence-jsonl` | dispose 改 `ctx.effect` 生成器包装 | `dsh-chat-archive-manager`（间接） |
| `dsh-atomic-write` | `withFileLock` 支持 `signal` 中止 | `dsh-local-plugin-manager` |
| `dsh-hmr` | 新增 module-files（按 inode/size/mtime 找变更模块） | `dsh-local-plugin-manager`（间接） |
| `dsh-plugin-manager` | 新增 `./tools/locale/*`、`./locale/*` 子路径导出 | `dsh-local-plugin-manager`（读侧） |

逐字相同（含 manifest 只改版本号）的包：`dsh-client-store`、`dsh-client-ui-slots`、`dsh-client-ui-layout`、`dsh-mcp-client`、`dsh-session-format`、`dsh-util-values`、`dsh-experimental-session-titles-bundle`、`dsh-session-title`、`dsh-session-title-first-prompt-llm`（仅新增 locale）、`dsh-agent-loop`、`cordis`、`cordis-plugin-loader`、`schemastery`。`dsh-api-session-controller` 整体有大量改动，但 `loadOlder`/`loadThrough` 实现段与 `SessionSnapshot` 形状**逐字相同**。

### 三处需要特别记下的语义变化

**① `engines.dsh` 从「被忽略」变成「单方面决定一切」。** alpha.2 的 `evaluatePluginCompatibility` 只在 `peerDependencies` 里找 `@deepseek-ai/dsh*`；rc.2 的 `unmetRequirements()` 先看 `engines.dsh`，**有它就只看它、完全忽略 peerDependencies**。对本工作区影响为零（9 个插件都有 `engines.dsh` 且全在门内，实测 `evaluatePluginCompatibility()` 对 9 个包全部返回 `undefined`），但有两件事必须记清：

- 不满足时**不阻断启动**。bundle 侧 `throw` 被 `catch` 成 `skippedBundles.push(...)`，插件条目侧走 `deny(row, reason)` 把行 `disabled` 掉。我初读 diff 时误判成「会阻止启动」，读 `catch` 段才纠正。所以 `dsh-mobile-compat` 在将来 `0.2.1` 正式版下的表现是**被跳过**，不是把整个 `dsh web` 拦下来。
- 这条也解释了为什么「四处同源」不能省：`engines.dsh` 现在是有执法权的字段，写错不再是文档问题。

**② 用户气泡文本投影整体重构，但最终 DOM 没变。** primitives 的 `projectUserText`（rc.2 中 `grep` 计数 0）被删除，改由 `conversation.user.text` → `.node` 两级链式槽位渲染，叶子是 `UserTextRun`（`<span class=plainRun>`）与 `ReferenceChip`。这对 `dsh-sticky-user-bubble`（依赖气泡克隆与精确几何）是本轮最大风险点，逐项核对后结论是**结构等价**：

| 依赖项 | 结论 |
|---|---|
| `data-chat-flow-kind` / `-key` / `data-chat-anchor-key` | 计数 4/3/5，两版一致 |
| `data-ref-chip` + `title` | `ReferenceChip` 里两种返回分支都带（rc.2 的 `appearance` 取代 alpha 的 `referenceKind`，值语义不变） |
| `userRow` / `userStack` / `bubble` CSS | **逐字相同**；全包唯一几何变化是 `fileCard` 圆角 `radius-xl`→`radius-lg` |
| 中间层级 | alpha 在 `UserStyleBubble` 内联渲 `userStack`；rc 是 `renderFactorySlot("conversation.chat.user.content", …)`，而该槽位的 `UserContent` 组件**最外层仍是 `userStack`** — React 槽位不产生额外 DOM，所以 `userRow > [userStack, actions]` 结构不变 |
| `--dsh-chat-flow-gap` | 12px/16px 两处都在 |

即便如此仍建议真机复核：气泡克隆吃的是 `getBoundingClientRect()`，不是选择器，而「槽位委托」会改变首帧渲染时机（actions 与 content 现在由不同 owner 出），这类差异静态读代码看不出来。

**③ `follow()` 签名变化不影响 `dsh-default-workspace`。** 插件只用 `workspaceRegistry` 的 `list/create/delete/insertBefore/initializeDefault`（rc.2 中全部存在），从不消费 `follow()`。客户端侧只有 `uiWorkspace.startSession(workspaceId, {clearPreviousDraft:false})`，`rename/delete/insertBefore/refresh/getSnapshot` 计数不变。

### 离线网结果

| 检查 | 结果 |
|---|---|
| 9 插件 `npm test` | 468/468（37+78+54+19+75+47+104+26+28） |
| `tools/dsh-icons/build.js` + `check.js` | 无漂移（188 图标，Medium/Regular 各 94） |
| 导航图标几何 4 个插件 | `extra-context`/`chat-archive-manager`/`local-plugin-manager`/`mcp-console` 六项全过 |
| 9 插件 `npm run publish:check` | 全过 |

导航图标补丁的清单本轮更正了一次：先前只记了 `dsh-extra-context`，实际按 `data-*-nav-icon` 搜索有 **4 个**插件带这类 DOM 补丁，`grep -c` 计数为证。

### 顺带查出的两处既有违规（非本轮引入，**已在 J4 修掉**）

`settings.section` 同 slot 内 order 并列，违反根 `AGENTS.md`「同一个 slot 里多个插件不要复用同一档 order」（当时的现状，2026-10-19 起已改为 100/110/120/130/140 连续分配，见 J4）：

| order（修复前） | 插件 | 修复后 |
|---|---|---|
| 100 | `dsh-extra-context`、`dsh-local-plugin-manager` | 100 / **110** |
| 110 | `dsh-default-tuner`、`dsh-mcp-console` | **120** / **130** |
| 120 | `dsh-chat-archive-manager`（当时唯一不冲突） | **140** |

并列时只能靠注册顺序决胜，`bundle` 列表一调整就可能换序。

### 本轮没做什么（以及为什么）

- **没改任何插件源码**，因此 8 个插件的 `verifiedVersions` 仍是 `["0.2.1-alpha.2"]`。门内版本本来就是 `supported:true, verified:false`（带警告运行），加 `rc.2` 是对外宣称「已逐条核对」，属发布动作；而改 `lib/` 必须发新版本才生效，需用户授权。
- **没动 `dsh-mobile-compat`**：用户明确选择只记录。它仍在 `>=0.2.0-rc.2 <0.2.1` 门内 inert，跨线须单独开一轮重跑整张浏览器尺寸矩阵。

### 可复用技巧

- **逐包 diff 一定要先抹版本号**，否则 `diff -rq` 全是噪声；判据用「规范化后仍不同」而不是「`diff` 有输出」。
- **解压多个同前缀包必须各用独立目录**。本轮把 `dsh-session-title`、`dsh-session-title-first-prompt-llm`、`dsh-session-title-all-prompts-llm` 解到同一层级，导致后两者覆盖前者、搜出「字段不存在」的假结论；改成 `mkdir -p <完整包名>-<版本>` 才对。
- **`dsh-app-boot` 的兼容判定可以离线直接调**：`require('@deepseek-ai/dsh-app-boot/lib/index.js').evaluatePluginCompatibility(manifest, {}, '<版本>')` 传第三个参数就能对任意版本求值，不用起宿主。
- 判断两个 prerelease 是否同线，别只看 semver `satisfies`（`>=0.2.0-rc.2 <0.2.1` 对 `0.2.1-rc.2` 在 `includePrerelease` 下也返回 `true`），要跑各插件自己的 `classifyDshVersion()`。

---

## I1：跨线后的发布审计 + 修 `release.yml` + 清理 tag 命名空间（2026-10-10）

8 个插件（除 `dsh-mobile-compat`）跨到 `0.2.1-alpha.2` 线、各自发布之后，做的一轮**独立收口校验**（不看各轮自述，只验四处同源、离线网、真实运行态）。本轮**不改任何插件源码**，只修工作流的发布收尾逻辑与 tag 命名空间。

### 校验结果（8 项，全过）

| 校验 | 结果 |
|---|---|
| 四处同源（`package.json` + `engines.dsh` + lib 五常量 + `install.sh` 五常量） | 8 个全一致，1 个故意例外（`dsh-mobile-compat` 仍在 `0.2.0` 线） |
| 单测 | 458/458 |
| 图标网 `check.js` | 无漂移（188 图标、Medium/Regular 各 94） |
| `npm run publish:check` × 8 | 全过 |
| registry 版本 vs 本地 | 8 个逐一相符 |
| SLSA provenance | 7 个新版本全部有 |
| `npm ci` 锁一致性 | `dsh-local-plugin-manager` 通过（那个曾让 0.4.0 首发失败的坑已堵） |
| **真实运行态** | 同一组状态路由：**换线前全部 404 → 换线后全部 401/200** |

最后一条是本轮最有价值的取证方式：**401 不是失败，是"路由已注册、只拒无浏览器 cookie 的 curl"**（对照组：不存在的路径仍 404）。想确认一批宿主半体有没有真的注册，这比读日志可靠——D1 轮记过的「靠 cordis 日志取证」是错误的取证方式，而路由状态码不会骗人。注意 `dsh-mobile-compat` 的宿主路由**照样在答**：它没有宿主门，门在 client bundle + `install.sh`（B4 轮实测过的那条）。

### `release.yml` 的 bug（本轮唯一的实质修复）

```yaml
# 解析并校验 tag
RAW_TAG: ${{ github.event.inputs.tag || github.ref_name }}   # ← 这个值被正确校验
# 但校验通过的 tag 没有被写出成 output

# 创建 GitHub Release（原样）
TAG: ${{ github.ref_name }}                                  # ← 用的是 ref_name，绕过了校验值
gh release create "$TAG" ...
```

`push` 触发时 `github.ref_name` 恰好等于 tag 本身，所以**这个错一直没暴露**；一旦走手动 `workflow_dispatch`（新包首发的第 ③ 步正是它），`github.ref_name` 变成分支名 `main`，于是：

- Release 的 **tag 名变成 `main`**、标题仍是 `dsh-default-tuner@0.2.0`
- **并且真的创建了一个名为 `main` 的 tag**（`gh release create` 对不存在的 ref 会顺手建 tag），固定在那次派发的 `head_sha`（`4a5b239`）
- 后果不只是"多一个 tag"：`main` 同时是分支名与 tag 名，**此后每条引用 `main` 的 git 命令都打印 `warning: refname 'main' is ambiguous`**
- 这也是「发布后核对三件事」第三件**查不到**的原因——按 `dsh-default-tuner-v0.2.0` 去查会得到"不存在"，而它其实存在，只是挂在别的 tag 上

修法（提交 `1e5f890`）：解析步骤加 `echo "tag=$TAG" >> "$GITHUB_OUTPUT"`，创建步骤改用 `${{ steps.target.outputs.tag }}`。这样两种触发路径都只用**被校验过的那个 tag**，顺带解决"手动触发时 `credentials` 依赖 `github.ref` 仍指向分支"的隐患。

取证时的两个弯路，记下来省得重走：

1. **别在 `gh release list` 里按标题找**：列表显示的是**标题**（`<包名>@<版本>`），可能看着完全正确却挂在错 tag 上。只用 `gh release view <tag>` / `gh api .../releases/tags/<tag>` 按 tag 名查。
2. **`npm view <包> dist.attestations` 只证明是 OIDC 发布，不证明挂在哪个 tag 上**。两者证据链是分开的：产物对不对看 npm，tag 挂得对不对只能看 git refs。

### 清理的两个残骸

| 残骸 | 成因 | 处置 |
|---|---|---|
| `refs/tags/main` → `4a5b239` | 上面那个 bug 的产物 | 远端 + 本地都删。**远端删了不会同步到本地**（`git push` 不做这件事）——本地那份是靠用户提醒才发现的，只验远端会漏 |
| `dsh-local-plugin-manager-v0.1.4` → `df6cab4` | 发布**失败**后留在本地的 tag，从未推送（npm 上 0.1.3 → 0.1.5 跳过 0.1.4，无 Release） | 删本地 tag。留档完整 SHA：`df6cab4d56352e420e3a700e42e7cb655379a278`，2026-09-17 |

清理后：本地 / 远端 tag 集合 **51 = 51 完全一致**，且 51 个全部符合 `<插件名>-v<版本>` 形式。

### 顺带修好的一处系统性瑕疵

横向看 7 个 Release 的自动生成说明，**2 个**的 `Full Changelog` 比较链接指向 `main`（不只有 tuner）：`dsh-default-tuner-v0.2.0`（`...dsh-auto-load-history-v0.3.0...main`）与 `dsh-chat-archive-manager-v0.3.0`（`...compare/main...`）。用显式 `gh release edit --notes-file` 改成真实 tag 之间的比较（基线 tag 用远端 tag 列表核实过，没有凭推测编版本号）。**这处值得修的原因**：正文带 `main` 时，用 `gh release view` 读到的就是 `main`——本轮排查一开始正是被它误导的。

一处如实说明：本想重新生成自动说明让 GitHub 自己算基线，但用错了端点（`gh api -X POST .../releases/tags/<tag>` 返回 404），于是改成手工替换。所以这两条基线是按"上一个已发布 tag"定的，**指向的 tag 都真实存在、语义正确**，但与 GitHub 自己会选的不一定相同。

### 可复用结论

- **发布收尾 = 三件事 + 一条**：registry 版本、provenance、**按 tag 名查** Release，再加 **tag 命名空间一致性**（`comm -3` 比本地与远端）。前三件事查不出 tag 污染。
- **删 Release 是破坏性的**（连带删掉那个 tag），但**不丢包**——npm 上的版本独立存在，tag 只是提示。所以修挂错的 Release = 先 `--json body` 备份说明，再按正确 tag 重建。
- **隔离宿主 + 真实路由状态码**是验证"一批宿主半体是否真的注册了"的最省事手段，比读日志可靠。

---

## B8：L3 跨线 `dsh-chat-archive-manager`（2026-10-10）

运行版本 `0.2.1-alpha.2`，上一验证线 `>=0.2.0-rc.2 <0.2.1`。插件**整体换线**到 `>=0.2.1-alpha.2 <0.2.2`（`DSH_RELEASE_LINE='0.2.1'`、`DSH_RELEASE_FLOOR={channel:'alpha', sequence:2}`、清单 `['0.2.1-alpha.2']`）。**本轮不改版本号、不提交、不发版**。业务代码一字未改：改动只有版本门（`lib/index.js` + `install.sh` 五个常量，照抄 H1/G1 形状）、三条测试守卫、一句 `client.js` 注释与四份文档。

它是带**永久删除事务**的 L3 插件，所以结论不能靠"包名没变"或"整体提升"推断：必须同时给出「逐字相同」与「改了但够不着」两类证据。

### 逐包 diff（296 个 `@deepseek-ai/*` 包 × 2 版，逐文件 sha256）

方法：`npm view @deepseek-ai/dsh@<版本> dependencies` 拿顶层组件清单（91 项，其中 90 项版本号变化、9 个实验包新增、6 个被移除），用 `npm install --package-lock-only` 解析出**两版各自的确切包清单**（old 296 / new 307），再按 `包名@确切版本` 从 registry 拉 tarball；**new 侧直接用运行安装树**并先自证一致（lockfile 与实际安装逐包对版本：0 处不符；缺的 8 个是其它平台的原生包与 meta 包本身）。

真正改了**运行时 JS** 的包只有十来个，其余全是 README / `.d.ts` / `package.json` / 与本插件无关的模块。与本插件同一条链沾边的逐个证据见插件 `AGENTS.md` 的 `0.2.1-alpha.2` 记录表，这里只摘结论：

| 类别 | 包 | 结论 |
|---|---|---|
| 整包 `lib/*.js` **逐字相同** | `dsh-workspace`、`dsh-agent`、`dsh-session-format`、`dsh-session-format-catalog`、`dsh-session-persistence`、`dsh-client-ui-settings`、`dsh-client-store`、`dsh-client-ui-slots`、`dsh-api-workspace-controller` | sha256 全等；`dsh-workspace`/`dsh-agent` 只额外**删掉**了 `lib/invariant.js` 与 `./invariant` 导出（插件从不引用） |
| 改了但**够不着**删除事务 | `dsh-session`（新增实验性 plugin record + `Session.append` 拆 `publicationEntry()`/`commit()`；`SESSION_FORMAT_VERSION` 仍是 4；`SessionStore` 区域只改注释与导出表）、`dsh-agent-loop`（**factory dispose 成功路径顺序逐行未变**，唯一结构性变化是 `scope.dispose()` 挪进独立 `try/catch`——旧版 cancel/whenIdle 抛错会跳过它，新版尽力清完再抛 `AggregateError`）、`dsh-session-persistence-jsonl`（4 个 hunk：migration worker 等自然退出、`readGenerationHeader()` **只把返回值包装成 `{header, formatStatus}`**、`stat()`/`list()` 各多一个附加键）、`dsh-storage-domain`（一句注释）、`dsh-host-webserver`（`register(route)` 函数体逐字相同，改动在 HTTPS/压缩中间件）、`dsh-client-connection`（`requestRejection()` 签名与 `undefined\|401\|403` 值域未变，新增 carrier host/protocol） | 插件的读取面 `snapshot.header`/`revision`/`sizeBytes`、`locate()` 的 `{kind:'jsonl', path}`、tracker 的 `openHandles`/`writers`/`pending`/`hasPending`/`pendingEntries`、registry 三个 Map 缓存与 `unarchiveSession()` 全部未变 |
| 与删除事务无关的改动 | `dsh-app-boot`、`dsh-plugin-manager`（启动期 profile/bundle 解析与补丁层：`ProfileRuntimeResolution`、`normalizeShippedProfile` 写回、official-bundles 目录、`parseInstallSpec`/`readPolicy`） | 插件在运行期**完全不引用**这两个包（`lib/*.js` 与 `client.js` 里 0 命中，也不注入它们的服务） |

### 隔离宿主三轮（`DSH_HOME=/private/tmp/dsh-cam-021-home`、端口 5947 / 基线 5948；用户的 3080 未触碰）

数据仍是**本轮自造**的（canonical 路径的合法 header artifact、零用户会话数据、v4/v3/v0 三种 generation、统一 zstd 压缩）。流程这一轮**脚本化**了（`prep-data.mjs` + `lib.mjs` + `run-a.mjs`/`run-b.mjs`/`run-baseline.mjs`），断言按项计数：

| 轮次 | 项数 | 关键结果 |
|---|---|---|
| 范围外基线 | 5/5 | 插件换回 HEAD 的旧门（0.2.0 线）后 `GET /status` → 404、`POST /delete`/`POST /restore` → **405**（壳层 fallback 的方法拒绝，非插件路由）、随机路径 404、boot 仍广告 client bundle（版本门只管 Host 半体） |
| A：路由与实删 | 68/68 | status（未认证 401 / 认证 200，三布尔全 true，`dshVersion: "0.2.1-alpha.2"`、`dshVersionVerified: true`）；restore 往返 8→7 且 W2 席位保留、重复 409；请求边界 403/403/415/400/405/401/400；准入 409/404；仅 v3 → 501、v0 legacy → 501（generation 运行期反解、**journal 文件都没创建**）；v3+v4 并存整目录搬移实删 200、纯 v4 zstd 实删 200（trash 清空、journal 归 `null`、归档集合与 W1 席位同步收缩）；boot graph combo URL + `inject` 三条 + 取回内容以源码逐字节开头 + 裸路径 404 |
| B：中断与可恢复性 | 65/65 | trash 根 `chmod 500`（先 `mkdir` + 前置断言"确实不可写"）→ delete → **500 `archive-delete-quarantined`**，journal 停在 `phase:"prepared"` 且 witness（目录 inode、日志 inode/size、文件名、header.id）完整；S8 目录 inode 与日志 size 未变、trash 0 项、记账未动；运行期降级三布尔 false + `deletionCode: archive-delete-quarantined` / `restorationCode: deletion-recovery-required`，该会话与**其它**归档会话的 delete/restore 全 503；冷启动后 journal sha、目录 inode、日志 inode/size 逐项一致、trash 仍空（此时 `deletionCode` 是 `deletion-recovery-required`）；把 witness 改写成上一代 `session.v3.jsonl.zstd` 后冷启动仍被认出、journal sha 与 inode 未变、trash 未创建；人工清空事务 → 重启 → 三布尔恢复 true、重试删除 200、目录消失、trash 清空、journal 归 `null` |

### 闸门与离线网

- `npm run publish:check`：78 项测试 + `node --check` + `bash -n` + tarball 白名单（9 文件 / 50243 字节）全绿。
- `node tools/dsh-icons/check.js`：无漂移（188 个图标，Medium/Regular 各 94，工作区插件导入全部存在）。
- `node tools/dsh-icons/verify-nav-icon.js --plugin dsh-chat-archive-manager --measure`：六项全过。
- 四处同源逐字核对通过（`package.json#dshCompatibility` + `engines.dsh` + `install.sh` 五个常量 + `lib/index.js` 四个常量 + 文档）；**版本号未动**（仍是 `0.2.0`）。

### 踩坑与可复用技巧（跨轮有效）

- **范围外基线的 POST 路径不是 404 而是 405**：DSH 的 fallback（SPA dist server）只接受 GET/HEAD，POST 到任何未注册路径都被它以"方法不允许"拒掉。所以"插件确实 inert"的判据要写成「GET /status 与随机路径同码 404；POST 得到 405（壳层行为）」，不要照抄上一轮"三个路由全 404"的记法。
- **造隔离数据的第三条硬约束：历史 generation 的 header 自 v2 起必须带 `delegationDepth`**。缺了会让 `catalog.readHeader()` 返回 `malformed`（`released v2 physical header lacks delegationDepth`），`readGenerationHeader()` 对 `malformed` 返回 `undefined`，于是 artifact 在 `list()` 阶段被静默跳过——测出来是 **404 而不是 501**，看起来像"插件把旧 generation 判错了"。合法最小形状：v4 `{type,version:4,id,createdAt,cwd,delegationDepth,isSeeded:false}`；v3 同字段换 `version:3`；v0 去掉 `isSeeded`。
- **macOS 上路径必须用 `realpath` 形式**：`/tmp/...` 与 `/private/tmp/...` 混用会让 `WorkspaceRegistry` 的席位校验（id + canonical cwd membership）在 `mutate()` 里把 `sessionIds` **静默 prune 掉**，`bootstrap()` 还会另建一个 `/private/tmp/...` 的工作区。表现是"席位断言假通过（空数组不含目标 id）+ 席位保留断言失败"。造数据、workspace.json 的 `path` 与断言都要用 canonical 路径。
- **冷启动与运行期的 quarantine code 不同**：运行期中断走 `currentSnapshot()` 覆盖 → `deletionCode: archive-delete-quarantined`；冷启动走 `createArchiveDeletionService().initialize()` 失败分支（`deletionService` 未建立）→ `deletionCode = deletionUnavailable.code = deletion-recovery-required`。两者都是 quarantine、都 503，断言要分开写。
- **就绪判据不能用插件自己的路由**：范围外基线里 `/status` 必须是 404，用它做 `waitForReady` 会永远等不到 200。改用首页（未认证 401 / 认证 200）。
- **宿主进程由脚本 `spawn` 并 `child.kill()`**：这样"归属"天然可证明，不需要按端口猜。收尾时若发现遗留进程（脚本异常退出会留下子进程），按 `lsof -nP -iTCP:<端口> -sTCP:LISTEN -t` → `ps -Eww` 读 `DSH_HOME` + 命令行 `--port <端口>` 双重确认后再 kill（本轮就是这样清掉了一个 5948 上的遗留实例）。
- **注入类用例的前置断言不能省**：`chmod 500` 前先 `mkdir -p`（trash 根只在第一次事务时创建），并断言"探测文件确实写不进去"，否则 `chmod` 静默失败会把删除直接跑成 200、断言变成假阳性/假阴性。

### 仍未覆盖

- **真机 GUI 的 live 卸载路径**（打开归档会话 → 永久删除）：本轮仍是无头隔离宿主 + 源码逐行 + 单测三层证据，没有真机补跑；`PUBLISHING.md` 里这条的"尚未真机补跑"标记已扩展到 `0.2.1-alpha.2`。
- 设置页导航行与归档管理页的**纯视觉项**（图标几何已由 `verify-nav-icon.js --measure` 离线钉住）。
- **发布未做**（用户本轮明确要求不改版本号、不提交）：要让本轮的换线生效必须另开一轮改 `package.json#version`（跨线走 minor）→ 写 CHANGELOG → `publish:check` → 打 tag → OIDC 发布。

---

## B7：L3 跨线 `dsh-sticky-user-bubble`（2026-10-10）

`dsh-sticky-user-bubble` 从 `>=0.2.0-rc.2 <0.2.1` 换到 **`>=0.2.1-alpha.2 <0.2.2`**，运行版本 `0.2.1-alpha.2`。**本轮不改 `package.json#version`、不提交、不打 tag、不发版**（留给用户授权的发布轮）。**业务代码一字未改**：改动只有版本门（`lib/index.js` 的五个常量 + `install.sh` 的五个常量，照抄既跨线插件的基准形状）、`package.json` 的 range/engines/清单、两条测试守卫（`test/host.test.js` 的版本矩阵、`test/manifest.test.js` 的逐字断言）、`README.md` 要求节与四份文档。

这是同一插件继 B4（0.1.7 → 0.2.0）之后的第二次换线，结论形状一致：**六个几何常量重新量出、与上一线全线一致**。差别在于本轮上游包不是「几乎没动」而是「结构性新增但非破坏」，所以先做逐行分类、再量几何。

### `dsh-client-ui-chat` 的逐行 diff 分类（`npm pack` 两版 + 内联 CSS 逐模块规范化比对）

`lib/client.js`：0.2.0-rc.2 = 12515 行 / 565KB → 0.2.1-alpha.2 = 13944 行 / 616KB；行 diff 58 个 hunk、−5058/+6487 行，但**多重集去重后只有 −330/+1759 行真正新增**（其余是位置搬移，与 H1 的判断一致）。三类内容：

| 类别 | 结论 |
|---|---|
| 内联 CSS | 17 段 CSS 模块：**13 段按模块哈希前缀规范化后逐字相同**；4 段不同且**没有值级几何变化**——`EvIC1a`：flow-gap 选择器 `.column>` 放宽为 `:is(.column,[data-slot="conversation.chat.flow"])>`（值仍是 `var(--dsh-chat-flow-gap,6px)`）、新增 `.turnSpacer{height:0}` 与 `[data-chat-motion]` 的 `transition:margin-top .16s`；`O_Ebla` 只多两条同样的 motion 规则；`lcKema` 把 `[data-disclosure-row]` 换成 `[data-disclosure-header]`；`bOPqQW`（StatsPills）把 root 的盒模型/字号规则挪到 `.anchor` |
| 类名表 | 18 个 CSS 模块的 `X_module_css_default` 映射：只有 ChatView 多一个 `turnSpacer`、StatsPills 少一个 `root`，其余逐字相同。**“类名表大面积变化”的表象来自 `css$N`/`tagId$N` 变量编号位移**（`css$17` → `css$14` 这类），不是类名本身变了 |
| JS | 新增 `flow-motion.js`（233 行）/`ChatFlow.js`（77）/`ReasoningContent.js`（26）、`nodes.bottomSource(key)`（`EMPTY_BOTTOM_SOURCE` 是它的空实现）、`TurnProcessViewEntry.collapsed`；打包依赖升级 `@tanstack/virtual-core` 3.17.7→3.17.8、`@tanstack/react-virtual` 3.14.9→3.14.10，`@deepseek-ai/dsh-util-values` 新进包体 |

**插件读的标记逐个核对（chat 包内计数）**：`data-chat-anchor-key` 5/5、`data-chat-flow-key` 3/3、`data-chat-flow-kind` 19/19、`data-chat-node-key` 1/1、`data-chat-group-part` 3/3、`data-chat-paging-anchor` 3/3（新旧完全相同）；新增 `conversation.chat.flow` 12 处、`data-chat-motion` 16 处、`data-chat-turn-spacer` 2 处。

### 两条 0.2.1 的新结构（对插件无破坏，但要记进升级清单）

1. **行容器多了一层**：`[data-slot="conversation.chat.flow"]`（类名为空、高度 0）成了行的直接父元素，`.EvIC1a_column` 是它的父。插件取到的 flow 仍是 `.EvIC1a_column`（`[data-chat-flow]` 计数 492 不变 → `visibleFlow()` 语义不变），`readingInset` 取 `flow.parentElement`（`.EvIC1a_scroll`）仍是 16px；chat CSS 里那些 `:is(.column,[data-slot=…])>` 的放宽就是为它做的。
2. **opt-in 折行动画**：`flow-motion.js` 在 `[data-chat-motion]` 作用域内折叠行时写 `height`/`margin-top`/`opacity` 过渡（≤240ms）、把移除的高度记到 `[data-chat-turn-spacer]`、并按需把滚动祖先的 `overflowAnchor` 置 `none`。静态会话实测 `[data-chat-motion]` 计数 **0**、spacer `height:0`。插件只在滚动/RO/rAF 触发时重算 `incomingTop`，而折叠期间 flow 总高被 spacer 顶住（RO 可能不触发）→ 理论上存在 ≤240ms 的陈旧 `push`；本轮脚本化量测是静态回放，**覆盖不到这一瞬**，已写进插件 `AGENTS.md` 的「仍未覆盖」。

### 六个几何常量（隔离宿主 + 无头 Chrome 155/CDP 9371，视口 1512×813）

| 常量 | `0.2.1-alpha.2` 实测 | 与 `0.2.0-rc.2` 的差异 |
|---|---|---|
| 出现阈值 | 边界 **76**（= `scrollRect.top`）、阅读线 **92**；底边 140/100/92/84/80/77 全隐藏，**76 → `ready`**（落点 92）；细扫翻转点 = 边界 + `EPSILON(0.75)` | 完全一致 |
| 让位清距 | 卡片拉近后 +4px 步进：清距从 236 递减，**到 16 后恒定**；push 2→100，交接帧 `incomingTop = 92` 翻 `inactive-source-visible`、host 清空；push 上限 **102 = 86 + 16** | 完全一致（B4 的 102 同样是「上一帧 100、交接帧 92」） |
| `clip-path` | 逐帧 `inset(push − 16)`（push 18→100 对应 `2px`…`84px`；push ≤ 16 为 `none`） | 完全一致 |
| 三行折叠 | 源气泡 218px → clone **86px** = 3×22 + 20；wrapper 66px、`scrollHeight` 198px、`overflow:hidden` | 完全一致（同一行 `13:input-messagee5e14446…`） |
| 展开上限 | 452/392/332px：自然全高 218、底边 310；292/252/212px：**184/144/104** = `incomingTop − 16 − 92`，底边 276/236/196，wrapper 切 `overflow-y:auto`；172px 时窗口 64 < 折叠高 86 → 保持三行 | 完全一致 |
| 展开不越过 composer | 1512×813：seat 684.5、`availableHeight` 577；压到 1512×420：seat 292、`availableHeight` **184**、展开高正好 184、底边 276 ≤ 292 | 完全一致 |
| 跳回 | `scrollTop 6152 → 5902`，源气泡 top 回到 92 | 一致（终点同为 5902） |
| 控制台 | 0 error / exception | 一致 |

隔离环境事实：**B4 轮的 `/tmp/dsh-020-home` 里 `sessions/<workspace>/` 只剩空目录**，本轮从真实 `~/.dsh` 只读拷 `storages/`、`workspaces/` 与目标会话重建了 home；`dsh plugin --profile web add link:<目录>` 在新 home 里自动初始化 profile。目标会话仍是 `f8e6ec6b`（4350 行 / 53 用户行 / 492 flow，与上一线逐数相同）。

### 其它契约包（插件点名的那些）

| 包 | 结论 |
|---|---|
| `dsh-client-ui-conversation` | `data-composer-seat` 1/1、`data-conversation-scroll` 3/3 计数不变（lib 有 diff，但插件读的标记一字未动） |
| `dsh-client-ui-primitives` | `data-ref-chip` 2/2、chip `title` 路径不变；导出表只新增 `CommandText`/`InlineEditor` |
| `dsh-client-ui-layout`（不在 H1 的包里，本轮单独 `npm pack` 两版） | `.overlayLayer` 规则逐字相同（`z-index:20; pointer-events:none; position:absolute; inset:0`）、`shell.overlay` 声明不变；新增 `shell.bottom` 槽 + `bottomRow`（`grid-template-rows:100%` → `minmax(0,1fr) auto`）与字族变量——实测 scrollport 底边 813 / 座位 684.5 不变 |
| `dsh-client-ui-session` | `retainedBy.mainView ?? 0` 三处命中不变（当前会话解析仍成立）；插件在隔离宿主上确实取到会话并进 `ready` |
| `dsh-client-ui-slots` / `dsh-client-store` / `dsh-client-ui-settings` / `dsh-settings` / `dsh-config-editor` / `dsh-atomic-write` / `cordis` / `schemastery` | 整包 `lib/` 0 差异（沿用 H1 的比对结果） |

### 闸门与离线网

- `npm run publish:check` 全绿：28 项测试 + tarball 8 文件（27213 字节）。
- 全仓 9 个插件 `npm test` **458 项全过**（37/78/44/19/75/47/104/26/28，0 失败）。
- `node tools/dsh-icons/check.js` 无漂移（188 个图标，Medium/Regular 各 94，插件导入全部存在）。
- 四处同源 14 项脚本核对全过；`install.sh` 版本门离线矩阵：`0.2.1-alpha.1` 拒绝、`alpha.2/alpha.3/beta.1/rc.1/0.2.1` 兼容、`0.2.0/0.2.0-rc.2/0.1.7-rc.2/0.2.2` 拒绝，逐版本清单只认 `0.2.1-alpha.2`；版本号未动（仍是 `0.2.0`）。

### 踩坑与可复用技巧

- **让位/展开量测要先把下一张卡片拉近**：目标用户行后隔着 ~1000px 助理内容时，从「气泡底边 = 边界」起步的 +4px×24 帧全在未夹紧区间，量出的是「清距随滚动单调递减」的假结果（第一轮实测踩到）。正确做法：先按 `incomingTop − (cloneBottom + gap + 240)` 平移一次再步进，并在同一循环里跑到候选交接（`incomingTop = 阅读线`）才看得到 push 上限与 host 清空。
- **判「diff 里到底改了什么」要三道筛**：① 内联 CSS 先按模块哈希前缀规范化再比（否则哈希位移淹没真差异）；② JS 用多重集去重去掉位置搬移（−5058/+6487 → −330/+1759）；③ 类名表单独抽出来比（`css$N` 编号位移会被误读成「类名表变了」）。
- **别假设旧隔离 home 还能用**：B4 的 `/tmp/dsh-020-home` 会话目录已被清空、profile 清单也不在；新 home = 拷 `storages/` + `workspaces/` + 目标会话目录，再 `DSH_HOME=… dsh plugin --profile web add link:<插件目录>` 自动初始化。
- **侧边栏展开要点 chevron**：工作区行（`[role=treeitem]`）里的两个 `button` 是「操作」与「新建会话」，点行本身或这两个按钮都不会展开，必须点 `row.querySelector('[class*=chevron]')`（本轮两轮探针才定位）。
- **量测脚本要自带收敛与稳态等待**：`dsh-auto-load-history`（已跨线）会真的补齐历史，落点定位仍须收敛式；本轮收敛上限 8 次 / 420ms、落点误差 ≤0.2px，且行数「连续 3 次不变」才开测。
- **并行会话会同时改同一份 `docs/compat-log.md`**：本轮写档案时撞上另一会话正在追加 B8（`dsh-chat-archive-manager`），`edit` 连续两次因「文件已变」失败——重读一次再改即可，别用整文件覆盖写。同一段时间根 `AGENTS.md` 也被对方连续改写：我的 `git add` 因此带上了对方刚写的最新线清单（内容正确，但提交信息里「7 个在门内 / 2 个仍在 0.2.0 线」与内容里的「8 个 / 1 个」对不上）——**在并发工作区提交前先看一眼暂存内容，别只信自己写下的提交信息**。

### 发布（2026-10-10，用户授权）

用户在本轮末尾明确授权「提交并且发布」，于是追加：

- **提交**：`af1aed1 feat(dsh-sticky-user-bubble): 跨到 0.2.1 发布线并发布 0.3.0`、`0adb854 docs(repo): 记录 dsh-sticky-user-bubble 跨到 0.2.1 发布线（B7）`；`docs/compat-log.md` 的 B7 段先前已被并发会话的 `d016726` 一并提交。
- **发版前查名**：`dsh-sticky-user-bubble` maintainer 仍是 `zhaoliang233`、registry 上最新为 `0.2.0`；本包早已发布过，trusted publisher 不需要重配（与「新包首发三步走」无关）。
- **跨线走 minor**：`0.2.0 → 0.3.0`，`CHANGELOG.md` 新增 `0.3.0` 条目、`PUBLISHING.md` 的 tag/tarball 示例版本同步；tag `dsh-sticky-user-bubble-v0.3.0` 与 `package.json#version` 一致，`publish:check` 在改版本后重跑仍全绿（28 项 + tarball 8 文件）。
- **workflow**：`gh run watch 38038271640` → **success**（约 1m44s）。三件发布后判据全过：registry 可读到 `0.3.0`、`dist.attestations` 的 `predicateType = https://slsa.dev/provenance/v1`、GitHub Release `dsh-sticky-user-bubble@0.3.0` 已创建并标为 **Latest**。
- **registry 安装自检**：全新 `DSH_HOME=/tmp/dsh-sub-021/verify-home` 里跑 `dsh plugin --profile web add dsh-sticky-user-bubble@0.3.0` → 解析到 `0.3.0` 并写入 profile（2.3s），用户路线可用。

### 仍未覆盖（交给用户或后续会话）

- **目视观感**：滚动流畅度、真实鼠标 hover 的手感、非 1 缩放与自定义字号下的观感；含 `@` 引用 chip 的用户消息（本会话该类为 0，仍只有静态核对）。
- **折行动画进行中的那一瞬**（0.2.1 新系统）：需要真实运行中的 turn 或能触发 fold 的场景，静态回放覆盖不到。
- 发布相关：**本轮已按用户授权完成**（见上面的「发布」小节）：提交两次、tag `dsh-sticky-user-bubble-v0.3.0` 已推，registry / GitHub Release / provenance 三件判据全过，registry 安装自检通过。

---

## G2：L3 跨线 `dsh-mcp-console`（2026-10-10）

运行版本 `0.2.1-alpha.2`，上一验证线 `>=0.2.0-rc.2 <0.2.1`。插件**整体换线**到 `>=0.2.1-alpha.2 <0.2.2`（`DSH_RELEASE_LINE='0.2.1'`、`DSH_RELEASE_FLOOR={channel:'alpha',sequence:2}`、清单 `['0.2.1-alpha.2']`）。**本轮不改版本号、不提交、不发版**（本包仍是未发布状态，`package.json#version` = `0.1.0`）。换线后工作区里还剩 `dsh-chat-archive-manager` / `dsh-sticky-user-bubble` / `dsh-mobile-compat` 三个 L3 停在 `0.2.0` 线。

### 逐包 diff（`npm pack` 两版到 `/tmp/dsh-mcp-console-021/{old,new}`，逐文件 sha256）

子包版本不是猜的：从**宿主与 `dsh-base` / `dsh-web-app` / `dsh-acp-app` 的 `dependencies`** 逐层解析（`dsh-credentials` 由 `dsh-credentials-local` 的 peerDependencies 钉住），再用本机运行安装逐个复核。

| 包 | old → new | 代码差异 | 判定 |
|---|---|---|---|
| `dsh-mcp-client` | `0.2.0-rc.2 → 0.2.1-alpha.2` | **`lib/index.js` 与 5 个 `.d.ts` 同哈希（835 行 / 35041B / sha256 `758d8fc4…`）；11 个文件里 7 个同哈希** | 代码逐字相同；**`package.json` 不是「只变 version」**：运行时依赖 `@modelcontextprotocol/client` `2.0.0 → 2.2.0`，peerDependencies 整体重钉到 0.2.1-alpha.2 线 |
| `dsh-settings` | 同上 | 代码 0 行（14 文件 / 10 同哈希） | 仅元数据 + README |
| `dsh-config-editor` | 同上 | 代码 0 行（7 文件 / 3 同哈希） | 仅元数据 + README |
| `dsh-credentials` | 同上 | `lib/index.js` 11 行 + 删 `lib/invariant.js` 与 2 个类型文件 | 真动 |
| `dsh-credentials-local` | 同上 | `lib/index.js` 21 行 | 真动 |
| `dsh-tools` | 同上 | `lib/index.js` 68 行 + 删 invariant 三件套 | 真动（不在本插件的契约面上） |
| `dsh-system-prompt` | 同上 | `lib/index.js` 59 行 + 删 2 文件 | 真动 |
| `dsh-host-webserver` | 同上 | `lib/index.js` **270 行** + 新增运行时依赖 `ipaddr.js ^2.5.0`、`negotiator ^1.0.0→^1.1.0` | 真动（本插件用它的路由注册） |
| `dsh-plugin-manager` | 同上 | `lib/index.js` 228 行 + `typert.*` 92 行 + 新增 `lib/types/official-install-target.*` | 真动（本插件不消费） |
| `dsh-acp` | 同上 | `lib/index.js` 76 行 | 真动（动态挂载**先例**所在包） |
| `cordis-plugin-loader` | `1.0.5 → 1.0.6-alpha.1` | `lib/index.js` 9 行 | 真动（volatile 免重启链所在包） |

**生态级统一动作**（不是本插件的问题）：`credentials` / `tools` / `system-prompt` 三个包整体移除 `./invariant` 伴生入口与 `lib/invariant.js`，README 相应删句。**没有任何一个包的 `package.json` 是「只有 version 字段不同」**——每个包都伴随发布线整体重钉（`0.2.0-rc.2 → 0.2.1-alpha.2`、`@deepseek-ai/cordis ~4.0.4 → ~4.0.5-alpha.1` 等）。

### 契约面逐项复核（读的是实际安装包）

| 事实（插件 AGENTS.md 点名） | 0.2.1-alpha.2 现状 |
|---|---|
| `dsh-mcp-client` 命名导出无 default、`inject = ['tools']` | `lib/index.js:835` 的 `export { Config, apply, createMcpToolDefinition, inject, name }`，全文无 `export default`；`:763` `const inject = ["tools"]` |
| `serverName` 语法与注册作用域互斥 | `:767` `SERVER_NAME_PATTERN = /^[A-Za-z0-9_-]{1,32}$/`（`:782`/`:793` 两处复用）；`:811-821` `ctx.effect` 里 `scopeOf(ctx) ?? ctx.root` + `already in use` + `return () => names.delete(...)` |
| `fiber.dispose()` 语义 | `:700-715` 停重连（`clearTimeout`）、关 transport 并回查、注销工具 disposers；`:830` 绑到 fiber；`:731-734` resource provider 经 `ctx.inject(['mcpResources'])` 注册（`dsh-mcp-resources` 内部是 `ctx.effect`） |
| `toolCallTimeoutMs` 60000 / `failOnStartupError` false | `:765` `DEFAULT_TOOL_CALL_TIMEOUT_MS = 6e4`、`:788`/`:797` 两处 `.default(false)` |
| 官方动态挂载先例 | `dsh-acp` 仍是 `import * as McpClient` + `agentCtx.plugin(McpClient, config)`（`:12`/`:218`） |
| volatile 免重启链 | `cordis-plugin-loader@1.0.6-alpha.1` 的 `_commitVolatile` → `loader/volatile-update` 仍在（本插件实测触发，见下） |
| 凭据 | `dsh-credentials-local` 的 `resolve/describe/set/unset` 全在；隔离宿主的 `.credentials.yaml`（mode **0600**）由官方服务写入 |
| 设置写入 | `dsh-config-editor` 的 `withFileLock(package.json)` + `writeFileAtomic` + `reconcileProfilePatches` 未变；实测「手写注释与同文件其它条目都不被触碰」（见下） |
| 设置条目 id / 客户端数据面 | `dsh-settings` 的 `ns: entry.options.id` 与 `dsh-client-ui-settings` 的 `configForms` **代码 0 行差异** |
| 路由与安全 | `dsh-host-webserver` 改动 270 行，但**重复路由 throw 与 `requestRejection` 三段判据行为实测不变**（12/12 见下）——这条不是读代码得出的，是本轮实测的，因为它正是本轮改动最大的包 |
| 设置分区 order | `settings.section` 内置仍是 account −10 / general 0 / models 10 / plugins 15 / agent-presets 20（**上限 20 未变**）→ 本插件 110 仍在全部内置之后；`settings.general.item` 上限仍 100（该线新增一条 `dsh-cordis-client-runner` 的 `my-entry` 也是 100） |

### 隔离宿主实测（`DSH_HOME=/tmp/dsh-mcp-console-021/home`、端口 **5922**、headless Chrome 155/CDP 9333；用户的 3080 全程未触碰）

隔离 profile 的 `cordis.patch.yml` 手写两行 `dsh-mcp-client`（**第 1 行 = 服务器名 `patchy2` + URL 带 `token` + `Authorization` 请求头**，GUI 导入断言按它取锚点；第 2 行 = 本地 stdio fixture，20 个工具），另加 `- id: dsh-mcp-console` 的 `config.servers` 探针两条（`srv-volatile`、`srv-credprobe`）。

| 判据 | 结果 |
|---|---|
| 启动装配 | `runtime=ready`、`settingsAvailable=true`、`mcpModule.strategy=loader-import`、`versionSupported=true`、`dshVersion=0.2.1-alpha.2`、`compatibilityRange=>=0.2.1-alpha.2 <0.2.2`、`verifiedVersions=["0.2.1-alpha.2"]`、`actions=['reconcile','verify','import']` |
| 脱敏（读侧） | `profileTargets` 给出 `include:mcp-patchy2` / `endpoint` 去掉查询串 / `headerKeys:["Authorization"]` / `hasSensitiveValues:true`；整份状态载荷里 `SHOULD-NOT-LEAK`、`Bearer`、`__jsExpr` 各出现 **0 次** |
| **`loader/volatile-update` → 对账**（换线最易静默失效的一环） | 直接写 profile patch 的 `config.servers` → `reason=settings`、`mounted:["volprobe"]`、`live.state=mounted`、**20 个工具**（`spike_echo` + 19 个填充齐全） |
| **对账幂等** | 手动 `reconcile`：`mounted:[] / unmounted:[] / unchanged:['srv-volatile']`，`live.mountedAt` **不变**（`1791617772623` 前后逐字一致，无偷偷重挂）；GUI 两轮结束后两条探针都在 `unchanged` 且 `live.state=mounted` |
| **凭据占位符链路** | 条目带 `env: { VOLPROBE_TOKEN: 'credential:VOLPROBE_TOK' }` → 被拦且 `blockedReason` **指名缺 `VOLPROBE_TOK`**、`live.state=null`（同一轮 `mounted` 里仍有它——文档记过的形态）→ 值写进隔离 `.credentials.yaml` 后**无需手动对账**：`reason=credentials`、`mounted:["credprobe"]`、`blocked:[]`、20 个工具、`unchanged` 仍只含上一个条目；明文 `probe-value` 在状态载荷里出现 **0 次** |
| **凭据写入走官方服务** | `import` 动作（`ctx.credentials.set`）把导入的敏感字段落到隔离 `.credentials.yaml`（mode **0600**）的 `refs` 段：`MCP_PATCHY2_HEADERS_AUTHORIZATION` / `MCP_PATCHY2_URL_URL`（回给浏览器的草稿里只有 `credential:<KEY>` 占位符，`notes=[]`）；插件自己**不解析 yaml** |
| 真机 GUI（`scripts/gui-flow.mjs`：CDP + 无头 Chrome） | **52/52 连跑两轮全过**；浮层实测 `250x261` 在面板 `467x449` 内（`insidePanel=true`）；导入的敏感头表现为「名字 + 凭据键名」`MCP_PATCHY2_HEADERS_AUTHORIZATION`；凭据状态标签 `已配置 · file` |
| 鉴权 / CSRF 边界 | **12/12**：缺自定义客户端头 403、头值非 1 403、跨源 Origin 403、`sec-fetch-site: cross-site` 403、同源头 200、缺 CSRF 403、错 CSRF 403（body 可读 `bad-csrf`）、未知动作 400、动作路由 GET 405、非 JSON 415、正确 CSRF 200、状态路由 POST 405 |
| **设置写入不触碰手写行与注释** | GUI 两轮写入后，隔离 profile patch 里**手写的分节注释、两条 `- insert:` 条目、`args` 列表格式逐字保留**；被改的只有 `dsh-mcp-console` 自己那条（官方 `configEditor` 还补上了 Config 的默认值字段） |
| `npm run verify` | **104/104**（分文件：`store 13 / plan 10 / mount-manager 12 / targets 10 / host 14 / client 40 / manifest 5`） |
| `npm run publish:check` | 104/104 + 打包白名单 **12 个文件 / 60803 字节** 全过 |
| 导航图标 | `verify-nav-icon.js --measure` 六项全过（label 偏移 36/9 与壳层原生行一致、原 svg 被隐藏、mask 生效、`::before` 恰好 16×16、壳层行未被动过）；`tools/dsh-icons/check.js` 188 个图标无漂移（Medium 94 / Regular 94） |

**结论：业务代码一字未改**，本轮改动只有 `lib/dsh.js` 与 `install.sh` 的版本门常量、`package.json` 的 range/engines/verifiedVersions、`test/manifest.test.js` 与 `test/host.test.js` 的版本门矩阵、README / CHANGELOG / AGENTS 与本文档。换线本身只改常量、判定逻辑不动；但下界从 `rc.2` 换成 `alpha.2` 后**矩阵两向都要改**（`0.2.1-beta.1`/`rc.1` 应放行、`0.2.0-*` 全线应拒绝、`0.2.1-alpha.1` 应拒绝）——旧的「只挡 alpha 低序号」写法在这条线上恰好也挡得住，所以矩阵不写全就发现不了。

### 本轮新事实（跨轮有效）

- **「契约包逐字相同」要拆成两层看**：`dsh-mcp-client` 的**代码**逐字相同，但它 `dependencies` 里的 `@modelcontextprotocol/client` 从 `2.0.0` 跳到 `2.2.0`——对 MCP 相关插件这意味着「同一份桥接代码跑在新版 SDK 上」，不能按零影响处理。破解方式不是读 CHANGELOG，而是**逐个 `package.json` 去掉 `version` 再比 JSON + 逐条比对依赖字段**。同理 `dsh-host-webserver` 新增了 `ipaddr.js` 运行时依赖。
- **`findMcpEntryConfig` 要的是 loader 条目 id（`include:<rowId>`）**，不是 `entry.options.id`：给 `mcp-patchy2` 一律回「找不到这条配置」，给 `include:mcp-patchy2` 才对。这条只在 HTTP 层暴露，GUI 走它自己的路径所以从没踩到——写脚本直接打动作路由时必踩。
- **「被拦」指的是托管条目**：往 profile 里插一条手写的 `dsh-mcp-client` 行、env 里写 `credential:KEY`，插件**不会**把它当托管条目管（它只出现在 `profileTargets` 只读视图里）；要验「缺凭据被拦」必须把探针写进**本插件自己那条 config 的 `servers`**。
- **手写的 `- insert:` 条目在运行期删掉后不会立刻从 loader 消失**：本轮先加了同名手写行、再删掉，状态接口仍报 `serverName already in use`，直到下一次对账/进程重启才自洽。调试时别把它当成插件缺陷。
- 隔离宿主进程没有 inspector（`ps` 里无 `--inspect`），所以「官方 `credentials.set` 是否触发 watcher」这条**分开验**：官方写入路径由 `import` 动作证明（值确实落进 `.credentials.yaml` 的 `refs` 段），watcher → 对账由直接写凭据文件证明（`reason=credentials` 且自动挂载）。两条各自有独立证据，合起来才是完整闭环。
- **这台机器没有 `timeout` 命令**（BSD 环境），长命令靠工具层超时；GUI 脚本自带 5 分钟看门狗与步骤名，两轮都正常退出（退出码 0）。

### 仍未覆盖 / 交接

- **真实用户 3080 上的目视确认**：本轮全程隔离宿主；换线后真实 profile 里本插件条目会从「版本门 inert」变为生效，用户刷新页面后应能看到「MCP 服务器」分区——观感与手感请用户看一眼。
- **`0.2.1` 正式版尚未发布**：下界是 `alpha.2`，正式版发布后按判据在门内但**未逐版本核对**（带警告运行）。届时把它加进四处清单即可（`package.json#dshCompatibility.verifiedVersions`、`lib/dsh.js` 的 `VERIFIED_DSH_VERSIONS`、`install.sh` 的 `DSH_VERIFIED_VERSIONS`、插件 AGENTS.md 的逐版本核对记录）。
- **`0.2.1` 线的其它 prerelease**（`alpha.3+` / `beta.*` / `rc.*`）：门内放行但未逐条核对，能力探测仍是权威判定。
- **本包仍未发布**：发布只差「用户授权 + 到 npmjs.com 给 `dsh-mcp-console` 配 trusted publisher」两步。

---

## H1：L2 跨线 `dsh-auto-load-history` + `dsh-default-tuner`（2026-10-10）

运行版本 `0.2.1-alpha.2`，上一验证线 `>=0.2.0-rc.2 <0.2.1`。两个插件**整体换线**到 `>=0.2.1-alpha.2 <0.2.2`（`DSH_RELEASE_LINE='0.2.1'`、`DSH_RELEASE_FLOOR={channel:'alpha',sequence:2}`、清单 `['0.2.1-alpha.2']`）。换线轮本身不改版本号、不提交、不发版；**发布由用户在同一会话后续明确授权**（见本文末的「发布」小节）。

### 逐包 diff（`npm pack` 两版到 `/tmp/dsh-021-diff/{old,new}`，逐文件 sha256）

28 个契约包 × 2 版，先自证：**new 侧 28 个包的整棵树与运行安装 `diff -rq` 全部逐字一致**（0 差异），再开始比较。命中的包与规模（`+`/`−` 行）：

| 包 | 规模 | lib 真正动了什么 |
|---|---|---|
| `dsh-client-ui-chat` | +6489/−5060 | 11.5k 行 diff，但**锚点那几段是纯位置搬移**（`+4903/-7767` 同一段代码） |
| `dsh-client-ui-conversation` | +8057/−3222 | 大量无关区域；slot 声明/渲染/scrollport 零触及 |
| `dsh-client-ui-primitives` | +438/−311 | 导出表只新增 `CommandText`/`InlineEditor` |
| `dsh-client-ui-workspace` | +706/−20 | 与两个插件无关 |
| `dsh-api-session-controller/lib/client.js` | +666/−20 | 会话 API 零改动行命中 |
| `dsh-client-connection/lib/index.js` | +94/−38 | `requestRejection` 零改动行命中 |
| `dsh-host-webserver/lib/index.js` | +207/−63 | `register(route)` 逐字相同 |
| `dsh-app-boot/lib/index.js` | +199/−43 | 关键四函数逐字相同，`loadProfileDirectory` 只多一层 `dropRetiredBundles` |
| `dsh-session` | +136/−20 | `get(id)`/`list()` 逐字未变 |
| `dsh-session-title` | 3 hunk | `get`/`refresh` 位置与函数体未变（改的是 `register` 的 closing 判定、一处边界、`generate` 的新入参） |
| `dsh-session-title-first-prompt-llm` | +91/−8 | **整包重写**（`Config` 字段本地化、`apply()` 改 `ctx.sessionTitle.register`），但白名单要的 5 个字段仍全 required |
| `dsh-session-title-llm` | +60/−81 | `frameMessages` 移到 first-prompt 包；超限文案逐字相同 |
| `dsh-session-projection` | 2 hunk | `register()` 返回值写法变了，`stateOf` 未动 |
| `cordis-plugin-loader` | 2 hunk | 新增 `moduleNamespace` 字段（HMR 用） |

**逐字相同**（整包 `lib/` 0 差异）：`dsh-config-editor`、`dsh-atomic-write`、`cordis`、`schemastery`、`dsh-settings`、`dsh-client-ui-slots`、`dsh-client-store`、`dsh-client-ui-settings`。

### 两个插件的契约判定（都是**成立**，业务代码一字未改）

**`dsh-auto-load-history`**（L2：会话 API + 一处 `scrollTop` 锚点补偿）：上表 10 行契约逐个重读成立——`loadOlder`/`loadThrough` 的**签名、实现与 JUMP 页选项逐字相同**（`session.js` 整个文件 sha256 一致）、`SessionSnapshot` 四字段零改动行命中、`SessionBinding`（`sessionId`/`session`/`eventSource`/`ctx`）逐字相同、slot 声明 `{kind:'list',scope:'session'}` 与渲染点逐字相同、`sessionId` 座位逐字相同、`bindInjectSources`/`locale` 零触及、`[data-conversation-scroll]` 与 `data-chat-anchor-key`/`data-turn-tail` 计数与内容集合一致、**「加载更早」按钮渲染块逐字相同**（行号 `:5271` → `:3635`）。

**`dsh-default-tuner`**（L2：`configEditor` 事务 + 隔离宿主）：`dsh-config-editor` 整个文件逐字相同（写坏 profile 的那条链未动）、`dsh-atomic-write`/`cordis`/`schemastery` 逐字相同、`cordis-plugin-loader` 只多一个 HMR 字段且 `unwrapExports`/`registry.plugin(config)` 调用未变、`dsh-app-boot` 的 `composeEntries`/`readProfilePatches`/`reconcileProfilePatches`/`readProfileManifest` 函数体逐字相同、目标条目 8 个字段仍全是 required 顶层字段、超限文案逐字相同、`titleInput` 投影（`stateVersion:3`、`{seq,text}`）逐字相同、`sessionTitle.get/refresh` 与 `sessions.get/list` 未变、`host-webserver.register`/`client-connection.requestRejection` 未变、`order` 上限仍是 100/20（插件 110 安全）。

### 本轮唯一的实质修复：官方默认值漂移

`dsh-base/cordis.patch.yml` 把 `session-title-llm` 的 **`maxOutputTokens` 从 `64` 改成 `4096`**（其余 7 个字段默认值未变）。插件里硬编码了「默认 64」的**用户可见文案**随之失真：`dsh-default-tuner/lib/overrides.js` 的字段提示 + `README.md` 的默认值表格——两处都同步成 4096。**教训：默认值属于"官方随时会调"的数据，跨线时必须重读 `dsh-base/cordis.patch.yml`，别信自己上一轮的记录。**

### 隔离宿主实测（`DSH_HOME` 独立、端口 3099、受管 background job；用户的 3080 全程未触碰，验证后已停）

profile = `dsh-base` + `dsh-web-app` + 两个插件（`dsh plugin --profile web add link:<目录>` 自动初始化），对照组是 `git archive HEAD` 出来的换线前副本：

| 判据 | 换线前 | 换线后 |
|---|---|---|
| `/dsh-default-tuner/status`（无认证） | **404**（与随机路径同码 = 零注册） | **401**（路由已注册） |
| `/dsh-default-tuner/action`（无认证 / 无 CSRF） | — | **401** / **403** |
| `/dsh-default-tuner/status`（cookie + `x-dsh-default-tuner-client: 1`） | — | **200**（`ok:true`、`totalEntries:187`、两条目 `writable:true`） |
| `/dsh-auto-load-history/status` | 404 | 404（**该插件没有 Host 路由**，见下） |
| 随机路径 / 随机 POST | 404 | 404 / 405 |
| boot graph 里两个 client bundle | — | 各 4 处（id/url/rev/inject） |

- **ALH 的路由判别码不适用**：纯客户端插件的 Host 半体只做版本门、从不注册路由（AGENTS「边界」一节写明），所以它换线前后都是 404。等价证据：用真实运行版本调 `classifyDshVersion('0.2.1-alpha.2')` → `{supported:true,verified:true}` 且 `applyForVersion` **零告警**，门外对照 `0.2.0-rc.2` 打出 `… is outside >=0.2.1-alpha.2 <0.2.2; plugin remains inert`。
- **DDT 写路径端到端**（同一隔离宿主）：`apply maxInputBytes=8192` → 200、补丁追加整块 config（含 `maxOutputTokens: 4096`）、**块外注释保留**；`reset` → 200、生效值回到 4096。回执里 8 个字段的实际默认值也一并核对：4096 / **4096** / 60000 / 5 / 10 与 80 / 5 / 40。

### 顺带发现：`configEditor` 的一个注释边界（与 DSH 版本无关）

隔离宿主的 reset 实验里，补丁文件的**顶部注释消失了**（217 字节 → 3 字节 `[]`）。定位过程与根因：

1. 先用运行安装里的 `yaml@2.9.1` 做最小复现（`add` → `row.delete('config')` → `document.delete(0)`）→ **注释保留**，与观测不符；
2. 意识到要**用真实文件**（`apply` 后写出的那份）复现 → **注释丢失**，与观测一致；
3. 根因：`parseDocument('# 注释\n[]\n')` 把注释挂在 **`contents.commentBefore`**（空数组节点上），而 `parseDocument('# 注释\n- id: …')` 把同一段注释挂在**第一个条目**上。`edit()` 每次都重新解析文件，于是「注释 + 条目 → 删掉唯一条目」这一步会把注释一起删掉。

即：**当补丁里只有这一个条目时，「恢复默认」/「清除整块覆盖」会连带删掉块外注释**；补丁里还有别的条目时注释仍在。这是官方 `configEditor.edit()` + `yaml` 的既有行为（两版 `dsh-config-editor` 逐字相同、`yaml@2.9.1` 同版），插件不自己写文件、无法干预——已订正 `dsh-default-tuner/AGENTS.md` 的「机制契约」表（原先写的是"块外注释完整保留"，现在补了这条边界）。

### 闸门与离线网

- 两包 `npm run publish:check` 全绿：`dsh-auto-load-history` 37 项 + tarball 8 文件；`dsh-default-tuner` 44 项 + tarball 8 文件。
- 全仓 9 个插件 `npm test` **458 项全过**（37/78/44/19/75/47/104/26/28，0 失败）。
- `node tools/dsh-icons/check.js` 无漂移（188 个，Medium/Regular 各 94）。
- 四处同源逐字核对通过（`package.json#dshCompatibility` + `engines.dsh` + `install.sh` 五个常量 + `lib/index.js` 四个常量 + 两个文档腿）；版本号未动（`0.2.0` / `0.1.0`）。

### 踩坑与可复用技巧

- **「diff 触及」必须用 `^[+-][^+-]` 前缀计数**：先用了 `grep -c -F '符号' diff文件`，它会把 **diff 的上下文行**（未修改的行，diff 里占多数）也算进去，于是「零改动行命中」被误判成"改了很多"。改用 `grep -c -E "^[+-][^+-].*符号"` 才是真正的"改动行命中数"。
- **大文件 diff 用「集合比对」判搬移**：`dsh-client-ui-chat/lib/client.js` 有 11.5k 行 diff，但把含目标串的行 `trim` 后排序做 `diff`，两侧逐字相同 → 纯位置搬移（`+` 段与 `−` 段是同一段代码）。比逐 hunk 读快得多，也更容易向人解释。
- **函数定义体比对要先配对参数括号**：`function f(a = () => {})` 这类默认参数里就有花括号，直接"找第一个 `{` 再配对"会截断成参数片段、把**不同的函数判成相同**（本轮先用错版本比对 `composeEntries` 得到假 "IDENTICAL"，改成"先配对 `(` … `)` 再找函数体"后才拿到真结论 229/700/1787/461 字节）。
- **extract-fn 类脚本要支持类方法**：`get(session)`/`refresh(...)` 是缩进的类方法，`^function` 型正则抓不到；这类符号改用"文件内行号 + diff hunk 区间"判断未触动更快（`get` 在 `:281`、第一个 hunk 在 `:350` → 未触及）。
- **默认值要重读官方 patch 文件**：`dsh-base/cordis.patch.yml` 是这些「默认值」的真正来源，`Config` schema 里其实**没有**库默认值（两版都是 `.required()`）。上一轮文档里记的 4096/64/60000/5/10 是当时读到的，本轮必须重新读一遍。

### 发布（2026-10-10，用户授权）

用户随后明确授权「清掉整块 config、删除备份、提交代码和发版」，于是追加：

- **提交**：`bf50a98 feat(dsh-auto-load-history): 跨到 0.2.1 发布线并发布 0.3.0`、`5d73d92 feat(dsh-default-tuner): 跨到 0.2.1 发布线并首发 0.2.0`、`627cc5e docs(repo): 记录两个插件跨到 0.2.1 发布线（H1）`。两个插件都没有运行时依赖、**没有 lockfile 需要同步**，因此跳过了 `npm install` 那一步。
- **发版前查名**：`dsh-auto-load-history` 的 maintainer 是 `zhaoliang233`（已发布 0.2.0）；`dsh-default-tuner` 在 registry 上仍是 **404**（从未发布，新名可用）。
- **`dsh-auto-load-history@0.3.0` 发布成功**（跨线走 minor：0.2.0 → 0.3.0）：tag `dsh-auto-load-history-v0.3.0` → workflow 全绿（1m41s）→ **三件发布后判据全过**：registry 可读到 `0.3.0`、`dist.attestations.provenance.predicateType = https://slsa.dev/provenance/v1`、GitHub Release `dsh-auto-load-history@0.3.0` 已创建（Latest）。
- **`dsh-default-tuner@0.2.0` 首发第一次被 npm 侧配置挡住**：tag `dsh-default-tuner-v0.2.0` 已推，workflow 在「发布到 npm」这一步以
  `npm error 404 Not Found - PUT https://registry.npmjs.org/dsh-default-tuner` /
  `The requested resource 'dsh-default-tuner@0.2.0' could not be found or you do not have permission to access it.` 失败（provenance 签名本身已成功，是 registry PUT 被拒）。原因：**该包名的 trusted publisher 还没配，而它只能在已存在的包上配**——`npm help trust` 的 Prerequisites 明写 *Package must exist*（网站入口也挂在包页面的 Settings → Trusted Publisher 下），于是「包不存在 → 配不了 publisher → publish 被拒」成了死循环。**影响面为零**：失败点在 npm publish，后面的「回查 registry」与「创建 GitHub Release」都没执行，所以 registry 上没有任何半成品（仍是 404）、也没有空 release。
- **破环三步（以后新包首发照抄，用户执行 ① ②、agent 执行 ③）**：① 用户 `npm login` 后在一个临时目录手动发**占位版本** `0.0.1`（只为让包名存在，不碰插件源码）；② 用户在 npmjs.com 包设置页配 trusted publisher（或 `npm trust github dsh-default-tuner --file release.yml --repository zhaoliang233/dsh-plugins --allow-publish`）；③ agent 触发 `gh workflow run release.yml -f tag=dsh-default-tuner-v0.2.0`。**注意别用"手动发正式版"代替 ③**：本地发布拿不到 provenance，且版本一旦被占，workflow 的 `npm publish` 会冲突失败、GitHub Release 也建不出来。
- **结果（2026-10-15:49 起，约 3 分钟）**：workflow run `38035755070` 九个步骤全绿（发布 → 回查 registry → 创建 Release），**三件发布后判据全过**：registry 可读 `0.2.0`（`latest` 指向它）、`dist.attestations.provenance.predicateType = https://slsa.dev/provenance/v1`、GitHub Release `dsh-default-tuner@0.2.0` 已创建。registry 上该版本回读的 `dshCompatibility.range` / `engines.dsh` 都是 `>=0.2.1-alpha.2 <0.2.2`。**遗留**：占位版 `0.0.1` 仍在版本列表里（无害，可选 `npm unpublish dsh-default-tuner@0.0.1`）。
- **真实宿主上的换线旁证**：用户在 15:08 前后重启了 `dsh web`（PID 68212 → 77003），因为 profile 用 `link:` 指向工作区源码，这次重启让本轮的换线**在真实环境生效**：`/dsh-default-tuner/status` 从 404 变 **401**（门内、路由已注册），而 `/dsh-local-plugin-manager/status`、`/dsh-extra-context/status` 仍是 401（前几轮 F1/G1 的基线），随机路径 404。
- **用户 profile 的两步清理**（都不是插件代码改动）：① 把他 profile 补丁里 `session-title-llm` 的 `maxOutputTokens: 64` 改成 `4096`（= 继承层），`--dump-config` 退出码 0；② 随后按要求**清掉整块 config**（该条目的覆盖整段删除，手写的 `maxInputBytes: 5120` 一并回到官方 4096），`--dump-config` 确认该条目已完全来自 `@deepseek-ai/dsh-base`；备份文件按要求删除。

### 仍未覆盖 / 交接

- ~~**`dsh-default-tuner` 的首次发布**~~ → **2026-10-10 已完成**（占位版本 + 配 publisher + workflow 三步，见上面的「发布」小节）；占位版 `0.0.1` 可选清理。
- **`dsh-mcp-console` 的首次发布**（唯一剩下的未发布插件）：照 H1 发布小节的三步走——① 临时目录发占位版本，② 配 trusted publisher，③ `gh workflow run release.yml -f tag=dsh-mcp-console-v<版本>`。它与 `dsh-default-tuner` 撞的是同一个「包不存在就配不了 publisher」的坑。
- **ALH 的浏览器侧实机行为**（补齐到 `hasMore === false`、锚点稳定、defer 让位）本轮**没有重跑无头回归**——它在 0.2.0-rc.2 上跑过（见该插件 AGENTS 的实测表），本轮只做到"契约面逐行核对 + 版本门 + boot graph"。若要实机确认，按该插件 AGENTS 的「GUI 验证清单」在重启后的 3080 上目视即可。
- **DDT 的客户端页面观感**（分区、折叠模块、Tag、按钮）本轮只做到"宿主路由 + 数据回执"，没开浏览器。
- **其余 4 个插件仍在 `0.2.0` 线**（`dsh-chat-archive-manager`、`dsh-mcp-console`、`dsh-sticky-user-bubble`、`dsh-mobile-compat`）：在 `0.2.1-alpha.2` 上按版本门 inert，且都是 L3，各自需要独立会话。

---

## G1：L2 跨线 `dsh-local-plugin-manager`（2026-10-10）

运行版本 `0.2.1-alpha.2`，上一验证线 `>=0.2.0-rc.2 <0.2.1`。插件**整体换线**到 `>=0.2.1-alpha.2 <0.2.2`（`DSH_RELEASE_LINE='0.2.1'`、`DSH_RELEASE_FLOOR={channel:'alpha',sequence:2}`、清单 `['0.2.1-alpha.2']`）。**本轮不改版本号、不提交、不发版**（留给用户授权的发布轮）。

### 逐包 diff（`npm pack` 两版到 `/tmp/dsh-lpm-021/{old,new}`，逐文件比对）

先自证取到的是同一份代码：**new 侧 11 个契约包的 `lib/` 与运行安装逐字一致**（`diff -rq` 0 差异），再开始比较。命中的包与规模：`dsh-plugin-manager` +200/−28、`dsh-app-boot` +199/−43、`dsh-hmr` +402/−37、`dsh-host-webserver` +207/−63、`dsh-client-connection` +94/−38、`dsh-client-modules` +9/−4、`cordis-plugin-loader` +6/−3（1.0.5→1.0.6-alpha.1）、`dsh-base` 的 `cordis.patch.yml`。**逐字相同**：`dsh-atomic-write`（lib 全同）、`cordis-plugin-include`（lib 全同）、`dsh-client-ui-settings`、`dsh-client-ui-slots`、`dsh-client-ui-settings-plugin-inventory`、`dsh-client-ui-settings-general/lib/client.js`（唯一差异是版本号字面量）。

### 三处新结构逐行核对（本轮重点）

| 新结构 | 逐行证据（0.2.1-alpha.2 安装包） | 对本插件的处置 |
|---|---|---|
| **官方 `dependencySpec()`**（`dsh-plugin-manager`） | `lib/types/install-spec.js:104-115`：`/^(file|link):(.*)$/s` → 行首 `~` 换 home → `resolve(profileDir, path)`；`lib/index.js:135` 是内联副本，唯一消费点 `:1603` 的 `sourceOf` → DTO `source`（`typert.host.js:104`） | 本包不消费官方 DTO，但**读侧必须同样归一**：实测 pnpm 12.6.0 原样记录 `link:../src/foo` 与 `link:~/x`，本包原先只做 `resolve(profileDir, target)`，`~` 会判成「本地链接目标不可用」→ 新增 `resolveRecordedLocalPath(profileDir, target, home)`（含「`~` 后必须是结尾或分隔符」这条边界）并补单测 |
| **运行时替换校验放宽**（`dsh-app-boot`） | 删：0.2.0-rc.2 的 `:1368`「removing local package … requires a process restart」整行；增：0.2.1 的 `:1446` `if (next === void 0 && current.scope === "profile") continue;`，并把 `:1447` 的 `declarer` 比较收窄为 installation scope；服务层注释写明新契约（`:3367-3371`）。配合官方 plugin-manager 新增的 `refreshPackages()`（`:1824`/`:1826`/`:1963`/`:2023`） | 这正是「摘掉一个 `link:` 插件能进程内生效」的前提。本包卸载走**外部 CLI**、进程内不发布 successor，所以不需要改代码；墓碑策略按新事实重新措辞并实测（见下） |
| **`package.json` 缓存失效**（`dsh-hmr`） | 新增 `PackageManifests` 类（`:213`）：失效目录 → 清自己的缓存 → 删 CJS `_pathCache` 全部键 → `Map.prototype.clear` ESM `ResolveCache`（`:228`）；触发点 `:748` 判「非 node_modules 的 package.json」后 `invalidate`，`:752` 起对 manifest 直接 `continue`（不再当模块重载）；`:757` 多认 `loadCache.has(url, "json")` | 无需改代码，它是「重装后 manifest 立刻可读」的另一半保证。**但注意** profile manifest 那条路径（`:719` 的 `watchConfig(manifestPath, () => refresh(true))`）有 `:701` 的条件提前返回：`bundle` 列表没变时不会重组 loader |

其余契约项逐条复核成立：写锁（`dsh-atomic-write` lib 逐字相同、官方 `lockWaitMs` 仍 `12e4`）、覆盖项四条语义（`writePluginEnabled` 逐字相同）、`include:<rowId>`（`EntryTree.sep === ':'`，`:127`/`:332`）、`reconcileProfilePatches` 与 `readProfileManifest`/`composeEntries` 逐字相同、`settings.section` 无 `icon` 且内置 order 上限仍 20、`webServer.register`（逐字相同）与 `requestRejection`（三段判据不变）、peerDependencies 预检仍在但不门禁本包。

### 端到端：设置页摘除一个 `link:` 插件 → 官方侧装回（新脚本 `scripts/e2e-remove-reinstall.mjs`）

隔离 `DSH_HOME=/tmp/dsh-lpm-021-home` + 端口 5911 + headless Chrome 155/CDP 9344（用户的 3080 全程未触碰）。profile 里装了三个 `link:` 插件，其中目标是**用 `link:~/Documents/...` 形态**装的——顺便实测了新增的读侧归一。**24 项断言全过**，关键链路：

| 阶段 | 判据 |
|---|---|
| 摘除前 | manifest 有依赖 + bundle；面板列出且可卸载；boot graph 有它的 client bundle |
| 设置页点卸载 | 确认弹窗出现且危险按钮可用 → 确认后 manifest 的依赖与 bundle **都消失**；patch 里该行覆盖项 `disabled: true`；state.json 留下当前进程墓碑；无残留 `package.json.lock` |
| 摘除后 | 面板不再列出；**boot graph 里它的 client bundle 消失**（hmr 重组真的生效，这条在 0.2.0-rc.2 上做不到） |
| 官方侧装回 | 侧边栏「插件」→「添加插件」→ 填 `link:<源码目录>` →「安装」→ 依赖写回 → 官方列表 bundle 开关选中 bundle → manifest 依赖与 bundle 齐了 |
| 装回后 | 面板重新列出（此时「已禁用」：上一进程写的覆盖项仍在，fail-closed）；开关切回已启用 → 覆盖项写显式 `disabled: false`（不删条目）；boot graph 里 client bundle 回来 |

### 两个「仪器问题」（都不是产品缺陷，但不修就把正确行为判成失败）

- **`gui-check.mjs` 的 patch 断言只认块式 YAML**：隔离 profile 初始化写下的 patch 是「注释 + `[]`」，`yaml` 给**流式空序列**追加条目时会输出流式 YAML `[ { id: x, disabled: true } ]`，逐行正则读不到 → 两条断言恒红。用官方那份 `yaml@2.9.1` 复现，**两版输出逐字相同**（官方 `writePluginEnabled` 是同一段操作 + 同一份库），所以这是排版差异、不是分歧；脚本改成 `parseDocument` 真解析。**教训：断言要度量语义，别度量排版**（与 B2 的 order 断言同一类）。
- **官方「安装」不等于「启用」**：`installBundle(spec, { enabled: subject.selection ?? false })`（UI `client.js:1496`）只把**依赖**写进 profile；选中 bundle 是第二步——对话框完成态的「立即启用」（`setPluginEnabled`）或列表卡片的 bundle 开关（`setBundleEnabled`）。而且 profile 一变客户端会重挂、对话框可能直接消失（实测 `{"open":false}`），脚本因此按「依赖先落地 → 再用官方入口选中 bundle」两步走。

### 踩坑与可复用技巧

- **侧边栏默认折叠**：`button[aria-label="插件"]` 是稳定入口（文本为空、`nav.hHd-Xa_panelList` 里只有 glyph）；按文本找永远找不到。
- **`dsh plugin add` 在依赖已存在时不重选 bundle**：pnpm 打 `Already up to date`，官方 CLI 也不会把名字补进 `dsh.profile.bundles`——补 bundle 得走官方 GUI 的 bundle 开关或先 remove 再 add。
- **官方安装对话框的完成态按钮**：手动 spec 装完后给「立即启用」（`installEnableNow`），已带 selection 的目录安装才给「关闭」。
- **本插件的卸载两条路都验证过**：GUI（内部跑 `dsh plugin remove` 子进程）与直接调 `dsh plugin remove`，manifest 结果一致（依赖 + bundle 都清）。
- **升运行时依赖范围后忘了 `npm install`，会让 tag 推上去却什么都没发布**：`dsh-local-plugin-manager-v0.4.0` 首次推送时 CI 与 release 双双在「安装依赖」这一步以 `EUSAGE` 失败（`lock file's @deepseek-ai/dsh-atomic-write@0.2.0-rc.2 does not satisfy @deepseek-ai/dsh-atomic-write@0.2.1-alpha.2`，另有 `@deepseek-ai/cordis`、`cosmokit` 两条同因）。**本机 `npm run publish:check` 完全看不出**——它用已经装好的 `node_modules`。修法是补 `npm install` 并提交 `package-lock.json`，再把 tag 重新指向修复后的提交（本次 tag 下没有任何发布物，registry 上仍是 0.3.0、GitHub Release 也没建）。已写进根 `AGENTS.md` 的发布固定动作与插件 `AGENTS.md`。

### 真实宿主（3080）重启后的只读复核（2026-10-10）

用户在 Warp 里重启 `dsh web --no-open`（新 PID 68212，13:47:56 启动；旧宿主 PID 59588 已退出，全程未由 agent 触碰）。用**路由判别码**取证——`dsh-host-webserver.register()` 对重复 (kind,path) 抛错，所以未认证请求的 401/404 直接区分「路由已注册（门内）」与「版本门拒载（门外）」：

| 路径 | 结果 | 含义 |
|---|---|---|
| `/dsh-local-plugin-manager/status`、`/action` | **401** | 本插件在本轮换线后已注册（旧范围内这条会 404） |
| `/dsh-extra-context/status`（F1 已换线，对照） | 401 | 基线一致 |
| `/dsh-auto-load-history/status`、`/dsh-default-tuner/status`（仍在 0.2.0 线，对照） | 404 | 门外的插件确实 inert，与「当前归属」表一致 |
| 随机路径 / 本插件下的未注册路径 | 404 | 判别码本身有效 |

真实 profile 的落盘状态也一并只读核对：9 条依赖全是绝对 `link:`（`~`/相对形态的读侧归一在本机 profile 上不会改变任何既有行为）、无本插件相关覆盖项、`state.json` 无墓碑、无残留 `package.json.lock`。

### 发布 0.4.0（2026-10-10，用户授权）

tag `dsh-local-plugin-manager-v0.4.0` → release workflow 全绿 → 三件发布后判据核对通过：registry 可读 `0.4.0`（其 `dshCompatibility.range`/`engines.dsh` 在 registry 侧确认为 `>=0.2.1-alpha.2 <0.2.2`）、`dist.attestations` 有 SLSA provenance、GitHub Release 已创建。**首次 tag 推送失败过一次**（漏同步 `package-lock.json`，见「踩坑与可复用技巧」最后一条），修好后把 tag 重新指向修复提交再推——那次失败下没有任何发布物（registry 仍是 0.3.0、无多余 Release），所以重指 tag 无副作用。

### 仍未覆盖 / 交接

- **设置页「插件开发」分区的实机观感**（行、说明、图标、开关/弹窗外观与手感）：命令行只能拿到 401 判别码，页面观感请用户目视确认。
- **不再向下兼容 0.2.0 线**：range 整体换掉，`0.2.0-rc.2` 判 unsupported——这是换线的定义，不是缺陷；旧线用户留在 0.3.0。
- 其余 6 个插件仍在 `0.2.0` 线、在 `0.2.1-alpha.2` 上按版本门 inert（本次 404 判别码再次确认），要逐插件另开一轮。

---

## F1：L1 跨线 `dsh-default-workspace` + `dsh-extra-context`（2026-10-10）

运行版本 `0.2.1-alpha.2`，上一验证线 `>=0.2.0-rc.2 <0.2.1`（registry 上 `latest` 至今仍是 `0.2.0-rc.2`，**没有 0.2.0 正式版**，所以上一验证版本就是 rc.2）。两个 L1 插件按用户要求**整体换线**：`DSH_RELEASE_LINE='0.2.1'`、`DSH_RELEASE_FLOOR={channel:'alpha',sequence:2}`、清单 `['0.2.1-alpha.2']`、range `>=0.2.1-alpha.2 <0.2.2`。**换线不是放宽上界**：0.2.0 线整段出局（`0.2.0-rc.2`/`0.2.0` 都判 unsupported）。本轮**不改版本号、不提交、不发版**。

**逐包 diff**（`npm install @deepseek-ai/dsh@0.2.0-rc.2` 到 `/tmp/dsh-020-src`，与运行安装全树逐文件 sha256）：共同包 290 个全部随线到 `0.2.1-alpha.2`（`schemastery` `3.18.4 → 3.18.5-alpha.1`、`cordis-plugin-loader` `1.0.5 → 1.0.6-alpha.1`）；两个插件的契约包逐项结论见各自 `AGENTS.md` 的新记录，提炼成一句：**只有 `uiWorkspace.startSession` 的语义变了，其余契约面逐字相同**。

| 包 | lib/ 里真正动了什么 |
|---|---|
| `dsh-workspace` | `lib/index.js` **逐字相同**（只删了 `lib/invariant.js` 与类型） |
| `dsh-api-workspace-controller` | lib 逐字相同（只有 README 与 `package.json` 版本号） |
| `dsh-client-ui-workspace` | `lib/client.js` 大量新增（内联 `partial-json` 等无关区域）；`workspaces` 控制器关键词行、`reuseOrCreateBlank`/`reuseBlank` 逐字相同，**唯一实质变化：`startSession(workspaceId, options)`** —— 类型声明 `lib/types/client/navigation.d.ts`：单参数 = 总是新建空白会话，`{clearPreviousDraft:false}` = 复用已有空白会话 |
| `dsh-client-ui-sidebar` | `sidebar.footer.action`/`footArea`/`footerActions` 声明逐字相同（改的是 CSS 与版本号字面量） |
| `dsh-client-connection` | `requestRejection` 多两个入参（绑定地址/协议）；loopback http 的 401/403 判据与语义不变 |
| `dsh-host-webserver` | `register()`（重复路径抛错 + disposer）逐字相同 |
| `dsh-system-prompt` | 只改 runtime-context（新增 `refreshContext()`）；section 的 `interpolate:false` 分支与组装/遮蔽逐字相同 |
| `dsh-agent-loop` | `renderPrompt()` 函数体与调用点逐字相同 |
| `cordis-plugin-loader` | `_commitVolatile()` 逐字相同；`_init()` 多留一份 `moduleNamespace` 给 HMR |
| `dsh-settings` / `dsh-config-editor` / `dsh-compaction-basic` / `dsh-client-ui-settings` / `dsh-client-ui-slots` / `dsh-client-store` | lib 逐字相同（`dsh-compaction-basic/lib/index.js` 连 sha256 都一致） |
| `dsh-client-ui-primitives` | `Switch` 组件块与 `Switch.module.css` 逐字相同；新增 `CommandText`/`InlineEditor` |
| `dsh-llm` | `llm/stream` waterfall 与 `adapterStream` 读 `resolvedOptions.messages` 的行逐字相同 |
| `dsh-session` | `assertSystemHeadRewrite` / `applySurfacePlan` 逐字相同 |
| `dsh-client-ui-settings-general` | `navIcon` 逐字相同（唯一实质改动是版本号字面量与侧边栏 CSS） |

**换线发现的实质修复**：`dsh-default-workspace` 的独立入口「新建通用会话」原先靠 `startSession(workspaceId)` 拿到「已存在空白会话则复用」——0.2.1 起单参数含义变成「总是新建空白会话」，与插件 README/AGENTS.md 写明的行为不符。修法是补上 `{ clearPreviousDraft: false }`（旧线忽略多余参数，两条线同一语义），`client.js` 里留了注释、AGENTS.md 写进关键约束，别退回单参数。

**闸门与实测**：

- 两包 `npm run publish:check` 全绿（`dsh-default-workspace` 19 项 + tarball 7 文件；`dsh-extra-context` 75 项 + 8 文件）；全仓 9 个插件 `npm test` **456 项全过**。
- `node tools/dsh-icons/check.js` 无漂移（188 个，Medium/Regular 各 94）；`node tools/dsh-icons/verify-nav-icon.js --plugin dsh-extra-context --measure` **六项全过**（label 偏移 36/9 与壳层原生行一致、原 svg 被隐藏、mask 生效、`::before` 16×16）。
- 隔离宿主（`DSH_HOME=/tmp/dsh-line-021-home`、端口 3099、手写 profile = `dsh-base` + `dsh-web-app` + 两个插件；用户的 3080 全程未触碰，验证后已停）：**换线前两条 `/status` 都是 404**（与随机路径同码 → 版本门挡住、零注册），**换线后都是 200**。旁证：default-workspace 无 cookie 401、extra-context 有 cookie 但缺 `x-dsh-extra-context-client` 403、随机路径仍 404；两个 body 分别给出受管 Workspace（`$DSH_HOME/workspaces/default`、标题「通用会话」、`coreDefaultWorkspace:true`）与 `writable:true`（→ 0.2.1 上 `Config` schema 装载成功）；两个 client bundle 都在索引页 boot graph 里（各 5 处——与版本门无关，符合既有结论）。

**踩坑与可复用技巧**：隔离 profile 的 `cordis.patch.yml` 必须是**顶层 YAML 数组**，写注释 + 空文件会以 `must be a top-level YAML array of loader patch entries` 拒绝启动——空覆盖层要写 `[]`。

**仍未覆盖 / 交接**：

- 两个插件的**实机观感与点击**：受管 Workspace 的置顶/改名删除保护、独立入口按钮、设置页分区与导航图标实机外观（离线几何与单测已过）。
- `dsh-default-workspace` 的 `startSession` 语义修复只在源码 + 单测层面确认，隔离宿主没有开浏览器。
- **换线后这两个包的源码与 registry 上的 0.2.0 版本不再对应**：要让用户装到新线，需按发布流程 bump 版本、写 CHANGELOG、发版（本轮按用户要求没做）。
- **其余 7 个插件仍在 `0.2.0` 线，在 `0.2.1-alpha.2` 上按版本门 inert**（用户当前 3080 宿主就是这个状态），要逐插件另开一轮跨线。

---

## E1：两个未发布插件改名（2026-10-08）

两个**还没有发布过**的插件在 npm 上撞名（旧名都被第三方占着）。撞名的后果不是"难找"，而是**发布一定失败、`dsh plugin add <包名>` 还会装到别人的包上**。本轮只做改名与文案同步：**不改功能、不改版本号、不发布、不提交**。

| 插件 | 旧名 → 新名 | 旧名被占用的情况（2026-10-08 实测） |
|---|---|---|
| MCP 服务器管理 | `dsh-mcp-manager` → `dsh-mcp-console` | 0.6.0、维护者 `nichts`，描述与我们**同名同题** |
| 默认设置覆盖 | `dsh-default-overrides` → `dsh-default-tuner` | 0.5.3（当天还在更新）、维护者 `chenwei116057`、Bash/PowerShell overrides |

**新名可用性**：`npm view <名> --json` 返回 404（registry 上没有该包）。同时把候选池探过一遍，顺手排除了别人已占的同类名（`dsh-mcp-panel` / `servers` / `hub` / `studio` / `center` / `setting` 全被占）。

**改名的落点**（两个插件同形，`dsh-mcp-console/AGENTS.md` 有一张逐项表）：包名 → `cordis.patch.yml` 的条目 id/name → 浏览器 bundle 注册名（`client.js` 的 `ModuleLoader.load({ id })`）→ 宿主/客户端常量（`PLUGIN_NAME`/`SETTINGS_ENTRY`/`SECTION_ID`）→ 两条 HTTP 路由与两个固定头名 → **内部短前缀**（`dmm`→`dmc`、`ddo`→`ddt`，含 CSS 类名与导航补丁的 dataset/CSS 变量）→ 目录名 → install/uninstall 脚本与四份文档。

**为什么内部前缀也一起改**：前缀是包名的缩写，留着就是过期命名（新读者对不上包名）；改名铺得广但全部有既有断言兜住，反倒"只改包名不改前缀"没有任何检查会发现不一致。

**闸门**：两包 `npm run publish:check` 各自全绿（`dsh-mcp-console` 104 项单测 + 打包 12 文件；`dsh-default-tuner` 44 项 + 打包 8 文件），全仓 9 个插件 **456 项单测全过**；`tools/dsh-icons/build.js` 重新生成快照后 `check.js` 无漂移（188 个图标、Medium/Regular 各 94），`verify-nav-icon.js --plugin dsh-mcp-console --measure` **六项全过**（label 偏移 36/9 与壳层原生行一致、原 svg 被隐藏、mask 生效、`::before` 恰好 16×16、壳层行未被动过）。

**profile 侧的两处坑**（都实际踩到了）：

1. **改名会同时打断 profile 的三处引用**：依赖键（`link:` 指向旧目录）、`dsh.profile.bundles` 列表、`cordis.patch.yml` 里的 `- id: <旧名>`。三处不改，重启后插件要么加载失败、要么 patch 只打印 `entry "…" not found`。
2. **顺序决定成败**：**必须在改目录名之前先 `dsh plugin remove <旧名>`**。先改目录再 remove 时，profile 的 `node_modules/<旧名>` 已悬空，`remove` 以 `ERR_PNPM_CANNOT_REMOVE_MISSING_DEPS` 失败；更麻烦的是它**可能已先把依赖删掉、只把旧名留在 bundle 列表里**（本轮就是这个中间态），收尾只能手工删 bundles 里的旧项 + 删悬空符号链接。`pnpm install` 不会清理这类悬空链接（它只对账清单，输出 `Already up to date`）。

**仪器问题（未修，留给后续）**：`verify-nav-icon.js` 等无头 Chrome 公布调试地址的窗口是 **8 秒**（80 × 100ms），而这台 Intel Mac 上冷启动实测要约 **10.3 秒**——`--measure` 会以 `Chrome 没有公布调试地址` 失败。本轮用一份把窗口放宽到 40 秒的**临时副本**跑通六项（仓库里的工具没动）。要修就是那一处常量（`attempt < 80` → 更大），与插件无关。

**可复用结论**：改名不是"改一个字符串"——包名/条目 id/bundle 注册名/设置条目 id 四处必须同时改，否则症状分别是「设置页没有分区」或「插件进了 profile 但页面毫无反应」（两个插件都有守卫测试钉住）；而 profile 侧的迁移要**先卸后改名**。

---

## D1：L2 跨线 `dsh-default-tuner`（2026-10-01）

工作区里**最后一个**停在旧线的插件（`>=0.1.7-alpha.1 <0.1.8`）跨到 **`>=0.2.0-rc.2 <0.2.1`**，运行版本 `0.2.0-rc.2`。**本轮不改 `package.json#version`、不提交、不打 tag、不改名、不发版**（包名仍被第三方占用，见 C1 第 5 节）。

### 为什么按 L2 做完而不是升成 L3

按根 `AGENTS.md` 的临时定级规则先取逐包 diff（`npm install @deepseek-ai/dsh@0.1.7-rc.2` 到临时目录 vs 本机运行安装）：它点名的契约面里**只有两处真的动了**（`dsh-config-editor` 的 `configuration()`、`dsh-app-boot` 的 `OPTIONAL_BUNDLES`），其余逐字相同；而它"整块改写 profile 补丁"的风险点全在 `ConfigEditor.edit()` 里，那一整段（文件锁 → 条目身份复核 → `internal/config` 校验 → js-yaml 原地改节点 → 原子写 → 失败回滚）**逐字未变**。所以 L2 成立，一个会话做完。

### 契约面逐项复核（读的是实际安装包，不是 CHANGELOG）

| 契约项 | 0.2.0-rc.2 现状（行号取自该版本） | 与 0.1.7-rc.2 的关系 |
|---|---|---|
| profile 补丁事务 `configEditor.edit()` | `dsh-config-editor/lib/index.js:69-135`：锁 profile 的 `package.json`（`:72`）→ 条目身份复核（`:73` "no longer available"、`:76` "changed during reload"）→ `next = change(current, inherited)`（`:77-79`）→ `fiber.state !== 2` 拒绝（`:81` "Configuration plugin is no longer active"）→ 先 `waterfall('internal/config')` + `resolveConfig()` 校验再落盘（`:82-83`）→ 原地替换 / 追加 `config`（`:98`、`:105-110`）→ `!!js` 由 `__jsExpr` 标记重建（`:111-116`）→ 候选 == 继承层时删 `config`、只剩 id/name 时连行删（`:99-104`）→ 更高层覆盖报错（`:122`）→ `writeFileAtomic(..., { mode: 384 })`（`:123`）→ reconcile 失败回写原文 + 重放旧 patches（`:124-130`） | **逐字相同** |
| `configuration()` | 只有一处 hunk（`dsh-config-editor/lib/index.js:39-53`）：不在 `overridden` 里的条目改成一次 `composeEntries()` 查表，不再逐个调 `inherited()` | A1–A3 已用 8 场景合成 profile 证明两版输出逐字相同（等价重构）；插件只消费 `{entry, inherited, override}` 这层形状，未受影响 |
| 事务的底层依赖 | `dsh-atomic-write` / `cordis-plugin-loader` / `@deepseek-ai/cordis` / `schemastery` 逐字相同；`dsh-app-boot` 只有 `OPTIONAL_BUNDLES` 加一项（`lib/index.js:552-556`） | 逐字相同（app-boot 的 compose/read/reconcile profile 三个函数未动） |
| 目标条目 schema（整块写入的前提） | `dsh-session-title-first-prompt-llm/lib/index.js:73-81` 的 5 个字段全 `.required()`；`dsh-session-title/lib/index.js:203-205` 的 3 个字段全 `.required()` | 两个包 lib 逐字相同（只有 `package.json` 的 version 变）。白名单 8 个字段都在顶层，写的是"当前生效配置 + 新值"，required 项必然齐全 |
| 标题预检口径 | `frameMessages()`（`dsh-session-title-llm/lib/index.js:157`）与插件 `TITLE_INPUT_PREFIX`（`lib/overrides.js:269`）逐字一致；超限文案在 `:193-194`，与插件正则一致；`titleInput` 投影注册在 `dsh-session-title/lib/index.js:237`、`stateOf` 在 `dsh-session-projection/lib/index.js:127` | 逐字相同 |
| 会话与标题服务 | `sessionTitle.get(session)`（`dsh-session-title/lib/index.js:281`）、`refresh(session, signal)`（`:319`）逐字相同；`dsh-session` 的 `get(id)`（`:1855` 前）与 `list()`（`:1868`）未变 | `dsh-session` 的 4 处 hunk 全在 `repair.js` 的失败工具结果恢复与导出表 |
| 状态路由与能力探测 | `dsh-host-webserver/lib/index.js:177-186`（`{kind:'exact'|'prefix', path, handler}`、重复路径抛错、返回 disposer）、`dsh-client-connection/lib/index.js:586-589`（`403` 栅栏 → `401` 未认证 → `undefined` 放行） | lib 逐字相同（只有 `package.json` 的 version 变） |
| 客户端 slot | `settings.section` 仍由 `dsh-client-ui-settings-general/lib/client.js:1111-1141` 声明为 list slot（需 `id`）；内置分区 order 仍是 −10/0/10/15/20（上限 20）；插件 `id:'default-overrides'` / `order:110` 无并列 | `dsh-client-ui-settings/lib/client.js` **逐字节相同** |
| 官方控件与图标 | `dsh-client-ui-primitives/lib/index.js` 导出表（`:12381`）里 `Button`/`Input`/`Tag`/`IconTriangleRightFillMedium`/`IconTriangleRightFillRegular` 全在；`Input` 只是包了 `forwardRef`，props 与形态不变 | `Button`/`Tag` 定义逐字相同 |
| `dsh-settings` | lib 逐字相同（只有 `package.json` 的 version 变）。本插件宿主**不消费 `settings` 服务**（`ctx.get` 清单里没有它） | 逐字相同 |
| 图标集 | `node tools/dsh-icons/check.js` 无漂移（188 个，Medium/Regular 各 94） | — |

**改动面**：`lib/index.js` 的门改成从 `DSH_RELEASE_LINE='0.2.0'` + `DSH_RELEASE_FLOOR={channel:'rc',sequence:2}` + `PRERELEASE_CHANNELS` 派生（清单 `VERIFIED_DSH_VERSIONS=['0.2.0-rc.2']`，全部普通字面量，形状照已跨线的 8 个插件）；`install.sh` 补上五个常量 + `prerelease_rank()`；`package.json`/`engines.dsh`/`README.md`/`AGENTS.md` 四处同源。**业务代码一字未改**。

### 隔离宿主实测（`DSH_HOME=/tmp/ddo-020-home`、端口 5945；验证后已停掉并删除目录，用户的 3080 全程未触碰）

手工搭的隔离 profile 只有 `dsh-base` + `dsh-web-app` + 本插件（+ 一个取证探针），不走 `dsh plugin add`。三组判据：

| 场景 | 判据 | 结果 |
|---|---|---|
| 范围外（跨线前，声明 `>=0.1.7-alpha.1 <0.1.8`） | 探针抢占两个 exact 路由 | **都抢到**（路径空闲）；插件条目 `fiber.state = 2`、`configEditor`/`sessions`/`sessionTitle` 都在；两个路由 **404**（与随机路径同码） |
| 范围外（新门第二形态：副本声明 `>=0.2.1 <0.2.2`） | 同上 + 补丁文件 md5 | 两个路由同样空闲；**profile 补丁 md5 与启动前逐字节一致**（零副作用） |
| 门内（跨线后同一宿主重启） | 探针抢占 + status/action 真实往返 | 两个路由**抢不到**（duplicate）；未认证 401；带 cookie + 客户端头的 status **200**、两个条目 `writable:true`、8 个字段默认值 4096/64/60000/5/10 与 80/5/40；apply 写 `maxInputBytes=8192` → 补丁追加**整块 config**、注释未丢 → `dsh --profile web --dump-config` 独立核对也读到 8192 → reset 后补丁**逐字节还原**、生效值回到 4096 |

离线网：本插件 `npm run publish:check`（44 项 + tarball 8 文件）通过；工作区 9 个插件 `npm test` 共 **456 项全过**；`node tools/dsh-icons/check.js` 无漂移。

**shell 侧与 lib 侧逐条一致**（单测只按行解析 `install.sh` 的常量，这里真跑一遍判定）：用桩 `dsh`（`--version` 回放被测版本）+ 桩 `pnpm`/`npm` 跑 `install.sh`，13 档矩阵的「接受且已核对 / 接受带警告 / 拒绝」与 `classifyDshVersion()` **逐行相同**，另加 `0.2.0-rc.0`、`0.3.0` 两档也一致——`0.2.0-alpha.9` 这一档正是下界从 alpha 换成 rc 后旧判定会静默放行的那个。

### 两条被实测证伪的做法（本轮新事实，跨轮有效）

- **"看日志确认插件 inert"是假证据**：cordis 的默认 logger exporter 只把消息塞进内存 ring buffer（`cordis/lib/index.js:598-601`，`bufferSize = 1000`），既不写 stdout 也不落文件——隔离宿主启动后逐字 grep 不到 `unsupported DSH …` 完全不能说明什么。可靠判据是**路由表**：`dsh-host-webserver.register()` 对重复 (kind, path) 抛错，所以让一个探针插件去抢占被测插件自己的 exact 路由，"抢到 = 没注册、抢不到（duplicate）= 已注册"；再加未认证时的 401（门内）与 404（范围外）作旁证。
- **`assert.ok(text.includes('<版本>'))` 的文档腿守卫是假的**：清单版本号恰好是 range 下界的子串，把 `AGENTS.md` / `README.md` 的兼容段整行改掉**仍然全绿**（本轮注入缺陷实测）。改成"先定位含「兼容线」/「逐版本验证」的那一行，再核对 range 与清单逐字相等"才真正拦得住（现在把任一处改掉都会红）。

### 踩坑与可复用技巧

- **隔离 profile 不必 `dsh plugin add`**：`~/.dsh/profiles/web` 只有 60K——`node_modules` 里除 11 个 `link:` 符号链接外基本是空壳，`@deepseek-ai/*` 由安装锚点解析。手写一份 `package.json`（`dsh.profile.bundles` = `dsh-base` + `dsh-web-app` + 目标插件）+ 空的 `cordis.patch.yml` + 一个指向源码目录的**绝对**符号链接即可起宿主，省掉 pnpm 安装与网络。
- **认证 cookie 从启动 URL 拿**：`dsh --profile web --port <非 3080> --no-open` 会把 `http://127.0.0.1:<p>/?token=…` 打到 stdout；`curl -c cookies.txt "<那个 URL>"`（返回 303）就拿到 `dsh-auth-…` cookie，之后带 cookie + `x-dsh-<插件>-client: 1` 才能过 `connection.requestRejection`。
- **门内/门外的判别码不同**：同一路径在门内未认证是 **401**、在范围外是 **404**——这个差值本身就是"路由有没有注册"的判据，比看日志可靠。
- **探测入口形状**：插件的 `readDshPackage(process.argv[1])` 只认 `@deepseek-ai/dsh/package.json`；用假 DSH 目录（改版本号）+ 转发到真实 `bin.js` 的做法**起不来宿主**（静默退出），想造"宿主版本不在门内"的场景不能走这条路——用探针插件副本改声明，或直接用纯函数 + `applyForVersion` 的零注册用例。

### 仍未覆盖

- 隔离宿主里**没开浏览器目视** inert 时的客户端文案（单测与代码路径已覆盖）。
- 真机（用户 `127.0.0.1:3080`）要等用户**重启 `dsh web`**：`lib/` 属 Host 代码，重启后该插件才从"按版本门 inert"变成"门内可用"；客户端 bundle 刷新页面即可。
- 会话标题重算与"兜底会话列表"两条正向路径仍未造出（历史遗留，见本插件 `AGENTS.md`）。

---

## C1：0.2.0 线收口（全仓一致性 + 发布状态复核，2026-10-01）

八轮跨线（B1–B6，加上更早的 A1–A3）之后的一次**只做收口、不做跨线**的轮次：运行版本 `0.2.0-rc.2`，全部改动都在版本门常量形状、文档与发布闸门定义上，**没有一行业务逻辑**。

### 1. 四处声明的逐字核对（9 个插件 × 5 个落点）

核对的落点：`package.json#dshCompatibility.range`、`engines.dsh`、lib 门常量（`DSH_COMPATIBILITY_RANGE` / `DSH_RELEASE_LINE` / `DSH_RELEASE_FLOOR` / `PRERELEASE_CHANNELS` / 清单常量）、`install.sh` 的五个常量、插件 `AGENTS.md` 与 `README.md` 的兼容段；`dsh-mobile-compat` 另加 `compatibility.json`。

- **8 个已跨线插件：五处逐字一致**，全部 `>=0.2.0-rc.2 <0.2.1` / 清单 `0.2.0-rc.2` / 发布线 `0.2.0` / 下界 `rc.2`。**没有发现「改了 `package.json` 忘了 `install.sh`」这类半跨线**——这是本轮最想证伪的东西，结果是零命中。
- `dsh-mobile-compat` 的 `compatibility.json`（`range` / `verifiedVersions` / `versions[0]` / 16 条 `contracts.versions`）与 `package.json` 同源，`scripts/check-compat.js` 每次 `npm run check` 都会强制核对（`--manifest` 离线、`--installed` 读 `dsh --version`）。
- 第 9 个 `dsh-default-tuner` **四处自洽地停在 `>=0.1.7-alpha.1 <0.1.8`**（`0.1.7-rc.2` 已核对），所以在 `0.2.0-rc.2` 上 inert。它是唯一缺 `DSH_RELEASE_LINE` / `DSH_RELEASE_FLOOR` / `PRERELEASE_CHANNELS` 与 `install.sh` 三个派生常量的插件。
- `dsh-mobile-compat` 的宿主半体（`lib/index.js`，101 行）**不带版本门**，门在 client bundle + `install.sh`——与 B4 记下的「版本门盖不住纯客户端插件的浏览器半体」一致，是既定设计而非缺陷。

### 2. 门常量形状统一（本轮的实质改动）

统一前的形状矩阵（`lib` 侧；`install.sh` 侧 8 个已跨线插件本来就都有五个常量）：

| 插件 | 清单常量 | 下界常量 | channel 数组 |
|---|---|---|---|
| `dsh-extra-context` / `dsh-default-workspace` / `dsh-auto-load-history` / `dsh-sticky-user-bubble` / `dsh-mcp-console` | `VERIFIED_DSH_VERSIONS = ['0.2.0-rc.2']` | `{ channel: 'rc', sequence: 2 }` | ✅ |
| `dsh-chat-archive-manager` | **`DSH_VERIFIED_VERSIONS` = `Object.freeze([...])`** | **`Object.freeze({...})`** | ✅ |
| `dsh-local-plugin-manager` | `Object.freeze([...])` | **`Object.freeze({...})`** | ✅ |
| `dsh-mobile-compat`（`client.js`） | **`new Set([...])`** | `{ channel: 'rc', sequence: 2 }` | ✅ |
| `dsh-default-tuner` | `VERIFIED_DSH_VERSIONS = ['0.1.7-rc.2']` | 无 | 无 |

四处等价差异（名称前缀、`Object.freeze`、`Set`、`install.sh` 里多行 vs 单行 `if`）**行为完全相同**，但形状不同会让下一次跨线无法照一个模板机械地改 9 个包。本轮按用户选择把前三处收敛到早期插件（`dsh-extra-context`）的基准形状，`install.sh` 的排版差异只记录不改：

- `dsh-chat-archive-manager`：`DSH_VERIFIED_VERSIONS` → **`VERIFIED_DSH_VERSIONS`**，清单与下界都去掉 `Object.freeze`（`lib/index.js` + `install.sh` 注释 + `test/manifest.test.js` 三处引用同步）。
- `dsh-local-plugin-manager`：清单与下界去掉 `Object.freeze`（`lib/profile-manager.js`）。
- `dsh-mobile-compat`：`client.js` 的 `new Set(['0.2.0-rc.2'])` → `['0.2.0-rc.2']`，判定从 `.has()` 改 `.includes()`（`test/manifest.test.js` 的断言同步）。
- **等价性是独立验证过的**，不是靠「测试还是绿的」推断：对三个改过的插件 + `dsh-extra-context` 跑同一张 13 档矩阵（`0.2.0-rc.2`、`+build.1`、`0.2.0`、`rc.3`、`0.2.1`、`0.1.7-rc.2`、`alpha.1`、`alpha.9`、`beta.4`、`rc.1`、`0.1.8-alpha.1`、`undefined`、空串），四列**逐行一致**（`rc.2`/`+build.1` 接受且 verified、`0.2.0`/`rc.3` 接受带警告、其余全部 reject）。
- `install.sh` 侧仍是两种排版（`dsh-default-workspace` / `dsh-chat-archive-manager` / `dsh-mcp-console` 用多行 `if ... then return 0 fi`，其余用单行），语义等价，**刻意不动**：`install.sh` 不在 npm 发布物里（`files` 白名单不含它），改它只为排版收益太低。

### 3. 离线网（收口后重跑，全绿）

| 闸门 | 结果 |
|---|---|
| 9 个插件 `npm test` | **454 项全过**（37 + 78 + 42 + 19 + 75 + 45 + 104 + 26 + 28），0 失败 |
| `node tools/dsh-icons/build.js` + `check.js` | 无漂移（188 个图标，Medium/Regular 各 94）；build **幂等**，跑完 `git status` 干净 |
| `verify-nav-icon.js --measure`（4 个有导航图标补丁的插件） | `dsh-extra-context` / `dsh-chat-archive-manager` / `dsh-local-plugin-manager` / `dsh-mcp-console` 各 **六项全过**，`shellRow` 与 `patched` 的 `labelOffsetLeft/Top` 都是 36/9 |
| `npm run publish:check`（改动过的三个包） | `dsh-chat-archive-manager` 78 项 + tarball 9 文件；`dsh-local-plugin-manager` 45 项 + tarball 10 文件；`dsh-mobile-compat` 26 项 + tarball 9 文件 |

### 4. 发布闸门差异（顺手补齐）

`dsh-local-plugin-manager` 是 9 个里唯一**没有 `publish:check`** 的：它的 `verify` 只有 `check` + `test`，缺 tarball 白名单校验，`prepublishOnly` 绑的也是 `verify`，`install.sh` 跑的还是 `npm run verify`。本轮补上 `scripts/check-pack.js`（复制既有实现，白名单按它真实的 10 个文件写死）、`pack:check` 与 `publish:check`（= `verify` + `pack:check`），并把 `prepublishOnly` 与 `install.sh` 都改为跑 `publish:check`。

**收口后的逐包回查又抓到两处漏项**（当时「9 个同名同覆盖」这句话是错的，同日补上）：① `dsh-default-tuner` 有 `publish:check` 但不含 `pack:check`——它自己的「待办」里本来就记着"还没有 `scripts/check-pack.js`"；② `dsh-mcp-console` 的 `install.sh` 跑的是 `npm run verify` 而不是 `publish:check`。补齐后 9 个插件的发布闸门才是真的同名同覆盖：每个都有 `publish:check`（= `check` + `test` + `pack:check`），每个的 `install.sh` 都跑它。

### 5. 发布状态与包名阻塞（三件事逐包复核）

7 个名字归我们的包**已在 registry 上可见 0.2.0 线的版本**，且三件事全部通过：

| 包 | registry 版本 | `dist.attestations` | GitHub Release |
|---|---|---|---|
| `dsh-extra-context` | `0.2.0` | ✅ `slsa.dev/provenance/v1` | ✅ `dsh-extra-context-v0.2.0` |
| `dsh-default-workspace` | `0.2.0` | ✅ | ✅ `…-v0.2.0` |
| `dsh-auto-load-history` | `0.2.0` | ✅ | ✅ `…-v0.2.0` |
| `dsh-local-plugin-manager` | `0.3.0` | ✅ | ✅ `…-v0.3.0` |
| `dsh-sticky-user-bubble` | `0.2.0` | ✅ | ✅ `…-v0.2.0` |
| `dsh-mobile-compat` | `0.5.0` | ✅ | ✅ `…-v0.5.0` |
| `dsh-chat-archive-manager` | `0.2.0` | ✅ | ✅ `…-v0.2.0` |

`git tag` 与 `package.json#version` 一一对应、无未推送提交。**两个包名仍被第三方占用**（当时是 `dsh-mcp-manager` 与 `dsh-default-overrides`；2026-10-08 已改名为本条用的新名）。这一条本轮只做记录、不改名：

- `dsh-mcp-manager`（现名 `dsh-mcp-console`）：已跨到 0.2.0 线，但 registry 上的 `dsh-mcp-manager@0.6.0` 维护者是 `nichts`，描述与我们**同名同题**。它是唯一「跨线完成却发不出去」的包；用户本轮决定**不改名**，所以它继续留在本地 `link:` 路线。
- `dsh-default-overrides`（现名 `dsh-default-tuner`）：registry 上是 `0.3.6`、维护者 `chenwei116057`（Bash/PowerShell overrides）。本轮决定**不跨线**，所以它两项都欠：既在 0.1.7 线、名字也不可用。

### 6. 本轮的决定与「为什么」

- **不跨 `dsh-default-tuner`**：按工作区规则跨线是立项（重读它自己点名的契约 + 隔离宿主 + 真实路由 cookie/CSRF 验证 + 四处同源 + 测试守卫），塞进收口轮会把「一致性核对」变成「半做的跨线」。它的等级、留在旧线的理由与跨线触发条件已写进根 `AGENTS.md`。
- **只提交、不发版**：形状统一是内部命名调整，运行行为一字未变；本轮改动**不带版本号**，留到下一次真有功能改动的发版一起带上（已发布 artifact 与源码的这一处差异不影响任何用户）。
- **改名留到用户给名字之后再做**：改名要同步 `package.json#name`、插件文档的改名落点与 `test/manifest.test.js` 守卫，属于独立一轮的工作。

### 7. 同轮的两处口径订正（都是「文档写的是旧事实」）

- **`ci.yml` 的注释与矩阵不符**：注释写「每次 push / PR 校验全部插件」，矩阵实际只列 7 个（`dsh-mcp-console` 与 `dsh-default-tuner` 不在里面）。按用户选择**只改注释**：写明只校验 7 个已发布插件，未发布的两个由本机 `./install.sh` 与各自的 `publish:check` 承担。**矩阵没动**——这是有意的，两个插件都还没有可发布的包名。
- **`dsh-mobile-compat/README.md` 的升级示例是旧线版本**：写着 `add dsh-mobile-compat@0.4.0`（那是 0.1.7 线的版本），改成当前线的 `@0.5.0`，避免用户照抄装到旧线。

---


## B6：L3 跨线 `dsh-mobile-compat`（2026-10-01）

插件从 `>=0.1.7-alpha.1 <0.1.8` 换到 **`>=0.2.0-rc.2 <0.2.1`**，运行版本 `0.2.0-rc.2`。它是工作区里唯一**契约面几乎全是壳层 DOM + 几何**的插件（16 条契约、93KB client bundle），按 L3 单独一轮做。**本轮不改 `package.json#version`、不提交、不打 tag、不发版**。

**业务代码一字未改**：改动只有版本门的四个常量、`compatibility.json` 全量、测试守卫与四份文档。理由不是"看起来差不多"，而是第 2 步把 16 条契约在 **0.2.0-rc.2 的实际产物里**逐条重读了一遍（见下表），再在第 5 步由隔离宿主上的真实几何断言确认。

### 契约面逐项复核（读的是实际安装包，不是当时的文档）

安装树：288 个组件 / 62 个 `dsh-client-*`；前端产物 `index-5SrrfWpU.js` + `index-BPHePDI_.css`。

| 契约面 | `0.2.0-rc.2` 证据 |
|---|---|
| `connection.generation` | `dsh-client-connection` 与 0.1.7-rc.2 逐字相同 |
| layout Service | `ctx.layout.toggleSidebar()`（`lib/client.js:478`）与 `closeRightbar()` 仍在 `ILayout` 上 |
| AppFrame 三列 + 四个 seat | 前四个 host children 仍是 `sidebarCol` / `CenterColumn(centerCol)` / `RightbarColumn(rightbarCol`+`data-rightbar-col)` / `overlayLayer(data-shell-overlay)`；`DocumentTitle` 仍不产生 host 节点；`main` 仍是 keyed slot（`entryKey: usePanelInfo(info => info.activePanelId) ?? "conversation"`） |
| SidebarRoot | 仍是 `renderSlot("sidebar", …)` 直系承载，内联桌面宽度仍只在 `wide` 时写 |
| 侧栏导航行 | `newSession`（含 `…Content`/`…LabelMask`/`…Shortcut`）、`panelRow`、`sessionRow` 三类 class 后缀都在；会话行仍是 `role="treeitem"` 的 **`div`**（`clsx(Rows_module_css_default.sessionRow, …)`） |
| WorkspaceBrowser | 仍是 `root` > `sectionHeader` > [`sectionLabel`（`wide` 才渲染）、`searchSlot`（内含 `button[aria-expanded]`）、`headerActions`]；rail 态仍不渲染 search slot |
| Settings | 仍是 `createPortal(…, document.body)` + `role="dialog"` + `aria-modal="true"` + 直系 `nav`；`useModalLayer(panel, true, onClose)` 仍在 |
| Conversation 外层 | `ConversationRoot` 最后一个 direct child 仍是 `div.body`（`data-conversation-content`），其内仍是 direct `div.scrollBody[data-conversation-scroll]` + `WidthControls`；`data-composer-seat` / `data-composer-card` 仍在；Composer 编辑器仍是 `contenteditable` 的 **div**，带 `role="textbox"` + `aria-multiline="true"` + `data-composer-input` |
| 会话标题栏 | `ConversationSessionHeader` 仍是 `titleRow` > (`titleCluster` > `nav.crumbs` + `div.headerActions`) + `div.headerUtilities`，`div.headerCorner`（`data-conversation-header-corner`）与之并列；tabs 仍是其后的另一行（`data-conversation-tabs`） |
| 右栏 dockkit | 13 个 `data-dockkit-*` 名字逐个存活且**出现次数与 0.1.7-rc.2 完全一致**；`data-dockkit-tab-close` 的值仍是 tab id（`"data-dockkit-tab-close": y`）；压缩 CSS `_tabClose_6nhg2_417{position:absolute;top:4px;right:4px;…width:20px;height:20px}`、`_tabStrip_…{height:28px}`、`_stripChrome_…{height:28px}`、`_iconButton_…{width:28px;height:28px}` 逐字未变；`[class*='paneBody']` 仍命中 |
| 右栏层级 | 面板仍 `position:absolute; top:0; bottom:0; right:0`；`autoFullscreen = viewportWidth < 768` 仍派生 `fullscreen` 并写 `width: 100vw`；fullscreen 仍写 `--dsh-dockkit-dock-layer:40`（非 fullscreen 为 10） |
| 右栏入口 | `[data-sidebar-right-expand]` 仍是 primitives 的 `sm` Button（`_button{width:28px}` + `_button svg{width:15px;height:15px}`）画 `IconPanelLeftOutlineRegular` |
| 图标 | `IconCloseOutlineRegular` / `IconPanelLeftOutlineMedium` / `IconPanelLeftOutlineRegular` 都在 primitives 静态 seed 里；`tools/dsh-icons/check.js` 无漂移（188 个，Medium/Regular 各 94） |
| viewport | `dsh-web-frontend/dist/index.html` 仍是裸 `width=device-width, initial-scale=1` |
| 版本状态路由 | `GET /dsh-mobile-compat/status` 走 `connection.requestRejection(req)` 后返回 `{"ok":true,"package":"@deepseek-ai/dsh","version":"0.2.0-rc.2"}`（无 cookie 401、带签名 cookie 200） |

### 隔离宿主全尺寸矩阵（`DSH_HOME=/tmp/dsh-mc-020/home`、端口 5942、headless Chrome 153/CDP 9333；用户的 3080 全程未触碰，验证后按 `lsof -nP -iTCP:5942 -sTCP:LISTEN -t` 取 PID 停止）

`npm run test:browser` 一次跑通，0 条浏览器诊断：

| 视口 | grid | 抽屉 | 侧栏 position | 入口 | 入口盒 |
|---|---|---|---|---|---|
| 320x568 | `0px 320px 0px` | 收起 | absolute | flex | 44×44 |
| 390x844 | `0px 390px 0px` | 收起 | absolute | flex | 44×44 |
| 457x707 | `0px 457px 0px` | 收起 | absolute | flex | 44×44 |
| 568x320 | `0px 568px 0px` | 收起 | absolute | flex | 44×44 |
| 844x390 | `0px 844px 0px` | 收起 | absolute | flex | 44×44 |
| 901x700 | `56px 845px 0px` | 收起 | static | none | — |
| 1023x700 | `56px 967px 0px` | 收起 | static | none | — |
| 1024x700 | `280px 744px 0px` | 展开 | static | none | — |
| 1280x800（桌面） | `280px 1000px 0px` | **无 strip**（`hasStrip:false`）、`titleCluster` 高 28 ≤30（单行） | | | |

五档手机视口各跑一次**真实触摸拖动**（`Input.dispatchTouchEvent`，先注入 800px spacer 强制 strip 溢出，再 `touchStart`→5×`touchMove`(共 −72px)→`touchEnd`）：**每档都滚动 81px、strip 内 click 收到 0 个**（`clicks: []`）。

### 踩坑与可复用技巧

- **合成 `PointerEvent` 测不出"拖动后的 click 吞掉"，必须用真实输入流**。用 `strip.dispatchEvent(new PointerEvent(...))` 驱动拖动时：`scrollLeft` 会跟着走（72px 正常写入），但拖完再 `dispatchEvent(new MouseEvent('click'))` 时 `defaultPrevented` 恒为 `false`，看起来像"吞 click 失效"。换成 CDP `Input.dispatchTouchEvent` 走真实触摸链路后，`document` 上的 capture 监听器收到 **0 个** click——`pointer capture`、事件合成与 `preventDefault` 语义都只有真实输入才有。**回归脚本里凡是要验"手势副作用"的断言，一律走 `Input.dispatchTouchEvent`/`Input.dispatchMouseEvent`，不要用 `dispatchEvent` 造事件。**
- **`touch-action: pan-x` 的容器上，原生 pan 可能与 JS 的 `scrollLeft` 写入叠加**。同一段拖动在不同时序下量到 81 或 154px（JS 写 72，Chrome 再补一段原生 pan）。所以断言只能写"方向正确 + 落在合理区间（≥ 拖动量/3、≤ 拖动量×2.5）"，写"等于 72"必然间歇性红。实测 5 档 × 多次运行都稳定在 81，没有失控。
- **隔离 profile 里"没有控件可量"会让断言静默变成空转**。新 profile 的标题栏只有 DSH 自带两个控件，`strip.scrollWidth - clientWidth` 恒为 0，于是拖动分支走的是"不可滚动则不得移动"那条 else——**看起来全绿，实际一次都没验过滚动**。修法是探针自己注入一个 `width:800px` 的 spacer 强制溢出、量完在同一段脚本里 `remove()`，并额外断言 `document.querySelectorAll('[data-dockkit…]')` 之类探针痕迹为 0。
- **`dsh plugin add` 会从 registry 解析 `@deepseek-ai/*`，而 registry 上的 `dsh-experimental-agent-team-profile` 是 `0.1.5-alpha.2`（不是本机 `0.2.0-rc.2`）**：装进隔离 profile 后启动即被 `dsh-app-boot` 的 peer 预检拦下（"disabling profile plugin row"），连带 `webserver` 必需插件起不来、`dsh web` 直接启动失败。正确做法是**只往 `dsh.profile.bundles` 里写包名、不加依赖**——和用户 profile 一样走宿主自带的 `0.2.0-rc.2` 版本（`remove` 会连 bundle 项一起删掉，所以是"先 remove 再手工把包名写回 bundles"）。
- **`dsh plugin add` 之后必须先 remove 再删目录**：`rm -rf` 隔离 `DSH_HOME` 前若有残留 profile 锁，下一次 `add` 会读到半初始化状态。本轮的顺序是「新建 HOME → add → 起宿主 → 停宿主 → remove → 确认 bundles 已回滚」。
- **下界从 alpha 换成 rc 时，`channel !== 'alpha' || seq >= N` 会静默放行**：这条 B3 已经记过，本轮在 `dsh-mobile-compat` 上再次命中——它的 `classifyDshVersion()` 与 `scripts/check-compat.js` 都还是旧写法，下界一换到 `rc.2`，`0.2.0-alpha.9` 就会被判成兼容。改成 channel 优先级比较后，用假 `dsh` 跑了 11 档矩阵，**JS 门与 shell 门逐条一致**（`0.2.0-rc.2`/`+build.1` 接受无警告；`0.2.0`/`rc.3` 接受带警告；`0.2.1`/`0.1.7-rc.2`/`alpha.1`/`alpha.9`/`beta.4`/`rc.1`/`0.1.8-alpha.1` 全拒绝）。
- **停止隔离宿主前先确认端口归属**：`nohup … &` 起的进程在受管 background job 结束通知之后仍会活着（job 的"finished"只表示工具调用返回）。收尾一律 `lsof -nP -iTCP:<端口> -sTCP:LISTEN -t` 取 PID 再 `kill`，不要按进程名杀。

### 仍未覆盖

- **第 6 步的真机项一条都没覆盖**：真实 iOS/Android 软键盘弹起后的 `visualViewport` 行为、非零 notch 安全区、长会话滚动、代码/媒体块、深浅主题与 Locale 切换，全部需要用户在真机上确认。Chromium 的设备模拟不能替代这部分证据。
- 真实用户 `3080` 上的目视确认（本轮全程隔离宿主）。**注意**：3080 上现在跑的仍是 **0.4.0（0.1.7 线）**，所以在当前 `0.2.0-rc.2` 上它是 **inert 的**——用户在刷新页面后不会看到本轮的移动适配，要看到得等新版本发布并显式升级。
- 0.2.0 **正式版**尚未发布：下界 `0.2.0-rc.2` 是线内最低已核对版本，正式版发布后按判据在门内、但会带「未逐版本验证」警告，届时把它加进四处清单即可。

---

## B5：L3 跨线 `dsh-chat-archive-manager`（2026-10-01）

插件从 `>=0.1.7-alpha.1 <0.1.8` 跨到 **`>=0.2.0-rc.2 <0.2.1`**，运行版本 `0.2.0-rc.2`。**本轮不改 `package.json#version`、不提交、不打 tag、不发版**（版本号与 CHANGELOG 条目留给用户授权的发布轮）。**业务代码一字未改**：改动只有版本门（`lib/index.js` 的 `DSH_RELEASE_LINE`/`DSH_RELEASE_FLOOR`/`PRERELEASE_CHANNELS` + `install.sh` 的 shell 版含 `prerelease_rank()`，照抄 B1/B2 形状）、`package.json` 的 range/engines/清单、三条测试守卫、一句 `client.js` 注释与四份文档。

这是本轮工作区里唯一**契约包真的改了、又带破坏性数据操作**的插件，所以它的结论不能像 B1/B2 那样只靠"逐字相同"得出。

### 本轮的两个真变化，以及为什么它们够不着删除事务

`0.1.7-rc.2 → 0.2.0-rc.2` 的运行时改动就一处主题：**失败步骤的工具结果恢复**。

| 包 | 改动 | 为什么与本插件无关 |
|---|---|---|
| `dsh-session` | `openTurnClosers()` 重构出新增的 `ToolCallRecovery` 类：未答复的工具请求从 `Map<callId,{step}>` 变成 `Map<callId,{turn,step}>`，且 `tool/result` 只在 `surfaceOp === 'append'` 且 turn/step 匹配时才解除 pending（替换型结果不再误清） | 只喂给**崩溃恢复 / fork seed 的合成 closer 事件**；`SESSION_FORMAT_VERSION` 仍是 4，文件布局、`locate()/stat()/list()` 签名与返回键集、snapshot 的 `header`/`revision` 全未动 |
| `dsh-agent-loop` | `run()` 在 step 前 `ctx.on('session/event')` 建立跟踪，step 抛错时先补发合成 `tool/result` 再 rethrow，`finally` 里 `stopRecovery()` 之后才 `session.append('step/end', …)` | 新增的是**事件订阅与补发**，事件类型与 shape 一个都没变；插件也**完全不接触 session 事件追加语义** |

那条"插件不接触"是实测的：`session/event`、`append(`、`surfaceOp`、`tool/result`、`step/end`、`interruptedTurnClosers` 在 `lib/*.js` 与 `client.js` 里 **0 命中**；插件对持久层的全部读取面只有 `persistence.locate()/stat()/list()` 与 snapshot 的 `header`/`revision`。**这是 L3 跨线里唯一不能靠"包名没变"推断的一步**——所以本轮真正花时间的是它，而不是版本门。

### 契约表逐项 0.2.0 证据（读安装包 + 全仓符号探针）

| 契约 | `0.2.0-rc.2` 证据 |
|---|---|
| `dsh-agent` 私有形状 | `lib/index.js` 与 0.1.7-rc.2 **逐字相同**（只 `package.json` version 变）：`store = new Map()`（`:323`）、`detachEntered(entry)`（`:538`）、`enter()` 的 id 断言（`:512`） |
| `dsh-agent-loop` factory dispose 序列 | 全文件 5 个 hunk / 31 行；`:1687-1702` 的 `cancel({kind:'disposed'})` → `whenIdle()` → `scope.dispose()` → `handle?.close()` → `detachAgent?.()`/`detachSession?.()` **逐行未变** |
| `ReactLoopAgent` / `ReactLoopInbox` | `id`/`session`/`inbox`/`phase`/`scope`、`get status()`（`:790`，仍只返回 `idle`/`running`）、`cancel(cause, options)`（`:815`）、`whenIdle()`（`:870`）、`hasPending` getter（`:88`）全在原处。**补一条文档以前没写清的事实**：`maintenance` 阶段 `status` 也报 `idle`，插件靠同时要求 `phase.kind === 'idle'` 保持保守——两个条件一起读才安全 |
| `dsh-session` | `SESSION_FORMAT_VERSION = 4`（`:56`）、`SessionStore.store = new Map()`（`:1596`）+ `get`/`list`/`detachEntered`（`:1861`/`:1868`/`:1767`）原位 |
| `dsh-session-persistence-jsonl` | **`lib/index.js` 与 0.1.7-rc.2 sha256 完全相同**（`0845707017acc2b4…c1e31b`）；该包只改了 `lib/worker.cjs` 一行 native-code 指纹比较（LLM 请求投影）。`JsonlSessionPersistence` 的 `name`/`root`/`compression`/`coldLogMemo`/`migrationPreparations`、`JsonlBackendTracker` 的 `openHandles`/`writers`/`pending`/`hasPending`/`pendingEntries`、`locate()` 的 `{kind:'jsonl', path}` 全未变 |
| 逐字相同（仅 version） | `dsh-workspace`、`dsh-session-persistence`、`dsh-session-format`、`dsh-session-format-catalog`、`dsh-storage-domain`、`dsh-client-connection`、`dsh-client-modules`、`dsh-client-ui-settings`、`dsh-host-webserver`。`WorkspaceRegistry` 三个 Map 缓存（`:360-362`）、`unarchiveSession()` 的幂等 no-op（`:551-560`）、`Workspace.detachSession()`（`:148`）、`connection.requestRejection()`（`:586`）原位 |
| 客户端 | `SessionListState` 仍是 `ids`/`byId`/`phase`/`projectionsBySession`（唯一构造点 `dsh-api-session-controller/lib/client.js:3570`）；`(row.retainedBy.mainView ?? 0) > 0` 在 layout/workspace/session 逐字相同；`navIcon()` 映射表与未知 id 回落 `IconSettingsOutlineMedium` **逐项一致**（`archived-chats` 仍不在白名单 → DOM 补丁仍是唯一手段）；`settings.section` 仍是 `{kind:'list', scope:'root'}`、**注册选项仍无 `icon`**、内置分区上限仍 **20** |
| 唯一改动的客户端文件 | `dsh-client-ui-settings-general/lib/client.js` 8 个 hunk **全部无关**：Settings 面板 `--dsh-frame-top-clearance` 改名成 `--dsh-frame-chrome-top`/`--dsh-frame-overlay-top`、桌面更新文案、`general.currentVersion` 的版本号、快捷键 `Comma` 加 `alt` |

### 隔离宿主两轮（`DSH_HOME=/tmp/dsh-cam-020`、端口 5942；用户的 3080 全程未触碰，验证后按端口拿 PID 停止）

会话数据**本轮自己造**：只含 header 行的合法 v4/v3/v0 artifact（**零用户会话数据**），v4 用 `zlib.zstdCompressSync` 压（与 DSH 解码器同一实现）。先跑基线确认跨线前确实 inert（三个路由全 404），再改版本门重启。

**轮次 A（61 项全过）**：status 三布尔全 true 且 `dshVersionVerified: true`；restore 往返 200 → 重复 409，归档集合 6→5 且保留 W2 席位；请求边界 401/403/403/415/400/400/405；准入拒绝 409/404；仅 v3 → 501、v0 → 501（文案里的 generation 是**运行期反解**的 v3/v0，且**连 journal 文件都没创建**、status 仍三布尔 true）；v3+v4 并存与 v4 zstd 实删 200（目录消失、trash 清空、journal 归 `null`、归档集合与 Workspace 席位同步收缩）；boot graph 广告 combo URL、取回内容以源码逐字节开头仅尾部追加 `sourceMappingURL`、裸路径 404。

**轮次 B（39 项全过）——中途中断与可恢复性闭环**：

| 阶段 | 实测 |
|---|---|
| 注入中断（trash 根 `chmod 500`） | `POST /delete` → **500 `archive-delete-quarantined`**；journal 停在 `phase:"prepared"` 且带完整 witness；source 目录与 artifact 都在、trash 0 项、核心记账未动 |
| 运行期降级 | 三布尔全 false + `deletionCode: archive-delete-quarantined` / `restorationCode: deletion-recovery-required`；该会话与**其它**归档会话的 delete/restore 全 503 |
| 冷启动 | 目录 inode、日志 inode/size、journal sha 与中断前**逐项完全一致**，trash 仍空，仍 503 |
| 升级遗留事务 | 手工把 witness 写成上一代 `session.v3.jsonl.zstd` 后冷启动 → 仍被认出（503），inode 与 journal sha 未变、trash 未创建 |
| 可恢复性 | 人工清空事务 → 重启 → 三布尔恢复 true，重试删除 → 200，目录消失、trash 清空、journal 归 `null` |

这与 0.1.7-rc.2 那轮的关键区别：**中断不再是手工造 journal，而是在真实事务里注入写失败**（journal 已 durable、rename 失败），走完了 `deleteOne` 的 catch → `quarantined = true` 全路径。

### 踩坑与可复用技巧

- **同一个 JSONL root 必须压缩方式一致**：造隔离数据时把 `.jsonl`（none）与 `.jsonl.zstd` 混放，`workspace` 服务会在启动时抛 `encodingMismatch`，连带 `workspaceRegistry` 不可用、后续条目全部 pending（启动日志里 6 个 pending）。造数据前先读 profile 的 `session-persistence-jsonl` 配置。**副作用**：默认部署是 zstd，所以插件里"未压缩 header 用 `O_NOFOLLOW` 直接读"那条路径在真机上跑不到，只能由单测覆盖。
- **历史 generation 的 artifact 必须带能解码的合法 header，否则测出的是假 404**：`listArtifacts()` 走 `resolveGenerationInDirectory()` + `readGenerationHeader()`，解不开的历史 generation 会被**静默跳过**（`SessionFormatUnsupportedError`/`SessionPersistenceCorruptionError` → `continue`）；于是 `preflight()` 在 `list()` 阶段就以 `session-not-found`(404) 结束，永远走不到 `lstatCurrentGenerationArtifact()` 的 501 分支。本插件 AGENTS.md 里"仅 v3 → 501"这条**依赖 header 可解码**：v3 与 v4 的字段集完全相同、只差 `version`；v0 没有 `isSeeded`、可带 `parentSession`/`origin`。第一版占位 header（`{"type":"session","version":3}`）测出来的 404 就是这么来的。
- **注入类用例必须先断言"注入生效"**：轮次 B 第一次跑时 `chmod 500 $TRASH` 撞上"trash 根还不存在"（它只在第一次事务时由插件创建），`chmod` 静默失败 → 删除直接 200 成功 → 19 项断言变成假阳性/假阴性。改成先 `mkdir -p` 再 `chmod`，并加一条"trash 根仍可写就报错"的前置断言。
- **受管 background job 不要用管道包脚本**：`bash script | tail -N` 在脚本内部又起长期运行的隔离宿主时，管道 fd 被那个子进程持有，脚本早已跑完但工具调用一直停在 running（输出也读不到）。要么直接跑脚本，要么让脚本把输出重定向到文件。
- **按端口停实例前先核对命令行**：`pid=$(lsof -nP -iTCP:5942 -sTCP:LISTEN -t)` 之后用 `ps -o command=` 确认含 `--port 5942` 再 `kill`，顺便显式排除含 `3080` 的命令行——把"能证明归属"做成脚本里的前置断言，而不是靠自觉。
- **并行会话会撞端口，而且"端口 + `--port` 参数"不足以证明归属**：本轮收尾时 5942 上仍有一个 `dsh web --port 5942`，命令行完全匹配，但它属于**同时段另一个会话**的 `dsh-mobile-compat` 验证（`DSH_HOME=/tmp/dsh-mc-020/home`，写在 env 里、`ps` 的命令行列看不到）。差一点误杀。并行会话之间挑端口要错开（本轮另有会话在用 5911/5942 等），或用 `--port 0` 让内核分配并在日志里读实际端口；真要按端口清理时，用 `ps -E`（macOS）或读 `/proc/<pid>/environ` 把 `DSH_HOME` 一起核对，只认自己的那个。

### 仍未覆盖

- `quiesceSession()` 的**真实 GUI** 端到端（0.1.7-rc.2 那轮由用户真机确认过）。本轮只做了三层证据：源码逐行复核 dispose 序列未变、真机 `sessionQuiescenceSupported: true`（服务级探测）、单测 `fakeLiveRuntime()` 钉住顺序与四条边界。无头环境触发不了 DSH 自身"打开会话 + 归档"的交互。
- 设置页导航行与归档管理页的**纯视觉项**（图标几何已由 `verify-nav-icon.js --measure` 六项全过离线钉住；其余见插件 AGENTS.md 的 GUI 清单）。
- 0.2.0 **正式版**尚未发布；本轮下界 `0.2.0-rc.2` 是线内最低已核对版本，正式版发布后在门内但会打"未逐版本验证"警告，届时把清单加一个版本即可。
- **本轮的版本门变更尚未进入任何已发布版本**（用户本轮明确要求不改版本号）：要让它生效必须另开一轮改 `package.json#version` → 写 CHANGELOG → `publish:check` → 打 tag → 发布。

---

## B4：L3 跨线 `dsh-sticky-user-bubble`（2026-10-01）

`dsh-sticky-user-bubble` 从 `>=0.1.7-alpha.1 <0.1.8` 跨到 **`>=0.2.0-rc.2 <0.2.1`**，运行版本 `0.2.0-rc.2`。**本轮不改 `package.json#version`、不提交、不打 tag、不发版**（版本号与 CHANGELOG 条目留给用户授权的发布轮）。**业务代码一字未改**：改动只有版本门（`lib/index.js` + `install.sh`，照抄 B1/B2 的 `DSH_RELEASE_LINE` / `DSH_RELEASE_FLOOR` / `PRERELEASE_CHANNELS` 形状）、`package.json` 的 range/engines/清单、两条测试守卫与四份文档。

它比 B3 更难的地方在于**结论必须是几何数字**：插件的全部判据（出现阈值、让位清距、裁剪、折叠高、展开上限、composer 限高）都是 `getBoundingClientRect()` 之间的差值，读码只能确认公式、不能确认数值。所以本轮把「六个常量」逐条在隔离宿主上重新量了一遍，**并且量出了 0.1.7 那轮没量到的东西**（见下）。

### 契约面逐项复核（活 DOM + 静态 CSS 双证据）

| 契约面 | `0.2.0-rc.2` 现状 |
|---|---|
| 行标记 | 4350 行 / 53 个 `user` 行 / 492 个 `[data-chat-flow]`，与 0.1.7-rc.2 逐数相同；user 行 `data-chat-anchor-key`/`data-chat-flow-key`/`data-chat-node-key` **三键同值 53/53**；`data-chat-group-part` 只在 assistant-step 拆分行（1279 行，`reasoning`/`response`）；三键不等的 2486 行全是无 `kind` 的包装行或 assistant-step 行 |
| `[data-conversation-scroll]` | 仍是 `wSkVaW_scrollBody`、`overflow-y:auto`、padding/border 0、`rect.top 76`；CSS module hash 前缀未变 |
| 内层 `.EvIC1a_scroll` | 与 0.1.7-rc.2 的 CSS 规则**逐窗口逐字相同**（4 处 `EvIC1a_scroll` 出现点里 3 处是 CSS 规则，另 1 处是类名映射对象且差异只在相邻键）→ `padding:16px calc(...)`、该上下文 `overflow:visible` → `readingInset` 仍 16px |
| `[data-composer-seat]` | 仍是 scrollBody 直接子元素、`position:sticky; bottom:0`；实测 top 684.5（0.1.7 记 685） |
| overlay 层 | `.overlayLayer[data-shell-overlay]` 仍 `absolute / z-index:20 / pointer-events:none / inset:0`；`[data-slot="shell.overlay"]` 是它的子元素且 `display:contents`；插件 layer 的父链不变 |
| 绘制边界祖先链 | 与 0.1.7 逐字同构（`Sixlwa_userStack → userRow → 空 div → EvIC1a_flowItem → EvIC1a_column → EvIC1a_scroll → EvIC1a_root`(`overflow:visible clip`) `→ EvIC1a_frame → 空 div → wSkVaW_viewArea → 空 div → wSkVaW_scrollBody`），裁剪祖先顶边都在 scrollport 之上 |
| `visibleFlow()` 语义 | 文档序第 0 个 flow 就是主 flow（4350 行）；其余 491 个是 `O_Ebla_content` 折叠过程组（高度 0、不可测量）→ 仍取到主 flow |
| 副本保真 | 副本与原气泡的文本、宽度、左边界逐字相等（201.31 / 1085.42） |

### 六个几何常量（隔离宿主 + 无头 Chrome 153/CDP，视口 1512×813）

| 常量 | `0.2.0-rc.2` 实测 | 与 `0.1.7-rc.2` 的差异 |
|---|---|---|
| 出现阈值 | 边界 **76**（= `scrollRect.top`，scrollport 无 padding/border）、阅读线 **92**；底边 84（夹在两者之间）仍隐藏、77 仍隐藏、**76 → `ready`**，clone 落点 92 | 数值完全一致；本轮用 84 这一档**直接证伪了「门槛是阅读线」**（0.1.7 只有「77 隐藏 / 76 出现」两档） |
| 让位清距 | 每步 4px × 24 帧：`incomingTop − cloneBottom` **恒 16px**；push 上限 102 = 折叠高 86 + gap 16，下一帧换候选 | 数值一致，**来源变了**（见下） |
| `clip-path` | 逐帧 = `inset(push − 16)` | 完全一致 |
| 三行折叠 | 218px 源 → clone **86px** = 3×22 + 20（差 0）；wrapper 66px、`scrollHeight` 198px、`overflow:hidden` | 完全一致（同一行、同为 218/86） |
| 展开上限 | 卡片远时展开为自然全高 218；推进到 292/252/212px → 展开高 **184/144/104** = `incomingTop − 16 − 92`，底边 **276/236/196** = `incomingTop − 16`，wrapper 切 `overflow-y:auto` | 完全一致（0.1.7 单点 204 落在同一公式） |
| 展开不越过 composer | 1512×813：seat 684.5、`availableHeight` 577（限制项 = composerSeat）；**压到 1512×420** → seat 292、`availableHeight` 184 < 自然高 240 → 展开高**正好 184**、底边 **276 ≤ 292**、内部滚动 220 > 164 | 0.1.7 **没有触发过 seat 限高**（底边 310 离 685 很远，是空断言）；本轮把 seat 压成限制项后限高被真实触发 |

### 唯一一处真正的差异：核心默认 flow gap 16px → 6px

chat CSS 从 `margin-top:var(--dsh-chat-flow-gap,16px)` 变成 `…,6px)`（`--dsh-chat-flow-gap` 只在特定上下文被写成 12px/16px）。实测 53 个 user 行的 computed `margin-top`：52 个 6px、1 个 0px。

插件**行为不变**：`gap = clamp(marginTop, 16, 48)`，现在取到的是下限 `MIN_PUSH_GAP = 16`（0.1.7 时取的是行自己的 16px）。于是 `gap === readingInset === 16` 这个巧合仍然成立，「卡片刚进入顶部那一帧副本正好被完全裁掉、没有 ready 却什么都看不见的窗口」的性质保持——实测 push 上限 102、clip 82、下一帧翻 `inactive-source-visible`。

**但要记进升级清单**：这条 16px 现在由插件自己的常量兜底，不再是「核心恰好给 16px」。如果哪天核心把 gap 调到 **> 16px**，让位清距会跟着变大（`clamp` 取行值），而 `readingInset` 仍是内层 padding 的 16px —— 那时 `gap ≠ readingInset`，出现那一帧的可见窗口与 `clip-path` 的可见高度都会变，必须重新量。

### 新事实：版本门盖不住纯客户端插件的浏览器半体（实测）

`dsh-client-modules` 的启动图是按 profile 的 bundle 列表逐条读 `package.json#dsh.client` 拼的：`processOne()` 只过滤「有没有 fiber / 是否 `disabled`」，**不看 `apply()` 是否真的注册了东西**。所以 Host 半体走 inert 分支时，客户端 bundle 照样进 `window.__DSH_BOOT__` 并在页面里跑。

实测（隔离宿主）：把 profile 的 `dsh-sticky-user-bubble` 软链换成一个「一律 `supported:false` + 只打警告」的桩（模拟范围外），重开页面后 `[data-dsh-sticky-user-bubble-layer]`/`-host`/clone **依然存在**、`state=ready`、boot 图里仍有该包。测完把软链还原成源码目录。

**含义**：本插件（以及所有纯客户端插件）的「范围外保持 inert（零副作用）」只覆盖 Host 半体；范围外真正的兜底是客户端自己的能力检查（找不到核心标记就 fail closed 隐藏）与「用户先从 profile 里移除插件」。这条写进了插件 `AGENTS.md` 的「边界」一节。

### 踩坑与可复用技巧（跨轮有效）

- **单次粗跳定位在隔离宿主里必然偏 80~120px**：隔离 profile 里 `dsh-auto-load-history` 已跨线并真的在补齐历史，跳转后上方内容继续前插。正确写法是**收敛式定位**——按当前 rect 加一次 delta，等 500ms 再量、再补差，最多 6 次，并断言最终落点与目标的偏差 ≤ 0.5px（本轮脚本 `pinExact()`）。
- **让位/折叠这类相对步进的场景不受布局漂移影响**：从已稳定的位置每步 +4px，`incomingTop` 严格每步 −4、清距恒 16 —— 相对步进的样本本身就是「布局稳定」的证明。测量顺序上把「需要绝对定位的阈值」放在「相对步进」之前反而更危险。
- **想验证「不越过 composer」，必须让 seat 成为限制项**：本会话最高的用户气泡只有 240px，而 1512×813 的 `availableHeight` 是 577px —— 直接 hover 是空断言。用 `Emulation.setDeviceMetricsOverride` 把视口压到 1512×420，seat 顶降到 292、`availableHeight` 184 < 240，限高才真正被触发（实测展开高正好等于 `availableHeight`，底边 276 ≤ 292）。
- **不要按 CSS module hash 定位 UI**：0.1.7 轮用的搜索框类名（`.bhn1Oq_searchInput`）在 0.2.0 已换。改用稳定标记：侧边栏 `[data-row-key^="workspace:"]` / `session:` / `overflow:<workspaceId>`。
- **侧边栏要注意两种行**：`workspace:` 行是 **toggle**（已展开时再点会折叠 —— B2 也记过），且目标会话常被折叠在 `overflow:<workspaceId>`（「展开其余 N 个会话」）后面，要按 `aria-expanded !== 'true'` 判断后逐次点开。
- 这台机器没有 `timeout` 命令（B3 已记）；`grep -o …{0,300}` 在 BSD grep 上会报 `maximum repetition exceeds 255`，长窗口比对改用 node/python 脚本。

### 仍未覆盖（交给用户或后续会话）

- **目视观感**：滚动流畅度、真实鼠标 hover 的手感、非 1 缩放与自定义字号下的观感 —— 需要用户在 3080 上按插件 `AGENTS.md` 的「GUI 验证覆盖」看一遍。
- **含 `@` 引用 chip 的用户消息**：本会话 `[data-ref-chip]` 计数为 0，这条路径只有静态核对（`data-ref-chip` + chip `title` 在 0.2.0 的 chat/primitives 包里仍在）。
- 发布相关（版本号、CHANGELOG 条目、tag、npm）本轮按用户指示**全部未做**。

---

## B3：L3 跨线 `dsh-mcp-console`（2026-10-01）

`dsh-mcp-console` 从 `>=0.1.7-alpha.1 <0.1.8` 跨到 **`>=0.2.0-rc.2 <0.2.1`**，运行版本 `0.2.0-rc.2`。它是工作区里最大的插件（4108 行 / 8 模块 / 52 条真机 GUI 验收），按 L3 单独一轮做。**本轮不改 `package.json#version`、不提交、不打 tag、不发版**——包名 `dsh-mcp-console` 在 npm 上被第三方占用，改名之前发不出去。

**为什么不需要比 L3 更保守**：A1–A3 已经做过逐包 diff，本轮把它点名的契约面在**实际安装包**里逐项重读（不靠 CHANGELOG），结论全部成立，所以**业务代码一字未改**——改动只有版本门、`package.json` 的 range/engines/清单、测试守卫与四份文档。

### 契约面逐项复核（读的是实际安装包，不是当时的文档）

| 契约面 | 0.2.0-rc.2 现状 |
|---|---|
| `dsh-mcp-client` 的导出面与 Config 字段 | 与 0.1.7-rc.2 逐字相同；`serverName` 互斥仍在（`lib/index.js:818` 的 `already in use`）、`failOnStartupError` / `toolCallTimeoutMs` / `createMcpToolDefinition` 都在 |
| 官方动态挂载先例 | `dsh-acp` 仍是 `import * as McpClient` + `agentCtx.plugin(McpClient, config)`（`:12`/`:218`） |
| `cordis` 的 `plugin()` | 仍在（`lib/index.js:1619`），仍从插件对象读 `runtime.Config`（`:957`）与 inject |
| volatile 免重启链 | `cordis-plugin-loader` 的 `_commitVolatile()`（`:393`）仍 emit `loader/volatile-update`（`:420`）；`fiber.config` 仍是求值后的产物（`_resolveConfig`） |
| 凭据 | `dsh-credentials-local` 的 `resolve(473)` / `describe(491)` / `set(513)` / `unset(517)` 全在；`credentials/reference-updated` 仍由 `dsh-credentials/lib/index.js:124` 扇出；`writable` / `source` 字段未变 |
| 设置写入 | `dsh-config-editor` 仍 `withFileLock(<profile>/package.json)`（`:72`）+ `writeFileAtomic(..., {mode:384})`（`:123`）+ `reconcileProfilePatches`（`:75`/`:125`）；YAML Document 保注释与 `!!js` tag 还原未变 |
| 设置条目 id | `dsh-settings` 的 `describe()` 仍给 `ns: entry.options.id`（`:432`/`:443`）；`configure(presentation, owner)` 签名未变 |
| 客户端 | `dsh-client-ui-settings` 的 `configForms` 服务仍在（`:1284`）；壳层 `navIcon(id)` 白名单仍是 account/models/agent-presets/plugins，注册选项**仍无 `icon`**（DOM 补丁仍必要） |
| 路由与安全 | `dsh-host-webserver:179` 的重复路由 throw、`dsh-client-connection:586` 的 `requestRejection` 都未变 |

### 隔离宿主实测（`DSH_HOME=/tmp/dsh-mcp-020/home`、端口 5922、headless Chrome 153/CDP 9333；用户的 3080 全程未触碰，验证后按 `lsof -nP -iTCP:5922 -sTCP:LISTEN -t` 取 PID 停止）

| 判据 | 结果 |
|---|---|
| 启动装配 | `runtime=ready` / `settingsAvailable=true` / `mcpModule.strategy=loader-import` / `versionSupported=true` / `compatibilityRange=>=0.2.0-rc.2 <0.2.1` |
| `loader/volatile-update` → 对账 | 直接写 profile patch 的 `config.servers` → `reason=settings`、`mounted:["volprobe"]`、`live.state=mounted`、20 个工具 |
| 对账幂等 | 紧接着手动 `reconcile` → `mounted:[] / unmounted:[] / unchanged:["srv-volatile"]`，`live.mountedAt` **不变** |
| 凭据链 | 缺 `VOLPROBE_TOK` 的条目被拦（`blockedReason` 指名键名、`live.state=null`）→ 值写进 `.credentials.yaml` 后**无需手动对账**：`reason=credentials`、`mounted:["credprobe"]`、`blocked:[]`、20 个工具；明文在状态载荷里出现 0 次 |
| 凭据落盘由官方服务负责 | 隔离 `.credentials.yaml`（mode 0600）里出现导入动作写的 `MCP_PATCHY2_HEADERS_AUTHORIZATION` / `MCP_PATCHY2_URL_URL` 与 GUI 里「保存凭据」写的 `URL_TOK`；插件代码里**没有任何 yaml 解析**（只有一行注释提到该文件名） |
| 真机 GUI（`scripts/gui-flow.mjs`） | **52/52 连跑两轮全过**；浮层实测 `279x205` 在面板 `472x335` 内（与 rc.2 的数字逐字一致） |
| 鉴权 / CSRF | **12/12**：缺自定义客户端头 403、头值非 1 403、跨源 Origin 403、`sec-fetch-site: cross-site` 403、同源头 200、缺 CSRF 403、错 CSRF 403（body 可读 `bad-csrf`）、未知动作 400、GET 405、非 JSON 415、正确 CSRF 200 |
| `npm run verify` / `publish:check` | **104/104**；打包白名单 12 个文件全过 |
| 导航图标 | `verify-nav-icon.js --measure` 六项全过（label 偏移 36/9 与壳层原生行一致、原 svg 隐藏、mask 生效、`::before` 16×16、壳层行未被动过）；`tools/dsh-icons/check.js` 188 个图标无漂移 |

### 两个新事实（升级顺带带来的，不影响本插件）

- **0.2.0 新增的 `ui-settings-session-log` 挂在 `settings.general.item`（order 90），不是 `settings.section`**。`settings.section` 的内置项与 0.1.7 完全一致（account −10 / general 0 / models 10 / plugins 15 / agent-presets 20），所以本插件的 **110 仍排在全部内置分区之后**——但 `settings.general.item` 的上限已经到 100（`current-version`），**两个 slot 不要混着看**。
- 0.2.0 新增的 `dsh-otel` / `dsh-host-product-telemetry-otel` / `dsh-client-ui-schedule` 等包与插件契约无关；`dsh-web-app/cordis.patch.yml` 的多处新增只是 bundle 组成变化。

### 踩坑与可复用技巧

- **下界从 alpha 换成 rc 时，旧判定写法会静默放行**：`channel !== 'alpha' || seq >= N` 表达的是「下界是 alpha」，下界换成 `rc.2` 后 `0.2.0-alpha.9` 会被判成兼容。改成 channel 优先级比较（`DSH_RELEASE_LINE` + `DSH_RELEASE_FLOOR` + `PRERELEASE_CHANNELS`），再加一组版本矩阵把它钉住（本插件新增的 `test/manifest.test.js`）——与 B1/B2 的四个插件同源。
- **`grep -o "…{0,300}"` 在 BSD grep 上报 `maximum repetition exceeds 255`**：数内置 `settings.section` / `settings.general.item` 时改用 node 脚本（`new RegExp(..., 'g')` + `while (m = re.exec(s))`）才可靠。另外这台机器**没有 `timeout` 命令**，长命令要用工具层超时。
- **GUI 脚本的「导入」按钮会真的写入凭据库**（不是纯读）：它触发宿主 `action:'import'`，宿主把明文经 `ctx.credentials.set` 落盘、只把脱敏草稿回给浏览器。所以验证「凭据是否走官方服务」时，隔离 `DSH_HOME` 的 `.credentials.yaml` 里出现 `MCP_<SERVER>_HEADERS_AUTHORIZATION` 这类键就是直接证据。
- **只读块的第一个条目决定「导入」断言的锚点**：`gui-flow.mjs` 按**第一个只读行**取期望的服务器名与凭据键名。隔离 profile 的第一行必须是「服务器名 `patchy2` + URL 带 token + `Authorization` 请求头」，第二行随便（stdio fixture）——顺序放反会让导入那两条假失败。
- **`npm test` 分文件统计比只看总数更有用**：把分布（本插件 `host 14 / client 40 / manifest 5`）写进文档，下次跑完能立刻看出哪一批用例变了；总数只说明"没少跑"。
- **`dsh plugin --profile web add link:<目录>` 在全新的 `DSH_HOME` 下会自己初始化 profile**（打印 `initialized profile web at …`）——不需要先手工跑一次 `dsh web` 生成 profile，B2 那条"隔离 home 不能直接 cp 用户 profile"的坑因此可以绕开。

### 仍未覆盖

- 真实用户 `3080` 上的目视确认（本轮全程隔离宿主；设置页观感与真实输入手感仍需用户在刷新页面后看一眼）。
- 0.2.0 **正式版**尚未发布：下界 `0.2.0-rc.2` 是线内最低已核对版本，正式版发布后按判据在门内、但会带「未逐版本验证」警告，届时把它加进四处清单即可。
- 本插件**仍未发布**（当时包名 `dsh-mcp-manager` 被第三方占用；2026-10-08 已改名为 `dsh-mcp-console`）：改名要同步的 8 处落点见插件 `AGENTS.md` 的「发布与安装路线」。

---

## B2：L2 跨线 `dsh-auto-load-history` + `dsh-local-plugin-manager`（2026-10-01）

两个插件从 `>=0.1.7-alpha.1 <0.1.8` 跨到 **`>=0.2.0-rc.2 <0.2.1`**，运行版本 `0.2.0-rc.2`。

**为什么按 L2 而不是升成 L3**：A1–A3 的启发式「L2 命中它依赖的包就升 L3」只是"你还没看过"的替代品——`dsh-auto-load-history` 的契约包 `dsh-api-session-controller` 确实变了，但本轮把 `loadThrough`/`loadOlder`/`SessionSnapshot` 三处逐个在安装包里读了一遍，改动全在「失败步骤的工具结果恢复」等与分页无关的地方，**上下文逐字相同**，所以 L2 成立、两个插件同一轮做完。

### 逐项复核（读的是实际安装包，不是 CHANGELOG）

`dsh-auto-load-history` 契约表 10 行全部成立。行号在 0.2.0-rc.2 上普遍位移，文档已按新行号订正：`session.d.ts:127`（`loadOlder`）/`:140`（`loadThrough`）、`session.js:313`/`:338`/`:392`、`snapshot.d.ts:68-72`、`service.d.ts:76-83`、conversation 的 slot 声明 `:18268` 与渲染 `:16502`、`[data-conversation-scroll]` 在 `:16338`、客户端按钮条件 `hasMore && …` 在 `ui-chat:5271`、服务端 `paginate` 的 `cut > 0` 在 `history.js:425`（0.1.7 时是 `:445`）。renderer 的 `bindInjectSources`（`:424`）与 `locale` 座位（`:724`）逐字未变。

`dsh-local-plugin-manager` 契约表 7 项全部成立：`dsh-plugin-manager`/`dsh-atomic-write`/`dsh-hmr` 与 0.1.7-rc.2 逐字相同（只有 `version` 变），`dsh-app-boot` 只多了 `OPTIONAL_BUNDLES` 里的一项。锁路径/mode/`waitMs`、`writePluginEnabled` 的四条覆盖项语义、`include:<rowId>`（含 `EntryTree.sep === ':'`）、hmr 的 `reconcileProfilePatches`、`settings.section`/`settings.action` 的声明、`requestRejection`、`webServer.register` 全部逐字或语义等价；peerDependencies 预检仍在但不门禁本包（本工作区插件都没声明它）。

### 两个新事实（都是"文档写错了"而不是"DSH 变了"）

- **`settings.general.item` 的内置 order 上限已经不是 20**：0.2.0-rc.2 上是 `settings-session-log` 90、`current-version` 100（此外 `link-opening` 17、`performance-usage` 30、`shortcuts` 16）。`dsh-auto-load-history` 的 `order: 110` 仍排在全部内置项之后，**无并列冲突**——但插件 AGENTS.md 里那句「内置行最大是 composer-enter 20」已作废，已订正。`settings.section` 的内置上限**仍是 20**（account −10 / general 0 / models 10 / plugins 15 / agent-presets 20），所以 `dsh-local-plugin-manager` 的 100 不受影响。
- `settings.section` 的注册选项仍无 `icon`，壳层 `navIcon(id)` 白名单是 account/models/agent-presets/plugins/archived-sessions——DOM 补丁依旧必要。

### 版本门从常量派生（照抄 B1 的 `dsh-extra-context`）

lib 侧 `DSH_RELEASE_LINE='0.2.0'` + `DSH_RELEASE_FLOOR={channel:'rc',sequence:2}` + `PRERELEASE_CHANNELS`，`install.sh` 有一份等价的 shell 版（含 `prerelease_rank()`）。下界是 rc 时，同线内的 alpha/beta/更低 rc 必须靠 channel 优先级比较挡住——旧的 `channel !== 'alpha' || seq >= 1` 写法会把 `0.2.0-alpha.9` 判成兼容。两个插件的 `test/manifest.test.js` 各新增一条守卫：把 range 反推回发布线与下界、并核对 `install.sh` 的五个常量。`dsh-local-plugin-manager` 的运行时依赖 `@deepseek-ai/dsh-atomic-write` 同时由 `~0.1.7-alpha.1` 升到 `~0.2.0-rc.2`（两版逐字相同，升它只是让写锁与宿主用同一条线的实现）。

### 隔离宿主实机（`DSH_HOME=/tmp/dsh-020-home`、端口 5911、headless Chrome 153/CDP 9344；用户的 3080 全程未触碰，验证后按 `lsof -nP -iTCP:<端口> -sTCP:LISTEN -t` 拿 PID 停止）

`dsh-auto-load-history`（脚本在 `/tmp/dsh-alh-020/`，非发布物）：

| 判据 | 结果 |
|---|---|
| 补齐到 `hasMore === false` | 大会话 `f8e6ec6b` 5 批（+4514 / +6035 / +19446 / +28264 / +13334 px）→ 4350 行 / 71704px，顶部按钮消失 |
| 反向对照（偏好 `false`） | 停在 200 行 / 5307px，按钮常驻 27.6 秒 |
| 锚点零漂移 | 只钉一次视口：同一 `data-chat-anchor-key` 行停留 2524 帧、top 恒 −226（跨度 0、相邻帧位移 0） |
| defer 让位 | 4 秒 `wheel` 突发（19 次）窗口内 **0 批**，停手后 **1470ms** 恢复 |
| 会话切换 A→B→A | `920768ca`（250 行）↔ 切回 A 重新分页到 4350 行 |
| 视图切换 | Chat ↔ Trajectory：slot 全程 4167 帧不重挂，切回后 4350 行保持 |
| console | 本插件 0 个 error/warning/exception |

`dsh-local-plugin-manager`：`npm run verify` **45 项全过**；`npm run gui:check` **20 项全过**；「与官方插件管理并存」双向往返——管理器禁用 → 官方详情页读到 `aria-checked=false` → 官方就地启用 → patch 里**同一条覆盖项**被改写为 `disabled: false`（条目数恒为 1）→ 管理器再读为已启用，反向亦然；运行态用 boot graph 判据：禁用后该包的 client bundle 消失、重新启用后回来。

### 踩坑与可复用技巧

- **隔离 `DSH_HOME` 不能直接 `cp -a` 用户 profile**：profile 的 `node_modules/<包名>` 是**相对**符号链接（`../../../../Documents/dsh-plugins/<包名>`），复制到 `/tmp` 后全部解析失败，宿主启动时把 9 个 link 插件逐个 skip 掉。修法是在隔离 profile 的 `node_modules/` 里把这些链接重建为绝对路径（或改用官方 `dsh plugin add link:`）。症状很好认：启动日志里一串 `skipping profile bundle ... cannot resolve`。
- **官方插件页的行级开关必须"进详情"才能点**：同一页里 `aria-label="启用 <包名>"`（列表上的 **bundle 选择**，`setBundleEnabled`）与 `aria-label="启用组件 <包名>"`（详情里的行级 `setPluginEnabled`）会同时存在，按前者定位会点到错的那个。
- **侧边栏的 workspace 行是 toggle**：点一次展开该 workspace 的会话列表、再点一次折叠。脚本里"先无脑点一次 workspace"会在列表已展开时把它折叠掉，于是"找不到会话行"。要先判断目标行是否已可见，再决定点不点。
- **`gui-check.mjs` 的一条断言在多插件环境里必然失败**：「本分区排在 DSH 自带项之后」原写成 `indexOf === length - 1`（要求它是**最后一行**），而别的插件同样贡献 ≥100 的 `settings.section`（extra-context 100、default-overrides/mcp-manager 110、chat-archive-manager 120）。已改为按内置 label 白名单定位最后一个自带项再比较——**断言要度量契约，别度量环境巧合**。
- **锚点漂移的两种测法要分清**：只钉一次视口（读者不干预）时 top 恒定、跨度 0；若每帧强推 `scrollTop`（defer 场景必须这样做，否则插件按 fail-open 继续补齐），同一锚点行的 top 会在 17px 内摆动——那是「插件补偿」与「外部每帧重新定位」的合成结果，不是补偿漂移。写断言前先确认自己测的是哪一种。
- **`npm test` 偶发一项失败**：本轮有 1 次在与另一个 npm 任务并行、CPU 繁忙时出现 1 项失败，随后串行连跑 8 次（含 5 次完整 `publish:check`）全绿。`test/client.test.js` 用真实定时器（`BATCH_GAP_MS=32`、`READER_IDLE_MS=1000`），高负载下的时序敏感是可疑点；没有复现证据，先记为观察项。

### 仍未覆盖

- 两个插件的主观流畅度与真实输入手感（滚轮/触控板连续滚动、真机触控）——按各自 README/AGENTS.md 的 GUI 验证清单请用户在 3080 上看一眼。
- `dsh-local-plugin-manager` 的**卸载**路径（真机 `dsh plugin remove` + 墓碑清理）本轮没跑：它会在隔离 profile 里真删依赖，属于可破坏操作，留待需要时单独做。
- 0.2.0 **正式版**尚未发布，本轮的下界 `0.2.0-rc.2` 是线内最低已核对版本；正式版发布后按判据它在门内、但会打「未逐版本验证」的警告，届时把清单加一个版本即可。

---

## B1：L1 跨线 `dsh-extra-context` + `dsh-default-workspace`（2026-10-01）

两个插件从 `>=0.1.7-alpha.1 <0.1.8` 跨到 **`>=0.2.0-rc.2 <0.2.1`**。

**静态逐项复核结论**：契约面**全部保持**——`dsh-system-prompt`/`dsh-settings`/`cordis-plugin-loader`/`schemastery`/`dsh-workspace`/`dsh-client-ui-slots`/`dsh-client-ui-settings` 逐字相同；`dsh-agent-loop`/`dsh-session` 只改了失败步骤的工具结果恢复（`renderPrompt`/`assertSystemHeadRewrite`/`applySurfacePlan` 上下文逐字相同）；`dsh-client-ui-workspace` 的 11 处 hunk 全在会话改名/分叉/快捷键/未命名标题；`dsh-api-workspace-controller` 只给 Documents 目录探测的 shell 调用加了 `"hidden"` 参数。因此**两个插件的业务代码一字未改**，改动只有版本门本身。

**实机验证**（隔离 `DSH_HOME=/tmp/dsh-b1-home`、独立端口、验证后停止，全程未碰用户的 3080）：两个插件的 `/dsh-…/status` 都返回 200（`writable:true` 证明 `Config` schema 装载成功；受管 Workspace 路径与标题正确）→ 写探针分段触发 profile 热重载 → `rendered` 字段给出完整注入口径 → `dsh headless` 发出的真实请求里 system prompt 带着探针文本；两个 client bundle 都进了页面启动图。

**未覆盖**：设置页与侧边栏按钮的目视确认（导航图标补丁已由 `verify-nav-icon.js` 离线量过六项全过）；受管 Workspace 的改名/删除保护与独立入口按钮的实机点击（`headless` profile 没有 workspace 服务，插件在那里按设计保持 pending）；压缩摘要补充指令在 0.2.0 上的真实路由 A/B。

### 可复用技巧（跨轮有效）

- **`range` 的下界可以是 prerelease**：`>=0.2.0-rc.2 <0.2.1` 的语义就是「同线内 `>= 0.2.0-rc.2` 且 `< 0.2.1`」，所以 `rc.1`/`beta.*`/`alpha.*` 全在门外，而 `0.2.0` 正式版在门内。旧的写法 `channel !== 'alpha' || seq >= N` 只能表达「下界是 alpha」，下界换成 rc 时必须改成 channel 优先级比较（实现见两个插件的 `lib/index.js`：`DSH_RELEASE_LINE` + `DSH_RELEASE_FLOOR` + `PRERELEASE_CHANNELS`，`install.sh` 里有一份等价的 shell 版）。
- **隔离宿主启动要指定 profile**：`dsh headless "<任务>"` 引导的是 `headless` profile，**不是** `web`。把插件与探针配在 `web` 上再跑 `headless`，得到的「探针没进 prompt、`baseURL` 不生效」全是**假阴性**。要在 CLI 里跑真实会话，就把插件装进对应的那个 profile。
- **抓真实模型请求的方法**：给 profile patch 写 `- id: llm-deepseek` + `config: { baseURL: http://127.0.0.1:<port> }`，起一个记录请求体的桩 HTTP 服务，然后 `DEEPSEEK_API_KEY=dummy DSH_HOME=<隔离> dsh headless "<探针>"`。请求是 Anthropic 风格的 `POST /v1/messages`（system prompt 在顶层 `system` 字段），桩服务不必返回正确格式——请求体已经拿到了。
- **验证「插件是否 inert」不用起宿主**：直接调用插件自己导出的 `classifyDshVersion('<版本>')`。旁证是运行中 Host 的 `/dsh-<插件>/status`：门内注册路由的返回 401、路由只在兼容分支注册的返回 404。

---

## A1–A3：`0.1.7-rc.2 → 0.2.0-rc.2` 侦察轮（2026-10-01）

用户升级 DSH 到 `0.2.0-rc.2` 后说「检查插件的兼容性」。固定动作走完第 1–4 步，第 5 步**故意停住**：`0.2.0` 已跨出全部 9 个插件的声明范围，第 1 条明写「范围外不要动」，所以本轮**没有扩大任何范围**。

**版本关系**：运行 `0.2.0-rc.2` / 上一验证版本 `0.1.7-rc.2` / 工作区线当时是 `>=0.1.7-alpha.1 <0.1.8`。**8 个插件按版本门保持 inert**（用各自导出的 `classifyDshVersion('0.2.0-rc.2')` 逐个实调 + 运行中 Host 的状态路由旁证）；第 9 个 `dsh-default-tuner` 当时**根本没有运行时门**，是唯一在未核对地基上照常运行的插件——该缺陷已同日补上（见其 `AGENTS.md`）。

**逐包 diff**（`npm install @deepseek-ai/dsh@0.1.7-rc.2` 到临时目录，与运行安装全树逐文件 sha256 比对）：共同包 283 个，0.2.0 新增 5 个（`dsh-otel`、`dsh-host-product-telemetry-otel`、`dsh-client-product-analytics`、`dsh-experimental-schedule-bundle`、`dsh-client-ui-settings-session-log`）；文件级逐字相同 4638 / 变化 681 / 新增 35 / 移除 88；**72 个包有运行时 JS 变化**。

**逐字相同的契约包**（只有 `version` 字段变）：`dsh-client-ui-slots`、`dsh-client-store`、`dsh-client-ui-settings`、`dsh-settings`、`dsh-system-prompt`、`dsh-plugin-manager`、`dsh-atomic-write`、`dsh-hmr`、`dsh-client-modules`、`dsh-client-hmr`、`dsh-host-webserver`、`dsh-client-connection`、`dsh-mcp-client`、`dsh-credentials`、`dsh-session-persistence`、`dsh-storage-domain`、`dsh-agent`、`dsh-compaction-basic`、`dsh-workspace`、`dsh-tools`。

**真的动了、且插件依赖的**只有四处，及其结论：

| 包 | 改动 | 对插件的影响 |
|---|---|---|
| `dsh-config-editor/lib/index.js` | `configuration()` 由「每条目重新全量合成」改成「一次合成 + 记忆化」，并加了 `overridden` 分支 | **已证伪为等价重构**（见下）。`dsh-extra-context`/`dsh-default-tuner`/`dsh-local-plugin-manager` 不受影响 |
| `dsh-app-boot/lib/index.js` | 只给 `OPTIONAL_BUNDLES` 追加 `@deepseek-ai/dsh-experimental-schedule-bundle` | 插件兼容预检逻辑**一行未改**，`dsh-local-plugin-manager` 不受影响 |
| `dsh-session` + `dsh-agent-loop` | 失败步骤的工具结果恢复重写（新增 `ToolCallRecovery`，所有权从 scheduler 交给 owning step） | `renderPrompt`、`assertSystemHeadRewrite`、`applySurfacePlan`、全部 `system/message` 处理点上下文逐字相同 |
| 各 `dsh-client-ui-*` 打包产物 | 随版本重建 | 逐个标记探针：所有插件关注的 DOM 标记在**全部出现位置**上上下文逐字相同；dockkit 那组在 `dsh-web-frontend` 里因压缩改名上下文不同，但出现次数完全一致 |

**`configuration()` 等价重构的证明**：用一个合成 profile（假 bundle 层 + 用户补丁层，覆盖「有 config 的用户行 / 只有 disabled 的行 / 完全没有用户行 / 同 id 两行 / insert 进来的行 / 从未碰过的行 / 空 config 对象 / group 行」8 个场景）直接调用两个版本真实的 `ConfigEditor.prototype.configuration()`，输出逐字相同。可证明：id 在 `overridden` 里时两边都走 `inherited()`；不在时配置剥离是空操作，两边都等于 `flatten(composeEntries(...)).find(id).config`。真实动机是把 O(n) 次全量合成降成一次。

**同轮新增的两个事实**：

- `dsh-client-ui-settings-general` 的 `navIcon` 白名单函数与 0.1.7-rc.2 **逐字相同**；`settings.section` 内置 order 未变（上限仍 20），但 `settings.general.item` 重排了并新增一条 90——插件侧全部 ≥100，**无并列冲突**。
- 客户端 DOM 标记存活清单：`data-conversation-scroll`、`data-composer-seat`、`data-dockkit-strip(-chrome)`、`data-dockkit-tab-close`、`data-shell-overlay`、`data-sidebar-right-expand`/`-toggle`。符号探针仍命中的清单见下（含 `requestRejection`、`loadThrough`、`loadOlder`、`SessionSnapshot`、`AgentRegistry`、`detachEntered`、`setBundleEnabled`、`writePluginEnabled`、`commitVolatile`）。

**离线网**：9 个插件 `npm test` 共 438 项全过；`tools/dsh-icons` 在 0.2.0 上**没有坏**（188 个图标无漂移），只是快照元数据与 `usedBy` 归属随版本更新（已重跑 `build.js`，`icons.json`/`preview.html` 因此有改动）；4 个带导航图标补丁的插件六项几何全过。

---

## 例行：`0.1.7-alpha.2 → 0.1.7-rc.2`（2026-09-28）

rc.2 是**全仓版本提升**（72 个组件改版本号，新增 `@deepseek-ai/dsh-experimental-auto-review`）。插件真正依赖的面里，`dsh-settings`、`dsh-config-editor`、`dsh-system-prompt`、`dsh-llm`、`dsh-compaction-basic`、`dsh-client-ui-settings`、`dsh-client-ui-slots`、`dsh-client-store`、`dsh-host-webserver`、`dsh-client-connection`、`dsh-mcp-client`、`dsh-credentials`、`dsh-session-persistence`、`dsh-storage-domain`、`dsh-session-format*` 逐字相同。

**rc.2 带来的两个机制**（跨轮有效）：

- `dsh-app-boot` 自带**插件兼容预检**：读 bundle 的 `peerDependencies`（`@deepseek-ai/dsh` / `@deepseek-ai/dsh-*`），不满足就**在 profile 装配时抛错**，除非 profile 目录下的 `compatibility.json` 里有精确版本豁免（`dsh plugin allow-version`）。本工作区插件**都没声明 `peerDependencies`**，所以不受它门禁；将来要接入先读 `dsh-app-boot/lib/types/plugin-compatibility.d.ts` 与 `profile-compatibility.d.ts`。
- `dsh-base/cordis.patch.yml` 把 `llm-deepseek` 换成 `llm-deepseek-api-key` 并新增 `llm-deepseek-account` 行（部署组成变化，与插件无关）。

**本轮结果**：图标集无删名（188 个），4 个带导航图标补丁的插件六项几何全过；修复 `tools/dsh-icons` 两个缺陷（见该工具 README）；L1 两个插件把 `0.1.7-rc.2` 加入验证清单，`publish:check` 全过。

**其余插件的处置**：

- `dsh-auto-load-history`：`0.1.7-rc.2` 上隔离宿主 + 无头 Chromium 半离线回归全过（补齐到 `hasMore === false`、锚点零漂移、defer 生效、会话/视图切换无报错），代码无需适配，仅把版本加入四处清单并订正文档里的页大小描述（rc.2 已把 `loadOlder`/`loadThrough` 的固定 50/200 改成 turn 对齐区间）。
- `dsh-local-plugin-manager`：rc.2 的 `dsh-atomic-write`/`dsh-plugin-manager`/`dsh-app-boot` 改动逐项核对后**无需适配**（写锁路径/mode/waitMs 未变、`writePluginEnabled` 四条语义全在、`include:<rowId>` 仍成立、`settings.section` 内置 order 上限仍是 20）；隔离宿主上 `npm run verify`（44）与 `npm run gui:check`（21）全过，并额外跑通「与官方插件管理并存」的真 GUI 双向往返。**两条跨轮有效的结论**：热重载的真源是 `dsh-hmr` 的 profile 配置监听，**不是** profile 里的 `patchReload` 字段（写入后约 3 秒生效）；官方插件页列表上的「启用 <包名>」开关是 bundle 选择（`setBundleEnabled`），行级启停要点进「查看 <包名>」详情页用「启用组件 <包名>」。
- `dsh-sticky-user-bubble`：chat/conversation/layout/primitives 改动逐项核对后**无需适配**——行标记齐全（user 行三键同值、`groupPart` 只在 assistant-step 拆分行上）、`[data-conversation-scroll]` 仍是 scrollport 且内层 padding 仍 16px、`[data-composer-seat]` 仍是直接子元素且 sticky、overlay 层与 `retainedBy.mainView` 未变；唯一新事实是 `.EvIC1a_root` 多了 `overflow:visible clip`（实测不改变绘制边界）。隔离宿主 + 无头 Chrome 量到：出现阈值 = scrollport clip 边 76（不是阅读线 92）、让位清距恒 16px 且 `clip-path = inset(push − 16)`、三行折叠 = 3×22 + 20 = 86px、展开上限随下一张卡收到 `incomingTop − 16`、展开不越过 composer seat（685）。
- **本轮仍未实机验证**（交接给后续 L2/L3 会话）：`dsh-default-workspace` 的受管 Workspace 行为（B1 已补）、`dsh-chat-archive-manager` 的删除事务、`dsh-mcp-console` 的 GUI 验收。

---

## P0：`dsh-mcp-workbench` 改造为官方 `mcp-manager` 的设置 UI（2026-11-12）

**背景**：用户升级到 `0.2.2-rc.2` 后发现官方 `@deepseek-ai/dsh-mcp-manager` 默认挂载在 web profile、有 Remote 管理面却**没有浏览器 UI**，要求把本插件从「自建挂载与对账」改成官方管理器的设置页。

**契约核对（0.2.2-rc.2 安装树，逐包实读）**：

| 包 | 结论 |
|---|---|
| `dsh-mcp-manager`（rc.2 新增） | `Config.servers: Record<serverName, Entry>`（volatile）、`Entry` 含 `transport/command/args/env/cwd/url/headers/enabled/toolCallTimeoutMs?/startupTimeoutMs(默认 30000)/closeTimeoutMs?/reconnect(默认 500/30000/10)`；服务 `register/list/restart/probe/watch`；Remote 面 `mcpManager/watch|restart|probe`；无 client bundle |
| `dsh-web-app/cordis.patch.yml` | `- id: mcp-manager` 默认行，`inject: [credentials]`；**默认挂载** |
| `dsh-settings` | `describe()` 的 `ns = entry.options.id`；**不是 loader 行 id**（`entry.id` 为 `include:mcp-manager`） |
| `dsh-client-ui-settings` | `configForms.get(ns)` → `{getSnapshot,subscribe,mutate,set,unset}`；`mutate` 的 op 是 `{op:'set'|'unset', path:string[]}` |
| `dsh-mcp-client` | `McpConnectionStatus` union（closed/waiting-credentials/connecting/connected{toolCount}/reconnecting{attempt,maxAttempts}/failed{reason}）；`McpProbeResult`（`ok:false` 不抛错）；凭据模板 `${credential:REF}` 支持六处 |
| `dsh-api-remotes` | 客户端装配含 `mcpManager` 命名空间；带点号命名空间必须单独 inject `remote.mcpManager` |
| `dsh-client-ui-settings-general` | `settings.section.icon` 槽（list/root/inline，`renderSlot(..., {only, fallback})`）在 rc.2 稳定 |

**改造内容**：删除自建挂载/对账（`lib/mount-manager.js`、`lib/plan.js` 及测试，备份于 `/tmp/dsh-mcp-workbench-legacy-20261112-145223/`）；清单改存官方条目 `config.servers`；客户端经 `configForms` 读写、`remote.mcpManager.watch` 展示状态、`probe/restart` 走官方；保存 = 「写停用态 → probe → 通过才启用」；旧清单迁移按钮（`credential:KEY` → `${credential:KEY}`）；启动配置导入仍保留（敏感值 → 凭据库 + 模板）；导航图标优先官方槽、DOM 补丁兜底。

**验证**：`npm run check` / `npm test` **47/47** / `pack:check`（10 文件）；隔离宿主（`DSH_HOME=/tmp/dsh-mcp-ui-check/home`、端口 4399，验证后停止）`/status` 200、`manager.entryId='mcp-manager'`、`runtime:ready`；boot graph 含本包 4 处（id/url/rev/inject）；combo bundle 200；无头 Chrome 打开页面 **0 控制台错误**。

**踩坑**：`manager.entryId` 最初取 `entry.id` 得到 `include:mcp-manager`，客户端 `configForms.get()` 会拿到 `unavailable`——必须取 `entry.options.id`（隔离宿主实测发现并修正）。

**未覆盖**：真机设置面板交互（隔离 HOME 停在首启引导，`scripts/gui-flow.mjs` 仍是旧 UI 断言，需按新界面重写）；真实 MCP 端点的连接/探测往返。

---

## P1：`dsh-auto-load-history` 接入 rc.2 的延迟分页 API（2026-11-12）

**背景**：`0.2.2-rc.2` 的 `dsh-api-session-controller` 新增 `Session.loadOlder({ deferConsumption: true })`、`Session.consumeOlder()`、`SessionSnapshot.historyLoadStatus`（`idle|loading|pendingConsumption|error`）与 `historyWasPartial`。本插件原先用 `loadThrough(head - 600)` 一次请求内连续 prepend，每个 prepend 都提交渲染。

**改造**：`startRun()` 做能力探测（`consumeOlder` 与 `loadOlder` 都存在 → rc.2 路径）：`loadOlder({ deferConsumption: true })` 只取回一页不提交；快照进入 `pendingConsumption` 后状态机返回新动作 `'consume'`，由 `consumeOlder()` 在批间的调度槽（`requestIdleCallback` / `BATCH_GAP_MS`）里同步 prepend。`pendingConsumption` 期间不结算停滞（窗口未动，提前结算会被误记成一页没推进）；`consumeOlder()` 返回 `false`（窗口被替换、页失效）时清掉本轮 `pendingHead`/锚点并重新取页。旧版本（无 `consumeOlder`）走原 `loadThrough` 路径，**不按版本号分叉**。

**验证**：`npm run check` / `npm test` **40/40**（新增 2 条 rc.2 用例：延迟取页+消费、消费被拒后重取；状态机矩阵加 `pendingConsumption`）/ `pack:check`（8 文件）。隔离宿主（`DSH_HOME=/tmp/dsh-mcp-ui-check/home`、端口 4399，验证后停止）：boot graph 含 `dsh-auto-load-history` 4 处（id/url/rev/inject，rev 为新构建）；无头 Chrome 打开页面 **0 控制台错误**。**未覆盖**：真机长会话的帧间隔/锚点实测（需要真实长会话）。

**版本**：`0.4.0 → 0.5.0`（同线向后兼容的功能优化，按 minor）；逐版本清单加 `0.2.2-rc.2`（四处同源，含 `test/manifest.test.js` 的硬编码断言）。

---

## P2：`dsh-chat-archive-manager` 接入取消归档守卫（2026-11-12）

**背景**：`0.2.2-rc.2` 的 `dsh-workspace` 新增 `workspace/session-unarchiving`（`unarchiveSession` 写 state **之前**分发；parallel，任一监听器抛错即保留归档）与 `workspace/session-archived`（归档持久化、stop 之后分发，失败只告警）。本插件的永久删除与恢复原本只靠自己的 `runArchiveMutation` 串行队列互斥——**DSH 原生恢复入口（侧栏 / 搜索结果）不经过该队列**，删除事务进行中从原生入口恢复会与删除争抢同一批文件。

**改造**：
- `lib/archive-deletion.js` 新增 `transactionInFlight`，`deleteOne` 用 `try/finally` 维护，`status()` 返回 `pending`；
- `lib/index.js` 新增纯函数 `unarchiveBlockReason(deletionService)`（quarantined 优先于 pending），并在 `applyCompatibleRuntime` 注册 `workspace/session-unarchiving` 监听（`typeof ctx.on === 'function'` 能力探测）；插件自己的恢复走共享队列，事务完成后 `pending` 已复位，不会误伤。
- 客户端侧 `workspace/archive-notice` / `archive-followup-*` **未采用**（本插件不负责归档通知）。

**验证**：`npm run check` / `npm test` **81/81**（新增守卫纯函数矩阵、Host 上下文监听注册、删除进行中 `pending` 回归）/ `pack:check`（9 文件）。隔离宿主（`DSH_HOME=/tmp/dsh-mcp-ui-check/home`、端口 4399，验证后停止）：`/dsh-chat-archive-manager/status` 200 且 `deletionSupported`/`sessionQuiescenceSupported`/`restorationSupported` 全 true、`dshVersionVerified:true`；boot graph 含本包 4 处；无头 Chrome 打开页面 **0 控制台错误**。**未覆盖**：真实归档会话上的「删除进行中 → 原生恢复被拒」端到端（需要构造归档会话与进行中的删除事务，隔离 HOME 没有会话数据）。

**版本**：`0.4.0 → 0.5.0`（同线向后兼容的功能新增，按 minor）；逐版本清单加 `0.2.2-rc.2`（四处同源 + `test/manifest.test.js` 硬编码断言）。

---

## P3：四个图标补丁插件改用官方 `settings.section.icon` 槽（2026-11-12）

**背景**：`0.2.2-alpha.3` 起壳层提供 `settings.section.icon`（list/root/inline，`renderSlot(..., {only: row.id, fallback: navIcon(row.id)})`）。此前四个插件（`dsh-extra-context` / `dsh-chat-archive-manager` / `dsh-local-plugin-manager` / `dsh-mcp-workbench`）都靠 DOM 补丁给设置导航行换图标——补丁要处理 sprite 壳、`span.navIcon` 包装层、HMR 引用计数，且官方槽已存在时属于重复实现。

**改造（四个插件统一）**：
- `apply()` 额外注册 `settings.section.icon`：id 与各自分区 id 相同（`extra-context` / `archived-chats` / `plugin-dev` / `mcp-console`），组件返回官方图标并带 `data-*-section-icon` 标记；
- DOM 补丁保留为旧壳层（alpha.2）兜底：`installNavIconPatch()` 安装前检测官方槽；补丁的每轮 `mark()` 检测 `[data-slot="settings.section.icon"]`，官方槽接管后**撤销自己的标记与 mask**（即使补丁先安装、官方槽后渲染也不会出现两个图标）；
- 旧壳层没有该 slot 声明，`ctx.slots.inject` 回调不会触发，补丁照旧工作。

**验证**：四包 `npm run publish:check` 全过——`dsh-extra-context` 77/77、`dsh-chat-archive-manager` 81/81、`dsh-local-plugin-manager` 48/48、`dsh-mcp-workbench` 47/47；新增「官方槽存在时不打补丁并撤销已有补丁」用例（extra-context 用真实桩模拟 `[data-slot]` 出现）。隔离宿主（`DSH_HOME=/tmp/dsh-mcp-ui-check/home`、端口 4399，验证后停止）boot graph 含四个插件、rev 均为新构建；无头 Chrome 打开页面 **0 控制台错误**。

**未覆盖**：rc.2 真机设置页的图标目视（隔离 HOME 停在首启、没有设置入口）；旧壳层（alpha.2）上的回归（本机只有 rc.2）。

**版本**：`dsh-extra-context` 0.4.0→0.5.0、`dsh-local-plugin-manager` 0.5.0→0.6.0（同线功能新增，minor）；`dsh-chat-archive-manager` 0.5.0、`dsh-mcp-workbench` 0.2.0 已在 P0/P2 计入；四包逐版本清单均加 `0.2.2-rc.2`（四处同源 + manifest 硬编码断言同步）。

---

## 总览：`0.2.2-rc.2` 侦察与 P0–P3 改造（2026-11-12）

**侦察方法**：`npm install @deepseek-ai/dsh@0.2.2-rc.2` 到临时目录，与运行中的 rc.1 全树逐包「抹版本号 + 去空白」比对；rc.2 包内首次携带 `src/`，契约按源码复核。官方升级指南**没有 rc.2 条目**，但实际存在客户端契约变化（见下）。

**与 10 个插件相关的真实改动**：`dsh-workspace` 新增 `workspace/session-archived` / `session-unarchiving`；`dsh-api-session-controller` 新增 `loadOlder({deferConsumption})` / `consumeOlder()` / `historyLoadStatus` / `historyWasPartial` 与生成续跑；`dsh-client-ui-workspace` 新增 `archive-notice` 事件族、`sidebar.workspaces` 的 `useSectionScroller`；`dsh-mcp-client` 模块化重构（Config 新增 `startupTimeoutMs`/`closeTimeoutMs`/`expandTemplates`）；**新增官方 `dsh-mcp-manager`（web profile 默认挂载、只有 Host/Remote、无浏览器 UI）**；`dsh-plugin-manager` 的 `expected` 安装校验与 `pinnedGitOrigin`；`dsh-app-boot` 的 `wsl` 平台；`settings.section.icon` 槽（alpha.3 起）在 rc.2 保持稳定。

**本轮改造（P0–P3）**：

| 插件 | 改造 | 版本 |
|---|---|---|
| `dsh-mcp-workbench` | 自建挂载/对账 → 官方 `mcp-manager` 的设置 UI（`configForms` 读写 `config.servers`、`remote.mcpManager.watch/probe/restart`、旧清单迁移、启动配置导入） | 0.1.0 → 0.2.0 |
| `dsh-auto-load-history` | `loadOlder({deferConsumption:true})` + `consumeOlder()`（取页与提交分离），旧版本走原 `loadThrough` | 0.4.0 → 0.5.0 |
| `dsh-chat-archive-manager` | `workspace/session-unarchiving` 守卫覆盖 DSH 原生恢复入口；删除服务 `status().pending` | 0.4.0 → 0.5.0 |
| `dsh-extra-context` | `settings.section.icon` 官方槽 + DOM 补丁自动让位 | 0.4.0 → 0.5.0 |
| `dsh-local-plugin-manager` | 同上 | 0.5.0 → 0.6.0 |

**未改动的插件及理由**：`dsh-default-workspace`（`sidebar.footer.action` 与 workspace 客户端契约逐字未变）；`dsh-default-tuner`（`session-title` 家族 lib 逐字相同，`dsh-base` 未动目标条目默认值，`dsh-config-editor`/`dsh-settings` 无实质变化）；`dsh-sticky-user-bubble` 与 `dsh-workspace-running-indicator`（用户使用确认无问题，代码不调整；两包清单仍只到 rc.1，rc.2 在同线内带警告运行）；`dsh-mobile-compat`（上一线 `0.2.0`，按既定决定不处理）。

**验证**：五包 `publish:check` 全过（77 / 81 / 48 / 47 / 40 项）；隔离宿主（`/tmp/dsh-mcp-ui-check/home`、4399 端口，验证后均停止）状态接口、boot graph、combo bundle、无头 Chrome 0 控制台错误逐项通过。**所有改动均未提交**（等待用户授权）。
