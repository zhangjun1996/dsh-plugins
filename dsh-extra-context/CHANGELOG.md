# 变更记录

本文件记录本项目的所有变更。

## [0.8.0] - 2026-12-15

### 变更

- **跨到 `0.3.0` 发布线**：兼容线从 `>=0.2.3-alpha.2 <0.2.4` 整体换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。
- 契约复核：`dsh-system-prompt` 的 `section()`（含 `interpolate:false`）、`settings` 的 `describe/configure`、`llm/stream` waterfall 与 `dsh-compaction-basic` 摘要路径未变；隔离宿主 `/status` 200 `writable:true`、分区与官方槽图标正常。业务代码未改。单测 81/81。

## [0.7.0] - 2026-12-01

### 变更

- **设置页支持拖拽排序**：每条上下文行首新增拖拽手柄，放下即写入——数组顺序就是提示词里的拼接顺序。手柄聚焦后可用 ↑ / ↓ 移动；展开后的「上移/下移」覆盖触屏（HTML5 拖拽在移动端不触发）。
- 拖动时用壳层 `useRowDragPreview` 生成整行拖影（取不到该原语时静默退化为无预览），落点用 2px 品牌色横线标出；拖到原位或自己身上不写设置。顺序提示只在两条及以上时出现。
- 只读时手柄不可拖，方向键与移动按钮都不写设置；`draggable` 只跟可写状态、不跟写入进行中，避免打断已经开始的拖拽。

### 验证

- 单测 81/81（新增四条排序用例；注入「放下不重排 / 手柄不可拖 / 方向键无效」三种缺陷时均有用例变红）。
- 真机 GUI 复核列入交接：`client.js` 改动刷新页面即生效，无需重启 `dsh web`。

## [0.6.0] - 2026-11-26

### 变更

- **跨到 `0.2.3` 发布线**：兼容线从 `>=0.2.2-alpha.2 <0.2.3` 整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`；`0.2.2` 及更早版本留在 `0.5.x`，范围外继续 inert。
- **适配 0.2.3 的路由鉴权**：WebServer 路由默认 `auth: 'required'`，`connection.requestRejection()` 已删除；状态路由改为显式声明 `auth: 'required'`，不再注入 `connection`，鉴权由壳层在 handler 之前完成，保留同源与固定客户端头校验。
- 四处同源声明同步：`package.json`、`lib/index.js`、`install.sh`、插件文档；单测的版本门与清单断言随之更新。

## [0.5.0] - 2026-11-12

### 变更

- **导航图标改为官方槽优先（0.2.2-rc.2 双路径）**：DSH `0.2.2-alpha.3` 起壳层提供 `settings.section.icon` 槽；本包现在同时注册该槽（id `extra-context`，组件带 `data-dec-section-icon` 标记）与 `settings.action` 的 DOM 补丁。补丁的每轮 `mark()` 检测官方槽并撤销自身，官方槽接管后不会出现两个图标；旧壳层（alpha.2）没有该槽，补丁照旧兜底。
- 把 `0.2.2-rc.2` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 文档四处同源）。

### 验证

- 单测 77/77（新增「官方槽接管后不打补丁、并撤销已有补丁」用例；apply 注册断言覆盖三类落点）。


## [0.4.0] - 2026-11-05

### 变更

- **跨到 `0.2.2` 发布线**：兼容线从 `>=0.2.1-alpha.2 <0.2.2` 整体换成 `>=0.2.2-alpha.2 <0.2.3`，逐版本核对 `0.2.2-alpha.2`；随后在 `0.2.2-rc.1` 上完成同线例行复核（system prompt section、settings 投影与压缩摘要钩子的契约未变）。**这条线不再支持 `0.2.1` 及更早的 DSH**，旧线用户请留在 `0.3.x`；范围外保持 inert。
- **适配 `0.2.2` 的 sprite 图标壳**：设置导航图标的 mask 优先从 `primitives.ICON_SYMBOLS` 还原自包含 SVG——组件 `outerHTML` 只有 `<use href="#…">`，直接当 mask 会引用一个独立文档里不存在的符号（图标空白）；旧线没有该导出时退回 `outerHTML` 并补 `xmlns`。
- **适配 `0.2.2-alpha.3` 的导航图标包装层**：壳层把 fallback 图标包进 `span.navIcon[aria-hidden=true]`，补丁现在连包装层与内部 svg 一起隐藏，避免「自定义图标 + 齿轮」并排；旧结构的直接 `svg` 规则保留，兼容 alpha.2。
- 把 `0.2.2-rc.1` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 插件文档四处同源），安装该 prerelease 时不再提示「未逐版本核对」。

## [0.3.1] - 2026-10-20

### 变更

- 把 `0.2.1-rc.2` 加入逐版本验证清单：`dshCompatibility.verifiedVersions`、`lib/index.js` 的 `VERIFIED_DSH_VERSIONS`、`install.sh` 的 `DSH_VERIFIED_VERSIONS` 与文档四处同源，安装这个 prerelease 时不再打「未逐版本核对」警告。**业务代码与兼容范围（`>=0.2.1-alpha.2 <0.2.2`）均未变**，纯清单与文档同步。

## [0.3.0] - 2026-10-10

### 变更

- **跨到 `0.2.1` 发布线**：兼容线从 `>=0.2.0-rc.2 <0.2.1` 整体换成 `>=0.2.1-alpha.2 <0.2.2`，逐版本核对 `0.2.1-alpha.2`。**这条线不再支持 0.2.0 及更早的 DSH**——还在 0.2.0 上的话请留在 0.2.0 版本；插件在范围外保持 inert（不注册 section、不响应状态接口），不会带病运行。
- 版本门由发布线与下界常量派生（`0.2.1` + `alpha.2`）：`0.2.1-alpha.0`/`alpha.1` 与整条 0.2.0 线都判为不支持，`0.2.1` 正式版与更高的 beta/rc 在门内。
- 0.2.1-alpha.2 上的契约面已逐项复核（system prompt section 与 `interpolate: false`、条目 config 与 `.volatile()`、`settings.describe()`、官方 `Switch`、导航图标补丁、`llm/stream` 压缩摘要补充指令、surface 节点 0 保护均逐字相同），**功能本身没有变化**。

## [0.2.0] - 2026-10-01

### 变更

- **跨到 `0.2.0` 发布线**：兼容线从 `>=0.1.7-alpha.1 <0.1.8` 整体换成 `>=0.2.0-rc.2 <0.2.1`，逐版本核对 `0.2.0-rc.2`。**这条线不再支持 0.1.7 及更早的 DSH**——还在 0.1.7 上的话请留在 0.1.7 版本；插件在范围外保持 inert（不注册 section、不响应状态接口），不会带病运行。
- 版本门改为从发布线与下界常量派生：跨线只改常量与清单，判定逻辑不动。下界是 prerelease 时按档位优先级比较，因此 `0.2.0-rc.1`、`0.2.0-beta.*`、`0.2.0-alpha.*` 都判为不支持，`0.2.0` 正式版判为支持。
- 0.2.0-rc.2 上的契约面已逐项复核并实测（含真实模型请求里的 system prompt），**功能本身没有变化**。

## [0.1.7] - 2026-09-28

### 变更

- **逐版本核对推进到 `0.1.7-rc.2`**：按逐包内容比对（`npm pack` 两版后逐文件 diff）确认本插件依赖的面在 `0.1.7-alpha.2 → 0.1.7-rc.2` 之间无破坏性变化——`dsh-settings`、`dsh-config-editor`、`dsh-system-prompt`、`dsh-llm`、`dsh-compaction-basic`、`dsh-client-ui-settings`、`dsh-client-ui-slots`、`dsh-client-store`、`dsh-client-ui-dockkit` 逐字相同；`dsh-client-ui-settings-general` 虽有大改动，但设置页导航仍是 `<nav>` + `navCell` 按钮、`navIcon` 白名单与齿轮回落未变，导航图标补丁继续成立（离线几何验证六项全过）；`Switch` 的 props 与 DOM 不变（rc.2 只改了 CSS 内部）；图标集无删名。`0.1.7-rc.2` 因此进入逐版本验证清单，安装脚本不再对该版本打「尚未逐版本验证」告警。

## [0.1.6] - 2026-09-22

### 变更

- **适配 DSH 0.1.7 的设置模型**：`ctx.settings.register()` 与客户端 `settingsScope` 都已从 DSH 删除，设置改为「profile 条目配置表单」——插件导出 schemastery `Config`（`enabled`/`segments`/`maxBytes` 三个字段声明 `.volatile()`，改设置不重启插件），宿主读 `ctx.config.<字段>.get()` 的实时值并用 `settings.configure({ auto: false })` 表明自己提供设置分区；客户端改用 `ctx.configForms.get('dsh-extra-context')` 的 `mutate` 写入（自带 revision 栅栏与排队）。
- **旧数据只读兜底**：0.1.7 把设置文档换成 profile 配置时按条目 id 迁移，旧 `settings.yaml` 的 `extra-context:` 段名与条目 id `dsh-extra-context` 不同名，因此没被带走。插件现在会从 `$DSH_HOME/settings.yaml.imported` 读那一段作为兜底，**字段级**生效：某个字段一旦在设置页写过就以设置为准，其余字段继续沿用旧值。它只读不写。
- **图标名适配 0.1.7 的改名**（数字档位 → 字重档位：`IconCloseFill14` → `IconCloseFillMedium` 等）：改为按能力取用（`iconOf()` 候选序列），名字消失时退化成不渲染的空组件，不再让整个面板因为一个图标名变化而失效。
- 兼容线移到 `>=0.1.7-alpha.1 <0.1.8`（`0.1.7-alpha.1` 已逐版本核对），四处同源更新，范围外保持 inert。

## [0.1.5] - 2026-09-20

### 修复

- **长会话被自动压缩后，过程性回复改用英文**（用户实测反馈）。核对结论：额外上下文本身既没丢、也仍在生效（压缩后每个回合的最终答复依旧以 `✅` 结尾，而 `✅` 只可能来自 system prompt 的额外上下文）；真正的原因是 DSH 生成压缩摘要的那次调用自带一条固定英文写作要求（`dsh-compaction-basic` 的 `Write concise English engineering prose`），摘要因此是英文，而摘要替换掉整段会话后成了系统提示词之后最近的上下文。
- 新增：对 `purpose === 'compaction'` 的模型请求，把用户额外上下文原文追加到该请求末尾（排在 DSH 那条英文指令之后），并要求摘要沿用额外上下文规定的输出语言、同时不要把给用户回复用的装饰（如结尾标记）搬进摘要。该消息只存在于这一次请求里，不写入会话记录；请求形状或 `options` 异常时一律放行原请求，不影响压缩本身。

## [0.1.4] - 2026-09-19

### 变更

- 开关改用 DSH 自带控件：设置页右上角的「总开关」与每一行行首的启停都由官方 `Switch`（36×20、开启态品牌色轨道、`aria-checked` 驱动配色）承担，插件样式只负责定位（总开关 `margin-left:auto` 贴右，行内开关 `flex:none`）。原先的总开关是自绘按钮、行内是原生勾选框，与新控件相比尺寸、配色、过渡都不一致。
- 「+ 添加规则」改为「+ 添加上下文」；分区内文案统一说「上下文」（空列表提示、预览的偏长提醒、开关的无障碍名）。
- 预览卡片收敛为两段——内容与 token 消耗；「它写在每次对话的最前面，优先于其他说明」上移到设置页标题下方的说明里（那里本来就是讲作用范围与生效时机的地方）。
- 体积与字数一律用「字符」：行内原写「N 字」、预览写「约 N 个字符」，同一个数字两种叫法；现在都是「字符」（行内是精确字素计数，不带「约」）。

### 移除

- 分段的 `label`（名称）字段：界面从来只显示正文摘要，这个字段没有任何入口，所以从客户端规范化、宿主规范化、状态接口与设置 schema 一并删除。老设置文件里残留的 `label:` 会被忽略（schemastery 对未知键是原样保留，插件两侧的规范化只挑 `id/enabled/text`），不会被读进来，也不会被重新提交回去。

### 测试

- 新增与改写的护栏都按"注入缺陷必红"逐条验证过：去掉总开关的 `margin-left:auto`、把开关换回自绘按钮或原生复选框、行内开关被按下 `disabled`、新增分段把 `label` 写回去、预览卡片塞回说明段、把「最前面/优先于其他说明」从标题下方的说明里删掉、行内计数退回「N 字」——各自都能让对应用例变红。

### 文档

- `AGENTS.md` 记录官方 `Switch` 的取值与渲染契约、开关的定位类、`label` 移除涉及的五处、预览分区的两段结构、计数单位的统一口径，以及上面那批注入验证结果。

## [0.1.3] - 2026-09-19

### 修复

- Windows 上设置页的「+ 添加规则」与「已开启/已关闭」按钮永久灰掉、点不动：`require.resolve` 拿到的 schemastery 绝对路径被直接交给 `import()`，Windows 会把 `C:` 当成 URL 协议并抛 `ERR_UNSUPPORTED_ESM_URL_SCHEME`；异常被兜底吞掉后 schema 变成 null，settings 命名空间静默不注册，状态接口回报 `writable: false`，而客户端只用 `busy || !writable` 禁用这两个动作按钮（输入框与勾选框刻意不禁用，所以看起来"只有这两个按钮坏了"）。改为经 `pathToFileURL()` 转成 file URL 后再动态 import；macOS/Linux 上两种写法解析到同一个文件，行为不变。

### 测试

- 新增护栏：以伪 DSH 根 + 桩 schemastery 走完整 `applyCompatibleRuntime`，装载失败时 settings 命名空间不会注册；manifest 用例断言宿主必须写成 `await import(pathToFileURL(resolved).href)`。
- 修掉 Windows 上失效或假失败的用例：DSH 安装探测补 `where` 分支（原先只跑 POSIX 的 `command -v dsh`，导致"真实 schemastery 全链路"用例在 Windows 上被整体跳过，这个缺陷因此漏网）、伪造 DSH 根的目录软链改用 `junction`（`symlink(..., 'dir')` 需要开发者模式）、入口定位断言改为比较 realpath 之后的根、`cordis.patch.yml` 比较前归一化 CRLF。

### 文档

- `AGENTS.md` 记录 schemastery 装载的 file URL 契约、Windows 独有的失败面，以及"设置页分区在、但动作按钮灰掉"的排查顺序。

## [0.1.2] - 2026-09-17

### 移除

- 设置页底部的构建标识行（渲染成 `dsh-extra-context · <日期.序号>`）及配套的 `CLIENT_BUILD` 常量、`.dec-version` 样式、测试出口与「页面必须显示构建版本」用例一并删除：它只是开发期核对刷新是否生效的痕迹，不是产品功能。
- 删除「模型笔记」功能：`extra_context_notes` 工具（含 read/append/clear 与 4096 字节上限）、设置里的 `notes` 字段、`appendNote`/`NOTES_MAX_BYTES` 纯函数、客户端备注输入框，以及只服务它的测试。该功能需要手改 profile 插件行的 `config: { notes: true }` 才会出现，从未在任何部署启用过，留着只是文档里的悬空承诺。`config.notes` 现在是无效配置项；老配置里残留的 `notes` 字段会被忽略（schemastery 会原样保留未知键，但插件两侧的规范化都会丢弃它），既不注入提示词也不出现在预览里，规则本身不受影响。

### 文档

- 全部文档改为纯中文，不再维护中英双语；`README.md` 收敛为「它解决什么问题 → 功能 → 什么时候生效 → 与其它机制的分工 → 安装与卸载 → 使用 → 限制」，只描述当前行为。
- 安装入口改为官方命令 `dsh plugin --profile web add/remove dsh-extra-context`，并补上升级方式（profile 依赖是 caret 范围，需显式写版本号）；`./install.sh` 明确为源码 `link:` 开发路线。
- README 移出实机对照证据与开发命令（前者属技术结论、后者属维护者视角），统一留在 `AGENTS.md`。

## [0.1.1] - 2026-09-16

首个公开发布到公共 npm registry 的版本。

### 变更

- 发布链路改用 GitHub Actions 的 OIDC 可信发布（trusted publishing），不再依赖长期 npm token。

## [0.1.0] - 本地候选

### 兼容性

- 在官方新增的 `package.json#engines.dsh` 字段第二次声明 DSH 兼容范围，并在 manifest 测试中守卫同源。
- 针对 DSH `0.1.6-alpha.1` 重新核对 Host 与客户端契约：`systemPrompt.section`（只新增可选的 `interpolate` 标志）、`SECTION_ORDERS`、`settings.register`/`describe`（可选 `user` 键）、`tools.register`、schemastery 定位路径（仍是 `node_modules/@deepseek-ai/schemastery@3.18.2`）、`webServer.register` 与客户端 `settingsScope.bind` 契约均未变化。兼容线移到 `>=0.1.6-alpha.1 <0.1.7`。
- 核对 DSH `0.1.5-alpha.1` 源码契约（`dsh-system-prompt`、`dsh-settings`、`dsh-tools`、`dsh-agent-loop`）后声明兼容线 `>=0.1.5-alpha.1 <0.1.6`。
- 针对实际部署的 `0.1.5-rc.2` 复核同一批契约，并把它加入逐版本验证清单。

### 修复

- 打开设置面板时立刻显示专用导航图标：样式表原先由 section 组件注入，而壳层是懒渲染（`only: active`），导航补丁却挂在 `settings.action`（面板一打开就渲染），于是补丁先于 CSS 存在。样式表改由 `apply()` 注入（插件级、引用计数、跨 HMR 复用、最后一个引用释放时移除），浏览器夹具也不再替插件注入 CSS（正是那个捷径掩盖了这个缺陷）。

### 变更

- 设置导航项绘制自己的图标（`IconContextInjectionOutline16`），不再回落壳层的齿轮：`settings.section` 没有 `icon` 选项，壳层只白名单四个官方 id，因此图标来自经 `settings.action` 挂载的可逆 DOM 补丁（隐藏原 svg、用 `::before` + `mask`、`currentColor` 跟随壳层主题；所有状态引用计数，卸载时回滚）。
- 改用官方的 `PromptSection.interpolate: false`（DSH 0.1.6 新增），不再把 `{{` 改写成零宽字符形式：用户文本原样进入提示词，护栏也改为断言该标志被声明。

### 新增

- 进程级 system prompt section（`deployment:extra-context`，order 204），通过全局注册层覆盖每个会话、子代理与 workflow 子步骤。
- 分段规则模型（启用开关、文本、按数组顺序），逐段做空白/启用过滤，并支持把模型私有笔记渲染进同一个 section。
- 设置 →「额外上下文」页面：增删/启停规则、与注入文本一致的本地预览、消耗提示与生效时机说明。
- 通过 `extra-context` settings 命名空间写入 `$DSH_HOME/settings.yaml`，热生效、无需重启。
- `extra_context_notes` 工具，用于模型维护长期笔记，上限 4096 字节。
- 优雅降级：没有 settings 服务时仍按组合层值对当前进程生效；schema 加载失败时只不注册 settings 命名空间，不阻断启动。
- 只在失焦时写入：输入过程只改本地，显式动作（勾选/增删）立即写入；写入失败会保留失败内容并给出可重试的错误提示。
- 笔记默认关闭（`notes: true` 才注册）；关闭时遗留笔记既不会被注入，也不会出现在预览里。
