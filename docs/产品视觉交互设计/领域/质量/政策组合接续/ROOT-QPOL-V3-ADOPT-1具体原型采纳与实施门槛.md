# ROOT-QPOL-V3-ADOPT-1｜完整材料原型的具体采纳

2026-10-27，MEM-0518/VIS-0001。协调者全文复读289、291、292、GOV-QPOL-SOURCE-1与QPOL-V3-ROOT-1，结合A31设计有限复核23项，作以下具体原型设计决定。此决定不修改161、selected516/517、native489或旧公共B/R，不代表正式服务注册、实际企业签发或业务验收。

## 新材料与唯一源拥有者

采用QPOL-V3-ROOT-1的独立新任务、独立合成definition及新draft方案。后续模块名采用`qualityPolicyMaterials`，与旧`ruleDrafts`使用不同会话键。两族各自的definition、profile、adoption、engine须在本族完整来源链内一致；不借cutting采纳或原stage独立已批例。旧稿只读关联仅在本地journal，不进入291封闭B，不迁移旧draft ID，不安装第二份旧稿可写头。

真正的连续链从新v3实际保存开始：同一源拥有者管理原稿及全部revision/reference、报告/依赖、审批实例/受派步骤/binding、unknown原包和转换aggregate。配置治理适配器不能持另一份可写材料头。未发生的draft、native、control、binding、conversion、claim、subject和receipt均不预置为已存在。

先实施Obligation完整链和反例，再实施Exemption全部合法分支。这里的顺序不删除后者、不替代完整两族、289原生后续或六端交付。

## 输入、摘要与Scope

新局部编制支精确采用291两族create/revise v3原Schema，身份标为`prototype_local_v3`，公共Unit/AV为空；实际语义command、Schema路径/pointer/SHA与本地adapter manifest另存。不得记录成旧candidate作者调用成功。保全部typed参数、显式固定采纳、证据和原单`legalEntityId` Scope。Exemption四项新增字段、两种lifetime及两种basis effect全部保；非法条件明确拒，不暗填默认。

新v3生产者采用具名本地摘要规范`qpol.v3.original-request-content.local.1`：

1. `domain_draft_revision`保完整原B对象；新`producerContentDigest`为该完整原B的canonical JSON UTF-8 SHA-256，包含schemaVersion、原key、经营日、原因及全部payload，revise也保原draft CAS和previousDraftRevisionId。
2. canonical对象键按确定的UTF-16代码单元序排序；数组保原顺序；字符串保原序列，不做Unicode正规化或截断，码点预算沿原Schema；JSON字符转义须保真，不能以UTF-8编码替换字符悄改原值。采用确定的JSON字符串编码，不能表达的原值保原并明确失败或不完整；重复JSON键、NaN/Infinity拒绝。原合同定点量保字符串，CAS保十进制字符串；仅原合法整数使用JSON number，不经浮点重算业务量。
3. 完整请求定位摘要另外计算`SHA256(canonical({commandCode, request:原B}))`，明确是本地对象编码，不冒HTTP原wire bytes。
4. Scope、collector comparison、checker各角色及出生body各按其具名规范独立计算。摘要形状相同不表示相同用途；原请求改变key或原因会改变新v3正文摘要，须作为新修订/重新校验的意图处理。

此算法是本次明确采纳的本地原型规范，不冒既有正式codec或产品签发。它贴合291§2/§5的完整编制请求职责，不采用旧作者`{body, businessDate}`前像。旧回执及阶段A reader继续按旧实际算法解释，绝不重算回填。

Scope拟生效窗与当前执行许可窗分开。原合法未来生效材料可编制；只按原Scope条件核窗口顺序、完整范围和授权，不擅加`material.scope.startsAt <= now`。profile/key/governing policy及本次执行批准则在实际执行时点核其自身当前许可。材料保存不直接换成292数组Scope；后续原生当前正文与291出生Scope的映射须另给实际字段证明，不能改birth解释。

## 发行原件与检查器的实施门槛

采用B的C01—C12为本地待实现材料检查判据及源角色分解，不称既有“12项已发行checker”。两个target仍分别沿291的`POLICY-NATIVE-MATERIALIZATION-CHECK.1`职责，四Schema、算法实现/版本、完整源manifest和独立已准governing policy逐件落实。未知完整性返回incomplete，确知非法保具体问题，绝不生成假passed。

QPOL-V3数据提案里的30个全列绑定计划和`$await`不是已存在的发行记录。后续先建立独立具名合成前置来源包：完整本族definition/adoption/profile/issuer及控制、三Schema/算法/必需案例、独立采纳生产链、governing policy/workflow、证据与Scope原件。每个必要父引用、来源原字节、集合计数和签发角色都须有实际本地原件；不能把计划UUID或`approved:true`当已办理事实。

离线构造工具可为明确的合成发行场景产生真实可验证签名和固定原包，但信任根及采纳来源必须是包外独立记录，运行页面不生成私钥、不自签给当前待审材料授权。不得使用真实企业凭据。若用教学专用密钥，须明示其合成用途且不进入浏览器产物；没有完整独立采纳/批准/receipt来源仍为incomplete。未来待审稿的审核实例、步骤或binding不能混入这批前置原件。

独立审查应先核原件语义/FK/枚举、发行和采纳同父、原字节与签名、Schema/算法角色及案例全集，再允许该来源包作为新原型正例。签名验证通过不单独证明当前许可、完整collector或企业业务等价。

## 实际流程与验收

采用单aggregate一次before/after安装模拟M0—M6；保原内部stage B/R/准确身份，不加裸人工stage按钮或第二MES receipt。新材料保存、五动作与未知读回必须真实传递同一新draft；partial无binding，同自然人换账号不补独立步骤，过期/撤销/源变/任一CAS冲突不能转换，失败无半native/control/claim。

转换只到原生待审。definition未实际改变不假推进CAS，fixed对象无假版本。同稿异key永久防二次出生，不同稿同definition仍合法。birth/origin不可变，native当前内容/两CAS另读；289评估、独立业务批准、发布和真实检验/免检/库存责任继续分开。

阶段A只读接口可先交付旧稿准确来源与冲突，不能因此认为新v3链已经完成。下一实施顺序为：前置来源原件与独立核查 → 新v3完整作者及原保存/修订/unknown → 真实材料检查和同稿五动作 → 组合出生及原生读取 → 289后续与完整统一验证。每段缺口保留实际断点，不把后端未部署当停止制作原型的理由，也不把本地模拟说成真实SQL/签发。

本决定属于已授权动态HTML设计范围，不需日常设计再问用户。当前仅具体采纳设计和实施门槛；尚无新v3模块、完整来源发行、五动作或组合实现。完整长期goal保持active。
