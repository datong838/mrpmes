#!/usr/bin/env bash
# scan_visible_fixtures.sh —— B 类页面「屏幕上还露着什么样例」体检（只读，不改文件）
#
# 为什么需要它：A 类（0 请求）已清零，剩下 B 类是「有请求但仍有大段 fixture」。
# 这些 fixture 大部分是演练工作区的技术标识（DRILL-*），不该一律当问题；
# 真正要盯的是**渲染出来的正文里还写着假人名/假公司/示例数据**。
#
# 判据：把页面 render 成正文（innerText），再按 FAKE 词表匹配，逐页列出命中词与上下文。
usage() {
  cat <<'EOF'
用法: bash tasknet/scripts/scan_visible_fixtures.sh [route ...]
不给 route 时扫默认的 B 类重点页。
输出：/tmp/visible-fixtures/<slug>.txt（正文）与终端汇总表。
EOF
}

cd "$(dirname "$0")/../.." || exit 1
OUT=/tmp/visible-fixtures
mkdir -p "$OUT"

ROUTES=("$@")
if [ ${#ROUTES[@]} -eq 0 ]; then
  ROUTES=(
    /page/customer-demand
    /page/product-specification
    /page/engineering-bundle
    /page/inspection
    /page/inspection-standards
    /page/master-imports
  )
fi

FAKE='张三|李四|王五|赵六|某某|示例数据|样例数据|模拟数据|DEMO-|华星|明远|瑞景|北辰|晨光|演示数据'

printf '%-34s %8s %8s  %s\n' 路由 字数 命中 命中词
printf '%s\n' "----------------------------------------------------------------------------"
total=0
for r in "${ROUTES[@]}"; do
  slug=$(echo "$r" | tr -c 'a-zA-Z0-9' '_')
  node tasknet/scripts/render_click.mjs "$r" --print-text "$OUT/$slug.txt" --wait 3500 >/dev/null 2>&1
  f="$OUT/$slug.txt"
  if [ ! -s "$f" ]; then
    printf '%-34s %8s %8s  %s\n' "$r" "-" "-" "（渲染失败/空）"
    continue
  fi
  chars=$(wc -m < "$f" | tr -d ' ')
  hits=$(grep -oE "$FAKE" "$f" | sort | uniq -c | sort -rn)
  n=$(grep -oE "$FAKE" "$f" | wc -l | tr -d ' ')
  total=$((total + n))
  words=$(echo "$hits" | awk '{printf "%s×%s ", $2, $1}')
  printf '%-34s %8s %8s  %s\n' "$r" "$chars" "$n" "${words:-—}"
done
printf '%s\n' "----------------------------------------------------------------------------"
echo "合计可见假标识：${total}"
echo "正文缓存：$OUT/"
