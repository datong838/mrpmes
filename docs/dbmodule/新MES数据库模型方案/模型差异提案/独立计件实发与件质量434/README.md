# 独立计件实发与件质量的字段级差异

MEM-0434，完整141保持。本目录不是已整合完整模型。

[五表和发运行一列差异](五表全字段与发运行一列基准差异.json)保留五表全部字段/类型/可空/PK/唯一/CHECK/FK及真实前后delivery_line；[新增字段字典](新增字段字典.csv)供逐字段审阅。

计件商业quantity/uom和源native_quantity/native_uom各有含义；库存现有dimension_only支持真实0原量片扣减，质量旧正native额度不放宽。五表均全时间稳定tenant锚，created_at预留但不直接RANGE分区破坏主键/唯一/FK；大正文沿既有月载荷。未来横向扩展维持同tenant关键事务同片，非宣称单租户无限写扩展。

统一完整模型须串行合并432/433及本差异，补真实完整codec/逐表路由和所有新入口，避免整个提案文件覆盖其他差异。完整程序见docs/system/新MES系统设计/全波次设计附件/U25整轮审查/piece434/README.md。未建库或执行SQL。
