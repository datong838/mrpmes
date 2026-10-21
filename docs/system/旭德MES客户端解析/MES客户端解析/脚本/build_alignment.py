# -*- coding: utf-8 -*-
"""
build_alignment.py  --  READ ONLY local analysis (NO db connection)

Build the three-way alignment matrix:
    permission module  ->  business domain  ->  {tables, procedures, views}
plus the access-path classification per table:
    is it touched by a stored procedure?  is it referenced by the client exe?

Inputs (all read-only, already exported):
  D:\\MES\\MES数据库解析\\数据导出\\{tables,procedures,views,functions}.csv
  D:\\MES\\MES客户端解析\\数据导出\\{sys_power_modules,sys_power_catalogue}.csv
  D:\\MES\\MES客户端解析\\对齐分析\\{client_object_refs,object_uses_table}.csv

Outputs -> D:\\MES\\MES客户端解析\\对齐分析\\
  domain_objects.csv     domain | modules | kind | object | via_client | via_sp
  domain_summary.csv     domain | modules | counts
  table_access_path.csv  table | domain | sp_count | sp_refs | client_ref | path
  unclassified.csv
  _alignment_summary.txt
"""
import csv, os, io
from collections import defaultdict

DB  = r"D:\MES\MES数据库解析\数据导出"
CD  = r"D:\MES\MES客户端解析\数据导出"
AL  = r"D:\MES\MES客户端解析\对齐分析"
os.makedirs(AL, exist_ok=True)


def rows_of(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


tables = [r["table_name"].strip() for r in rows_of(os.path.join(DB, "tables.csv"))]
procs  = [r["proc_name"].strip() for r in rows_of(os.path.join(DB, "procedures.csv"))]
views  = [r["view_name"].strip() for r in rows_of(os.path.join(DB, "views.csv"))]
funcs  = [r["object_name"].strip() for r in rows_of(os.path.join(DB, "functions.csv"))]

cliref = {r["object_name"].strip() for r in rows_of(os.path.join(AL, "client_object_refs.csv"))
          if int(r["total"]) > 0}
tbl_by_sp = defaultdict(set)
for r in rows_of(os.path.join(AL, "object_uses_table.csv")):
    tbl_by_sp[r["table_or_view"].strip()].add(r["object_name"].strip())

# ---------------------------------------------------------------- domains
# matched in order; first keyword hit wins.  keyword matched on lowercase name
DOMAINS = [
    ("㉑ 系统内置",     [], ["sp_alterdiagram", "sp_creatediagram", "sp_dropdiagram",
                            "sp_helpdiagram", "sp_renamediagram", "sp_upgraddiagram",
                            "fn_diagramobjects", "sysdiagrams"]),
    ("⑳ 临时/中间对象", [], ["temp"]),
    ("① 客户订单",     ["订单管理"], ["khdd"]),
    ("② 生产与排产",   ["生成流转", "物料生产计划"],
        ["produce", "finishdetails", "schedul", "scbz", "materialneed", "materilneed",
         "packag", "productionrate", "pld", "wjgbl", "sccl", "shd", "objpmorder",
         "pmforbm", "order_job", "cpzpgx", "cppdsj", "cpdb", "close_schedul", "cpqcpdb",
         "now_clkc", "orderschedul", "ordernododate"]),
    ("③ 模具管理",     ["模具管理"], ["mj", "modal", "moudle", "model"]),
    ("④ 委外加工",     ["委外加工"], ["outdo"]),
    ("⑤ 销售发货",     ["发货通知", "配车发货"],
        ["xsfhd", "fhd", "sail", "carriage", "carmanage", "chang_fhzt", "thjl"]),
    ("⑥ 销售结算与应收", ["销售结算单", "销售台帐", "销售汇总报表",
                          "应收管理", "应收款调整", "应收帐龄分析"],
        ["xsjs", "sailbill", "yszk", "interest", "percoutomer_income", "ys", "hkhl"]),
    ("⑦ 采购与应付资金", ["采购计划", "采购询价", "采购与销售报价",
                          "应付款管理", "应付帐款管理", "应付帐款台帐",
                          "资金管理", "资金预算管理", "资金账号", "反记帐"],
        ["cljhcgd", "clcg", "cgsq", "cgxq", "prate", "sailprice", "price",
         "yf", "fkrjz", "future", "accbook", "billcancel", "bankacc", "accset",
         "orderpaydet", "bjxx", "quinfo"]),
    ("⑧ 材料出入库与库存", ["物料入库", "收货通知(物料暂收)", "物料申领",
                            "物料领用", "原辅料库存"],
        ["clrk", "clck", "clpd", "clshd", "clzj", "cllb", "clcz", "clqcpdb",
         "wasteout", "waste", "myclk", "wlk", "clkc", "cljz"]),
    ("⑨ 仓库与物料",   ["物料基本信息", "主物料清单", "物料差异分配", "期初物料库存"],
        ["wlmz", "wlp", "wlgy", "wlztz", "wlxh", "wlfl", "wljg", "wlpd", "wlquinfo",
         "yearinit", "store"]),
    ("⑩ 基础资料",     ["单位信息", "客户资料", "员工与部门信息"],
        ["pub", "employee", "customersheet", "gybase", "passgy", "dwxx", "ygxx",
         "bmxx", "clxx", "khxx", "dqxx", "gyxx"]),
    ("⑪ 质检化验",     ["质检标准", "质检项目", "物料质检", "化验与检测"],
        ["qaitem", "jcyzl", "lhysj", "hysj", "zjd", "qa"]),
    ("⑫ 设备与能源",   ["生产设备"],
        ["sbrepair", "sbyzjl", "pubsb", "energymeter", "edevice", "sbxx"]),
    ("⑬ 薪资管理",     [], ["salary", "wages", "ygscjl"]),
    ("⑭ 文档审批",     ["备忘录"], ["doc", "lblset", "ywfj"]),
    ("⑮ 业务费结算",   ["业务费结算"], ["sellfee"]),
    ("⑯ 系统与权限",   ["系统管控", "操作权限", "业务范围"],
        ["sys_", "czrz", "gypcpower", "czqx", "user", "czsm", "serverdate",
         "sheet", "inforcall"]),
    ("⑰ 报表查询",     ["客户化报表"], ["look_", "view_", "rep", "rpt"]),
    ("⑱ 结帐与计算",   ["月末结帐"], ["cacu", "db_", "kjqj", "cljz", "fjz"]),
    ("⑲ 长江铝价",     ["长江铝价"], ["cjalprice", "color"]),
]

# explicit fallbacks for objects whose name gives no keyword
SUPPLEMENT = {
    "pass_wlGyStore": "⑨ 仓库与物料", "wlQuInfo": "⑨ 仓库与物料",
    "pubdqxx": "⑩ 基础资料", "pubgylb": "⑩ 基础资料", "pubzcdw": "⑩ 基础资料",
    "pubzjd": "⑩ 基础资料", "pubczsm": "⑩ 基础资料", "pubYgxxTips": "⑩ 基础资料",
    "pubjjfs": "⑩ 基础资料", "kjqj": "⑱ 结帐与计算", "zjlcd": "⑪ 质检化验",
    "clpdblr": "⑧ 材料出入库与库存", "khGoodsDetails": "① 客户订单",
    "orderPayDet": "⑦ 采购与应付资金", "orderSchedulDetails": "② 生产与排产",
    "orderNoDoDate": "② 生产与排产", "customersheet": "⑩ 基础资料",
    "productionrate": "② 生产与排产", "myclkcpdbml": "⑧ 材料出入库与库存",
    "DB_cljz": "⑱ 结帐与计算", "DB_kjqj": "⑱ 结帐与计算", "db_fjz": "⑱ 结帐与计算",
    "DB_CPPDSJ": "② 生产与排产", "DB_DelQCSHD": "⑧ 材料出入库与库存",
    "chang_fhzt": "⑤ 销售发货", "change_cpzpgx": "② 生产与排产",
    "edit_cpzpgx": "② 生产与排产", "close_schedul": "② 生产与排产",
    "del_cpdbdml": "② 生产与排产", "del_cpqcpdbml": "② 生产与排产",
    "edit_sccl": "② 生产与排产", "edit_wjgbl": "② 生产与排产",
    "edit_sclzfk": "② 生产与排产", "edit_wastAlRk": "⑧ 材料出入库与库存",
    "edit_shd": "② 生产与排产", "edit_SchedulDetails": "② 生产与排产",
    "pld_statu": "② 生产与排产", "now_clkc": "⑧ 材料出入库与库存",
    "get_serverdate": "⑯ 系统与权限", "edit_czsm": "⑯ 系统与权限",
    "edit_sheet": "⑰ 报表查询", "edit_sheetuseperson": "⑰ 报表查询",
    "edit_zjd": "⑪ 质检化验", "DB_AddZJD": "⑪ 质检化验", "DB_AddZJXX": "⑪ 质检化验",
    "DB_CancelZJXX": "⑪ 质检化验", "DB_DelZJD": "⑪ 质检化验",
    "DB_AddCpzjd": "⑪ 质检化验", "DB_DelCpzjd": "⑪ 质检化验",
    "DB_EditCpzjd": "⑪ 质检化验", "edit_other_sellfee": "⑮ 业务费结算",
    "edit_modelInOut": "③ 模具管理", "edit_modelWhjl": "③ 模具管理",
    "modelWhjl": "③ 模具管理", "modelInOut": "③ 模具管理",
    "modalLblRelation": "③ 模具管理", "edit_wastOut": "⑧ 材料出入库与库存",
    "wasteOutDetails": "⑧ 材料出入库与库存", "wasteOutCata": "⑧ 材料出入库与库存",
    "edit_sbxx": "⑫ 设备与能源", "edit_clxx": "⑩ 基础资料",
    "edit_new_gyxx": "⑩ 基础资料", "edit_bjxx": "⑦ 采购与应付资金",
    "edit_quInfo": "⑦ 采购与应付资金", "edit_czqx": "⑯ 系统与权限",
    "edit_dqxx": "⑩ 基础资料", "edit_dwxx": "⑩ 基础资料",
    "edit_khxx": "⑩ 基础资料", "edit_bmxx": "⑩ 基础资料",
    "edit_ygxx": "⑩ 基础资料", "fun_getPY": "⑯ 系统与权限",
    "edit_MaterilNeed": "② 生产与排产", "edit_new_MaterilNeed": "② 生产与排产",
    "edit_2025MaterilNeed": "② 生产与排产", "materialNeedDetails": "② 生产与排产",
    "materialNeedCata": "② 生产与排产", "materialNeedBindScsb": "② 生产与排产",
    "edit_FinishDetails": "② 生产与排产", "edit_2024FinishDetails": "② 生产与排产",
    "edit_2026FinishDetails": "② 生产与排产", "edit_2025xsfhdnr": "⑤ 销售发货",
    "edit_2025xsjsdnr": "⑥ 销售结算与应收", "edit_2025wlmz": "⑨ 仓库与物料",
    "edit_khddColor": "① 客户订单", "edit_rkdgj": "⑧ 材料出入库与库存",
    "edit_wlfl": "⑨ 仓库与物料", "edit_wlxhTotalFinished": "⑨ 仓库与物料",
    "edit_rkclcx": "⑧ 材料出入库与库存", "edit_rkdpldh": "⑧ 材料出入库与库存",
    "edit_wlztz": "⑨ 仓库与物料", "edit_wfkqcye": "⑦ 采购与应付资金",
    "edit_yfkqcye": "⑦ 采购与应付资金", "edit_yfwlztz": "⑦ 采购与应付资金",
    "edit_wlkqcye": "⑨ 仓库与物料", "edit_new_clrkd": "⑧ 材料出入库与库存",
    "edit_cllb": "⑧ 材料出入库与库存", "edit_clqcpdb": "⑧ 材料出入库与库存",
    "edit_clqcpdbnr": "⑧ 材料出入库与库存", "edit_clckdnr": "⑧ 材料出入库与库存",
    "edit_clcgdnr": "⑦ 采购与应付资金", "edit_clcgdml": "⑦ 采购与应付资金",
    "edit_cgsqdnr": "⑦ 采购与应付资金", "edit_rkdgml": "⑧ 材料出入库与库存",
    "edit_fkrjz": "⑦ 采购与应付资金", "edit_fjhjh_xsfhdnr": "⑤ 销售发货",
    "edit_jhfhdnr": "⑤ 销售发货", "edit_xsfhdnr": "⑤ 销售发货",
    "edit_xsjsdnr": "⑥ 销售结算与应收", "edit_sailBill": "⑥ 销售结算与应收",
    "edit_thjl": "⑤ 销售发货", "edit_hysj": "⑪ 质检化验",
    "edit_khddml": "① 客户订单", "edit_khddnr": "① 客户订单",
    "edit_khddcpzpgx": "① 客户订单", "edit_mjshd": "③ 模具管理",
    "edit_mjsyjl": "③ 模具管理", "edit_wlpd": "⑨ 仓库与物料",
    "edit_wlmz": "⑨ 仓库与物料", "edit_wlk": "⑧ 材料出入库与库存",
    "edit_prate": "⑦ 采购与应付资金", "edit_delcpzy": "② 生产与排产",
    "edit_outDoBill": "④ 委外加工", "edit_outDoRkd": "④ 委外加工",
    "edit_outDoCkd": "④ 委外加工", "edit_outDoCapactiyPrice": "④ 委外加工",
    "edit_CarManage": "⑤ 销售发货", "edit_carriage": "⑤ 销售发货",
    "edit_call": "⑤ 销售发货", "edit_flzjtj": "⑤ 销售发货",
    "audit_clcgdnr": "⑦ 采购与应付资金", "cacu_flow_wlGyStore": "⑨ 仓库与物料",
    "cacu_khddPmDetails": "① 客户订单", "cacu_2025FinishDetails": "② 生产与排产",
    "clear_czrz": "⑯ 系统与权限", "channge_hkhl": "⑥ 销售结算与应收",
    "hkhl": "⑥ 销售结算与应收", "interest": "⑥ 销售结算与应收",
    "look_2026innerStore": "⑨ 仓库与物料", "look_2027innerStore": "⑨ 仓库与物料",
    "look_yfzkmxz": "⑦ 采购与应付资金", "look_new_yfzkmxz": "⑦ 采购与应付资金",
    "look_yfkye": "⑦ 采购与应付资金", "look_yfzkjj": "⑦ 采购与应付资金",
    "look_hkhl": "⑥ 销售结算与应收",
}

NON_BUSINESS = {"㉑ 系统内置", "⑳ 临时/中间对象"}


def classify(name):
    if name in SUPPLEMENT:
        return SUPPLEMENT[name]
    low = name.lower()
    for dom, mods, kws in DOMAINS:
        for k in kws:
            if k in low:
                return dom
    return None


domain_mods = {d: m for d, m, _ in DOMAINS}
DOMAIN_ORDER = [d for d, _, _ in DOMAINS]

dom_objs = defaultdict(lambda: defaultdict(list))
unclassified = []
for kind, lst in (("table", tables), ("procedure", procs),
                  ("view", views), ("function", funcs)):
    for n in lst:
        d = classify(n)
        if d:
            dom_objs[d][kind].append(n)
        else:
            unclassified.append([kind, n])

# ---------------------------------------------------- domain_objects.csv
with open(os.path.join(AL, "domain_objects.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["domain", "permission_modules", "kind", "object",
                "via_client", "via_sp_count", "via_sp"])
    for d in DOMAIN_ORDER:
        for kind in ("table", "procedure", "view", "function"):
            for n in sorted(dom_objs[d][kind]):
                sp = sorted(tbl_by_sp.get(n, [])) if kind == "table" else []
                w.writerow([d, "|".join(domain_mods[d]), kind, n,
                            "Y" if n in cliref else "N", len(sp), ";".join(sp)])

# ---------------------------------------------------- domain_summary.csv
mod_items = {}
for r in rows_of(os.path.join(CD, "sys_power_modules.csv")):
    mod_items[r["module"].strip()] = int(r["items"])

with open(os.path.join(AL, "domain_summary.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["domain", "type", "permission_modules", "n_permission_items",
                "n_tables", "n_procs", "n_views", "n_functions",
                "tables_in_client", "procs_in_client"])
    for d in DOMAIN_ORDER:
        t, p, v, fu = (dom_objs[d]["table"], dom_objs[d]["procedure"],
                       dom_objs[d]["view"], dom_objs[d]["function"])
        w.writerow([d, "non-business" if d in NON_BUSINESS else "business",
                    "|".join(domain_mods[d]),
                    sum(mod_items.get(m, 0) for m in domain_mods[d]),
                    len(t), len(p), len(v), len(fu),
                    sum(1 for x in t if x in cliref),
                    sum(1 for x in p if x in cliref)])

# ---------------------------------------------------- table_access_path.csv
with open(os.path.join(AL, "table_access_path.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["table", "domain", "sp_count", "sp_refs", "client_ref", "access_path"])
    for t in sorted(tables):
        sp = sorted(tbl_by_sp.get(t, []))
        c = t in cliref
        path = ("SP+Client" if sp and c else "SP only" if sp
                else "Client direct" if c else "unused?")
        w.writerow([t, classify(t) or "", len(sp), ";".join(sp),
                    "Y" if c else "N", path])

with open(os.path.join(AL, "unclassified.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["kind", "object"])
    w.writerows(sorted(unclassified))

# ---------------------------------------------------- summary
s = io.StringIO()
s.write("build_alignment  (READ ONLY local analysis, NO db connection)\n\n")
s.write("%-18s %-5s %-5s %-5s %-5s %-9s %-9s\n" %
        ("domain", "tbl", "proc", "view", "fnc", "tbl@cli", "proc@cli"))
for d in DOMAIN_ORDER:
    t, p = dom_objs[d]["table"], dom_objs[d]["procedure"]
    s.write("%-18s %-5d %-5d %-5d %-5d %-9d %-9d\n" % (
        d, len(t), len(p), len(dom_objs[d]["view"]), len(dom_objs[d]["function"]),
        sum(1 for x in t if x in cliref), sum(1 for x in p if x in cliref)))
tot = len(tables) + len(procs) + len(views) + len(funcs)
s.write("\nclassified = %d / %d   unclassified = %d\n" %
        (tot - len(unclassified), tot, len(unclassified)))
if unclassified:
    s.write("  " + ", ".join("%s:%s" % (k, n) for k, n in unclassified) + "\n")
open(os.path.join(AL, "_alignment_summary.txt"), "w", encoding="utf-8").write(s.getvalue())
print(s.getvalue())
