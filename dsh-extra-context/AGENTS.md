# dsh-extra-context — 技术说明（AGENTS.md）

> 面向在本工作区继续开发/排查的 agent；用户文档见 `README.md`。
> 目标 DSH `0.3.0`，兼容线 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对的是 `0.3.0-rc.1`（见 `lib/index.js` 的 `VERIFIED_DSH_VERSIONS`）。

## 逐版本核对记录

**`0.3.0-rc.1`（2026-12-14，跨发布线）**：兼容线换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。逐包比对：`dsh-system-prompt.section()`（含 `interpolate:false`）与 `ScopedLayers` 未变（本版只把 persona 前缀/后缀改成 volatile）；`dsh-settings.describe/configure`、`configForms`、`settings.section`/`settings.action`/`settings.section.icon` 槽、`llm/stream` waterfall 与 `dsh-compaction-basic` 的摘要路径都未变。业务代码未改。单测 81/81、`publish:check` 通过；隔离宿主 `/status` 200（`writable:true`）、分区与官方槽图标渲染、GUI 28/28、0 控制台报错。**未覆盖**：压缩摘要补充指令的真实路由 A/B（历次比对同源）。

**`0.2.3-alpha.2`（2026-11-26，跨发布线）**：兼容线整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`。契约复核：`dsh-system-prompt` 的 `section()`/`ScopedLayers`/`interpolate:false` 仍在（0.2.3 把后续 `system/message` 改为章节增量通知，注册与 `text` 实时求值语义不变）；`dsh-settings.configure({auto:false}, fiber)`、`describe()` 与 `configForms` 未变；`settings.section`/`settings.section.icon`/`settings.action` 槽仍在（导航图标六项几何在 0.2.3 壳层上全过）。**路由适配**：0.2.3 的 WebServer 路由默认 `auth: 'required'`，`connection.requestRejection()` 已删除；状态路由改为显式 `auth: 'required'`、不再注入 `connection`，鉴权由壳层在 handler 之前完成，插件保留同源 + 固定客户端头校验。离线闸门 77/77、图标网全绿；真机 GUI 复核列入交接清单。

**`0.2.3-alpha.3`（2026-12-02，同线例行）**：`dsh-system-prompt` 的 `section()`/`ScopedLayers`/`interpolate:false` 与 `dsh-settings.configure`/`describe` 仍在；`dsh-client-store`、`dsh-client-ui-settings`、`dsh-client-ui-primitives`、`dsh-client-ui-dockkit` 的导出经逐包核对无删除；`settings.section`/`settings.section.icon`/`settings.action` 槽在隔离宿主正常渲染，导航图标六项几何全过。新增的 list 行根只影响 list slot 输出的父层，本插件的分段列表是自绘结构、未用 slot list。单测 81/81。

**`0.2.2-rc.1`（2026-11-05，同线例行）**：`dsh-system-prompt` 只在 `SECTION_ORDERS` 新增 `TOOL_APPLY_PATCH`/`TOOL_SCHEDULE` 两个常量，`section()`/`ScopedLayers`/`interpolate:false`/`renderPrompt` 未变；`dsh-settings.configure()` 把 owner 归一成 `owner.ctx.fiber`（`Fiber` 构造时即 `parent.extend({ fiber: this })`，`fiber.ctx.fiber === fiber`，本包传 `ctx.fiber` 结果不变）；`settings.section.icon` 槽与 `span.navIcon[aria-hidden=true]` 包装层仍在，DOM 补丁照旧生效。隔离宿主实测：`/status` 200 `writable:true`、真实 DOM 里 `data-dec-nav-icon` + `--dec-nav-icon-mask`（16×16）成立、原 svg `display:none`、0 控制台报错。业务代码未改。

逐版本逐契约面核对记录（`0.1.7-rc.2` 起 6 轮）见 [`docs/compat-log.md`](../docs/compat-log.md) 的 F1 等轮次；本插件的**当前**契约以下面「已核对的契约」表为准。

**`0.2.2-alpha.2`（2026-10-28，跨发布线，最小兼容修复）**：`dsh-system-prompt` 的 `section()`/`ScopedLayers`/`interpolate`/`renderPrompt` 仍成立（0.2.2 只改了 `assemble()` 里 tools 的归属：把 provider 侧的 `tools` 原样返回）；`dsh-settings`、`dsh-config-editor`、`cordis-plugin-loader` 的 `.volatile()`/`volatile-update`、`describe()`、`settings.configure()` 语义未变（`dsh-settings` 只把 `entry.fiber.config` 读法换成 `effectiveConfig`，`ctx.config.<字段>.get()` 仍是公开读法）；`dsh-compaction-basic` 的 `summarizeWithLlm()`/`COMPACTION_INSTRUCTION`/`purpose: "compaction"` 与 `dsh-llm` 的 `llm/stream` waterfall 逐字未变；`dsh-session` 的 surface 节点 0 保护（`assertSystemHeadRewrite`/`applySurfacePlan`）仍在。隔离 `DSH_HOME` + 0.2.2-alpha.2 宿主实测：`/dsh-extra-context/status` 200、`writable:true`；设置页「额外上下文」分区真实渲染；真实 GUI 里 `data-dec-nav-icon` 补丁生效且六项几何与壳层原生行一致。**业务代码未改**，只换版本门与清单。**随后用户反馈设置菜单图标空白**（2026-10-29）：0.2.2 的图标是 sprite 壳，`outerHTML` 只有 `<use href="#…">`，直接当 mask 会引用一个独立文档里不存在的符号；已改为优先从 `primitives.ICON_SYMBOLS` 还原自包含 SVG，`navIconMaskSource()` 仍作旧线兜底。

**`0.2.1-alpha.2`（2026-10-10，跨发布线）**：见下方 F1 记录；`0.2.2-alpha.2` 这一轮没有重跑压缩摘要 A/B（`dsh-compaction-basic`/`dsh-llm` 在本轮 diff 里除 `reservedCompletionTokens` 多取一个 `header` 参数外，摘要路径逐字相同），该未覆盖项照旧列在下面。

**一处跨轮未覆盖项**：压缩摘要补充指令的真实路由 A/B 始终没跑（`dsh-compaction-basic` 与 `dsh-llm` 在历次比对里逐字相同，按同源推断成立）。要看它是否真的改变摘要语言，按「实现事实 5」的验证方法跑一次带它/去掉它的对照即可。

## 一句话

把一段「额外说明 + 上下文」注册为**进程级** system prompt section，使当前 DSH 的**所有**会话（主会话、子代理、workflow 子步骤）都带上它；文本在设置页分段维护、热生效。

## 已核对的契约（不是猜测）

| 事实 | 来源 |
|---|---|
| `ctx.systemPrompt.section({name, order, text})` 注册在**调用者 fiber 的全局层**，对所有 agent 生效；同名 scoped section 才会遮蔽它 | `dsh-system-prompt/lib/index.js`（`ScopedLayers` + `section()`） |
| `text` 可以是 `(context) => string`，**每次组装实时求值** → 设置变化无需重新注册 | 同上 `assemble()` |
| `SECTION_ORDERS`：`DEPLOYMENT_PERSONA_PREFIX = 0`、`TOOL_BASH = 1000`；本插件取 **204**，落在两者之间的空档 | `dsh-system-prompt/lib/index.js` |
| section 注册返回的正是 Cordis effect disposer | `SystemPrompt.section()` 文档 |
| **0.1.7 的设置就是 profile 条目配置**：插件导出 schemastery `Config`（字段 `.volatile()`）→ loader 在「只有 volatile 字段变化」时就地更新运行中 fiber 的引用（不重启插件），插件读 `ctx.config.<字段>.get()` 拿实时值、并在 `loader/volatile-update` 时被通知；`settings.configure({auto:false}, fiber)` 声明本实例自带设置页、不要让壳层再自动生成一页 | `dsh-settings/lib/index.js`（`describe`/`configure`/`update`）、`cordis-plugin-loader/lib/index.js` 的 `_commitVolatile`、`dsh-agent-default-model/lib/index.js`（官方读法样板） |
| `settings.describe()` 返回每条的 `{ ns, value, user, base, revision, autoGenerate }`；**`user` 里有哪个字段就说明用户在设置页写过它**（本插件用它决定是否让旧 settings.yaml 迁移段生效） | `dsh-settings/lib/index.js` 的 `describe()` |
| 宿主侧 schema 必须是真正的 schemastery 对象 | 同上（`z<T>` + `toJSON` 序列化方言） |
| 客户端 `ctx.configForms.get(<条目 id>)` 返回 `{getSnapshot, subscribe, mutate, set, unset}`（写入带 revision 栅栏与排队）；`settingsScope` 服务在 0.1.7 已被删除 | `dsh-client-ui-settings/lib/client.js`①`configForms` 服务、`lib/types/client/config-form-types.d.ts` |
| `settings.section` 是 list slot，注册需要 `id`（+ 可选 `order`/`label`） | 实时 Slot 树查询 |
| **设置页导航图标**：`settings.section` 本身仍没有 `icon` 选项；0.2.2-alpha.3 起壳层另提供 `settings.section.icon`（list/root/inline），并把 fallback 图标包进 `span.navIcon[aria-hidden=true]`。**0.2.2-rc.2 起改为双路径**：优先注册官方 `settings.section.icon`（id 与分区 id 相同），DOM 补丁只在旧壳层（无该槽）兜底；补丁的每轮 `mark()` 检测 `[data-slot="settings.section.icon"]`，官方槽接管后自动撤销，避免两个图标 | `dsh-client-ui-settings-general/lib/client.js` 的 `SettingsPanel`/`navIcon`（0.2.2-alpha.3 已核对） |
| `settings.action` 与 `settings.section` 同属 `sidebar.settings` 的 children 表（同时声明），随设置面板挂载/卸载 | 同上 `register({ name: 'sidebar.settings', children: {...} })` |
| `agent.inject(UserMessage)` 是官方「补模型可见上下文」通道，空闲时不唤醒 driver | `dsh-agent/lib/types/runtime-types.d.ts`；`dsh-user-approval`、`dsh-cordis-host-runner` 同款用法 |
| **开关一律用壳层自己的 `Switch`**：`Switch({ checked, onChange, label, disabled, title, className })` → `<button role="switch" aria-checked>`（36×20、开启态 `--dsw-alias-brand-primary` 轨道、视觉由 `aria-checked` 驱动、`disabled` 时 `opacity:.5`）；它在 primitives 静态 seed 里，`require('@deepseek-ai/dsh-client-ui-primitives').Switch` 直接可用 | `dsh-client-ui-primitives/lib/types/Switch.d.ts`、`lib/Switch.module.css`、`lib/index.js:1786`（0.1.6-alpha.2 实测） |
| `PromptSection.interpolate: false` 让 `renderPrompt()` 原样取 `section.text`，不做 `{{variable}}` 插值 | `dsh-system-prompt/lib/index.js:115`；`renderPrompt()` 是 `assemble()` 的唯一渲染口（`dsh-agent-loop/lib/index.js:1014`） |
| **压缩摘要是一次独立的模型调用**：`purpose: "compaction"`，消息 = 被压缩区间的回放（**含 surface 节点 0 的 system prompt**）+ 末尾追加的固定英文指令（含 `Write concise English engineering prose`） | `dsh-compaction-basic/lib/index.js` 的 `summarizeWithLlm()`、`buildSummarizationInput()`、`COMPACTION_INSTRUCTION` |
| `ctx.llm.stream()` 是 `llm/stream` **waterfall**；监听器拿到的 `options` 就是终段 `adapterStream(options, prepared)` 闭包里的同一个对象（摘要调用里未冻结），**就地改 `options.messages` 可影响真正发出去的请求**；`next(...)` 的入参不会被采纳 | `dsh-llm/lib/index.js:2332`（waterfall）、`:2248`（`adapterStream` 读 `resolvedOptions.messages`）；内置先例 `dsh-session-checkpoint-policy/lib/index.js` 的 `ctx.on("llm/stream", …)` |
| **surface 节点 0（system prompt）受保护**：覆盖节点 0 的替换必须本身是 `system/message` 且只覆盖该节点，所以压缩区间（形如 `replace(9..N)`）不含它——额外上下文在压缩后仍在请求里 | `dsh-session/lib/index.js:381-391`（`assertSystemHeadRewrite`）、`:426-435`（`applySurfacePlan`） |
| 浏览器 `__ModuleLoader__` 静态 seed 共 **9** 个键：`react`、`react/jsx-runtime`、`react-dom`、`react-dom/client`、`@deepseek-ai/cordis`、`@deepseek-ai/dsh-client-store`、`@deepseek-ai/dsh-client-ui-slots`、`@deepseek-ai/dsh-client-ui-primitives`、`@deepseek-ai/dsh-client-ui-dockkit` | `dsh-web-frontend/dist/assets/index-*.js` 的 seed 映射 |

## 关键实现事实

### 1. schemastery 必须按 DSH 安装的绝对路径加载（模块作用域）

宿主插件不声明 `@deepseek-ai/*` 依赖（工作区惯例），实测**裸 import 会 `ERR_MODULE_NOT_FOUND`**：插件目录向上找不到 DSH 的 `node_modules`。而 0.1.7 起**条目 schema 必须是模块导出的 `Config`**（loader 在 `plugin()` 时读它、`settings.describe()` 又要求它是真 schemastery 对象），所以装载发生在**模块作用域**：

1. `locateDshRootSync()`：先按 `process.argv[1]`（CLI 入口）realpath 后向上 ≤4 层找 `@deepseek-ai/dsh` 包根；测试进程（`node --test`）与其它加载方式下 argv[1] 不是 DSH 入口，于是补一条 **PATH 上的 `dsh`** 兜底。两条都失败返回 `undefined`。
2. `loadDshModule(root, '@deepseek-ai/schemastery')`：`createRequire(join(root,'package.json')).resolve(name)` → **`pathToFileURL()` 转成 file:// URL 后**动态 import（`js-yaml` 读旧 settings.yaml 走同一函数）。

**`pathToFileURL` 是 Windows 上必需的（真实缺陷，用户实测反馈）**：`require.resolve` 返回**文件系统路径**，而 ESM 装载器只接受带协议的说明符；Windows 下 `import('C:\\…\\schemastery\\lib\\index.cjs')` 把 `C:` 当成协议，抛 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（Node 24 实测）。这条链路失败时 `Config` 为 `undefined`（模块照常加载、section 照常注册），后果是**条目在 `settings.describe()` 里不出现** → 状态接口 `writable:false` → 设置页的「+ 添加上下文」与右侧总开关（`Switch`）被 `disabled: busy || !writable` 永久禁用（只有这两个动作控件会因它禁用：`textarea` 与每行的启停开关刻意恒 `disabled:false`）。POSIX 上裸绝对路径能 import，所以这个缺陷只在 Windows 暴露——**改这条链路时别再退回 `import(resolved)`**。

### 2. 生效值的三个来源与优先级（0.1.7）

`mergeEffectiveSettings(resolved, explicitFields, legacySection)`（纯函数，可单测）按字段合成：

1. **用户 override**：`settings.describe()` 里本条目 `user` 出现的字段——用户在设置页写过它，以解析值为准（哪怕值是空数组，所以"删掉最后一条规则"真的删得掉）；
2. **旧 settings.yaml 迁移段**：`$DSH_HOME/settings.yaml.imported` 的 `extra-context:` 段——0.1.7 的迁移按**条目 id** 找目标，而旧段名是 `extra-context`、条目 id 是 `dsh-extra-context`，因此 DSH 自己没能带上它；本插件只读兜底，字段级生效：某个字段一旦在设置页写过，就只认设置；
3. **实时解析值**：`config.<字段>.get()`（schema 默认 + 组合层）。

判据必须是 **`user` 的键**，不是"值是否为空"、也不是"解析值有哪些键"——两个真实缺陷都出在这里（曾用 `scope.get()` 的字段名把"从未写过"误判成"写过"，空默认值覆盖了基线；更早还用 `isConfigured()` 判内容为空，出现"设置页显示空、而 config 里的基线文本仍在生效"）。`describe()` 抛错时保守地当作用户没写过（保留迁移段与解析值），这一条有测试守卫。

### 3. 异常兜底在 section 的 `text` 回调，不在渲染函数里

`renderExtraContext()`（`lib/rules.js`）只做防御性规范化，本身没有 try/catch；真正保证“脏数据不会让模型请求失败”的是注册 section 时的回调：

```js
text: () => { try { return renderForPrompt() } catch (error) { log('error', …); return '' } }
```

（`lib/index.js`）改动时不要把守卫挪进 `rules.js` 的纯函数里假装有兜底。

### 4. 设置页导航图标只能做可逆的 DOM 补丁

用户实测反馈：「额外上下文」这一行用的是**齿轮**，与“设置”本身撞脸。根因是壳层设计（见契约表最后两行与 `navIcon` 白名单）。插件做法（`client.js` 的「设置页导航图标」分区）：

1. 注册 `settings.action`（id `extra-context-nav-icon`）作为挂载点——它与设置面板同生命周期，面板关闭即随 fiber 卸载并回滚；
2. 挂载点在 `useLayoutEffect` 里把 `IconContextInjectionOutline16` 渲染进 `display:none` 的模板 div，取图标源码作 mask：**0.2.2 起必须优先用 `primitives.ICON_SYMBOLS`**（按 `data-icon` / `<use href>` 查到符号 id，取完整 SVG），因为组件 `outerHTML` 只有 `<use>`、直接当 mask 会空白；旧线没有该导出时退回 `outerHTML` 并 **必须补 `xmlns`**（否则 data: URI 里的 SVG 按 HTML 解析、mask 静默失效）；
3. `patchSettingsNavIcon(doc, source, label)` 在 `nav button` 里按 `textContent.trim() === '额外上下文'` 精确匹配（前缀相同的行不会误伤），给按钮打 `data-dec-nav-icon`、写内联 CSS 变量，并挂 `MutationObserver` 以便壳层重建导航后补回来；
4. 样式（`.dec-nav-icon-template` + `[data-dec-nav-icon]` 三条规则）隐藏原 svg，用 `::before` + `mask` 画图标。`::before` 是 flex item 而**不是绝对定位**：尺寸/间距沿用壳层布局，壳层改内边距也不会错位；图形用 `currentColor`，选中/悬停/深色主题配色继续跟随壳层；
5. **样式表由插件级 `installStyles(ctx)` 注入（在 `apply()` 里），任何组件都不负责它**：按 `style[data-dec-owner="dsh-extra-context-v1"]` 认领自己那份样式、写 `data-plugin`，元素存活但文本过期时重写文本，并用 `ctx.effect` 做**引用计数**（HMR 先卸旧 fiber 再 materialize 新的，计数保证窗口内样式不被提前移除；归零才移除，副作用可逆）。

第 5 条是被真实缺陷逼出来的（用户反馈：“刷新后打开设置页，图标还是旧的齿轮；点一下额外上下文才对”）：注入原先长在分区组件里，而分区要等用户点开那一行才渲染，补丁却挂在 `settings.action`（面板一打开就渲染）——两个生命周期不再嵌套，于是“标记已打、CSS 未到”。**要点：样式的所有者应当是插件（apply），不是某个组件**；组件一旦挂在比样式更早/更广的生命周期上（导航补丁、overlay、状态栏…），组件级注入就覆盖不到。`dsh-chat-archive-manager` 同样是 `apply()` 级 + 引用计数，可直接参照。

全部状态都在按钮 dataset / 内联样式上并做引用计数，清理函数能完整还原成齿轮；`document`、模板 svg、`querySelectorAll` 任一拿不到都静默退化（最差继续显示齿轮，绝不报错到设置页）。

> 壳层哪天支持在 slot 选项里声明 `icon`，这段补丁就该整块删掉——它不是能力，是权宜。**改前先回读 `dsh-client-ui-settings-general` 的 `navIcon`/`rows` 两处源码。**
>
> **0.2.2-rc.2 起已经是双路径**：`apply()` 同时注册官方 `settings.section.icon`（id `extra-context`，组件 `ExtraContextSectionIcon` 带 `data-dec-section-icon` 标记）与 `settings.action` 的 DOM 补丁。补丁的 `mark()` 每轮检查按钮内是否有官方槽标记，有则撤销本插件补丁；`installNavIconPatch()` 在安装前也先检测官方槽。旧壳层（alpha.2）没有该槽，`inject` 回调不触发、补丁照旧工作。

### 5. 压缩摘要的写作语言必须被拉回用户的额外上下文

**症状（用户实测反馈）**：某次会话被自动压缩后，模型的过程性回复（“Now I'll replace the row rendering…”）连续几个回合变成英文，最终答复仍是中文 + `✅`。用户据此判断“额外上下文在压缩之后不生效了”。

**逐项核对后的真相**（`dsh 技能与 MCP 管理插件` 会话，`~/.dsh/sessions/…/session-c8b57ddd…`）：

| 结论 | 证据 |
|---|---|
| 额外上下文**没有丢** | 压缩事件 `compaction/prune`/`compaction/start` 的替换区间是 `replace(9..3422)`，起点是第一条 user 消息；surface 节点 0（system prompt）受 `assertSystemHeadRewrite` 保护，不在区间内。重放整个会话的 surface 后可确认：压缩后每个请求仍是 `[system(含额外上下文), checkpoint, 最新 user]` |
| 额外上下文**仍在生效** | 压缩后 8 个回合的最终答复**全部**以 `✅` 结尾，而 `✅` 在整个压缩后上下文里只可能来自 system prompt 的额外上下文（摘要正文 0 次、checkpoint 前言 0 次、此后没有子代理完成通知） |
| 变英文的是**过程性回复**，不是最终答复 | 逐回合统计助手文本块：压缩前 turn 1–13 全中文（0 英文）；压缩后 turn 14 起 8/9 为英文，turn 15–19 仍有 1–6 条英文，turn 20 起恢复中文 |
| 直接原因：**摘要本身是英文** | `dsh-compaction-basic` 的 `COMPACTION_INSTRUCTION` 最后写着 `- Write concise English engineering prose.`，并且它是摘要请求里**最后一条 user 消息**；压缩用这一次调用把整段会话换成一个英文 checkpoint，checkpoint 随后成为 system prompt 之后最近的上下文。实测该会话摘要有 0 个中文字符 |

**做法**：在 `llm/stream` 上只对 `purpose === 'compaction'` 的请求，把用户的额外上下文原文**追加**为一条 user 消息（排在 DSH 那条英文指令之后），并写清两件事——摘要沿用额外上下文要求的输出语言、摘要不是给用户的回复（额外上下文里给回复用的装饰不得搬进摘要）。要点：

- 只改 `options.messages`（`summarizeWithLlm()` 新建、未冻结的那个对象），**不写 session**：这条消息只存在于那一次模型请求里，会话记录与界面上都看不到，无需清理逻辑。
- 异常一律吞掉后放行原请求：压缩失败、摘要变差的代价远大于缺一条补充说明。冻结的 `options`、非数组 `messages`、`purpose` 缺失都必须原样放行（`test/host.test.js` 有守卫，注入缺陷必红）。
- 同一份文本此前就在 system prompt 里，这里只是换到更靠后的位置，不制造“新旧两套要求并存”（这正是当年移除 `/context-refresh` 的理由，别把它做回来）。
- 进 `ctx.inject(['llm'])` 而不是顶层 `inject`：`llm` 缺失时整块跳过，section / 设置 / 状态接口照常。

**验证**（见「验证现状」）：桩模型服务下确认真实 DSH 发出去的压缩请求最后一条就是这个补充指令、其它请求不受影响；真实路由 A/B 下确认摘要语言确实由这一行决定（带它 = 中文摘要，去掉它 = 英文摘要）。

## 文件职责

- `lib/rules.js`：纯逻辑（规范化 / 过滤 / 渲染 / 预算）。**不对用户文本做任何改写**——`{{…}}` 由 section 的 `interpolate: false` 原样放行，不再用“把 `{{` 拆成零宽字符”的老 hack。只依赖 Node 内置，可在 `node --test` 下独立验证。分段的形状是 `{ id, enabled, text }`：`label`（分段名称）与 `order` 字段都已随功能移除，规范化只挑已知字段，老数据里的残留键一律丢弃；顺序即数组顺序。
- `lib/index.js`：Cordis 入口。模块作用域导出 `Config`（`enabled` / `segments[{id,enabled,text}]` / `maxBytes`，三者都 `.volatile()`），**并且必须同时挂在 `default` 插件对象上**——loader 的 `unwrapExports()` 在有 default 时返回 default，`runtime.Config` 只从那里读；只写命名导出会让条目拿不到 schema（`entryPresent:false`、动作控件禁用、写入被拒，用户实测反馈，`test/manifest.test.js` 有守卫）→ 版本门 → 装配 section / 状态路由 / **压缩摘要补充指令（`llm/stream`，见实现事实 5）**；`settings.configure({auto:false})` 只声明"本实例自带设置页"。其余导出仅为测试与兼容检查可见。
- `client.js`：单文件 CJS 惰性 bundle（无构建步骤，逻辑分层靠函数分区）。`apply()` 做三件事：取设置条目控制器（`ctx.configForms.get('dsh-extra-context')`，只用于写入）、注入插件样式表、注册两个插槽（`settings.section` id `extra-context` order 100；`settings.action` id `extra-context-nav-icon` order 100，仅作导航图标补丁的挂载点）。**插件设置入口一律排到 DSH 自带分区之后（`order ≥ 100`），别再按“挨着谁放”挑数字**——0.1.5 用的 25 与内置的 `archived-sessions` 正好并列，谁先谁后只能靠注册顺序决胜；约定见根 `AGENTS.md` 的 Slot 章节。客户端**不**做 schema 校验（bundle 里拿不到 schemastery，`dsh-client-ui-settings` 也不导出 `Schema`）；宿主是权威，组件对任何字段都防御性读取。界面上两个开关（动作行右侧的总开关、每行行首的启停）**都用官方 `Switch`**，插件样式只负责定位（`.dec-master{…margin-left:auto}` / `.dec-row-switch{flex:none}`），不给它写尺寸或配色。分段排序有三条入口：行首手柄的 HTML5 拖拽、手柄聚焦后的 ↑/↓、展开后的「上移/下移」（触屏没有 HTML5 拖拽）；三者都改数组顺序并立即提交，拖影用壳层 `useRowDragPreview`（取不到时退化为无预览）。

## 运行期行为

| 入口 | 行为 |
|---|---|
| system prompt | `<name: deployment:extra-context, order: 204, interpolate: false, text: () => renderForPrompt()>`；用户文本里的 `{{…}}` 原样进入 prompt |
| 设置条目 | `dsh-extra-context`（profile 里这一行的 `config` 段）。用户写入走客户端 `configForms.mutate` → `configEditor` 落进 profile patch；宿主读 `config.<字段>.get()`；旧 `settings.yaml.imported` 的 `extra-context:` 段只读兜底（见实现事实 2） |
| 状态路由 | `GET /dsh-extra-context/status`，显式 `auth: 'required'`（0.2.3 起由壳层 Token/Connection 在 handler 前鉴权），handler 仍要求 `x-dsh-extra-context-client: 1` 且同源 |
| 设置页导航图标 | 由 `settings.action` 挂载点 + `patchSettingsNavIcon()` 在设置面板打开期间绘制 `IconContextInjectionOutline16`；面板关闭即回滚成壳层齿轮（见实现事实 4） |
| 压缩摘要请求 | `purpose === 'compaction'` 的 `llm/stream` 请求末尾会多一条 `source.kind = 'plugin'`、`plugin = 'dsh-extra-context'` 的 user 消息（额外上下文原文 + 语言/装饰两条说明）。它只存在于这次模型请求里，**不进会话记录**（见实现事实 5） |

全部副作用都走 `ctx.effect` / ctx 服务的 disposer，`stop` 或卸载后不残留 section、工具与路由。

## 配置与安装

- `package.json`：`engines.dsh` 与 `dshCompatibility.range` 同源（`>=0.3.0-alpha.1 <0.3.1`），另有 `dsh.bundle.patch` + `dsh.client.platform: 'web'` + `dsh.client.inject: ['@deepseek-ai/dsh-client-ui-settings']`（浏览器侧需要 `configForms`）。
- `cordis.patch.yml`：一行 `insert`。**新增插件首次安装必须重启 `dsh web`**——bundle 列表只在启动时读取（`patchReload: live` 只热重载 patch 文件，不重读 bundle 列表）。
- `install.sh` / `uninstall.sh`：兼容性检查（范围外拒绝安装）+ `npm run publish:check` + 官方 `dsh plugin --profile` 管理；卸载保留 profile 配置里的用户数据。

## 发布与安装路线

- 用户路线是官方命令 `dsh plugin --profile web add dsh-extra-context`（卸载用 `remove`）；升级必须显式写版本号（profile 依赖是 caret 范围）；`./install.sh` 只保留为源码 `link:` 开发路线。
- 发布：`npm run publish:check` 是唯一闸门（语法、测试、`scripts/check-pack.js` 的 8 文件白名单），`install.sh` 也必须先跑完整闸门；`.github/workflows/ci.yml` 只验证 Node 20/22，发布由根仓库 `.github/workflows/release.yml` 收到 `dsh-extra-context-v<版本>` tag 后经 npm trusted publishing（OIDC）完成。本包是首个验证 OIDC 自动发布的包。

## 测试与守卫

`test/` 下的护栏不是“断言存在”，而是**注入缺陷后必须失败**（逐条人工验证过）。按主题归纳：

- 写入时机与并发：失焦才写入（改成 `onChange` 直接提交 → 失败）、总开关与每行开关/增删当场提交、`busy` 期间动作控件禁用而输入控件不 `disabled`——这三条规则本身见「已知边界」，这里守的是实现；另有“失败补丁必须留住并能重写”“commit 成功不得回滚在途输入”（用 `hooks.beforeReadback()` 构造窗口，别用“等固定若干微任务”）。
- 组合层优先级：`describe` 无 `user` 键时不得回退 `scope.get()`、`describe` 抛错必须保留组合层、字段级合并而非整体替换。
- 文本口径：section 必须声明 `interpolate: false`、渲染结果不得含零宽空格、客户端预览不得再中和 `{{`、预览必须与宿主 `renderExtraContext()` 同口径（含包裹标记、空内容不包裹）、状态接口的口径与鉴权（删掉 `trustedClientRequest` 校验 → 失败）。
- 界面几何与一致性：图标按钮内容必须同型（回退文本 `'✕'` → 失败）且同尺寸档、规则行字数必须是字符数（回退 `byteLength` → 失败）、计数单位必须是「个字符」（行内退回 `N 字` → 失败，且断言整页不出现裸露的 `N 字`）、预览容器边框足够可见（新增 `border-l1` 规则必须被扫到，只查第一条匹配规则会漏）、客户端 `normalizeSettings` 必须去重、错误边界必须真的接在渲染树上。
- 预览分区（注入缺陷验证过）：卡片必须**恰好两段** `['dec-preview-text','dec-preview-cost']`，把 `.dec-preview-note` 塞回去 → 2 个用例红；「它写在每次对话的最前面，优先于其他说明」必须出现在标题下方的 `.dec-intro-line` 里，从那里删掉 → 1 个用例红（同时守着"卡片里不得再出现这句"）。
- 开关与 `label` 移除（本轮新增的护栏，全部**注入缺陷验证过**）：primitives 桩把 `Switch` 渲染成 `type: 'switch'`，于是"用的是官方组件还是自绘控件"在渲染树上可判定——①去掉 `.dec-master{margin-left:auto}` → 顶部排版用例红；②把总开关/行内开关换回自绘按钮或原生 checkbox → 4 个用例红（含 `dec-check` 残留检测）；③行内开关丢掉 `dec-row-switch` 定位类 → 4 个用例红；④行内开关被按下 `disabled: true` → 「写入进行中不得禁用输入控件」用例红；⑤新增分段时把 `label` 写回去 → 2 个用例红（添加分段的字段清单断言 + 脏数据用例）。另外 `decode`、`buildStatus`、`normalizeSettings` 与真实 schemastery 的 `toJSON()` 各有一条"不得再出现 `label`"的断言。
- 排序（本轮新增，全部注入缺陷验证过）：拖拽重排后提交的 `segments` 顺序必须是 `['b','c','a']`（把 `dropOn` 里的 `moveSegment` 调用删掉 → 1 个用例红）；手柄必须 `draggable` 且声明 `aria-keyshortcuts`（改成 `draggable: false` → 1 个用例红）；方向键/上移下移必须真的交换（把 offset 改成 0 → 1 个用例红）；拖到自己原位不得写设置；只读时手柄不可拖、方向键与移动按钮都不写设置。
- 导航图标补丁：挂载点/CSS 变量/dataset 键**三处同源**（各自写一遍字面量就会静默失效）、0.2.2 sprite 图标必须经 `ICON_SYMBOLS` 还原成自包含 mask（残留 `<use>` 会空白）、必须补 `xmlns`、可回滚（引用计数递减、断开 MutationObserver、重建后补回）、`apply` 必须注册 `settings.action`、样式必须插件级注入（删掉 `apply()` 里的 `installStyles(ctx)` → 单测与 `tools/dsh-icons/verify-nav-icon.js` 的 `stylesInjected/originalIconHidden/maskApplied/squareIconBox` 四项同时失败）、样式表引用计数必须递减而不是清零。

测试基建的两个坑（写在 `test/client.test.js` 顶部，勿简化）：**React 桩必须按组件实例分池**——曾用“全局游标 + 全局数组”，父子组件 hook 槽位互相推挤，同一 `useRef` 位置在不同渲染轮次返回不同对象，看起来像产品缺陷、实际是桩的错；**`useCallback` 桩必须真记忆化**——曾写成 `useCallback(fn) { return fn }`，回调标识每轮变化，`useEffect([flush])` 的清理每轮重跑，“打字过程中不得写设置”的守卫因此恒为真。

`mountPanel(handler, hooks)` 提供三个测试钩子：`holdWrites()`/`releaseWrites()` 把写入挂在“进行中”这一刻以观察 `busy=true` 的真实 DOM；`hooks.afterWrite(writeLog)` 让宿主返回与提交不一致的内容或“落后一拍”的读回值；`hooks.beforeReadback()` 让读回停住不返回。

## 已知边界（含用户实测反馈）

- **改动只影响新开的会话**（历史不可追溯，已实机验证）：同一对话里先问“你现在遵守哪些额外上下文规则” → 改设置（写盘成功、预览同步）→ **不新开对话**再问 → 模型只报旧规则。**与源码推断相反，务必别再按源码改回来**：`dsh-agent-loop` 的 `project()`（`:266`）在 `inHistory === true` 且内容变化时会返回 `surfaceOp: "append"` 的 `system/message`，`buildRequest()` 又用 `session.deriveMessages()` 重建消息列表——只看这条链路会得出“改动会进入进行中的会话”，但实测并不成立。改这条文案前必须先做同样的实机对照。（README 与设置页文案一度被按源码推断改成“下一次请求就生效”，已改回。）
- 曾实现 `/context-refresh`（`agent.inject` 追加 user 消息）来“把新内容刷进旧对话”，**已移除**：这类注入只能追加普通用户消息，会让新旧两套要求并存冲突；语义不明确的功能不如不做。
- 同名 section 会被 agent preset 的 scoped 版本遮蔽（DSH 规则）；本插件不注册 agent 级 section，也不尝试对抗遮蔽。
- `$DSH_HOME/AGENTS.md` 已承担“用户级工作指导”；两者分工只写在 README 的对照表里，设置页刻意不重复技术说明。
- 这段文本每轮都在上下文里（token 成本），故有偏长提醒；软上限只提醒、不阻止任何改动。
- **没有保存动作，也不做“打字即写入”**：输入过程只改本地（`editLocal`），**失焦时提交**（`commitPending`）；显式动作（添加/删除/总开关/每行的启停开关）点了即写；组件卸载时兜底写入未提交的改动。提交串行化（pending + flush）避免并发覆盖，成功不提示，只有写入失败才出现错误与重试。（曾用“输入停顿 600ms 自动写入”，写入触发的重渲染打断输入，已改掉并加回归测试。）
- **输入控件绝不禁用**：写入期间 `busy` 为真，而给已聚焦元素加 `disabled` 会让浏览器强制失焦（表现为“打字一停顿就再也输入不了”）。`textarea` 与每行的启停开关显式 `disabled: false`，`busy` 只用于动作控件（「+ 添加上下文」与总开关）。
- **开关/增删必须当场提交**：这些是明确点击动作（没有“边打边看”的过程），漏提交会表现为“切了像没切”。
- **排序有三条入口，缺一不可**：桌面用行首手柄的 HTML5 拖拽（拖影来自壳层 `useRowDragPreview`，取不到时退化为无预览）；键盘在手柄上按 ↑/↓；触屏用展开后的「上移/下移」——**HTML5 拖拽在移动端不触发**，只做拖拽等于移动端没排序。三者都走 `moveSegment`（数组顺序 = 提示词拼接顺序），放下/点按钮即提交，拖到原位不写设置。`draggable` 只跟 `writable`、不跟 `busy`：写入中禁用会打断进行中的拖拽，且提交本来就会排队。拖拽态与落点高亮只影响界面，展开状态按 id 记录，重排后卡片跟着条目走。
- **两个开关都用官方 `Switch`，不自绘**（用户要求“开关组件在 dsh 中可以直接拿来用”）：动作行里是「总开关」（左侧配一行可见小字，容器 `.dec-master` 用 `margin-left:auto` 贴右），每行行首是启停开关（`.dec-row-switch`）。开关的尺寸、开启态品牌色轨道、圆角拇指、焦点环、过渡全部由壳层组件负责，插件样式**只做定位**（早先的实现是自绘按钮 + `.dec-btn-on` 中性填充，深色主题下还要额外绕开品牌色，已删除）。
- **`label`（分段名称）字段已整体移除**：界面、客户端规范化、`buildStatus` 状态行、宿主规范化与设置 schema 五处都不再认识它。schemastery 对未知键是 **merge 保留**（`object` 非 strict），所以老设置文件里的 `label:` 不会让校验失败，但也**不会**被读进来；两侧规范化只挑 `id/enabled/text`，因此脏数据里的 label 既不出现在界面上，也不会被重新提交回去。改这条时注意别只改一边：`test/client.test.js` 的 `decode`、添加分支与 `test/host.test.js` 的 `normalizeSettings`/`buildStatus`/schema 都有断言。
- **图标按钮两条硬约束**（用户实测反馈，两次都踩过）：①内容必须同型——删除按钮原用文本 `'✕'`、展开按钮用 SVG，class 相同却因基线对齐差 1.5px；现在两者都是 SVG，按钮 `inline-flex` + `align-items:center` 居中、图标 `display:block` 去掉行内盒间隙，**别把图标按钮的内容写成文本字符**（它还会随字体渲染变化）。②同行同档——图标取值走 `iconOf()` 候选链，首项是当前字重档位（`…Medium` 或 `…Regular`），同一行取同一档。曾把两档混搭（`IconCloseOutline16` 配 `IconTriangleRightFill14`），实测删除图标 12×12、箭头 5×8，明显一大一小。本轮加入的拖拽手柄与删除/展开同处一行，因此**三个图标必须同档**；能力解析清单的断言已扩到三个。
- **呈现用字符数、判断用字节数**（用户反馈“字符统计跟我看到的字数不一致”）：UTF-8 一个汉字 3 字节，把字节数标成“字”会大出约 2.7 倍（实测那条 67 字的规则显示成 183）。`characterCount()`（`Intl.Segmenter` 字素簇，emoji/组合字符算一个可见字符）**只用于界面呈现**（规则行「N 个字符」、预览「约 N 个字符 · 约 N tokens」）；`byteLength()`（UTF-8 字节）**只用于预算与上限**（`overBudget` 必须字节口径，宿主上限 `maxBytes` 就是字节，换成字符数会“看着没超、实际已超”）。新增任何“给用户看的体积数字”时先问：这是字节还是字符？
- **计数单位全界面统一为「字符」**（用户反馈：行内写「N 字」、预览写「约 N 个字符」，同一份数字两种叫法）：行内是精确字素计数，不写“约”；“约”只留给预览里的 token 估算。测试同时断言"行内数字 == 实际字符数"与"整页不得出现裸露的 `N 字`"（注入回 `N 字` → 变红）。
- **预览是本地渲染的单一数据源**：`previewText()` 必须与宿主 `renderExtraContext()` 口径一致（含前置说明与前后标记），空内容时**不得**渲染包裹结构；曾让预览在“本地/宿主”两份数据间切换，导致勾选后预览显示旧值（`test/client.test.js` 有跨端一致性断言守着两边固定文字）。
- **压缩摘要的写作语言由 DSH 决定、由本插件拉回**（用户实测反馈，见实现事实 5）：`dsh-compaction-basic` 的最后一条指令固定要求英文摘要，所以压缩后的 checkpoint 默认是英文。插件会把用户的额外上下文原文追加到那次请求的最末尾。副作用要说清：①摘要语言从此跟随额外上下文——**想让它保持英文，把额外上下文里的语言要求去掉即可**；②只影响摘要请求，不改写 DSH 的指令本身；③那条消息不进会话记录。若哪天 DSH 自己也按会话语言写摘要，这段钩子就该删掉。
- **预览卡片只有两段：内容（`.dec-preview-text`）与消耗（`.dec-preview-cost`）**，卡片外只有区块级「预览」标题。位置与优先级的说明（「它写在每次对话的最前面，优先于其他说明」）属于**页面级文案**，写在标题下方的 `.dec-intro-line` 里——用户明确要求从卡片里移出来，别再往卡片里塞第三段（旧的 `.dec-preview-note` 元素与它的样式都已删除，测试有"卡片恰好两段"与"该句只能出现在标题下方的说明里"两条断言守着）。

## 验证现状

```bash
npm run check
npm test
npm run pack:check
```

- 当前测试 81 项，覆盖：版本门/定位/规范化/渲染/预算/装配、客户端组件与样式、写入时机与重试、预览口径、状态路由鉴权、图标对齐与字数口径、拖拽排序（三条入口）、导航图标补丁、样式表注入与引用计数、Windows 装载路径、压缩摘要补充指令。
- 关键守卫：`test/host.test.js` 的版本门/定位/合并优先级；`test/client.test.js` 的渲染/写入/预览/样式；`test/manifest.test.js` 的四处同源与 `Config` 导出。
- 历史逐轮数据与注入缺陷验证见 `docs/compat-log.md` 的 F1 等轮次；真实部署已验证 `/status`、设置分区、写盘、新会话自动带入上下文。
- 导航图标补丁的几何用 `node tools/dsh-icons/verify-nav-icon.js --plugin dsh-extra-context --measure` 离线量；裸 `/plugins/<id>/client.js` 取不到，客户端加载只能看页面现象。
- 两个已知闸门缺口：`npm run check` 的 `bash -n` 依赖 PATH 有 bash；`pack:check` 在 npm 12 的 `--json` 对象输出上本机跑不通（CI ubuntu 不受影响）。

## 排查顺序

1. 页面提示 "Failed to load plugins" → 看 Host 日志里的 `dsh-extra-context:` 前缀告警；常见原因是 schemastery 定位失败或版本门拒绝。
2. 设置页分区不出现 → 确认 profile 的 bundle 列表已包含 `dsh-extra-context`（需重启），且 `@deepseek-ai/dsh-client-ui-settings` 已进 boot graph。
3. **分区在、但「+ 添加上下文」和右侧总开关灰掉点不动（其余控件可点）** → 客户端只按 `disabled: busy || !writable` 禁这两个动作控件（每行的启停开关与 `textarea` 刻意不禁用），所以必然是"宿主没给可写"或"busy 卡住"。查状态接口：`GET /dsh-extra-context/status`（带 `x-dsh-extra-context-client: 1`，浏览器同源请求才过鉴权；命令行 curl 会拿到 401）看 `writable`；`?debug=1` 看 `entryPresent`（条目是否在 `settings.describe()` 里）、`schemaPresent`（`Config` 有没有构造出来）、`legacyPresent`（旧 settings.yaml 段是否在用）。`entryPresent:false` = 条目没有可配置 schema——Windows 上最常见的原因是 schemastery 装载失败（见实现事实 1），也可能是 `settings` 服务缺失（Host 日志有 `dsh-extra-context:` 前缀告警）。
4. 文本没进提示词 → 检查是否 `enabled=false`、分段是否启用且非空、是否有 preset 注册了同名 section。
5. 改了设置但当前会话没变 → **预期行为**（见「已知边界」）。若新开的对话也没变，再查预览里是不是你想要的内容、是否有 preset 注册了同名 section。
6. **压缩之后模型改用英文写过程性回复** → 先看会话记录里 `compaction/summary` 那段摘要的语言。摘要若是英文，说明补充指令没生效：查 Host 日志有没有 `dsh-extra-context:` 的 warn（追加失败会打 `cannot attach the extra context to a compaction request`），再确认 `llm` 服务存在（本钩子进 `ctx.inject(['llm'])`，缺服务时整块跳过）。
