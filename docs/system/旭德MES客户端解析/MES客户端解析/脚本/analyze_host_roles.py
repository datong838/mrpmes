# -*- coding: utf-8 -*-
"""
analyze_host_roles.py -- MES 终端岗位画像（只读，纯本地加工）

★口径修正（2026-10-10）：sys_czy 的 userid 是【共享登录名】——432 行里 userid 仅 11 个唯一值，
  其中 123456 独占 416 行；真正区分员工的是 (usename, workerid)，且每行的 useqx 权限各不相同。
  因此必须以【行=员工】为单位解码权限，不能按 userid 聚合（旧 analyze_permissions.py 有此缺陷）。

链路：机器指纹(computer1/2/3 = CPU ProcessorId/MAC) -> 该端上的员工行 -> useqx 位掩码解码
      -> 功能项(模块+操作) -> 剔除"查询/查看"类(全员基础) -> 专有功能 -> 职能域 -> 岗位画像
数据源：既有只读导出；不连库。
"""
import csv, os, collections

BASE = r'D:\MES\MES客户端解析\数据导出'
TRACE = r'D:\MES\MES数据库解析\集成核查\数据导出\trace_apps.csv'
OUT = r'D:\MES\MES客户端解析\终端画像'
os.makedirs(OUT, exist_ok=True)

def rd(name, base=BASE):
    with open(os.path.join(base, name), encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

power = rd('sys_power.csv')     # ID,HC,CZQX,MKMC,MKID,displayOrder,dataOrder
czy   = rd('sys_czy.csv')       # userid,usename,useqx,workerid,...,computer1..3

ITEMS = {int(r['dataOrder']): (r['MKMC'].strip(), r['CZQX'].strip()) for r in power}

# 全员基础 = "查询/查看"类只读权限（不体现岗位分工）
VIEW_KW = ('查询', '查看', '可以查看', '可以打开', '可以看')
BASE_ITEMS = {o for o, (m, op) in ITEMS.items() if any(k in op for k in VIEW_KW)}
print('功能项 %d 项；"查询/查看"类(排除) %d 项；岗位相关功能项 %d 项'
      % (len(ITEMS), len(BASE_ITEMS), len(ITEMS) - len(BASE_ITEMS)))

# ---- 每行 = 一名员工 ----
emp = []
for r in czy:
    q = (r['useqx'] or '').strip()
    s = {i + 1 for i, ch in enumerate(q) if ch == '1' and (i + 1) in ITEMS}
    emp.append({
        'userid': r['userid'].strip(), 'usename': r['usename'].strip(),
        'workerid': r['workerid'].strip(), 'items': s,
        'machines': [v for c in ('computer', 'computer1', 'computer2', 'computer3')
                     if (v := (r.get(c) or '').strip())],
    })
print('员工行数 %d（唯一 workerid %d）' % (len(emp), len({e['workerid'] for e in emp})))

# ---- 职能域 ----
DOMAINS = {
    '财务/资金': ['资金管理','资金账号','资金预算管理','应付帐款台帐','应付帐款管理','应付款管理',
                '应收帐龄分析','应收款调整','应收管理','反记帐','月末结帐','销售结算单','业务费结算','长江铝价'],
    '技术/品质': ['产品工程','产能','化验与检测','质检标准','质检项目','物料质检'],
    '模具工装': ['模具管理'],
    '生产制造': ['物料生产计划','生成流转','生产设备','委外加工'],
    '销售/客服': ['订单管理','客户资料','销售台帐','销售汇总报表','发货通知','退货管理','配车发货','客户化报表'],
    '采购供应': ['采购计划','采购询价','采购与销售报价','收货通知(物料暂收)'],
    '物料/仓储': ['物料基本信息','物料入库','物料申领','物料领用','原辅料库存','期初物料库存','物料差异分配','主物料清单'],
    '系统/基础': ['操作权限','系统管控','员工与部门信息','单位信息','业务范围','备忘录'],
    '专项/其他': ['其他','其它','预留功能4'],
}
MOD2DOM = {m: d for d, ms in DOMAINS.items() for m in ms}

def profile(items):
    """items = 含查询的基础项集合；返回(专有项, 模块计数, 域计数)"""
    feat = items - BASE_ITEMS
    mods = collections.Counter(ITEMS[o][0] for o in feat)
    doms = collections.Counter(MOD2DOM.get(m, '专项/其他') for m in mods)
    return feat, mods, doms

# ---- 权限模板（22 种左右）----
tpl = collections.defaultdict(list)
for e in emp:
    tpl[frozenset(e['items'])].append(e)

tpl_rows = []
for tno, (key, members) in enumerate(sorted(tpl.items(), key=lambda kv: -len(kv[1])), 1):
    feat, mods, doms = profile(set(key))
    core = collections.Counter({k: v for k, v in doms.items() if k != '专项/其他'})
    tpl_rows.append({
        'template': 'T%02d' % tno, 'members': len(members),
        'items': len(key), 'feat_items': len(feat),
        'sample_names': '、'.join(m['usename'] for m in members[:5]),
        'top_domains': ' > '.join('%s(%d)' % (d, n) for d, n in core.most_common(4)),
        'feature_modules': '、'.join('%s(%d)' % (m, n) for m, n in mods.most_common()),
        'feature_item_names': '、'.join('%s·%s' % (ITEMS[o][0], ITEMS[o][1])
                                       for o in sorted(feat, key=lambda x: (ITEMS[x][0], ITEMS[x][1]))),
    })
with open(os.path.join(OUT, 'permission_templates.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(tpl_rows[0].keys())); w.writeheader(); w.writerows(tpl_rows)

print()
print('=== 权限模板（共 %d 种）===' % len(tpl_rows))
print('%-5s %-6s %-6s %s' % ('模板', '人数', '专有项', '主职能域'))
for t in tpl_rows:
    print('%-5s %-6d %-6d %s' % (t['template'], t['members'], t['feat_items'], t['top_domains']))

# ---- 指纹 -> 员工 ----
fp2e = collections.defaultdict(list)
for e in emp:
    for fp in e['machines']:
        fp2e[fp].append(e)

LOCAL_FP = 'BFEBFBFF000A0653/80-E8-2C-F8-F5-D6'
rows = []
for fp, es in fp2e.items():
    union = set()
    for e in es:
        union |= e['items']
    feat, mods, doms = profile(union)
    core = collections.Counter({k: v for k, v in doms.items() if k != '专项/其他'})
    top = core.most_common()
    if not top:
        role = '仅基础查询'
    elif top[0][1] / max(1, sum(core.values())) >= 0.6:
        role = top[0][0]
    else:
        role = '%s + %s' % (top[0][0], top[1][0]) if len(top) > 1 else top[0][0]
    rows.append({
        'fingerprint': fp, 'is_local': 'Y' if fp == LOCAL_FP else '',
        'employees': len(es), 'names': '、'.join(e['usename'] for e in es),
        'workerids': '、'.join(e['workerid'] for e in es),
        'feat_items': len(feat), 'feat_modules': len(mods),
        'main_role': role,
        'domain_breakdown': '; '.join('%s:%d' % (d, n) for d, n in doms.most_common() if n),
        'feature_modules': '、'.join('%s(%d)' % (m, n) for m, n in mods.most_common()),
    })
rows.sort(key=lambda r: (r['is_local'] != 'Y', -r['feat_items']))
with open(os.path.join(OUT, 'host_role_profile.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)

print()
print('=== 端(指纹)岗位画像 · 共 %d 台 ===' % len(rows))
print('%-46s %-3s %-4s %-24s %s' % ('指纹','本机','员工','绑定员工','主岗'))
for r in rows:
    print('%-46s %-3s %-4d %-24s %s (%d项)' % (r['fingerprint'], r['is_local'], r['employees'],
                                               r['names'][:22], r['main_role'], r['feat_items']))

# ---- 员工明细（按行，供核对）----
with open(os.path.join(OUT, 'employee_profile.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['usename','workerid','userid','items','feat_items','machines','main_role'])
    for e in sorted(emp, key=lambda x: -len(x['items'])):
        feat, mods, doms = profile(e['items'])
        core = collections.Counter({k: v for k, v in doms.items() if k != '专项/其他'})
        w.writerow([e['usename'], e['workerid'], e['userid'], len(e['items']), len(feat),
                    len(e['machines']), ' > '.join(d for d, _ in core.most_common(3))])

# ---- 主机名台账（30 台活跃）----
hosts = collections.Counter(); first = {}; last = {}
if os.path.exists(TRACE):
    for r in rd('trace_apps.csv', r'D:\MES\MES数据库解析\集成核查\数据导出'):
        if r['ApplicationName'] != 'MES Plus': continue
        h = r['HostName']; hosts[h] += int(r['hits'])
        first[h] = min(first.get(h, r['first_seen']), r['first_seen'])
        last[h] = max(last.get(h, r['last_seen']), r['last_seen'])
    with open(os.path.join(OUT, 'active_hosts_30.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(['rank','hostname','hits','first_seen','last_seen','name_hint'])
        for i, (h, n) in enumerate(hosts.most_common(), 1):
            w.writerow([i, h, n, first[h], last[h], {'行销':'销售岗命名','总账':'财务岗命名'}.get(h, '')])
    print()
    print('=== 活跃主机名 %d 台 ===' % len(hosts))

print()
print('产出目录：', OUT)
