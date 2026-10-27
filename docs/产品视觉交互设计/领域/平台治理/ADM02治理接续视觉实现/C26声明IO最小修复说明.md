# C26 声明 IO 补充修复

独立原红为执行/独立复核/接班待审包/26-ADM02签名IO扩展原证据.json，原脚本与原 expected 均只读。其受控反例保真实签包/字节/签名、实际 Schema/算法映射、原请求和批准不动，只把具名 profileBinding.inputSchemaCode 换成同包 business_result 代码，原 prepare 曾接受。这是源元数据一致性缺口，不宣称普通 UI 能修改固定原件或已发生业务越权。

本次仅在 sourceAnchorIssues 增加声明 input/result/comparison 三代码对实际具名签包对应代码的逐值核验，input 沿原包 inputSchemaCode/parameterSchemaCode fallback；缺失或角色互换都拒绝。原 verifyPackage 对签名、公钥摘要、用途/族、九 Schema 实际角色与三算法实际 IO 的核验保持。没有重签原包、增原 B/R 字段或改只读来源基线。

同窗口修正 JSX boundary 文案为“完整实际来源收集器”；37 只指展开资源文件数，不是 collector 源表数。

新增 `verify-binding-io.mjs`，21/21：validation、simulation formal、quality internal 三具名原件正常正控，以及各三 IO 声明互换/缺失，保持签包、输入和批准逐值不变仍拒绝。原当前模型212/212、SSR86/86、来源42/42已实际重新跑过。新增作者补充证据独立保存，不覆盖 C 原红或首交作者证据。作者结果仍不代 C 独立修后复核或根主审。

源码再次稳定，已通知根与 C；现仅补本说明/新指纹，业务源码保持只读。
