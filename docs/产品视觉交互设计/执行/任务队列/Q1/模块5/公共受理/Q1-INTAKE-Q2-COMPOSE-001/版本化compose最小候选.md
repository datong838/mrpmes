# Q1-INTAKE-Q2-COMPOSE-001：版本化 compose 最小候选

2026-10-27，模块5第一轮设计提案，待总负责人独立采用。不是现行已选 Schema、可执行生产者或已出生工程包。不修改 Q2 运行代码、161模型、旧选择与原回执。

模块5重算27个原文件SHA，逐跳读取来稿17项指针（其中1项重复，16个不同节点）；实际原值保存于同目录《模块5准确源独立回核.json》。compose B/R 固定 content.5，下游 validate/submit/review/publish 固定 formula.1；BOM成员原 nested.2 与新 program-bound.1 不是同一 typed 内容。现行继承链没有在本次所查范围给出合法升版生产者。因此建议新增一个明确版本的 compose 合同候选，保留旧版本，不选择隐式转换旧包。

## 提议采用的位置

使用现有 `engineering.composeDraftBundle` 职责，拟复用 Unit `UNIT515-4cd527a897c3902b39cf12a0` / AV `AV458-9e3285faecd590269f11`，不据此增加613/618分母。仅在根明确采用后，以独立本地选择叠加项 `Q1-COMPOSE-FORMULA.local.1` 精确覆盖 compose 的新修订；原516 `/entries/39`、515/P1继承原件只读保留。候选不是把现行源的const就地改成新字符串。

新候选需独立登记 command revision、完整 B/T/source/guard/bindings、native B/R/E 和 content Schema pin；将该组实际来源作为同一个采用单元，不只替换 request 或 current509 的标签。新命令修订使用具名候选版本（暂名 `u21-engineering-compose.formula.local.1`），它和原 `u21-engineering-workflow.5` 分开。候选版本名和登记ID待根采用时冻结，不预造运行UUID。

## 新生产者必须真正新增的行为

1. B 保持原 compose 的 spec、四个草稿精确观察、primaryDependencySnapshotId、effectiveAt、engineeringPolicyRevisionId、businessDate/reason 语义。候选目标内容为 formula.1，输入不能自由挑任意Schema/标签。源责任者从真实当前头/固定修订读取四成员全部正文、line/reference、同父Schema/command和依赖，不接客户端四个摘要冒完整内容。
2. 每份成员按其真实 source command/schema 解码，BOM允许 program-bound.1须完整核固定程序、算法/采纳/参数、适用Scope和所需来源；不能把 nested.2 或 program-bound.1 相互改名。其他成员分支只采用 formula.1 原内容Schema实际允许的分支。缺真实源返回不足诊断，不落出生成功。
3. 一次本地事务生成全新 bundle revision、四 member、真实 control 和原 receipt，content_schema_id 对应 formula.1原Schema，command_revision_id 对应本候选新 compose 修订；原四成员身份及不可变正文摘要、scope、主依赖、effectiveAt/政策全部与新包同父。数字版本从新对象真实状态产生，不复用旧包ID或拿固定1替代实际CAS。
4. 完整内容编码和源行摘要须具名冻结并与现行 formula.1 消费者所用 codec 一致。不能用本模块采购 codec 自动证明工程兼容；不能用同digest字符串或换contentSchemaId重新解释旧已签 bytes。
5. 新R/E精确声明新包与四成员真实出生、原事务receipt和实际control观察。checker计划应引用下游实际 `u21-engineering-checker.customer.8` / `mixed-formula7-customer8` 的完整四项7-formula加spec_requirements 8-customer映射，但状态仍是 `planned`；计划来源可核不等checker已执行。不得预置 report_created/passed、报告、批准、发布或假 roleManifestDigest。
6. 后续 validate 仍须由其真实producer对这个同包执行，产生自己的报告/四成员结果/完整依赖；submit/review/publish沿各自原合同和双CAS继续。读新包成功不能倒填旧包历史，也不能把新包完成证明当旧.5包迁移。

## 交付和验收门

根采用后，由模块5负责新候选合同完整闭包及通用衔接设计；工程域真实四成员和组包writer由根明确分给Q2，模块5不跨写。接口发布经根转Q2，未采用前Q2只消费原版本并显示不兼容，可继续独立任务。

下一可交审物必须含：完整新B/R/E及五角色/各source ref注册；准确content.1与四成员闭包/codec；新旧选择差异；新对象原行/事务写集；真实已选checker计划映射；宽窄浏览器的同对象接力及原包恢复证据。现在只有本最小提案和原源回核，没有完成这些产物。

至少核：program-bound被旧.5拒；新候选接受完整四成员但不预置报告；任一成员错父/错Schema/假程序/缺引用拒；新旧bytes/digest不可互认；同键未知只查原回执；新增/删/换成员和政策/撤权导致重核；四角色planned不冒report_created；下游新校验须同新包/四成员与真实当前CAS；旧包/旧R保持原字节。尚未发现的现行转换路径若后来具源，应单独复核其准确采用和谱系，不能根据本轮有限负证称全仓不存在。
