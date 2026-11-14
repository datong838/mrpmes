# LOCAL原件首审与闭环生产建议

已读协作机制§9/10。新LOCAL实际登记/issuer/生产者可以在本领域完成；本地成功与企业正式发行分列，不翻原native/global许可，也不把领域原件转排M5。

localOrderDraftArchive.js首SHA 425b118ddd76352d2fe797f0633b284ed50d1165bfb2833620be7acb264d20bf，完整首源封存。21项实际独立检查通过：原完整前像及定义hash、行/引用真实同parent、原R不变、同issuer重复复用、clone拒、unknown历史/撤读恢复、4个SHA位置各input/authority/source ABA拒、并发inflight、长2000本地typed原文。没有发现当前archive生产器真红；尚未实现的生命周期不冒成功。

实际跨issuer双archive与来源epoch恢复后的current=true已保完整原件。前者不是当前重复转换红，要求后继跨issuer共享永久claim；后者是当前同稿语义，不是当前资格证明。history/current/消费者准入需分别核。

- **registry**：登记原件保存具名local profile与codec版本、完整Schema文档/URI/全部ref闭包、原source path/pointer/SHA、actual local definition digest、issuer作用域和生命周期；由私有注册API实际校验/入Map后发opaque handle。现definitions是实际产生的本地定义记录，不是完整JSON Schema文档或原161注册；不能更名冒正式registry。采用新的local schemaVersion，与旧native输入/结果祖先分列。

- **codec**：固定唯一可重算前像：原profile/codec/schema原文绑定、原native B/R与received key/draft/version/receipt，完整typed正文、真正出生local revision/line/reference/file记录。同一业务content摘要与含key的命令request摘要分别实际hash；每个本地行/ref应有同parent实际ID、path/typed值/来源模式及原出生摘要，不以检查几个UUID代全部来源。长2000本地字段保typed原值，新local存储声明与原161物理适配分别，不截原件。

- **claim**：独立模块私有全时间claim索引key采用真实tenant+原draft身份（注册命令需校原owner对应真实received原件），跨issuer/archive/profilekey统一。全部hash与当前源核验完成后同步原子commit claim+order+全line+terms+receipt+snapshot；并发不同issuer一个成功，一个返回确切已消费冲突/原定位，不造第二R。关闭取消不释放claim；unknown不允许新key再消费。

- **policies**：实际生产local政策文档原文并版本化登记：数量/单位精度、商业basis映射、8位单价/4位总额和舍入/税/算法、分岗或受控兼岗、客户消费用途/条件/hold、承诺批次/实际效力时点。保存完整原文+SHA+schema绑定+实际当前head；办理API从私有政策reader读取当前原件，不接受客户端passed/policyId随机值或跨family政策。

- **report**：从实际local archive的全部行/refs/schema/政策/原文件运行具名有限checker，产生完整逐规则结果、真实完整依赖成员、参数和水位、范围/内容/规则版本摘要、effective/expiry时点；actual outcome按问题计算。report fixed与current eligibility分开，input/source/权限/政策变化失效，未查全集或超预算明确incomplete，不将空数组补0。可实际实现本域LOCAL报告，不借采购collector或宣称原正式checker完成。

- **approval**：具名local批准producer读取真实同版report、依赖、档案/范围和本地责任政策；由当前私有role owner通过实际review动作生成不可变决定/理由/actor/时点/原文hash及local binding，绑定真实draft/command/profile/revision/content/scope/report/dependencies。不得在factory直接approval:true/随机approvalUUID。批准可真实local完成而enterpriseIssued=false；原通用approvalRef可省与实际适用责任门独立，工程/信用/能力各保目的与范围，不机械套报价额外人工批准。

- **customer**：本地完整客户来源owner实际保存case/fact/package/客户法人/目标规格与用途/效力期限、授权来源和条件/hold清单、证据文档原文与摘要。确认按全部真实selected line拆单元检查当前集合；相同真等价application可复用原出生回执，复用用途另记本次消费。无客户关联须有实际证明，不能原文件存在便标eligible。实际成功时产生真实local consumer archive及created/reused application记录，无企业发行声明。

- **materialize**：真正local物化原子生产order/全部line/初始terms/稳定key映射/永久claim/receipt；从archive原全行解码，不拿local draftId充orderId。条款从真实本地受准政策及算法生成完整scope/价税/rounding/algorithm/evidence/approval/source digest/receipt。原161导航legacy basis映射具名声明/检查，不改原enum。结果sourceDraftId和映射每项均指实际本地出生对象；原native与local请求/结果版本分别保存，不能翻原global const。

- **confirm**：只消费实际local物化结果的当前order/lines CAS+同line terms，全部批次正量/原UOM/稳定键/日期/真实证据和逐行sum=获准量；实际工程/信用/容量/客户/政策来源都从本域具名private producer提供。成功同事务生distinct series/首head/根CAS/完整客户消费归档与receipt，保同日独立身份。不能以已保存候选plan或有限算术ready代这些办理。

- **unknown**：LOCAL各命令真实requestDigest/idempotencyKey/profile/schema绑定，单次commit后unknown仅隐藏投递；私有pending locator绑定owner/identity/key/digest，P1不可查P2或跨事项。读取先核当前read/source，再只返原封存R；失write保read、撤read旧handle藏原件，恢复不自动write。历史可回看但不冒今天头。

- **frame**：每个await前保存深冻结完整业务帧：原draft/正式头/line/terms、输入revision、read/confirmation代次、authority/source/policy/客户集合revision、当前pending/claim。每个hash等待后重核，最后一次await后同步compare+commit，避免批准/hold/source ABA以及并行issuer双消费。只比较archive.current不足。

本次只写独立脚本和证据。完整LOCAL物化/确认、政策/报告/批准/客户消费者尚待作者实现及独审；不再以另开准备页代闭环，不改旧profile或重签旧B/R。
