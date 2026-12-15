# 变更记录

## [0.7.0] - 2026-12-15

### 变更

- **跨到 `0.3.0` 发布线**：兼容线从 `>=0.2.3-alpha.2 <0.2.4` 整体换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。
- 契约复核：`dsh-session-persistence-jsonl` 的形状与服务键、`AgentRegistry`/`detachEntered`、`workspace/session-unarchiving` 未变；隔离宿主 `/status` 的删除/静默/恢复三能力均为 `true`。业务代码未改。单测 82/82。

## [0.6.1] - 2026-12-08

### 修复

- **永久删除在 `0.2.3` 发布线上被误判为不可用**：`0.2.2` 的 `JsonlSessionPersistence` 用实例字段 `name = "session-persistence-jsonl"` 覆盖 `Service.name`，`0.2.3` 起该字段被移除，`persistence.name` 回到服务键 `sessionPersistence`。删除能力的形状校验仍按旧后端标签判定，导致 `deletionSupported` 在 `0.2.3-alpha.2` 起一直为 `false`、页面删除按钮禁用（`unsupported-persistence`）。现在同时接受后端标签与服务名，后端类型仍由构造器名、tracker 形状与全部字段检查判定；单测夹具改用运行时真实值并钉住两种标签。
- 把 `0.2.3-alpha.4` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 文档四处同源）。

### 验证

- 单测 82/82（新增标签兼容与未知标签 fail closed 用例）、`npm run publish:check` 全绿。
- 隔离宿主（`0.2.3-alpha.4`）实测：`/status` 三能力全为 `true`、`dshVersionVerified:true`；真实归档会话永久删除返回 200，会话目录、trash 与 journal 均清理干净，registry 归档集合与 Workspace 成员同步移除；恢复返回 200，会话文件保留、归档集合清空。

## [0.6.0] - 2026-11-26

### 变更

- **跨到 `0.2.3` 发布线**：兼容发布线从 `>=0.2.2-alpha.2 <0.2.3` 整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`；`0.2.2` 及更早版本留在 `0.5.x`，范围外继续 inert。
- **适配 0.2.3 的路由鉴权**：`connection.requestRejection()` 已删除；status/delete/restore 三个路由改为显式 `auth: 'required'`、不再注入 `connection`，鉴权由壳层在 handler 之前完成；两个 mutation 保留同源、固定客户端头与 JSON 校验。启动时不再因缺少 `requestRejection` 抛错。
- 契约复核：`workspace/session-unarchiving` 守卫、`workspaceRegistry`、JSONL 持久化、`session-query` reconcile 与 0.2.3 的 `session-query-sqlite` 组合兼容；`session-query` 的 `searchSessions` 仍在。

## [0.5.0] - 2026-11-12

### 新增

- **取消归档守卫（接入 DSH 0.2.2-rc.2 的 `workspace/session-unarchiving` 事件）**：`WorkspaceRegistry.unarchiveSession()` 现在会在写 state 之前分发该 parallel 事件，任一监听器抛错即保留归档状态。插件用它覆盖 **DSH 原生恢复入口**（侧栏「已归档会话」与搜索结果里的“恢复”）：
  - 永久删除事务进行中（`status().pending`）→ 拒绝恢复，等事务完成；
  - 删除日志需要人工检查（`status().quarantined`）→ 拒绝恢复并沿用 quarantine 文案。
  插件自己的恢复入口本来就与删除共用串行队列，不会被误伤；旧版本（无该事件）不注册监听，行为退回原状（能力探测，不看版本号）。
- 删除服务 `status()` 新增 `pending` 字段（删除事务在飞时为 `true`，结算后复位）；`lib/archive-deletion.js` 的删除入口改用 `try/finally` 维护该标志。
- **导航图标改为官方槽优先（0.2.2-rc.2 双路径）**：同时注册官方 `settings.section.icon`（id `archived-chats`，组件 `ArchiveSectionIcon` 带 `data-dac-section-icon` 标记）与 `settings.action` 的 DOM 补丁；补丁每轮 `mark()` 检测官方槽并撤销自身，避免两个图标。旧壳层（alpha.2）没有该槽，补丁照旧兜底。
- 把 `0.2.2-rc.2` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 文档四处同源）。

### 说明

- 客户端侧新增的 `workspace/archive-notice` / `archive-followup-*` 提示事件**未采用**：本插件不负责归档通知（批量归档有自己的结果面板，侧边栏归档提示由 DSH 渲染）。

### 验证

- 单测 81/81（新增「取消归档守卫」纯函数矩阵、Host 上下文监听注册与删除进行中 `pending` 状态回归）；
- `npm run check`、`pack:check`（9 文件）通过。

本文件记录本项目的所有重要变更。

## [0.4.0] - 2026-11-05

### 变更

- **跨到 `0.2.2` 发布线**：兼容线从 `>=0.2.1-alpha.2 <0.2.2` 整体换成 `>=0.2.2-alpha.2 <0.2.3`，逐版本核对 `0.2.2-alpha.2`；随后在 `0.2.2-rc.1` 上完成同线例行复核（归档、恢复与永久删除用到的会话/存储契约未变）。**这条线不再支持 `0.2.1` 及更早的 DSH**，旧线用户请留在 `0.3.x`；范围外保持 inert。
- **适配 `0.2.2` 的 sprite 图标壳**：设置导航图标的 mask 优先从 `primitives.ICON_SYMBOLS` 还原自包含 SVG——组件 `outerHTML` 只有 `<use href="#…">`，直接当 mask 会引用一个独立文档里不存在的符号（图标空白）；旧线没有该导出时退回 `outerHTML` 并补 `xmlns`。
- **适配 `0.2.2-alpha.3` 的导航图标包装层**：壳层把 fallback 图标包进 `span.navIcon[aria-hidden=true]`，补丁现在同时隐藏包装层与内部 svg（归档插件保留占位、只让内部 svg 透明），避免「自定义图标 + 齿轮」并排；旧结构规则保留，兼容 alpha.2。
- 把 `0.2.2-rc.1` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 插件文档四处同源），安装该 prerelease 时不再提示「未逐版本核对」。

## [0.3.1] - 2026-10-19

### 变更

- **把 `0.2.1-rc.2` 加进逐版本验证清单**（`package.json` / `lib/index.js` / `install.sh` 三处同源）：本轮在独立 `DSH_HOME` 的隔离宿主上跑了 **轮次 A 38 项 + 轮次 B 20 项**。轮次 A 覆盖 status 三布尔与版本字段、请求边界（缺客户端头/跨源 403、GET 405、坏 JSON 与缺 id 400）、准入拒绝（未归档 409、存储缺失 404、仅 v3 与 v0 legacy 501 且零副作用）、恢复往返与重复 409，以及纯 v4 与 v3+v4 并存两种实删；**轮次 B 是「中途中断 + 可恢复性闭环」**——用 `chflags uchg` 让 `rename()` 真实失败触发中断（journal 由插件自己写出），验证冷启动只进 quarantine、**零自动处理**（目录 inode 未变、artifact 原封不动、journal 未被改写、trash 未被清）、人工清事务后功能自行恢复。`verified` 只影响启动时那条「未逐条核对」的日志，不影响功能；`supported` 判定与兼容范围完全不变。
- **修正设置分区 order 并列**：本插件的 `SECTION_ORDER` 由 `120` 调到 `140`（`NAV_ICON_ORDER` 跟随）。此前 `dsh-default-tuner` 与 `dsh-mcp-console` 都用 `110`、构成同一 slot 内的并列，违反「同一个 slot 里多个插件不要复用同一档 order」；现在五个插件的分区是 100/110/120/130/140 连续分配。**业务代码一字未改。**

## [0.3.0] - 2026-10-10

### 变更

- **跨到 `0.2.1` 发布线**：兼容线从 `>=0.2.0-rc.2 <0.2.1` 整体换成 `>=0.2.1-alpha.2 <0.2.2`，逐版本核对 `0.2.1-alpha.2`。**这条线不再支持 `0.2.0` 及更早的 DSH**——还在旧线的请留在旧版本（`0.2.0`）；范围外插件保持 inert（不注册路由、不碰 registry、不做 legacy 迁移），不会带病运行。
- 版本门继续从发布线与下界常量派生（`DSH_RELEASE_LINE = '0.2.1'`、`DSH_RELEASE_FLOOR = { channel: 'alpha', sequence: 2 }`，`install.sh` 有等价的 shell 版）：**下界是 `alpha.2` 时同样不能把下界写进正则**——`0.2.1-alpha.0`/`alpha.1` 必须被挡住，同线内的 `beta`/`rc`（如 `0.2.1-rc.1`）都高于 alpha 下界、必须在门内。跨线只改常量与清单，判定逻辑不动。
- 本轮 DSH 是一次全仓版本提升（顶层组件 91 项里 90 项版本变化）。真正的运行时改动集中在四个包，逐个逐行核对后确认**都不在删除事务路径上**：`dsh-session` 新增实验性 plugin record（`SESSION_FORMAT_VERSION` 仍是 4，`SessionStore` 区域只改注释与导出表）；`dsh-agent-loop` 的 factory dispose **成功路径顺序逐行未变**，唯一变化是把 `scope.dispose()` 挪进独立 `try/catch`（插件出错即停在 preflight，仍是更保守的子集）；`dsh-session-persistence-jsonl` 的 4 个 hunk 只包装了 `readGenerationHeader()` 的返回值、并给 `stat()`/`list()` 各加一个附加键，插件读取面（`header`/`revision`/`sizeBytes`、`locate()`、tracker 的 handles/writers/pending）全未变；`dsh-client-connection.requestRejection()` 的签名与 `undefined|401|403` 值域未变。`dsh-workspace`、`dsh-agent`、`dsh-session-format`、`dsh-session-format-catalog`、`dsh-session-persistence` 整包 `lib/*.js` **逐字相同**（前两个只删掉了插件从不引用的 `invariant.js`）。**删除事务、恢复与其余业务代码一字未改。**
- 隔离宿主重跑三轮：**范围外基线 5 项 + 轮次 A 68 项 + 轮次 B 65 项全过**。含启动期基线（旧门在 `0.2.1-alpha.2` 上确实零注册）、恢复往返与席位记账、请求边界与准入拒绝的 fail-closed、旧 generation 501（连 journal 都不创建）、v3+v4 并存与纯 v4 实删、boot graph；以及中断注入（trash 根不可写 → 500 quarantined、journal 停在 `prepared` 且 witness 完整）→ quarantine 降级 → 冷启动一致性（journal sha、目录 inode、日志 inode/size 逐项未变）→ 升级遗留事务（witness 属于上一代 generation 仍被认出）→ 人工清事务后重启恢复、重试删除 200 的可恢复性闭环。

### 文档

- `AGENTS.md` 增加 `0.2.0-rc.2 → 0.2.1-alpha.2` 的逐包核对表（含「逐字相同」与「改了但够不着」两类证据）与三轮实测记录，并补上**造隔离数据的第三条硬约束**：历史 generation 的 header 自 v2 起必须带 `delegationDepth`（缺了会让 `readHeader()` 返回 `malformed`、被 `list()` 静默跳过，测出 404 而不是 501）；macOS 上数据路径必须用 `realpath` 形式（`/tmp` 与 `/private/tmp` 混用会让 workspace 席位被静默 prune）。
- `README.md` 的要求一节改成 `0.2.1` 线；`PUBLISHING.md` 的日志 generation 示例同步。

### 说明

- 本版本**未改动**业务代码，只换版本门、同步同源声明与文档。
- **`0.2.1-alpha.2` 上「打开归档会话 → 永久删除」这条 live 卸载路径已于 2026-10-10 在真机补跑通过**（本版本发布时的证据是源码逐行核对 dispose 顺序 + 服务级能力探测 `sessionQuiescenceSupported: true` + 单测 `fakeLiveRuntime()`；无头环境触发不了 DSH 自身"打开会话 + 归档"的交互，故真机补验随后补上）。

## [0.2.0] - 2026-10-01

### 变更

- **跨到 `0.2.0` 发布线**：兼容线从 `>=0.1.7-alpha.1 <0.1.8` 整体换成 `>=0.2.0-rc.2 <0.2.1`，逐版本核对 `0.2.0-rc.2`。**这条线不再支持 0.1.7 及更早的 DSH**——还在 0.1.7 上请留在 0.1.7 版本；范围外插件保持 inert（不注册路由、不碰 registry、不做 legacy 迁移），不会带病运行。
- 版本门改为从发布线与下界常量派生（`DSH_RELEASE_LINE` / `DSH_RELEASE_FLOOR` / `PRERELEASE_CHANNELS`，`install.sh` 有等价的 shell 版）：下界是 prerelease 时按档位优先级比较，`0.2.0-rc.1`、`0.2.0-beta.*`、`0.2.0-alpha.*` 都判为不支持，`0.2.0` 正式版判为支持。跨线只改常量与清单，判定逻辑不动。
- 本轮 DSH 真正改动的是 `dsh-session` 与 `dsh-agent-loop`，主题是**失败步骤的工具结果恢复**（新增 `ToolCallRecovery`，合成结果的所有权从 scheduler 交给 owning step）。逐行核对后确认这两处都在崩溃恢复 / fork seed 的合成事件路径上：`SESSION_FORMAT_VERSION` 仍是 4，文件布局、`persistence.locate()/stat()/list()` 的签名与返回键集、snapshot 的 `header`/`revision` 全未动，插件本身也不接触 session 事件追加语义。**删除事务、恢复与其余业务代码一字未改。**
- 删除事务在隔离宿主上重新端到端跑通（含此前没有的**运行期中断注入**）：让 trash 根不可写 → `POST /delete` 回 500 并进入 quarantine，journal 停在 `prepared`、现场完整；冷启动后目录 inode、日志 inode/size 与 journal 逐项未变、仍 quarantine；人工清事务后重启即恢复，重试删除 200。归档→恢复往返、fail-closed 拒绝（未归档 / 存储缺失 / 旧 generation / 请求边界）与 boot graph 一并复测。

### 文档

- `AGENTS.md` 增加 `0.1.7-rc.2 → 0.2.0-rc.2` 的逐项核对结果、隔离宿主两轮实测记录，以及两条造隔离数据时的硬约束（同一 JSONL root 的压缩方式必须一致；历史 generation 的 artifact 必须带能解码的合法 header，否则会被 `list()` 静默跳过、得到 404 而不是 501）；`README.md` 的要求一节改成 `0.2.0` 线；`PUBLISHING.md` 的日志 generation 示例同步。

## [0.1.9] - 2026-09-28

### 变更

- 已验证清单新增 **DSH `0.1.7-rc.2`**（原有的 `0.1.7-alpha.1` 保留）：`0.1.7-alpha.1 → 0.1.7-rc.2` 是全仓版本提升，逐包比对契约（私有运行态字段与 agent 卸载顺序、会话日志 generation、删除事务的 journal / trash / 跨代 witness 三条持久化 ABI、客户端会话列表字段与设置页导航图标）后在隔离宿主上实测，确认**无需适配**。此后运行在 rc.2 上时，状态接口回 `dshVersionVerified: true`，`install.sh` 也不再打“尚未列入逐版本验证清单”的警告。

### 说明

- 本版本**未改动**删除事务、恢复与任何运行时逻辑，只推进四处同源的验证清单，并订正两处过时文档：会话列表快照的字段集（原记的 `subagentsByParent`/`jobsBySession` 在整棵 DSH 安装树里 0 命中，实际是 `ids`/`byId`/`phase`/`projectionsBySession`；插件只读 `byId`/`ids`，运行从未受影响），以及发布清单里写死的日志 generation（v3 → 按运行期反解）。
- 新增两条回归测试，钉住“验证清单里的每个版本都必须被认作已验证”：漏同步 `install.sh` 或 `lib/index.js` 的清单时，对应测试会变红。

## [0.1.8] - 2026-09-22

### 修复

- **DSH `0.1.7-alpha.1` 下归档管理页取不到数据（HTTP 404）**：旧的兼容发布线停在 0.1.6，宿主半体在 0.1.7 上按设计保持 inert，于是客户端那一行菜单还在、页面却打不开。本版本把发布线推进到 `>=0.1.7-alpha.1 <0.1.8`（`0.1.7-alpha.1` 逐包核对契约），0.1.7 上线内正常挂载并注册路由。
- **永久删除在 `0.1.7-alpha.1` 上 100% 失败（501 `unsupported-artifact`）**：`0.1.7` 把会话日志从 v3 升到 v4（`session.v4.jsonl[.zstd]`），而代码里写死了 v3 白名单。现在日志 generation 从 `persistence.locate()` 返回的规范路径反解，跟随运行中的 DSH 实际写的 generation；同目录里 v3 与 v4 并存（DSH 迁移后保留源文件）也被正确接受，整段会话目录一起搬移。
- **图标全部渲染为空白**：`0.1.7` 把官方图标从数字档位改名成档位词（`IconSearchOutline16` → `IconSearchOutlineMedium`，`…Medium`/`…Regular` 同几何），旧名字在 0.1.7 构建里不存在、`require` 回来是 `undefined`。现在按候选顺序取第一个存在的导出，一个都取不到时退化成空组件，不影响 bundle 加载。

### 变更

- 兼容发布线推进到 `>=0.1.7-alpha.1 <0.1.8`（`verifiedVersions = ["0.1.7-alpha.1"]`），四处同源更新：manifest、`engines.dsh`、`install.sh` 的版本门与已核对清单、插件文档；范围外（0.1.6 及更早、0.1.8 起）保持 inert。
- 永久删除顺带清掉 `0.1.7` 新增的 `pinnedSessionIds` 席位（pin 与 archive 互斥），避免侧栏为已删除的会话补出置顶成员；该字段不存在时不改动 state 形状。

### 移除

- **「屏蔽自带归档页」通用设置**：`0.1.7` 起 DSH 自己删掉了原生「已归档会话」设置页，这个开关已经没有可屏蔽的对象，连同它的 DOM 补丁、`localStorage` 偏好与相关测试一并移除。需要隐藏原生页的旧 DSH 用户请继续使用上一个插件版本。

## [0.1.7] - 2026-09-19

### 新增

- 批量归档与批量删除的时间条件新增「所有时间」（下拉第一项）：不做时间过滤，所选范围里的全部聊天都参与候选，用于一次性清理所有时间的对话。原有滚动预设最多只到 90 天，表达不了“不过滤”。
- 选中后时间条件标题变为「时间条件（不做时间过滤）」，批量弹窗内的时间口径说明同步补充。

### 说明

- 「所有时间」由 `resolveCutoff()` 返回 `Number.POSITIVE_INFINITY` 表达，两个候选筛选函数的守卫相应从 `Number.isFinite` 改为只拒绝缺失/`NaN`——否则 `+Infinity` 会被当成非法值，选项会静默变成“匹配 0 条”。
- 默认时间条件仍是「30 天前」，只有显式选择才不做时间过滤；子代理会话、运行中/空白、当前打开会话的默认排除都不变。

## [0.1.6] - 2026-09-18

### 修复

- 修复 DSH `0.1.6-alpha.2` 下「批量归档 / 批量删除」不再排除**当前打开的会话**：alpha.2 删除了 `sessions.list.current`（视图选择移出 Session Controller），同一事实改由每行的本地保留计数 `retainedBy.mainView` 表达。现在按键是否存在分代解析：alpha.1 仍用 `current`（含刻意表示"台上没有会话"的 `undefined`），alpha.2 回落 `mainView` 保留——与壳层 layout/sidebar/workspace/设置页的同源读法一致，两代行为相同。
- 同步测试：候选筛选夹具改用 alpha.2 的 list 形状（删除 `current`、改用 `retainedBy.mainView`），永久删除用例补上"已归档且在当前会话上"的行让该排除真正被断言，并新增"当前会话默认排除、显式勾选后纳入并归档"的端到端流程用例与两代解析单测。

## [0.1.5] - 2026-09-17

### 新增

- “设置 → 通用”新增「屏蔽自带归档页」开关（默认开启）：隐藏 DSH 自带的「已归档会话」设置页，设置菜单里只保留本插件的「归档管理」；关闭开关后原生页立即恢复显示。
- 偏好（`hideNativeArchivedSessions`）保存在浏览器本地 `localStorage`，多标签页自动同步；不写 Host 配置、profile 或 registry，因此 Host 半体与 HTTP 接口没有任何变化。

### 说明

- 屏蔽是**客户端 DOM 补丁**（DSH 的 slot 系统没有公开的 unregister，原生页必须留在 slot 里）：按 `settings.section` 的 slot 顺序定位那一行导航按钮，打上 `data-dac-native-archive-hidden` 标记后用插件自己的 `display:none` 规则隐藏，卸载时全部还原。
- 定位只认位置：先取设置面板导航里那段 section 列表（忽略被第三方插件替换过的标题区），再按 slot 条目顺序对齐，**不比对菜单文案**。因此别人多装几个设置页、菜单顺序不同、界面切成英文，屏蔽都照常生效（已用探针插件逐项实测）。
- 所有守卫 fail closed：原生分区已不存在、section 列表按钮数与 slot 条目数不一致、按钮标签为空，或目标恰好是本插件自己的「归档管理」时，屏蔽整体停用并保留原生页，不会误隐藏别的菜单项。
- 屏蔽无法生效时，开关行下方会显示「未能定位 DSH 自带的「已归档会话」菜单项，原生页保持显示」——开关不会显示“已开启”却什么都没发生。

## [0.1.4] - 2026-09-17

### 修复

- 修正 `package.json#description`：设置入口与页面标题在 0.1.2 已改名为「归档管理」，包描述此前仍写着「已归档」聊天管理——该文案会出现在 npm 页面与本地插件列表里。

## [0.1.3] - 2026-09-17

### 文档

- 全部文档改为纯中文，不再维护中英双语；`README.md` 收敛为「功能 → 要求 → 安装与卸载 → 使用 → 永久删除的语义 → 注意事项」，只描述当前行为。
- 安装入口改为官方命令 `dsh plugin --profile web add/remove dsh-chat-archive-manager`，并补上升级方式（profile 依赖是 caret 范围，需显式写版本号）；`./install.sh` 明确为源码 `link:` 开发路线。
- 沿革（候选改名、名称可用性核对、发布前元数据要求）移入 `AGENTS.md` 与历史条目。

## [0.1.2] - 2026-09-17

首个公开发布到 npm registry 的版本。

### 变更

- 恢复改走公开的 `WorkspaceRegistry.unarchiveSession()`，不再直接写 registry state：私有 writer 不再是前置条件，恢复继续排在破坏性事务之后，未归档 id 仍返回 409 `session-not-archived`。
- 每行都改成与 DSH 自带归档页同形的卡片：无分隔线、8px 圆角、hover 出现底色、标题 13px、副标题 12px 弱化。hover 用 `--dsw-alias-interactive-bg-hover`，而不是原生页的 `--dsw-alias-bg-layer-1`（后者在浅色主题下就是面板底色，等于没有 hover 效果）。
- 用相对最近更新（`20 天`、`1 个月`）取代绝对时间戳，并从副标题里去掉恢复位置与目录名；工作区名只在单列表中作为开头。
- 工作区分组之间改用间距区分，去掉嵌套组的竖直引导线，只靠组头表达工作区。
- 设置入口与页面标题由 `已归档` 改名为 `归档管理`（导航标签、页面标题与图标补丁共用同一个 `SECTION_TITLE` 常量）。
- 页面说明段移到标题正下方、控件（搜索/视图/排序）移到说明之下，页面顺序固定为 标题 → 说明 → 控件 → 操作 → 列表。
- `批量归档` 从工具栏移到列表正上方唯一一行的最左端，`展开全部/折叠全部` 留在最右端；该行始终渲染，只有折叠按钮是条件渲染。
- 搜索框改用外壳自带的搜索图标（绝对定位在框内，输入区左侧留出 36px）。

### 新增

- 列表正上方一行增加 `批量删除`：与批量归档同一套三步弹窗，但作用于归档聊天本身并以永久删除结束；与单行「永久删除」同款危险色，与 `批量归档` 保持 8px 间距，宿主无可用删除能力时整体禁用，无论几条都必须勾选确认，逐条串行并支持进度与中止，结果页没有撤销。
- 按工作区分组浏览：只渲染非空组，其余进入唯一的“未分组”桶，每组带计数；归档聊天保留原 Workspace 的席位，恢复时回到原位置。
- 搜索框（标题 / 目录 / 工作区）、`按工作区分组`/`单列表` 视图切换，以及 `最近更新`/`归档先后` 排序（归档顺序取自 `archivedSessionIds` 的追加序，因为 DSH 不记录归档时间戳）。
- 批量归档的三步流程：范围（全部 / 某个工作区 / 未分组）加时间条件（24 小时、1/7/15/30/90 天，或自定义日期的本地 00:00）、冻结预览、执行进度与中止、逐条失败报告，以及针对刚归档批次的「撤销本次归档」。范围只在弹窗内选择，页面不再重复提供按工作区的入口。
- 批量入口文案固定为不带省略号的 `批量归档`（避免被读成正在执行）；`1 天前` 取本地今天 00:00，刻意不与滚动 24 小时重复。
- 弹窗标题与操作按钮常驻：动作按钮放进 Modal 的 `footer`，只有聊天列表滚动。
- 组头渲染成 DSH 自己的工作区行：随展开状态切换的文件夹图标、hover 时替换为并随展开旋转的箭头、标题与弱化计数，34px 一行、整行可点。
- 所有工作区分组默认折叠，`展开全部/折叠全部` 是列表上方一行里的紧凑按钮。
- 自绘下拉与日期指示器（不依赖浏览器原生箭头），日期字段与下拉同款，图标用主题色、点击控件任意位置都能打开日历。
- 把 mask 变量定义在控件自身并对 SVG 数据 URI 做百分号编码，修掉批量弹窗（portal 到 `document.body`）里继承不到变量时出现的实心方块指示器。
- 预览默认全选（内部存的是被取消勾选的 id），`全选/全不选` 是汇总行里的 26px 紧凑按钮；取消到 0 条时汇总文案会说明并禁用归档按钮。
- 批量候选默认排除运行中/等待交互、空白、当前打开以及全部子代理聊天；每个排除项都是显式勾选框，并实时显示可用与排除条数。
- 预览与执行之间出现新活动的聊天会被跳过并列出；超过 50 条需要显式勾选确认。
- 读不到摘要的归档 id 会被报告，而不是静默丢弃。

### 修复

- 注入的样式表补打 `data-plugin="dsh-chat-archive-manager"`，避免未打标签的样式被别的 bundle 认领、升级后残留，导致页面继续使用上一代规则直到手动刷新。
- 本进程打开过、当前已空闲的归档聊天现在可以直接永久删除，不再一律要求重启 `dsh web`：在所有只读校验通过后，按 agent factory 自己的卸载顺序卸载这一个空闲会话（取消 driver、等待活动结束、dispose agent scope、释放 JSONL 写租约、摘除两个 registry 条目），并在真正卸载前重新确认空闲。运行中或有排队输入的会话仍返回 `session-busy`；私有结构与已验证形状不符时保持原有的 fail-closed 拒绝。
- 永久删除确认弹窗会说明：仍开在当前 `dsh web` 的聊天会先关闭其会话再删除。

### 说明

- 两组批量功能都是纯客户端改动：归档使用 DSH 自带的 `workspaces.archiveSession()` 客户端命令，因此没有新增宿主路由、私有 ABI 访问或 Workspace 记账改写；批量归档每条一次 durable 宿主操作，串行执行。
- 客户端 controller 未暴露 `archiveSession` 时批量归档与撤销自动禁用；撤销还需要宿主恢复路由可用；两种情况下列表分组都仍然可用。

## [0.1.1] - 本地候选

### 兼容性

- 在官方新增的 `package.json#engines.dsh` 字段第二次声明 DSH 兼容范围，并在 manifest 测试中守卫同源。
- 针对 DSH `0.1.6-alpha.1` 重新核对 Host、客户端、Web 认证、Settings slot、Workspace registry、Session controller 与 JSONL 持久化契约：JSONL backend 只在 `Session.fromRestore` 上新增了消息投影参数，fail-closed 的删除运行时仍可解析，隔离宿主报告 `deletionSupported`/`restorationSupported` 为 true。兼容线移到 `>=0.1.6-alpha.1 <0.1.7`，仅 `0.1.6-alpha.1` 逐版本验证。
- 兼容线收窄为 `>=0.1.5-alpha.1 <0.1.6`，仅 `0.1.5-alpha.1` 逐版本验证；另核对本地运行的 `0.1.5-rc.1` 的删除 ABI，但**不**把它列入已验证清单（没有做过完整端到端删除/恢复）。

### 修复

- 对 DSH 尚未迁移到当前 v3 generation 的日志（`session.jsonl[.zstd]`、`session.vN.jsonl[.zstd]`）返回明确的 `unsupported-artifact` 迁移提示。`JsonlSessionPersistence.locate()` 是 generation-blind 的，此前会探测一个不存在的 v3 路径并抛出裸 `ENOENT`，最终变成“请重启 dsh web 后重试”这种永远不可能成功的失败。
- 在列举与校验之间消失的 artifact 返回 `session-not-found`(404)，而不是内部错误。
- 测试 fixture 改为复刻真实的 generation-blind `locate()` 契约，旧 generation 回归同时覆盖未压缩与 zstd 两种 artifact。
- 永久删除从已移除的 coordinator 与直接持久化调用迁移到 `0.1.5-alpha.1` 的 `create/open/stat/list` handle 模型。
- 增加对 `JsonlBackendTracker`、open writers/handles、pending materialization、迁移准备、压缩模式与 cold-log cache 形状的 fail-closed 探测。
- 把未压缩与 zstd 两种删除 witness 绑定到匹配的 `list()`/`stat()` revision、backend 解码的 header 与物理 inode/size 观测。
- tombstone 守卫在 rename 前先 drain 已准入的单会话操作与全局列举，之后拒绝 create/open/stat，并在卸载时恢复精确 descriptor。

## [0.1.0] - 本地候选

### 新增

- 直接以 DSH 权威的 `archivedSessionIds` 为数据源的设置页归档管理。
- 一键恢复走串行宿主路由，保留既有记账或回落到“未分组”。
- 明确的永久删除确认，以及不产生重复 Workspace 分组的归档计数。
- 在 DSH `>=0.1.2-alpha.3 <0.1.3` 兼容线上支持未压缩与 zstd JSONL 删除，alpha.3 与 alpha.4 逐版本验证。
- 同文件系统的 durable 删除事务，带 source/trash identity witness 与 fail-closed quarantine。
- 对冷会话、coordinator cache、后代、路径、符号链接与 journal 的校验。
- 尽力清理派生状态，同时保留内容寻址附件。
- Node.js 20/22 CI、manifest 检查、精确打包内容校验与本地发布清单。

### 变更

- 包名与插件身份从冲突的本地候选 `dsh-archived-chats` 改为 `dsh-chat-archive-manager`。
- 归档管理从侧边栏底部一级入口移到“设置”导航，DSH 自带的动态 Cordis 插件入口保持独立。
- 设置导航复用归档图标，紧凑计数紧跟单行标题，并封顶为 `99+ 条聊天`。
- 增加行级红色永久删除样式，恢复操作紧随其后。
- 移除 synthetic 的分组视图归档投影，以及所有 Host/浏览器的 Workspace 命令拦截器。
- 升级时注销 `$DSH_HOME/workspaces/archived` 这一旧版空壳 Workspace 注册，保留其目录、会话日志、原 Workspace 记账与归档集合。

### 修复

- React 订阅时保留 DSH alpha.3/alpha.4 Workspace class store 的接收者，避免归档设置页渲染成空白。
- 用当前的 Session 与 Workspace controller 包替换已移除的 `dsh-client-runtime` manifest 依赖。
- 声明有界兼容线与 alpha.3/alpha.4 验证清单；本地安装与 Host 启动在任何迁移、私有 ABI 初始化或路由注册前拒绝范围外的 DSH。
- 非对象 JSON 根作为客户端错误返回，不再冒成内部失败。

### 安全

- 非空删除 journal 永不触发自动重命名、回滚、前滚或递归删除。
- 运行时私有的删除能力在校验的 backend、registry、coordinator 或 cache ABI 不匹配时自动关闭。
- 恢复与删除复用 DSH `connection.requestRejection()` 的 trusted-host 与签名浏览器 cookie 认证，随后要求同源且带标记的 JSON 请求作为额外 CSRF 防线。
