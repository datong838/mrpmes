# -*- coding: utf-8 -*-
"""
build_form_catalogue.py -- 窗体功能目录构建（纯本地只读）
输入：窗体解析/form_inventory.csv + 数据库解析/数据导出/columns.csv
输出：form_catalogue.csv / form_purpose.json / MES_窗体功能全解.md / MES_窗体功能树_xd2025.html
"""
import os, re, csv, json, html
from collections import defaultdict, Counter

ROOT = r"D:\MES\MES客户端解析"
FIN = os.path.join(ROOT, "窗体解析", "form_inventory.csv")
COLS = r"D:\MES\MES数据库解析\数据导出\columns.csv"
OUTDIR = os.path.join(ROOT, "窗体解析")
RPT = os.path.join(ROOT, "报告文档")
os.makedirs(RPT, exist_ok=True)

# ---------------- 域词典（按 caption 关键词，顺序即优先级） ----------------
DOMAINS = [
    ("⑳ 通用选择器/查询弹窗", ["选择", "选取", "查询条件", "选择器"]),
    ("① 客户订单", ["订单管理", "订单录入", "订单PO", "调整订单", "更改订单", "订单日历",
                    "订单排产", "订单流转", "订单生产", "调拨订单", "作业令", "订单批次",
                    "订单工艺", "编辑订单工序", "订单批次交付", "预示订单"]),
    ("③ 模具管理", ["模具", "工装"]),
    ("④ 委外加工", ["委外", "外协"]),
    ("② 生产与排产", ["排产", "生产计划", "生产产量", "班组生产", "材质日历", "色质日历",
                      "工序报工", "工序信息", "作业次序", "欠料", "未产订单", "设置间隔天数",
                      "设备产能", "工艺路线", "加工编号", "材质统计", "超计划", "成品率",
                      "流转平衡", "物料需求", "内部库存明细", "理论订单库存", "生产线状态",
                      "作业时间", "工序排产", "产品流转", "班组工作日历", "产能分析",
                      "流水数据", "图纸"]),
    ("⑤ 销售发货", ["发货", "配车", "计划发货"]),
    ("⑥ 销售结算与应收", ["销售结算", "销售发票", "应收", "未开票", "销售汇总", "回笼",
                          "资金日记账", "对账", "销售退回", "销售定价", "报价"]),
    ("⑲ 长江铝价/期货", ["铝价", "铝锭价格", "期货", "套期保值"]),
    ("⑦ 采购与应付资金", ["采购", "询价", "讯价", "应付", "核准采购", "资金帐号", "资金台帐",
                          "资金计划", "反记账", "供应商"]),
    ("⑧ 材料出入库与库存", ["出库", "入库", "物料盘点", "库存", "废铝", "现货平衡", "领用",
                            "原辅料", "铝棒材质库存", "材料采购入库", "申请物料", "材料差异"]),
    ("⑨ 仓库与物料", ["物料基础", "物料信息", "物料BOM", "库位", "物料质量", "客户投诉",
                      "材料备注", "物料清单", "物料类别", "物料用量", "用量计算"]),
    ("⑪ 质检化验", ["质检", "化验", "检验", "检查项目"]),
    ("⑫ 设备与能源", ["设备", "能耗", "抄表", "挤压机型"]),
    ("⑬ 薪资管理", ["工资"]),
    ("⑭ 文档审批", ["文档", "发布消息", "消息通知", "知道多一点", "备忘录"]),
    ("⑮ 业务费结算", ["业务费", "销售费用", "销售运费", "运费"]),
    ("⑯ 系统与权限", ["操作与权限", "操作日志", "数据修改", "单据锁定", "桌面保护", "会计期间",
                      "打印", "显示列", "模板单元格", "批注", "提示", "设置", "工具", "关于",
                      "确认", "登录", "导入数据"]),
    ("⑩ 基础资料", ["往来企业", "单位信息", "部门与员工", "员工", "职务", "材料材质", "包装方式",
                    "产品工程", "工艺工序", "客户定制", "产品定价", "定价", "类别", "材质",
                    "产品", "价格"]),
    ("⑰ 报表查询", ["报表", "统计", "进出存", "一览", "明细帐", "台帐", "消耗统计", "小助手"]),
    ("⑱ 结帐与计算", ["结帐", "结账", "记账"]),
]

SYSTEMISH = ["TDataModule3", "TQR", "TLoginDialog", "TPasswordDialog", "TfmStringGridExEdit",
             "Tfrmabout", "Tfrmlogin", "TfrmWaitForm", "Tfrmsplash", "TFRMMAIN", "Tfrmguid",
             "Tsysreport", "Tfrmkeyclose", "TfrmInfoWnd", "TfrmShowInfo", "TfrmTemTool",
             "Tfrmwriteinfo", "Tfrminfocall", "TwokererBusiTime", "Tfrmknowmuch"]

ACTIONS = ["新建", "新增", "新企业", "新类别", "修改", "保存", "删除", "查询", "刷新", "打印",
           "打印设置", "审核", "送审", "驳回", "导入", "导出", "退出", "确认", "取消", "全选",
           "全不选", "同步", "合计", "结算", "提交", "撤销", "锁定", "解锁", "重置", "排序",
           "生成", "复制", "上移", "下移", "批量", "调整", "浏览", "预览", "回退", "作废", "反审"]


def classify(cls, cap):
    if cls in SYSTEMISH or cls.startswith("TQR"):
        return "㉑ 系统/第三方组件"
    if cls in ("Tfrmguid", "TFRMMAIN"):
        return "㉑ 系统/第三方组件"
    for dom, kws in DOMAINS:
        for kw in kws:
            if kw in cap:
                return dom
    return "⚠ 待定"


def main():
    cols = list(csv.DictReader(open(COLS, encoding='utf-8-sig')))
    field2tables = defaultdict(set)
    for r in cols:
        c = (r["column_name"] or "").strip().lower()
        t = (r["table_name"] or "").strip()
        if c and t:
            field2tables[c].add(t)

    rows = list(csv.DictReader(open(FIN, encoding='utf-8-sig')))
    out = []
    dom_count = Counter()
    dom_forms = defaultdict(list)

    for r in rows:
        cls = r["form_class"].strip()
        cap = (r["caption"] or "").strip()
        fields = [x for x in (r["fields"] or "").split(";") if x]
        texts = [x for x in (r["texts"] or "").split(" | ") if x]

        score = Counter()
        for f in fields:
            for t in field2tables.get(f.lower(), ()):
                score[t] += 1
        n = len(fields)
        cands = []
        for t, s in score.most_common(8):
            if n == 0:
                break
            if s >= 2 or (n <= 4 and s >= 1) or s / max(n, 1) >= 0.25:
                cands.append("%s(%d)" % (t, s))
        tables = ";".join(cands)

        ops = [t for t in texts if any(a in t for a in ACTIONS) and len(t) <= 8]
        ops = list(dict.fromkeys(ops))

        dom = classify(cls, cap)
        if cls.startswith("TfrmChoose") or cls.startswith("TFrmChoose") or \
           cls.startswith("TfrmChose") or cls.startswith("Tfrmchoose") or \
           cls.startswith("TFrmzxd") or cls.startswith("TFrmfind") or \
           cls.startswith("Tfrmfind"):
            dom = "⑳ 通用选择器/查询弹窗"

        purpose = cap
        out.append({
            "form_class": cls, "caption": cap, "domain": dom,
            "n_fields": n, "has_grid": r["has_grid"],
            "candidate_tables": tables,
            "operations": ";".join(ops[:14]),
            "ui_texts": " | ".join(texts[:40]),
            "fields": ";".join(fields),
        })
        dom_count[dom] += 1
        dom_forms[dom].append((cls, cap))

    out.sort(key=lambda x: (x["domain"], x["form_class"].lower()))
    with open(os.path.join(OUTDIR, "form_catalogue.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
    with open(os.path.join(OUTDIR, "form_purpose.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)

    print("forms:", len(out))
    for d, c in dom_count.most_common():
        print(f"  {d:<22} {c}")
    und = dom_count.get("⚠ 待定", 0)
    return out, dom_count


if __name__ == "__main__":
    main()
