# GOV-DATA-ROOT-1｜治理运行载荷无损编码

源码已稳定冻结，待根独立比较、构建与浏览器核查。本波仅改运行数据传输编码及两个import，不改业务函数、原JSON、B/R、fixture/history、shared解码器、package.json或App。没有删合法分支、字段、原签名字节或用替换来源SHA减体积。

## 实际运行源与实现

由治理真实运行依赖图取六份：contracts、fixtures、lifecycleFixtures、signedOriginals、sourceBodies、lifecycleSchemaPool。新增本域`buildDataDictionary.mjs`采用与既有三模块相同JSON-DAG-1生成法，生成`dataDictionary.json`；新增`dataSources.js`复用既有shared.decodeDictionary单次解码并按原名导出。governanceModel与lifecycleSchemas仅替换数据import，后续业务函数/常量、原expand/memo和原pool语义保持原字节。

每一次传输节点出现都独立展开对象，DAG传输复用不引入可变共享别名。原lifecycleSchemas对已展开结构的memo/冻结引用是已有设计，本波没有重写它。六源合并单次解码避免同一pack在两个模块重复全量重建，仍保全部源数据及顺序。

lifecycleBranches和qualitySignedOriginals原本不在App运行图，只作原完整分支/签名构造来源；保持原文件不改，不宣称通过排除它们取得本次缩减。

## 体积与原字节

原六源合并紧凑JSON为2,687,643字节，字典1,026,896字节；分别gzip为274,427和212,755字节。此为同一完整原数据集合的传输测量，不是Vite分块产物大小，根原治理块2787.50kB/gzip313.42的最终构建比较另由根完成。

`GOV-DATA-ROOT-1改前源指纹.json`保存改前本域所有JSON/JS/JSX指纹；两个原模块全文另以GOV-DATA前缀txt保存。`GOV-DATA-ROOT-1仅数据导入差异.txt`为完整改前后diff；独立精确替换断言证明业务源码仅三处import移除/合并和一处pool import替换。其余原JSON及JS/JSX逐字节保持，包含fixture/history原件和全部B/R。最终五文件指纹见`GOV-DATA-ROOT-1源码稳定指纹与有限结论.json`。

## 有限验证

`GOV-DATA-ROOT-1无损独立walker.mjs`未调用生成器ref/去重逻辑来重建内容：按独立节点解释器还原，再逐份与原JSON、实际shared解码输出做全值和JSON.stringify键/数组顺序比较；遍历全部解码对象核无同引用，两次解码修改互不影响。另核改前原字节、两模块精确import差异、shared等于29已交稳定指纹、真实App write:false图含本字典且无六原JSON。25/25通过；生成器`--check`通过。

现有回归只读复跑：原模型212、原SSR86、lifecycle模型540/SSR122、许可143、结果隔离SSR7、lifecycle来源67、原来源42全部通过。测试未带--save，输出另存本GOV-DATA前缀，不覆盖原业务证据。

首次两个反例脚本失败已保存在`GOV-DATA-ROOT-1现有模型与SSR回归.json`：原IO21仅3正控通过、两校正源5有2反例未拒。原因是旧工具esbuild只拦fixtures.json；新运行图走dataDictionary/dataSources，反例没有被注入。没有改产品逻辑或放宽expected去消红。

`GOV-DATA-ROOT-1旧反例接缝适配.mjs`读取原测试全文，仅在内存将onLoad拦截位置迁移到dataSources.js，并原样传入相同edit/archive；原测试文件和全部断言保持不变。原IO21/21、两校正源5/5随后通过，结果存`GOV-DATA-ROOT-1原反例断言原样接缝迁移结果.json`。这明确是工具注入接缝迁移，原首红保留；根需据新运行图维护长期反例入口，不能让失效注入冒正确业务绿灯。

## 交根事项

根可接package第四个`buildDataDictionary.mjs --check`，并独立比较原源、解码、实际构建和浏览器。本作者未修改package/shared/根verify-data-dictionaries。运行生成器仅写本域新字典；--check只核原源重新编码结果与现字典逐字节相同，不改来源SHA冒合法。

作者自建walker与既有回归均属本波有限作者证据，不等根独立验收、全部业务分支、企业签发/SQL/权限或六端通过。纯import改变会令28/29已交源码指纹过期；旧审查截点保留，不由本作者擅改28/29证据。以后维护应先核import差异再显式刷新，不能伪称业务改变或盲改SHA。

## 长期反例入口接续（根后续明确授权）

已把验证过的dataSources注入接缝落到本域verify-binding-io.mjs和verify-quality-source-repair.mjs。新增局部注入模块串helper，实际解码字典以保其余五源，只将fixtures替为同一个edit(d)结果或原archive。原反例输入、原断言与expected保持不变；精确逆向替换可还原原脚本全文。未改业务、原JSON、shared或package。

原两脚本完整字节另存GOV-DATA-ROOT-1长期反例改前*.txt，新旧diff与SHA见同前缀差异txt及接缝迁移指纹JSON。两个已落盘长期入口实际执行21/21和5/5，命令、指纹和结果见GOV-DATA-ROOT-1-longterm-counterexample-results.json。此前失注入首红与内存适配结果保持原字节，不覆盖为最终绿。旧内存适配脚本是读取旧接缝的历史迁移步骤，当前直接运行已迁移的两长期入口。
