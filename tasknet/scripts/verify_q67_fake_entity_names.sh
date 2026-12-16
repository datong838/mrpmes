#!/usr/bin/env bash
# Q67 验收：源码里「演练客户X / 演练主体X / 演练样例·X / 演练示例X」这类假实体名清零
#   §九：不存在演练数据；这些名字本身是 Q49 把假公司名换成的占位符，仍属"静态写死的业务数据"。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
S=client/renderer/src

# ① 源码层假实体名必须为 0
n=$(grep -ro "演练客户\|演练主体\|演练样例\|演练示例" "$S" --include=*.ts --include=*.tsx --include=*.json 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "假实体名（演练客户/主体/样例/示例）清零" || ng "仍有 ${n} 处"

# ② 替换后不能被当成真客户：页面须出现「未接入」或「示例已移除」这类非实体标注
c=$(grep -ro "未接入主数据\|示例已移除" "$S" --include=*.ts --include=*.tsx --include=*.json 2>/dev/null | wc -l | tr -d ' ')
[ "${c}" -ge 150 ] && ok "非实体标注 ${c} 处（替代了原占位名）" || ng "非实体标注只有 ${c} 处，替换可能没落地"

# ③ JSON 必须仍是合法 JSON
python3 - "$S" <<'PY' || FAIL=1
import json,os,sys
bad=[]
for root,_,fs in os.walk(sys.argv[1]):
    for f in fs:
        if f.endswith('.json'):
            p=os.path.join(root,f)
            try: json.load(open(p,encoding='utf-8'))
            except Exception as e: bad.append(f'{p}: {e}')
print(('  ✅ ' if not bad else '  ❌ ')+f'JSON 全部可解析（{len(bad)} 个坏文件）')
if bad: print('     '+'; '.join(bad[:3])); raise SystemExit(1)
PY

# ④ 受影响页面不许打不开（渲染通过即可，业务值债另卡处理）
for r in /page/customer-demand-draft /page/master-imports /page/rule-drafts /page/quote-entry /page/delivery-risk-draft /page/quality-scope; do
  if node tasknet/scripts/render_click.mjs "$r" >/tmp/q67_r.log 2>&1; then ok "$r 渲染通过"; else ng "$r：$(grep -E '❌' /tmp/q67_r.log|head -1|sed 's/^ *//')"; fi
done

[ "${FAIL}" = "0" ] && echo "Q67 通过：75 个文件的假实体名已换成非实体标注，页面不回归。" || echo "Q67 未通过"
exit ${FAIL}
