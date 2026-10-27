# ROOT5 第四修来源依赖复跑

本次仅新增证据与本说明。未改业务源码、测试断言或既存临时/第三修作者证据。

绑定当前实际五源：

| 文件 | SHA256 |
|---|---|
| sourceReader.js | d231fc9844c320cc0f5f2ac4c0d729236b48a25091847b3ff225fdbaa71a1bab |
| sourceCodec.js | 30419c23f0210ee40e03938bb0316c573d71be68a42770be8f85b7f03644f8c9 |
| sourcePackage.json | 3c1eff1929724f75836c810a862376e18a6008d840314bfb32bd61410ad33327 |
| parameterShapeAlgorithm.js | 216ea06188a3d1588f4b2286306932dfe9cc0078cd153e7927881837ad9862a0 |
| trustAnchors.json | be995c214b816c57b06dee8878c734520a1e4e2a4c9abd637e6bfd416683e61b |

直接运行现有 verify-author-model.mjs 不带保存参数，35/35；verify-author-render.mjs 不带保存参数，11/11；buildSchemaCatalog.mjs --check，八原Schema/四条目一致。完整命令、原输出、全部模块及五源前后字节指纹见 `QPOL-AUTHOR-ROOT-1第四修五源最终依赖复跑.json`。运行前后全部字节稳定。

原冻结 materialModel e228d8a5、Workspace 5be2480e、CSS 9f644be6、qpolCodec 1bc44e36、qpolSchemas 1d21d6bc、catalog b55a60bc 均逐文件核对未变。作者本地 UTC 六位微秒解析和 BigInt 比较未受来源 Date.parse 修复影响；本轮未改其算法。

本证据覆盖来源变更后的作者正常/反例回归及真实 Provider SSR，不代 A32 来源时间十一反例的独立验收，不证明客户端焦点、客户端 StrictMode effect、真实企业授权或完整生命周期。生命周期来源仍为 false，五动作/审批/物化仍不在本段。

本段现全部转只读，供根新客户端和收尾。旧来源截点与其红/绿原证据继续保留。
