# issuer v2：准确主体观察与真实draft状态版

新文件 reconciliationApprovalIssuer.v2.mjs；旧510源、9c contracts以及旧运行原件保不改。API仍同factory/create/issue/readOriginal/planUse/verifyUse，不接UI或实际Root。新issuer版本LOCAL.QLT02.reconciliation-approval-issuer.2及新LOCAL内容角色URI，不重签旧owner/键/R；target仍引用准确已固定的reconciliation-target.1结构。

准确读源及12表安装义务见“绑定原子安装接续/读源结论.md”。binding本身已有合法390 kind；formal subject mapping不足与新LOCAL支持边界未因这次修复消失。

## 三项修复

1. 选择维持真实attempt控制作为approval_instance.subject_id。step.subject_row_version固定原attempt业务CAS（当前定向投影为4），不是draft1/2/3，也不是目录row_version。最后批准、binding建立或后续Root动作均不回填该历史观察。
2. draft真实版独立维护：新建draft1；validate只写报告不改draft；submit draft→submitted且1→2；本LOCAL单必需独立步骤最终批准/拒绝时submitted→approved/rejected且2→3；bind只建立绑定，不再进draft版。pending withdraw把draft2→withdrawn3，原pending实例cancelled进自身版，原步骤和subject观察不改；合法editable revise正文及currentRevision变更再进draft版。submitted冻结期间及approved/bound不能绕过撤回/治理直接改稿。这里采用准确148的实际状态责任，不把该旧Suite类型自动当归约新LOCAL授权。
3. 已approved/bound普通withdraw或revoke没有真实独立governing来源，明确拒，approved实例/原step/draft/binding完全保留。只支持真实pending withdraw。完整撤准治理链列后继未做，不加假governing ID。当前source.read/issue撤权只控制读/消费资格，不把原approved事实改成cancelled。

## dependency supporting角色

readOriginal新增 dependencyObjectReferences，封闭LOCAL.QLT02.approval-dependency-object-refs.1正文及完整bodyBytes/digest/Schema/Schema bytes。每项明列 sourceObjectRef(objectId/purpose/sourceSchemaId/versionMode/observedVersion/bodyDigest/contentDigest) 与 formalSubjectRef=NULL；original161Compatible=false，formalSubjectRegistrationNotProvided=true。它是来源投影与差额说明，不是实际390目录注册。

旧行候选的subject_id仍是LOCAL source object定位，不得将其冒正式161 snapshot/member subject FK通过。主线安装前须真实existing390 objectRef→subjectRef适配；缺正式实体的LOCAL policy/capture保独立supporting角色，不造UUID或kind填洞。

## 定向证据

v2-draft-semantics-01.json：20/20，起止5份源同；未重跑29+22。旧点同一窄hook投影实值复现三缺陷，首源码/准确contracts已保存；v2核create1/validate1/submit2/finalapprove3、固定step4、已准治理缺源拒、读写撤权不撤批、plan不提前consume、pending withdraw3→revise4→submit5→reject6及LOCAL dependency显式不兼容。

所有测试仅authorTargetProjection的受信测试brand；不创建Root，不声称真实unknown source/批准consumer、原子事务、浏览器、正式DB/FK/global139或全41验收。主线后续真实接合应选择明确v2文件/新pin，旧7998等运行点不回填为修后结果。
