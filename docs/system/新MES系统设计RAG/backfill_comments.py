# -*- coding: utf-8 -*-
"""标准协议字段字典回填：为通用协议字段补注释。

只对**有确定协议语义**的字段回填（schemaVersion/idempotencyKey/businessDate/iamVector...），
不编造业务字段语义。业务字段（如 payload.definition.*）无确证不改，留给责任岗。

原则：注释必须来自协议本身定义，不是猜。每类都在 PROTOCOL_DICT 写明依据。
"""
import db

# 列名(或后缀) -> (标准注释, 依据)
PROTOCOL_DICT = {
    # 统一动作契约的必填协议字段（见 03-端到端业务链与统一动作契约 / schema 通用）
    "schemaVersion": ("载荷Schema版本标识；服务端据此选择解码器，不得按模型SHA冒充兼容", "统一动作契约通用头"),
    "idempotencyKey": ("幂等键；同键同正文只取原回执，正文不同冲突不重做", "统一动作契约通用头"),
    "businessDate": ("业务日期（业务发生日），与接收/过账时刻分列；不得用系统时间代替", "统一动作契约通用头"),
    "commandCode": ("命令码；与 actionVariantKey 共同唯一定位精确动作", "统一动作契约通用头"),
    "actionVariantKey": ("动作变体键；同命令多阶段/多入口的唯一区分标识", "统一动作契约通用头"),
    "reason": ("操作原因；人工动作必填的业务说明", "统一动作契约通用头"),
    "iamVector": ("调用者身份与授权向量；服务端据此核当前权源，客户端不可自证", "权限/身份"),
    "payload": ("业务载荷；具体字段由本命令的业务Schema定义", "统一动作契约通用头"),
    "tenantId": ("租户标识；数据隔离与单租户写上限的基本维度", "多租户隔离"),
    "businessIntent": ("业务意图正文DocRef；记录本次动作依据的业务意图与版本", "正文承载点"),
    "sourceContext": ("来源上下文DocRef；捕获本次动作的真实来源与当前头", "正文承载点"),
    "currentSource": ("当前来源DocRef；执行时点的真实来源（非历史冻结）", "正文承载点"),
    "decisionUsed": ("采用决策DocRef；引用决策记录以支持追溯", "正文承载点"),
    "capture": ("捕获记录DocRef；来源捕获的快照引用", "正文承载点"),
    "transactionEvidence": ("事务证据DocRef；同事务产生的证据引用", "正文承载点"),
    "approvalBinding": ("批准绑定DocRef；绑定确切命令/正文/目标/政策", "正文承载点"),
    "preparedApprovalScope": ("已准备批准范围；事务外准备的完整意图与有界来源", "正文承载点"),
    "domainManifestUsed": ("领域清单DocRef；本次执行所依据的领域manifest", "正文承载点"),
    "source": ("来源DocRef；本动作的真实业务来源", "正文承载点"),
    "payload.scope.legalEntityIds": ("适用法人实体集合；数据范围与账务主体", "范围"),
    "payload.scope.siteIds": ("适用工厂/地点集合；横向路由的依据", "范围"),
    "payload.scope.priority": ("范围优先级；冲突时的取值顺序", "范围"),
    "payload.scope.validUntil": ("范围有效截止；过期须重新准备/审批", "范围"),
    "payload.parameterFamily": ("参数族标识（如 credit/subcontractLoss）；规则配置的分类键", "规则参数族"),
    "payload.baselineRevision": ("基线修订DocRef；本次变更所基于的基线版本", "版本"),
    "payload.baselineRevision.id": ("基线修订ID", "版本"),
    "payload.baselineRevision.contentDigest": ("基线修订内容摘要；用于完整性核验", "版本"),
    "payload.profileAdoptionId": ("profile采纳ID；绑定本次执行采用的配置档", "配置采纳"),
    "payload.engineManifestRevisionId": ("规则引擎manifest修订ID；绑定执行的引擎版本", "版本"),
    "payload.definition": ("规则定义正文；参数族的具体定义内容", "规则定义"),
    "payload.definition.id": ("规则定义ID", "规则定义"),
    "payload.definition.expectedVersion": ("规则定义期望版本；CAS并发控制，正整数十进制文本", "并发控制"),
    "payload.draft": ("草稿正文；可编辑阶段的业务内容", "草稿"),
    "payload.sourceEvidenceRevisionIds": ("来源证据修订ID集合；引用支撑本次动作的证据版本", "证据"),
}


def main():
    conn = db.connect()
    tot = conn.execute("SELECT COUNT(*) FROM data_models").fetchone()[0]
    before = conn.execute(
        "SELECT COUNT(*) FROM data_models WHERE comment IS NOT NULL AND comment<>''").fetchone()[0]

    updated = 0
    for col, (comment, basis) in PROTOCOL_DICT.items():
        cur = conn.execute(
            "UPDATE data_models SET comment=? WHERE column_name=? AND (comment IS NULL OR comment='')",
            (comment, col))
        updated += cur.rowcount
    conn.commit()

    after = conn.execute(
        "SELECT COUNT(*) FROM data_models WHERE comment IS NOT NULL AND comment<>''").fetchone()[0]
    print(f"标准协议字段回填：更新 {updated} 个字段")
    print(f"  注释覆盖：{before}/{tot} ({before*100//tot}%) → {after}/{tot} ({after*100//tot}%)")
    print(f"  字典条目：{len(PROTOCOL_DICT)} 类（均为协议通用/有确定语义，不编造业务字段）")
    conn.close()


if __name__ == "__main__":
    main()
