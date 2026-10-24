# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,argparse
V=Path(__file__).resolve().parents[1];R=V.parents[1];P='docs/产品可视化/原型/';S='docs/system/新MES系统设计/';N=0
OUT=V/'原型/src/mobile-equipment-task-review-pins.json';EV=V/'核查/移动维修任务来源.json'
IDS=[('maintenance.acceptAssignment','UNIT515-3d803cb25173a9df9693f73f','AV458-5eaae9389d2c754f004b',275),('maintenance.startWork','UNIT515-b76fd97657ba31597cbd8fd4','AV458-611231d0a82b1e05dc98',277),('maintenance.submitCompletion','UNIT515-d3f72bc4ba0aab44db0a1c01','AV458-e8e2fddffd4b88e2cf4c',274)]
B484=S+'全波次设计附件/U25整轮审查/equipment484/contracts/equipment25-business-and-actual-result.bundle.schema.json'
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
 state=load('docs/project-memory/10-当前设计状态.json');ms=state['working_model'];need(ms['version']=='161-integrated516' and sha(ms['path'])==ms['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63','161不符');sel=state[state['current_candidate_submission_selection_key']];need(sha(sel['path'])==sel['sha256']=='85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee','516不符');selection=load(sel['path']);p=load(P+'public/data/product.json');m=load(P+'public/data/model.json');need(p['model']==m['source']==ms,'模型源不同');term=load(P+'src/terminal-design.json');page=next(x for x in p['pages'] if x['pageId']=='EQ-02');forms=load(P+'public/data/forms.json');results=load(P+'public/data/result-guides.json');actions=[];schemaNodes={};bindings=[]
 for code,u,av,index in IDS:
  entry=selection['entries'][index];need((entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['pageId'])==(u,av,code,'EQ-02'),'准确选择不符');a=next(x for x in p['actions'] if x['unit']==u);f=next(x for x in forms['actions'] if x['unit']==u);g=next(x for x in results['actions'] if x['unit']==u);need(a['av']==av and a['caller']=='interactive_main','人工身份不符');surface=next(x for x in page['actualActions'] if x['unit']==u);rowIndex=next(i for i,x in enumerate(term['rows']) if x['unit']==u);row=term['rows'][rowIndex];need(surface['exposedAsButton'] and surface['av']==av and row['mobile'] and row['av']==av and 'EQ-02' in row['pages'],'实际移动交集不符')
  b=f['rootSource'];bn=at(load(b['path']),b['pointer']);need(bn=={'$ref':'urn:mrpmes:equipment484:business.'+av},'487→484精确引用不符');resolved=ref(B484,'/$defs/business.'+av);need(at(load(B484),resolved['pointer'])['$id']==bn['$ref'],'484$id不符');need(g['rootSource']==ref(B484,'/$defs/result.'+av),'准确结果不符')
  refs=[a['source'],b,resolved,g['rootSource']]+[x['source'] for x in f['fields']]+[x['source'] for x in f['branches']]+[x['source'] for x in g['fields']]
  for s in refs:need(sha(s['path'])==s['sha256'] and isinstance(at(load(s['path']),s['pointer']),dict),'源SHA/节点不符')
  anchors=['payload.acceptanceEvidence','payload.assignmentId'] if code.endswith('acceptAssignment') else ['payload.actualWork','payload.actualWork.actualCrew','payload.actualWork.siteAndSafety'] if code.endswith('startWork') else ['payload.result','payload.materials','payload.trialEvidence','payload.actualFinishedAt']
  fields=[x for x in f['fields'] if x['path'] in anchors];need(len(fields)==len(anchors),'业务锚字段不齐');schemaRefs=[b,resolved,g['rootSource']]+[x['source'] for x in fields]
  for s in schemaRefs:schemaNodes[s['path']+'#'+s['sha256']+'#'+s['pointer']]=at(load(s['path']),s['pointer'])
  actions.append({k:a[k] for k in ['unit','av','code','caller','source','detail']});bindings.append(dict(unit=u,av=av,code=code,form=f,result=g,resolvedBusiness=resolved,selectionSource=ref(sel['path'],'/entries/'+str(index)),terminalSource=ref(P+'src/terminal-design.json','/rows/'+str(rowIndex)),terminalRow=row,anchors=fields))
 supporting=[]
 for name in ['assignment.self.acceptance','execution.input','crew.input','material.statement','trial.statement']:
  s=ref(B484,'/$defs/'+name);supporting.append(dict(name=name,source=s));schemaNodes[s['path']+'#'+s['sha256']+'#'+s['pointer']]=at(load(s['path']),s['pointer'])
 fixture=load(P+'src/mobile-equipment-task-review-teaching-data.json');need(len(fixture['cases'])==6,'教案范围不同');names=['maintenance_order','equipment_maintenance_control','equipment_maintenance_assignment','equipment_maintenance_completion','equipment_maintenance_event','equipment_qualification_control','equipment_maintenance_part_use'];tables=[t for t in m['tables'] if t['name'] in names];need(len(tables)==7,'模型表不齐')
 prose=[]
 for key,title,file,scope in [('current','现行设备完整端云与原结果责任','全波次设计附件/U25整轮审查/equipment487/设备25完整接口原键导入与岗位输出联合采用设计.md','全文§1–7，人工渠道、本人/实际人、posted阶段、原结果与当前DTO。'),('equipment','维修责任、实际工作与独立验收','421-BP405设备维修独立验收恢复与能源来源详细方案.md','§2–5及现行487/484承接说明；角色/资源/安装与出库不同。'),('business','维修岗位完工与后继责任','岗位与域详细设计/13-设备能源岗位流程页面字段细化.md','页面/字段/U4-13-01和02；原待补仅历史，以10现行487/161为准。'),('terminal','现场端与共享终端边界','31-全域页面组件与交互合同.md','工位/移动范围与共享核人；没有因端型授运行权限。')]:prose.append(dict(key=key,title=title,source=ref(S+file),actualReadScope=scope))
 data=dict(purpose='移动EQ02维修责任/作业/完工独立教学，三准确动作无真实执行或设备控制。',guard=dict(revision=p['revision'],businessRevision=p['businessRevision'],productSource=p['source'],modelSource=m['source'],actions=actions,pages=[x for x in p['pages'] if x['pageId'] in ['EQ-02','EQ-03','WH-02']],modelTables=tables,fixture=fixture),bindings=bindings,supporting=supporting,schemaNodes=schemaNodes,prose=prose)
 text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';proof=dict(passed=True,sourceChecks=N,units=3,cases=6,inputPositions=sum(len(b['form']['fields']) for b in bindings),originalBranches=sum(len(b['form']['branches']) for b in bindings),sourceOutputSHA256=hashlib.sha256(text.encode()).hexdigest(),actualReading=prose,browserVerified=False);return text,json.dumps(proof,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args();data,ev=build()
 for p,t in [(OUT,data),(EV,ev)]:
  if args.check:need(p.read_text()==t,'待重建 '+str(p))
  else:p.write_text(t)
 print(json.dumps(dict(passed=True,checkOnly=args.check,sourceChecks=N,units=3,cases=6),ensure_ascii=False))
