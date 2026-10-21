# 本地证据整理与静态核查

这两个工具只读取本地导出资料，写入新系统设计目录。不要运行源目录的探查/连接脚本。

在项目根目录执行：

```sh
python3 docs/system/新MES系统设计/tools/build_source_map.py
python3 docs/system/新MES系统设计/tools/validate_design.py
```

build_source_map整理来源指纹、权限/窗体候选归域、按钮证据与计数；不解释事件处理源码，也不验收运行行为。来源有更新时，先保存上一轮来源指纹与台账快照，比较差异，复核领域归属及受影响文档，再重建，禁止把新登记结果当作业务已验证。

validate_design核对当前来源指纹、键集、状态、文档链接、数据库候选只读基线及缺口引用。成功仅为PASS_DOCUMENT_STATIC_ONLY，不证明事务/权限实现、报表效果、迁移或100%覆盖通过。工具不连接数据库或浏览器、不运行SQL、不部署。

## R2

先阅读20工作方案和21语义分组，再执行：

```sh
python3 docs/system/新MES系统设计/tools/build_r2.py
python3 docs/system/新MES系统设计/tools/validate_r2.py
```

分组是人工审阅输入；事件别名/交互分类只是机器候选。build不会自动把待匹配窗体填成已覆盖；validate仅检查来源/引用与合成算术，不执行旧SQL或新MES业务逻辑。R1快照在证据版本/R1-20261010，不覆盖。

## 全波次首轮

先读26工作方案。build_full_design.py只重新生成全量承接附件，不重写人工正文或新增模型提案；分类是候选，不证明旧事件。

```sh
python3 docs/system/新MES系统设计/tools/build_full_design.py
python3 docs/system/新MES系统设计/tools/validate_full_design.py
```

新核查检查来源键集、契约引用、岗位/知识库、提案字段及引用、正文链接和来源/基线指纹；PASS_FULL_DESIGN_STATIC_ONLY仅表示文档与附件静态一致。R1/R2验证器保持历史范围。不能将新工具重新归组当作动态行为验证。

U2：validate_understanding_evidence.py按179源对象集合核对人工记录及版本差异基线SHA256；只认证证据一致性，不认证运行/业务等价。一次性材料需求及空模板由45/47维护，build_understanding_evidence.py不覆盖这些模板。
