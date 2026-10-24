# -*- coding: utf-8 -*-

from pathlib import Path
import json,hashlib,argparse
V=Path(__file__).resolve().parents[1];R=V.parents[1];P='docs/产品可视化/原型/';S='docs/system/新MES系统设计/';U='UNIT515-e5ae2e9df21b031514d8d730';AV='AV458-466ccbcacbfbfad6022f';N=0
OUT=V/'原型/src/touch-start-handover-review-sourcepins.json';EV=V/'核查/共享触摸开工演练来源.json'
def need(v,msg):
 global N
 N+=1
 if not v:raise ValueError(msg)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ref(p,pointer=''):return {'path':p,'sha256':sha(p),'pointer':pointer}
def at(obj,p):
 for k in p[1:].split('/') if p else []:obj=obj[int(k)] if isinstance(obj,list) else obj[k.replace('~1','/').replace('~0','~')]
 return obj
def build():
 state=load('docs/project-memory/10-当前设计状态.json');ms=state['working_model'];need(ms['version']=='161-integrated516' and sha(ms['path'])==ms['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63','161原字节不符')
 sel=state[state['current_candidate_submission_selection_key']];need(sha(sel['path'])==sel['sha256']=='85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee','516不符');entry=load(sel['path'])['entries'][59];need((entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['pageId'])==(U,AV,'production.startExecution','SHOP-01'),'准确选择不符')
 p=load(P+'public/data/product.json');m=load(P+'public/data/model.json');need(p['model']==m['source']==ms,'模型来源不同');a=next(x for x in p['actions'] if x['unit']==U);f=next(x for x in load(P+'public/data/forms.json')['actions'] if x['unit']==U);g=next(x for x in load(P+'public/data/result-guides.json')['actions'] if x['unit']==U);need((a['av'],a['caller'],a['code'])==(AV,'interactive_main','production.startExecution'),'人工身份不符');need(f['selection']=='exactBusinessContent' and len(f['fields'])==20 and not f['branches'],'完整20输入不符');need(f['rootSource']==a['detail']['exactBusinessContent'] and g['rootSource']==a['detail']['resultPrimaryShape']['source'],'B/R定位不符')
 for s in [a['source'],f['rootSource'],g['rootSource']]+[x['source'] for x in f['fields']]+[x['source'] for x in g['fields']]:need(sha(s['path'])==s['sha256'] and isinstance(at(load(s['path']),s['pointer']),dict),'原节点指纹不符')
 b=load(f['rootSource']['path']);need('actualEmployeeId' in b['properties']['payload']['required'],'实际员工不可省略');need(b['properties']['payload']['properties']['actualStates']['minItems']==0,'空集合不能自判缺或齐')
 pages=[x for x in p['pages'] if x['pageId'] in ['SHOP-01','SHOP-03','PLN-03']];page=next(x for x in pages if x['pageId']=='SHOP-01');need(any(x['unit']==U and x['av']==AV and x['exposedAsButton'] for x in page['actualActions']),'实际按钮不可用')
 term=load(P+'src/terminal-design.json');row=term['rows'][59];need(row['unit']==U and row['av']==AV and row['touch'] and row['pages']==['SHOP-01'] and term['offlineFormalAllowlist']==[],'端侧交集/离线边界不符')
 fixture=load(P+'src/touch-start-handover-review-teaching-data.json');need(len(fixture['cases'])==6 and len(fixture['tasks'])==2 and len(fixture['employees'])==2,'教学范围不符')
 tables=[x for x in m['tables'] if x['name'] in ['schedule_assignment','schedule_assignment_resource','resource_actual_state','resource_execution','resource_execution_phase']];need(len(tables)==5,'实际资源模型不符')
 prose=[{'key':'lifecycle','title':'换人隔离、撤权与离线到期','source':ref(S+'77-U18端云数据归属离线设备与安全生命周期.md'),'actualReadScope':'全文，重点§2/3/6；本地原材料归属、员工退出与设备采集身份独立。'},{'key':'execution','title':'现场开工与实际人员责任','source':ref(S+'316-U22工程计划与现场十类页面详细设计.md'),'actualReadScope':'§2 SHOP-01/02/03；扫码非授权，实际执行和设备控制/产量独立。'},{'key':'current','title':'准确开工、当前状态与未知接续','source':ref(S+'全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md'),'actualReadScope':'§2–5/9/10，准确开工、资源集合、当前权源与原键责任，复用322实际已读。'},{'key':'identity','title':'操作者、实际人员和代录者分责','source':ref(S+'62-U7计划排程生产执行与纠正详细方案.md'),'actualReadScope':'现行入口及§1–3，本轮回读；共享终端换人，登录人与实际员工不同。'},{'key':'interaction','title':'共享工位与明确操作对象','source':ref(S+'31-全域页面组件与交互合同.md'),'actualReadScope':'全文既有阅读，本轮重点工位扫码及共享端核人。'}]
 out={'purpose':'匿名本地教学，不认证、不造真实执行/员工/请求键，不写原表单或unknown。','guard':{'revision':p['revision'],'businessRevision':p['businessRevision'],'productSource':p['source'],'modelSource':m['source'],'action':{k:a[k] for k in ['unit','av','code','caller','source','detail']},'pages':pages,'modelTables':tables,'teachingData':fixture},'form':f,'result':g,'selectionSource':ref(sel['path'],'/entries/59'),'terminalSource':ref(P+'src/terminal-design.json','/rows/59'),'terminalRow':row,'prose':prose,'fields':{x['path']:x['source'] for x in f['fields']},'limitations':['全部符号为匿名教学身份，不能复制到UUID字段。','本人或获准代录由真实政策决定，本教案不自动把操作者当实际员工。','正式离线白名单为空；unknown教学状态不清任何真实原尝试。']}
 text=json.dumps(out,ensure_ascii=False,indent=2)+'\n';proof={'passed':True,'sourceChecks':N,'unit':U,'av':AV,'inputPositions':20,'resultPositions':len(g['fields']),'cases':6,'sourceOutputSHA256':hashlib.sha256(text.encode()).hexdigest(),'browserVerified':False,'originalDesignChanged':False,'actualReading':prose};return text,json.dumps(proof,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args();data,proof=build()
 for path,text in [(OUT,data),(EV,proof)]:
  if args.check:need(path.read_text()==text,'待重建 '+str(path))
  else:path.write_text(text)
 print(json.dumps({'passed':True,'checkOnly':args.check,'sourceChecks':N,'units':1,'cases':6,'positions':20},ensure_ascii=False))
