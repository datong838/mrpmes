from pathlib import Path
import json,hashlib
root=Path.cwd();p=root/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.04/炉次完整来源';out=root/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q4/炉次来源与数量adapter首阶段';cases=[]
def ok(n,v):
 assert v,n
 cases.append({'name':n,'result':'pass'})
def read(n):return json.loads((p/n).read_text())
b=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/supply467/contracts/business.AV458-f01b7b7be03732549143.schema.json');x=json.loads(b.read_text());c=json.loads((b.parent/'quality.consumer.plan.schema.json').read_text());nodes=[{'path':str(b),'pointer':'','node':x},{'path':str(b.parent/'quality.consumer.plan.schema.json'),'pointer':'','node':c}]
ok('原B封闭11字段及qualityIntent五字段',len(x['required'])==11 and x['additionalProperties'] is False and len(x['properties']['qualityIntent']['required'])==5)
ok('consumer准确十二必需字段，不能用mapping替代',len(c['required'])==12)
ok('policyRevisionId原type UUID不容NULL',x['properties']['policyRevisionId']['type']=='string' and x['properties']['qualityIntent']['properties']['policyRevisionId']['type']=='string')
a=read('实际01-F1完整字段与本地登记.json');d=read('实际03等值小数字面保留.json');e=read('实际04改量不重签原证.json');partial=read('实际05缺页保NULL与旧输入.json');restore=read('实际07恢复原源与相同原证.json');f2=read('实际08-F2竞争前.json');comp=read('实际09-F2新增竞争后.json');back=read('实际10切回F1保小数字面.json');latest=read('实际17接local规则首阶段.json')
for r in a['sourceRegistry']:
 raw=json.dumps(r['definition'],ensure_ascii=False,sort_keys=True,separators=(',',':')).encode();ok('实际浏览器本地Schema字节SHA '+r['role'],hashlib.sha256(raw).hexdigest()==r['schemaDigest'])
raw=(p/'实际02-F1-A20原字节.json.txt').read_text().strip();ok('实际浏览器量测原字节SHA',hashlib.sha256(raw.encode()).hexdigest()==a['bodyCandidate']['inputs'][0]['quantity']['measurement']['sha256'])
ok('实际20.000000保留且来源核通过',d['bodyCandidate']['inputs'][0]['quantity']['nativeQuantity']=='20.000000' and d['checked']['state']=='origin_and_quantity_checked')
ok('实际21拒且仍同一原量测引用',e['checked']['state']=='blocked' and e['bodyCandidate']['inputs'][0]['quantity']['measurement']==d['bodyCandidate']['inputs'][0]['quantity']['measurement'])
ok('实际缺页预算NULL保原输入',partial['checked']['state']=='unknown' and partial['bodyCandidate']==d['bodyCandidate'] and partial['sourceReservations'] is None)
ok('实际恢复同一个原引用与输入',restore['bodyCandidate']['inputs'][0]['quantity']['measurement']==a['bodyCandidate']['inputs'][0]['quantity']['measurement'])
ok('实际F2余14/请求13；竞争后余12拒13',f2['checked']['state']=='origin_and_quantity_checked' and any(g['remaining']['native']=='14' for g in f2['checked']['groups']) and comp['checked']['state']=='blocked' and any(g['remaining']['native']=='12' for g in comp['checked']['groups']))
ok('切回F1保20.000000',back['bodyCandidate']['inputs'][0]['quantity']['nativeQuantity']=='20.000000')
ok('最新归档planNULL/非准入/必填政策仍NULL',latest['qualityDraft']['consumerPlan'] is None and latest['writeAdmission'] is False and latest['bodyCandidate']['policyRevisionId'] is None)
rev=read('实际14独立负例不能恢复旧issuer.json');ok('归档issuer恢复ready仍不出正文',rev['revokedDocPreCount']==0 and rev['afterRevokedReturnCount']==0)
(out/'准确原节点.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2));(out/'准确节点与归档浏览器独立首证.json').write_text(json.dumps({'result':'pass','scope':'归档DOM JSON/原字节校验，未重新浏览器实办；不算独立source/adapter模型组数，不冒完整Schema编译','cases':cases},ensure_ascii=False,indent=2));print('pass',len(cases))
