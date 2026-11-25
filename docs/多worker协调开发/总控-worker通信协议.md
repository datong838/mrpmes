# 总控 ↔ worker 通信协议（worker 自证，总控只读）

> 2026-11-24 22:55。回答：**是 worker 汇报，不是总控盯着问**；**worker 卡住没汇报怎么办**；**为什么活性必须 worker 自己证**。
> 实测：`sim/tests/test_heartbeat.py` 五项全过；真 worker 进程跑完 632 卡（96 秒 / 608 tick / 0 死信）。

---

## 一、一句话：通信是「单向汇报 + 单向裁决」，全程没有 ping

```
总控 ──写派单文件──> worker          （下发 = 放一份卡定义，不是 RPC 调用）
worker ──写心跳────> 总控            （自证：我在、我在第几步、进展到哪）
worker ──写结果────> 总控            （交卷：原子 rename，半截文件永不被读）
总控 ──写 law.jsonl─> 链             （裁决留痕：派/收/判死/判卡/升级，唯一写者）
总控 ──SIGKILL─────> worker          （撤回 = 杀进程 + 撤租约，不需要 worker 配合）
```

**总控从不问"你还在吗"。** 它只读两个文件，然后做三选一裁决。

为什么不用 RPC / 消息队列：
| 方案 | 问题 |
|---|---|
| 总控定时 ping | 问不到 ≠ 死（worker 可能正跑 30 秒 LLM 调用）；总控要记账"问了几次"，就又变成有状态、会漏会重 |
| RPC 双向 | 总控必须在线，worker 空转等答复；一方假死就互锁 |
| 消息队列 | 多一个必须常驻的服务；崩溃恢复要重放队列，链路变长 |
| **文件即消息** | 单写者、无锁、worker 离线也能写、总控重启后照样读、内容可人工排查、成本 O(1) |

链只有总控一个写者：worker 绝不直接写 `law.jsonl`（并发写 JSONL 必坏），它只写自己名下的小文件。

---

## 二、四个通信面（`run_dir/` 下）

| 文件 | 方向 | 内容 | 谁写 |
|---|---|---|---|
| `.cards/<worker>__<card>.json` | 总控 → worker | 这张卡的五要素（产物/契约/接口/验收/人日） | 总控 |
| `.beat/<worker>__<card>.json` | worker → 总控 | 心跳：phase / step / progress / progress_since / pid / ts / seq / lease_id | **worker 自己** |
| `.result/<worker>__<card>.json` | worker → 总控 | 交卷：ok / changed_paths / declared_outputs / lease_id（tmp + rename 原子） | **worker 自己** |
| `.lease/<worker>__<card>.json` | 总控 → worker | 租约令牌；被删 = 你已被收回，必须自退 | 总控 |
| `law.jsonl` | 总控 → 链 | worker.spawn / worker.report / gate.verdict / release / lease.expired / worker.stalled / result.stale | 总控（唯一写者） |

---

## 三、心跳里到底装什么（以及为什么 progress_since 由 worker 维护）

```json
{ "worker": "w3", "card_id": "T-master.uom.createDraft",
  "lease_id": "T-master.uom.createDraft:41:12345:88231",
  "pid": 45231, "seq": 7, "ts": 1732471200.4,
  "phase": "work", "step": 3, "of": 5, "progress": 0.6,
  "progress_since": 1732471198.9, "note": "第 3/5 步" }
```

- `ts` = 最后一次心跳时间 → 判 **stale**（进程是否还活着）
- `progress_since` = **当前这个进展从什么时候开始**（worker 自己维护）→ 判 **stalled**（活着但没动）
- `lease_id` = 租约令牌 → 判 **是不是我这一轮的活**（防孤儿 worker 交旧卷）

关键设计：**总控不维护"这张卡上次进展是什么时候"**。这个信息如果放总控，总控就有状态、就会在重启后丢失、就得回填。放在 worker 的心跳里，总控只做无状态比较：`now - progress_since > stall → stalled`。

---

## 四、三态判定与裁决

| 心跳状态 | 判据 | 总控裁决 | 上链事件 |
|---|---|---|---|
| `fresh` | age ≤ TTL，且 progress 在动 | 续租，继续等 | 无（不刷链，省事件） |
| `stale` | age > TTL（进程没响应） | 杀进程 + 收卡 + 重派 | `lease.expired`（不算 worker 的错） |
| `stalled` | 心跳新鲜，但 `progress_since` 超阈值 | 杀进程 + 收卡 + 重派 + **worker 记 suspect** | `worker.stalled` |
| `absent` | 第一次派单、还没写出心跳（宽限期内） | 等；超宽限仍无 → 按 stale 处理 | `lease.expired` |
| `done` | `phase=done` 且有 result.json | 收卷 → G0 验收 | `worker.report` + `gate.verdict` |
| （进程退出无结果） | `poll()` 非空且无 result | 立刻判死，**不等 TTL** | `lease.expired` |
| （旧租约交卷） | result.lease_id ≠ 当前租约 | 丢弃结果、删文件、记事件 | `result.stale` |

两条铁律：
1. **先收结果，再判死活**。踩过的坑：先看 `poll()` 会把"已交卷正在退出"的进程判成死，32 张卡误判 29 次（现已修正，实测误判 0）。
2. **同一张卡被收回 3 次 → 进死信升级人工**，不再自动重派（防"这张卡反复弄死进程"）。

---

## 五、"worker 卡住没汇报"到底怎么处理

必须先分清三种"没汇报"，处理完全不同：

| 现场 | 心跳 | 结果 | 总控判定 | 处理 |
|---|---|---|---|---|
| 进程被杀 / OOM / 重启 | 停 | 无 | `stale` | 收卡重派（换人），不追责 |
| 活着但卡住（等锁/等库/死循环） | **还在写** | 无 | `stalled` | 收卡重派 + 该 worker 记 suspect |
| 活着、也在推进，就是慢 | 在写，progress 在动 | 还没到 | `fresh` | 继续等，不打断 |

**这就是"不能靠时间程序提醒"的原因**：定时提醒只能得到"到点了"这一个信号，它区分不了"死了"和"活着卡住"。而这两种情况在真实开发里是完全不同的病：前者换机器，后者要查这个 worker 是不是接了不该接的活。

所以活性只能由 worker **自证**：
- 它必须每推进一步就报（含 progress_since），而不是等人来问；
- 它写不出心跳（磁盘满/权限）时，连续 3 次就**自己退出**，绝不装作活着；
- 它每步检查租约文件，一旦被撤（总控重启/判死重派）就**自己退出**，不写别人的产物。

---

## 六、租约令牌：关掉"孤儿 worker"

总控死了、worker 还活着继续干，这是最阴的一种错：重启后总控把卡收回重派，两个进程写同一张卡的产物。

两道闸：
1. **撤租约**：总控重启时清空 `.lease/`，卡被收回时删对应租约文件 → 孤儿 worker 下一步就发现租约没了，打 `phase=aborted` 心跳后自退（实测：删租约后 0.1 秒内退出、不写结果）。
2. **令牌校验**：worker 交卷必须带 `lease_id`，总控只认当前租约的卷；旧租约交上来的结果直接丢弃并记 `result.stale`。

---

## 七、频率与阈值（真机建议）

| 参数 | 仿真值 | 真机建议 | 理由 |
|---|---|---|---|
| 心跳间隔 | 每步（20ms~） | 5–15 秒，或每次工具调用结束后 | 心跳本身是 O(1) 小文件写，别成负担 |
| `beat_ttl` | 30s | 4× 心跳间隔（如 60s） | 容忍一次 GC/网络抖动 |
| `stall` | 60s | 单卡预估工期的 30%，下限 5 分钟 | "慢"和"卡"要分开 |
| 宽限期 grace | 3s | 30s | 进程启动 + 首次心跳 |
| 收回阈值 | 3 次 | 3 次 | 第 3 次进死信上桌 |

---

## 八、失败语义（逐条有对策）

| 情况 | 结果 |
|---|---|
| 心跳写不进去（磁盘满/只读） | worker 连续 3 次失败 → 抛错自退；总控按 stale 收回 |
| 结果写一半断电 | 不可能：tmp + `os.replace` 原子改名，读到的一定是完整 JSON |
| 总控重启 | 心跳照写（worker 不依赖总控在线）；总控启动撤旧租约，孤儿自退；在飞卡收回重派 |
| worker 重启 | 新进程领新租约，旧租约结果被 `result.stale` 丢弃 |
| 同一卡反复卡住 | 收回 3 次 → 死信 + 升级人工（reassign/taskbook/environment/split） |
| 两个 worker 抢同一张卡 | 不可能：派单权只在总控，写域互斥 + 租约唯一 |

---

## 九、实测

```
python3 tests/test_heartbeat.py
  ok 三态判定：fresh / stale / stalled / done / absent
  ok 真进程心跳 6 次，原子交卷 2 个产物
  ok 活着没进展：判 stalled（不是 stale），收卡 + worker 记 suspect
  ok 进程被 SIGKILL：判死 1 次、误判卡住 0 次，卡被收回重派
  ok 孤儿 worker：租约被撤后自己退出，不写结果

python3 -m sim.run_resident --worker-mode proc --workers 5   # 全量真进程
  done=632/632  死信=0  608 tick  96 秒  链事件 4,243（含 worker.spawn/report）

python3 tests/kill_demo.py                                  # 硬杀总控三次
  done=632/632  死信=0  启动=4 次  租约收回=14 张  每卡只结清一次
```

---

## 十、还剩的风险

| 风险 | 说明 | 补法 |
|---|---|---|
| 心跳造假 | worker 写了心跳但没真干活（总控只读文件，无法证伪内容） | 只能靠 **G0 验收**兜底：产物不对就不结清；心跳只解决"活性"，不解决"诚实" |
| 本地文件系统语义 | 文件即消息依赖 rename 原子性与 mtime 可靠 | 生产用 ext4/APFS 均满足；NFS 上需换成 SQLite 队列 |
| 多机部署 | 车间机与云之间不是共享盘 | 心跳/结果改为 HTTP 上报到总控（字段与语义完全不变），或每机一个 relay 进程 |
| worker 内部长阻塞 | 一次工具调用 10 分钟，心跳间隔要大于它，否则误判 stalled | 心跳由**独立线程**写（不随主流程阻塞），真 worker 必须这样实现 |
