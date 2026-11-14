# 具名 LOCAL 规范输入提案：纯编码接口

`proposedNormalizedInputCodec.mjs` 只产生提案正文数据与 LOCAL 字节，不创建输入/结果身份、registry、owner、receipt、领域行或发布。原271/operations437/提案Schema保持原字节。当前主线已加载代码、HTTP与保活前缀均未修改/运行。

## 独立原件核对

`independent-proposal-review.json` 重读并核了 legacy input、选中 native request、business 子节点及提案Schema的完整文件SHA、原指针/节点和协议常量。新 normalizedPayload 与当前 nativeRequest.payload、business.payload 的 Schema **精确同值**。五项原差额重新递归计算并逐条等于提案记录：

1. inspection.expectedVersion.description；
2. inspection.expectedVersion.pattern 的分支顺序；
3. measurements.items.$id 在当前选中内联节点中不存在；
4. resultChoices.items.allOf 完整数组；
5. resultChoices.items.selectionApprovalBinding.anyOf 完整数组。

这是五个精确结构差额，不能笼统称为五个新业务规则；description是注释，regex分支顺序差异也不自动证明接受语言变化。没有把新十字段角色冒成旧五字段兼容。来源路径中 `mrpmes/` 前缀以仓库父目录解析，实际绝对路径及SHA已保；不是改原元数据。

## ABI

```js
import {
  encodeProposedNormalizedInput,
  checkProposedNormalizedInput
} from './proposedNormalizedInputCodec.mjs';

const args = {
  nativeRequest: {
    schemaVersion: 'u22-operations437-native.design.1',
    idempotencyKey, businessDate, reason, payload
  },
  profileCode: 'inspection.submitResult--44d238ec',
  wireVersion: 'u22-operations437.44d238ec.1',
  commandCode: 'inspection.submitResult'
};
const encoded = encodeProposedNormalizedInput(args);
const checked = checkProposedNormalizedInput({...args, body: candidateBody});
```

nativeRequest严格为原选中五字段，顶层args也封闭。wireVersion不能放进native schemaVersion，profile不能代command，不能注入requestDigest或未来input ID。

成功返回：`{ok:true,body,encoding,nativeRequestPreimage,schemaURI,issues:[],boundary}`。body是提案十字段，payload原文/数组顺序和实际检验员工由完整nativeRequest复制；请求摘要由其五字段完整前像计算。check接口还实际比较外来body的完整payload、员工、摘要和全部十字段，不能只靠Schema同shape。

失败返回：`{ok:false,body:null,encoding:null,nativeRequestPreimage:null,...issues}`，不给半个可用候选。输入对象不改；成功输出深冻结。proxy/accessor/undefined/非安全数值/循环/非JSON输入先拒，不通过getter自证。

## 原Schema检查方式

原native Schema根含title，已有finite validator不支持该注释。本模块不删除title、不改原validator：显式核原根的完整关键字集合、object/additionalProperties=false/required五字段及协议定义，再逐个原字段Schema核值。提案十字段body直接用原提案Schema有限检查。所有当前payload条件/精度/UTC6/CAS/初次或更正条件均保；发现不支持的实际约束会失败，而非跳过。

这不是完整JSON Schema标准引擎，也不证明真实经营日历、特性数域、来源、人员、选择批准或提交资格。只校验原Schema表达的形状；例如接受某signed分支不等固定特性已允许该数域。

## 摘要与字节

`requestDigest` 使用现有 **LOCAL.QLT02.birth-content-json.1**，对完整原nativeRequest五字段做 canonical UTF8 SHA256，包括schemaVersion、key、businessDate、reason、payload；不先把新body/digest塞回请求。body自身没有contentDigest或输入ID，不自指。

encoding含完整canonicalText/utf8Bytes/byteLength/digest/codec；nativeRequestPreimage含完整canonicalText及其长度、摘要、codec（原UTF8可由该文本无损取得，不冗余再放一份byte vector）。正文摘要与请求摘要职责不同。

此LOCAL codec保数组顺序、无Unicode NFC、值按Unicode scalar与严格UTF8处理、ASCII对象键按UTF8字节序；定点与bigint仍原字符串。它不是原JSON-v1已发行实现或旧271摘要规则已采用证明。

## 有限验证及仍未做

`normalized-codec-first.json` 实际33/33，源起止一致。检查新十字段、完整五字段前像的独立SHA、各header参与摘要、协议混用拒绝、payload/员工/摘要篡改、旧五字段拒绝、全条件/精度/UTC6/BIGINT上限、false/精确数字原文、Unicode无归一、数组顺序、proxy/accessor/循环和失败不返body。

例子仅用归档真实物理/受理数据加明确synthetic缺测/选择声明及typed变体，不创建真实缺测/批准或producer。不运行prefix/HTTP。不分配任何输入或结果UUID。

所有返回都保留：sourceGuardAndBodyAdoptionComplete=false、schemaLifecycleRegistered=false、roleRegistered=false、writerImplemented=false、normalizedInputCreated=false、resultSetSubmitted=false、SQL/global139=false。新Schema实际声明/检查/激活、来源登记、受保护准入、完整候选/职责与最终原子writer均待后继；编码成功不替这些义务。
