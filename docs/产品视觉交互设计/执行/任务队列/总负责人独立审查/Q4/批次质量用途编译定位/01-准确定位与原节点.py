# coding: utf-8
from pathlib import Path
import json,hashlib
r=Path.cwd();o=Path(__file__).resolve().parent;u=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查');a=u/'supply467';av='AV458-f01b7b7be03732549143';pins={};nodes=[];checks=[]
def load(p):return json.loads((r/p).read_text())
def sha(p):return hashlib.sha256((r/p).read_bytes()).hexdigest()
def at(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k]
 return x
def take(p,ptr=''):
 p=str(p);pins[p]=sha(p);x=at(load(p),ptr) if ptr else load(p);nodes.append(dict(path=p,pointer=ptr,sha256=pins[p],value=x));return x
def text(p):pins[str(p)]=sha(p);return (r/p).read_text()
def ck(n,v):checks.append(dict(name=n,status='pass' if v else 'fail'))
mem=take(Path('docs/project-memory/10-当前设计状态.json'));selp=u/'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';sel=take(selp,'/entries/163');base=load(selp)['base515'];entry=take(base['path'],'/entries/163');globalbase=load(base['path'])['baseGlobalSelection'];glob=take(globalbase['path'],'/entries/163')
cat=take(a/'十一业务精确类型候选目录467.json','/entries/4');row=take(a/'610领域单元含十一公开物料准确结果目录467.json','/rows/163')
for role,v in row['fiveSchemaRoles'].items():take(v['path'])
b=take(a/('contracts/business.'+av+'.schema.json'));inp=take(a/'contracts/original.c8dd7e7b8f02f045ed41.schema.json');q=take(a/'contracts/original.8baf5294f51aca58fa5c.schema.json');plan=take(a/'contracts/quality.consumer.plan.schema.json');g=take(a/'七治理生产者精确类型来源及无环阶段绑定467.json')
for v in g['roles']:take(v['schema']['path'])
program=take(u/'conversion497/独立转换实测原比例反向实收资格与双量纲对账统一程序.json');physical=take(u/'physical485/实物去重零根采集比较与历史冻结消费程序.json');proc477=take(u/'protocol477/二十一完整五角色来源守卫及原键目录477.json');take(proc477['adoptedProducer']['path'])
manual=text(a/'公开转换七动作与完整辅料四动作148采用详细方案.md');text(Path('docs/system/新MES系统设计/485-普通质量实物选择采集比较跨域整组接续设计.md'));text(u/'protocol477/二十一采购完整接口来源事务导入与岗位联合采用设计.md');issue=text(Path('docs/产品视觉交互设计/执行/任务队列/Q4/P13.04/recordBatch质量用途份额待核.md'))
ck('准确516entry163身份',sel['actionVariantKey']==av and sel['unitKey']=='UNIT515-2788bea0a9deb46d28243005');ck('515163与467163一致',entry['actionVariantKey']==glob['actionVariantKey']==row['actionVariantKey']==av);ck('producer具名固定程序',row['protocolProgram']=='public-conversion-complete-auxiliary148.467.1')
ck('原input clientInputKey独立字段','clientInputKey' in inp['properties'] and 'sourceClientKey' not in inp['properties']);ck('原双量纲字段完整',{'nativeQuantity','nativeUomId','balanceQuantity','balanceUomId','measurement'}==set(q['properties']));ck('原qualityIntent两selection键',all('sourceClientKey' in b['properties']['qualityIntent']['properties'][k]['items']['properties'] for k in ['scopeSelections','normalSelections']))
ck('consumer计划三量明确',all(k in plan['required'] for k in ['actualNative','scopeNative','ordinaryNative']));ck('supplier_added例外三量零',plan['allOf'][2]['then']['properties']['purpose']['const']=='reference_only' and all(plan['allOf'][2]['then']['properties'][k]['pattern'].startswith('^0') for k in ['actualNative','scopeNative','ordinaryNative']));ck('详细原文声明公司三量关系','actual=scope+ordinary' in manual);ck('原文保留不是实耗','预留不是实际已耗' in manual)
ck('七治理不准caller自选producer',len(g['roles'])==7 and all(v['missingBindingOrIssuerDenies'] and not v['callerMayChooseSchemaOrProducer'] for v in g['roles']));ck('477该21条无recordBatch覆写',not any(v.get('actionVariantKey')==av for v in proc477['entries']))
before=dict(pins);(o/'02-来源全文pin.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');(o/'03-准确原节点.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n')
# Preserve read full text with exact line evidence, without searching unrelated directories.
extract=[]
for p in pins:
 if p.endswith('.md'):
  lines=(r/p).read_text().splitlines();extract.append(dict(path=p,sha256=pins[p],lines=[dict(line=i+1,text=v) for i,v in enumerate(lines) if any(k in v for k in ['recordBatch','sourceClientKey','actual=','实际首次','预留','native','selectedNativeQuantity'])]))
(o/'04-正文准确定位行.json').write_text(json.dumps(extract,ensure_ascii=False,indent=2)+'\n')
after={p:sha(p) for p in before};ck('全部来源前后稳定',before==after);(o/'05-有限定位结果与末pin.json').write_text(json.dumps(dict(checks=checks,total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),after=after,fullRepositoryAbsenceClaimed=False,sourceComplete=False,localAdapterAdopted=False),ensure_ascii=False,indent=2)+'\n');print(len(checks),[x for x in checks if x['status']=='fail'])
