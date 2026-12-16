#!/usr/bin/env bash
# Q29 验收：体检器口径校准（请求判定 + 测试文件不计）
#
# 校准前的两个盲区会把已经接了服务的页面误判成「A 类纯 fixture」：
#   ① REQ 只认 fetch( / axios( / /api/tnet/，漏 createHttpRepo、BASE_URL='/api/tnet'、/api/cmd
#   ② 请求只数 .tsx，漏掉 use*.ts 里的实际取数
#   ③ FAKE 把 *.test.ts / verify-*.ts 的测试数据也算成页面假数据
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

python3 tasknet/scripts/scan_fixture_pages.py --root client/renderer/src/pages --json /tmp/q29.json >/tmp/q29.log 2>&1 || { echo "扫描失败"; exit 1; }

get() { python3 -c "
import json,sys
rows=json.load(open('/tmp/q29.json'))
r=[x for x in rows if x['dir']=='$1']
print((r[0].get('$2') if r else 'MISSING'))"; }

# ① 请求判定：improvementCases 走 createHttpRepo + '/api/tnet'，校准前被判 0 请求
r=$(get n/improvementCases requests)
[ "${r}" != "MISSING" ] && [ "${r}" -ge 1 ] 2>/dev/null && ok "improvementCases 请求数 ${r}（不再误判 0）" || ng "improvementCases 请求数=${r}"

# ② 测试文件不计：toolingCustody 的标记全在 .test.ts 里
f=$(get d/toolingCustody fake); t=$(get d/toolingCustody fakeInTests)
[ "${f}" = "0" ] && [ "${t}" -ge 1 ] 2>/dev/null && ok "toolingCustody 页面假标记 ${f} / 测试内 ${t}（分开计）" || ng "toolingCustody fake=${f} fakeInTests=${t}"

# ③ 已收口的页不得再出现在 A 类
for d in d/periodCloseVisual d/quotationVisual d/recoveryVisual; do
  k=$(get "$d" kind)
  [ "${k}" = "B" ] || [ "${k}" = "MISSING" ] && ok "${d} 不再是 A 类（kind=${k}）" || ng "${d} 仍是 A 类"
done

# ④ 统计口径自洽：A 类必须是「页面文件含假标记 且 0 请求」；只有测试数据的归 T 类
python3 - <<'PY' || FAIL=1
import json
rows=json.load(open('/tmp/q29.json'))
bad=[r['dir'] for r in rows if r['kind']=='A' and (r['fake']==0 or r['requests']>0)]
if bad:
    print('  ❌ A 类口径不自洽：', bad); raise SystemExit(1)
a=[r for r in rows if r['kind']=='A']
t=[r for r in rows if r['kind']=='T']
print(f'  ✅ A 类（页面含假标记 + 0 请求）{len(a)} 个；T 类（仅测试数据含标记）{len(t)} 个已分离')
PY

[ "${FAIL}" = "0" ] && echo "Q29 通过：体检器口径已校准（请求判定 / 测试文件 / A 类自洽），排期清单按校准后数字执行。" || echo "Q29 未通过"
exit ${FAIL}
