# dsh-auto-load-history 技术说明

## 边界

纯客户端插件。Host 半体只做 DSH 版本门（同工作区其它插件），**不新增路由、不改写会话日志、不写 `~/.dsh/settings.yaml`、不持久化任何 Host 侧状态**。客户端只做四件事：

1. 在会话作用域 list slot `conversation.session.header.actions` 里放一个渲染 `null` 的驱动组件，从 slot props 拿到当前显示的 `sessionId`；
2. 订阅该会话的生命周期快照，用公开的 `SessionFace.loadThrough(seq)`（回退 `SessionFace.loadOlder()`）分批把整段历史拉完，并在每批落地后锚定住读者的阅读位置；
3. 在 `settings.general.item` 注册一行偏好（标题 + 说明 + 官方 `Switch` 开关）；
4. 在 `conversation.session.header.utilities`（会话顶栏右侧工具区）注册一个官方 `Checkbox`（0.8.0 起），让读者在阅读处直接关掉/开回自动加载。

3 与 4 是**同一个偏好 face**：`{ getEnabled, subscribeEnabled, setEnabled }` 由同一个 `createPreferenceStore` 提供，两处 `inject()` 返回的是同一组函数引用（`test/client.test.js` 有守卫）。所以不存在"顶栏关了、设置页还显示开"这种分叉，也不需要同步逻辑——两处都 `useSyncExternalStore` 订阅同一个 store。

不替换核心会话视图、消息 renderer、Slot occupant，也不改 DSH 源码。

## 会话身份从哪来（0.1.6-alpha.2 的关键变更）

`ctx.sessions.list.getSnapshot().current` 在 0.1.6-alpha.2 中被**移除**：会话列表快照只剩 `items/state/phase/error/subagentsByParent/jobsBySession`，`sessions.open()/clear()` 也被 `retain()/using()` 引用模型取代，持久化选择移到 `dsh-client-ui-workspace` 私有的 `uiWorkspace.selection`（`dsh.sessions.current`）。**导航属于视图所有者**，Controller 不再对外发布"当前是哪个会话"。

因此本插件不再自行猜当前会话，而是占用一个**会话作用域 slot**：由 Conversation 把身份交给它，与 DSH 给所有 session-scope 贡献的 `sessionId`（`SessionStandardProps`）一致。落点选 `conversation.session.header.actions`（list / session）：它在 `ConversationLayout` 中随会话存在无条件渲染（`sessionId === undefined ? null : renderSlot(...)`），Chat ↔ Trajectory 切换不重挂，且 list slot 直接渲染 occupant（无包裹元素），渲染 `null` 不产生 DOM。

slot 是**契约内**的公开路径；读 `uiWorkspace.selection`（persistent store 私有字段）或推断 `sessions.retainInfo()` 的 `mainView` 引用计数都属于依赖私有实现，不采用。

## 为什么要把整段历史补齐

历史原因：0.1.6 线时本插件的理由是折叠门禁（`processWindowReady … && !historyIncomplete`）。**该门禁在 0.1.7 已被删除**：紧凑/详细/展开三档改由 `derivePresentationPolicy()` 的纯查表给出（`foldCompletedTurns: true` 对所有档位成立），`processWindowReady` 现在只要求 `foldCompleted` 与「本回合已开始或已结束」（`turnStarted || turnClosed`）——折叠不再是本插件的理由。

现在的理由是**把整段历史真正取回来**：顶部「加载更早」不再常驻，页面内查找、复制、回看更早内容都不需要再手动翻页。

**文案纪律**：既然折叠不再是理由，用户可见的四处文案——`package.json#description`（npm 元数据 + 设置 → 插件的卡片）、`README.md`、`PUBLISHING.md`、`client.js` 的 zh 字典——都不得再把「让紧凑排版折叠每个回合的思考过程」写成插件目的。它不只是过时：0.1.7 已不存在该因果，写回去等于错误承诺，`test/manifest.test.js` 的守卫会变红。0.1.5 发布时漏改了 `description` 与 `PUBLISHING.md`（该版本 registry 元数据里仍是旧句，只有下一次发版能刷新）。

清 `hasMore` 的原生路径只有两条：顶部「加载更早」按钮（`loadOlder()`，`{ maxMessages: 500, turnWindow: { minMessages: 50, minTurns: 2 } }`：**至少 50 条消息且至少 2 个 turn 起点，最多 500 条**，`dsh-api-session-controller/lib/types/client/sessions/session.js:19`/`:20`）和回合导航未加载圆点的 `loadThrough(seq)`（同选项上限 500、下限改为 200，循环到覆盖目标 seq，同文件 `:22`/`:25`/`:338`）。两者在 rc.2 前是**固定 50 / 200**，现在是 turn 对齐的区间——插件只依赖「一次调用推进多少 seq」，不依赖页大小本身。服务端 `paginate` 仍用 `cut > 0` 决定 `hasMore`（`lib/types/history.js:425`，0.1.7-rc.2 时是 `:445`），所以“点最早回合”只是大概率清掉 `hasMore`；插件的目标必须显式定为 `hasMore === false`。顶部按钮的渲染条件是 `hasMore && …`（`dsh-client-ui-chat/lib/client.js:5271`，0.1.7 时是 `:5179`），因此**按钮消失就是 `hasMore === false` 的可观测等价物**。

## 依赖的契约（0.1.7-alpha.1 起各线已核对，0.2.2-alpha.2 于 2026-10-28、0.2.2-rc.1 于 2026-11-05、0.2.2-rc.2 于 2026-11-12、0.2.3-alpha.2 于 2026-11-26 复核；下表行号取自 0.2.0-rc.2，rc.2 新增项按源码文件给）

| 契约 | 位置 | 用途 |
|---|---|---|
| `ISession.loadOlder(options?: { deferConsumption?: boolean }): Promise<void>` | `dsh-api-session-controller/lib/types/client/contract/session.d.ts:127`（实现 `src/client/sessions/session.ts:432`） | 逐页回退。rc.2 起支持 **`deferConsumption: true`**：取回一页但不发布，留给 `consumeOlder()`；空页仍会立即消费（顺带把 `hasMore` 变 false）。`openState !== 'open'`、`!hasMore`、`loadingOlder` 时自 noexcept 跳过 |
| `ISession.consumeOlder(): boolean` | 同文件（实现 `session.ts:484`） | 同步发布 `loadOlder({deferConsumption:true})` 取回的页；generation/cursor 不匹配时返回 `false` 并清空待发布页。**rc.2 新增** |
| `SessionSnapshot.historyLoadStatus` | 同包 `contract/snapshot.d.ts`（rc.2 新增） | `'idle'｜'loading'｜'pendingConsumption'｜'error'`；`pendingConsumption` = 有页待发布。`loadingOlder` 变为「正在加载（含 Turn-jump）」的派生 |
| `ISession.loadThrough(seq): Promise<void>` | 同文件 `:140`（实现 `session.js:338`，结算 `prependWindow` 在 `:392`） | **旧版本主路径**（无 `consumeOlder` 时）：Controller 内部按 JUMP 页（`{ maxMessages: 500, turnWindow: { minMessages: 200, minTurns: 2 } }`，即每页至少 200 条且至少 2 个 turn、最多 500 条）prepend 到覆盖 `seq`；插件传 `head - BATCH_EVENTS` 实现分批（详见「运行模型」）。调用不可中断，失败会跳出循环并 resolve；普通 `loadOlder` 正在飞时直接 resolve（插件本就等待，无影响） |
| `SessionSnapshot.openState/removed/hasMore/loadingOlder` | 同包 `lib/types/client/contract/snapshot.d.ts:68-72` | 驱动状态机 |
| 会话作用域 list slot `conversation.session.header.actions` | `dsh-client-ui-conversation/lib/client.js:18268` 声明、`:16502` 渲染（0.1.7 时是 `:18191`/`:16425`） | **唯一的身份来源**：slot props 注入 `sessionId`（`SessionStandardProps`，经 `dsh-client-ui-session` 的 `props: { sessionId: binding.sessionId }` 座位落到 occupant，`session/client.js:128`）；list slot 直接渲染 occupant，渲染 `null` 无 DOM |
| 会话作用域 list slot `conversation.session.header.utilities`（顶栏右侧工具区，勾选框落点） | `dsh-client-ui-conversation/src/client/apply.ts:460` 声明（`{ kind: 'list', scope: 'session' }`）、`src/client/skeleton/ConversationSession.tsx:219` 渲染（0.3.0-rc.4） | 顶栏 `Checkbox` 的落点，与 More 启动器同一个 cluster，因此该 cluster 永不为空；内置 occupant：session panel −10、live share −7、schedule −5，第三方插件 `dsh-session-find` 用 60，插件贡献从 **100** 起 |
| `Checkbox`（`@deepseek-ai/dsh-client-ui-primitives`） | `src/client/Checkbox.tsx`，props `{ checked, onChange, label, disabled?, title?, className? }` | 顶栏控件；label 是可见+无障碍名，`title` 是 hover 说明，`className` 只用于摆放（我们的 `.dshalh_header` 只防换行）。primitives 是平台静态 seed 的词，`require` 直接命中 |
| `ctx.sessions.binding(id).session` / `.eventSource` | 同包 `lib/types/client/sessions/service.d.ts:76-83`（`sessionId`/`session`/`eventSource`） | 会话面 + 事件窗口（只读窗口头 seq 作为进度信号）；id 由 slot 给出 |
| `ctx.slots.inject(name, register)` 等待声明 | `dsh-client-ui-slots` 的声明表 | 注册两类落点；`dsh.client.inject` 因此必列 conversation 与 settings-general 两个包 |
| `settings.general.item`（list / root，需 `id`） | `dsh-client-ui-settings-general` 的 `settings.section` entry 声明（`client.js:1177`，`{ kind: 'list', scope: 'root' }`） | 偏好行落点 |
| Slot `inject` face 非 `hooks`/`keyedHooks` 键原样透传 | `dsh-client-ui-renderer/lib/client.js:424` `bindInjectSources` | 直接传 `getEnabled/subscribeEnabled/setEnabled` 与 `attach/detach`，不引入 `dsh-client-store` |
| `locale: '<ns>'` 提供 `t` | 同文件 `:724` | 行文案 zh/en |
| `[data-conversation-scroll]` | 会话 shell 的 scrollport（`dsh-client-ui-conversation/lib/client.js:16338`，0.1.7 时是 `:16261`；容器样式 `overflow-y: auto`） | 只用于“读者是否在底部”的判断（取不到时的 fail open 行为见「已知限制」） |

**已核对为移除/不采用**：`ctx.sessions.list.getSnapshot().current`、`sessions.open()/clear()`（0.1.6-alpha.2 已删）、`uiWorkspace.selection`（私有字段）、`sessions.retainInfo()` 的 `mainView` 计数（私有记账）。

**`0.2.2-rc.1`（2026-11-05，同线例行）**：`dsh-api-session-controller` 只有两处内部改动（`walkJsonValue` 重写、控制帧由单键改成 `frame.changes` 批量），`loadThrough`/`loadOlder`/`hasMore`/`loadingOlder`/`prependWindow` 符号计数与 alpha.2 完全相同；`dsh-client-ui-conversation` 的 `conversation.session.header.actions` 与 `[data-conversation-scroll]` 未变。隔离宿主实测启动图含本包、0 控制台报错。未覆盖：真机长会话补齐（需要真实模型会话）。

**`0.2.2-rc.2`（2026-11-12）**：`dsh-api-session-controller` 新增 `loadOlder({ deferConsumption })` / `consumeOlder()` / `SessionSnapshot.historyLoadStatus`（以及 `historyWasPartial`）；`loadThrough`/`hasMore`/`prependWindow` 仍在。本插件改为「取页与提交分离」的 rc.2 路径，旧版本走原路径（能力探测，不看版本号）。单测 40/40（新增 2 条延迟分页用例 + 状态机判定）。**未覆盖**：真机长会话的帧间隔与锚点实测（需要真实长会话；rc.2 路径的首次实测数据留到日常使用或下一轮 GUI 验收补）。

**`0.3.0-rc.1`（2026-12-14，跨发布线）**：兼容线换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。逐包比对（0.2.3-alpha.4 → 0.3.0-rc.1）：`dsh-api-session-controller` 的 `loadOlder`/`consumeOlder`/`loadThrough`/`historyLoadStatus`/`hasMore`/`SessionSnapshot` 仍在，本版只把 `SessionSnapshot.removed` 改为可复位、transient chunk 不再标脏，不触及分页状态机；`conversation.session.header.actions` 槽、`settings.general.item` 与 `[data-conversation-scroll]` 未变。业务代码未改，只换版本门、测试与本文。单测 40/40、`publish:check` 通过；隔离宿主启动图含本包、设置「会话历史」行与样式注入正常、0 控制台报错。**未覆盖**：真机长会话的帧间隔与锚点实测。

**`0.3.0-rc.4`（2026-12-23，同线例行，源码级）**：新增顶栏勾选框时在该版实际安装里重读了新用到的一切：`dsh-client-ui-conversation/src/client/apply.ts:460` 仍声明 `conversation.session.header.utilities`（list/session）并在 `ConversationSession.tsx:219` 渲染；内置 occupant order 仍是 −10/−7/−5，`header.corner` 仍是 single；`dsh-client-ui-primitives` 的 `Checkbox` 导出与 props 未变。原有契约（分页 API、驱动 slot、`settings.general.item`、`[data-conversation-scroll]`）未触及。**未覆盖**：本版还没在该版上做过真机渲染核对（用户机器装的是 registry 上的 `0.7.0`，profile 依赖换成 `0.8.0` 需要重启 `dsh web`），因此 `0.3.0-rc.4` **暂不列入 `VERIFIED_DSH_VERSIONS`**；用户跑通后按四处同源清单补列。

**`0.2.3-alpha.2`（2026-11-26，跨发布线）**：兼容线整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`。契约复核：`loadThrough` / `loadOlder` / `hasMore` / `loadingOlder` / `consumeOlder` / `deferConsumption` / `historyLoadStatus` / `historyWasPartial` 与 `SessionSnapshot` 仍在；会话作用域 list slot `conversation.session.header.actions`（list/session）仍由 `dsh-client-ui-conversation` 声明并渲染；`settings.general.item` 与 `[data-conversation-scroll]` 未变。Host 半体仍是纯版本门（无路由、无 `requestRejection` 依赖）。单测 40/40、打包 8 文件全过。**未覆盖**：真机长会话的帧间隔与锚点实测（需要真实长会话）。

**`0.2.3-alpha.3`（2026-12-02，同线例行）**：`dsh-api-session-controller` 的 `loadOlder`/`consumeOlder`/`loadThrough`/`historyLoadStatus`/`hasMore`/`prependWindow` 全仓探针命中数不变；`settings.general.item` 仍支持新增行（该版把内置行移进 group slot，不影响本插件这一行），隔离宿主里「会话历史」行正常渲染、样式表已注入、打开会话后没有「加载更早」。新增的 list 行根/Factory 根/hoc children 出口都是 `display:contents`，不改 `[data-conversation-scroll]` 与滚动几何。单测 40/40。

## 运行模型

不轮询：状态机只在**会话快照发布**时前进一步（`session.subscribe`）。一次运行在飞时（自己的，或读者点的「加载更早」）只等待；Controller 在 `loadThrough` 期间把 `loadingOlder` 置真并持续发布快照，因此重入的 drive 会被 `loadingOlder === true` 挡掉，不会误记一次“停滞”（`pendingHead` 只在 `!loadingOlder` 时才结算）。

**分批拉取**：`page` 动作走 `startRun()`。

- **rc.2 路径（能力探测：`consumeOlder` 与 `loadOlder` 都存在）**：`loadOlder({ deferConsumption: true })` 只取回一页、**不提交**；快照进入 `historyLoadStatus === 'pendingConsumption'` 后，状态机返回 `'consume'`，由 `consumeOlder()` 在批间的调度槽（空闲回调 / `BATCH_GAP_MS`）里同步 prepend。**取页与提交渲染因此分开**：fetch 的往返不再把渲染带在自己的任务里，读者在加载期间滚动不会被那次提交卡住。`pendingConsumption` 期间不结算停滞（窗口还没动）。`consumeOlder()` 返回 `false`（窗口被替换、页失效）时清掉本轮 `pendingHead`/锚点并重新取页。
- **旧路径（无 `consumeOlder`）**：优先 `session.loadThrough(head - BATCH_EVENTS)`（Controller 内部按 JUMP 页 prepend 到覆盖目标 seq），没有 `loadThrough` 时回退 `session.loadOlder()`。

旧路径一批只拉 `BATCH_EVENTS = 600` 条，因为**每个 prepend 都会提交一次渲染**：一个 run 吞掉整段历史会把主线程占住几秒（实测最差帧间隔 ~3000ms）。批与批之间 `scheduleBatchYield()` 等浏览器空闲（`requestIdleCallback`，不可用或超时则回退 `schedule(BATCH_GAP_MS)`），并保留 `BATCH_GAP_MS = 32` 的最小间隔。单批运行**不可中断**（Controller 内部循环 / 一次 fetch），所以让位只能发生在批与批之间：读者在滚动时暂停**发起**下一批，而不是打断进行中的那一批。

身份驱动：驱动组件在 `useEffect` 里 `loader.attach(sessionId)`，卸载时 `loader.detach(sessionId)`（带 id 的解绑只在身份匹配时生效，避免被替换视图的 cleanup 拆掉新会话）。`attach` 是幂等切换：同一 id 只重新 drive，不同 id 先 `detach()` 再绑定。绑定后 `step()` 通过 `resolveFace(boundSessionId)` 分类：`ready` 用 `binding.session`/`binding.eventSource`；`pending`（视图先画、Controller 尚未 retain）按 `MAX_BINDING_RETRIES = 30` 帧重试；`unsupported`（`loadThrough` 与 `loadOlder` 都没有）直接惰性，不重试。

纯函数（可测）：`parseStoredEnabled`、`readerAtBottom`、`advanceStall`、`nextAutoLoadAction`、`windowHead`。判定顺序 `enabled → openState → removed → loadingOlder(wait) → pendingConsumption(consume) → hasMore(done) → 读者滚动中且不在底部(defer) → stalled(idle) → page`。

- **进度**：用事件窗口头 seq（`eventSource.getSnapshot().entries[0].event.seq`）判断一次运行有没有真的把窗口往前推；连续 `MAX_STALLED_PAGES = 3` 次运行没推进就停止本次补齐，把控制权还给原生按钮，避免请求失败时无限重试。reject 与同步抛错都会重新调度一次（否则没有后续快照可响应），仍受同一停滞预算约束。
- **让位阅读**：`readerAtBottom(metrics, 64)` 用 scrollport 的 `scrollHeight - scrollTop - clientHeight` 判断，但**只有读者自己驱动过视口**（`USER_INTENT_EVENTS` = `wheel`/`touchstart`/`touchmove`/`pointerdown`/`keydown`，document 捕获阶段）**且不在底部**时才 `defer`；读者意图带 `READER_IDLE_MS = 1000` 的存活期，停手后自动过期并恢复运行——读者不会因为"顺手翻了两下"就把功能停死。defer 期间挂捕获阶段 `scroll` 监听（scroll 不冒泡但捕获阶段到得了 document），回到底部立即恢复；监听不缓存元素，Chat ↔ Trajectory 切换、scrollport 被替换都不需要重挂。
- **锚点补偿**：prepend 会让视口上方的内容变高，读者的阅读位置会被推下去。`ANCHOR_ATTRIBUTES = ['chatAnchorKey', 'turnTail']` 取**视口内第一个可见行**作为锚点；每批只在**发起前读一次**（`readAnchor`），落地后按该行的位移反向修正 `scrollTop`（`afterLayout` + `restoreAnchor`）。这与 DSH 为「加载更早」按钮做的补偿同构（它记 `row.dataset.chatAnchorKey` + `flowTop`）；读者在底部时不干预（DSH 的 follow-scroll 负责跟住流尾）。

  **修正必须落在落地当帧，不能等两个 rAF**（2026-10-19 实测定的）：旧实现是「等两帧再补」，在 rc.2 上**每次补齐的首个 prepend** 都会把读者位置推开 19173px 并**持续 2 帧（29–31ms）**，三次重跑全命中；后续 prepend 都在落地当帧内到位。现在 `afterLayout` 先**同步补一次**，再在随后两帧各补一次（每次都是「行真的移动了才写 `scrollTop`」，所以后两次在行没动时是空操作）。改后六轮实测锚点跨度 **0.5px**、相邻帧位移 **0.5px**、偏差帧 **0**。

  **测量纪律**（直接决定流畅度）：`getBoundingClientRect` 会强制同步布局，所以**绝不在每步、更不在每个滚动帧测量**——每帧测量正是实测最差帧间隔 ~3100ms 的元凶，改成每批两次后降到 ~700ms。找可见行用**二分查找**（行按位置有序，`O(log n)` 次测量），恢复时用属性选择器 + `CSS.escape` 直接命中该行（拿不到 `CSS.escape` 才回退遍历）。
- **清理**：会话/偏好订阅、滚动与意图监听、两个定时器、style 标签全部归 `ctx.effect` 与 `loader.dispose()`；`drive()` 外层 try/catch，任何异常都不会漏进会话来通知链。

## 偏好存储

`localStorage['dsh-auto-load-history.enabled']`，默认 `true`；`typeof localStorage` 守卫 + 读写 try/catch（拒绝/配额都不影响内存值）。选 localStorage 而非 settings namespace：这是**浏览器端阅读习惯**，DSH 自己的客户端偏好（会话草稿、transcript 宽度）也用 localStorage；同时避免依赖 `@deepseek-ai/schemastery`（Host 半体在 profile 里解析不到该包）以及跨插件读 `ui-chat` 私有命名空间。`storage` 事件让多标签页保持一致。

## 顶栏开关落在哪个 cluster（0.8.0）

顶栏那一行有三个可贡献的落点，只有 `conversation.session.header.utilities` 合适：

- `conversation.session.header.actions`：渲染在 `.titleCluster` **内部**（`ConversationSession.tsx:214`），那个盒子是面包屑自己的容器——`flex: 1` + `overflow: clip` + 尾端 mask 渐隐（`ConversationRoot.module.css:91-102`）。往塞进去的控件会跟会话标题抢宽度，长标题时被裁掉/渐隐；DSH 在那里只放贴标题的标签（agent preset 芯片，order −10）。本插件在这个 slot 里只放**渲染 `null` 的驱动组件**（不产生 DOM，不受影响）。
- `conversation.session.header.corner`：`kind: 'single'`，只能有一个 occupant，且被窗口 chrome 占着。
- `conversation.session.header.utilities`：标题行尾端、More 启动器左边的工具区，DSH 自己的会话面板/直播/日程按钮都在这里，第三方 `dsh-session-find`（60）也在这里——用户截图圈的正是这一簇。**order 100**（插件贡献 ≥ 100 的约定，见根 `AGENTS.md`），排在全部内置与第三方 occupant 之后。

`hideChrome`（空白会话/hero）时 `titleRow` 里这两簇**都不渲染**（`ConversationSession.tsx:156`），驱动组件也在其中——空白会话没有历史可补，不构成缺口；一旦有会话身份，两簇一起回来，勾选框与驱动同时在场。

`Checkbox` 是 primitives 的官方控件（自带 16px 方框、勾选/半选样式、focus ring），插件不写任何控件样式；样式表里唯一的顶栏规则是 `.dshalh_header{white-space:nowrap;flex:none}`，防止簇内的文字在窄窗口里换行（cluster 本身是 `display:flex; gap:8px`，控件天然按内容宽度排）。

**升级 DSH 后除了原来的契约表，还要重读这一簇的内置 order**（会话面板/liveshare/schedule 的负值与可能的内置正值），确认 100 仍然排在它们之后。

## 样式与设置行

CSS 文本按核心 `TranscriptViewRow.module.css` / `PermissionRow.module.css` 的同一套声明复刻（`.dshalh_row/rowText/title/desc`），只用 `--dsw-alias-*` token；`<style data-plugin-css="dsh-auto-load-history/preference.css">`（0.8.0 起改名，因为这张表同时服务设置行与顶栏控件）挂在 head，卸载时移除。控件都是 `@deepseek-ai/dsh-client-ui-primitives` 的官方原语——设置行是 `Switch`（`{ checked, onChange, label }`，36×20、`aria-checked` 驱动配色），顶栏是 `Checkbox`（16px 方框 + 可见文字标签），插件**不写任何控件样式**、也不自绘按钮或菜单——与 `dsh-extra-context` 的两个开关同款；`package.json#dsh.client.inject` 因此不必单列 primitives——它是浏览器**平台静态 seed** 的词之一，`require` 直接命中 seed，不依赖 boot graph 里有没有别的包带它。

行顺序 `order: 110`（插件设置入口一律 ≥ 100，排在 DSH 自带项之后）。**别再按“紧挨它服务的那个选项”去取 order**（0.1.4 用的是 13，插在 transcript-view 12 与 composer-enter 20 中间，被用户要求改到内置项之后），约定见根 `AGENTS.md` 的 Slot 章节。

0.2.0-rc.2 的 `settings.general.item` 内置 order（实测读出，本轮复核）：permission −20 / appearance 10 / font-size 11 / transcript-view 12 / developer-tools 15 / shortcuts 16 / link-opening 17 / composer-enter 20 / performance-usage 30 / **settings-session-log 90** / **current-version 100**。**内置项已经越过 100**（0.1.7 时最大是 20），所以「内置行最大是 composer-enter 20」这句话已作废；插件行 `order: 110` 仍排在全部内置项之后，两者不冲突。升级 DSH 后要重新读一遍内置项上限，别让插件行插进内置行之间。

## 切回会话为何会重新分页（0.1.6-alpha.2 的 DSH 行为，非本插件所致）

0.1.6-alpha.2 用引用计数管理会话生命周期：`uiWorkspace.replaceMain()` 切会话时先 `retain(新会话)` 再 `previous?.release()`（`dsh-client-ui-workspace/lib/client.js:189`、`:213`），而 `SessionReference.release()` 的契约是「Release once; **the final reference starts local scope and history teardown**」。于是离开会话即拆除其历史窗口，切回时 `hasMore` 回到 `true`、必须重新分页补齐（观感就是"之前加载好的又要加载一遍"；补齐期间 `hasMore` 未清，高度会短暂变大）。alpha.1 的 `pruneScopes()` 只在会话「no-longer-eligible」（被移除/归档）时拆除、`watched` 还延迟拆除，普通切换不拆——所以旧版切回是完整的。

**本插件刻意不 `retain`**：只借用 `binding(id)`（契约注明不延长生命周期）、调 `loadOlder()`，保持引用计数与 DSH 语义不变。**不要为了"切回不重新加载"去 retain 会话**（2026-09-18 与用户确认保持现状）：那会让插件成为生命周期持有者——多留一个会话窗口的内存，并把归档/删除会话的本地拆除推迟到插件放手。

实测记录（`--port 0` 隔离服务器 + headless CDP，2026-09-18）：A 补齐后 43760px → 切到 B 6588px → 切回 A 的高度曲线 `25772 → 42680（「加载更早」出现）→ 56653 → 75072 → 43760`，确认窗口被重置后由插件重新补齐。

## 已知限制与升级策略

- 只处理**当前查看会话**，不预加载后台会话；一次运行在会话打开后立即开始，长会话可能需要数秒；读者滚动时只暂停**发起**下一次运行（进行中的那一次在 Controller 内部循环，插件无法打断）。
- 一次取页不可中断：rc.2 路径的一次 `loadOlder({deferConsumption:true})` 与旧路径的 `loadThrough` 都由 Controller 服务，读者中途滚动不会停止它——补偿负责让取回与提交之间视口稳定（见「运行模型」的锚点补偿）。
- 锚点补偿依赖 DSH 的行标记：优先 `data-chat-anchor-key`（DSH 自己 paging 用的行），回退 `data-turn-tail`；两者都取不到时不补（视口可能被 prepend 推动，退回 0.1.3 的行为）。
- defer 依赖 `[data-conversation-scroll]`：DSH 改名后 `metrics()` 返回 null，`readerAtBottom` 视为“在底部”继续分页，只是不再让位阅读（fail open，退回 v0 语义）。
- 读者意图靠 `USER_INTENT_EVENTS` 判断（document 捕获阶段、passive）：滚动条拖动会触发 `pointerdown`、点击会话内容也算，因此"点了某处之后又不在底部"会让位（可接受：读者确实在交互）；反过来，非常规的视口驱动方式（脚本滚动、DSH 自身的滚动）一律不算读者意图，插件继续补齐而不是停住——宁可补完，也不要停在半路。
- 进度信号依赖 `binding.eventSource` 的窗口头；取不到时不结算停滞（`advanceStall` 原样返回），此时完全靠 `hasMore` 变化驱动，最坏情况是补不齐而不是死循环。
- 不读 `ui-chat.transcriptView`：行为与排版无关（普通排版下把历史带起来也无害），避免跨插件读私有设置命名空间。
- 顶栏勾选框与驱动组件都挂在 `dsh-client-ui-conversation` 的会话作用域 slot 上；`hideChrome`（空白会话）时整个 `titleRow` 内容不渲染，两簇都缺席——不构成缺口（空白会话无历史），但也意味着**顶栏控件不是全局的**，它随会话身份出现。窄窗口里 `headerUtilities` 是 `flex:none`，被裁短的是 `.titleCluster` 里的标题。
- 身份依赖 `conversation.session.header.actions` 这一 slot 声明：DSH 若删掉该 slot 或改其 scope，`slots.inject` 回调不再触发、驱动组件永不挂载，插件会**静默失效**（不报错）——这是加载能力检查之外唯一的硬依赖，升级时必须连同上表一起复核。
- 补齐完成瞬间 DSH 会折叠所有已关闭回合，内容高度骤降（实测 `130794px → 56250px`），读者在中部阅读时仍会感到一次收缩；这是 DSH 的渲染行为，插件只能保证折叠后回到同一个锚点行。
- 锚点补偿的测量方式会影响结论：**读锚点与开始逐帧采样必须在同一个任务里**。分两次 CDP 求值（中间隔一帧）时，补齐途中的滚动已经在两次往返之间发生，采到的基准会带一个恒定偏移（实测 400px），看起来像"补偿漂移"，其实是被测对象的正常滚动。另外「每帧把视口强推回同一比例」会把 DSH 的 follow-tail 与补偿合成在一起（详见 0.2.0-rc.2 那节的测量说明）。
- 极大会话（数万像素、上千条消息）在每批落地时仍可能有几百毫秒顿挫：实测最差帧间隔 **~700ms（alpha.1）/ ~831ms（rc.2，会话 7.3 万 px 更大）**（对照：插件每帧测量版 ~3100ms、一次拉完不分批版 ~3000ms；把批缩到 400 条没有进一步改善，说明剩下的是 DSH 渲染历史的成本，插件侧已无每帧工作）。
- DSH 升级后必须重新核对上表每个契约（紧凑折叠判断、`SessionSnapshot` 四字段、`loadThrough`/`loadOlder` 语义与页大小、会话作用域 slot 的声明与 props、`settings.general.item` 注册契约、scrollport 与锚点行标记），再声明兼容。

## 发布线

`>=0.3.0-alpha.1 <0.3.1`。同线后续版本带警告运行，客户端能力检查（`loadThrough`/`loadOlder` 是否存在）是最终依据。`package.json#dshCompatibility`、`engines.dsh`、`install.sh` 版本门与本文必须同源，清单由 `test/manifest.test.js` 与 `test/host.test.js` 守卫。

版本门从常量派生：`DSH_RELEASE_LINE` + `DSH_RELEASE_FLOOR` + `PRERELEASE_CHANNELS`；`install.sh` 有等价 shell 版（含 `prerelease_rank()`）。跨线只改常量与清单，判定逻辑不动；下界是 prerelease 时用 channel 优先级比较，别退回 `channel !== 'alpha' || seq >= N`。

逐版本逐包核对记录（0.1.7 起）与历次浏览器实测数据见 `docs/compat-log.md`；当前契约以上面的「依赖的契约」表为准。当前发布版本见 `package.json#version`。

## 发布与安装路线

- 用户路线是官方命令 `dsh plugin --profile web add dsh-auto-load-history`（卸载用 `remove`）；升级必须显式写版本号（profile 依赖是 caret 范围）；`./install.sh` 只保留为源码 `link:` 开发路线。

## 验证

```bash
npm run publish:check     # check + test + pack:check
./install.sh
```

单元测试覆盖（42 个；跨线时新增一条四处同源守卫，2026-10-19 新增一条「补偿落在落地当帧」）；偏好解析/降级、底部判定、停滞计分、状态机判定矩阵（含"不在底部但读者没驱动过视口仍 page"与"读者滚动中且不在底部才 defer"）、窗口头防御读取、**首批只拉 `BATCH_EVENTS` 条、整段历史分多批拉完**、**小会话一批即完（`loadThrough` 只调一次）**、**rc.2 延迟分页（取回不提交、在调度槽消费；消费被拒后重取）**、**无 `loadThrough` 时回退逐页 `loadOlder`**、关→开恢复、**进行中的运行不被偏好关闭打断、但不再发起新运行**、读者滚动离底后 defer 再回底恢复、**停手后（`READER_IDLE_MS`）自动恢复**、**重新 attach 不继承上一次的读者意图**、**批落地后按锚点行位移修正 `scrollTop`**、**补偿先同步落一次再在随后两帧复验（且复验是空操作，不会二次修正）**、停滞 3 次运行后放弃、`openState` 未开时等待、加载能力全缺时惰性、未 retain 身份的绑定重试、身份切换（attach/detach，含 id 不匹配的解绑不生效）、reject/同步抛错后重试到停滞上限、dispose 后不再动作（已发起的运行让它跑完）、apply 的注册（两类落点）与清理标签、驱动组件挂载/卸载调用 attach/detach、**设置行必须是官方 `Switch` 且 order ≥ 100**（自绘按钮/Menu/把 order 调回 13 都会变红）、**顶栏控件必须是官方 `Checkbox`、落在 `…header.utilities` 而不是 `…header.actions`、order ≥ 100**（改成自绘按钮、挪进 titleCluster、或把 order 调到内置项之间都会变红）、**顶栏与设置行必须是同一组偏好函数引用**、**用户可见文案（`package.json#description`/README/PUBLISHING/client 字典）不得再声称服务于折叠**（把 0.1.5 那句旧描述写回 `description` 就会变红，2026-09-23 实测验证过这条守卫）。harness 用 `loadThrough` 模拟 Controller 的连续 prepend（每页一个宏任务，贴近真实往返，并尊重传入的目标 seq），并支持 `advance: false` 模拟"请求没推进窗口"。

历次浏览器实测数据（`0.1.6-alpha.2` / `0.1.7-rc.2` / `0.2.0-rc.2` / `0.2.1-rc.2` / `0.2.2-alpha.2`）见 [`docs/compat-log.md`](../docs/compat-log.md)：当前轮的判据、数据与仪器自身的两个坑在 J6。

GUI 验证清单（挂载并重启后）：

1. 打开历史很长的会话：顶部「加载更早」按钮消失（`hasMore` 已清）；
2. 设置 → 通用**最下方**（DSH 自带行之后）出现「会话历史」开关：关掉后新开会话不再自动补齐、再打开后当前会话继续补齐；
3. 加载中途向上滚动：视口停在你的位置不动（新历史插入不推走内容），停手约 1 秒后运行自行继续，滚回底部则立即继续；
4. 刷新页面后偏好保持；另一个标签页切换偏好后本页跟随；
5. Chat ↔ Trajectory 切换、会话切换、流式回答期间无报错、无重复分页。
