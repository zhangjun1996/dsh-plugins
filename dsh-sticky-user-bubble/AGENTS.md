# dsh-sticky-user-bubble 技术说明

## 边界

纯客户端 DSH 插件。功能全在浏览器侧；Host 半体不提供业务能力，只做 DSH 版本门（从 CLI entry 定位 `@deepseek-ai/dsh` package.json，范围外保持 inert），不能添加路由、改写会话或改写 Workspace。唯一的持久化是浏览器 `localStorage` 里的启用偏好（Host 侧不落盘）。客户端注册 `shell.overlay` 的新增 entry 与设置 → 通用的一行开关，不替换核心会话视图、`conversation.session`、消息 renderer 或现有 overlay occupant。

正式包名与 Slot ID 都是 `dsh-sticky-user-bubble`；早期动态原型 `sticky-1` 仅用于演示，不是正式包的依赖。

**版本门只盖得住 Host 半体，盖不住浏览器半体**：`dsh-client-modules` 的启动图是按 profile 的 bundle 列表逐个读 `package.json#dsh.client` 拼出来的（`processOne()` 只过滤「有没有 fiber / 是否 `disabled`」，**不看 `apply()` 是否真的注册了东西**），所以 Host 半体走 inert 分支时客户端 bundle 照样进 `window.__DSH_BOOT__` 并运行。2026-10-01 用隔离副本实测：把 Host 半体换成「一律 `supported:false` + 只打警告」的桩后，页面里 `[data-dsh-sticky-user-bubble-layer]`/`-host`/clone 依然存在、`state=ready`。**因此「范围外保持 inert（零副作用）」这条工作区规则对本插件只覆盖 Host 半体**；范围外真正的兜底是客户端自己的能力检查（找不到核心标记就 fail closed 隐藏），以及用户必须先从 profile 里移除本插件。

## Client 服务与 Slot

- `inject: ['slots', 'sessions', 'uiConversation', 'locale']` 是客户端插件对象的硬依赖声明；`locale` 只用于设置行文案。`package.json#dsh.client.inject` 因此列 locale、chat 与 settings-general 三个包。
- UI 注册：`ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'dsh-sticky-user-bubble', order: 0 }, ...))`。
- `shell.overlay` 是 root-scoped frame-wide additive layer；插件自己的 layer/host 保持 `pointer-events: none`，只有当前固定气泡用 `pointer-events: auto`，不会阻塞会话其余区域。
- root Slot 只有 `useSessions`，没有 `useSession`：组件用 `useSessions(currentSessionIdOf)` 取当前会话 id，再经 `ctx.sessions.binding(currentId).session` 读生命周期快照、经 `ctx.uiConversation.binding(currentId).target('chat')` 读 Chat 目标；两个 observable 都经稳定闭包包装后无条件调用 `React.useSyncExternalStore`。
- **当前会话 id 的取法是跨 alpha 的双路径**（`currentSessionIdOf`）：`0.1.6-alpha.1` 的 `SessionListState` 有 `current: SessionId | undefined`；`0.1.6-alpha.2` 删掉了它（连同 `currentAddress`），导航改由视图持有关系表达，壳层自己的取法是 `Object.values(state.byId).find(session => (session.retainedBy.mainView ?? 0) > 0)?.id`（`dsh-client-ui-layout` 的 `DocumentTitle`、`dsh-client-ui-cordis` 的当前会话行、`dsh-client-ui-settings-general` 都这么写）。插件按 `current` → `retainedBy.mainView` 的顺序解析，两者都取不到时返回 `undefined`、组件保持 inert。**别再写回单一来源**：alpha.2 上只会得到 `undefined`，表现为状态永远停在 `inactive-snapshot`、气泡一次都不显示（本轮实测踩到）。
- `package.json#dsh.client.inject` 必须包含 `@deepseek-ai/dsh-client-ui-chat`，确保 Chat target/node definitions 与当前 bundle 一起可用。

## 偏好与设置行（0.7.0）

- 开关落在设置 → 通用：`settings.general.item`（list / root）注册 `id: dsh-sticky-user-bubble/preference`、`order: 120`、`locale: dsh-sticky-user-bubble`。插件行一律 ≥ 100（内置 current-version 已是 100，auto-load-history 占 110），不要插进内置行之间。
- 控件是官方 `@deepseek-ai/dsh-client-ui-primitives` 的 `Switch`（36×20、`aria-checked` 驱动配色）；行样式复刻通用行 `.dshsub_row/rowText/title/desc`，`<style>` 打 `data-plugin` 与 `data-plugin-css` 并随 `ctx.effect` 卸载。插件不写控件样式。
- 偏好键 `localStorage['dsh-sticky-user-bubble.enabled']`，默认 `true`；只有显式 `false`/`off`/`0` 才关闭，未知值回落默认。`storage` 事件让多标签页同步；localStorage 不可用或写入被拒时保留内存值，刷新回到默认。
- **关闭语义是「零副作用」**：`shell.overlay` entry 返回 `null`（layer/host 不渲染），测量 effect 直接返回，不绑定 Session/Chat，也不注册 scroll、ResizeObserver、MutationObserver、字体与窗口监听；重新打开后按当前滚动位置恢复。
- 设置行依赖 `settings.general.item` 声明与 `locale` 服务：二者缺失时该行静默不出现（注册回调不触发、不报错），功能仍按默认开启运行——升级时与其它 slot 一起复核。

## 快照与消息归组

`buildUserIndex(sessionSnapshot, chatSnapshot)` 只保留自有标量：`sessionSnapshot.sessionId` 等于当前 selected ID；`openState === 'open'` 且 `removed !== true`；独立 `ChatSnapshot.order` 中 `kind` 为 `user`/`steering` 的节点；节点的 `key` 与 `data.content` 文本块。对旧版仍接受嵌套的 `sessionSnapshot.chat`；`0.1.6-alpha.1` 的正式路径是 `uiConversation.binding(currentId).target('chat')`，生命周期 `SessionSnapshot` 与 Chat 数据不混用。

DOM 行只接受核心显式标记：`[data-conversation-scroll]`（scrollport）、`[data-chat-flow]`（聊天 flow）、`data-chat-anchor-key`/`data-chat-flow-key`/`data-chat-flow-kind`（行身份与种类）。遍历 flow 时不把 key 插进 CSS selector，而是逐行读 dataset 与快照索引比对。

- **候选**：最后一个 `user`/`steering` 行的 row top 越过 reading line（`scrollport.top + flow parent 的 computed paddingTop`）后成为候选。**reading line 只决定候选与副本落点，不是可见性门槛**。
- **出现**：副本只在原气泡彻底离开绘制区后出现——`paintedTopBoundary` 以 scrollport 的 clip 边界（`scrollRect.top + borderTopWidth`）为基线，被 source 到 scrollport 之间任何 `overflow-y !== visible` 祖先的 padding box 顶部收窄。`0.1.6-alpha.1` 中两者相差 16px（`[data-conversation-scroll]` 无 padding；内层 `.EvIC1a_scroll` padding-top=16 且在该上下文 `overflow:visible`），用 reading line 作门槛会让副本在原气泡底部约 16px 仍可见时提前出现。pending steering 没有 durable row marker，保持排除。
- **让位**：候选行之后的第一个 `user`/`steering` 行是「下一个卡片」。`collapsedHeight = min(source 高度, 3 × lineHeight + verticalInset)`（真实折叠高度要等 clone 测量后才有）；`gap = clamp(incoming row 的 computed marginTop, MIN_PUSH_GAP=16, MAX_PUSH_GAP=48)`，取不到时用 16（**0.2.0 线起核心默认 flow gap 已降到 6px，实测取到的是 `MIN_PUSH_GAP` 下限 16，不再是行自己的 margin**；数值结果不变，本线六常量逐数一致）。该卡片 row top 一进入 `cloneBottom + gap`，副本整体上移 `push = clamp(gap + cloneBottom - incomingTop, 0, collapsedHeight + gap)`，并以 `clip-path: inset((push - readingInset) 0 0 0)` 在 scrollport 顶边被裁掉——与列表 sticky 标题被下一段顶出同构，但始终保留 `gap` 间距（贴合会被看成同一个卡片块）。`gap = readingInset = 16` 时，卡片刚进入顶部那一帧副本也正好被完全裁掉，因此没有“状态 ready 但什么都看不到”的窗口。`push` 有意不参与 `samePin`：变化时只写一次 `top`/`clipPath` 的 `!important`，不重建也不重新测量 clone（否则每帧抖动）。卡片 row top 越过 reading line 时它自己成为候选且仍可见，副本随即消失——正是让位结束的时刻。
- **展开**（hover/focus）受同一条约束：`expansionRoom = min(availableHeight, max(0, incomingTop - gap - edge))` 是展开高度的**上限**，`naturalCloneGeometry` 仍以折叠高度为下限；`setCloneExpanded` 只在 `expandedHeight > collapsedHeight` 时才真正展开（否则保持三行 ellipsis + `overflow:hidden`），展开后超出部分在气泡内部滚动。所以“卡片很远时全展开 → 卡片逼近”的整个过程里，展开气泡底部始终停在 `incomingTop - gap`，不会盖住卡片。`samePin` 命中时测量循环把新 pin 交给已渲染 clone 的控制器（`cloneStateRef.current.update` → `activePin`，只重算高度上限），上限能随卡片实时收紧；hover/focus 状态另由同一 ref 跨重建保留。
- **限高下界**：`availableHeight` 由 `readingLowerBoundary` 给出——取 scrollport 底边、overlay 底边与 `[data-composer-seat]` 顶部的最小值（再减 16px）。composer 是 scrollport **内部**底部的 sticky 子元素，只按 scrollport 底边限高会让展开的气泡压住输入卡片和它下方的状态栏；找不到或量不到 seat 时退回视口限高（fail open，只是变回旧行为）。

### 参考引用 chip 的文本投影

快照文本是用户原文，但核心 `projectUserText` 会把「空白后紧跟的 `@token` / `/token`」投影成 reference chip：chip 只显示图标加 token 的最后一段路径，原文只保留在 chip 的 `title`。因此 DOM `textContent` 与快照文本不再相等，`elementTextAffinity(element, expected)` 在 plain `textContent` 之外再用 `referenceProjectedText(element)` 重建一次文本：遍历子树，遇到带 `data-ref-chip` 且 `title` 非空的节点就整体替换为 `title`，其余节点保留文本；两层取 `max`，无 chip 时行为完全一致。遍历上限 `MAX_PROJECTION_NODES = 512`，超限返回空串退回 plain 比较（fail closed），绝不拿截断文本参与评分。chip 本身无背景与 padding（`._refChip_` 只有 `display:inline` + margin/color/字重/`white-space`），不会成为竞争候选。

这条匹配路径依赖两个核心 ABI：`data-ref-chip` 与 chip `title`。DSH 改名或不再写 `title` 时，含 `@`/`/` 的用户消息退回 `bubble-not-found`（fail closed），升级时必须重新核对；两者会被 clone 原样保留，固定副本的渲染与原文一致。

## 会话面板让位（0.2.3-alpha.2）

DSH 0.2.3-alpha.2 在会话标题栏的 `conversation.session.header.utilities` 里放了「会话面板」开关（`button[data-session-panel-toggle]`）。面板是 `aside[data-session-panel]`：

- `data-session-panel="docked"`：停靠在正文右侧留白（`conversation.chat.aside` → `.EvIC1a_asideSlot`，`position:sticky; z-index:9`），与 scrollBody 内的副本不重叠。
- `data-session-panel="overlay"`：窗口不够宽时浮在正文右上（`position:absolute`，宽 280–300px），仍属于会话内容层。

副本位于 `shell.overlay`（frame 层，z-index 20），叠层上必然盖住面板；实测 1180×713 下副本（x1006–1066, y92–134）与面板（x885–1165, y88–162）相交 2520px²，`elementFromPoint` 命中气泡。

让位规则（`applyPanelYield`）：

- 用副本的**自然矩形**（`hostRect.left + pin.left`、真实 top、当前宽高）判断相交，不用左移后的矩形，避免每帧来回翻转。
- 相交时先算 `shiftedLeft = panelRect.left - cloneWidth - PANEL_CLEARANCE(8)`；只要不小于 `[data-chat-flow]` 的左边界就写 `left` 左移，host 记 `data-dsh-sticky-user-bubble-occlusion="shifted"`。
- 正文列放不下就写 `visibility:hidden`，记 `occlusion="hidden"`；面板关闭/移开后恢复 `pin.left` 与 `visible`，并移除该属性。
- 面板进入/退场有 0.16s 动画，`trackPanelMotion()` 在每次测量里比较面板矩形，并在 `panel.getAnimations()` 有 running 时持续 `schedule(false)`，让位跟着最终位置。
- `docked` 形态与正文不重叠，检测自然为否，副本不动。

整套是 **fail open**：面板标记消失或结构变化时什么都不做，退回「副本盖住面板」的旧行为；出现阈值、让位清距、展开上限与跳回全部不变。

## 原生气泡克隆

`0.1.6-alpha.1` 的 bubble 只有 CSS Module class、没有稳定 data marker，用户行也不再保证存在旧版 `data-time-hover-root`。`roundedBackgroundElement(row, expectedText)` 不依赖 hash class：

1. 存在旧版标记时，从权威 row 找 `data-time-hover-root` 作为候选边界；否则直接以权威 row 为边界；
2. 优先接受可测量且文本匹配的 `[data-user-bubble]` / `[data-chat-user-bubble]`；
3. 没有 marker 时，对边界内后代的规范化消息文本、背景色/背景图/border、padding、圆角和面积联合评分，允许透明背景、小圆角与渐变；
4. 最佳与次佳候选分差不足、文本不匹配或没有任何 surface/padding 证据时返回 `null`，绝不克隆整行或猜测布局。

测量结果只在当前 effect 的闭包内短暂持有 source DOM node。clone 写入 React 创建的空 host ref，React 不会再 reconcile host 的 children。clone 会：

- 保留原 bubble 的 CSS class、内部 rich text/reference markup 和主题样式，并向最多 128 个后代复制有边界的 computed 文本/视觉属性，降低祖先选择器失效造成的差异；
- 复制 root 的关键 computed visual properties，覆盖 absolute left/top/width，并把 DOMRect 宽度作为 border-box 总量；transform/animation/position 等上下文属性不复制；
- 先以真实宽度、`height:auto`、`max-height:none`、`visibility:hidden` 挂入 host，用 wrapper 的 `scrollHeight` 得出不受 source 固定 height/min-height 限制的自然内容高度；
- 内容 wrapper 无 padding；优先逐文本节点读 `Range.getClientRects()`，用第四行与第一行起点的实际间距确定三行边界，避免 whole-range 块级聚合矩形和字形 leading 舍入误差；浏览器拿不到行框时退回三倍 computed `line-height`；root 保留原始 padding/背景，避免 Chromium 在底部 padding 中泄露第四行；
- hover/focus 恢复自然完整高度；完整高度超过可用高度（视口或下一张卡片上方空间）时，限制 root 高度、由内容 wrapper 承担内部滚动（`overflow-y:auto`），root 始终 `overflow:hidden`。滚动条因此落在气泡 padding 之内、不压圆角边框，并按核心「卡片内滚动区域」的约定把 `--dsh-scrollbar-thumb`/`-hover` 覆盖为 `l2`（与 composer 卡片一致）。wrapper 只在真正拥有滚动条时把 `pointer-events` 置为 `auto`（`pointer-events:none` 的元素收不到滚轮与滑块拖动），复制来的后代保持 inert，点击照旧冒泡到 clone root；
- 删除 `id`、`for`、`href`、`target`、`tabindex`、`contenteditable`、`accesskey`、`autofocus`、`aria-*`、`data-chat-*` 和 inline event attributes，所有后代保持 `pointer-events:none`；
- clone root 用 `role="button"`、`tabindex="0"`、`pointer-events:auto`，点击或按 `Enter`/空格时按原气泡实时坐标平滑滚动到对应位置。

原节点永远不移动、不隐藏、不修改。

## 测量生命周期

`usePinnedMeasurement` 不用 React state 保存每个滚动位置，而是在一个合并后的 scheduler 中执行：精确 scrollport 的 passive `scroll` listener；观察 scrollport/当前 flow/当前 source bubble 的 `ResizeObserver`；只观察 body subtree childList 的 structure `MutationObserver`（Chat/trajectory 切换、flow 替换、分页，并过滤 clone host 自己的 mutation）；观察当前 source 文本/subtree 与 source→scrollport 最多 12 层祖先 class/style/dir/hidden/theme 的 source `MutationObserver`；观察 documentElement/body 主题属性与 head 中 stylesheet/style 节点/文本/关键属性的 style `MutationObserver`；`document.fonts` 的 `loadingdone`、window resize 与 visual viewport resize（以上走 force 路径）。

普通 scroll 只在 `samePin()` 发现 source identity、节点 key、文本、根样式或几何真实变化时才替换 clone；source 属性、stylesheet/主题、字体加载、window/visualViewport resize 会设 force 标记并重建一次。**ResizeObserver（scrollport/flow/source）只走普通比较、不 force**：流式回答会持续改变 flow 尺寸，每次都 force 会逐 token 重建 clone 并丢掉交互状态；真正的几何变化本来就会被 `samePin` 的 width/height/availableHeight 比较捕获。优先用 `requestAnimationFrame`，没有时用可取消的零延迟 timeout。

clone 的 hover/focus 意图存在 effect 级 `cloneStateRef.current`（`{ update, hovered, focused }`），不随 clone 生命周期消失：`renderPinnedClone` 先读出旧意图、清空状态，成功挂载新 clone 后按旧意图初始化（focus 情况还要把焦点移到新节点，否则 `blur` 永远无法结束展开），`state.update` 继续负责“新 pin 实时收紧展开上限”。因此兼容性重建、切换 clone 都不会让展开态闪断；只有 host 被真正清空（无 clone / 失败态 / 卸载）时意图才归零。`mouseenter`/`mouseleave`/`focus`/`blur` 都同步写回该 ref。

切换 current session 会重建 effect；cleanup 必须移除 listener、断开三个 mutation observer 与 resize observer、取消 frame/timeout、移除 font/viewport listener、清空 `cloneStateRef` 与 clone host。普通测量不写 `scrollTop`，只有用户显式激活固定气泡时才写入目标滚动位置。

## 兼容发布线

**`0.2.2-alpha.2`（2026-10-28，跨发布线，最小兼容修复）**：`dsh-client-ui-chat` 的 CSS 变量默认 flow gap 由 6px 降到 4px，但 `MIN_PUSH_GAP` 仍把让位清距稳定在 16px；`.EvIC1a_column` 新增 `position: relative`、`.EvIC1a_scroll` 的 `overflow-y` 由 `auto` 改为 `clip auto`（在 `[data-conversation-scroll]` 上下文仍是 `clip visible`），`data-chat-anchor-key`（5 处）、`data-chat-flow`、`data-composer-seat`、`data-ref-chip` 与「加载更早」按钮块全部保留。真实 GUI（隔离 0.2.2 宿主 + headless Chrome 156、1512×813、长会话 4356 行）实测：`data-dsh-sticky-user-bubble-state="ready"`、clone 宽 401.09 / 高 42 / top 92（阅读线），滚动到中段后状态稳定、0 控制台报错。**业务代码未改**，只换版本门与清单。

**`0.3.0-rc.1`（2026-12-14，跨发布线）**：兼容线换成 `>=0.3.0-alpha.1 <0.3.1`，逐版本核对 `0.3.0-rc.1`。静态复核：`[data-conversation-scroll]`、`[data-composer-seat]`、`data-chat-anchor-key`、`aside[data-session-panel]`（`presentation` 仍是 `docked|overlay`）与 `shell.overlay` 仍在；`ChatView.module.css` 的 `--dsh-chat-flow-gap`（4/12/16）逐字未变，`dsh-client-ui-chat` 的改动集中在 TurnNavigator/Markdown，不移动行根与几何。业务代码未改。单测 34/34、`publish:check` 通过；隔离宿主样式注入、GUI 0 控制台报错。**未重跑六项几何量测**（隔离 HOME 无会话，按 L3 留待真机）。

**`0.2.3-alpha.2`（2026-11-26，跨发布线）**：兼容线换成 `>=0.2.3-alpha.2 <0.2.4`，逐版本核对 `0.2.3-alpha.2`。静态契约复核：`[data-conversation-scroll]`、`[data-chat-flow]`、`data-chat-anchor-key`、`data-chat-flow-key`/`-kind`、`[data-composer-seat]`、`shell.overlay`、`uiConversation`、`retainedBy` 仍在；`data-ref-chip` 仍由 `dsh-web-frontend` 产物提供。**未重跑六项几何量测**（需要长会话真机，按 rc.1 先例带此覆盖缺口声明）。该版本新增的会话面板（`[data-session-panel]`）已按「会话面板让位」适配并在隔离宿主实测（1512/1180/900 三档视口）。单测 30/30、打包 8 文件全过。

**`0.2.3-alpha.3`（2026-12-02，同线例行）**：`[data-conversation-scroll]`、`[data-chat-flow]`、`data-chat-anchor-key`、`[data-composer-seat]`、`shell.overlay` 仍在；新增的 `[data-slot-item]`/Factory 根/hoc children 出口都是 `display:contents`，聊天行父链未变。隔离宿主实测：滚动到 300px 时副本 `state=ready`、top 92（与旧版阅读线一致）；打开会话面板（overlay）后副本 `occlusion=hidden`、`visibility:hidden`；0 控制台报错。单测 34/34。**四档视口 × 两种场景的六项几何未全部重跑**（本轮只测 756×469 + 面板让位），按 L3 留待单独验收。

**`0.7.0`（2026-12-01，同线功能新增）**：新增设置 → 通用总开关。静态契约复核（`0.2.3-alpha.2`）：`settings.general.item`（list/root）与通用分区渲染、官方 `Switch`、`locale.register`、`storage` 事件均可用；设置行 order 120 排在 current-version(100) 之后，且不与 auto-load-history(110) 冲突。单测 34/34、`pack:check` 通过。隔离 DSH 0.2.3-alpha.2 宿主 + 无头 Chrome 实测：启动图含本包与 locale/settings-general 依赖，默认开启时 layer/host 与带 `data-plugin` 的样式存在、0 控制台报错；`localStorage` 置 `false` 后重载 layer/host 消失、样式保留，置回 `true` 后恢复。设置行本身要登录后才会出现，其点击验收留待用户重启后执行。

范围 DSH `>=0.3.0-alpha.1 <0.3.1`，其中 `0.3.0-rc.1` 已做静态契约核对（几何量测未重跑）。它已在 `VERIFIED_DSH_VERSIONS` 清单里，运行时不再打「未逐条核对」的警告。**视觉观感仍需实机确认**。同线后续版本可带警告运行，但客户端必须继续通过 Session/Chat snapshot、Slot、核心 DOM 标记和几何自检；跨到 `0.2.3` 前必须重新读取源码和实时契约。Host 版本门、installer 与 manifest 必须同步该范围；`package.json#engines.dsh` 与同一 range 同源，`test/manifest.test.js` 有同源断言守卫（range 反推发布线与下界、`install.sh` 的五个常量、`install.sh` 验证清单逐字断言）。版本门从 `DSH_RELEASE_LINE` / `DSH_RELEASE_FLOOR` / `PRERELEASE_CHANNELS` 派生，`install.sh` 有一份含 `prerelease_rank()` 的等价 shell 版——下界是 prerelease 时，同线内更低 channel 或更小序列号必须靠 channel 优先级比较挡住，旧的 `channel !== 'alpha' || seq >= N` 写法只表达「下界是 alpha」，换界后会静默放行。

**当前 DOM 的三条结构事实**（核对 flow 结构时要连这条一起看）：

1. **行容器多了一层**：`[data-slot="conversation.chat.flow"]`（类名为空、`display:contents` 语义、静态高度 0）现在是行的直接父元素，`.EvIC1a_column` 是它的父。插件取到的 flow 仍是 `.EvIC1a_column`（`[data-chat-flow]` 计数 492 不变），`readingInset` 取 `flow.parentElement`（`.EvIC1a_scroll`）仍 16px，`visibleFlow()` 与 `paintedTopBoundary` 的语义不变——chat CSS 里那些 `:is(.column,[data-slot="…flow"])>` 的放宽就是为它做的，以后核对 flow 结构要连这条一起看。
2. **会话面板**：`aside[data-session-panel="docked"|"overlay"]`，开关是 `conversation.session.header.utilities` 里的 `button[data-session-panel-toggle]`（flat-list 图标，带 `conversation.session.panel.indicator` 内联槽）。`overlay` 形态与吸顶副本同区域，是本插件目前唯一会让位的官方浮层；详细规则见「会话面板让位」。
3. **新增 `[data-chat-turn-spacer]`（`EvIC1a_turnSpacer`，静态 `height:0`）与 opt-in 折行动画**：`[data-chat-motion]` 只在「turn 运行中 / 刚结束的 motionTail / 有 pending 输入」时挂到 flow 上（静态会话实测计数 0），折叠中的行会被写 `height`/`margin-top`/`opacity` 过渡、被移除的高度记到 spacer 上、并按需把 `overflowAnchor` 置 `none`。插件只在滚动/RO/rAF 触发时重算 `incomingTop`，而折叠期间 flow 总高被 spacer 顶住（RO 可能不触发）→ 理论上存在 ≤240ms 的陈旧 `push`；**本轮脚本化量测是静态回放，覆盖不到这一瞬**，需在真机 GUI 上按「回答结束后收起工作步骤 / 下次有新消息时收起」两个设置各看一遍。

核心默认 flow gap 已是 6px（`--dsh-chat-flow-gap` 只在特定上下文写成 12/16px），插件取到的让位清距仍恒 16px——来源是 `MIN_PUSH_GAP` 下限而不是行自己的 margin；`gap === readingInset === 16` 这个巧合仍成立。

逐版本逐项核对结果（`0.1.7-alpha.1` 起 4 轮，含六常量 × 四档 × 两场景的全部实测数值）见 [`docs/compat-log.md`](../docs/compat-log.md) 的 B4 / B7 / J2。

**`0.2.2-rc.1`（2026-11-05，同线例行）**：`dsh-client-ui-chat`/`-conversation` 的 18 段 CSS 里只有菜单浮层一段变化，滚动容器、flow 间距与 CSS 变量未动；`[data-conversation-scroll]`（chat 8 / conversation 3）、`[data-chat-flow]`（29）、`data-chat-anchor-key`（5）、`data-chat-flow-key`/`-kind`、`[data-composer-seat]`（3/1）、`data-ref-chip` 的出现次数与 alpha.2 完全相同；chat 的新增只有文件路径解析与右键菜单（`resolveFilePath`/`getTriggerProps`）。隔离宿主实测启动图含本包、`[data-dsh-sticky-user-bubble-host]` 存在、0 控制台报错。未覆盖：六个几何常量的真机复测（需构造长会话）。

## 已知限制与升级策略

- 专用 bubble marker 仍是 ABI 首选；没有 marker 的评分 fallback 只在唯一可信时工作，DSH 改变 row/hover-root 结构后可能直接隐藏。
- 含 reference chip 的用户消息只靠 `data-ref-chip` + chip `title` 还原原文；DSH 改名或不再写 `title` 时退回 `bubble-not-found`，不会退化成错误克隆。
- wrapper 无法忠实保留 flex/grid/table root、垂直 writing-mode、root transform、非 1 zoom、Shadow DOM、canvas 或依赖关键伪元素生成内容的气泡；当前分别 fail closed 或不支持。
- 第三方 `!important` 若主动覆盖 clone 关键样式，宽度/高度自检只能发现一部分冲突；host 的 `data-dsh-sticky-user-bubble-state` 记录 `inactive-*`、`missing-*`、`bubble-not-found`、`unsupported-*`、`*-mismatch`、`ready` 等非视觉原因。
- CSSOM `insertRule()` 等完全不产生 DOM、font、resize 事件的静默修改不会立即 force；下一次滚动仍会比较 root computed visual signature，但仅改后代样式且 root 不变时可能继续保留旧 clone。
- 纯图片用户消息没有文本 bubble 时不显示文字副本；轨迹/其他非 chat view 没有 `[data-chat-flow]` 时隐藏。
- 保留核心“加载更早”按钮和手动分页，不自动调用 `SessionFace.loadOlder()`；prepend 完成后由 snapshot、MutationObserver 和 ResizeObserver 自动重新测量。
- 可见性边界依赖 source 到 scrollport 之间祖先的 computed `overflow-y`/`overflow` 与 `borderTopWidth`：若 DSH 把裁剪或滚动放进新的中间层（或让内层聊天容器重新成为 scroller），上文的 16px 差值随之变化，升级时必须重新核对这两个元素的真实 overflow 与 padding（`0.2.0-rc.2` 已复核：`.EvIC1a_scroll` 的 CSS 与 0.1.7 逐字相同，padding-top 仍 16px、该上下文仍 `overflow:visible`；`0.2.1-alpha.2` 复核同结论——该 CSS 模块规范化后与 0.2.0 逐字相同，实测 padding-top 16px、`overflow:visible`；`0.2.2-alpha.2` 的 `overflow` 变成 `clip auto`，实测 clone 的 `top` 仍是 92、状态 `ready`，未改变出现边界）。
- **折行动画期间的陈旧几何（`0.2.1` 新增的系统，本轮未改代码）**：`[data-chat-motion]` 挂在 flow 上时，被折叠的行会走 `height`/`margin-top` 过渡（≤240ms），插件只在滚动/RO/rAF 触发时重算 `incomingTop`，而折叠期间 flow 总高由 `[data-chat-turn-spacer]` 顶着（RO 可能不触发）——理论上存在「副本让位位置短暂停在旧值」的窗口。折叠的是助理/过程行、不涉及用户行本身，且宿主的滚动位置由 `overflowAnchor` 与 spacer 保住；要确认观感需在 3080 上按设置→通用的「工作步骤收起时机」（回答结束后 / 下次有新消息时）各看一遍。
- 阅读区下界依赖 composer 位置，核对点：`ConversationRoot` 的 `composerSeat` 仍带 `data-composer-seat`、仍是 `scrollBody` 的直接子元素且 `position:sticky; bottom:0`；DSH 改名或移动 composer 后限高退回视口，展开的气泡会重新压住输入卡片与状态栏。
- 让位距离与展开上限都按折叠高度和下一个 durable 行的位置推算：按「让位」的排除规则，pending submission echo 与 pending steering 不会成为「下一个卡片」，它们短暂经过顶部时仍可能被副本遮挡。展开窗口只剩 `gap` 级空间时 hover 不再展开（避免退化成极窄的内部滚动窗口）；要读全文时向上滚一点让卡片离开即可恢复。
- 会话面板让位依赖 `[data-session-panel]` 与 `data-session-panel` 属性值：DSH 改名/改结构时退回旧行为（副本仍会盖住面板），升级核对时要重新确认。面板之外的内容层浮层不在让位范围内。
- **当前会话的解析必须两条路都留着**：只有 `current` 时 alpha.2 会全盘失效（状态停在 `inactive-snapshot`），只有 `mainView` 时旧版失效。升级后先确认 `SessionListState` 的字段（`ids`/`byId`/`phase`/`subagentsByParent`）、`SessionSummary.retainedBy` 仍由 `retainInfo` 投影，以及 `mainView` 仍是主视图的 source 名。
- 设置行依赖 `settings.general.item`（`dsh-client-ui-settings-general`）与 `locale` 服务：DSH 删掉该 slot、改 scope 或不再渲染通用分区时，开关静默不出现，功能仍按默认开启运行；升级时与 Session/Chat 契约一起复核。
- 偏好存于 `localStorage`：被浏览器禁用（隐私模式、站点数据拦截）或写入被拒时只在当前页面生命周期内生效，刷新回到默认开启；跨标签同步也依赖 `storage` 事件。
- DSH 升级后必须重新确认 `uiConversation` 的 Chat target、ChatSnapshot 节点结构、row marker、`data-time-hover-root`（如仍存在）、专用 bubble marker、`data-composer-seat`、root display/writing-mode、computed style、line rect 和 Slot contract，再声明兼容。

## 发布与安装路线

- 用户路线是官方命令 `dsh plugin --profile web add dsh-sticky-user-bubble`（卸载用 `remove`）；升级必须显式写版本号（profile 依赖是 caret 范围）；`./install.sh` 只保留为源码 `link:` 开发路线。

## 验证

```bash
npm run publish:check
./install.sh
```

安装后检查 `dsh web --dump-config` 的 bundle graph 是否包含 `dsh-sticky-user-bubble`。Host 入口或 profile/package 组成改变需要用户在 Warp 中重启 `dsh web`；客户端 bundle 改变后刷新页面，除非已确认 client-plugin watcher 正在运行。

GUI 验证覆盖：顶部初始隐藏、下滚/上滚切换、点击/键盘跳回原消息、原气泡（含底部内边距与圆角）完全离开可视区后才出现副本、让位时保留消息间距且新卡片不被遮挡、长内容 hover/focus 展开的高度上限随下一个卡片收紧（超出部分内部滚动、空间过小时保持三行）、展开高度不越过 composer（输入卡片与底部状态栏保持可见）、流式回答/工具调用持续更新时展开状态不闪断、三行 ellipsis 与第四行完全隐藏、不同 font-size/line-height/padding/border、透明/渐变/小圆角、固定 height/min-height、主题与字体变化、窄屏、会话和 Chat/trajectory 切换、历史 prepend、含 `@` 引用 chip 的用户消息、unsupported layout fail closed，以及 clone 内部控件不可触发且不阻塞 composer。

**设置开关验证（刷新页面后）**：设置 → 通用最下方出现「吸顶用户气泡」；关闭后 `[data-dsh-sticky-user-bubble-layer]`/`host` 从 DOM 消失、`[data-conversation-scroll]` 上不再有插件注册的 scroll 监听，滚动不出现副本；刷新后仍为关闭；重新打开后按当前滚动位置恢复；另一个标签页切换后本页跟随。

**会话面板让位实测（2026-11-26，`0.6.0`，隔离 DSH 0.2.3-alpha.2 宿主 + 无头 Chrome 158，真实长会话 469 行）**：

| 视口 | 面板形态 | 结果 |
|---|---|---|
| 1512×726 | `docked`（x1197–1497） | 副本 x1097–1157 不重叠，`occlusion` 缺失，`state=ready` |
| 1180×713 | `overlay`（x885–1165） | 副本左移到 x317（面板左 385，间隙 8），`occlusion=shifted` |
| 900×613 | `overlay`（x605–885） | 450px 宽副本无空间左移，`occlusion=hidden`、`visibility:hidden` |

面板打开后滚动到 0.15/0.35/0.55/0.75 四个位置：264/450/60/60px 宽的副本分别 `shifted`/`hidden`/`shifted`/`shifted`，位置稳定无抖动。关闭面板后恢复 `pin.left`、`visible`、无 `occlusion`；点击副本跳回原消息仍生效；控制台 0 报错；`npm test` 30/30。


## 验证判据（每轮必跑）

六个几何常量与验收口径：出现阈值落在 `边界 + EPSILON(0.75)`；让位清距恒 `MIN_PUSH_GAP`；`clip-path = inset(push − readingInset)`；三行折叠 = `3 × lineHeight + verticalInset`；展开上限 = `min(availableHeight, incomingTop − gap − edge)`；跳回落到 reading line。四档视口 × 两场景逐数比对，抖动允许 0.5px。

回看某一轮几何量测的实测数字时，见 [`docs/compat-log.md`](../docs/compat-log.md)。
