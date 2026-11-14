# 量值检查部分实现

`inspectPurchaseQuantitySources(action,business,source)`限内部合成源诊断，不是公共端点或报告producer。先按准确475 B解码，再受权源frame内的tenantId和item/uom/item_uom_conversion完整原行封装解码；不用观察字段填列，不经float，保实际大版、NUL/type/CHECK失败和跨租户/重复源缺口。

目前实际检查正数量、物料启用与引用大版、原主单位、单位scale精确可表示性、价格单位源与独立转换/零价依据需求。数量与计价单位不同不静默套用，出现换算行不等该factor/有效区间/依据/舍入已获得采用；未选准确政策时保missing。无原currency表不等无币种能力，仍须具名独立已准业务规则/当前许可原件；三字母或functional_currency都不自证启用。

本版本刻意尚未绑定独立币种许可源，因此全部outcome仍incomplete，同时零量/分数件/物料停用等真实blocking保留；不是永远删除合法申请。sourcePredicatesComplete/authorSourcesComplete/reportAuthorized恒false。本部分不写report，也不把15作者核计为整个checker已实现，原四Schema登记algorithm.implemented=false保持原样。下一按根采用的独立本地政策/Scope和真实source原行补全币种/单位/普通用途/当前IAM与完整谓词，再整合实际报告事务。

源meta：model161 /tables/12 uom、/15 item、/16 item_uom_conversion；requestedSupplier为真实business_partner /tables/13 +供应商资格/权限等源，尚不在原58capture枚举，须独立版本扩展，不改旧冻结包。所有示例为纯作者测试源，不冒企业issuer或正式库。
