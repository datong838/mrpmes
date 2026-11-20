# -*- coding: utf-8 -*-
"""契约前缀 → 520 业务模块(M01-M18) 完整映射。

原 contracts.py 的 ALIAS_MAP 只覆盖初期 17 个前缀；契约扩到 595 后新增 70 个前缀
（master/access/energy/mold/maintenance/improvement/fundPlan/transport/...），
本表按业务语义补齐。映射为**推断**，confidence 标注，low 需责任岗校正。

520 的 18 模块：
  M01客户订单与交付承诺 M02产品工程与工艺BOM M03计划排程与生产执行
  M04质量化验追溯与客诉 M05模具工装 M06采购供应与委外 M07仓储物流与交付
  M08财务成本经营与套保 M09人事组织与薪资 M10设备维修与能源
  M11文档报表权限与平台 M12域岗Wiki与知识治理 M13AI辅助与执行治理
  M14统一动作契约与接口 M15权威事实数据库 M16端云运行时
  M17迁移双轨与切换 M18项目记忆与文档治理
"""

# prefix(去掉 M- 后) -> (业务模块, 置信度, 说明)
DOMAIN_MAP = {
    # ---- M01 客户订单与交付承诺 ----
    "order": ("M01", "high", "订单"),
    "demand": ("M01", "high", "需求"),
    "quote": ("M01", "high", "报价"),
    "customerConfirmation": ("M01", "medium", "客户确认"),
    "customerAuthority": ("M01", "medium", "客户授权"),
    "delegation": ("M01", "low", "委托可能属权限，待确认"),
    "agreement": ("M01", "low", "协议可能跨订单/采购"),
    "commission": ("M01", "low", "佣金归属待确认"),

    # ---- M02 产品工程与工艺BOM ----
    "engineering": ("M02", "high", "工程"),
    "formula": ("M02", "low", "配方可能属工程或质量"),
    "master": ("M02", "medium", "主数据偏工程/物料"),
    "masterData": ("M02", "medium", "主数据"),
    "materialConversion": ("M02", "medium", "物料换算"),
    "auxMaterial": ("M02", "medium", "辅料"),
    "processPrice": ("M02", "low", "工序价格可能属工程或成本"),
    "qualification": ("M02", "low", "资格可能属质量或工程"),

    # ---- M03 计划排程与生产执行 ----
    "production": ("M03", "high", "生产"),
    "schedule": ("M03", "high", "排程"),
    "productionResource": ("M03", "medium", "生产资源"),
    "resource": ("M03", "low", "资源待确认"),
    "resourcePool": ("M03", "low", "资源池"),
    "simulation": ("M03", "medium", "仿真"),
    "label": ("M03", "low", "标签可能属生产或仓储"),

    # ---- M04 质量化验追溯与客诉 ----
    "quality": ("M04", "high", "质量"),
    "qualityCase": ("M04", "high", "质量案例"),
    "inspection": ("M04", "high", "检验"),
    "sampling": ("M04", "medium", "抽样"),

    # ---- M05 模具工装 ----
    "mold": ("M05", "high", "模具"),

    # ---- M06 采购供应与委外 ----
    "purchase": ("M06", "high", "采购"),
    "supplier": ("M06", "high", "供应商"),
    "subcontract": ("M06", "medium", "委外"),
    "receipt": ("M06", "medium", "收货"),

    # ---- M07 仓储物流与交付 ----
    "inventory": ("M07", "high", "库存"),
    "material": ("M07", "medium", "物料"),
    "delivery": ("M07", "high", "交付"),
    "return": ("M07", "high", "退货"),
    "transport": ("M07", "high", "运输"),
    "shipment": ("M07", "high", "发运"),

    # ---- M08 财务成本经营与套保 ----
    "payment": ("M08", "high", "付款"),
    "bill": ("M08", "high", "票据"),
    "expense": ("M08", "high", "费用"),
    "cost": ("M08", "high", "成本"),
    "settlement": ("M08", "high", "结算"),
    "invoice": ("M08", "high", "发票"),
    "period": ("M08", "high", "期间"),
    "opening": ("M08", "medium", "期初"),
    "fundPlan": ("M08", "high", "资金计划"),
    "bankAccount": ("M08", "high", "银行账户"),
    "cashAccount": ("M08", "high", "现金账户"),
    "hedge": ("M08", "high", "套保"),
    "exposure": ("M08", "high", "敞口"),
    "interest": ("M08", "medium", "利息"),
    "commercial": ("M08", "medium", "商业票据"),
    "correction": ("M08", "low", "纠正跨域，待确认"),
    "businessLock": ("M08", "low", "业务锁跨域，待确认"),

    # ---- M09 人事组织与薪资 ----
    "payroll": ("M09", "high", "薪资"),
    "employee": ("M09", "high", "员工"),

    # ---- M10 设备维修与能源 ----
    "equipment": ("M10", "high", "设备"),
    "energy": ("M10", "high", "能源"),
    "maintenance": ("M10", "high", "维修"),
    "device": ("M10", "medium", "设备"),
    "sourceDevice": ("M10", "low", "来源设备待确认"),
    "terminal": ("M10", "low", "终端可能属平台"),

    # ---- M11 文档报表权限与平台 ----
    "access": ("M11", "high", "访问权限"),
    "policy": ("M11", "medium", "政策"),
    "dictionary": ("M11", "high", "字典"),
    "template": ("M11", "high", "模板"),
    "output": ("M11", "high", "输出"),
    "dataset": ("M11", "high", "数据集"),
    "import": ("M11", "medium", "导入"),
    "notification": ("M11", "high", "通知"),
    "price": ("M11", "low", "价格可能属销售或工程"),
    "source": ("M11", "low", "来源通用"),
    "sourceIdentity": ("M11", "low", "来源身份"),
    "file": ("M11", "medium", "文件"),
    "document": ("M11", "medium", "文档"),
    "content": ("M11", "medium", "内容"),
    "rule": ("M11", "low", "规则配置平台"),
    "rulePolicy": ("M11", "low", "规则策略"),
    "ruleEvaluation": ("M11", "low", "规则评估"),

    # ---- M12 Wiki与知识治理 ----
    "wiki": ("M12", "high", "Wiki"),

    # ---- M13 AI ----
    "ai": ("M13", "high", "AI"),

    # ---- M14 统一动作契约与接口 ----
    "draft": ("M14", "low", "草稿工作流，待确认"),
}

# 低频/兜底
DEFAULT_MODULE = ("M11", "low", "未识别前缀兜底 M11 平台，待人工确认")


def lookup(alias_module):
    """alias_module 形如 M-rule / M-quality。返回 (parent, confidence, note)。"""
    if not alias_module:
        return DEFAULT_MODULE
    key = alias_module[2:] if alias_module.startswith("M-") else alias_module
    return DOMAIN_MAP.get(key, DEFAULT_MODULE)
