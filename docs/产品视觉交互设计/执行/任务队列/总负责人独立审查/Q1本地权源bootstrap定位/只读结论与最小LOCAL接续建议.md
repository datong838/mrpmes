# Q1本地权源bootstrap只读定位与根决策建议

本次只读定位结论：**原方案已有封闭的权源起源协议，并非完全缺bootstrap定义；缺的是本案实际受准LOCAL执行配置、所有者证据及该协议落完整161父记录的执行接合。** 可以实现独立合成本地起源，不必让采购原型永久incomplete；不能把现有59/61张表的随机补行当成已批准来源。本次未运行/验证M5在制包，未确认其最新表数；本文不替它的实际全FK与语义核查。

## 1. 原有依据与可复用边界

准确选择沿 `docs/project-memory/10-当前设计状态.json`：当前161、516/517，不以较早文档中129/139“当前”标签覆盖。模型原件为 `docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json`；文中所有 `/tables/N` 为此原件JSON pointer。

主题索引 `docs/project-memory/05-主题与关系索引.csv` MREL-865—875定位415/416、旧345/346及静态报告。这些关系注明候选/非运行证明，不能取索引条目作为真实授权。

1. `docs/system/新MES系统设计/415-BP405角色当前权限代理与紧急授权生命周期详细方案.md:67`：首次租户权限另走具名组织所有者和受准初始化/独立证明封闭bootstrap；不提供initialize直接active或万能admin。第23行区分pending初始化和扩大/恢复的真实独立批准。
2. `docs/system/新MES系统设计/416-BP405权限生命周期完整契约当前图与模型整合设计.md:98—102` §6：`authority-owner-inception.1`为受准provisioning协议，独立于普通权限命令。真实tenant、已核principal、nonce/intent、有界plan、受准trust descriptor、至少两不同自然人所有者证明/签名；tenant `iam.genesis`唯一控制和根锁；同事务按clientKey生成真实policy/role/assignment ID；owner_recovery另核现有/丢失权源和旧控制收回。明确**尚未签发实际证书、真实所有者或密钥**。
3. 同416末尾MEM-0410：先登记queryDefinition、可信raw，再watermark/组织/path/vector/subset及父文档；**collector服务读能力与被计算用户graph分开**，不得依赖未来graph/decision自举。旧53表不是现行全表集合上限，fixed query按实际必需表核。
4. `docs/system/新MES系统设计/513-深层分块精确复用与服务签发角色设计.md` §3：描述终止递归；信任来自包外受保护、已批准服务发行配置和真实认证通道；implementation/deployment hash本身不是资格。issuer不是自然人批准者或可转移bearer许可。本文不据此给本地程序冒现行513任一既有producerRole资格。
5. `docs/system/新MES系统设计/456-U20最终847表分区全时间身份引用与租户横向路由设计.md:41—45`：平台控制面与业务本地tenant分开，无跨库FK；tenant为受控同步身份。现161 `/tables/0/columns/0/description` 明确tenant.id与platform_tenant一致，按控制面签名配置核验。`74`只是架构，`85:9`要求可信登录用户/受权terminal，不赋予客户端自行选择tenant/声明role能力。

## 2. 现有bootstrap准确shape，不造普通入口

目录：`docs/system/新MES系统设计/全波次设计附件/U21完整契约/auth416/contracts/`。六bootstrap Schema与直接依赖原字节已归档。均封闭object；DocRef真实三元为 `{revisionId,sha256,schemaRevisionId}`，存在同形UUID不代表发行资格。

|原文件 / $id尾名|必需输入或结果及限制|
|---|---|
|bootstrap.request.schema.json / bootstrap.request|schemaVersion=authority-owner-inception.1，tenantId，genesis/owner_recovery，nonce，intentDigest，tenantProof，ownerProofs(2..10)，publisherTrustDescriptor，principalIds(1..100)，boundedPlan，absenceOrCurrentAuthority，requestedUntil|
|bootstrap.owner.proof.schema.json / bootstrap.owner.proof|authority-independent-owner-proof.1，同tenant/mode/nonce/intent；verifiedOwnerPrincipalIds(2..10)、organizationOwnershipEvidence、independentSignatures(2..10)、trust descriptor、validFrom/Until、noUnconditionalBusinessPrivilege=true；运行仍核真实自然人不同，数组长度不是独立性|
|bootstrap.plan.schema.json / bootstrap.plan|authority-bounded-genesis-plan.1；existingPrincipalIds（先有真实principal，不是预生未来账号）；moduleContractAdmission；policies/roles的clientKey+精确typed body；assignments的clientKey/userId/roleClientKey/scope/validFrom/Until；revokeOldControlIds；independentOwnerSignatures；noBusinessInvariantBypass=true|
|bootstrap.response.schema.json / bootstrap.response|真实receiptId；actualMappings的kind仅principal_control/domain_control/policy/role/assignment/assignment_revision；changedControls真实committed；unconditionalBypass=false。不可额外塞draft/approval等mapping kind；它们可由真实内部journal/来源集关联，不改此封闭R|
|bootstrap.original.request.schema.json|authority-owner-original.1，同tenant/mode/nonce/intent和currentProvisioningAuthority；不能借普通角色或旧缓存查询|
|bootstrap.original.response.schema.json|按该原Schema保存/读回；unknown只能同nonce/intent查原，不再起第二套owner。未办之前不得填成功receipt|

`516相关准确选择.json`保存匹配相关的原entries/rows及pointer。ADM-01正常公开入口为entries350—372（及其原准确AV）；bootstrap**不是普通业务命令**（416§7），本次不发明公共Unit/AV。特别role.publish=/entries/353，UNIT515-af313e14a230650098ad2a56、AV458-ace6e26c33ccb0aa0b01；role.assign=/entries/354，UNIT515-afcd833071485e41f6ffed3e、AV458-ce64d7a59edbabac3c57；policy.publish=/entries/366，UNIT515-1cb02db04b7b92f004bc318d、AV458-c04eae7b8bad612e11c1。不能只按command同名套其它page/AV。

## 3. 当前161不能省略的父链

完整27个相关实际table节点（columns/PK/unique/FK/CHECK不删）见 `161准确必要父节点.json`，未执行SQL。下列是关键强制点，不是完整DDL解释器：

|pointer / 实际表|必须保留的真实关系|
|---|---|
|/tables/0 tenant；/257 platform_tenant|各自无必需creator FK，是真实身份预置的非循环起点；跨库同ID靠控制面签配置，不杜撰跨库FK|
|/4 user_account；/3 employee|user_account必须真实tenant，employee_id可NULL；有employee时必须真实同tenant employee/department。identity_subject在同tenant唯一；自然人独立不能仅靠不同账号/subject（同employee仍同人）|
|/264 contract_schema_revision；/265 contract_command_revision|created_by必须已存在同tenant账号；Schema完整正文/摘要/manifest、方言及validated状态；command真实request/response/event三Schema，transport/execution成对。Schema注册可在先有人之后建立，不需要先授这个人采购写权|
|/276 domain_draft；/277 revision|created_by/creator真实账号；非NULL current_revision_id与revision.draft_id为延迟FK同事务闭合；revision还必须真实command/schema、正文与摘要，不能为role补一个无正文dummy draft|
|/107 approval_instance；/108 step；/282 binding|instance真实subject/请求者/工作流；step真实instance/assignee/提交时subject_row_version；binding command/content/scope/有限窗及真实approval，role/assignment再强指同draft。若引用report，必须真实passed、同draft/revision/command/dep/content/scope，不能填随机report/approved flag|
|/762 access_role_revision|role/control、真实scope evaluation/body文档、content_digest、draft_revision_id、approval_binding_id、approval_id、receipt_id均必需；binding四元同draft，body三元同摘要|
|/766 access_role_assignment|`(tenant_id,assignment_control_id,id) → 760(tenant_id,id,assignment_id)`；另真实user_role/user/role/site_scope_key、scope、source authority doc、receipt。unknown validity不是无限期|
|/773 access_assignment_revision|真实assignment/user/role、scope/source doc、draft、binding/approval和receipt非NULL；有限窗及revision>0|
|/760 access_authority_control|active role必有current_role_revision；active assignment必有current_assignment_revision；current_event_id同时匹配本control/version/state与new revision。不能只存在任意事件ID|
|/761 access_authority_event|首生event1无previous/from，后继必须有；initialize只能pending；publish/grant/resume/approve必须真实approval两元并active；真实source/reason文档和receipt非NULL。control/event/revision延期FK允许同事务闭环，不代表允许缺父|

结论：**FK循环≠信任递归。** 延迟FK解决同事务插入次序；真正的首次许可来自数据库普通role之外的受准provisioning/所有者证明。反之“所有父ID都存在”也不证明该人/签发者/批准者有资格。

## 4. 建议根明确采纳的LOCAL执行接合（待裁，不是现行已发行协议）

建议名称 `LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1`，只作为本项目合成服务端配置/起源执行配置，沿原authority-owner-inception.1请求/R，不增普通客户端命令或改原161。根项目授权只准我们编制/运行教学案例，**不是企业组织所有权证明**；所有租户/自然人/所有权证明必须醒目标合成。若采纳，M5可先编此具名包与有限执行器，再回采购source消费，不需等真实企业部署。

最小包外输入：独立保存的本地根公钥/根采用记录、固定provisioner实现与合同/模型/Schema全bytes pin、合成tenant及控制面同步证据、已核principal与稳定自然人映射、至少两不同自然人教学owner proof/signature、带nonce/intent的有界genesis plan、准入模块合同清单、可信clock/半开窗、tenant iam.genesis absence/恢复观察、原件对象存储与真实摘要。私钥只供离线教学签署工具，不入浏览器，不由普通表单自签。LOCAL目录/环境与企业信任根物理区分，consumer必须固定读取包外采用，不收调用者自传同形trust JSON。

先给两种明确分开的初始capability（不得复用未来普通role）：
- **起源安装能力**：只可核上述包、创建本合成tenant的必需身份/Schema/command/文档及本plan所列有限权源、记录nonce/intent/journal/receipt；不得创建采购单、资金、工资、质量结果。owner签署和服务issuer不同职责。
- **源读取能力**：只在固定本地源库/tenant/表/字段/用途/完整分页范围/有效窗读取，为collector计算未来用户图提供原数据；不返回给无权岗位，不代表执行授权。源raw先于graph生成，issuer依固定包外配置核，不能依“正在算的graph已经允许”才能读，也不能读取任意企业库。

真实本地创建流程：
1. 依外部LOCAL配置建立控制面合成tenant及受控本地镜像，已核owner/principal账号与（如使用）完整employee/department；真实created_by引用已建立账号，绝不creator999。
2. 从已冻结的实际Schema bytes/原URN及准确command来源登记264/265、独立proof/plan/body/source/reason原bytes与document/revision。登记者是已核provisioning actor；Schema的validated/命令active由固定发行工具实际校验/安装产生，不由客户端字段赋资格。原root的准入配置不需要再拿本次尚未出生的role批准自己。
3. 以owner独立证明为**限定genesis授权**，由provisioner依已采纳规则产生每个role/assignment实际草稿/修订、准确目标的approval_instance/steps/binding、原事件与原回执。必须先设计清楚同一plan/具体target/正文及scope摘要绑定、步骤自然人独立、原观察版本和批准有效窗；不是把owner签名当普通purchase批准，也不是直接填status=approved。这里是当前原文没有给出完整落表算法的最小新增接合，应在实施前根明确采纳并独立审。
4. 每个control先initialize pending/event1，再在上述真实限定批准下publish/grant→active/event2；同时生成当前role revision/assignment revision及真实同父FK、完整receipt/event/source集合。按真实原B/R/事件合同保存内部动作结果。bootstrap.response只按它自身既定mapping enum返回；所有ID在实际创建时生成，不从计划索要未来UUID。
5. tenant根absence/nonce/intent/唯一控制保证原子安装。失败不暴露半套active图；unknown封存原计划/身份/原键/原结果，只读原包；重复nonce异intent拒。重放不新建另一owner，恢复另核现头并撤收旧control。教学内存事务不冒PG已验。
6. 安装后关闭genesis写窗口，正常graph/角色/策略/派任沿实际当前头计算；源reader继续受限服务权限。采购完整author/governing policy/report/独立业务批准仍按各准确目标建立。初始本地权源安装完成只解除“该人有哪些有限读/草稿能力”的循环，不自动给采购提交/过账许可。

## 5. 当前缺口与可立即执行的下一步

原方案已具：独立provisioning边界、请求/plan/proof/response/查原Schema、existing principal前提、禁止无限业务权、当前图来源与collector独立读能力原则；161也提供延迟FK闭合与不可省的批准/草稿父键。

原文/本次定位未具：本案真实企业ownership/trust anchor/owner签名；LOCAL实际采用与执行实现；bootstrap到各普通authority draft/approval/event的逐字段执行journal合同；原Schema自举注册的本地安装清单和验证结果。以上须补实际合成工具与原件，不能把本次定位当已发行/已批准/已部署。没有发现可直接拿来认定本采购账号已获无限权限的种子数据，本次未做全仓“无种子”穷尽证明。

根可先有限裁定LOCAL执行配置、角色/策略/指令/表字段上限及两个capability，随后让M5在其独占目录实现上述原件和离线验证（保原包历史与准确source差异）；不得要求它以旧59表收集器继续自证完整，也不必先重建全企业IAM产品。验收至少应拒：caller clone自签根/跨tenant；同人多账号owner；缺任一approval/draft/doc/creator；assignment control错父/当前773错版/事件不匹配；initialize→active；超plan的采购/资金写；同nonce异intent/unknown重执；撤根后新发行；历史结果冒今天新权；不完整集合充空。正控要实际建出有限起源，再通过正常图获得限定草稿/读取能力，且仍拒未具业务report/binding的正式提交。

## 范围与留档

只读定位20份原件，保存完整原字节及27个实际模型节点、相关516原选择；未安装/生成密钥/签包/写模型/改模块，也未执行SQL、完整Schema编译或业务办理。`起始指纹.json` / `终止指纹.json`给起止SHA；本次只可采用来源定位和待裁LOCAL接合建议，不是运行验收。
