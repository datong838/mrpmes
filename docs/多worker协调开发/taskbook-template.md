# 任务卡模板（Taskbook Template）

> 用途：多 worker 协调开发中任务卡的标准结构。协调方按本模板发卡，执行方按本模板交付。
> 对齐上游：闸门 `T-S5-gate`。所有拒绝一律 `exit 2` 并向 `stderr` 输出原因，禁止 `exit 1` 静默失败、禁止 `exit 0` 带警告放行。

## 1. 卡头（Header，必填）

| 字段 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- |
| 卡号 | 是 | 全局唯一，格式 `T-S<阶段>-<slug>` | `T-S7-taskbook` |
| 标题 | 是 | 一句话描述本卡交付物 | 多 worker 协调开发文档 |
| API | 是 | `<模块>.<能力>` | `S7.taskbook` |
| 模块 | 是 | 模块代号，取自冻结清单 | `TNET` |
| 域 | 是 | `infra` / `domain` / `api` / `ui` | `infra` |
| 优先级 | 是 | `P0` / `P1` / `P2` | `P0` |
| 负责人 | 是 | worker 标识 | `worker-7` |
| 上游依赖 | 是 | 上游卡号列表，无则显式写「无」 | `T-S5-gate` |

## 2. Write Set（只允许写的路径）

- 必须是**前缀白名单**：目录以 `/**` 结尾，单文件写完整相对路径。
- 未命中白名单的写入一律被闸门拒绝，原因码 `E_PATH_OUT_OF_SCOPE`。
- 白名单不得与其他在途任务卡重叠，重叠即冲突，原因码 `E_CROSS_CARD_CONFLICT`。
- 禁止使用绝对路径、`..` 段、Windows 盘符路径。

填写模板：

```
【只允许写这些路径】
docs/<域>/<子域>/**
src/<模块>/<能力>/**
```

示例（本卡）：

```
【只允许写这些路径】
docs/多worker协调开发/**
```

## 3. 必须产出的文件（Deliverables）

- 逐条列出相对仓库根的路径，一行一个，路径精确到文件名。
- 交付的 `files[].path` 集合必须与本清单**完全相等**：
  - 少一个 → `E_MISSING_DELIVERABLE`
  - 多一个 → `E_PATH_OUT_OF_SCOPE`
- 每个文件内容长度必须大于 0 → 否则 `E_EMPTY_FILE`。

填写模板：

```
- docs/<域>/<文件>.md
- src/<模块>/<能力>/index.ts
- src/<模块>/<能力>/<能力>.test.ts
```

示例（本卡）：

```
- docs/多worker协调开发/taskbook-template.md
- docs/多worker协调开发/forbidden-paths.md
```

## 4. 验收标准（Acceptance）

| 关卡 | 内容 | 判定方式 |
| --- | --- | --- |
| G0 | 产物齐 + 写域合规 | 自动：存在性 + 非空 + 路径白名单 |
| G1 | `tsc --noEmit`（strict）通过 | 自动命令 |
| G2 | `vitest run` 通过 | 自动命令 |
| G3 | 契约字段与冻结文件逐字段一致 | 自动 diff + 人工复核 |

纯文档卡（如本卡）只要求 G0，其余关卡在卡头显式标注「不适用」，避免协调方误判为漏检。

## 5. 高速验收命令（High-speed Verify）

- 必须是**单条可复制命令**，以 `set -e` 开头，任何一步失败立即非零退出。
- 成功时输出固定标记 `VERIFY-PASS: ...`，便于协调方 `grep`；失败时输出 `VERIFY-FAIL: <原因>` 到 `stderr` 并 `exit 2`。
- 只做「存在性 + 非空」这类毫秒级检查，重活（编译、测试）留给 G1/G2。

填写模板：

```
set -e; test -s "<path-1>" && test -s "<path-2>" && echo "VERIFY-PASS: all deliverables present"
```

示例（本卡）：

```
set -e; test -s "./docs/多worker协调开发/taskbook-template.md" && test -s "./docs/多worker协调开发/forbidden-paths.md" && echo "VERIFY-PASS: all deliverables present"
```

## 6. 上游依赖的接口约定（Contract with Upstream）

- 逐条写清上游卡的**输出格式**与**失败语义**，下游按此解析，不做兼容性猜测。
- 本卡依赖 `T-S5-gate`：拒绝格式为 `exit 2` + `stderr` 输出原因，禁止其它退出码承载失败。
- 若上游格式变更，必须先开契约变更卡，不允许在下游卡中「顺手适配」。

示例：

```
- T-S5-gate：闸门拒绝格式为 exit 2 + stderr 原因；
  本卡文档中所有校验示例、失败示例必须使用同一格式。
```

## 7. 冻结契约（Frozen Contract，只读）

- 列出只读契约文件路径与字段表；执行方**不得修改**任何字段名、类型、必填性。
- 修改即 `E_CONTRACT_MUTATED`，即使改动看起来「更合理」。
- 无契约文件时，必须显式写「本卡无契约文件，按接口约定实现」，避免下游误以为漏列。

示例：

```
（本卡无契约文件，按接口约定实现）
```

## 8. 交付格式（Delivery Format）

执行方最终回复必须是**单个 JSON 对象**，不带 Markdown 代码块包裹、不带前后缀说明文字：

```json
{
  "files": [
    { "path": "docs/<域>/<文件>.md", "content": "<完整文件内容>" }
  ],
  "notes": "<一句话说明实现要点>"
}
```

硬性要求：

1. `content` 为**完整文件内容**（含 import），不得省略、不得截断、不得出现 `TODO` / `/* impl */` 之类占位。
2. `path` 必须落在本卡 Write Set 内，且与 Deliverables 清单精确匹配。
3. 不得输出额外字段（如自评、进度、命令行回显）。
4. 文件内容中的反引号、引号需正确转义，保证整段 JSON 可被 `JSON.parse`。

## 9. 幂等与重复提交

- 同一卡号的重复提交视为**整体覆盖**而非追加：以最后一次完整 `files` 数组为准。
- 若本次内容与已接受版本**逐字节一致**：返回 `E_DUP_SUBMIT`（信息级，不阻断、不重跑重活）。
- 若本次内容与已接受版本不一致：视为新版本，重新执行 G0 → G2 全量校验。
- 任务卡模板本身不承载状态，卡状态（待发/进行中/已验收/已打回）由协调方台账维护。
- 同一 worker 不得对同一卡号并发提交两份内容，并发提交以先到者为准，后到者 `E_DUP_SUBMIT`。

## 10. 拒绝码表（与 T-S5-gate 对齐）

| 原因码 | 触发条件 | 是否阻断 |
| --- | --- | --- |
| `E_PATH_OUT_OF_SCOPE` | 写入路径不在 Write Set 内 | 是 |
| `E_MISSING_DELIVERABLE` | Deliverables 中某个文件缺失 | 是 |
| `E_EMPTY_FILE` | 交付文件内容为空 | 是 |
| `E_CROSS_CARD_CONFLICT` | 与其他在途卡 Write Set 重叠 | 是 |
| `E_CONTRACT_MUTATED` | 修改了冻结契约文件 | 是 |
| `E_TS_COMPILE` | `tsc --noEmit`（strict）失败 | 是 |
| `E_TEST_FAILED` | `vitest run` 失败 | 是 |
| `E_DUP_SUBMIT` | 重复提交且内容完全一致 | 否（信息级） |

统一输出格式：

```
exit 2
stderr: [GATE][<卡号>] <原因码>: <人类可读原因>
```

通过时：

```
exit 0
stdout: VERIFY-PASS: all deliverables present
```

## 11. 发卡自检清单

- [ ] 卡号唯一，未与在途卡冲突
- [ ] Write Set 为前缀白名单，且与其它在途卡无重叠
- [ ] Deliverables 逐条可判定（路径存在、内容非空）
- [ ] 高速验收命令可复制即跑，成功输出 `VERIFY-PASS` 标记
- [ ] 上游依赖的接口约定已写明，失败语义与 `exit 2` + `stderr` 一致
- [ ] 冻结契约已标只读；无契约时显式声明「按接口约定实现」
- [ ] 交付格式为单 JSON 对象，字段与模板一致

## 12. 填写范例（完整卡）

```
【任务卡】T-S7-taskbook
【API】S7.taskbook（模块 TNET，域 infra）
【只允许写这些路径】docs/多worker协调开发/**
【必须产出的文件】
- docs/多worker协调开发/taskbook-template.md
- docs/多worker协调开发/forbidden-paths.md
【验收标准】G0: 产物齐且写域合规; 高速验收: 自动生成(存在性+非空)
【高速验收命令】set -e; test -s ./docs/多worker协调开发/taskbook-template.md && test -s ./docs/多worker协调开发/forbidden-paths.md && echo "VERIFY-PASS: all deliverables present"
【上游依赖的接口约定】
- T-S5-gate: 闸门拒绝格式 exit 2 + stderr 原因；模板需与之对齐
【冻结契约】本卡无契约文件，按接口约定实现
```
