# 变更记录

本文件记录本项目的所有重要变更。

## [0.8.0] - 2026-12-15

### 变更

- **跨到 `0.3.0` 发布线**：兼容线从 `>=0.2.3-alpha.2 <0.2.4` 整体换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。
- 契约复核：`dsh-plugin-manager`、`dsh-app-boot`、`dsh-hmr` 契约未变（`loader.entries()` 与 `entry.fiber` 仍在）；运行时依赖 `@deepseek-ai/dsh-atomic-write` 升到 `~0.3.0-rc.1` 并同步 lockfile。单测 48/48。

## [0.7.0] - 2026-11-26

### 变更

- **跨到 `0.2.3` 发布线**：兼容线从 `>=0.2.2-alpha.2 <0.2.3` 整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`；`0.2.2` 及更早版本留在 `0.6.x`，范围外继续 inert。
- **适配 0.2.3 的路由鉴权**：`connection.requestRejection()` 已删除；status / action 两个路由改为显式 `auth: 'required'`、不再注入 `connection`，鉴权由壳层在 handler 之前完成；插件保留 loopback、同源、固定客户端头与 CSRF 校验。
- 运行时依赖 `@deepseek-ai/dsh-atomic-write` 的范围随发布线升到 `~0.2.3-alpha.2`，`npm install` 已同步 lockfile。
- 契约复核：`writePluginEnabled` / `removeBundle` / `dependencySpec`、`dsh-hmr` 的 profile 重组与清单缓存、`settings.section` 与 `settings.section.icon` 槽均仍在。

## [0.6.0] - 2026-11-12

### 变更

- **导航图标改为官方槽优先（0.2.2-rc.2 双路径）**：同时注册官方 `settings.section.icon`（id `plugin-dev`，组件 `DevSectionIcon` 带 `data-dlp-section-icon` 标记）与 `settings.action` 的 DOM 补丁；补丁每轮 `mark()` 检测官方槽并撤销自身，避免两个图标。旧壳层（alpha.2）没有该槽，补丁照旧兜底。
- 把 `0.2.2-rc.2` 加入逐版本验证清单（四处同源）。

### 验证

- 单测 48/48；`pack:check` 10 个文件。


## [0.5.0] - 2026-11-05

### 变更

- **跨到 `0.2.2` 发布线**：兼容线从 `>=0.2.1-alpha.2 <0.2.2` 整体换成 `>=0.2.2-alpha.2 <0.2.3`，逐版本核对 `0.2.2-alpha.2`；随后在 `0.2.2-rc.1` 上完成同线例行复核（profile 写锁、官方 plugin-manager 的启停语义与 dsh-hmr 的配置监听均未变）。**这条线不再支持 `0.2.1` 及更早的 DSH**，旧线用户请留在 `0.4.x`；范围外保持 inert。
- 运行时依赖 `@deepseek-ai/dsh-atomic-write` 跟到 `~0.2.2-alpha.2`，与宿主使用同一条发布线的写锁实现（该包 `lib/` 与 0.2.1-rc.4 逐字相同）。
- **适配 `0.2.2` 的 sprite 图标壳**：设置导航图标的 mask 优先从 `primitives.ICON_SYMBOLS` 还原自包含 SVG——组件 `outerHTML` 只有 `<use href="#…">`，直接当 mask 会引用一个独立文档里不存在的符号（图标空白）；旧线没有该导出时退回 `outerHTML` 并补 `xmlns`。
- **适配 `0.2.2-alpha.3` 的导航图标包装层**：壳层把 fallback 图标包进 `span.navIcon[aria-hidden=true]`，补丁现在连包装层与内部 svg 一起隐藏，避免「自定义图标 + 齿轮」并排；旧结构的直接 `svg` 规则保留，兼容 alpha.2。
- 把 `0.2.2-rc.1` 加入逐版本验证清单（`package.json` / `lib/profile-manager.js` / `install.sh` / 插件文档四处同源），安装该 prerelease 时不再提示「未逐版本核对」。

## [0.4.2] - 2026-10-20

### 变更

- 把 `0.2.1-rc.2` 加入逐版本验证清单：`dshCompatibility.verifiedVersions`、`lib/profile-manager.js` 的 `VERIFIED_DSH_VERSIONS`、`install.sh` 的 `DSH_VERIFIED_VERSIONS` 与文档四处同源，安装这个 prerelease 时不再打「未逐版本核对」警告。**业务代码与兼容范围（`>=0.2.1-alpha.2 <0.2.2`）均未变**，纯清单与文档同步。

## [0.4.1] - 2026-10-19

### 修复

- **修正设置分区 order 并列**：`SECTION_ORDER` 由 `100` 调到 `110`。此前本包与 `dsh-extra-context` 都用 `100`，构成同一 slot 内的并列——壳层是 `sort((a, b) => a.order - b.order)` 的稳定排序，并列时只能靠注册顺序决胜，属于「同一个 slot 里多个插件不要复用同一档 order」的违反。现在五个插件的分区是 100/110/120/130/140 连续分配（`extra-context` 100 / 本包 110 / `default-tuner` 120 / `mcp-console` 130 / `chat-archive-manager` 140），权威表在根 `AGENTS.md`。**业务代码与全部契约行为未变。**

## [0.4.0] - 2026-10-10

### 变更

- **兼容发布线从 `>=0.2.0-rc.2 <0.2.1` 跨到 `>=0.2.1-alpha.2 <0.2.2`**：本包点名的契约面在 `0.2.1-alpha.2` 的实际安装包里逐项重读，其中三处新结构逐行核对——官方新增的 `dependencySpec()`（把 profile 记录的 `file:`/`link:` 值归一成绝对路径）、`dsh-app-boot` 放宽的运行时替换校验（profile 映射与 `localPackageNames` 允许移除，卸载一个 `link:` 插件终于能进程内生效）、`dsh-hmr` 新增的 `package.json` 缓存失效（非 `node_modules` 的清单变化时清 Node 内部缓存）。官方 `writePluginEnabled`、profile 写锁、`include:<rowId>` 行 id、`reconcileProfilePatches`、`settings.section` 声明、`webServer.register` 与 `requestRejection` 等其余契约逐字相同或语义不变。跨到 `0.2.2` 之前必须重新读取 DSH 源码与实时契约。
- **读侧按官方的 `dependencySpec()` 归一 `link:` 的记录形态**：pnpm 会原样记录 `link:../相对路径` 或 `link:~/…`（实测 pnpm 12.6.0），而管理器此前只按 profile 目录解析相对路径，`~` 形态会被判成「本地链接目标不可用」因而不可管理；现在 `resolveRecordedLocalPath()` 与官方同一套规则（行首 `~` 换 home，再按 profile 目录解析）。
- 运行时依赖 `@deepseek-ai/dsh-atomic-write` 由 `~0.2.0-rc.2` 升到 `~0.2.1-alpha.2`：两版 lib 逐字相同（锁路径与提交语义都没变），升级只是让**写锁与宿主用同一条线的实现**。
- 新增 `scripts/e2e-remove-reinstall.mjs`（`npm run e2e:check`）：隔离宿主上把「用设置页摘除一个 `link:` 插件，再从官方插件页装回来」跑成 24 项断言（manifest / 面板 / boot graph + patch 覆盖项 + 卸载墓碑）。脚本不进发布物。

### 修复

- `scripts/gui-check.mjs` 的 profile patch 断言改用真正的 YAML 解析：空 patch（注释 + `[]`）上追加第一条覆盖项时 `yaml` 会写出流式 YAML `[ { id: x, disabled: true } ]`，逐行正则会把语义完全正确的写入判成失败。已用官方那份 `yaml@2.9.1` 复现，两版输出**逐字相同**，所以这是排版差异、不是与官方的分歧。

## [0.3.0] - 2026-10-01

### 变更

- **兼容发布线从 `>=0.1.7-alpha.1 <0.1.8` 跨到 `>=0.2.0-rc.2 <0.2.1`**：本包点名的每一处契约都在 `0.2.0-rc.2` 的实际安装包里重读确认（profile 写锁的路径/mode/`waitMs`、官方 `writePluginEnabled` 的覆盖项四条语义、`include:<rowId>` 的行 id 方案、`dsh-hmr` 的热重载路径、`settings.section`/`settings.action` 的声明、`requestRejection` 与 `webServer.register`），**业务代码一字未改**。隔离宿主 + 无头 Chrome 上 `npm run verify`（45 项）与 `npm run gui:check`（20 项）全过，并复跑「与官方插件管理并存」的双向启停往返（两边轮流启停同一条，`cordis.patch.yml` 里该行始终只有一条覆盖项）。跨到 `0.2.1` 之前必须重新读取 DSH 源码与实时契约。
- 版本门改为**从常量派生**（照抄已跨线的 `dsh-extra-context`）：`lib/profile-manager.js` 读 `DSH_RELEASE_LINE` + `DSH_RELEASE_FLOOR` + `PRERELEASE_CHANNELS`，`install.sh` 有等价的 shell 版（含 `prerelease_rank()`）。下界是 rc，所以同线内的 `alpha`/`beta`/更小的 `rc` 一律在门外，`0.2.0` 正式版在门内。
- 运行时依赖 `@deepseek-ai/dsh-atomic-write` 由 `~0.1.7-alpha.1` 升到 `~0.2.0-rc.2`：两版逐字相同（锁路径与提交语义都没变），升级只是让**写锁与宿主用同一条线的实现**。
- `test/manifest.test.js` 新增一条同源守卫（`range` ↔ 发布线/下界常量 ↔ `install.sh` 的五个常量），`gui-check.mjs` 修掉一条会在多插件环境里误报的断言。

## [0.2.1] - 2026-09-28

### 变更

- **把 `0.1.7-rc.2` 列入逐版本验证清单**：在该版本上重新核对全部契约后确认无需适配——profile 写锁的路径/锚点/`mode`/`waitMs` 语义、官方 `writePluginEnabled` 的四条覆盖项语义、`include:<rowId>` 的 Loader 行 id 方案、热重载路径与设置分区 order 上限都没有变（`dsh-atomic-write` 只是新增了「持锁进程已退出时接管死锁」）。本版起在 `0.1.7-rc.2` 上运行时不再打「尚未列入逐版本验证清单」的提醒。

## [0.2.0] - 2026-09-23

### 变更

- **定位收敛为「插件开发」**：本包从"本地插件管理器"改为面向插件开发者的开发循环工具，面板正文直接写明只负责 `link:` 挂载的本地源码插件，通用插件管理（安装、更新、全部插件与运行状态）在 DSH 自带的「插件」设置分区里。
- **设置入口从官方插件分区的 tab 改为设置菜单里的独立分区**：注册 `settings.section`（`id: plugin-dev`、`order: 100`、`label: 插件开发`）而不再注册 `settings.plugins.tab`。官方插件分区在 0.1.7 起自带 inventory tab，插件再往里塞 tab 会被读成官方插件管理的第二部分。`package.json#dsh.client.inject` 随之从 `@deepseek-ai/dsh-client-ui-settings-plugins` 换成声明 `settings.section` 的 `@deepseek-ai/dsh-client-ui-settings-general`。
- **新增导航图标 DOM 补丁**：`settings.section` 没有 icon 选项、壳层对未知分区一律回落齿轮，本分区会与官方「插件」撞脸；改为在 `settings.action` 挂载点上用 mask 画出 `IconCodeOutlineMedium`，所有副作用可逆且带引用计数。
- **行内新增 loader 行 id**：Host DTO 重新暴露 `rowIds`，只看行 id 与包名不同、或一个包贡献多行时才渲染，方便直接对照 profile 的 `cordis.patch.yml`。
- **兼容线推进到 `>=0.1.7-alpha.1 <0.1.8`**：`0.1.7-alpha.1` 与 `0.1.7-alpha.2` 列为逐版本验证版本；运行时依赖 `@deepseek-ai/dsh-atomic-write` 同步到 `~0.1.7-alpha.1`。
- **新增 `scripts/gui-check.mjs`（`npm run gui:check`）**：把真机 GUI 验收里可断言的部分自动化（设置菜单 → 分区 → 开关 → profile patch 交叉核对）。脚本不进发布物。

### 修复

- **0.1.7 上插件完全失效**：版本门仍按 `0.1.6` 发布线判定，在 `0.1.7-alpha.2` 上 status 直接返回 `available: false`，面板显示"当前不可用"。版本分类改为按 `0.1.7` 判定并接受 alpha ≥ 1。

## [0.1.7] - 2026-09-20

### 变更

- **设置页控件改用 DSH 官方 primitives**：行开关改用官方 `Switch`，确认弹窗与「重试 / 刷新页面」改用官方 `Button`（取消描边、卸载用官方危险色 token），行徽标改用官方 `Tag`（当前管理器 `outline`、已启用 `success`、已禁用 `quiet`、部分启用 `warning`）；插件不再自带这些控件的外观，弹窗圆角回到官方 `Modal` 的 24px。
- **`install.sh` 的逐版本验证清单与宿主同源**：此前硬编码 `0.1.6-alpha.1`，对 `0.1.6-alpha.2` 的真机安装每次都打「尚未列入逐版本验证清单」的假告警；现在两处共用同一份清单，并由 manifest 测试守卫不漂移。

### 移除

- 不再兼容 `0.1.3` / `0.1.5` 的 `state.json` v1 与 profile patch 受管区块标记：读到旧格式直接以 `invalid-state` fail closed（删掉 `state.json` 即恢复；禁用状态本身只由 profile patch 的覆盖项表达）。启动迁移与标记清理代码一并删除，避免继续替旧文件猜语义。
- Host 侧无人读取的字段与导出：status DTO 的 `hasClient` / `rowIds` / `busy`，`snapshot()` 的 6 个返回字段，`observeLoaderEntryState()` 的 `matched` / `observable`，以及 5 个只在本模块内使用的导出。
- 客户端自绘控件样式 `.dlpm-switch`、`.dlpm-button`、`.dlpm-refresh-action`、`.dlpm-footer`、`.dlpm-badge`（含与基类同色的空规则 `.dlpm-badge.off`），只保留 `.dlpm-tag` 一条布局类。

## [0.1.6] - 2026-09-18

> `0.1.5` 与 DSH `0.1.6-alpha.2` 起自带的插件管理页（侧边栏「插件」）在同一个 profile patch 上各写一份记账，会互相回滚开关状态；本版把写入对齐到官方实现后两者可并存。仍在使用 `0.1.5` 的 profile 请显式升级到本版。

### 变更

- **启停改为写 DSH 官方的行覆盖项**：在 profile 的 `cordis.patch.yml` 写顶层 `- id: <行 id>` + `disabled:` 条目，启用时写显式 `disabled: false`（不再删除条目）。DSH `0.1.6-alpha.2` 起 `dsh-base` 默认启用自带的 `plugin-manager`，侧边栏「插件」页会启停同一批行；对齐后两边读的是同一个状态，能就地接管对方写的条目，不会互相回滚。
- **写入进入官方同一把 profile 写锁**：读—改—提交包在 `withFileLock(<profile>/package.json)` 内（与官方 plugin-manager、`dsh plugin` CLI 串行化），提交改用官方 `writeFileAtomic`；并发修改不再报冲突，而是合并保留。
- **运行时依赖更换**：去掉 `js-yaml`，改用官方同款 `yaml`（Document API 才能保注释地就地改值），并新增 `@deepseek-ai/dsh-atomic-write`（写锁与原子提交）。
- **热生效不再直接操作 Loader**：写完 patch 后由 profile 配置重载（`patchReload: live` / `dsh-hmr`）重组 loader 树，Host 侧只读轮询目标行的 fiber 状态来判断「已生效 / 需要重启」。
- **逐版本验证版本改为 `0.1.6-alpha.2`**：兼容发布线仍是 `>=0.1.6-alpha.1 <0.1.7`，但本版只在 `0.1.6-alpha.2` 上做过真机验证。

### 移除

- 移除 `cordis.patch.yml` 里的受管区块（`# >>> dsh-local-plugin-manager (managed)` 标记与整块重渲染）。旧标记会在启动时一次性清理，区块内的条目原地保留为普通覆盖项，原有禁用状态不丢失。
- 移除 `state.json` 的 `disabled` 字段（schema `1` → `2`）：禁用状态的真源只有 profile patch，避免出现两份会分叉的记账。旧 v1 文件仍可读，会迁移后写成 v2。
- 移除对 Loader 私有接口 `entry.update(...)` 的写入调用，避免与官方 plugin-manager 和 HMR 的重组并发改同一批行。

### 修复

- 卸载成功后的墓碑清理会一并删除该插件遗留的覆盖项；此前若把覆盖项一直留在文件里，插件将来被重新安装时会被这条陈旧覆盖项继续禁用。

## [0.1.5] - 2026-09-17

### 文档

- 文档保持纯中文；`README.md` 收敛为「功能 → 要求 → 安装与卸载 → 启停语义 → 卸载语义 → 安全边界」，只描述当前行为，测试与验证清单移到 `AGENTS.md`。
- 安装入口改为官方命令 `dsh plugin --profile web add/remove dsh-local-plugin-manager`，并补上升级方式（profile 依赖是 caret 范围，需显式写版本号）；`./install.sh` 明确为源码 `link:` 开发路线。
- 明确本插件与安装的关系：装插件仍走官方命令，管理器只管理已装入 profile 的 `link:` 插件。

## [0.1.3] - 2026-09-14

### 新增

- 每行在名称下方显示该插件自己的 `package.json#description`；Host 归一化为有界的一行，客户端最多渲染两行，全文放在 tooltip 里。
- 没有可用说明的插件显示占位「未提供说明」，而不是空行。

### 修复

- 注入的样式表补打 `data-plugin="dsh-local-plugin-manager"`；当元素仍在但内容属于别的 bundle 时重写它，保证热更新后生效的总是当前 bundle 的 CSS。

### 变更

- 各工作区插件的 `description` 字段改写为中文，使列表里的说明是准确的一行摘要。
- 行内改为三段式：名称、带极淡自混底板的说明、弱化的版本与源码路径，并给文案列和行更多纵向空间。

## [0.1.2] - 2026-09-09

### 兼容性

- 在官方新增的 `package.json#engines.dsh` 字段第二次声明 DSH 兼容范围，并在 manifest 测试中守卫同源。
- 在 `0.1.6-alpha.1` 上重新核对 profile manifest、bundle patch、plugin CLI、Loader update、Web 路由认证、client module、主题 token 与 Settings Slot 契约后，兼容线移到 `>=0.1.6-alpha.1 <0.1.7`（`@deepseek-ai/cordis*` 的 loader/include/HMR 版本锁定与 `js-yaml` 行为在该线上未变）。
- 该发布线只把 `0.1.6-alpha.1` 记为逐版本验证版本；同线后续 prerelease 会给出警告，并继续受结构与能力检查保护。
- 此前同样核对后把兼容线移到 `>=0.1.5-alpha.1 <0.1.6`，只把 `0.1.5-alpha.1` 记为逐版本验证版本。

### 修复

- 把 live Loader 热切换限制在 profile 根拥有的完整 `include:<rowId>` 条目上，嵌套 Loader 树里的同名行不再被误切换。

## [0.1.1] - 2026-09-02

### 兼容性

- 用有界的 `0.1.2` 兼容线取代精确 DSH prerelease 门，并记录 alpha.3 与 alpha.4 为逐版本验证版本。
- 本地 status 与 mutation 路由复用 DSH 的浏览器认证。

## [0.1.0] - 2026-09-02

### 新增

- 最初的本地 `link:` bundle 清单、启用/禁用、受保护卸载、设置页 tab 与 profile patch 状态管理。
