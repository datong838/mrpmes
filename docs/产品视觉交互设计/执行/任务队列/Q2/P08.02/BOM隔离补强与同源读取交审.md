# P08.02 BOM隔离补强与同源读取交审

2026-10-27。总负责人明确允许路线修复冻结后回BOM；本轮只改BOM模型/UI及局部核查证据，路线两文件分别保持 `34114167…d6c678` / `20ce6a2e…70b869`。本段不关闭BOM两身份完整原包、P08.02四成员或Q2的57项。

## 原红与修复

旧BOM精确源码model `5f329fe0…04e0db`、UI `9e728dc3…fe602`原字节已归档。独立子审用封存文本实际复现六红：SHA等待期间改合法日期/原因/正文/投递方式仍保存，旧true快照在已观察撤读后仍读，P1使P2公开未知定位消失。私有P2当时仍在并阻止新保存，没有虚报私有P2被删除。原红见 `BOM隔离补强首轮反例.json`，未覆盖。

本次补强：

- 提交前clone并冻结完整frame、正文、本稿原头、路线来源和两者当前权限epoch。两次SHA均在保存前完成；await后再核完整frame/头/来源/epoch，变化拒绝且无新稿/回执。初始化公式/程序/子清单原件期间也核路线头与epoch，不能在变更后的旧来源上建立新owner。
- 私有pending定位同时保原identity、key、当前509逻辑业务输入+key的摘要。P1或篡改key/digest/identity不能清P2；UI面板、锁定和读原动作优先取私有pending，即使公开unknown为空仍有正确入口。
- 当前BOM读写观察及单调epoch保在私有owner。观察撤读后旧true/clone不能恢复；恢复需显式合成场景动作。原结果查询核当前读权，失写不妨碍有权读原。内部选择分支/重绑也核当前读写与pending/inflight。
- BOM修订仍以原头digest作输入观察，新R另返回新正文digest；完整原B/R和所有旧版本保留。没有把旧观察移进新内容Schema。

补强后的独立26项曾25绿1红，新增红是**路线撤读后，BOM旧原包仍夹带整份routeSource.body**。原输出保在 `BOM隔离补强独立复核.json`。随后只在BOM读投影修复：bomRecord/bomHistory每次核私有routeOwner对应的当前路线读权，不足则routeSource=null并标denied；BOM自身有权输入/回执仍可看。不可用公开routeOwner换来源。恢复后重新从同份私有原件读，不生成新R。

## 验证范围

- 作者隔离回归21项实际通过，含两次SHA字段改变、BOM/route撤权后恢复epoch、路线头升级、P1/P2和错locator、旧快照、跨源原文遮蔽及恢复。见 `BOM隔离补强作者回归.json`，脚本 `交互原型/src/domains/engineeringBundle/verify-bom-isolation.mjs`。
- 原正常同路线到BOM的1→2→unknown3→4（最后明确接路线2）、15份有限动作投影及15领域负例通过，见 `BOM隔离补强后正常链核查.json`。原四草稿检查/本域JSX transform/空白检查及BOM catalog --check通过。
- 子Agent跨源红修复后独立12项通过，见 `BOM跨源读取修复独立复核.json/md`；旧26项及旧6红保留，计数不相加。该12项对UI仅只读定位，不冒实景。
- 固定当前模型后，模块负责人在自己的IAB tab1另开独立应用实际：保存路线1→BOM固定1→公式unknown2；撤写/撤读遮蔽；显式恢复读取但保持失写读回原2，保存按钮disabled。随后用同案例“路线原文读取权限场景”实际撤读，完整原包routeSource=null及denied，BOM自身B/R/head不变；恢复后原routeSource与原授权记录逐值相等。
- 实际DOM原包使用 `BOM隔离补强浏览器原记录-*`；截图为 `BOM隔离补强浏览器-撤读.png` / `BOM隔离补强浏览器-跨源遮蔽.png`；可复现静态对账脚本 `核查BOM隔离补强浏览器原包.mjs`，输出 `BOM隔离补强浏览器实际原包有限核查.json`。两份原包各五投影、完整content/line及独立SHA通过，遮蔽/恢复BOM自己的input/R/head逐值不变。有限shapeIssues不是完整JSON Schema引擎。

准确当前源码SHA见 `BOM隔离补强交审源码SHA.json`：model `3e3d0f4351b646727b7e33fa8b95365a33a2d8cc066eda47f0dfe33ff3d3cd2a`；UI `3595ab636822e5e47498f1408b7645780672a41f6faa5d77a29df02ba8599c76`。UI相对子审12项截点只新增受控路线读取场景，使用冻结route的既有显式观察API，未改route源码；此场景已实际实点。没有生成正式IAM/权限配置或真实业务动作。

## 未决与接续

两身份准确B/R/内容/行Schema、十投影及读源pin保在bom catalog与BOM独立合同复核。137 current source/guard/rolebindings、完整draftContent/lineCodecRegistry、受控producer/执行binding及正式writer仍由Q1接管；四表只读差距另列，不以alias目录或synthetic descriptor冒完整来源。

尚未完成per_execution程序分支、可选materialSpec来源、正式nested child全闭包、全部端岗、规则知识输出AI消费及工程四成员整包审查发布。下一有界增量继续BOM剩余公式/嵌套来源，先读准确源；不等待外域整波，不补假报告/批准。
