# B04 · IM 推送出站与三路径 — 验收证据

- 日期：2026-12-17
- 卡号：B04（IM 推送出站与三路径：im_push_outbox + 卡片推送/岗位池认领/系统内回执）
- 类型：base；优先级 P2；依赖 B01, B03；承接决策 D-79
- 执行人：agent

## 1. 三路径定版（Q4 §2，卡片只推最小化内容）

| 路径 | 内容 | 载体 | 边界 |
| --- | --- | --- | --- |
| ① 推送（通知） | 任务创建/受阻/超期/办结 → 群卡片（标题 + 承接岗 + 到期 + 深链） | 新 `im_push_outbox`（幂等键唯一）+ 腾讯 IM 发送端口 | 不发正文/金额/密钥；发送≠送达≠已读≠已办 |
| ② 认领（仅岗位池任务） | 群内点卡片「认领」→ 深链回 MES → 任务 PATCH claim（首个生效） | 任务侧 `command_receipt` 回执 | 群里说话不算认领；定向任务无此路径 |
| ③ 回执（系统内） | 办理/批准/关闭一律系统内 PATCH，回执落 `command_receipt`+事件 | Q2 证据层 | IM 侧永不承载回执；归档表不扩 |

## 2. 出站表迁移（已执行）

迁移：`cloud/server/db/migrations/0026_b04_im_push_outbox.sql`（if not exists，幂等）

```
$ cd cloud/server && ./node_modules/.bin/tsx scripts/migrate.ts
控制面：postgres://mrpmes@127.0.0.1:5432/mrpmes
控制面迁移：0 个新版本
  ✓ migrations/0026_b04_im_push_outbox.sql（单事务 4 语句）
分片 shard-01（mes_shard_01）：shard 0 + migrations 1 个新版本
迁移完成
```

表结构：`im_push_outbox`（id / tenant_id / task_id / event_type / group_id / idempotency_key 唯一 (tenant_id, idempotency_key) / status[pending|sent|failed] / msg_id / attempts / last_error / payload / created_at / sent_at）共 13 列 + 2 索引（status 扫描、task 核对）。

生产库实测（2026-12-17）：
```
t|10|13|0   -- im_push_outbox 存在 | im_archive_message 列数 10（未变）| im_push_outbox 列数 13 | 行数 0
```

## 3. 服务端模块

`cloud/server/src/im/push-outbox.ts`：
- `buildTaskCard()`：卡片最小化——标题（≤60 字）+ 承接岗 + 到期（无真源写「未设时限（无真源不编）」）+ 深链 `#/page/collaboration?taskId=…`；岗位池任务（toEmployeeId 空）带 `&action=claim` 认领深链，定向任务不带；脚注「发送≠送达≠已读≠已办；办理/批准/关闭请在系统内完成」。
- `enqueuePush()`：幂等入队（缺省键 `im_push:{taskId}:{eventType}:{groupId}`，唯一约束冲突回读首条 → replayed=true）。
- `sendPushRow()`：发送端口可注入；attempts+1；成功→sent+msg_id+sent_at；失败→failed+last_error；已 sent 不重发（replayed=true）。
- `listOutboxByTask()` / `deriveIdempotencyKey()`：按任务对账与键派生。

## 4. 单测（真库 PG，无 mock）

```
$ cd cloud/server && ./node_modules/.bin/vitest run src/im/push-outbox.dev.test.ts
 ✓ 7 tests passed (7)

$ ./node_modules/.bin/vitest run src/page/collaboration-task.dev.test.ts   # B01 回归
 ✓ 7 tests passed (7)
```

覆盖：
1. 卡片最小化（含「协同任务/承接岗/到期/查看/仅提醒/发送≠送达≠已读≠已办」，不含 note/金额/密钥）；
2. 定向任务无认领深链 vs 岗位池任务带认领深链；
3. 出站幂等（同键重放 replayed=true 不新增行；sent 后不重发）；
4. 失败重试计数（failed→attempts+1→last_error；重试成功→sent）；
5. 认领首个生效（首个 claim 成功、第二个 ALREADY_CLAIMED、群内文本不算认领、事件+回执落 collaboration_event/command_receipt）；
6. 系统内 PATCH close（done 后不可改；出站表 13 列只记发送不写任务状态）；
7. 幂等键派生稳定。

## 5. 改动文件清单

- 新增 `cloud/server/db/migrations/0026_b04_im_push_outbox.sql`（出站表迁移，已执行）。
- 新增 `cloud/server/src/im/push-outbox.ts`（卡片/入队/发送/对账模块）。
- 新增 `cloud/server/src/im/push-outbox.dev.test.ts`（7 用例，真库）。

## 6. 命令输出摘要

```
$ python3 gate.py check B04
6/6 通过
```

## 7. 未完成 / 待业务项（如实登记）

- 腾讯 IM 实际发送端口：`PushSender` 类型已定义并可注入（单测用假实现），但未接入生产凭据发送；试点群（管理员/设备/跨岗协同）与群 ID 映射待业务确认（Q4 §4 P2，D-79：「试点群（管理员/设备/跨岗协同 3 群，现 5/10 群已建）」）。
- 任务事件→出站表的自动触发（创建/受阻/超期/办结推送哪个先推）待业务定（D-79「推送触发事件取舍」）；本卡只建出站表与三路径原语，未挂自动触发器。
- 送达对账复用 `migrate-archive.ts`（已可打印群条数/SEQ）；`listOutboxByTask` 已可供对账。
- 测试库 `mes_shard_01_test` 的 employee/user_account/command_receipt/collaboration_event/records_data 为早先 B01 夹具的最小列形状，本卡单测在测试库内重建为生产同构（生产库未动）。
