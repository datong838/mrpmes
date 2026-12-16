#!/usr/bin/env bash
# Q31 验收：体检器把 JSON 数据源算进来（只扫 .ts/.tsx 会漏掉整页 JSON 样例）
#
# Q30 实证：correctionRecoveryVisual 的 .ts 里只有 26 处标记，真实 1,596 处全在
# dataDictionary.json / fixtures.json 里。只扫代码 = 把这页的假数据量低估 60 倍。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

python3 tasknet/scripts/scan_fixture_pages.py --root client/renderer/src/pages --json /tmp/q31.json >/tmp/q31.log 2>&1 || { echo "扫描失败"; exit 1; }

get() { python3 -c "
import json
rows=json.load(open('/tmp/q31.json'))
r=[x for x in rows if x['dir']=='$1']
print((r[0].get('$2') if r else 'MISSING'))"; }

# ① JSON 数据源必须计入：accountAccessVisual 的标记几乎全在 dataDictionary.json
f=$(get d/accountAccessVisual fake)
[ "${f}" != "MISSING" ] && [ "${f}" -ge 2000 ] 2>/dev/null && ok "accountAccessVisual 计入 JSON 后 ${f} 处（原来只数 .tsx 的 4 处）" || ng "accountAccessVisual fake=${f}"
hasjson=$(python3 -c "
import json
rows=json.load(open('/tmp/q31.json'))
r=[x for x in rows if x['dir']=='d/accountAccessVisual'][0]
print(any(n.endswith('.json') for n,_ in r['files']))")
[ "${hasjson}" = "True" ] && ok "标记来源含 .json 文件" || ng "标记来源没有 .json"

# ② 已收口的页必须掉出榜单
for d in d/correctionRecoveryVisual d/periodCloseVisual d/quotationVisual; do
  k=$(get "$d" kind)
  [ "${k}" = "MISSING" ] && ok "${d} 已无页面假标记（kind=MISSING）" || ng "${d} 仍被计入（kind=${k}）"
done

# ③ 口径自洽：A = 假标记>0 且 0 请求；只有测试数据的必须是 T
python3 - <<'PY' || FAIL=1
import json
rows=json.load(open('/tmp/q31.json'))
bad=[r['dir'] for r in rows if r['kind']=='A' and (r['fake']==0 or r['requests']>0)]
if bad:
    print('  ❌ A 类口径不自洽：', bad); raise SystemExit(1)
a=[r for r in rows if r['kind']=='A']
b=[r for r in rows if r['kind']=='B']
t=[r for r in rows if r['kind']=='T']
tot=sum(r['fake'] for r in rows)
print(f'  ✅ A 类 {len(a)} / B 类 {len(b)} / T 类 {len(t)}；页面文件假标记合计 {tot}')
PY

[ "${FAIL}" = "0" ] && echo "Q31 通过：JSON 数据源已计入体检口径，A 类榜单反映真实假数据量。" || echo "Q31 未通过"
exit ${FAIL}
