# 禁止写入路径清单（Forbidden Paths）

> 本清单是多 worker 协调开发的**全局硬约束**：任何任务卡的 Write Set 都不得覆盖其中条目。
> 违规统一由闸门（`T-S5-gate`）拒绝：`exit 2` + `stderr` 输出原因，原因码为 `E_PATH_OUT_OF_SCOPE` 或 `E_CONTRACT_MUTATED`。

## 1. 判定原则

1. **白名单优先（默认拒绝）**：写入路径必须命中本卡 Write Set 前缀，未命中即禁止。
2. **一卡一域**：Write Set 之间不得重叠，避免并行 worker 相互覆盖产出。
3. **契约只读**：冻结契约文件只可读，任何修改都视为破坏下游依赖。
4. **生成物不入库**：构建产物、依赖目录、缓存由工具生成，禁止手工写入或提交。
5. **密钥不落盘**：凭据只允许通过环境变量注入，任何形式的密钥文件都禁止提交。

## 2. 绝对禁止路径（Always Forbidden）

| 路径模式 | 原因 | 原因码 |
| --- | --- | --- |
| `.git/**` | 版本库内部数据，破坏仓库一致性 | `E_PATH_OUT_OF_SCOPE` |
| `node_modules/**` | 依赖目录，由 `pnpm install` 生成 | `E_PATH_OUT_OF_SCOPE` |
| `dist/**`、`build/**`、`out/**` | 构建产物 | `E_PATH_OUT_OF_SCOPE` |
| `coverage/**`、`.vitest/**` | 覆盖率与测试缓存产物 | `E_PATH_OUT_OF_SCOPE` |
| `*.tsbuildinfo`、`*.log` | 增量编译信息与运行日志 | `E_PATH_OUT_OF_SCOPE` |
| `.env`、`.env.*` | 环境变量与密钥载体 | `E_PATH_OUT_OF_SCOPE` |
| `**/*.pem`、`**/*.key`、`**/secrets/**` | 私钥与凭据 | `E_PATH_OUT_OF_SCOPE` |
| `.github/workflows/**` | CI 配置，仅由维护者变更 | `E_PATH_OUT_OF_SCOPE` |
| `.DS_Store`、`Thumbs.db` | 操作系统垃圾文件 | `E_PATH_OUT_OF_SCOPE` |

## 3. 条件禁止路径（需维护者批准）

| 路径模式 | 说明 |
| --- | --- |
| `package.json` | 依赖与脚本变更影响全部 worker |
| `pnpm-lock.yaml` | 锁文件必须由 `pnpm` 生成，禁止手写 |
| `pnpm-workspace.yaml` | 工作区边界，变更需整体评审 |
| `tsconfig*.json` | 编译策略（strict / NodeNext）不得被单卡放宽 |
| `vitest.config.*` | 测试行为需全局一致 |
| `src/**/index.ts`（包公共出口） | 属于模块契约面，需契约卡批准 |
| `scripts/gate*` | 闸门自身实现，改它等于改验收规则 |

> 条件禁止 ≠ 可写：只有在该卡 Write Set 显式列出、卡头标注「契约变更」、且经维护者批准后才允许写入。

## 4. 冻结契约文件（只读）

- 路径形如 `contracts/**`、`**/contract.json`、`**/*.contract.ts` 的文件一律只读。
- 字段以冻结版本为准：不改名、不改类型、不改必填性、不「顺手美化」。
- 上下游不一致时：**以上游契约为准**，由下游增加适配层做转换，而不是改契约。
- 违反 → `E_CONTRACT_MUTATED`（阻断）。

## 5. 跨卡冲突区（按卡动态禁止）

- 其它在途任务卡的 Write Set 前缀，对本卡而言即为禁止路径。
- 判定条件：本卡 Write Set ∩ 在途卡 Write Set = ∅；否则 `E_CROSS_CARD_CONFLICT`。
- 公共文档区（如 `docs/`）按**子目录**粒度发卡：禁止两张卡同时写同一子目录下的文件。
- 若必须共享目录，由协调方拆卡或串行化，不允许「各写各的然后合并」。

## 6. 闸门校验流程

```
1) 读取卡号 → 载入该卡 Write Set 与 Deliverables
2) 对每个 files[].path：
   a. 规范化（去除 ./、拒绝 .. 段、拒绝绝对路径与盘符）
   b. 命中「绝对禁止」→ exit 2, E_PATH_OUT_OF_SCOPE
   c. 未命中 Write Set 前缀 → exit 2, E_PATH_OUT_OF_SCOPE
   d. 命中冻结契约且内容有变更 → exit 2, E_CONTRACT_MUTATED
   e. 与在途卡 Write Set 重叠 → exit 2, E_CROSS_CARD_CONFLICT
3) 校验 Deliverables 集合相等且非空
   缺失 → E_MISSING_DELIVERABLE；空内容 → E_EMPTY_FILE
4) 执行高速验收命令 → 失败则 exit 2 并透传 stderr
5) 全部通过 → exit 0，stdout 输出 VERIFY-PASS: ...
```

## 7. 违规输出示例（与 T-S5-gate 对齐）

```
$ node scripts/gate.mjs --card T-S7-taskbook --payload payload.json
[GATE][T-S7-taskbook] E_PATH_OUT_OF_SCOPE: src/core/config.ts 不在 Write Set（docs/多worker协调开发/**）内
$ echo $?
2
```

```
[GATE][T-S7-taskbook] E_CONTRACT_MUTATED: contracts/s7.taskbook.json 为冻结契约，禁止修改
```

```
[GATE][T-S7-taskbook] E_EMPTY_FILE: docs/多worker协调开发/forbidden-paths.md 内容为空
```

```
[GATE][T-S7-taskbook] E_CROSS_CARD_CONFLICT: docs/多worker协调开发/ 已被 T-S7-taskbook-extra 占用
```

```
# 通过
VERIFY-PASS: all deliverables present
```

## 8. 路径规范化规则

- 统一使用 `/` 作为分隔符，禁止反斜杠。
- 拒绝 `..` 段、`.` 段、绝对路径（以 `/` 开头或带盘符的路径）。
- 大小写按仓库实际大小写精确匹配，不做大小写折叠（避免 macOS/Windows 大小写不敏感导致漏检）。
- 符号链接：按链接**目标**路径判定，指向禁止区即为违规。
- 空白与不可见字符：路径首尾空白、零宽字符一律视为非法。

## 9. 例外申请流程

1. 在卡头新增「例外」小节，写明：路径、原因、影响面、失效时间。
2. 由维护者在协调台账登记，并广播给全部在途 worker（避免撞车）。
3. 未登记、未广播的例外一律按违规处理，不接受事后补登记。
4. 例外仅对本卡本次提交有效，不产生持久豁免。

## 10. 自检清单（提交前逐条确认）

- [ ] 交付的每个 `path` 都命中本卡 Write Set
- [ ] 未触碰 `.git/`、`node_modules/`、`dist/`、`.env*` 与任何密钥文件
- [ ] 未修改冻结契约、锁文件、`tsconfig` 与闸门脚本
- [ ] 与其它在途卡 Write Set 无重叠
- [ ] 路径中无 `..`、无绝对路径、无反斜杠
- [ ] 违规时输出 `exit 2` + `stderr`，而非静默跳过或降级为警告
