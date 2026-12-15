# 变更记录

本文件记录本项目的所有重要变更。

## [0.8.0] - 2026-12-15

### 变更

- **跨到 `0.3.0` 发布线**：兼容线从 `>=0.2.3-alpha.2 <0.2.4` 整体换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。
- 契约复核：`[data-conversation-scroll]`、`[data-composer-seat]`、`data-chat-anchor-key`、`aside[data-session-panel]`、`shell.overlay` 与 `--dsh-chat-flow-gap`（4/12/16）未变；业务代码未改。单测 34/34。

## [0.7.0] - 2026-12-01

### 新增

- 设置 → 通用新增「吸顶用户气泡」总开关（默认开启）：关闭后不渲染固定副本，也不注册滚动、尺寸、字体与 DOM 监听，重新打开后按当前滚动位置恢复。
- 偏好写入 `localStorage['dsh-sticky-user-bubble.enabled']`，刷新后保持，并通过 `storage` 事件在同一浏览器的多个标签页之间同步；localStorage 不可用或写入被拒时保留内存值。
- 设置行使用官方 `Switch`（`@deepseek-ai/dsh-client-ui-primitives`），行样式复刻通用设置行，`order: 120` 排在 DSH 自带行与 dsh-auto-load-history 之后。
- `package.json#dsh.client.inject` 补 `@deepseek-ai/dsh-client-locale` 与 `@deepseek-ai/dsh-client-ui-settings-general`。

### 文档与测试

- 单测新增偏好解析/存储、设置行注册与 `Switch` 交互、样式标签、关闭态完全不渲染/不监听等 4 条用例，共 34 项。
- README/AGENTS/PUBLISHING 同步开关位置、关闭语义、跨标签同步与设置行依赖。

## [0.6.0] - 2026-11-26

### 新增

- **与 DSH 0.2.3 的「会话面板」共存**：面板在窄窗口下以 `overlay` 形态浮在正文右上（会话内容层），本插件的副本在 `shell.overlay`（frame 层），原本会盖住面板。现在副本检测 `[data-session-panel]`：与面板自然矩形相交时先左移到面板左侧（保留 8px 间隙，且不越出 `[data-chat-flow]` 左边界），正文列放不下时隐藏副本；面板关闭或移开后自动恢复。停靠在正文右侧的 `docked` 形态不触发让位。
- host 新增诊断属性 `data-dsh-sticky-user-bubble-occlusion`（`shifted` / `hidden`，无遮挡时移除）；`data-dsh-sticky-user-bubble-state` 的 `ready` 语义不变。
- 面板进入/退场动画期间按帧跟踪面板矩形，让位位置跟到最终值，不在动画中途停住。

### 变更

- 副本的 `visibility` 由最后的遮挡判定决定（渲染时先设为可见，再按面板结果覆盖），其余出现阈值、让位清距、展开上限与跳回行为不变。

### 文档与测试

- 单测新增「重叠时左移」与「空间不足隐藏」两条用例（含面板关闭后的恢复），共 30 项。
- `AGENTS.md` 记录 `[data-session-panel]` 契约与 0.2.3-alpha.2 实测数据（1512 dock 不误伤 / 1180 overlay 左移 / 900 隐藏 / 四档滚动位置稳定）。

## [0.5.0] - 2026-11-26

### 变更

- **跨到 `0.2.3` 发布线**：兼容线从 `>=0.2.2-alpha.2 <0.2.3` 整体换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`；`0.2.2` 及更早版本留在 `0.4.x`，范围外继续 inert。
- 静态契约复核：`[data-conversation-scroll]`、`[data-chat-flow]`、行标记、`[data-composer-seat]`、`shell.overlay`、`uiConversation`、`retainedBy` 与 `data-ref-chip` 均仍在；业务代码未改。
- **未重跑六项几何量测**（需要长会话真机）；下一次 GUI 验收需覆盖出现阈值、让位清距、裁剪、三行折叠、展开上限与跳回。

## [0.4.0] - 2026-11-05

### 变更

- **跨到 `0.2.2` 发布线**：兼容线从 `>=0.2.1-alpha.2 <0.2.2` 整体换成 `>=0.2.2-alpha.2 <0.2.3`，逐版本核对 `0.2.2-alpha.2`；随后在 `0.2.2-rc.1` 上完成同线例行复核（`[data-conversation-scroll]` / `[data-chat-flow]` / `data-chat-anchor-key` / `[data-composer-seat]` / `data-ref-chip` 的出现次数与 alpha.2 完全相同，chat 侧只有菜单浮层的 CSS 变化）。**这条线不再支持 `0.2.1` 及更早的 DSH**，旧线用户请留在 `0.3.x`；范围外保持 inert。
- 把 `0.2.2-rc.1` 加入逐版本验证清单（`package.json` / `lib/index.js` / `install.sh` / 插件文档四处同源），安装该 prerelease 时不再提示「未逐版本核对」。
- **业务代码一字未改**：本版只有兼容线、验证清单与文档同步。

## [0.3.1] - 2026-10-19

### 变更

- **把 `0.2.1-rc.2` 加进逐版本验证清单**（`package.json` / `lib/index.js` / `install.sh` 三处同源）：该版本已在隔离宿主 + 无头 Chrome 155 上按**四档视口（320×568 / 390×844 / 900×900 / 1024×768）× 两种场景（多附件气泡 / `@` 引用 token 气泡）**完成六个几何常量的复核，数值与 `0.2.1-alpha.2` 逐数一致（抖动 0）。`verified` 只影响启动时那条「未逐条核对」的日志，不影响功能；`supported` 判定与兼容范围完全不变。
- 顺带复核 `0.2.1-rc.2` 的用户文本投影重构（`projectUserText` 被删除，改走 `conversation.user.text` 链式槽位）：React 槽位不产生 DOM 盒，`Sixlwa_userRow > [userStack, actions]` 结构与 `data-ref-chip` + `title` 全部不变，clone 里原样保留 chip 与原文。**业务代码一字未改。**

### 文档

- `AGENTS.md` 增加 `0.2.1-rc.2` 的四档视口量测记录与三条注入会话的踩坑结论。

## [0.3.0] - 2026-10-10

### 变更

- **跨到 `0.2.1` 发布线**：兼容线从 `>=0.2.0-rc.2 <0.2.1` 整体换成 `>=0.2.1-alpha.2 <0.2.2`，逐版本核对 `0.2.1-alpha.2`。**这条线不再支持 `0.2.0` 及更早的 DSH**——还在旧线上请留在 `0.2.0` 版本的本插件；范围外插件的 Host 半体保持 inert。
- 在隔离宿主 + 无头 Chrome 155 上重新量测六个几何常量（出现阈值、让位清距、`clip-path`、三行折叠、展开上限随卡片收紧、composer 限高）与跳回：**数值与 `0.2.0` 线全线一致**，**业务代码一字未改**。上游 `dsh-client-ui-chat` 的 11.5k 行 diff 逐行分类为「位置搬移 + 4 处无值级几何变化的 CSS 改动 + opt-in 折行动画」，插件读的全部 `data-*` 标记与计数未变。
- 记录两条 `0.2.1` 的新结构（对插件无破坏）：行容器多了一层 `[data-slot="conversation.chat.flow"]`（`readingInset` 仍取 `.EvIC1a_scroll` 的 16px）；新增 `[data-chat-turn-spacer]` 与只在 turn 运行中/刚结束时启用的折行动画——折叠期间存在 ≤240ms 的陈旧让位窗口，已列入升级观察项。

### 文档

- `AGENTS.md` 增加 `0.2.0-rc.2 → 0.2.1-alpha.2` 的逐项核对结果、两条新结构与新的半离线量测记录；`README.md` 的要求一节改成 `0.2.1` 线；`PUBLISHING.md` 的示例版本同步。

## [0.2.0] - 2026-10-01

### 变更

- **跨到 `0.2.0` 发布线**：兼容线从 `>=0.1.7-alpha.1 <0.1.8` 整体换成 `>=0.2.0-rc.2 <0.2.1`，逐版本核对 `0.2.0-rc.2`。**这条线不再支持 0.1.7 及更早的 DSH**——还在 0.1.7 上请留在 0.1.7 版本；范围外插件的 Host 半体保持 inert。
- 版本门改为从发布线与下界常量派生（`DSH_RELEASE_LINE` / `DSH_RELEASE_FLOOR` / `PRERELEASE_CHANNELS`，`install.sh` 有等价的 shell 版）：下界是 prerelease 时按档位优先级比较，`0.2.0-rc.1`、`0.2.0-beta.*`、`0.2.0-alpha.*` 都判为不支持，`0.2.0` 正式版判为支持。跨线只改常量与清单，判定逻辑不动。
- 在隔离宿主 + 无头 Chrome 上逐条重测六个几何常量（出现阈值、让位清距、`clip-path`、三行折叠、展开上限、composer 限高），并在活 DOM 上复核行标记与内层 16px padding：**数值与 0.1.7 全线一致**，**业务代码一字未改**。本线唯一与几何有关的核心变化是默认 flow gap 由 16px 降到 6px，让位清距改由插件自己的 `MIN_PUSH_GAP` 兜底，行为不变。
- 记录一条实测结论：DSH 的版本门只作用于 Host 半体，纯客户端插件的 client bundle 照旧进启动图并在浏览器里运行。

### 文档

- `AGENTS.md` 增加 `0.1.7-rc.2 → 0.2.0-rc.2` 的逐项核对结果、两条差异与新的半离线量测记录；`README.md` 的要求一节改成 `0.2.0` 线；`PUBLISHING.md` 的示例版本同步。

## [0.1.7] - 2026-09-28

### 变更

- **`0.1.7-rc.2` 加入逐版本验证清单**（兼容范围仍是 `>=0.1.7-alpha.1 <0.1.8`）：`package.json`、`engines.dsh` 同源的 `install.sh` 版本门与 `lib/index.js` 四处同步，安装器不再对 rc.2 打印「尚未逐版本验证」警告。
- 在隔离宿主 + 无头 Chromium 上量测几何契约后确认 rc.2 无需适配代码：出现阈值等于 scrollport 裁剪边（与阅读线仍差内层 16px padding）、让位时与下一张卡片的清距恒为消息间距 16px、三行折叠高 = 3 × 行高 + 上下 padding、hover 展开的上限随卡片逼近收敛且不越过 composer。rc.2 给聊天根新增的 `overflow:visible clip` 不改变可见性判定，测试里补了一条 `overflow-y: clip` 祖先的回归用例。

### 文档

- `AGENTS.md` 增加 `0.1.7-alpha.1 → 0.1.7-rc.2` 的逐项核对结果与半离线量测记录；`README.md` 的要求一节写明 rc.2 已验证。

## [0.1.6] - 2026-09-22

### 变更

- **兼容线移到 `>=0.1.7-alpha.1 <0.1.8`**（`0.1.7-alpha.1` 已逐版本核对）：`package.json`、`engines.dsh`、`install.sh` 版本门与 `lib/index.js` 四处同源更新，上一发布线（`0.1.6-*`）上的旧版本继续服务旧线，范围外保持 inert。
- 逐项复核 0.1.7 的契约后确认无需改实现：`ChatSnapshot` 骨架（`order`/`nodes.get(key)`/`locations`/`navigation`/`timeline`/`legacy`）、节点种类 `user`/`steering`、聊天行标记（`data-chat-flow`、`data-chat-flow-key`、`data-chat-flow-kind`、`data-chat-anchor-key`，另新增 `data-chat-node-key`/`data-chat-group-part`）、`[data-conversation-scroll]` 的 scrollport 与内层 16px padding、`[data-composer-seat]`、`shell.overlay`（`z-index:20; pointer-events:none`）、`retainedBy.mainView` 与 `uiConversation.binding(id).target('chat')` 均未变化；`data-ref-chip` + `title` 仍在 primitives 里渲染。

## [0.1.5] - 2026-09-18

### 修复

- 修复 DSH `0.1.6-alpha.2` 上固定气泡完全不出现：客户端会话列表快照在这一版移除了 `current` 单元格（导航改由视图持有关系表达），插件原先直接读它取当前会话，于是永远拿不到会话身份、状态停在 `inactive-snapshot`。现在先读 `current`（`0.1.6-alpha.1` 及更早），取不到时按壳层自己的算法用 `byId` 的 `retainedBy.mainView` 持有计数解析当前会话，两个版本共用一份实现。

### 变更

- 逐版本验证版本更新为 `0.1.6-alpha.2`（兼容范围仍是 `>=0.1.6-alpha.1 <0.1.7`）；`0.1.6-alpha.2` 上已重新核对 Chat target、`ChatSnapshot.order`/`nodes`、聊天行标记、`[data-conversation-scroll]`、`[data-composer-seat]` 与几何契约，未再发现其它漂移。

## [0.1.4] - 2026-09-17

### 文档

- 全部文档改为纯中文，不再维护中英双语；`README.md` 收敛为「功能 → 要求 → 安装与卸载 → 已知边界」，只描述当前行为，实现结构与开发检查命令移到 `AGENTS.md`。
- 安装入口改为官方命令 `dsh plugin --profile web add/remove dsh-sticky-user-bubble`，并补上升级方式（profile 依赖是 caret 范围，需显式写版本号）；`./install.sh` 明确为源码 `link:` 开发路线。
- 要求一节里的兼容范围更正为 `>=0.1.6-alpha.1 <0.1.7`（此前文档仍写着旧的 `0.1.5` 发布线，与 manifest 不一致）。

## [0.1.3] - 2026-09-17

首个公开发布到 npm registry 的版本。

### 兼容性

- 在官方新增的 `package.json#engines.dsh` 字段第二次声明 DSH 兼容范围，并在 manifest 测试中守卫同源。
- 针对 DSH `0.1.6-alpha.1` 重新核对 Session/Chat 快照、Slot、核心 DOM 标记与几何契约：聊天行标记（`data-chat-flow`、`data-chat-anchor-key`/`-flow-key`/`-flow-kind`）、`.EvIC1a_*` flow CSS、`[data-conversation-scroll]`、`[data-composer-seat]` 都由未变代码产出；唯一新增的 DOM 形态是 `@`/slash 引用 chip 在可点击时渲染成 `<button>`，而克隆本就把它中和（清除 `tabindex` 并把复制元素的 `tabIndex` 置为 `-1`）。兼容线移到 `>=0.1.6-alpha.1 <0.1.7`，`0.1.6-alpha.1` 逐版本验证。
- 针对 DSH `0.1.5-alpha.1` 核对 Session、Chat、Slot、client module 与 DOM 契约后，兼容线曾收窄为 `>=0.1.5-alpha.1 <0.1.6`。

### 新增

- 可用时优先使用显式的 user-bubble 标记，否则联合权威消息文本、paint、padding 与几何来识别源气泡。
- 用一个合并后的测量调度器观察当前源气泡、其到 scrollport 的有界祖先链、主题属性、样式表节点、字体加载、visual viewport 与会话几何。
- 在克隆 host 上记录非视觉的兼容状态，并对已断开、测量无效、不支持的根布局与几何不匹配 fail closed。

### 变更

- 把顶部位置让给下一条用户卡片而不是盖住它：卡片前沿进入 flow 间距后副本随之上移、保留该间距、在 scrollport 边缘被裁切，卡片到达阅读线时副本已消失。
- 用下一条用户卡片上方的可用空间限制 hover/focus 展开：长消息停在该卡片预留的间距处，超出部分内部滚动；没有空间时保持折叠，卡片逼近时即使已展开也会实时收紧。
- 按真实宽度测量未截断的克隆内容，使源气泡固定的 `height`/`min-height` 不再决定三行截断或展开高度。
- 能拿到实际行框时使用行框，浏览器不提供行矩形时才退回 computed line-height。
- 向克隆后代复制有边界的 computed 文本与视觉样式，让依赖祖先选择器的样式在移入 `shell.overlay` 后更可靠地保留。
- 极长的展开气泡按可用对话视口限高，并允许内部滚动。

### 修复

- 修掉会话流式生成时的折叠/展开闪断：回答的每个 token 都会改变 flow 尺寸，此前会重建克隆并让新副本先折叠、等浏览器重算 hover 后才重新展开。现在布局 resize 走普通比较路径而不强制重建，hover/focus 意图保存在 effect 级 ref 中，由重建后的副本继承（键盘触发的展开还会恢复焦点）。
- 展开高度改为受 composer 限制而不只是 scrollport：composer 是 scrollport **内部**底部的 sticky 元素，展开的长消息此前会压住输入卡片与底部状态栏；`availableHeight` 现在止于 `[data-composer-seat]` 顶部再减 16px（找不到该座位时退回视口限高）。
- 把限高后的内部滚动从气泡 root 移到内容 wrapper：滚动条此前压在气泡圆角边框上且使用全局亮度的滑块，现在落在气泡 padding 内、使用 DSH 的卡片内暗色滑块（`l2`，与 composer 卡片一致），并且 wrapper 只在真正拥有滚动条时才接收指针事件。
- 固定副本的可见性改为以气泡真实绘制边界为准，而不是阅读线：此前与 `scrollport.top + readingInset` 比较，而在已核对布局里两者相差 16px，导致原气泡底部内边距与圆角仍完全可见时副本就出现了；现在等气泡底部离开 scrollport 裁剪边（并被任何裁剪或独立滚动祖先的 padding box 收窄）才出现。
- 固定包含 `@`/slash token 的用户消息：核心渲染器把 token 投影成只显示最后一段路径的引用 chip，导致渲染文本与快照原文不一致、该行此前 fail closed 成 `bubble-not-found`；现在会先按每个 chip 的 `title` 重建气泡文本再比较。
- 通过 `uiConversation.binding(id).target('chat')` 读取已核对的 DSH Chat target，不再假设生命周期快照里仍有 `chat`。
- 已核对的 DSH 行不再带旧版 `data-time-hover-root` 时，直接在权威用户行内搜索；旧 bundle 的 marker 路径保留。
- 从 document observer 中过滤克隆 host 自身的变更，避免兼容性刷新造成自触发的渲染循环。

## [0.1.1]

### 新增

- 固定气泡可点击、可用键盘激活，点击后滚动回对应的原始用户或 steering 消息。
- 长固定气泡限制三行并以省略号截断，鼠标悬停或键盘聚焦时显示完整内容。

### 修复

- 把行截断应用在无 padding 的内层 wrapper 上，避免 Chromium 在气泡底部内边距里露出第四行的一部分。

## [0.1.0]

### 新增

- 当原始气泡已滚出阅读边缘后，在 DSH Web 对话顶部固定当前用户或 steering 消息气泡。
- 用实时的会话/Chat 快照解析消息文本，用核心对话 data 属性定位渲染行。
- 复用已渲染气泡的测量几何与 computed 视觉样式，使副本在不同宽度与主题下跟随原生气泡。
- 预期聊天标记缺失或找不到可测量的文本气泡时 fail closed。
- 卸载时清理 Slot 注册、滚动监听、observer、已排期的帧与会话订阅。
- 增加官方 profile 元数据、本地 link 安装、发布检查与 Node 20/22 兼容的测试。

### 修复

- 把测得的 DOMRect 尺寸按 border-box 总量解释，避免克隆气泡重复加上原生 content-box 的 padding。
