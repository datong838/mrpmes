# 仓储直接余料退料148差异候选

MEM-0461。当前完整147不改；本处仅两列一FK及来源互斥提案，不是148完整模型或已采用。

material_return_source增加nullable且无默认的return_origin_kind/direct_consumption_id，强同tenant/原issue FK到已存在material_consumption三列唯一键；custody/direct余料互斥。初始canonical从该真实direct锚原有反向FK获得并与业务选择核同。旧NULL保真实未知，现代写不允许用旧NULL路线；CHECK单独不能判断写入者版本。库存入库、原退料事实/分配/receipt及source_used同事务，真实返库不重复反向use、不恢复质量额度或成本。

[完整业务设计](../../../../system/新MES系统设计/全波次设计附件/U25整轮审查/warehouseReview461/二十三单元联合审查与直接领退完整设计.md)。
