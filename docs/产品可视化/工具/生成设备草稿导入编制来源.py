# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,argparse,re
V=Path(__file__).resolve().parents[1];R=V.parents[1];P='docs/产品可视化/原型/';S='docs/system/新MES系统设计/';X=S+'全波次设计附件/U25整轮审查/';N=0
OUT=V/'原型/src/equipment-import-mapping-pins.json';EV=V/'核查/设备草稿导入编制来源.json';TARGET='UNIT515-0de5a7e5e187416611ac917a';AV='AV460-c271f038751ec84fc413'
def need(x,m):
 global N
 N+=1
 if not x:raise ValueError(m)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ref(p,ptr=''):return dict(path=p,sha256=sha(p),pointer=ptr)
def at(x,p):
 for k in p[1:].split('/') if p else []:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
def build():
 state=load('docs/project-memory/10-当前设计状态.json');ms=state['working_model'];need(ms['version']=='161-integrated516' and sha(ms['path'])==ms['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63','161不符');sel=state[state['current_candidate_submission_selection_key']];need(sha(sel['path'])==sel['sha256']=='85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee','516不符');selection=load(sel['path']);p=load(P+'public/data/product.json');m=load(P+'public/data/model.json');need(p['model']==m['source']==ms,'模型来源不同');forms=load(P+'public/data/forms.json')['actions'];results=load(P+'public/data/result-guides.json')['actions'];term=load(P+'src/terminal-design.json');actions=[];bindings=[];schemas={}
 def add(s):
  need(sha(s['path'])==s['sha256'] and isinstance(at(load(s['path']),s['pointer']),dict),'源指纹/节点不同');schemas[s['path']+'#'+s['sha256']+'#'+s['pointer']]=at(load(s['path']),s['pointer'])
 for u,code,av,pageId in [(TARGET,'master.equipment.createDraft',AV,'EQ-01'),('UNIT515-6eb2833422a982152249b719','import.preview','AV458-f63638f4cc3c63487b9a','ADM-02'),('UNIT515-12e983acc2e28ee60d7b280a','import.commitValidated','AV458-f1326480ca652baeac2d','ADM-02')]:
  i=next(i for i,x in enumerate(selection['entries']) if x['unitKey']==u);e=selection['entries'][i];need((e['actionVariantKey'],e['commandCode'],e['pageId'])==(av,code,pageId),'准确选择不同');a=next(x for x in p['actions'] if x['unit']==u);f=next(x for x in forms if x['unit']==u);g=next(x for x in results if x['unit']==u);need(a['av']==av and a['caller']==('interactive_subtask' if u==TARGET else 'interactive_main'),'准确身份不同');page=next(x for x in p['pages'] if x['pageId']==pageId);need(any(x['unit']==u and x['av']==av and x['exposedAsButton'] for x in page['actualActions']),'实际surface不同');t=next(x for x in term['rows'] if x['unit']==u);need(t['desktop'] and t['web'],'目标端不支持')
  for s in [a['source'],f['rootSource'],g['rootSource']]+[x['source'] for x in f['fields']]+[x['source'] for x in f['branches']]:need(sha(s['path'])==s['sha256'] and isinstance(at(load(s['path']),s['pointer']),dict),'原来源不符')
  for s in [f['rootSource'],g['rootSource']]:add(s)
  actions.append({k:a[k] for k in ['unit','av','code','caller','source','detail']});bindings.append(dict(unit=u,av=av,code=code,ownerPage=pageId,form=f,result=g,selectionSource=ref(sel['path'],'/entries/'+str(i)),terminalRow=t))
 routeSource=ref(X+'eventAdopt502/61导入及纠正路由事件角色准确同步502.json','/importRoutes/17');route=at(load(routeSource['path']),routeSource['pointer']);need(route['unitKey']==TARGET and route['actionVariantKey']==AV and route['onlyDraftEffect'] and not route['actualPhysicalOccurrenceRegistration'],'真实允许目标不同');add(route['typedInputSchema'])
 b484=ref(X+'equipment484/contracts/equipment25-business-and-actual-result.bundle.schema.json','/$defs/business.'+AV);b483=ref(X+'equipment483/contracts/equipment-master-and-result-amendments.bundle.schema.json','/$defs/business.'+AV);fields=ref(b483['path'],'/$defs/master.fields');need(at(load(bindings[0]['form']['rootSource']['path']),bindings[0]['form']['rootSource']['pointer'])['$ref']==at(load(b484['path']),b484['pointer'])['$id'],'487→484不同');need(at(load(b484['path']),b484['pointer'])['$ref']==at(load(b483['path']),b483['pointer'])['$id'],'484→483不同');need(at(load(b483['path']),b483['pointer'])['properties']['payload']['properties']['fields']['$ref']==at(load(fields['path']),fields['pointer'])['$id'],'fields引用不同')
 for s in [b484,b483,fields]:add(s)
 sourceFields=[]
 for f in bindings[0]['form']['fields']:
  if f['path'] in [x['path'] for x in load(P+'src/equipment-import-mapping-teaching-data.json')['fields']]:add(f['source']);sourceFields.append(f)
 need(len(sourceFields)==9,'业务映射字段不同')
 deltaSource=ref(X+'domainReview516/P3-平台身份导入纠正139/139准确入口职责来源与最小差异目录516.json','/minimalDeltas/0');delta=at(load(deltaSource['path']),deltaSource['pointer']);need(delta['id']=='D516-IMPORT-UNKNOWN' and delta['candidateJsonPatchRelativeToOriginalNode'][0]['path']=='/properties/reconciliationTaskId','unknown差异不同')
 supporting=[]
 for key,path in [('mapping',S+'全波次设计附件/U21完整契约/typed-input-binding/typed006-design293/import.mapping.schema.json'),('capture',S+'全波次设计附件/U21完整契约/typed-input-binding/field-provenance294/import.normalization-capture.v2.schema.json')]:s=ref(path);add(s);supporting.append(dict(key=key,source=s,usage='历史有限语法与字段血缘职责依据，不作为当前487模板或归档签发。'))
 modelNames=['equipment','domain_draft','domain_draft_revision','data_exchange_batch','data_exchange_row','data_exchange_input_set','data_exchange_row_revision','import_template_revision','import_target_manifest_item'];tables=[t for t in m['tables'] if t['name'] in modelNames];need(len(tables)==9,'模型表不齐')
 numeric=at(load(fields['path']),fields['pointer'])['properties']['capacityPerHour']['oneOf'][0]['pattern'];need(all(re.fullmatch(numeric,v) for v in ['0','12','6000']),'首批整数字符串不被原Schema支持')
 fixture=load(P+'src/equipment-import-mapping-teaching-data.json');need(len(fixture['rows'])==3 and len(fixture['fields'])==9,'教案范围不同');prose=[]
 for key,title,file,scope in [('assembly','平面行组装与来源血缘','293-U21导入六版精确合同与平面多行组装完整设计.md','§2–5，copy/受准上下文/固定lookup/CAS/collect语法、原值与完整unit。'),('adoption','当前目标范围与逐单事务','512-完整写路径导入范围与能源工作流重复入口修正设计.md','§3–4，61准确目标、固定新逻辑、原子模式和单一writer。'),('current','现行固定输入与未知原结果','全波次设计附件/U25整轮审查/domainReview516/P3-平台身份导入纠正139/平台身份导入纠正与临时占用139入口收束设计516.md','§2/4，oneOf1、固定inputSet/rowRevision、unknown不造reconciliationTask。'),('target','设备草稿唯一效力与两个导入','全波次设计附件/U25整轮审查/equipment487/设备25完整接口原键导入与岗位输出联合采用设计.md','§1–5，本目标只草稿，不投用/发布/复机，原key与typed import。')]:prose.append(dict(key=key,title=title,source=ref(S+file),actualReadScope=scope))
 data=dict(purpose='设备草稿导入编制独立教学，不构造可执行B/真实引用/归档摘要。',guard=dict(revision=p['revision'],businessRevision=p['businessRevision'],productSource=p['source'],modelSource=m['source'],actions=actions,pages=[x for x in p['pages'] if x['pageId'] in ['ADM-02','EQ-01']],modelTables=tables,fixture=fixture),bindings=bindings,routeSource=routeSource,route=route,resolvedBusiness=[b484,b483],fieldsSource=fields,mappingFields=sourceFields,schemaNodes=schemas,supporting=supporting,deltaSource=deltaSource,unknownDelta=delta,prose=prose,numericPolicy=dict(source=fields,patterns={k:at(load(fields['path']),fields['pointer'])['properties'][k]['oneOf'][0]['pattern'] for k in ['capacityPerHour','maxBilletLengthMm']},scope='原Schema支持规范非负整数字符串及最多6位小数或明确NULL；保持原串，不用float，不改原pattern。',correctedPriorObservation='真实JS RegExp核原解析字符串各1反斜杠；撤销此前repr转义误判，不存在所述小数差异提案。'))
 text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';proof=dict(passed=True,sourceChecks=N,targetUnit=TARGET,targetAV=AV,importUnits=2,physicalTeachingRows=3,mappingFields=9,originalInputPositions=sum(len(b['form']['fields']) for b in bindings),originalBranches=sum(len(b['form']['branches']) for b in bindings),sourceOutputSHA256=hashlib.sha256(text.encode()).hexdigest(),actualReading=prose,browserVerified=False);return text,json.dumps(proof,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args();data,ev=build()
 for p,t in [(OUT,data),(EV,ev)]:
  if args.check:need(p.read_text()==t,'待重建 '+str(p))
  else:p.write_text(t)
 print(json.dumps(dict(passed=True,checkOnly=args.check,sourceChecks=N,units=3,rows=3,mappingFields=9),ensure_ascii=False))
