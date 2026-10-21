# 文档正文Schema身份角色及历史当前分离设计

2026-10-18；MEM-0352。承394/395和系统466，纯方案。134/137模型及历史原件不改，不执行数据库。

## 1. 身份与落点

DocRef文档ID对应受权document_revision真实行，Schema修订ID对应contract_schema_revision.id；后者的schema_code/schema_document/schema_digest/publisher_manifest_digest/validation_status/published_at/lifecycle_version用于受控Schema发行。设计URN定位资源，不是数据库UUID，不得拿同名代码或最大published_at猜当前批准版。

document_revision.sha256是实际文档字节摘要；静态设计Schema文件sha256锁定本次来源；Schema登记schema_digest依约定规范化计算。源文件指纹一致不等于真实文档已经存在、通过解码或被信任签发。

## 2. 逐入口角色与动态选择

597变体1791根包含5169声明/7389条件实例；目前4105声明全部实例明确，4227实例有实际正文目标，1064声明/3162实例仍待完整绑定。283正文Schema已锁定；不是把三元组类型自身当正文。

匹配包含精确variant、阶段、实例路径、条件和声明身份；共享类型的字段可随接收profile有不同明确正文角色。四外形映射只提取原D/S/H，不重写原件。受控动态Schema选择必须来自实际批准接收profile/manifest和固定解析程序，不能caller自由指定、更不能当自由SQL接口。

## 3. 当前与冻结

已使用来源、事务结果和旧回执按原Schema修订/原字节读取；新当前源/guard要独立核实际控制头、主体/权限/期间和完整净预算。416 IAM图证据保allow/deny、当前控制与完整来源，不从HR岗位自授角色。

9个正文直接带模型摘要，跨134/135/136/137；不能为了使用新模型改写历史正文。465已比较12786旧列及实际约束/16新表控制，464已给版本对象修订；角色可定位仍不等当前语义采用完整。

本轮不新增数据库表或迁移数据。未决首先是新方案角色/类型/阶段尚未明确，不自动归因旧资料不足。完整原生采用与整轮终审继续，不能用注册表/引用闭合代替业务设计。
