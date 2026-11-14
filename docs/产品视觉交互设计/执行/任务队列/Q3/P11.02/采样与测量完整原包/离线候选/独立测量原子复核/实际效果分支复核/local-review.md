# actual-outcome 实际领域分支有限独立复核

本目录只审主模块真实来源/物化/同world事务的分支行为，不把先前本人实现execution适配器的作者79断言当独立事务审查。未改主线、源模型、共享、live、旧原件或浏览器，没有复跑旧整套capsule反例。

先读主模块smoke-outcome-unit、真实actualStartedTestPrefix、outcomeAction/Storage及准确actual-outcome合同映射。每个已提交分支必须有独立真实owner，因此最少选3个owner串行；各自实际执行born→reserve→manual→started→start，未克隆任何owner、归档或after-state。分支内从未提交world3读取同一个真实头/来源，成功后不回滚到伪前态。

三个分支都使用真实 `measurementInputRevisionIds=[] / rawValueAvailability=not_received`，无measurement issuer或虚构measurement UUID。将这项输入分支合并进三次必要提交，不重复已有normal received smoke，也没有另跑无关故障矩阵。它不表示未物理发生、测量成功或放行。

## 三个实际提交结果

| 分支 | 实际效果/身份 | 最终尝试/消费资格 | 计次/占用 |
|---|---|---|---|
| mixedUnknown | 1 consumed/已知人，4 physical+operator unknown | unknown / incomplete_identity_or_effect | consumed计1清占用；4unknown计0保原attempt占用 |
| identityUnknown | 1 known consumed但实际人NULL；其余known none/已知人 | unknown / incomplete_identity_or_effect | 全部真实已发生件计1；known consumed不被抹成unknown或available |
| failedDamaged | measurementFailed=true，5 known damaged/已知人 | failed / eligible_for_source_checks | 全部计1、物理unusable、清占用；资格仅后续来源校验，不是pass/release |

每例世界实际到world4/history4/96行；同原attempt/control CAS2→3，五piece control3→4，完整五outcome修订1、前版NULL，无新subject/member/coverage。actualRaw计次/占用、R实际报告/检测身份及逐件原input关联符合各自原件。state resolution和event用主状态report input，outcome raw各取自己的piece origin，不复制主input。

原采样collection/requirements/group/piece/use、collection control、business subjects、原attempt/member/coverage表全部不改；仅动作真实更新控制、追加resolution/outcomes/events与本地receipt/facts/outbox等。原start B/R摘要不变，历史记录head仍started，与当前unknown/failed头分开。原报表/源原件提交后仍按当前读权历史可读。

三个实例提交后都实际尝试：以当前状态创建新的ordinary outcome issuer、用旧source frame换事件提交、重新取普通consumer frame。全被拒，世界/命令/history没有变化，未产生第五条命令，没有用首报免批政策冒reconcile或造批准UUID。当前unknown/已有outcomes须后续独立准确归约/修订准入；本包没有实现它。

## 证据

- result-mixedUnknown-01.json / result-identityUnknown-01.json / result-failedDamaged-01.json：实际状态、全部检查、原键和拒绝结果。
- original-<case>-01.json：对应实际已确认B/R/event/事务证据、领域与本地原行、report与逐piece真实原事实、来件原父元组。后两例另保currentRawControls/currentRawAttemptControl。
- progress-<case>-01.jsonl：每个实际前缀开始/确认、来源读取、提交返回、结束逐例记录；没有并行多开完整world。
- committed-record-audit.json：每例17个已提交record row/R关联核，含resolution/current control、state主源、outcome/member/piece/receipt、raw计次/占用与event指针。此为已提交原行离线核，不冒新的私仓reader调用。

第一mixed用最初harness做44个有限检查，后两例在相同语义上增加直接currentRaw计次/event指针/主source核，各50个；旧脚本保review-branches-before-raw-head-check.mjs，不假称mixed做过后来新增检查。mixed计次由实际aggregate、已确认record raw更新行及atomic put逐字段等值写回链共同核；并已有当前head总96行及固定表不变正证。三例均无首实红，也没有覆盖失败记录以消红。

failedDamaged另外实际用了171字符caller registry key；原caller key保留，raw/receipt/input的真实incoming key一致且45字符，不截断caller key、不冒161 source_key256合法。O4新b087点确有实际领域消费，不把旧743来源作者suite改签成此新点全通过。

## 版本与限定

source-start/source-end记录9文件准确SHA且起止全同，原字节备frozen：

- O4 b087a6e2f516165d9d00477bf525eb87314379ec58783fc54f2f60224b3df6d9
- action a557e3e0479cda542b4b2544e3fe6bcdf536e86e3a52a21c6bebe50834ec3650
- storage 1cdfcf7840dad56b5c5b47d41898fbca00b8728e0937a1db8b8e6b1ea67f3e4b
- coordinator 9f82340e22ba4a51a0ee744974cc2c4d6f4153f6b7879feec2510d8f07254f4b
- execution f5af79c471486e9c191798a6c5e78ecc72ab5c0f8edf67db8021f0faa5d2ba0a

准确selected592的12资源/21refs闭包、Root3/prefix/pure transition其余指纹见JSON。运行用绝对Node runtime，在本目录review-branches.mjs每例独立新编号；已有三例结果完成，无新变更不应无因重复完整prefix。

结论仅以上三个必要LOCAL实际领域分支及普通通道防绕行通过；未新验完整JSONSchema/SQL/FK引擎、正式global来源/仪器执行、所有partial/native/历史更正或Goal41。也不是UI浏览器验收。当前任务仍是有界后继接续，不因本有限复核停止总Goal。
