# coding: utf-8
from pathlib import Path
import json,hashlib,copy
from jsonschema import Draft202012Validator
r=Path.cwd();o=Path(__file__).resolve().parent;u=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查'); q=Path('docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/08-接受报价首次来源确认');av='AV458-7ed712f1e937cfca8766'
def read(p):return json.loads((r/p).read_text())
def sha(p):return hashlib.sha256((r/p).read_bytes()).hexdigest()
def at(v,p):
 for k in p.split('/')[1:]:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 return v
nodes=[];pins={}
def take(p,pointer=''):
 p=Path(p);pins[str(p)]=sha(p);x=read(p);x=at(x,pointer) if pointer else x;nodes.append(dict(path=str(p),sha256=pins[str(p)],pointer=pointer,value=x));return x
def textpin(p):p=Path(p);pins[str(p)]=sha(p)
selpath=u/'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';sel=take(selpath,'/entries/214');base=read(selpath)['base515'];take(base['path'],'/entries/214');over=take(base['path'],'/overrides/0');shared=take(over['selectedDetailedDesign']['path'],over['selectedDetailedDesign']['pointer'])
bp=u/'financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json';B=take(bp,'/$defs/B-'+av);R=take(bp,'/$defs/R-'+av)
mp=u/'financeNative512/P1-结算票据日息精确来源/19准确原身份159来源与七治理消费映射512.json';unit=take(mp,'/units/0')
sp=u/'financeNative512/P1-结算票据日息精确来源/159准确类型来源阶段与七治理自包含.bundle.schema.json';defs=read(sp)['$defs']; ws=take(sp,'/$defs/write-set-'+av);used=take(sp,'/$defs/used-'+av)
for k in ['native-','capture-','final-capture-','history-','conditional-','root_plan-','final_recheck-']:take(sp,'/$defs/'+k+av)
wp=u/'financeJoint513/P1-结算票据日息写者协议/19准确命令内部写者与事务协议.json';protocol=take(wp,'/protocols/0');binding=take(wp,'/protocols/1');w=read(wp);edges=[(i,x) for i,x in enumerate(w['writerTableEdges']) if x['writerAV']==av]
for i,x in edges:take(wp,'/writerTableEdges/'+str(i))
take(wp,'/common');producer=protocol['internalProducer']['source'];take(producer['path'],producer['pointer'])
addp=u/'financeJoint513/P1-结算票据日息写者协议/同命令基础写集与源日期内核职责.json';add=take(addp,'/conditionalPhysicalWriteAdditions/0');take(u/'financeRoles514/P1-结算票据日息端云岗位/19入口五角色事件岗位准确目录514.json','/entries/0')
root=protocol['publicV3Entry'];take(root['path'],root['pointer'])
take(u/'domainReview516/主代理集中合并/三组必要字段来源及协议差异516.json')
model=Path('docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json');m=read(model);tables={}
for i,t in enumerate(m['tables']):
 if t['name'] in ['billing_acceptance_allocation','quote_acceptance_billing_capacity','billing_source','billing_price_snapshot']:
  tables[t['name']]=take(model,'/tables/'+str(i))
for name in ['首次内联与后绑定边界.md','Q5-P1601-AQ-WRITESET-001.md','首次确认准确来源写者岗位回读.json','confirmSources完整原定义.json']:textpin(q/name)
for glob in ['114-*','115-*','510-*','512-*','513-*','514-*']:
 for p in (r/'docs/system/新MES系统设计').glob(glob):textpin(p.relative_to(r))
before=copy.deepcopy(pins);(o/'02-审前来源pin.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');(o/'03-精确原节点摘录.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n')
checks=[]
def ck(name,b,detail=None):checks.append(dict(name=name,status='pass' if b else 'fail',detail=detail))
ck('当前516准确身份承继515214',sel['commandCode']=='settlement.confirmSources' and sel['actionVariantKey']==av and sel['unitKey']==unit['unitKey'])
ck('515采用514准确节点',over['selectedDetailedDesign']['pointer']=='/entries/0' and shared['actionVariantKey']==av)
archive=read(q/'confirmSources完整原定义.json');ck('交稿原B/R逐值等于510实际定义',archive['B']==B and archive['R']==R)
ck('512具名pricing谓词含全allocation与release','全allocation及release' in unit['predicateSteps'][2]['statement'])
ck('512已具accepted conditional三表',all(any(':'+t+':conditional' in s for s in unit['predicateIds']) for t in ['quote_order_acceptance','quote_acceptance_price_snapshot','quote_acceptance_billing_capacity']))
ck('512已具allocation/release历史',all(any(':'+t+':history' in s for s in unit['predicateIds']) for t in ['billing_acceptance_allocation','billing_acceptance_release']))
ck('513已经规定首次capacity沿真实acceptance祖先','首次沿真实acceptance祖先' in protocol['realRootsAndStrongestMode'])
ck('513capacity实际FOR UPDATE已列',any(x['table']=='quote_acceptance_billing_capacity' and x['defaultMode']=='FOR UPDATE' for x in protocol['rootModeRules']))
ck('512actualWriteSet原六表封闭',len(ws['properties'])==6 and ws['additionalProperties'] is False and ws['required']==list(ws['properties']))
ck('Used精确引用原六表写集',used['properties']['actualWriteSet']['$ref']=='#/$defs/write-set-'+av)
basewrite={k:[] for k in ws['properties']};validate=Draft202012Validator(ws);ck('原六表空投影仅形状可过',validate.is_valid(basewrite),'not committed facts')
for name in ['billing_acceptance_allocation','quote_acceptance_billing_capacity']:
 z=copy.deepcopy(basewrite);z[name]=[];errors=[e.message for e in validate.iter_errors(z)];ck('不能直接塞新字段进原封闭写集 '+name,any('Additional properties' in e for e in errors),errors)
ck('513条件补充实际只有原债估值两表',{x['table'] for x in protocol['conditionalWriteSetAdditions']}=={'debt_valuation_snapshot','debt_valuation_evidence'})
ck('同命令基础补充也只估值两表',add['additions']==protocol['conditionalWriteSetAdditions'])
ck('513W01 physical及writerEdges均无接受两表',all(t not in {x['table'] for x in protocol['physicalWriteSet']}|{x['table'] for i,x in edges} for t in ['billing_acceptance_allocation','quote_acceptance_billing_capacity']))
ck('后绑定W02确有接受两表不能冒W01',all(t in {x['table'] for x in binding['physicalWriteSet']} for t in ['billing_acceptance_allocation','quote_acceptance_billing_capacity']) and binding['commandCode']=='settlement.bindAcceptanceProvenance')
source=B['properties']['payload']['properties']['sources']['items'];sv=Draft202012Validator(source);id='a1320000-0000-4000-8000-000000000001';good=dict(sourceLine=dict(id=id,expectedVersion='1'),sourceKind='delivery',expectedCurrencyCode='CNY',expectedTaxRate='0',billingMode='quantity',settledQuantity=dict(value='1',uomId=id),sourceRowKey='a',sourceMeasureKind='quantity',sourceQuantity=dict(value='1',uomId=id),pricingOrigin='accepted_quote',acceptanceBindings=[dict(acceptance=dict(id=id,expectedVersion='1'),acceptanceSnapshotId=id,capacityExpectedVersion='1',targetKind='order',quantity=dict(value='1',uomId=id))])
ck('accepted_quote真实order参数形状正控',sv.is_valid(good))
for label,edit in [('空bindings',lambda x:x.update(acceptanceBindings=[])),('缺bindings',lambda x:x.pop('acceptanceBindings')),('夹orderLineId',lambda x:x.update(orderLineId=id)),('夹policy',lambda x:x.update(pricePolicyRevisionId=id))]:
 z=copy.deepcopy(good);edit(z);ck('原B非法分支拒绝 '+label,not sv.is_valid(z))
payload=B['properties']['payload'];directionGate=payload['allOf'][0];gv=Draft202012Validator(directionGate)
ck('accepted_quote整B payable被拒',not gv.is_valid(dict(direction='payable',sources=[good])))
ck('accepted_quote整B receivable可保',gv.is_valid(dict(direction='receivable',sources=[good])))
ck('R.sourceAllocationIds与acceptanceAllocationIds独立字段','sourceAllocationIds' in R['properties'] and 'acceptanceAllocationIds' in R['properties']['priceSourceMappings']['items']['properties'])
ck('R接受桥数组结构可空不替代业务覆盖','minItems' not in R['properties']['priceSourceMappings']['items']['properties']['acceptanceAllocationIds'])
cap=tables['quote_acceptance_billing_capacity'];alloc=tables['billing_acceptance_allocation'];ck('capacity按snapshot天然唯一',['tenant_id','acceptance_snapshot_id'] in cap['unique'])
ck('allocation真实capacity同snapshot复合FK',any(f['columns']==['tenant_id','acceptance_snapshot_id','capacity_id'] and f['target']=='quote_acceptance_billing_capacity' for f in alloc['foreign_keys']))
ck('allocation真实bill-line与snapshot同父FK',any(f['columns']==['tenant_id','billing_financial_line_id','bill_price_snapshot_id'] for f in alloc['foreign_keys']))
ck('service必须同既有金融行不许再造新债',any('accepted_financial_line_id=billing_financial_line_id' in x['expression'] for x in alloc['check_constraints']))
after={p:sha(p) for p in before};ck('全输入审前审后稳定',before==after)
res=dict(scope='read-only exact selected source/write-set delta; no Q5 implementation or browser acceptance',checks=checks,total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),pinCount=len(before),after=after,businessGap='P1-W01 accepted_quote actual protected write/Used/producer exact-edge supplementation needed; existing source predicates and roots are present',wholeRepositoryAbsenceClaimed=False,writerAuthorized=False)
(o/'04-有限核查与审后pin.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed','pinCount']}));assert not res['failed']
