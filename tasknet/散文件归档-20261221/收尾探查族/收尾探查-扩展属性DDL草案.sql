-- 收尾探查 · 扩展属性机制 DDL 草案（未执行，待批准）
-- 用途：承接第 1 步 C 档 1507 列（老库无对应新字段的维度），保证"每列都有位置"
-- 生成时间：2026-12-01 05:xx  依据：tasknet/收尾探查-扩展属性槽位注册表.csv

BEGIN;

-- 1) 槽位字典：先把"有哪些格子、每格什么类型"固化下来（不是把值丢进一个桶）
CREATE TABLE IF NOT EXISTS entity_attribute_slot (
  slot_key       varchar(160) PRIMARY KEY,          -- 稳定键：老表.老列
  source_table   varchar(80)  NOT NULL,
  source_column  varchar(80)  NOT NULL,
  value_type     varchar(16)  NOT NULL CHECK (value_type IN ('text','integer','decimal','float','datetime','boolean')),
  source_type    varchar(24)  NOT NULL,             -- 老库原始类型（追溯用）
  max_length     integer,
  nullable       boolean      NOT NULL DEFAULT true,
  semantic_hint  varchar(200),
  created_at     timestamptz  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (source_table, source_column)
);
COMMENT ON TABLE entity_attribute_slot IS '老库无对应字段列的槽位定义；写入前必须先有槽位（防自由发挥）';

-- 2) 值表：按槽位强类型存储（不做"一切皆字符串"）
CREATE TABLE IF NOT EXISTS entity_attribute (
  id             uuid PRIMARY KEY,
  tenant_id      uuid NOT NULL,
  entity_table   varchar(64) NOT NULL,              -- 归属新表（如 sales_order_line）
  entity_id      uuid        NOT NULL,              -- 归属行
  slot_key       varchar(160) NOT NULL REFERENCES entity_attribute_slot(slot_key),
  value_text     text,
  value_num      numeric(24,8),
  value_int      bigint,
  value_at       timestamptz,
  value_bool     boolean,
  created_at     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (tenant_id, entity_table, entity_id, slot_key),
  -- 强类型约束：每个槽位只准写对应的那一列
  CONSTRAINT ea_typed CHECK (
    (value_text IS NOT NULL)::int + (value_num IS NOT NULL)::int +
    (value_int  IS NOT NULL)::int + (value_at  IS NOT NULL)::int +
    (value_bool IS NOT NULL)::int = 1
  )
);
CREATE INDEX IF NOT EXISTS ix_ea_entity ON entity_attribute (tenant_id, entity_table, entity_id);
CREATE INDEX IF NOT EXISTS ix_ea_slot   ON entity_attribute (tenant_id, slot_key);

COMMIT;

-- 3) 槽位字典灌入（1507 行，节选前 20 行示意，完整版由脚本从 CSV 生成）
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.accPeriod','accBookDetails','accPeriod','text','varchar',6,false,'原拟落journal_entry.period_no（该列不存在或语义不符）；会计期间→凭证期') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.amount','accBookDetails','amount','decimal','decimal',9,false,'原拟落journal_line.amount（该列不存在或语义不符）；金额') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.khOrderRow','accBookDetails','khOrderRow','text','varchar',60,false,'原拟落journal_line.status（非精确对应，作扩展属性保留）；客户订单行') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.khRkdh','accBookDetails','khRkdh','text','varchar',60,false,'原拟落journal_line.status（非精确对应，作扩展属性保留）；客户入库单号') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.khShdh','accBookDetails','khShdh','text','varchar',60,false,'原拟落journal_line.status（非精确对应，作扩展属性保留）；客户送货单号') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.khcpbm','accBookDetails','khcpbm','text','varchar',60,false,'原拟落journal_line.status（非精确对应，作扩展属性保留）；客户产品码') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.price','accBookDetails','price','decimal','decimal',9,false,'原拟落journal_line.unit_price（该列不存在或语义不符）；单价') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.quantity','accBookDetails','quantity','decimal','decimal',5,false,'原拟落journal_line.quantity（该列不存在或语义不符）；数量') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('accBookDetails.returnFlag','accBookDetails','returnFlag','text','varchar',20,false,'原拟落journal_line.status（非精确对应，作扩展属性保留）；退货标记') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('billCancel.accType','billCancel','accType','integer','int',4,false,'原拟落credit_offset.status（非精确对应，作扩展属性保留）；应付/应收属性 0/1') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.accFlag','carManageCata','accFlag','integer','int',4,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；记账标记') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.auditFlag','carManageCata','auditFlag','integer','int',4,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；审核标记') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.busiDate','carManageCata','busiDate','datetime','datetime',8,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；业务日期') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.carDetail','carManageCata','carDetail','text','varchar',30,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；车辆明细') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.carPhone','carManageCata','carPhone','text','varchar',60,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；车辆电话') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.cataNote','carManageCata','cataNote','text','varchar',30,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；分类备注') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.lockFlag','carManageCata','lockFlag','integer','int',4,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；锁定标记') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.makePerson','carManageCata','makePerson','text','varchar',16,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；制单人') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageCata.totalAmount','carManageCata','totalAmount','decimal','decimal',5,false,'原拟落vehicle.status（非精确对应，作扩展属性保留）；总金额') ON CONFLICT (slot_key) DO NOTHING;
INSERT INTO entity_attribute_slot(slot_key,source_table,source_column,value_type,source_type,max_length,nullable,semantic_hint) VALUES ('carManageDet.cx','carManageDet','cx','integer','int',4,false,'原拟落transport_trip.status（非精确对应，作扩展属性保留）；行号') ON CONFLICT (slot_key) DO NOTHING;

-- 完整 1507 条 INSERT 由 scripts/gen-attribute-slots.ts 从 收尾探查-扩展属性槽位注册表.csv 生成
