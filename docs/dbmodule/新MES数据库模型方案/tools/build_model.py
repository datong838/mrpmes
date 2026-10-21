# -*- coding: utf-8 -*-
from pathlib import Path
import csv,json,hashlib,collections,re
base=Path(__file__).resolve().parents[2]
src=base/'旭德MES解析/MES数据库解析/数据导出'
out=base/'新MES数据库模型方案';out.mkdir(exist_ok=True)
def rd(n):return list(csv.DictReader((src/n).read_text(encoding='utf-8-sig').splitlines()))
model=[]
types={'u':'uuid','s':'varchar(64)','n':'varchar(200)','t':'text','i':'integer','b':'boolean','d':'date','ts':'timestamptz','q':'numeric(20,6)','m':'numeric(20,4)','r':'numeric(12,6)','j':'jsonb','l':'bigint','v':'text'}
def add(name,domain,title,grain,old,fields,unique='',rules='',indexes=''):
 cs=[dict(name='id',type='uuid',nullable=False,default='由服务生成',description='稳定技术主键',ref=''),dict(name='tenant_id',type='uuid',nullable=False,default='无',description='所属企业/租户',ref='tenant'),dict(name='created_at',type='timestamptz',nullable=False,default='CURRENT_TIMESTAMP',description='创建时间',ref=''),dict(name='updated_at',type='timestamptz',nullable=False,default='CURRENT_TIMESTAMP；更新由服务显式维护',description='最近更新时间；不可变记录不更新',ref=''),dict(name='row_version',type='bigint',nullable=False,default='1',description='并发版本，修改时加一',ref='')]
 if name=='tenant':cs=[x for x in cs if x['name']!='tenant_id']
 for x in fields.split(';'):
  x=x.strip()
  if not x:continue
  parts=x.split('|');n,typ,desc=parts[:3]; ref=parts[3] if len(parts)>3 else ''
  nullable=typ.endswith('?');typ=typ.rstrip('?');default='无'
  if '=' in typ:typ,default=typ.split('=',1)
  cs.append(dict(name=n,type=types.get(typ,typ),nullable=nullable,default=default,description=desc,ref=ref))
 us=[]
 if name!='tenant':us.append(['tenant_id','id'])
 for u in unique.split(';'):
  if u:us.append((['tenant_id'] if name!='tenant' else [])+u.split(','))
 model.append(dict(name=name,domain=domain,title=title,grain=grain,legacy_tables=old.split(',') if old else [],columns=cs,primary_key=['id'],unique=us,rules=rules or '保留历史引用；停用不删除；业务写入统一由服务事务执行。',indexes=[x.split(',') for x in indexes.split(';') if x],status='候选设计 v0.3，业务核对后冻结'))
# A 企业、身份和主数据
add('tenant','基础','企业租户','一家企业','pubAccset','code|s|企业编码;name|n|企业名称;timezone|s=Asia/Shanghai|业务时区;status|s=active|active/suspended','code')
add('site','基础','工厂','一个生产工厂','pubAccset,pubbmxx','code|s|工厂代码;name|n|名称;timezone|s|工厂时区;status|s=active|active/inactive','code')
add('department','基础','部门','工厂内一个部门','pubbmxx,pubBmGroup','site_id|u|工厂|site;parent_id|u?|上级部门|department;code|s|部门编码;name|n|部门名;status|s=active|active/inactive','site_id,code','上级部门必须同厂；树禁止环。')
add('employee','基础','员工','企业内一个业务员工身份','pubygxx,pubYgxxTips','code|s|员工编码;name|n|姓名;department_id|u|当前部门|department;hired_on|d?|入职日期;left_on|d?|离职日期;status|s=active|active/left/inactive','code','不把操作账号等同员工；身份敏感信息分表隔离；离职不删历史工时。')
add('user_account','基础','操作身份','一个应用身份','sys_czy','login_name|s|登录名;display_name|n|显示名;employee_id|u?|关联员工|employee;identity_subject|n|身份系统唯一主体;status|s=active|active/disabled','login_name;identity_subject','不迁移旧明文密码；使用身份服务，数据库无生产客户端直连账号。')
add('role','基础','角色','一个业务权限角色','sys_power','code|s|角色编码;name|n|名称','code')
add('permission','基础','权限项','一个可授权动作','sys_power','code|s|权限编码;domain|s|业务域;action|s|业务动作','code')
add('role_permission','基础','角色权限','角色授予一个权限','sys_power','role_id|u|角色|role;permission_id|u|权限|permission','role_id,permission_id')
add('user_role','基础','用户角色范围','用户在一个工厂范围内的角色','sys_czy_bm','user_id|u|用户|user_account;role_id|u|角色|role;site_id|u?|工厂范围，NULL为企业范围|site','user_id,role_id,site_id','可空唯一列使用 NULLS NOT DISTINCT；范围不能由请求参数自行扩大。')
add('team','基础','班组','工厂内一个班组','pubscbz','site_id|u|工厂|site;department_id|u|部门|department;code|s|编码;name|n|名称;status|s=active|active/inactive','site_id,code')
add('team_member','基础','班组成员','员工一段班组有效期','pubscbz,employeeStation','team_id|u|班组|team;employee_id|u|员工|employee;valid_from|d|开始;valid_to|d?|结束;is_leader|b=false|是否组长','team_id,employee_id,valid_from','结束不早于开始；重叠有效期规则由事务校验。')
add('shift_calendar','基础','班次日历','工厂某日某班次','scbzSchedule','site_id|u|工厂|site;shift_code|s|班次码;business_date|d|生产业务日;starts_at|ts|开始;ends_at|ts|结束;working_minutes|i|有效分钟','site_id,business_date,shift_code','ends_at>starts_at；跨午夜归属 business_date；分钟非负。')
add('uom','基础','计量单位','企业内一种单位','pubzcdw','code|s|单位代码;name|n|名称;dimension|s|mass/length/count/volume/time/energy;scale_digits|i|录入精度','code','精度0至6；不同维度不可通用换算。')
add('business_partner','基础','业务伙伴','一个客户/供应商/委外方主体','pubkhxx','code|s|伙伴编码;name|n|名称;tax_no|s?|统一信用代码;customer_enabled|b=false|客户角色;supplier_enabled|b=false|供应商角色;subcontractor_enabled|b=false|委外角色;currency_code|varchar(3)=CNY|结算币种;payment_terms_days|i=0|账期;status|s=active|active/inactive','code','角色可并存；银行与联系信息分表；账期非负。')
add('partner_contact','基础','伙伴联系人','一个伙伴联系人','pubkhxx','partner_id|u|伙伴|business_partner;name|n|联系人;phone|s?|联系电话;email|n?|邮箱;address|t?|送货/联系地址;purpose|s|delivery/business/billing','partner_id,name,purpose')
add('item','基础','物料/产品主数据','一种可识别物料或型材型号','wlmz,pubclxx,pubcllb','code|s|统一物料码;name|n|名称;item_kind|s|raw/profile/semi/finished/packaging/spare/scrap;category_code|s?|分类编码;primary_uom_id|u|主计量单位|uom;tracking_mode|s=lot|none/lot/serial;status|s=active|active/inactive','code','型号、客户规格、炉批与实物批次分离；有交易后不改主计量维度。')
add('item_uom_conversion','基础','物料单位换算','某物料一种有效期换算','pubclxx,wljgbl','item_id|u|物料|item;from_uom_id|u|源单位|uom;to_uom_id|u|目标单位|uom;factor|q|换算系数;valid_from|d|生效;valid_to|d?|失效;basis|s|fixed/measured/estimated','item_id,from_uom_id,to_uom_id,valid_from','factor>0；跨维度仅物料专用且标注测量或估算，禁止当作通用单位系数。')
add('product_spec','基础','客户产品规格','客户下某型号的一种规格','wlPmNo,wlmz','item_id|u|产品型号|item;customer_id|u|客户|business_partner;code|s|规格代码;customer_item_code|n?|客户料号;status|s=active|active/inactive','customer_id,code','pmNO含义待核对；不得直接作为实物批次编号。')
add('product_spec_revision','基础','产品规格版本','一份不可变的已发布规格版本','wlPmNo,wlmz','spec_id|u|规格|product_spec;revision_no|i|版本号;alloy_grade|s?|合金牌号;temper|s?|材料状态;surface_code|s?|表面处理代码;color_code|s?|颜色;length_mm|q?|定尺毫米;length_tolerance_mm|q?|定尺公差毫米;linear_mass_kg_m|q?|理论米重kg/m;piece_mass_kg|q?|理论支重kg;coating_um|q?|膜厚微米;hardness_requirement|t?|硬度要求;pieces_per_pack|i?|包装支数;requirements|j={}|其他版本化要求;valid_from|ts?|发布时间;status|s=draft|draft/released/retired','spec_id,revision_no','版本号>0；长度/支重正数，公差非负；发布后冻结；工单引用版本，不能随主数据修改漂移。')
add('warehouse','基础','仓库','一个工厂仓库','pubStoreCata','site_id|u|工厂|site;code|s|编码;name|n|名称;warehouse_kind|s|raw/wip/finished/subcontract/scrap;status|s=active|active/inactive','site_id,code')
add('location','基础','库位','仓库内一个库位','pubStorePosition','warehouse_id|u|仓库|warehouse;code|s|库位码;name|n|名称;status|s=active|active/inactive','warehouse_id,code')
add('operation_type','基础','工序','一种工艺工序','pubgyxx,pubgylb,gyBase','code|s|工序编码;name|n|名称;category|s|extrusion/heat/surface/cut/machine/pack/other;status|s=active|active/inactive','code')
add('equipment','基础','设备','一台实体设备','pubsbxx,pubsbGy','site_id|u|工厂|site;department_id|u|归属部门|department;code|s|设备码;name|n|名称;equipment_kind|s|press/furnace/cnc/line/other;capacity_per_hour|q?|标准小时产能;capacity_uom_id|u?|产能单位|uom;max_billet_length_mm|q?|棒长上限;status|s=active|active/maintenance/inactive','site_id,code','产能数值和单位同时有值或同时NULL；能力仅是基准，不代表可执行排程。')
add('equipment_operation','基础','设备工序能力','设备可执行某工序','pubsbGy','equipment_id|u|设备|equipment;operation_type_id|u|工序|operation_type;setup_minutes|i=0|换型分钟;rate_per_hour|q|小时产能;uom_id|u|产能单位|uom','equipment_id,operation_type_id','时间非负，产能>0。')
# B 订单、工艺、排产、生产
add('sales_order','生产','客户订单','一张客户订单','khddml','site_id|u|履约工厂|site;order_no|s|内部订单号;customer_id|u|客户|business_partner;customer_order_no|n?|客户订单号;ordered_on|d|订单日;due_on|d|交期;currency_code|varchar(3)=CNY|币种;status|s=draft|draft/confirmed/released/closed/cancelled','site_id,order_no',indexes='tenant_id,customer_id,ordered_on;tenant_id,site_id,status,due_on')
add('sales_order_line','生产','客户订单明细','订单一个行次','khddnr,khddnrColor','order_id|u|订单|sales_order;line_no|i|行次;item_id|u|产品|item;spec_revision_id|u?|锁定规格|product_spec_revision;ordered_qty|q|主数量;uom_id|u|计量单位|uom;ordered_pieces|l?|支数;ordered_weight_kg|q?|重量kg;due_on|d|行交期;unit_price|m?|单价;price_basis|s?|piece/kg/meter/other;tax_rate|r?|税率;status|s=open|open/closed/cancelled','order_id,line_no','行次>0；订量>0；确认前规格和计量基准必定明确；实发数量通过发货分配推导，不重复维护多个累计字段。')
add('route_revision','生产','工艺路线版本','某规格的一版工艺路线','produceRoadMap,produceComGy','spec_revision_id|u|规格版本|product_spec_revision;revision_no|i|路线版本;code|s|路线代码;status|s=draft|draft/released/retired','spec_revision_id,revision_no','发布后冻结；合并工序不能抹去实际执行工序。')
add('route_step','生产','工艺路线工序','路线一个节点','produceRoadMap','route_revision_id|u|路线|route_revision;step_no|i|节点序号;operation_type_id|u|工序|operation_type;standard_minutes|q?|标准时间;yield_ratio|r=1|标准收得率;allow_subcontract|b=false|允许委外;parameters|j={}|工序参数与Schema版本','route_revision_id,step_no','0<yield_ratio<=1；标准时间非负；参数须校验版本；顺序依赖用关系表。')
add('route_dependency','生产','工艺依赖','前后工序一条依赖边','gyBase,produceComGy','predecessor_step_id|u|前工序|route_step;successor_step_id|u|后工序|route_step;lag_minutes|i=0|最小等待分钟','predecessor_step_id,successor_step_id','禁止自环；必须同路线；发布时校验无环。')
add('formula_revision','生产','受控用量/计价公式','一份公式版本','produceBom','code|s|公式码;revision_no|i|版本;expression|t|受限表达式;input_schema|j|输入类型及单位;output_uom_id|u|输出单位|uom;status|s=draft|draft/released/retired','code,revision_no','白名单算子、变量、单位检查；禁止SQL/eval及任意代码；版本发布后不可变。')
add('bom_revision','生产','BOM版本','路线的一版耗材表','produceBom','route_revision_id|u|工艺路线|route_revision;revision_no|i|版本号;status|s=draft|draft/released/retired','route_revision_id,revision_no')
add('bom_line','生产','BOM用量','BOM某工序某材料用量','produceBom','bom_revision_id|u|BOM|bom_revision;line_no|i|行次;route_step_id|u|耗用工序|route_step;material_item_id|u|材料|item;fixed_qty|q?|固定用量;formula_revision_id|u?|公式版本|formula_revision;uom_id|u|用量单位|uom;scrap_ratio|r=0|损耗率','bom_revision_id,line_no','固定量与公式恰好一个非NULL；固定量>0；0<=损耗率<1；工序必须属于BOM的路线。')
add('production_order','生产','生产工单','一次产品制造任务','wlxhPmPrjCata,khddPmDetails,khddcpzpgxb','site_id|u|工厂|site;order_no|s|工单号;item_id|u|产物|item;spec_revision_id|u|规格版本|product_spec_revision;route_revision_id|u|工艺版本|route_revision;bom_revision_id|u?|BOM版本|bom_revision;planned_qty|q|主计划量;uom_id|u|单位|uom;planned_pieces|l?|计划支数;planned_weight_kg|q?|计划重量;due_at|ts|截止;priority|i=0|优先级;status|s=draft|draft/released/running/paused/completed/closed/cancelled','site_id,order_no','释放时版本相互一致；生产工单不等于客户订单，同一工单可分配多个订单。',indexes='tenant_id,site_id,status,due_at')
add('order_allocation','生产','订单工单分配','订单行分配到工单的一条需求','khddPmDetails,pmPackage,objPmOrder','sales_order_line_id|u|订单行|sales_order_line;production_order_id|u|工单|production_order;allocated_qty|q|分配主量;uom_id|u|单位|uom;allocated_weight_kg|q?|分配重量','sales_order_line_id,production_order_id','数量>0；同产品规格/单位且工厂匹配；跨行总量在锁定订单行后校验。')
add('work_operation','生产','工单工序','工单一次工序执行节点','khddcpzpgxb,khddPmDetails','production_order_id|u|工单|production_order;route_step_id|u|锁定路线节点|route_step;sequence_no|i|执行序号;attempt_no|i=1|重工轮次;planned_qty|q|计划主量;uom_id|u|单位|uom;status|s=ready|ready/scheduled/running/paused/completed/cancelled','production_order_id,sequence_no,attempt_no','重工产生新attempt，不覆写原报工；上游放行和实际依赖由服务事务验证。')
add('schedule_revision','生产','排程版本','工厂一版排程','scheduleTotalInfo,futureReport','site_id|u|工厂|site;revision_no|i|排程号;horizon_start|ts|开始;horizon_end|ts|结束;source|s=manual|manual/optimizer;status|s=draft|draft/published/superseded','site_id,revision_no','排程必须经过确定性能力/物料/交期约束校验；排程建议不等于发布。')
add('schedule_assignment','生产','排程分配','排程一个设备时间槽任务','orderSchedulDetails,scbzSchedule','schedule_revision_id|u|排程|schedule_revision;work_operation_id|u|工序|work_operation;equipment_id|u|设备|equipment;team_id|u?|班组|team;starts_at|ts|计划开始;ends_at|ts|计划结束;planned_qty|q|计划量;uom_id|u|单位|uom;status|s=planned|planned/dispatched/cancelled','schedule_revision_id,work_operation_id,equipment_id,starts_at','时间区间非空；发布版设备不重叠由发布事务校验；不同草稿可重叠。',indexes='tenant_id,equipment_id,starts_at')
add('production_report','生产','报工单','一次工序产出上报','produceFinishCata,produceFinishDetails','site_id|u|工厂|site;report_no|s|报工号;work_operation_id|u|执行工序|work_operation;equipment_id|u?|设备|equipment;team_id|u?|班组|team;shift_id|u?|班次|shift_calendar;occurred_at|ts|实际事件时间;business_date|d|生产归属日;idempotency_key|s|上报幂等键;status|s=draft|draft/posted/reversed;posted_by|u?|过账人|user_account;posted_at|ts?|过账时间;reversal_of_id|u?|原报工|production_report','site_id,report_no;site_id,idempotency_key','posted不可编辑；冲销是新记录且引用原报工；不能原地修改库存与工资来源。')
add('production_report_line','生产','报工产出行','报工的一种批次/质量产出','produceFinishDetails','report_id|u|报工|production_report;line_no|i|行次;lot_id|u|产出批次|material_lot;output_qty|q|产出主量;uom_id|u|单位|uom;piece_count|l?|支数;weight_kg|q?|实际重量;quality_status|s=pending|pending/accepted/hold/rejected/scrapped;length_mm|q?|实际定尺;linear_mass_kg_m|q?|实际米重','report_id,line_no','产出量>0；质量pending默认，不能默认为合格；米重/支重意义须确认；单据行与批次规格一致。')
add('labor_entry','生产','人员工时','一次报工某人的工作时间段','produceWorkers','report_id|u|报工|production_report;employee_id|u|员工|employee;starts_at|ts|开始;ends_at|ts|结束;actual_minutes|q|实际分钟;allocated_minutes|q|分摊分钟;is_leader|b=false|线长标识;equipment_id|u?|对应设备|equipment;shared_group_code|s?|同时多机分组码','report_id,employee_id,starts_at','分钟非负；分摊不等于实际时长；跨设备时间重叠不能直接相加计工资。')
add('material_consumption','生产','生产耗用','工单工序一次批次投入','produceFinishDetails,clckdnr','work_operation_id|u|工序|work_operation;input_lot_id|u|投入批次|material_lot;inventory_txn_line_id|u|物料出库事实|inventory_txn_line;quantity|q|耗用主量;uom_id|u|单位|uom;weight_kg|q?|投入kg','inventory_txn_line_id','耗用不再次扣库，引用同一出库负分录；quantity=-quantity_delta且主单位相同，重量取负分录重量绝对值；跨表一致性在过账事务校验；数量>0。')
add('lot_genealogy','生产','批次谱系','投入与产出的一条转换边','produceFinishDetails','input_lot_id|u|投入批次|material_lot;output_lot_id|u|产出批次|material_lot;report_line_id|u|产出报工行|production_report_line;input_qty|q|本边投入主量;input_uom_id|u|投入单位|uom;allocated_weight_kg|q?|分配投入kg','input_lot_id,output_lot_id,report_line_id','投入产出不可同批且图无环；切分/合并独立lot，质量和炉号不得丢失。')
add('process_measurement','生产','工艺实测','工单工序一次参数实测','produceFinishDetails','work_operation_id|u|工序|work_operation;equipment_id|u?|设备|equipment;parameter_code|s|参数名;measured_at|ts|采集时刻;value|q|实测数值;uom_id|u|单位|uom;source_event_key|s|设备事件幂等键','source_event_key','温度/压力/时效参数必须有单位；不可把文本备注当可计算事实。')
# C 库存、质量、模具
add('material_lot','库存质量','实物批次','一个可追溯物料批次','produceFinishDetails,clrkdnr,outDoRkDetails','site_id|u|工厂|site;lot_no|s|内部批次号;item_id|u|物料|item;spec_revision_id|u?|产品规格|product_spec_revision;heat_no|s?|炉号;external_lot_no|n?|供应商批号;alloy_grade|s?|材料牌号;manufactured_on|d?|制造日期;quality_status|s=pending|pending/accepted/hold/rejected/scrapped','site_id,lot_no','pmno作为规格线索而非直接等同批次；库存批次不能没有物料。')
add('inventory_txn','库存质量','库存事务单','一次可过账库存动作','clrkdml,clckdml,outDoCkdCata,outDoRkdCata,wasteOutCata,wasteAlRkCata','site_id|u|工厂|site;txn_no|s|事务号;txn_kind|s|receipt/issue/transfer/adjustment/return/scrap/opening/reversal;business_date|d|业务日;occurred_at|ts|事件时间;idempotency_key|s|幂等键;status|s=draft|draft/posted/reversed;posted_at|ts?|过账时间;posted_by|u?|过账人|user_account;reversal_of_id|u?|冲销对象|inventory_txn','site_id,txn_no;site_id,idempotency_key','草稿不记账；过账后不可变；冲销新单与反向分录；同业务来源只过账一次。')
add('inventory_txn_line','库存质量','库存分录','一次库存动作在一个库位的有符号变化','clrkdnr,clckdnr,outDoCkDetails,outDoRkDetails,wasteOutDetails,wasteAlRkDetails','txn_id|u|库存单|inventory_txn;line_no|i|分录次序;location_id|u|库位|location;lot_id|u|批次|material_lot;owner_partner_id|u?|客户/供应商寄存归属，NULL自有|business_partner;operation_type_id|u?|在制工序维度|operation_type;stock_status|s|available/hold/rejected/scrap;quantity_delta|q|有符号主量;uom_id|u|主单位|uom;piece_delta|l?|有符号支数;weight_delta_kg|q?|有符号重量','txn_id,line_no','主量不为0；转库同单同批一出一入守恒；支/重独立测量并保持方向；不能用仓库名称代替所有权。',indexes='tenant_id,lot_id,created_at;tenant_id,location_id,created_at')
add('inventory_balance','库存质量','库存余额投影','一个库位/批次/归属/工序/质量维度余额','wlGyStore,pass_wlGyStore,futureSpotBalance','location_id|u|库位|location;lot_id|u|批次|material_lot;owner_partner_id|u?|寄存归属|business_partner;operation_type_id|u?|在制工序|operation_type;stock_status|s|available/hold/rejected/scrap;uom_id|u|主单位|uom;quantity|q=0|现存主量;piece_count|l?|现存支数;weight_kg|q?|现存重量;last_txn_line_id|u?|最后库存分录|inventory_txn_line','location_id,lot_id,owner_partner_id,operation_type_id,stock_status,uom_id','可空维度唯一使用NULLS NOT DISTINCT；余额是账本可重建投影；过账同时行锁更新；非负策略由企业确认。')
add('inventory_reservation','库存质量','库存预留','订单/工序对一个余额桶的预留','pmPackage,khddcpzpgxb','balance_id|u|库存桶|inventory_balance;sales_order_line_id|u?|订单行|sales_order_line;work_operation_id|u?|工序|work_operation;reserved_qty|q|预留量;fulfilled_qty|q=0|已耗用量;status|s=active|active/fulfilled/released','', '订单行/工序恰好一个；0<=fulfilled<=reserved；活跃预留不能超可用量，锁桶事务校验。',indexes='tenant_id,balance_id,status')
add('stock_count','库存质量','盘点单','一次仓库盘点','clpdbml,wlpdjl','warehouse_id|u|仓库|warehouse;count_no|s|盘点号;snapshot_at|ts|账面快照时刻;status|s=draft|draft/counting/approved/posted/cancelled','warehouse_id,count_no','批准差异后生成库存调整单，不直接改余额。')
add('stock_count_line','库存质量','盘点明细','一个盘点库存维度','clpdbnr,clpdblr','count_id|u|盘点单|stock_count;line_no|i|行次;balance_id|u|库存桶|inventory_balance;book_qty|q|快照数量;counted_qty|q?|实盘主量;counted_weight_kg|q?|实盘重量;adjustment_txn_id|u?|调整单|inventory_txn','count_id,line_no;count_id,balance_id','实盘非负；期内移动需对齐快照，不拿实时余额当盘点时账面量。')
add('quality_characteristic','库存质量','质量特性','一个可检查指标','qaItem,qaItemType','code|s|指标代码;name|n|指标名;value_kind|s|numeric/text/boolean;uom_id|u?|数值单位|uom;test_method|t?|检测方法;status|s=active|active/inactive','code','指标定义不包括执行结果；不同数据类型结果列分离。')
add('quality_plan_revision','库存质量','质检方案版本','产品规格在某工序一版检验规则','qaItem','spec_revision_id|u|规格|product_spec_revision;operation_type_id|u?|工序，NULL来料/终检通用|operation_type;revision_no|i|版本;status|s=draft|draft/released/retired','spec_revision_id,operation_type_id,revision_no','NULLS NOT DISTINCT；发布冻结；国家/内控/客户标准冲突规则由质量负责人确认。')
add('quality_plan_item','库存质量','质检标准项','方案一个指标','qaItem','plan_revision_id|u|方案|quality_plan_revision;characteristic_id|u|指标|quality_characteristic;lower_limit|q?|下限;upper_limit|q?|上限;expected_text|n?|定性要求;sample_size|i|样本数;required|b=true|必检;standard_origin|s|national/internal/customer','plan_revision_id,characteristic_id','下限<=上限；样本数>0；类型与指标一致，禁止动态拼接字段名计算标准。')
add('inspection','库存质量','检验单','批次一次检验事件','qaItemRecorder','site_id|u|工厂|site;inspection_no|s|检验号;lot_id|u|检验批次|material_lot;report_line_id|u?|报工来源|production_report_line;plan_revision_id|u?|方案|quality_plan_revision;inspected_at|ts|检测时间;inspector_id|u|检测人|employee;status|s=draft|draft/submitted/reviewed/cancelled;decision|s=pending|pending/accepted/hold/rejected','site_id,inspection_no','判定必须满足必检项及版本标准；临时项目保留定义快照，不能自动合格。')
add('inspection_result','库存质量','检验样本结果','检验单某指标某样本','qaItemRecorder','inspection_id|u|检验单|inspection;characteristic_id|u|指标|quality_characteristic;sample_no|i|样本号;numeric_value|q?|数值;text_value|t?|文本;bool_value|b?|布尔;uom_id|u?|实际单位|uom;criterion_snapshot|j|执行标准快照;result|s=pending|pending/pass/fail','inspection_id,characteristic_id,sample_no','数值/文本/布尔恰好一个非NULL且与指标类型一致；样本号>0。')
add('nonconformance','库存质量','不合格处置','一个批次不合格事件','produceFinishDetails,qaItemRecorder','lot_id|u|批次|material_lot;inspection_id|u?|检验依据|inspection;defect_code|s|缺陷码;affected_qty|q|受影响量;uom_id|u|单位|uom;disposition|s=pending|pending/rework/scrap/return/concession;approved_by|u?|批准人|user_account;approved_at|ts?|批准时间;status|s=open|open/disposed/closed','', '影响量>0；让步须授权；返工新工序、报废新库存单，保留原始结果。')
add('quality_release','库存质量','质量放行','批次的一次审批放行','produceFinishDetails','lot_id|u|批次|material_lot;inspection_id|u?|检验|inspection;nonconformance_id|u?|让步/处置|nonconformance;released_qty|q|放行主量;uom_id|u|单位|uom;approved_by|u|批准人|user_account;approved_at|ts|时间;reason|t|依据;inventory_txn_id|u|质量状态转移库存单|inventory_txn','inventory_txn_id','依据至少一项；不能超过待放行数量；不同质量桶通过同批正负分录转移。')
add('mold','库存质量','模具资产','一副实体模具','mjsyjl,mjqcxx,tempMjxx,tempMjxx2','site_id|u|工厂|site;code|s|模具号;item_id|u?|对应产品|item;owner_partner_id|u?|客户所有权|business_partner;cavity_count|i=1|孔数;received_on|d?|取得日期;status|s=ready|ready/in_use/repair/retired','site_id,code','临时模具表不直接成为新权威来源；使用与维修分表；孔数>0。')
add('mold_use','库存质量','模具使用','模具一次工序使用','mjsyjl','mold_id|u|模具|mold;work_operation_id|u|工序|work_operation;report_id|u?|报工|production_report;starts_at|ts|开始;ends_at|ts?|结束;output_weight_kg|q?|产出重量;condition_note|t?|使用情况','mold_id,work_operation_id,starts_at','同一实体模具时间不得冲突；履历不可因模具退役删除。')
add('mold_maintenance','库存质量','模具维护','模具一次修模/保养','modelWhjl,modelInOut','mold_id|u|模具|mold;maintenance_kind|s|repair/service/clean;started_at|ts|开始;finished_at|ts?|结束;supplier_id|u?|外部维修方|business_partner;cost_amount|m?|成本;note|t?|记录;status|s=open|open/completed/cancelled','', '金额非负；修模和模具采购费用财务关联不能只留备注。')
# D 采购委外销售物流
add('purchase_request','供应销售','采购申请','一张采购申请','clcgsqdml','site_id|u|工厂|site;request_no|s|申请号;requested_by|u|申请人|user_account;requested_on|d|申请日;status|s=draft|draft/submitted/approved/closed/cancelled','site_id,request_no')
add('purchase_request_line','供应销售','采购申请行','一项采购需求','clcgsqdnr,materialNeedDetails','request_id|u|申请|purchase_request;line_no|i|行次;item_id|u|物料|item;quantity|q|申请量;uom_id|u|单位|uom;needed_on|d|需求日;production_order_id|u?|需求工单|production_order','request_id,line_no','数量>0；需求不可通过申请行直接改变工单BOM。')
add('purchase_order','供应销售','采购订单','一张供应商采购订单','cljhcgdml','site_id|u|收货工厂|site;order_no|s|采购号;supplier_id|u|供应商|business_partner;ordered_on|d|日期;currency_code|varchar(3)=CNY|币种;status|s=draft|draft/approved/sent/part_received/received/closed/cancelled','site_id,order_no')
add('purchase_order_line','供应销售','采购订单行','采购订单一行','cljhcgdnr','purchase_order_id|u|采购订单|purchase_order;line_no|i|行次;request_line_id|u?|申请来源|purchase_request_line;item_id|u|物料|item;quantity|q|订购量;uom_id|u|单位|uom;unit_price|m|不含税单价;tax_rate|r|税率;due_on|d|交期','purchase_order_id,line_no','量>0；价格>=0，税率0至1；金额币种跟随单头。')
add('goods_receipt','供应销售','采购收货单','一次供应商到货','clshdml,clrkdml','site_id|u|工厂|site;receipt_no|s|收货号;supplier_id|u|供应商|business_partner;received_at|ts|收货时刻;inventory_txn_id|u?|入库单|inventory_txn;status|s=draft|draft/inspected/posted/reversed','site_id,receipt_no','收货默认质量待检桶；收货、合格放行和财务确认分开。')
add('goods_receipt_line','供应销售','采购收货行','收货一批物料','clshdnr,clrkdnr','receipt_id|u|收货|goods_receipt;line_no|i|行次;purchase_order_line_id|u?|采购行|purchase_order_line;lot_id|u|批次|material_lot;received_qty|q|主收货量;uom_id|u|单位|uom;received_weight_kg|q?|实收重量','receipt_id,line_no','量>0；超收需受控差异批准；采购和库存物料一致。')
add('subcontract_order','供应销售','委外工单','一次委外加工委托','outDoCapacityPrice,outDoCkdCata','site_id|u|工厂|site;order_no|s|委外号;supplier_id|u|加工方|business_partner;work_operation_id|u|委外工序|work_operation;quantity|q|委托量;uom_id|u|单位|uom;unit_price|m?|加工价;due_on|d|交期;status|s=draft|draft/approved/sent/part_received/received/closed','site_id,order_no','工艺允许委外；物料所有权仍需独立记录，不等于销售出库。')
add('subcontract_dispatch','供应销售','委外发料','委外工单一次发料','outDoCkdCata,outDoCkDetails','subcontract_order_id|u|委外单|subcontract_order;inventory_txn_id|u|发料库存单|inventory_txn;dispatched_at|ts|发出时间;carrier_id|u?|承运方|business_partner','inventory_txn_id','委外在途/供应商寄存库位转移，保留自有所有权。')
add('subcontract_receipt','供应销售','委外收回','委外一次批次收回','outDoRkdCata,outDoRkDetails','subcontract_order_id|u|委外单|subcontract_order;lot_id|u|收回批次|material_lot;quantity|q|主量;uom_id|u|单位|uom;received_at|ts|时间;inventory_txn_id|u|库存单|inventory_txn;inspection_id|u?|检验|inspection','inventory_txn_id,lot_id','投出收回损耗/报废单独登记，谱系连接；同批可多次收回。')
add('delivery','供应销售','发货单','一次客户发货','xsfhdml,fhdml','site_id|u|工厂|site;delivery_no|s|发货号;customer_id|u|客户|business_partner;shipped_at|ts?|实际发货;inventory_txn_id|u?|出库单|inventory_txn;status|s=draft|draft/picked/shipped/received/reversed','site_id,delivery_no','发货只使用可放行库存；发货与发票/结算分开。')
add('delivery_line','供应销售','发货行','发货单一个批次订单分配','xsfhdnr,fhdnr,khddnrPrjDeliveryDets','delivery_id|u|发货|delivery;line_no|i|行次;sales_order_line_id|u|订单行|sales_order_line;lot_id|u|批次|material_lot;quantity|q|主发货量;uom_id|u|单位|uom;piece_count|l?|支数;weight_kg|q?|实际kg','delivery_id,line_no','量>0；一行只对应一个订单行一个批次；按规格校验；超发策略待业务确认。')
add('sales_return','供应销售','销售退货','一次客户退货','thjlml','site_id|u|工厂|site;return_no|s|退货号;customer_id|u|客户|business_partner;returned_at|ts|时间;inventory_txn_id|u?|退货库存单|inventory_txn;status|s=draft|draft/received/inspected/posted/closed','site_id,return_no','退货不直接恢复为合格库存，先隔离待检。')
add('sales_return_line','供应销售','退货行','一次退货一个来源批次','thjlnr','return_id|u|退货|sales_return;line_no|i|行次;delivery_line_id|u|原发货|delivery_line;lot_id|u|退回批次|material_lot;quantity|q|退回量;uom_id|u|单位|uom;reason_code|s|原因','return_id,line_no','量>0；累计退货不得超过原实发，锁发货行校验。')
add('vehicle','供应销售','车辆','一个运输车辆','carManageCata','plate_no|s|车牌;carrier_id|u?|承运方|business_partner;capacity_kg|q?|额定载重;status|s=active|active/inactive','plate_no')
add('transport_trip','供应销售','运输车次','一次运输行程','carManageDet,carriage_details','trip_no|s|车次号;vehicle_id|u?|车辆|vehicle;carrier_id|u?|承运方|business_partner;departed_at|ts?|出发;arrived_at|ts?|到达;origin|n|始发地;destination|n|目的地;freight_amount|m?|运费;currency_code|varchar(3)=CNY|币种;status|s=planned|planned/in_transit/completed/cancelled','trip_no','结束不早于开始；金额非负；车次可装多个单据。')
add('transport_delivery','供应销售','运输发货关联','车次搭载一张发货单','carManageDet','trip_id|u|车次|transport_trip;delivery_id|u|发货单|delivery;loaded_weight_kg|q?|装载重量','trip_id,delivery_id')
# E 财务和薪资人事
add('accounting_period','财务人事','会计期间','企业一个会计期间','kjqj','fiscal_year|i|会计年度;period_no|i|期间号;starts_on|d|开始;ends_on|d|结束;status|s=open|open/closed','fiscal_year,period_no','日期无重叠；结账后新过账禁止；反结账受控审计。')
add('ledger_account','财务人事','会计科目','一个会计科目','accBookDetails','code|s|科目码;name|n|名称;parent_id|u?|上级科目|ledger_account;account_kind|s|asset/liability/equity/income/expense;normal_side|s|debit/credit;postable|b=true|可记账;status|s=active|active/inactive','code','旧账册不证明已有完整总账科目；新财务范围按完整替代候选建模，财务负责人确认。')
add('journal_entry','财务人事','记账凭证','一个期间一张凭证','accBookDetails','period_id|u|期间|accounting_period;entry_no|s|凭证号;business_date|d|业务日;source_kind|s|ar/ap/payment/payroll/manual/opening/reversal;status|s=draft|draft/posted/reversed;posted_by|u?|过账人|user_account;posted_at|ts?|过账时间;reversal_of_id|u?|原凭证|journal_entry','period_id,entry_no','过账检查本位币借贷相等、至少两行且期间开放；跨行规则不靠CHECK；过账后不可编辑。')
add('journal_line','财务人事','凭证分录','凭证一条科目分录','accBookDetails','entry_id|u|凭证|journal_entry;line_no|i|行次;account_id|u|科目|ledger_account;partner_id|u?|往来方|business_partner;department_id|u?|成本部门|department;debit_base|m=0|本位币借方;credit_base|m=0|本位币贷方;currency_code|varchar(3)=CNY|原币;original_amount|m|原币金额;exchange_rate|q=1|本币/原币汇率;memo|t?|摘要','entry_id,line_no','借/贷恰好一侧>0另一侧0；原币金额>=0且汇率>0；本币四舍五入口径版本化。')
add('financial_document','财务人事','应收应付单','一张开票/结算/贷项/期初往来单','xsjsdml,sailBillCat,outDoBillCata,yfwlztz,wlztz','document_no|s|财务单号;direction|s|receivable/payable;document_kind|s|invoice/settlement/credit_note/opening;partner_id|u|往来方|business_partner;issued_on|d|日期;due_on|d|到期;currency_code|varchar(3)=CNY|币种;net_amount|m|不含税额;tax_amount|m|税額;total_amount|m|总额;status|s=draft|draft/posted/part_settled/settled/reversed;journal_entry_id|u?|记账凭证|journal_entry','direction,document_no','direction不得由旧0/1统一硬映射；total=net+tax；贷项以document_kind表达，金额非负。')
add('financial_document_line','财务人事','财务单明细','财务单一项结算','xsjsdnr,sailBillDet,outDoBillDet','document_id|u|单头|financial_document;line_no|i|行次;item_id|u?|物料|item;description|t|项目;quantity|q|计价量;uom_id|u?|单位|uom;unit_price|m|价;net_amount|m|金额;tax_rate|r|税率;tax_amount|m|税额','document_id,line_no','数量/价非负，税率0至1；不得将销售发货重量当必然开票计量。')
add('billing_source','财务人事','结算来源分配','一条财务明细对业务来源的部分计费','xsjsdnr,sailBillDet,outDoBillDet','financial_line_id|u|结算行|financial_document_line;delivery_line_id|u?|发货行|delivery_line;receipt_line_id|u?|采购收货行|goods_receipt_line;subcontract_receipt_id|u?|委外收回|subcontract_receipt;allocated_qty|q|计费主量;allocated_amount|m|计费金额','', '业务来源三选一；无实物流的服务费用独立财务行，不强凑物料；防止同来源超额计费，锁来源累计。')
add('bank_account','财务人事','收付款账户','企业或伙伴一个收付账户','pubBankAccount,pubBankAccUser,pubkhxx','owner_partner_id|u?|NULL企业自有|business_partner;account_code|s|内部账户码;bank_name|n|开户行;account_number_cipher|t|受保护账号密文或密库引用;currency_code|varchar(3)=CNY|币种;status|s=active|active/inactive','account_code','账号不进入通用检索/AI；账户权限独立。')
add('payment','财务人事','收付款','一次收款/付款/票据收付','hkhl,orderPayDet,fkrjz','payment_no|s|单号;direction|s|incoming/outgoing;partner_id|u|往来方|business_partner;bank_account_id|u?|账户|bank_account;paid_on|d|日期;amount|m|金额;currency_code|varchar(3)=CNY|币种;method|s|bank/cash/bill/other;status|s=draft|draft/posted/reversed;journal_entry_id|u?|凭证|journal_entry','direction,payment_no','金额>0；收付款方向与AR/AP不是相同枚举；过账不代表已核销。')
add('settlement_allocation','财务人事','往来核销','一次付款与应收应付单分配','billCancel,hkhl,sailBillCat','payment_id|u|收付款|payment;document_id|u|财务单|financial_document;allocated_amount|m|单据币种核销量;payment_amount|m|支付币种使用量;exchange_rate|q|兑换率;allocated_at|ts|时间;reversal_of_id|u?|被冲销分配|settlement_allocation','', '双币种都记录；核销量>0；锁支付与财务单，累计不能超剩余额；原分配不可编辑，反向补偿保留。')
add('commercial_bill','财务人事','承兑票据','一张商业承兑/银行承兑票据','hkhl,hkhlHonourDet','bill_no|s|票据号;issuer_partner_id|u?|出票方|business_partner;face_amount|m|面额;currency_code|varchar(3)=CNY|币种;issued_on|d|出票日;matures_on|d|到期日;status|s=held|held/endorsed/discounted/redeemed/returned','bill_no','票据物权和资金到账分离；面额>0。')
add('bill_event','财务人事','票据事件','票据一次背书/兑付/贴现','hkhlHonourDet','bill_id|u|票据|commercial_bill;event_kind|s|receive/endorse/discount/redeem/return;occurred_on|d|发生日;partner_id|u?|对手方|business_partner;payment_id|u?|资金事实|payment;amount|m|本次额;fee_amount|m=0|手续费','', '事件追加；原票据及资金可对账。')
add('price_rule_revision','财务人事','价格规则版本','客户/物料一版价格组合规则','sailprice,cjAlPrice,outDoCapacityPrice','code|s|价格规则码;revision_no|i|版本;partner_id|u?|适用客户/供应商|business_partner;item_id|u?|物料|item;price_basis|s|piece/kg/meter/service;currency_code|varchar(3)=CNY|币种;metal_base_price|m?|铝基价;processing_price|m?|加工价;formula_revision_id|u?|公式|formula_revision;valid_from|d|开始;valid_to|d?|结束;status|s=draft|draft/released/retired','code,revision_no','价税口径、铝价日/均价来源和模具费须确认；单据保存实际价快照，不事后随规则改写。')
add('expense_document','财务人事','费用单','一次非物料费用','other_sellfee_catalog,other_sellfee_details','expense_no|s|费用号;partner_id|u?|往来方|business_partner;department_id|u?|部门|department;expense_kind|s|销售/运输/维修/其他费用代码;occurred_on|d|日期;amount|m|额;currency_code|varchar(3)=CNY|币种;financial_document_id|u?|应付/应收单|financial_document;status|s=draft|draft/approved/posted/reversed','expense_no')
add('employee_private','财务人事','员工受限资料','员工一份受控隐私档案','pubygxx,pubygxxFiles','employee_id|u|员工|employee;birth_date|d?|出生日期;identity_ref|t?|身份证明加密引用;contact_ref|t?|联系方式加密引用;address_ref|t?|地址加密引用;social_insurance_ref|t?|社保受控引用','employee_id','MES业务用户无默认权限；旧政治面貌等字段是否保留逐项确认必要性。')
add('employment_assignment','财务人事','岗位任职历史','员工一段部门岗位有效期','employeeStation,employeeTrans','employee_id|u|员工|employee;department_id|u|部门|department;position_code|s|岗位代码;valid_from|d|起日;valid_to|d?|止日;change_reason|t?|调动原因','employee_id,valid_from','任职不覆盖历史部门；重叠主岗规则待确认。')
add('employment_contract','财务人事','员工合同','员工一份劳动合同','pubygxx','employee_id|u|员工|employee;contract_no|s|合同号;starts_on|d|起日;ends_on|d?|止日;document_id|u?|合同文件|document;status|s=draft|draft/active/expired/terminated','contract_no')
add('attendance_entry','财务人事','考勤记录','员工一个班次考勤','ygscjl,employeeStation','employee_id|u|员工|employee;shift_id|u|班次|shift_calendar;present_minutes|q|出勤分钟;overtime_minutes|q=0|加班分钟;absence_code|s?|缺勤原因;source_key|s|源记录幂等码','source_key','考勤分钟不等于所有机台工时相加；加班审批另走流程。')
add('wage_rule_revision','财务人事','工资规则版本','一种计件/工时分配规则版本','produceRoadMap,produceComGy,salaryCatalog','code|s|规则码;revision_no|i|版本;operation_type_id|u?|工序|operation_type;basis|s|kg/piece/hour/attendance;rate|m|单价;currency_code|varchar(3)=CNY|币种;formula_revision_id|u?|分配公式|formula_revision;valid_from|d|生效;valid_to|d?|失效;status|s=draft|draft/released/retired','code,revision_no','共机、线长、返工、待岗规则须补源码与样例；不能用AI裁定工资。')
add('payroll_run','财务人事','工资批次','一个期间一次工资版本','salaryData,salaryCatalog','period_id|u|期间|accounting_period;run_no|s|批次号;revision_no|i=1|版本号;currency_code|varchar(3)=CNY|币种;status|s=draft|draft/calculated/reviewed/approved/posted;approved_by|u?|批准人|user_account;journal_entry_id|u?|工资凭证|journal_entry','period_id,run_no,revision_no','批准后冻结；重新算薪新版本，不能覆写已发工资。')
add('payroll_line','财务人事','工资项目行','员工一个薪资项目结果','salaryData','run_id|u|批次|payroll_run;employee_id|u|员工|employee;component_code|s|项目代码;amount|m|金额，扣项由项目属性表示;rule_revision_id|u?|采用规则|wage_rule_revision;calculation_snapshot|j|确定性计算输入摘要','run_id,employee_id,component_code','不照搬sa1..sa31；项目字典必须确认；金额非负，净额由收入扣项聚合。')
add('payroll_source','财务人事','工资来源分配','工资行追溯一条工时或考勤','produceWorkers','payroll_line_id|u|工资行|payroll_line;labor_entry_id|u?|工时|labor_entry;attendance_entry_id|u?|考勤|attendance_entry;allocated_amount|m|此来源贡献','', '来源二选一；来源累计分配须与工资结果一致，重复机台不能重复计薪。')
# F 能源、维修、文档、平台
add('maintenance_order','设备能源','设备维修单','一次设备维修任务','sbRepairCata,sbyzjl','site_id|u|工厂|site;order_no|s|维修号;equipment_id|u|设备|equipment;reported_at|ts|故障发现;started_at|ts?|维修开始;finished_at|ts?|维修完成;failure_code|s?|故障码;status|s=open|open/assigned/repairing/completed/closed','site_id,order_no')
add('maintenance_part','设备能源','维修耗材','维修一次备件耗用','sbRepairDetails,pubSbReplacement','maintenance_order_id|u|维修|maintenance_order;inventory_txn_line_id|u|备件出库|inventory_txn_line;item_id|u|备件|item;quantity|q|用量;uom_id|u|单位|uom','inventory_txn_line_id','不重复扣库；维修费独立expense。')
add('equipment_downtime','设备能源','设备停机事件','设备一个停机区间','produceFinishDetails,sbyzjl','equipment_id|u|设备|equipment;started_at|ts|开始;ended_at|ts?|结束;reason_code|s|原因;maintenance_order_id|u?|维修|maintenance_order;planned|b=false|计划停机','equipment_id,started_at','区间不可反向；OEE口径需确定计划时间、速度、良品量，不直接用状态算OEE。')
add('energy_meter','设备能源','能源表计','一个物理表计','energyMeterCata,energyMeterDevice','site_id|u|工厂|site;code|s|表计码;name|n|名称;energy_kind|s|electricity/water/gas;uom_id|u|单位|uom;multiplier|q=1|倍率;status|s=active|active/inactive','site_id,code','倍率>0；换表和清零通过读数事件明确标注。')
add('energy_meter_binding','设备能源','表计分配关系','表计对设备/部门的一段绑定','energyMeterDevice,energyMeterDepart','meter_id|u|表计|energy_meter;equipment_id|u?|设备|equipment;department_id|u?|部门|department;valid_from|ts|开始;valid_to|ts?|结束;allocation_ratio|r=1|分摊比例','meter_id,equipment_id,department_id,valid_from','设备/部门二选一；NULLS NOT DISTINCT；同期间比例和<=1，余量明确未分配。')
add('energy_reading','设备能源','能源读数','表计一个时间点读数','energyMeterRecorder','meter_id|u|表计|energy_meter;read_at|ts|时间;cumulative_value|q|累计示数;event_kind|s=normal|normal/reset/replacement;source_key|s|事件幂等键','meter_id,read_at;source_key','读数>=0；累计减少必须有清零/换表事件，禁止直接做负耗能。')
add('document','文档平台','文档对象','一份逻辑文档','docCata','code|s|文档码;title|n|标题;document_kind|s|drawing/spec/sop/contract/hr/other;department_id|u?|归属部门|department;visibility|s=restricted|restricted/internal;status|s=draft|draft/published/retired','code')
add('document_revision','文档平台','文档版本','文档一份文件版本','docFileDetails,wlPmNo,wlmz','document_id|u|文档|document;revision_no|i|版本;object_key|t|对象存储键，不是公网URL;sha256|varchar(64)|内容摘要;mime_type|s|类型;byte_size|l|字节数;status|s=draft|draft/reviewing/approved/published/retired','document_id,revision_no','文件不在关系库存image大字段；对象访问须鉴权；历史图纸版本不可覆盖。')
add('document_access','文档平台','文档访问授权','用户/角色对文档一个授权','docReaders','document_id|u|文档|document;user_id|u?|用户|user_account;role_id|u?|角色|role;permission|s|read/review/manage','document_id,user_id,role_id,permission','主体二选一；NULLS NOT DISTINCT；RAG检索继承本表授权。')
add('approval_instance','文档平台','审批实例','一个对象版本的一次审批','docAuditDetails,docAuditPerson','document_revision_id|u?|文档版本|document_revision;production_order_id|u?|工单|production_order;financial_document_id|u?|财务单|financial_document;payroll_run_id|u?|工资批次|payroll_run;purchase_request_id|u?|采购申请|purchase_request;requester_id|u|发起人|user_account;workflow_code|s|流程码;workflow_version|i|流程版本;status|s=pending|pending/approved/rejected/cancelled','', '五类对象恰好一个；其他对象后续显式加外键而非任意字符串对象；审批绑定row_version快照另见规则。')
add('approval_step','文档平台','审批步骤','审批实例一个审批人步骤','docAuditDetails,docAuditPerson','instance_id|u|实例|approval_instance;step_no|i|步骤;assignee_id|u|审批人|user_account;decision|s=pending|pending/approved/rejected/skipped;decided_at|ts?|时间;comment|t?|意见;subject_row_version|l|被审批对象版本','instance_id,step_no,assignee_id','对象变化使审批失效；发起人自批策略必须由业务确认。')
add('document_read_receipt','文档平台','文档阅读回执','用户阅读某文档版本','docReaders','revision_id|u|文档版本|document_revision;user_id|u|读者|user_account;read_at|ts|阅读时间','revision_id,user_id')
add('system_setting','文档平台','系统参数版本','企业一个配置版本','sys_option','key|s|参数码;revision_no|i|版本;value|j|非凭据参数;effective_at|ts|生效时间;status|s=draft|draft/active/retired','key,revision_no','凭据放密钥系统；业务状态字典不隐藏在任意参数中。')
add('audit_event','文档平台','业务审计事件','一次业务动作审计','czrz','actor_id|u?|操作主体|user_account;domain|s|领域;entity_type|s|对象类型;entity_id|u|对象技术ID引用快照;action|s|动作;occurred_at|ts|时间;request_key|s|请求码;before_digest|varchar(64)?|变更前摘要;after_digest|varchar(64)?|变更后摘要;changes|j|字段级脱敏变化','', '追加不可变；通用entity_id仅审计追踪不作为业务关系；审计不复制身份凭据/工资明细。',indexes='tenant_id,entity_type,entity_id,occurred_at')
add('outbox_event','文档平台','可靠事件发件箱','一次事务提交的事件','inforcall','event_key|s|事件幂等码;aggregate_type|s|聚合类型;aggregate_id|u|聚合ID快照;aggregate_version|l|聚合版本;event_type|s|事件类型;payload|j|事件负载;occurred_at|ts|发生时间;status|s=pending|pending/published;published_at|ts?|发布时刻','event_key','与业务写同事务；至少一次投递，消费者幂等；外部失败不回滚已过账事实。',indexes='tenant_id,status,occurred_at')
add('inbox_event','文档平台','事件收件去重','消费者收到一条事件','inforcall','consumer_code|s|消费者码;event_key|s|源事件码;received_at|ts|接收;processed_at|ts?|处理完成;status|s=pending|pending/processed/failed','consumer_code,event_key')
add('external_reference','文档平台','外部系统映射','外部对象与本地对象对应','khddml','system_code|s|源系统;object_type|s|对象类型;external_key|n|源键;local_entity_type|s|本地类型;local_entity_id|u|本地对象ID;source_version|s?|源版本','system_code,object_type,external_key','只作为集成追踪；具体业务引用由领域外键保证；外部对象存在性须应用校验。')
# additional records supporting full replacement
add('business_notice','文档平台','业务通知','一个用户一次业务通知','inforcall','recipient_id|u|收件用户|user_account;event_key|s|触发事件码;title|n|标题;body|t|通知正文;read_at|ts?|已读时刻','recipient_id,event_key','发通知不等于审批；系统外发送另行受控。')
add('material_requirement','生产','物料需求计划','工单BOM行在需求日的净需求','materialNeedCata,materialNeedDetails,materialNeedBindScsb,materialNeedBindKhdd','production_order_id|u|工单|production_order;bom_line_id|u|BOM行|bom_line;needed_on|d|需求日;gross_qty|q|毛需求;reserved_qty|q=0|已预留;purchase_qty|q=0|建议采购;uom_id|u|单位|uom;status|s=planned|planned/approved/fulfilled/cancelled','production_order_id,bom_line_id,needed_on','计算结果可重建；采购建议经审批才生成采购申请；不重复成为库存权威。')
add('cost_calculation','财务人事','工单成本核算版本','工单一个核算版本','produceRpCostPrice,clzj,clczxx','production_order_id|u|工单|production_order;revision_no|i|版本;material_cost|m|材料成本;labor_cost|m|人工成本;energy_cost|m|能源成本;subcontract_cost|m|委外成本;overhead_cost|m|制造费用;currency_code|varchar(3)=CNY|本位币;policy_version|s|成本政策版本;status|s=draft|draft/reviewed/posted','production_order_id,revision_no','金额非负；成本计价政策/FIFO或移动平均待确认；不能将库存数量账等同价值账。')
add('credit_offset','财务人事','往来贷项抵销','贷项单抵消一张应收应付单','billCancel,wlztz,yfwlztz','credit_document_id|u|贷项|financial_document;debit_document_id|u|原应收应付|financial_document;amount|m|抵销量;allocated_at|ts|时间;reversal_of_id|u?|原抵销|credit_offset','', '相同伙伴/方向/币种，贷项kind核对；金额>0；与现金核销合并算剩余额防止超抵销。')
add('purchase_return','供应销售','采购退货','一次向供应商退货','clckdml,clckdnr','site_id|u|工厂|site;return_no|s|单号;supplier_id|u|供应商|business_partner;returned_at|ts|时间;inventory_txn_id|u?|库存出库|inventory_txn;status|s=draft|draft/approved/shipped/closed','site_id,return_no')
add('purchase_return_line','供应销售','采购退货行','原收货一批次退回','clckdnr','return_id|u|退货|purchase_return;line_no|i|行次;receipt_line_id|u|原收货行|goods_receipt_line;lot_id|u|批次|material_lot;quantity|q|退货量;uom_id|u|单位|uom;reason_code|s|原因','return_id,line_no','量>0；累计不超过原收货可退量；贷项结算独立。')
add('dictionary_entry','基础','业务字典项','一种分类下一个稳定代码','pubdmxx,pubdqxx,pubjjfs,pubczsm','dictionary_code|s|字典分类;code|s|项代码;label|n|中文名;parent_id|u?|父项|dictionary_entry;sort_order|i=0|排序;status|s=active|active/inactive','dictionary_code,code','系统关键状态仍用固定约束，不用自由字典绕过状态机；父项同字典。')
add('position','财务人事','岗位与任职标准','一种岗位版本','pubJobStation','code|s|岗位码;revision_no|i|版本;name|n|岗位名;department_id|u|部门|department;base_salary|m?|基本工资;standard_minutes|i?|标准月分钟;status|s=draft|draft/active/retired','code,revision_no','旧岗位/职务字段区别待核对；工资标准进入确定性工资规则，不混员工身份表。')
add('operator_qualification','基础','工序操作资格','员工某工序一个有效期资格','gyPcPower','employee_id|u|员工|employee;operation_type_id|u|工序|operation_type;valid_from|d|开始;valid_to|d?|结束;qualification_level|s|资格级别','employee_id,operation_type_id,valid_from','派工前检查资格和有效期。')
add('partner_item_reference','基础','伙伴物料与模具商业关系','伙伴使用的一个物料码映射','outDokhDetails,khGoodsDetails','partner_id|u|伙伴|business_partner;item_id|u|产品|item;partner_item_code|n|伙伴料号;mold_fee|m?|约定模具费;waiver_weight_kg|q?|免模具费重量;price_rule_revision_id|u?|价规|price_rule_revision','partner_id,partner_item_code','一个内部物料可有多个客户码；价格和物料身份分开。')
add('mold_item_compatibility','库存质量','模具可生产物料','一副模具可适配一个型号','mjOtherWlxhs,mjNeedOtherWlxhs,mjCgjhOtherWlxhs','mold_id|u|模具|mold;item_id|u|可生产物料|item;valid_from|d|开始;valid_to|d?|结束','mold_id,item_id,valid_from','旧申请/采购/收货otherWlxhs需核对是否模具共用，保留需求审批依据。')
add('capacity_revision','生产','产品工序设备产能版本','一种规格在一台设备上的能力基准','wlxhPmNoCapacity,productionrate,jcyzl','spec_revision_id|u|规格|product_spec_revision;operation_type_id|u|工序|operation_type;equipment_id|u|设备|equipment;revision_no|i|版本;rate_per_hour|q|产能;uom_id|u|单位|uom;setup_minutes|i=0|准备时长;valid_from|d|生效;valid_to|d?|失效','spec_revision_id,operation_type_id,equipment_id,revision_no','数量/小时和kg/小时分开；旧productionrate含义待核对，不能默认OEE。')
add('furnace_heat','库存质量','熔炼炉次','工厂一次熔炼炉次','rllhysj','site_id|u|工厂|site;heat_no|s|炉号;equipment_id|u?|炉设备|equipment;started_at|ts?|开炉;finished_at|ts?|结束;alloy_grade|s|合金牌号;output_weight_kg|q?|重量;homogenized|b=false|均质状态;status|s=planned|planned/running/completed/closed','site_id,heat_no','炉次和批次是不同对象；一个炉次可形成多个批次；化学成分按样本/元素记录。')
add('heat_lot','库存质量','炉次批次关联','炉次产出一个物料批次','rllhysj','heat_id|u|炉次|furnace_heat;lot_id|u|批次|material_lot;allocated_weight_kg|q|分配重量','heat_id,lot_id','合金与炉号一致；分配总重需核对，不把炉次原始表直接压成lot字符串。')
add('heat_assay','库存质量','炉次化学成分样本','炉次某样本某元素浓度','rllhysj','heat_id|u|炉次|furnace_heat;sample_no|i|样本号;element_code|s|Al/Si/Mg/Cu/Fe/Mn/Zn/Ti等;mass_fraction|r|质量分数0至1;measured_at|ts|检测时间;inspector_id|u?|检测人|employee','heat_id,sample_no,element_code','0<=mass_fraction<=1；原百分比需核对，元素总量跨行校验。')
add('quality_case','库存质量','客户/现场质量问题','一个投诉或风险处置单','wlQuInfo','case_no|s|问题号;partner_id|u?|客户|business_partner;item_id|u|物料|item;lot_id|u?|批次|material_lot;reported_at|ts|发现时间;total_qty|q?|涉数量;defect_qty|q?|不良量;description|t|问题;resolution|t?|处理意见;owner_id|u?|负责人|user_account;status|s=open|open/investigating/resolved/closed','case_no','数量口径明确；有缺陷需关联nonconformance，赔付另走财务单。')
add('package_unit','供应销售','包装/箱捆','一个可扫描实物包装单元','pmPackage,produceFinishDetails','site_id|u|工厂|site;package_no|s|箱捆号;package_kind|s|box/bundle/pallet;status|s=open|open/sealed/shipped/returned','site_id,package_no','不能仅凭pmPackage名称认定它是实物包装，旧表更像订单合并计划；新实体为产品需求设计。')
add('package_content','供应销售','包装内容','包装内一个批次的数量','produceFinishDetails','package_id|u|包装|package_unit;lot_id|u|批次|material_lot;quantity|q|主量;uom_id|u|单位|uom;piece_count|l?|支数;weight_kg|q?|重量','package_id,lot_id','量>0；封箱后修改要拆箱事件审计，不造成库存二次扣减。')
add('label_template_revision','文档平台','标签模板版本','一个标签模板版本','lblSetDetails,modalLblRelation','code|s|模板码;revision_no|i|版本;name|n|名称;document_revision_id|u?|模板文件|document_revision;data_contract|j|允许绑定的字段与类型;layout|j|版式;status|s=draft|draft/published/retired','code,revision_no','不迁移dataSql/assDataSql为可执行SQL；用已授权数据契约。')
add('report_definition_revision','文档平台','报表定义版本','一个业务报表版本','customersheet','code|s|报表码;revision_no|i|版本;title|n|标题;dataset_code|s|服务端许可数据集;parameters_schema|j|参数类型;column_schema|j|显示字段;status|s=draft|draft/published/retired','code,revision_no','不允许最终用户任意SQL；报表查数仍有租户/工资/财务权限。')
add('commodity_trade','财务人事','铝原料套保/合同交易记录','一次已有交易事实登记','futureDetails','trade_no|s|内部记录号;contract_no|s|合同;trade_date|d|交易日;direction|s|buy/sell;operation_kind|s|open/close/other;lots|i|手数;quantity_per_lot|q|每手数量;uom_id|u|单位|uom;trade_price|m|成交价;currency_code|varchar(3)=CNY|币种;fee_amount|m=0|手续费;status|s=draft|draft/confirmed/settled/cancelled','trade_no','仅记录业务事实，不提供交易执行；旧期货/远期业务含义及持仓结算规则须财务确认；不可混入普通库存。')
add('trade_settlement','财务人事','交易结算记录','一笔交易一次结算','futureDetails,futureReport','trade_id|u|交易|commodity_trade;settled_on|d|结算日;settlement_price|m|结算价;profit_loss|m|损益可正负;margin_amount|m?|保证金;payment_id|u?|资金事实|payment;journal_entry_id|u?|凭证|journal_entry','trade_id,settled_on','损益、保证金、资金收付独立；不按库存出入库推导持仓。')
add('inventory_valuation_entry','财务人事','库存价值分录','一条库存数量分录的成本版本','myclkcpdbml,clzj','inventory_txn_line_id|u|数量分录|inventory_txn_line;revision_no|i|计价版本;unit_cost|q|单位成本，精度与币种票面金额分开;value_delta|m|有符号价值变动;currency_code|varchar(3)=CNY|本位币;policy_version|s|计价政策;period_id|u|期间|accounting_period;journal_entry_id|u?|凭证|journal_entry;is_effective|b=false|当前生效计价版本','inventory_txn_line_id,revision_no','数量账与价值账分离；成本调整可不改变数量，但必须引用原事实并有核算依据；多个版本至多一个生效，由局部唯一约束保证；已计价过账数量分录必须恰有一个生效版本，由同一过账事务保证。')
add('responsibility_allocation','生产','报工责任部门','报工某部门责任分配','produceDutyBm','report_line_id|u|报工行|production_report_line;department_id|u|责任部门|department;responsibility_kind|s|production/defect/cost;ratio|r|比例','report_line_id,department_id,responsibility_kind','比例0至1，同类别和<=1；不把责任部门误当物料库位。')
add('order_delivery_constraint','生产','订单交期与停排约束','订单行工序一个时间约束','orderNoDoDate','sales_order_line_id|u|订单行|sales_order_line;operation_type_id|u|工序|operation_type;blocked_on|d|禁止/约束日期;constraint_kind|s|blocked/not_before/not_after;reason|t|原因','sales_order_line_id,operation_type_id,blocked_on,constraint_kind','旧iDate意义待核对；当前为独立产品约束候选，不据表名确定禁排语义。')
# enrich old function coverage without runtime association
for t in model:
 extra={'financial_document':['wlkqcye','yfkqcye'],'inventory_txn':['yearInitStoreForMegerPh'],'operation_type':['passGy'],'production_order':['pubcpzpgxb'],'system_setting':['ywfjscs'],'document':['pubzjd'],'inspection':['zjlcd'],'audit_event':['khddcpzpgxbTips'],'delivery_line':['xsfhdFlow'],'production_report':['wlxhFinishedQuan']}.get(t['name'],[])
 t['legacy_tables']+=extra

# Current request: independent database, AI modeling deferred.
add('color_operation_rule','基础','颜色工序适用规则','一种颜色在一个工厂的工序适用规则版本','colorGy','site_id|u|工厂|site;color_code|s|颜色业务码;operation_type_id|u|适用工序|operation_type;revision_no|i|版本号;valid_from|d|生效日;valid_to|d?|失效日;status|s=draft|draft/released/retired','site_id,color_code,operation_type_id,revision_no','旧colorGy只有iColor和可空gydm，关系字段已确认，NULL工序含义未确认；新规则必须显式指定工序；历史版本不可覆写，同一范围发布版本的有效期不重叠由发布事务检查。')
# v0.2: source-backed candidate revisions; see document 19 before implementation.
add('operation_group_member','基础','组合工序成员','一种父子工序关系','gyBase','parent_operation_id|u|父工序|operation_type;child_operation_id|u|子工序|operation_type;relation_kind|s|composite/progress_group;sequence_no|i|成员顺序','parent_operation_id,child_operation_id,relation_kind','父子不能相同，关系禁止环；组合执行顺序与统计包含关系不能混用。')
add('spec_equivalence_rule','基础','规格统计等效规则','一个规格在一种用途的等效目标版本','wlPmNo','source_spec_id|u|原规格|product_spec;target_spec_id|u|统计等效目标规格|product_spec;purpose|s|progress/inventory_report;revision_no|i|版本;valid_from|d|生效;valid_to|d?|失效;status|s=draft|draft/released/retired','source_spec_id,purpose,revision_no','仅在已批准用途合并统计；不合并物理批次、客户要求或规格身份；同型材/单位检查、禁止环和发布区间不重叠在事务检查。')
add('cutting_policy_revision','生产','定尺折算规则版本','工厂一种定尺折算政策版本','produceFinishDetails,wlGyStore,wlxhFinishedQuan','site_id|u|工厂|site;code|s|规则码;revision_no|i|版本;purpose|s|progress/inventory_report;end_trim_mm|q|普通尾料预留;blank_trim_mm|q|坯料尾料预留;saw_kerf_mm|q|每段锯缝;oversize_tolerance_mm|q|一倍长容差;comparison_offset_mm|q|比较偏移;comparison_scale|i|比较小数位;short_material_policy|s|count_as_one/reject/use_yield;valid_from|d|生效;valid_to|d?|失效;status|s=draft|draft/released/retired','site_id,code,revision_no','参数由签认规则赋值，不默认旧40/80/5或80/100；长度归一为mm后使用；政策不更改物理库存支数。')
add('quantity_conversion_result','生产','定尺折算结果','一个来源事实的一次定尺折算版本','produceFinishDetails,outDoRkDetails','policy_revision_id|u|规则版本|cutting_policy_revision;report_line_id|u?|报工行|production_report_line;inventory_line_id|u?|库存行|inventory_txn_line;subcontract_receipt_id|u?|委外收回|subcontract_receipt;revision_no|i|计算版本;purpose|s|progress/inventory_report;input_pieces|l|原物理支数;input_length_mm|q|原定尺;target_length_mm|q|目标定尺;equivalent_pieces|l|合同等效支数;rule_branch|s|执行分支;input_snapshot|j|版本化参数快照;calculated_at|ts|计算时间','report_line_id,inventory_line_id,subcontract_receipt_id,purpose,revision_no','来源恰好一个；物理输入非负，目标长度正数；结果是派生投影而非第二套库存账；重新计算保留版本，报表显式选择已批准政策对应版本。')
add('period_close_run','财务人事','期间结账执行记录','期间一种范围的结账版本或反结动作','kjqj,myclkcpdbml','period_id|u|期间|accounting_period;scope|s|inventory/receivable/payable/payroll/general_ledger;revision_no|i|结账版本;action|s|close/reopen;reopens_run_id|u?|反结原结账|period_close_run;policy_version|s|结账政策;source_watermark|j|输入事实水位;input_digest|varchar(64)|输入摘要;result_digest|varchar(64)?|结果摘要;status|s=draft|draft/calculated/reviewed/approved/applied/failed;approved_by|u?|批准人|user_account;approved_at|ts?|批准时间;applied_at|ts?|执行时间;reason|t?|重结或反结原因','period_id,scope,revision_no','scope各自锁定；反结必须引用同期间同scope有效结账，保留原快照不删除历史估值；有后续依赖时拒绝无序反结；全期间关闭须所有要求范围完成。')
add('receivable_interest_policy_revision','财务人事','往来余额计息政策版本','一种计息/考核政策版本','pubygxx,kjqj','code|s|政策码;revision_no|i|版本;currency_code|varchar(3)|计息币种;credit_limit|m?|余额阈值;within_daily_rate|r|阈值内日利率;above_daily_rate|r|阈值外日利率;negative_balance_policy|s|zero/accrue_negative;rounding_policy|s|sum_raw_then_round/round_daily_then_sum;valid_from|d|生效;valid_to|d?|失效;status|s=draft|draft/released/retired','code,revision_no','日利率是归一比例，不直接存旧5；旧5/100000=0.00005；两档经济含义需签认；禁止按年利率误算；期间含首尾日且使用业务日期。')
add('receivable_interest_run','财务人事','往来计息计算批次','范围和期间一次计息计算版本','wlkqcye,xsjsdml,hkhl,wlztz','period_id|u|期间|accounting_period;policy_revision_id|u|政策版本|receivable_interest_policy_revision;salesperson_id|u|销售人员|employee;partner_id|u?|指定往来方，NULL为销售人员组合|business_partner;purpose|s|salesperson_assessment/customer_charge;revision_no|i|计算版本;input_digest|varchar(64)|来源摘要;source_watermark|j|事实水位;raw_total|numeric(24,10)|舍入前总额;rounded_total|m|舍入后总额;currency_code|varchar(3)|币种;status|s=draft|draft/calculated/reviewed/approved/reversed','period_id,salesperson_id,partner_id,purpose,revision_no','同币种日余额来源可重放；批准前无真实扣款/记账；客户计息与销售人员考核不能相互替代。')
add('receivable_interest_day','财务人事','逐日余额计息明细','计算批次的一天','wlkqcye,xsjsdml,hkhl,wlztz','run_id|u|批次|receivable_interest_run;business_date|d|日期;balance|m|当日余额;daily_rate|r|实际日利率;raw_interest|numeric(24,10)|未舍入日利息;display_interest|m|展示舍入日利息;balance_source_digest|varchar(64)|当日余额依据摘要','run_id,business_date','不以展示日金额直接代替sum_raw_then_round总额；同批日历完整性和余额来源方向在计算事务/验收校验。')
add('commission_policy_revision','财务人事','销售提成政策版本','一种销售利润/提成政策版本','productionrate,other_sellfee_catalog','code|s|规则码;revision_no|i|版本;formula_revision_id|u|确定性公式|formula_revision;turnover_rate|r|营业额提成比例;profit_threshold_per_tonne|m|每吨利润门槛;maximum_profit_rate|r|利润提成上限;minimum_draw_per_tonne|m?|每吨保底;currency_code|varchar(3)|币种;valid_from|d|生效;valid_to|d?|失效;status|s=draft|draft/released/retired','code,revision_no','明确产率基准、费用分摊、负销售和客户类别系数；公式版本验证量纲，不默认旧硬编码；政策范围及匹配优先级在发布协议确认。')
add('commission_run','财务人事','销售提成计算批次','人员期间的一次提成计算版本','other_sellfee_catalog,salaryData','period_id|u|期间|accounting_period;salesperson_id|u|人员|employee;policy_revision_id|u|政策|commission_policy_revision;interest_run_id|u?|关联余额考核批次|receivable_interest_run;revision_no|i|版本;input_digest|varchar(64)|计算来源摘要;source_watermark|j|来源水位;total_amount|m|批准口径的应计提成;currency_code|varchar(3)|币种;status|s=draft|draft/calculated/reviewed/approved/reversed','period_id,salesperson_id,revision_no','各结果分项按签认公式汇总；审批前不能生成真实工资发放；工资引入应引用同一批次且不能再次扣计息/费用。')
add('commission_line','财务人事','销售利润提成明细','一条来源结算行的利润/提成计算','xsjsdnr,other_sellfee_details','run_id|u|批次|commission_run;source_financial_line_id|u|来源结算行|financial_document_line;partner_id|u|客户|business_partner;item_id|u?|物料|item;signed_weight_kg|q|含退货符号的销售重量;revenue_amount|m|含符号收入;base_material_cost|m|材料成本;process_cost|m|加工/产率成本;carriage_fee|m|运输成本;allocated_fee|m|分摊费用;profit_amount|m|按政策计算利润;turnover_commission|m|营业额提成;profit_commission|m|利润提成;guarantee_adjustment|m|保底补差;category_factor|r|客户类别系数;calculation_snapshot|j|确定性输入与分支快照','run_id,source_financial_line_id','退货与零销量独立规则，费用分摊输入不再从可变当前资料读取；保底放在最后行仅为旧显示方式，新明确记录依据不依赖行序。')
add('commission_expense_allocation','财务人事','销售费用分摊事实','一条费用对一个提成明细的分摊','other_sellfee_details','expense_document_id|u|费用来源|expense_document;commission_line_id|u|提成明细|commission_line;allocation_basis|s|signed_weight/absolute_weight/flat;periodization|s|once/monthly/annual_twelfth;basis_value|q|实际分摊基数;allocated_amount|m|分摊金额;policy_snapshot|j|费率、范围、周期、分母和舍入快照','expense_document_id,commission_line_id','同费用同计算批次分摊合计与来源金额按周期守恒；跨批次重算保留版本，不重复摊入有效批次；signed与abs基数差异不得静默混用。')
# Amend existing table fields in the same declaration format.
new_fields={
 'operation_type':'inventory_operation_type_id|u?|库存归一工序|operation_type',
 'purchase_request_line':'requested_unit_price|q?|申请价;requested_vendor_id|u?|申请供应商|business_partner;approved_qty|q?|批准数量;approved_unit_price|q?|批准价;approved_vendor_id|u?|批准供应商|business_partner;approved_due_on|d?|批准交期;approved_by|u?|审批人|user_account;approved_at|ts?|审批时间',
 'billing_source':'source_financial_line_id|u?|来源结算或期初财务行|financial_document_line;expense_document_id|u?|来源费用|expense_document;transport_trip_id|u?|来源运输|transport_trip',
 'mold_use':'report_line_id|u?|来源报工行|production_report_line;use_kind|s|production/trial;billet_count|l?|投入棒数;billet_length_mm|q?|棒长;billet_diameter_mm|q?|棒径;life_weight_kg|q?|寿命计量重量;life_weight_basis|s|measured_output/estimated_input;life_calculation_snapshot|j?|寿命计量规则参数和版本快照',
 'wage_rule_revision':'item_id|u?|适用型材|item;spec_revision_id|u?|适用规格版本|product_spec_revision;allocation_mode|s|individual/shared/leader;priority|i=0|匹配优先级'
}
for table in model:
 for declaration in new_fields.get(table['name'],'').split(';'):
  if not declaration:continue
  parts=declaration.split('|');name,typ,desc=parts[:3];ref=parts[3] if len(parts)>3 else '';nullable=typ.endswith('?');typ=typ.rstrip('?');default='无'
  if '=' in typ:typ,default=typ.split('=',1)
  table['columns'].append(dict(name=name,type=types.get(typ,typ),nullable=nullable,default=default,description=desc,ref=ref))
 if table['name']=='billing_source':
  next(c for c in table['columns'] if c['name']=='allocated_qty')['nullable']=True
  table['rules']='发货/采购收货/委外收回/来源财务行/费用/运输六类typed来源恰好一个；源财务行不能自引，结算与开票关系禁止环；伙伴、币种、同一来源累计不得超量超额在事务验证；费用只计金额时数量为空。'
 if table['name']=='purchase_request_line':
  table['rules']+=' 申请与批准条件分开；批准时数量/价格/供应商/交期完整性按采购类别校验，审批后冻结；改批准条件需新审批版本。'
 if table['name']=='mold_use':
  table['rules']+=' 实际产出和寿命估计投入不同量；试模为事件数可重建；不能照搬旧2.7*0.7密度/修正系数而不确认单位及含义。'
 if table['name']=='wage_rule_revision':
  table['unique']=[['tenant_id','id'],['tenant_id','code','item_id','spec_revision_id','allocation_mode','revision_no']]
  table['rules']+=' 同一匹配范围同优先级的有效规则不得多义，发布事务检查区间重叠；不直接取历史最大单价。'
# Enterprise rules: common governance owns versions/scopes; typed bodies own parameters.
add('business_rule_definition','文档平台','业务规则定义','企业内一种受支持规则契约','pubdmxx','code|s|规则业务码;name|n|名称;rule_kind|s|cutting/wage/price/receivable_interest/commission/progress_allocation/approval/inventory/procurement/quality/cost/energy_allocation;engine_version|s|确定性规则引擎版本;input_schema|j|允许输入及量纲Schema;output_schema|j|结果及量纲Schema;parameter_schema|j|参数验证Schema;matching_date_basis|s|order_confirmed/order_released/event_date/payroll_period;required_review_kinds|j|平台约束下必需评审类型;status|s=active|active/inactive','code','业务可建立规则实例，不能自行修改平台允许的引擎/输入契约/必需评审以绕过基础不变量；规则定义停用不删除历史。')
add('business_rule_revision','文档平台','业务规则修订','一种规则的不可变修订','pubdmxx','definition_id|u|规则定义|business_rule_definition;revision_no|i|版本;engine_version|s|实际采用引擎版本;contract_snapshot|j|输入输出/Schema/匹配日期/必需评审的冻结契约;baseline_revision_id|u?|克隆基线版本|business_rule_revision;parameter_payload|j?|仅无专用正文的规则类型使用Schema参数;change_reason|t|变更理由;status|s=draft|draft/validated/approved/released/retired;validated_at|ts?|校验时间;approved_by|u?|业务批准人|user_account;approved_at|ts?|批准时间;released_at|ts?|发布时刻;content_digest|varchar(64)?|契约/引擎及参数正文摘要','definition_id,revision_no','五类专用参数版本必须恰好有一份相应typed正文且parameter_payload为空，由批准事务检查；基线同definition且禁止环；validated后改内容使评审失效，released内容不可编辑。')
add('business_rule_binding','文档平台','规则范围生效绑定','一个版本在一个范围的生效区间','pubdmxx','revision_id|u|规则版本|business_rule_revision;site_id|u?|工厂，NULL不限制|site;operation_type_id|u?|工序|operation_type;item_id|u?|型材|item;spec_revision_id|u?|规格|product_spec_revision;partner_id|u?|伙伴|business_partner;employee_id|u?|人员|employee;team_id|u?|班组|team;priority|i|显式匹配优先级;starts_at|ts|含起点;ends_at|ts?|不含终点;supersedes_binding_id|u?|替代旧绑定|business_rule_binding;status|s=draft|draft/active/suspended/ended;activated_by|u?|启用人|user_account;activated_at|ts?|启用时间','revision_id,site_id,operation_type_id,item_id,spec_revision_id,partner_id,employee_id,team_id,priority,starts_at','选择器NULL为不限；只激活released且全部必需review通过的版本；最高优先级同分重叠拒绝；跨行冲突由租户/定义发布锁及匹配模拟验证；暂停不改变历史版本。')
add('rule_change_review','文档平台','规则变更评审','一个修订的一次阶段评审','pubdmxx','revision_id|u|规则版本|business_rule_revision;review_no|i|评审次序;review_kind|s|schema/simulation/technical/business;content_digest|varchar(64)|所评审版本内容摘要;result|s=pending|pending/pass/fail;case_suite_version|s?|算例集版本;report_digest|varchar(64)?|输入输出/差异报告摘要;impact_summary|j|受影响范围与指标快照;reviewed_by|u?|复核人|user_account;reviewed_at|ts?|复核时间;reason|t?|结论说明','revision_id,review_no','评审绑定内容摘要和输入契约版本，修改后旧评审不能沿用；业务审批与录入职责按企业权限分离，所有必需评审而非任一PASS才允许发布。')
policy_names={'cutting_policy_revision','wage_rule_revision','price_rule_revision','receivable_interest_policy_revision','commission_policy_revision'}
for table in model:
 if table['name'] in policy_names:
  removed={'code','revision_no','valid_from','valid_to','status','priority','site_id','item_id','spec_revision_id','partner_id','operation_type_id'}
  table['columns']=[c for c in table['columns'] if c['name'] not in removed]
  table['columns'].append(dict(name='rule_revision_id',type='uuid',nullable=False,default='无',description='公共规则修订；版本/审批唯一权威',ref='business_rule_revision'))
  table['unique']=[['tenant_id','id'],['tenant_id','rule_revision_id']]
  table['indexes']=[ix for ix in table['indexes'] if not (set(ix)&removed)]
  table['rules']+=' 生命周期、版本号和范围匹配统一由business_rule_revision/binding管理；本表仅为一对一typed参数正文；跨表种类一致及恰一正文在批准事务校验。'
 if table['name']=='formula_revision':
  next(c for c in table['columns'] if c['name']=='output_uom_id')['nullable']=True
  table['columns'] += [dict(name='output_kind',type='varchar(64)',nullable=False,default='无',description='quantity/money/ratio',ref=''),dict(name='output_currency_code',type='varchar(3)',nullable=True,default='无',description='金额输出币种；不拿实物单位代替币种',ref='')]
  table['rules']+=' 输出分数量/金额/比例，所用单位或币种明确；表达式仅允许已注册运算、变量和受限确定性函数，禁止任意SQL/脚本与隐式单位换算。'
add('approval_route_node','文档平台','审批路线版本节点','一个审批规则版本的一个节点','docFileDetails','rule_revision_id|u|审批路线公共规则版本|business_rule_revision;node_no|i|节点顺序;approver_role_id|u?|审批角色|role;approver_user_id|u?|指定审批人|user_account;required_approvals|i=1|所需通过人数;condition_expression|t?|受限确定性条件表达式','rule_revision_id,node_no','角色/指定人恰好一个；required_approvals正数且不能超过匹配人数；只隶属approval类型修订；发布后节点内容不可改，条件不能执行SQL/脚本。')
for table in model:
 if table['name']=='approval_instance':
  table['columns'].append(dict(name='route_rule_revision_id',type='uuid',nullable=True,default='无',description='实际执行审批路线的公共版本；手工路线为空并记录依据',ref='business_rule_revision'))
  table['rules']+=' 受控配置审批必须引用已发布approval规则版本，实际节点按该版本实例化，历史审批不随路线配置变化。'
# v0.3: local integration/file/identity evidence; plan in document 22.
add('employee_identifier','基础','员工识别标识','一个命名空间标识绑定一个员工','sys_czy,pubygxx','employee_id|u|被识别员工|employee;namespace|s|标识命名空间;code|s|规范化识别码；不是认证秘密;identifier_kind|s|badge/barcode/external;status|s=active|active/revoked;assigned_at|ts|绑定时刻;revoked_at|ts?|撤销时刻','namespace,code','标识全时间唯一，不自动重发给另一员工；停用员工不允许用于新业务；识别不授予账号权限；旧工牌和机器白名单不能变成登录密码。')
add('document_business_link','文档平台','业务附件关联','一个文档版本对一个业务对象的一种用途','wlmz,wlPmNo,khGoodsDetails,pubygxxFiles,wlQuInfo,docFileDetails,khddml,sbRepairCata','revision_id|u|已确认文件版本|document_revision;purpose|s|product_image/drawing/cut/packing/voucher/customer_price/hr/repair/quality/order/other;item_id|u?|物料目标|item;spec_id|u?|客户规格目标|product_spec;partner_id|u?|伙伴目标|business_partner;employee_id|u?|员工目标|employee;maintenance_id|u?|维修目标|maintenance_order;nonconformance_id|u?|质量问题目标|nonconformance;sales_order_id|u?|订单目标|sales_order;linked_by|u|关联操作者|user_account;linked_at|ts|关联时刻','revision_id,purpose,item_id,spec_id,partner_id,employee_id,maintenance_id,nonconformance_id,sales_order_id','七类目标恰好一个；purpose与目标类别按许可矩阵校验；关联不授予文件读取权限，文件与业务对象双重授权；以新对象版本定位，非旧文件名约定。')
add('file_transfer','文档平台','文件上传暂存与确认','一次幂等上传请求','wlmz,wlPmNo,pubygxxFiles,docFileDetails','request_key|s|企业内上传幂等键;uploaded_by|u|上传身份|user_account;object_key|t|受控暂存对象键；非URL或真实路径;original_name|n|显示文件名;expected_sha256|s?|调用方预期摘要;verified_sha256|s?|已核验摘要;byte_size|l?|已核验字节数;expires_at|ts|未提交暂存到期;status|s=staged|staged/verified/committed/failed/expired;revision_id|u?|最终文件版本|document_revision;committed_at|ts?|确认时刻;failure_code|s?|无敏感值的失败代码','request_key','对象存储与数据库非一个事务；核验后原子发布文件版本/关联/审计及outbox，重复确认重读结果；失败孤儿暂存按审批保留策略清理，已提交对象不因暂存到期删除。')
add('scan_event','文档平台','现场扫码输入与处理记录','一次扫码请求的结果','sys_czy,produceFinishDetails,produceWorkers','request_key|s|企业内扫码幂等键;site_id|u|工厂|site;actor_id|u|登录操作者|user_account;identifier_id|u?|被识别人员标识|employee_identifier;scan_kind|s|worker/work_operation/report/document;payload_digest|s|扫码载荷摘要；不存认证口令;contract_version|s|解析契约版本;occurred_at|ts|实际扫码时刻;received_at|ts|服务接受时刻;work_operation_id|u?|目标工序|work_operation;report_id|u?|成功报工结果|production_report;revision_id|u?|扫码文档版本|document_revision;result|s=received|received/accepted/rejected;failure_code|s?|拒绝代码','request_key','工牌识别与操作者身份分离；二维码仅定位对象不授权；accepted须通过目标版本/工厂/权限验证；report类型接受必须有关联报工；统一报工幂等键防跨设备重复。')
add('data_exchange_batch','文档平台','受控文件数据交换批次','一个入站或出站请求','customersheet,khddml','request_key|s|企业内批次幂等键;direction|s|inbound/outbound;dataset_code|s|许可业务数据集代码;schema_version|s|字段契约版本;template_version|s|映射模板版本;file_revision_id|u?|输入或输出文件版本|document_revision;file_digest|s?|核验文件摘要;requested_by|u|请求身份|user_account;approved_by|u?|入站批准人|user_account;status|s=received|received/validated/approved/processing/completed/failed;requested_at|ts|请求时刻;approved_at|ts?|批准时刻;completed_at|ts?|完成时刻;source_cutoff_at|ts?|来源一致截止点;failure_code|s?|失败代码','request_key','暂存不是业务权威；入站验证/审批后以领域事务执行；批内重试与跨批业务键判重分别验证；出站按许可数据集/字段权限及固定截止点；无任意SQL导入导出。')
add('data_exchange_row','文档平台','数据交换行与验证结果','一个批次中的一行','customersheet','batch_id|u|交换批次|data_exchange_batch;line_no|i|来源行次;source_row_digest|s|行摘要;source_payload|j|必要脱敏原始输入暂存;normalized_payload|j?|契约化候选暂存；非正式事实;validation_errors|j?|字段错误代码及定位；无隐私回显;status|s=received|received/validated/rejected/committed;committed_at|ts?|领域事务提交时刻;transaction_key|s?|稳定业务事务关联键','batch_id,line_no','只有入站使用行暂存；所有关系解析成正式实体FK后才能执行；同完整业务单元的行锁定并原子提交，拒绝坏行不造成半张单据；恢复按transaction_key幂等对账，不拿摘要替代业务键。')
# Validate references and enrich constraints/indexes as explicit model objects
by={t['name']:t for t in model}
assert len(by)==len(model)
for t in model:
 names={c['name'] for c in t['columns']};assert len(names)==len(t['columns']),t['name']
 for u in t['unique']:assert set(u)<=names,(t['name'],u)
 for c in t['columns']:
  if c['ref']:assert c['ref'] in by,(t['name'],c)
 t['foreign_keys']=[]
 for c in t['columns']:
  if not c['ref']:continue
  t['foreign_keys'].append(dict(columns=[c['name']] if c['ref']=='tenant' else ['tenant_id',c['name']],target=c['ref'],target_columns=['id'] if c['ref']=='tenant' else ['tenant_id','id'],on_delete='RESTRICT',on_update='RESTRICT'))
  if c['ref']!='tenant':
   ix=['tenant_id',c['name']]
   if not any(x[:len(ix)]==ix for x in t['unique']+t['indexes']):t['indexes'].append(ix)
 t['nulls_not_distinct_uniques']=[u for u in t['unique'] if any(c['name'] in u and c['nullable'] for c in t['columns'])]
# Only row-local predicates are represented as CHECK; cross-row rules stay in rules.
explicit_checks={
 'bom_line':[(['fixed_qty','formula_revision_id'],'(fixed_qty IS NULL) <> (formula_revision_id IS NULL)','固定量与公式恰好一个'),(['fixed_qty'],'fixed_qty IS NULL OR fixed_qty > 0','固定用量正数')],
 'material_consumption':[(['quantity'],'quantity > 0','正值耗用事实')],
 'inventory_txn_line':[(['quantity_delta'],'quantity_delta <> 0','库存变化主量非零')],
 'inventory_reservation':[(['reserved_qty','fulfilled_qty'],'reserved_qty > 0 AND fulfilled_qty >= 0 AND fulfilled_qty <= reserved_qty','预留数量边界'),(['sales_order_line_id','work_operation_id'],'(sales_order_line_id IS NULL) <> (work_operation_id IS NULL)','恰好一种预留来源')],
 'journal_line':[(['debit_base','credit_base'],'debit_base >= 0 AND credit_base >= 0 AND ((debit_base > 0 AND credit_base = 0) OR (credit_base > 0 AND debit_base = 0))','借贷恰好一侧为正'),(['exchange_rate'],'exchange_rate > 0','汇率正数')],
 'financial_document':[(['net_amount','tax_amount','total_amount'],'net_amount + tax_amount = total_amount','净额加税额等于总额')],
 'inspection_result':[(['numeric_value','text_value','bool_value'],"(CASE WHEN numeric_value IS NULL THEN 0 ELSE 1 END + CASE WHEN text_value IS NULL THEN 0 ELSE 1 END + CASE WHEN bool_value IS NULL THEN 0 ELSE 1 END) <= 1",'数值文本布尔至多一个；必填与类型按检验标准和提交事务检查')]
}
explicit_checks.update({
 'business_rule_revision':[(['status','validated_at'],"status = 'draft' OR validated_at IS NOT NULL",'非草稿须已有校验时刻'),(['status','approved_by','approved_at','content_digest'],"status IN ('draft', 'validated') OR (approved_by IS NOT NULL AND approved_at IS NOT NULL AND content_digest IS NOT NULL)",'批准后须有批准主体和摘要'),(['status','released_at'],"status IN ('draft', 'validated', 'approved') OR released_at IS NOT NULL",'发布后须有发布时刻')],
 'rule_change_review':[(['result','reviewed_by','reviewed_at','report_digest'],"result = 'pending' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND report_digest IS NOT NULL)",'完成评审须有主体时间和报告摘要')],

 'approval_route_node':[(['approver_role_id','approver_user_id'],'(approver_role_id IS NULL) <> (approver_user_id IS NULL)','角色/指定人恰好一个'),(['required_approvals'],'required_approvals > 0','通过人数正数')],

 'formula_revision':[(['output_kind','output_uom_id','output_currency_code'],"(output_kind = 'quantity' AND output_uom_id IS NOT NULL AND output_currency_code IS NULL) OR (output_kind = 'money' AND output_uom_id IS NULL AND output_currency_code IS NOT NULL) OR (output_kind = 'ratio' AND output_uom_id IS NULL AND output_currency_code IS NULL)",'输出量纲类型与单位/币种互斥')],
 'business_rule_binding':[(['starts_at','ends_at'],'ends_at IS NULL OR starts_at < ends_at','生效半开区间非空')],

 'operation_group_member':[(['parent_operation_id','child_operation_id'],'parent_operation_id <> child_operation_id','工序父子不同')],
 'spec_equivalence_rule':[(['source_spec_id','target_spec_id'],'source_spec_id <> target_spec_id','不自映射')],
 'cutting_policy_revision':[(['end_trim_mm','blank_trim_mm','saw_kerf_mm','oversize_tolerance_mm','comparison_offset_mm','comparison_scale'],'end_trim_mm >= 0 AND blank_trim_mm >= 0 AND saw_kerf_mm >= 0 AND oversize_tolerance_mm >= 0 AND comparison_offset_mm >= 0 AND comparison_scale >= 0 AND comparison_scale <= 6','折算参数非负及舍入范围')],
 'quantity_conversion_result':[(['report_line_id','inventory_line_id','subcontract_receipt_id'],'(CASE WHEN report_line_id IS NULL THEN 0 ELSE 1 END + CASE WHEN inventory_line_id IS NULL THEN 0 ELSE 1 END + CASE WHEN subcontract_receipt_id IS NULL THEN 0 ELSE 1 END) = 1','来源恰好一个'),(['input_pieces','input_length_mm','target_length_mm','equivalent_pieces'],'input_pieces >= 0 AND input_length_mm > 0 AND target_length_mm > 0 AND equivalent_pieces >= 0','物理与等效量的行级边界')],
 'billing_source':[(['delivery_line_id','receipt_line_id','subcontract_receipt_id','source_financial_line_id','expense_document_id','transport_trip_id'],'(CASE WHEN delivery_line_id IS NULL THEN 0 ELSE 1 END + CASE WHEN receipt_line_id IS NULL THEN 0 ELSE 1 END + CASE WHEN subcontract_receipt_id IS NULL THEN 0 ELSE 1 END + CASE WHEN source_financial_line_id IS NULL THEN 0 ELSE 1 END + CASE WHEN expense_document_id IS NULL THEN 0 ELSE 1 END + CASE WHEN transport_trip_id IS NULL THEN 0 ELSE 1 END) = 1','六种来源恰好一个')],
 'period_close_run':[(['action','reopens_run_id'],"(action = 'close' AND reopens_run_id IS NULL) OR (action = 'reopen' AND reopens_run_id IS NOT NULL)",'反结必须指向原结账')]
})
explicit_checks.update({
 'employee_identifier':[(['assigned_at','revoked_at'],'revoked_at IS NULL OR assigned_at <= revoked_at','撤销不早于绑定'),(['status','revoked_at'],"status <> 'revoked' OR revoked_at IS NOT NULL",'已撤销须有时刻')],
 'document_business_link':[(['item_id','spec_id','partner_id','employee_id','maintenance_id','nonconformance_id','sales_order_id'],'(CASE WHEN item_id IS NULL THEN 0 ELSE 1 END + CASE WHEN spec_id IS NULL THEN 0 ELSE 1 END + CASE WHEN partner_id IS NULL THEN 0 ELSE 1 END + CASE WHEN employee_id IS NULL THEN 0 ELSE 1 END + CASE WHEN maintenance_id IS NULL THEN 0 ELSE 1 END + CASE WHEN nonconformance_id IS NULL THEN 0 ELSE 1 END + CASE WHEN sales_order_id IS NULL THEN 0 ELSE 1 END) = 1','类型化业务目标恰好一个')],
 'file_transfer':[(['byte_size'],'byte_size IS NULL OR byte_size >= 0','文件长度非负'),(['status','verified_sha256','byte_size'],"status NOT IN ('verified', 'committed') OR (verified_sha256 IS NOT NULL AND byte_size IS NOT NULL)",'核验后须有摘要与长度'),(['status','revision_id','committed_at'],"status <> 'committed' OR (revision_id IS NOT NULL AND committed_at IS NOT NULL)",'完成确认须有版本及时间')],
 'scan_event':[(['scan_kind','result','report_id'],"scan_kind <> 'report' OR result <> 'accepted' OR report_id IS NOT NULL",'成功报工扫码须关联结果'),(['scan_kind','result','identifier_id'],"scan_kind <> 'worker' OR result <> 'accepted' OR identifier_id IS NOT NULL",'成功人员扫码须有标识'),(['scan_kind','result','work_operation_id'],"scan_kind <> 'work_operation' OR result <> 'accepted' OR work_operation_id IS NOT NULL",'成功工序扫码须有对象'),(['scan_kind','result','revision_id'],"scan_kind <> 'document' OR result <> 'accepted' OR revision_id IS NOT NULL",'成功文档扫码须有版本')],
 'data_exchange_batch':[(['direction','status','approved_by','approved_at'],"direction <> 'inbound' OR status NOT IN ('approved', 'processing', 'completed') OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)",'入站执行前必须批准'),(['status','file_revision_id','file_digest','completed_at'],"status <> 'completed' OR (file_revision_id IS NOT NULL AND file_digest IS NOT NULL AND completed_at IS NOT NULL)",'完成批次须有文件证据和时间')],
 'data_exchange_row':[(['status','committed_at','transaction_key'],"status <> 'committed' OR (committed_at IS NOT NULL AND transaction_key IS NOT NULL)",'提交行关联正式事务')]
})
for t in model:
 t['check_constraints']=[dict(columns=['row_version'],expression='row_version >= 1',meaning='并发版本正数')]
 for c in t['columns']:
  if c['type'].startswith('numeric'):
   t['check_constraints'].append(dict(columns=[c['name']],expression=c['name']+" <> 'NaN'::numeric",meaning='拒绝NaN；有精度的numeric不能存Infinity'))
  if c['name'] in {'revision_no','line_no','step_no','sample_no'}:
   t['check_constraints'].append(dict(columns=[c['name']],expression=c['name']+' > 0',meaning='序号正数'))
  if re.fullmatch(r'[a-z][a-z0-9_]*(/[a-z][a-z0-9_]*)+',c['description']):
   values=c['description'].split('/')
   t['check_constraints'].append(dict(columns=[c['name']],expression=c['name']+' IN ('+', '.join("'"+v+"'" for v in values)+')',meaning='受限状态或类别值'))
 for start,end,op in [('starts_at','ends_at','<'),('valid_from','valid_to','<=')]:
  if {start,end}<={c['name'] for c in t['columns']}:
   t['check_constraints'].append(dict(columns=[start,end],expression=start+' '+op+' '+end,meaning='时间区间；可空终点不限制无期限'))
 for cols,expr,meaning in explicit_checks.get(t['name'],[]):
  t['check_constraints'].append(dict(columns=cols,expression=expr,meaning=meaning))
 t['partial_unique_indexes']=[]
 if t['name']=='inventory_valuation_entry':
  t['partial_unique_indexes']=[dict(columns=['tenant_id','inventory_txn_line_id'],predicate='is_effective = true',predicate_columns=['is_effective'],meaning='每条数量分录至多一个生效计价版本')]
# output structure schema plus dictionaries
payload=dict(design_version='0.3',date='2026-10-10',status='详细候选模型；未冻结、未执行DDL',database='PostgreSQL 18 candidate',global_rules_document='03-统一数据规范与事务规则.md',tables=model)
(out/'model.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2))
with (out/'新模型字段字典.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['domain','table','column','type','nullable','default','description','reference','status'])
 for t in model:
  for c in t['columns']:w.writerow([t['domain'],t['name'],c['name'],c['type'],c['nullable'],c['default'],c['description'],c['ref'],t['status']])
sections={'基础':'04-企业身份与主数据字段设计.md','生产':'05-订单工艺排产生产字段设计.md','库存质量':'06-库存质量模具字段设计.md','供应销售':'07-采购委外销售物流字段设计.md','财务人事':'08-财务成本人事工资字段设计.md','设备能源':'09-设备维修能源字段设计.md','文档平台':'10-文档审批平台字段设计.md'}
for dom,file in sections.items():
 lines=[f'# {dom}库表字段详细设计','', '版本：v0.3；2026-10-10。详细候选模型，未冻结、未建库。全部字段含公共字段逐表展开。公共规则见 [统一规范](03-统一数据规范与事务规则.md)。','', '类型 `numeric(20,6)` 为主数量/重量/长度及单位成本候选精度，`numeric(20,4)` 为计算金额；法定票面金额按币种精度量化。金额、单位、日期含义仍需业务样例确认。','']
 for t in model:
  if t['domain']!=dom:continue
  lines += [f"## {t['name']} · {t['title']}",'',f"粒度：{t['grain']}。旧表线索：{', '.join(t['legacy_tables']) or '新增能力'}。",'', '| 字段 | 类型 | 可空 | 默认/维护 | 含义 | 引用目标 |','|---|---|---|---|---|---|']
  for c in t['columns']:lines.append('| '+' | '.join([c['name'],c['type'],'是' if c['nullable'] else '否',c['default'],c['description'],c['ref'] or '—'])+' |')
  lines += ['',f"主键：({','.join(t['primary_key'])})。",f"唯一约束：{'；'.join('('+','.join(u)+')' for u in t['unique']) or '仅技术主键'}。"]
  if t['nulls_not_distinct_uniques']:lines.append('可空唯一组合采用 NULLS NOT DISTINCT：'+'；'.join(','.join(u) for u in t['nulls_not_distinct_uniques'])+'。')
  lines += ["行级CHECK："+'；'.join(k['expression']+'（'+k['meaning']+'）' for k in t['check_constraints'])+'。',"局部唯一索引："+('；'.join('('+','.join(k['columns'])+') WHERE '+k['predicate'] for k in t['partial_unique_indexes']) or '无')+'。']
  lines += [f"外键：{'；'.join('('+','.join(f['columns'])+') → '+f['target']+'('+','.join(f['target_columns'])+')' for f in t['foreign_keys']) or '无'}；删除/更新均 RESTRICT。",f"候选B-tree索引：{'；'.join('('+','.join(i)+')' for i in t['indexes']) or '主键和唯一约束索引即可作为起点'}。实现前按执行计划合并重叠索引。",f"业务约束：{t['rules']}",'']
 (out/file).write_text('\n'.join(lines))
# old table mapping exact coverage with conservative domain fallback
legacy=rd('tables.csv');legacy_cols=rd('columns.csv')
legacy_names={x['table_name'] for x in legacy}
direct=collections.defaultdict(list)
for t in model:
 for n in t['legacy_tables']:
  if n in legacy_names:direct[n].append(t['name'])
rows=[]
for t in legacy:
 n=t['table_name']; targets=direct[n]; disposition='业务覆盖候选；新库独立设计，无物理关联';basis='新设计与旧字段/对象名线索';confidence='候选，业务规则未完整验证'
 if n=='sysdiagrams':disposition='开发工具对象，新产品不需要照建';targets=[]
 elif n.startswith('temp'):disposition='历史中间/临时对象；先确认是否存有不可重建业务事实';confidence='待业务确认，不得直接删除/忽略'
 elif not targets:
  disposition='待补充语义和归属；暂列规则待确认，不设计旧库运行依赖';basis='名称不足以确定转换，不猜测'
 rows.append(dict(legacy_table=n,row_count=t['row_count'],target_tables=','.join(targets),disposition=disposition,basis=basis,confidence=confidence))
with (out/'旧表去向台账-183表.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
# key mappings exact old columns
specs=[
('khddml','wfddbh','sales_order','order_no','旧内部号，保留原串，不转整数'),
('khddml','khddbh','sales_order','customer_order_no','客户号含义需界面核对'),
('khddml','khdm','sales_order','customer_id','business_partner旧码用于业务定位；新系统独立UUID'),
('khddml','dhsj','sales_order','ordered_on','date保持业务日期'),
('khddml','jhsj','sales_order','due_on','date保持日期'),
('khddnr','cx','sales_order_line','line_no','与wfddbh联合定位'),
('khddnr','cpdm','sales_order_line','item_id','产品码映射'),
('khddnr','pmno','sales_order_line','spec_revision_id','先核对pmNO业务语义，不能直接当批次'),
('khddnr','dhsl','sales_order_line','ordered_qty','float转decimal前确认主单位/舍入'),
('khddnr','hssl','sales_order_line','ordered_pieces','数量是否整数支数待确认，不可强截断'),
('khddnr','dhjg','sales_order_line','unit_price','价税/计价单位确认'),
('wlmz','wlxh','item','code','保留原型号码'),
('wlmz','wlmc','item','name','按源编码正确解码Unicode'),
('wlmz','mz','product_spec_revision','linear_mass_kg_m','推定米重，单位仍待确认'),
('wlmz','productWeight','product_spec_revision','piece_mass_kg','MS_Description=支重，kg单位待确认'),
('wlPmNo','pmNO','product_spec','code','复合旧键含wlxh，不能仅pmNO合并'),
('wlPmNo','khdm','product_spec','customer_id','客户映射'),
('wlPmNo','fixLength','product_spec_revision','length_mm','原长度单位待确认，禁止默认直接mm'),
('wlPmNo','surThickness','product_spec_revision','coating_um','文本解析与单位确认，失败隔离'),
('produceRoadMap','gycx','route_step','step_no','同wlxh/pmno组合版本化'),
('produceRoadMap','gydm','route_step','operation_type_id','工序码映射'),
('produceRoadMap','yieldRate','route_step','yield_ratio','原百分制/比例制需核对'),
('produceBom','fixQuantity','bom_line','fixed_qty','与QuantityFormula XOR保留'),
('produceBom','QuantityFormula','formula_revision','expression','重新解析为受限表达式，不直接eval'),
('produceFinishDetails','flowVouId','production_report','report_no','与行次/日期核对全局唯一域'),
('produceFinishDetails','flowVouCx','production_report_line','line_no','保留旧复合键'),
('produceFinishDetails','finishDate','production_report','business_date','不补伪造事件时间'),
('produceFinishDetails','ph','material_lot','lot_no','批次粒度需核对，重复不能直接合并'),
('produceFinishDetails','stoveNO','material_lot','heat_no','炉号不等于lotNo'),
('produceFinishDetails','quantity','production_report_line','output_qty','float转数值，确定原单位'),
('produceFinishDetails','weight','production_report_line','weight_kg','重量单位待确认'),
('produceFinishDetails','qaState','production_report_line','quality_status','已有注释0合格/1不良/2报废/3待定；确认NULL/其他码'),
('produceFinishDetails','factMz','production_report_line','linear_mass_kg_m','实际米重含义/量纲待核对，不能解释为膜厚'),
('produceFinishDetails','workers','labor_entry','employee_id','文本列表不直接转换；优先produceWorkers'),
('produceWorkers','workerCode','labor_entry','employee_id','员工码映射'),
('produceWorkers','startTime','labor_entry','starts_at','原datetime按工厂时区解释'),
('produceWorkers','endTime','labor_entry','ends_at','跨日与缺失单独核对'),
('produceWorkers','factTotalWorkMin','labor_entry','actual_minutes','注释为员工当天工作时间，粒度不一致须重构，非机械复制'),
('produceWorkers','totalWorkMin','labor_entry','allocated_minutes','注释为被带线时间，不等于统一分摊值，待工资规则核对'),
('qaItemRecorder','dataValue','inspection_result','numeric_value','decimal直接保精度'),
('qaItemRecorder','strValue','inspection_result','text_value','数值文本互斥待数据分布核查'),
('qaItemRecorder','qaDate','inspection','inspected_at','按工厂时区'),
('pubygxx','ygdm','employee','code','账号/员工身份分离'),
('pubygxx','ygxm','employee','name','Unicode处理'),
('sys_czy','workerid','user_account','employee_id','员工映射，不是数据库登录'),
('sys_czy','userid','user_account','login_name','旧账号冲突/归一化需核对'),
('xsfhdnr','fhsl','delivery_line','quantity','确认实发口径与发货计划差异'),
('xsfhdnr','hssl','delivery_line','piece_count','确认整数/计量单位'),
('clrkdnr','ph','material_lot','external_lot_no','原批号含义需核对内部与外部'),
('energyMeterRecorder','meterNumber','energy_reading','cumulative_value','示数不是直接耗能，核对倍率/清零'),
('wlkqcye','zmye','financial_document','total_amount','往来期初余额；严禁转库存'),
('wlGyStore','quantity','inventory_balance','quantity','只能用于业务库存对账口径，无法从余额还原全部库存流水'),
('hkhl','accType','financial_document','direction','注释0应收1应付；与billCancel不同！'),
('billCancel','accType','financial_document','direction','注释0应付1应收；逐源表规则映射'),
('salaryData','sa1','payroll_line','amount','仅示例；sa1..sa31项目名必须补salaryCatalog口径'),
('docFileDetails','docFlowId','document_revision','document_id','原文档码映射与实际文件核对')]
# only verified existing columns, unknown source candidate explicitly separate
colset={(x['table_name'],x['column_name']) for x in legacy_cols}
maprows=[]
for a,b,c,d,e in specs:
 if (a,b) not in colset:continue
 assert c in by and d in {x['name'] for x in by[c]['columns']}
 maprows.append(dict(source_table=a,source_column=b,target_table=c,target_column=d,transformation=e,status='业务语义对照，非迁移方案；语义/单位需确认'))
with (out/'关键字段业务语义对照.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(maprows[0]));w.writeheader();w.writerows(maprows)
# process register, no fabricated source coverage
with (out/'旧过程审查台账-153项.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['procedure','source_definition_available','review_action'])
 for p in rd('procedures.csv'):
  n=p['proc_name'];w.writerow([n,'完整定义已提供于源码导出；见179对象审查台账','静态线索已提取，重点规则人工审查；仍需调用方/算例与业务验收'])
# source metadata manifest no secret documents
manifest=[]
for n in ['tables.csv','columns.csv','primary_keys.csv','foreign_keys.csv','foreign_key_actions.csv','indexes.csv','index_columns.csv','views.csv','procedures.csv','functions.csv','extended_properties.csv','default_constraints.csv','check_constraints.csv','unique_constraints.csv','databases.csv','master_xdYearDatabase.csv','cmp/summary.csv','cmp/differences.csv','cmp/edit_ygxx_xd2025.sql','cmp/edit_ygxx_test.sql']:
 b=(src/n).read_bytes();manifest.append(dict(path='旭德MES解析/MES数据库解析/数据导出/'+n,bytes=len(b),sha256=hashlib.sha256(b).hexdigest()))
(out/'来源证据清单.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(out/'模型统计.json').write_text(json.dumps(dict(tables=len(model),columns=sum(len(t['columns']) for t in model),domains=dict(collections.Counter(t['domain'] for t in model)),legacy_tables=len(legacy),candidate_target_mapped=sum(bool(r['target_tables']) for r in rows),pending_or_special=sum(not bool(r['target_tables']) for r in rows),key_column_mappings=len(maprows)),ensure_ascii=False,indent=2))
print((out/'模型统计.json').read_text())
