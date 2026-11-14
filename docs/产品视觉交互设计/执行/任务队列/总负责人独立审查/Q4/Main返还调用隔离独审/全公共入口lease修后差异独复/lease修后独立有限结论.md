# 全公共入口lease修后差异独立有限结论

固定ace图的Supply镜像19项、Return受影响13项独立核查通过，未发现新产品红。建议只在此固定图、本隔离缺陷的有界入口/恢复范围内认可修复；不是所有公共动作已有完整业务正控，不是完整供料/实返或整包采用。旧98a/e118首红和prepared口述纠正均不变，同缺陷仍为一轮，不增计返工轮次。

## 字节和完整图

开审时实际Main仍为 `ace0f1c7c54d3a640a48e0a73fe79f53899a7b798fd0652379bb9bf31e690f75`，Domain为 `152b7516bb2f451cdbdad1de7259f42e2681f01ad0aacf494d6ef5bf8422eb2b`。完整递归38源在运行前一次冻结，全部import指向自己的固定副本，一URL一品牌。只读观察插桩仅在Main副本追加owners export，不修改业务控制流或写入私有Map。所有owner均factory真实新生。

对e118完整相减实际3份变化：Main、Domain及ReservationOwner（`e80b9bfb31c4cc44adda637235077436bd940e1b324de5775c271833fb39f798`），35份相同。三份完整diff均保。本轮ReservationOwner虽已有新private localEmpty/brand接口，Main仍调用默认canonical场景；它原20预约/未知M1外父保留。本次不使用、验证或采用该LOCAL完整供返后继。

末核canonical Main已成为 `d4a0f6b2f0b051b5ba47efa809ea165961338a4f0522d35c3d1547352d369b09`，其余37未变。所有独审固定38副本仍为起始字节，结论只绑定ace，未追在制d4。见`起始指纹与差异.json`及`结束指纹.json`；不可把本报告当d4通过证据。

## 完整差异责任

Main以withPublicChange在业务公共入口第一层取得publicMutationInProgress lease，覆盖Supply选择/prepare/save/approve/execute/query、耗用变更、Return以及观察；finally释放。内部ForOwner改核transactionBusy，排除本调用的public lease，避免私有端口自锁。公开读取仍看publicBusy而拒绝部分图。withExternalChange使用独立externalChangeInProgress；实际角色、read/在线、物证和预约观察可在业务中变动，兄弟业务不能趁其回调插入。

Domain的execute从形参解构改为函数内校验/复制options，使选项访问发生在外层lease及Domain busy已取得之后；该修改未冒已有完整批准或执行资格。原rollback主体不借此改写历史证据。

## Supply镜像19项独立实际

有效结果为`纠正status-Supply镜像有效结果.json`，脚本`Supply镜像与lease独复-纠正status.mjs`。

- 两个实际makeInput入口prepare/save，在input clone回调分别重入prepareSupply、prepareReturn、querySupply、prepareConsumption共8项，均unavailable且nested无新增身份/文档，lease最后释放。save只input可达，后compile仍真实欠源，没有声称save checkpoint正控。
- 原prepare checkpoint中兄弟prepare＋外层下一次UUID真实分配故障：兄弟已被挡，完整before/after（身份、文档、prepared、frame等）相同，IDs176→176→176、frame1→1→1。原e118的frame2→1混合恢复不再发生；该故障仍非完整Supply正控。
- prepare input、prepare checkpoint、save input复制异常三项：外层wrapper受控unavailable而非抛出，正常撤read保留，两类lease及mutation/return锁均释放；恢复读取后可再次进入实际prepare，不永久busy。
- checkpoint内denied、offline、撤物证、换reviewer、预约欠源五项：拒绝/欠源返回，实际外部状态/readEpoch保留，0 Supply/Return，lease清零，不将外部变化恢复旧值。
- 默认canonical新owner的reservation读取、选择另实交event、实际prepare、换岗刷新及Return私有读口仍可用：prepare真实blocked原因仍是缺外部M1来源，非自身lease把私有reader误锁。没有将unknown_M1变成合格来源或手填held0。
- execute Supply选项getter发生于外lease内，重入prepare拒；getter异常受控返回且不残锁。本例无真实approval，仅核参数前窗，不冒实际execute。

## Return受影响13项

`Return13准确范围结果.json`沿独立自写原反例只换固定图运行，未执行作者脚本。checkpoint内6种公共兄弟被挡；denied/offline/换岗/物证撤回/预约欠源5种外部变化保留；checkpoint复制异常finally释放且可后续进入prepare；只读view复制中获准的兄弟动作不被回滚吞掉，旧view因current失效而unavailable。无Supply/Return的新owner负控限制与旧报告一致。

这13项是当前修复影响面重验，不把前一份e118绿倒换成ace全包证据。query无合法operation的负控不当unknown恢复正控，随机Supply引用不当真实Return。

## 首误保留及剩余门

首跑Supply脚本把五种外部变化一律硬设status=failed，四项实际unavailable/blocked而误报。准确合同没有统一该状态要求；原输出与脚本保留，纠正只接受拒绝/欠源类别，仍严核撤权/来源保持、0 Supply/Return、lease释放，不计产品新红。19项纠正后全过。Return复用脚本尾部遗留旧scope文字，仅元数据错误；原输出保留，`Return13准确范围结果.json`仅更正scope，checks原值不改。另旧prepared逐值保留、frame退回的原纠正始终未变。

本轮没有实际可用Supply/实返物证/master/policy完整父链，没有完整供返批准/实际双边/原R/真实unknown回执正控。没有伪造父件、改产品或原件、模型、共享、Git，也未服务/Browser。根可保留隔离缺陷有限修复结论，后继完整供返案例和当前d4需独立固定版本另审。本子目录交稿后只读。
