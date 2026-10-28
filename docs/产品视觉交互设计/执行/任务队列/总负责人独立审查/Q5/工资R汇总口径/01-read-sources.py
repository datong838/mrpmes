from pathlib import Path
import json,hashlib,csv,io
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;pins={};nodes=[]
def load(p):
 p=Path(p);p=p if p.is_absolute()else R/p;raw=p.read_bytes();pins[str(p.relative_to(R))]=hashlib.sha256(raw).hexdigest();return json.loads(raw)
def at(v,p):
 for k in p.split('/')[1:]if p else[]:v=v[int(k)]if isinstance(v,list)else v[k.replace('~1','/').replace('~0','~')]
 return v
selpath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';sel=load(selpath);base=load(sel['base515']['path']);e=sel['entries'][258];assert e['commandCode']=='payroll.calculateDraft';be=at(base,e['inheritFrom']['pointer']);ov=at(base,be['localOverridePointer']);dp=ov['selectedDetailedDesign'];det=at(load(dp['path']),dp['pointer']);assert det['commandCode']==e['commandCode'];nodes.extend([{'kind':'current516-selection','path':selpath,'pointer':'/entries/258','node':e},{'kind':'515-inherited-selection','path':sel['base515']['path'],'pointer':e['inheritFrom']['pointer'],'node':be},{'kind':'515-override','path':sel['base515']['path'],'pointer':be['localOverridePointer'],'node':ov},{'kind':'selected-detail','pin':dp,'node':det}])
# Direct exact selected actualResponse pin, not a name-based candidate guess.
p=det.get('pins',{}).get('actualResponse');assert p,p
resp=at(load(p['path']),p['pointer']);assert pins[p['path']]==p['sha256'];assert resp['properties']['commandCode']['const']=='payroll.calculateDraft';assert resp['properties']['result']['properties']['totalAmount']['description']=='分项汇总；有符号原币金额numeric(20,4)';nodes.append({'kind':'selected-native-response','pin':p,'node':resp})
B=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/01-工资完整来源与草算原包'
for name in ['R分项汇总与净额边界.md','已核读源与实施边界.md']:
 p=B/name;raw=p.read_bytes();pins[str(p.relative_to(R))]=hashlib.sha256(raw).hexdigest();nodes.append({'kind':'module-proposal-not-root-adoption','path':str(p.relative_to(R)),'text':raw.decode()})
for name in ['347-U24D3工资计算与AI价格快照嵌套语义设计.md','378-U24D2工资付款五操作模型115来源用途联动与规则绑定设计.md','343-U24D2资金薪资经营AI计量字段关系与预算设计.md']:
 p=R/'docs/system/新MES系统设计'/name;raw=p.read_bytes();pins[str(p.relative_to(R))]=hashlib.sha256(raw).hexdigest();nodes.append({'kind':'full-source-prose','path':str(p.relative_to(R)),'text':raw.decode()})
for name in ['payroll-calculation.schema.json','十八项工资与AI语义解析守卫.csv','二十项工资AI精确反例.csv']:
 p=R/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/nested347'/name;raw=p.read_bytes();pins[str(p.relative_to(R))]=hashlib.sha256(raw).hexdigest();content=json.loads(raw)if name.endswith('.json')else list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))));nodes.append({'kind':'exact-nested-and-guards','path':str(p.relative_to(R)),'node':content})
mp='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=load(mp);assert pins[mp]=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
for i in [96,670,671,672]:nodes.append({'kind':'exact-model-node','path':mp,'pointer':'/tables/'+str(i),'node':m['tables'][i]})
end={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in pins};assert end==pins;(O/'实际所读节点.json').open('x').write(json.dumps(nodes,ensure_ascii=False,indent=2));(O/'源pin.json').open('x').write(json.dumps({'start':pins,'end':end,'stable':True,'scope':'bounded semantic source reading; no runtime payroll or whole-model copy'},ensure_ascii=False,indent=2));print('sources',len(pins),'nodes',len(nodes))
