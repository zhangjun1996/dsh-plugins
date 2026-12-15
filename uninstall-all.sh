#!/usr/bin/env bash
set -uo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DSH_PROFILE="${DSH_PROFILE:-web}"
export DSH_PROFILE

total=0
succeeded=0
failed=()
skipped=0

# 已弃用的插件：默认跳过批量安装/卸载；用户明确要求时才单独执行它们的脚本。
DEPRECATED_PLUGINS=(dsh-default-tuner dsh-mcp-workbench dsh-mobile-compat)
is_deprecated() {
  local name
  for name in "${DEPRECATED_PLUGINS[@]}"; do
    [[ "$1" == "$name" ]] && return 0
  done
  return 1
}

echo "== 批量卸载 DSH 插件 =="
echo "  工作区: $ROOT_DIR"
echo "  profile: $DSH_PROFILE"

for script in "$ROOT_DIR"/*/uninstall.sh; do
  [[ -f "$script" ]] || continue

  plugin_name="$(basename "$(dirname "$script")")"
  if is_deprecated "$plugin_name"; then
    echo
    echo "跳过已弃用的插件 $plugin_name"
    skipped=$((skipped + 1))
    continue
  fi
  total=$((total + 1))
  echo
  echo "[$total] 卸载 $plugin_name"

  if bash "$script"; then
    succeeded=$((succeeded + 1))
  else
    status=$?
    failed+=("$plugin_name (退出码 $status)")
    echo "卸载失败: $plugin_name (退出码 $status)" >&2
  fi
done

echo
echo "== 卸载汇总 =="
echo "  共发现: $total"
echo "  成功:   $succeeded"
echo "  失败:   ${#failed[@]}"
echo "  跳过（已弃用）: $skipped"

if (( total == 0 && skipped == 0 )); then
  echo "错误: 未找到任何插件卸载脚本（*/uninstall.sh）" >&2
  exit 1
fi

if (( ${#failed[@]} > 0 )); then
  printf '  - %s\n' "${failed[@]}" >&2
  exit 1
fi

echo "全部插件已从 profile 移除；插件目录和用户数据均保留。"
