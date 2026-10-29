# 定义草稿合同绑定与UUID语义：有限独审

本轮只读实际纯内容实现，借作者输入定位后自行构造反例及判据。七个当前源在开始与结束逐SHA相同；当前内容函数 **4fcdcbf088dcfc667e6e057323935955fe49e6566892c83912c52bcdd3ee3fbb**。全部实调用本目录固定树，不追canonical，不创建或复生私有owner，不调用发行、写入或浏览器。旧859和81b分别由已归档源码核SHA后加载，依赖使用本轮同一固定七源图；是独立重放而非旧运行现场。

## 首红与修复

- 独立向Dataset增加第8列，保留原7列合同全文、contract_digest及resolver manifest；只重hash模板文件、layout和binding三个全文及UTF8长度。859返回含8列模板，实证脱钩；4fcd对同输入拒绝。
- 同一UUID仅将物理policy_revision_id改为大写：81b拒绝，4fcd接受。进一步将九表全部物理UUID及模板显式UUID引用大写，合法通过；普通JSONB profile文字、参数内容和列名差异没有被宽泛lowercase洗掉。
- 原合同中UUID文本改case但不改原hash仍拒。为这个新原合同实际重hash、同步layout/binding后可以通过；当前代码先校输入原合同的canonical UTF8摘要，再对显式UUID引用作身份比较，没有把重建合同的摘要覆盖原contract_digest。此处输入是JSON对象，本地编码为canonical字节，并非读取对象存储object_key中的原始任意JSON排版文件。
- 缺合同全文、缺parameter/source Schema、query实际request Schema错父、参数正文变化、改成另一个policy UUID，均实际拒绝。输入published只保观察，不赋发布资格。

独立20组符合判据（包含两次“观察旧缺陷”的期望结果，不是20个生产任务）。完整输入、调用结果、错误及候选输出在`05-corrected-independent-results.json`。未抄作者28+16通过数。

## 原源与未闭门

实际读161 `/tables/104、105、134、154、188、190、264、266、300` 九个完整节点，保存在`161所读九表原节点.json`，字段名/类型与当前九表decoder逐值相同。UUID物理列、唯一元组与FK使用UUID身份语义；JSONB中普通文本不因此等价。外部tenant/user_account/规则definition/adoption等不在九表闭包内，不能用候选行存在证明真实父已登记。

339§1要求真实固定现代argument_schema_id/query版和原arguments全文，不可转换后沿用旧hash；§2及六角色CSV要求scope真实成员、模板/列/renderer绑定、grain真实唯一/同父、data part原行、attempt存储/CAS证据；§3明确49文件目录并非签发或企业采纳。本轮保存并读取339全文、RPT-019参数和其余五角色完整Schema，已有标准jsonschema对六Schema meta检查通过；未验证六类实际归档实例，也未解data-part的22个主行ref实例，未冒完整标准引擎业务验收。

当前样例参数只有employeeIds；query用request_schema_id=LOCAL-param、argument_schema_id=NULL、shared_allowed=false。独立同一参数能过LOCAL Schema但不满足339，另造339完整形状例可过参数Schema。故此样例不是已发行339现代查询/参数，也不证明真实RPT-019来源已接通。

同一policy UUID将version改2，或scope_schema/action_code改文，仍返回候选，fieldPolicySemanticsVerified=false：当前合同仅绑定policy身份及可用body引用投影，没有完整当前policy行/版本。换另一个policy UUID则拒。此差异应留为后续真实政策/来源/权限接合门；不能把“完整固定Dataset内容校对”扩大为当前政策语义验证。现代策略正文三元组、Schema真实性、资格与完整字段执行仍须真实发行/当前原件及受控守卫。

所有候选仍contentOnly/parentContentOnly；privateWriterCommitted、allForeignKeysQualified、publisherManifestVerified、fieldPolicySemanticsVerified、independentApprovalVerified、formalDatasetIssued、formalTemplateIssued为false。templateSchemaBodyNotApplied=true，未运行renderer；未核label/revise/publish、private owner/current CAS、实际R/执行任务/native准入。可供根有限采纳两项纯内容修复，不授完整RPT019或增加任务完成数。

## 原始失败与末截点

首跑把修改created_by误判为应拒，实际它属于已明确未验user_account外部FK且原合同不含该值；保留`02-independent.mjs`、`03-independent-results.json`原字节。`04-helper-premise-correction.json`说明构造预期纠正，`04/05`另存，没有把helper错记产品红。真正两项旧产品首红保留在本次独立结果及原作者档案。

`10-end-pins.json`保存原源开始/结束、九表模型全文SHA、339所读源SHA与固定运行树SHA。源稳定只覆盖该清单；M4继续私有writer，不在本轮审查。完成后转只读，最终采用归根。
