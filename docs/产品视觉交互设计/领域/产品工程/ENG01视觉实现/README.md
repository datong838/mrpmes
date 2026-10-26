# ENG01 产品规格与参数编制：17身份代表交互稿

2026-10-26；独立有界稿，待协调者实际审读、集成和浏览器核查，不代表产品工程全端或P08全完成。

入口：`../../../交互原型/src/domains/productSpecification/ProductSpecificationWorkspace.jsx`，default无props、现行Provider/calendarTime、局部specification- CSS。六类折叠任务/事前路线/概要hover和focus/返回、图纸示意与尺寸/typed参数控件、主档字段与类型/精确单位换算/本动作结果历史/原键恢复齐备；文字≥12px。未改公共App、其它域/Schema模型/记忆费用导航Git，没有开浏览器或真实服务请求。

## 最重要的发布边界

ENG01实际17身份：engineering.spec.createDraft/reviseDraft两项主任务；工程参数定义、物料单位转换、物料身份、客户规格身份、单位身份五类各create/revise/publish三子任务。**本页没有engineering.spec.publish**。技术规格草稿后续交ENG02规格/路线/BOM/质量四成员整包，不能把master.productSpec.publishDraft当技术product_spec_revision发布。

本页并列稳定规格身份、现行技术R7、当前技术草稿T；草稿不显示正式R8，不“解锁”改R7。五类主档/字典独立发布不自动替换原技术草稿定义版、图纸或在制引用，不授客户工程接受/质量/生产资格。

## 明确独立合成原案例

- 技术编制使用已存在物料/客户规格身份及技术R7、客户图R3/内部图R2，原固定参数定义：数值COATING R5（μm、示例政策0—80）、文本R2、布尔R4、枚举R3。实际版本/源身份是具名DEMO样本，不是从SAL/ENG02当前会话偷取。合成SVG只帮助理解尺寸，不冒实际客户生产图。
- 五个基础族各有独立新建或修改草稿。主档amend原target带已知真实CAS，已有业务的单位量纲/精度、物料主单位/追踪、规格客户/物料受保护；保存不改现行。新定义/换算亦不自动注入当前技术草稿。
- 换算有四个具体原依据：本物料m→mm exact1000、支→kg theoretical9.3/measured9.28/estimated9.3，各自具名原档/窗口。不是全物料kg↔支常数；估计/理论不能冒实际称重或质量额度。

## 可办理内容

技术字段分实际mm、kg/m、kg、μm、支/包，空白省略，不默认0；图纸选真实修订。typed数值绑定固定单位、布尔false不等unknown、可选定义关闭才不纳入本规格、必填定义不能隐藏；原enum定义以此原生合同valueKind=text受控承接，仍只能选固定准用值，不新增valueKind=enum或放任自由文本。

五族完整create/revise/publish均有正文、dirty/原CAS/当前依赖/独立批准阻断及原结果。numeric定义只带uom，enum只带allowedValues，text/boolean二者都不带；隐藏旧字段不被夹带。主档target及create/amend创建后固定，修订不是任意PATCH。发布元数据publishedRevisionId表示原合同独立发布内容版，不虚构item_revision/uom_revision或参数CAS。

物料换算保正六位精确系数、真实from/to/item/依据/日期窗与原件；不匹配原依据不显示可用预览，不能精确表达时保CONVERSION_NOT_EXACT，不截1/3为0.333333。单位身份“包”不会隐含1包多少支。

所有17动作unknown只原AV/code/key/原输入核查；缺源/无权不补0。原稿/发布内容/原结果保留，临时阅读/弹窗/错误重挂清，busy/frame防旧异步归档盖新输入。

## 来源与核查边界

沿memory10明确model161/516/517，17实际Unit/AV交集与34原业务/结果叶解引用见准确来源映射；15字段登记不是完整读取投影。native489/envelope428/boundary509保原业务叶及原结果内路径，不把旧139/137包装的currentSource私档放给客户端编辑。

局部展示准确业务R键，完整外层receipt/affectedObjects/可信source/注册Schema/正式canonical未实现；完整草稿本地正文独立保存真实字节SHA，不以本地hash自证批准/来源。本包不是可提交的完整网络协议实现。

有限模型断言与17独立表单SSR/内存打包用于指定范围，未浏览器、完整Schema引擎、真实IAM/服务/SQL/并发或企业验收。逐身份未覆盖见02，待执行脚本见03，实际读源及未读叶见04。
