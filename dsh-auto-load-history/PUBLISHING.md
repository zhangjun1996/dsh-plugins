# 发布清单

`dsh-auto-load-history` 已发布到公共 npm registry（`0.1.1` 起，2026-09-17）。发布由 tag 驱动：推送 `dsh-auto-load-history-v<版本>` 会触发根仓库 `.github/workflows/release.yml`，经 npm trusted publishing（OIDC）带 provenance 发布，不依赖长期 token；工作流会拒绝与 `package.json` 版本不一致的 tag、拒绝 `private: true` 的包，并在发布后回查 registry 上的版本。

## 发布闸门

```bash
npm run publish:check      # 语法检查 + 单元测试 + tarball 内容白名单
npm publish --dry-run      # 跑 prepublishOnly 并构造包，不上传
```

## 打 tag

```bash
git tag dsh-auto-load-history-v0.8.0
git push origin dsh-auto-load-history-v0.8.0
```

## 安装路线

用户路线是官方 profile manager 直接装 registry 上的包（`dsh plugin --profile web add dsh-auto-load-history`，卸载用 `remove`）；源码 checkout 保留本地 `link:` 路线 `./install.sh` / `./uninstall.sh`（同样先跑完整 `publish:check`）。

发布前用隔离 DSH Home 验证准确 tarball：

```bash
release_root="$(mktemp -d /tmp/dsh-auto-load-history-release.XXXXXX)"
mkdir -p "$release_root/artifacts"
npm pack --ignore-scripts --pack-destination "$release_root/artifacts"
tarball="$release_root/artifacts/dsh-auto-load-history-0.8.0.tgz"   # 换成本次发布的版本
DSH_HOME="$release_root/dsh-home" \
  dsh plugin --profile web add "$tarball" --config.minimumReleaseAge=0
DSH_HOME="$release_root/dsh-home" dsh web --dump-config
DSH_HOME="$release_root/dsh-home" dsh plugin --profile web remove dsh-auto-load-history
```

## 发布后抽查

打开一个历史很长的会话，确认：顶部「加载更早」消失（整段历史已取回）；会话顶栏「⋯」菜单里那一行默认写「继续自动加载历史」（排在复制/下载、会话 ID 之后）——**默认关闭**，点它才开始补齐，点一下变成「停止自动加载历史」；设置 → 通用**末尾**（DSH 自带项之后）的「会话历史」开关显示同一个状态，两处任一改动另一处立即跟着变；**切换到另一个会话或刷新页面后开关回到关闭**；会话补齐过程中立刻向上滚动时分页暂停、停手约 1 秒自动继续、滚回底部立即继续。

更细的契约与验证清单见 `AGENTS.md`。

## CI

`.github/workflows/ci.yml` 在 Node.js 20/22 上执行 `npm run publish:check`，不发布任何东西；发布是 `.github/workflows/release.yml` 的独立作业，走 OIDC 认证。
