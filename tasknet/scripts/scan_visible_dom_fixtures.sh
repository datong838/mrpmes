#!/usr/bin/env bash
# scan_visible_dom_fixtures.sh —— 页面上「真的看得见」的假数据体检（DOM 版，含 input value）
#
# 为什么不用 innerText：`innerText` **不含 input/textarea 的 value**，也不含 title/placeholder/alt。
# Q47 实测：客需页与工程包页的假客户名「明远」正好藏在默认 input value / textarea 里，
# 用 innerText 扫是 0 命中（假干净），改扫 DOM 才暴露。
#
# 判据：dump-dom → 去掉 <style>/<script> → 匹配假数据词表（假人名/假公司/示例数据/DEMO-）。
# 用法: bash tasknet/scripts/scan_visible_dom_fixtures.sh [route ...]
cd "$(dirname "$0")/../.." || exit 1
OUT=/tmp/visible-dom
mkdir -p "$OUT"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FAKE='张三|李四|王五|赵六|某某|示例数据|样例数据|模拟数据|DEMO-|华星|明远|瑞景|北辰|晨光'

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

printf '%-34s %8s  %s\n' 路由 命中 命中词
printf '%s\n' "--------------------------------------------------------------"
total=0
for r in "${ROUTES[@]}"; do
  slug=$(echo "$r" | tr -c 'a-zA-Z0-9' '_')
  "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage \
    --user-data-dir="/tmp/visdom-$RANDOM" --virtual-time-budget=7000 \
    --dump-dom "http://localhost:5173/#$r" 2>/dev/null > "$OUT/$slug.dom"
  # 去掉样式与脚本，避免 CSS/JS 里的类名干扰
  python3 - "$OUT/$slug.dom" "$OUT/$slug.txt" <<'PY'
import re,sys
s=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
s=re.sub(r'<style[\s\S]*?</style>',' ',s)
s=re.sub(r'<script[\s\S]*?</script>',' ',s)
open(sys.argv[2],'w',encoding='utf-8').write(s)
PY
  # 用 python 匹配：两字假人名要求后面不是汉字（李四 不该命中真员工「李四海」）
  read -r n words <<<"$(python3 - "$OUT/$slug.txt" <<'PY2'
import re,sys
FAKE=['张三','李四','王五','赵六','某某','示例数据','样例数据','模拟数据','DEMO-','华星','明远','瑞景','北辰','晨光']
s=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
counts={}
for w in FAKE:
    if w in ('张三','李四','王五','赵六'):
        # 两字人名：后面不能紧跟汉字，否则是真名（如「李四海」）
        c=len(re.findall(re.escape(w)+r'(?![\u4e00-\u9fa5])', s))
    else:
        c=s.count(w)
    if c: counts[w]=c
tot=sum(counts.values())
print(tot, ' '.join(f'{k}×{v}' for k,v in sorted(counts.items(), key=lambda x:-x[1])) or '—')
PY2
)"
  total=$((total + n))
  printf '%-34s %8s  %s\n' "$r" "$n" "${words:-—}"
done
printf '%s\n' "--------------------------------------------------------------"
echo "合计可见（DOM）假标识：${total}"
echo "缓存：$OUT/（.dom 原始 / .txt 去样式脚本）"
