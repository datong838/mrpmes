# -*- coding: utf-8 -*-
"""Pin one exact startExecution form and original field definitions. --check writes nothing."""
from pathlib import Path
import argparse, hashlib, json
V=Path(__file__).resolve().parents[1];R=V.parents[1]
OUT=V/'原型/src/execution-start-source-input-sources.json';EV=V/'核查/现场开工输入来源验证.json'
U='UNIT515-e5ae2e9df21b031514d8d730';A='AV458-466ccbcacbfbfad6022f';C='production.startExecution'
MODEL='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
SELECTION='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
B='docs/system/新MES系统设计/全波次设计附件/U21完整契约/consumers444/contracts/production.startExecution--one.business.schema.json'
P2='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json'
PINS={MODEL:'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63',SELECTION:'85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee',B:'dfc8128747dacc959c3ddac4c96ba942a197de310946ecd56814d5babf491d51',P2:'16d712d4131aa8a195186a1667e3b5984a3ff06abb74dd67c9fc727a96c542e7'}
checks=0

def require(x,message):
 global checks
 checks+=1
 if not x:raise ValueError(message)
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def load(p):return json.loads((R/p).read_text(encoding='utf-8'))
def ref(p,pointer=''):return dict(path=p,sha256=sha(p),pointer=pointer)
def at(x,p):
 for k in p[1:].split('/') if p else []:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x

def build():
 for p,h in PINS.items():require(sha(p)==h,'准确原字节改变: '+p)
 state=load('docs/project-memory/10-当前设计状态.json');require(state['working_model']['path']==MODEL and state['working_model']['sha256']==PINS[MODEL],'现行161变化')
 sr=state[state['current_candidate_submission_selection_key']];require(sr['path']==SELECTION and sr['sha256']==PINS[SELECTION],'516选择变化')
 model=load('docs/产品可视化/原型/public/data/model.json')['source'];require(model['path']==MODEL and model['sha256']==PINS[MODEL],'原型模型不符')
 selection=load(SELECTION);selected=selection['entries'][59];require((selected['unitKey'],selected['actionVariantKey'],selected['commandCode'],selected['pageId'])==(U,A,C,'SHOP-01'),'516准确身份变化');require(selected['newSubmissionAllowed'] is True and selected['runtimePermissionIssued'] is False,'候选采用非真实权限')
 base=selection['base515'];require(sha(base['path'])==base['sha256'],'base515原字节变化');baseentry=at(load(base['path']),selected['inheritFrom']['pointer']);require(baseentry['unitKey']==U and baseentry['actionVariantKey']==A,'继承身份变化')
 product=load('docs/产品可视化/原型/public/data/product.json');action=next(x for x in product['actions'] if x['unit']==U);entry=load(P2)['entries'][10];require((entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['callerMode'],entry['pageId'])==(U,A,C,'interactive_main','SHOP-01'),'P2职责不符');require(action['source']==ref(P2,'/entries/10'),'动作源不符');require(entry['exactBusinessContent']==ref(B),'职责采用的B不符')
 page=next(x for x in product['pages'] if x['pageId']=='SHOP-01');actual=next(x for x in page['actualActions'] if x['unit']==U and x['av']==A);require(actual['exposedAsButton'] is True,'不是实际人工按钮')
 form=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==U);require((form['av'],form['code'],form['selection'])==(A,C,'exactBusinessContent'),'表单身份不符');require(form['rootSource']==ref(B),'B根不符');require(len(form['fields'])==20 and form['branches']==[],'20位置及无分支范围变化')
 b=load(B);fielddefs={}
 for f in form['fields']:
  s=f['source'];require(s['path']==B and s['sha256']==PINS[B],'字段错源');raw=at(b,s['pointer']);require(isinstance(raw,dict),'字段原节点不可读');require(f['type']==raw.get('type','unspecified'),'原字段type不符')
  for k,v in f.get('constraints',{}).items():require(raw.get(k)==v,'原字段约束不符: '+f['path']+'/'+k)
  fielddefs[f['path']]={'source':s,'schema':raw}
 require(b['properties']['payload']['properties']['initialAssignmentResourceIds']['uniqueItems'] is True,'计划片唯一约束不可丢');require(all(b['properties']['payload']['properties'][k]['minItems']==0 for k in ['actualStates','initialAssignmentResourceIds']),'原零成员政策结构不可改')
 prose=[]
 for p,scope in [('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md','全文，重点开工、首阶段完整计划片、物理资源归并、全部计划桥与当前实际状态；未知不当空闲。'),('docs/system/新MES系统设计/62-U7计划排程生产执行与纠正详细方案.md','现行主入口及§1–3；正式释放与开工不同，扫码/登录不代实际人员时点。')]:prose.append({'source':ref(p),'actualReadScope':scope})
 data={'purpose':'仅准确现场开工当前试填的只读来源关系，不补业务值或声明真实完整。','guard':{'modelSource':model,'form':form,'actionSource':action['source'],'caller':'interactive_main','pageId':'SHOP-01'},'selectionSource':ref(SELECTION,'/entries/59'),'selectionChain':[ref(SELECTION,'/rows/59'),ref(base['path'],selected['inheritFrom']['pointer'])],'originalBusiness':ref(B),'fields':fielddefs,'prose':prose,'flatRowConventionSource':ref('docs/产品可视化/原型/src/form-array-state.js'),'flatRowRendererObservation':{'path':'docs/产品可视化/原型/src/BusinessForm.jsx','scope':'本轮读取FieldTree的rowN:对象数组与path[N]标量数组编码；共享接线变化不作为准确业务来源失效。'},'limitations':['计划片只有ID，B没有计划片→物理资源映射字段；不能按行号或计数配对。','actualStates仅当前试填声明，格式齐全也不证明同派工、真实当前、可用或CAS有效。','空列表、未试填、NULL、无权/未知各保区别；minItems0不授无需资源结论。']}
 encoded=json.dumps(data,ensure_ascii=False,indent=2)+'\n'
 evidence={'scope':'VIS322单准确开工输入来源，非服务或业务验收。','unit':U,'av':A,'code':C,'sourceChecks':checks,'accurateFormPositions':20,'branchCount':0,'sourceOutputSHA256':hashlib.sha256(encoded.encode()).hexdigest(),'originalSchemaChanged':False,'browserVerified':False,'generatedRequestKey':None,'readOnlyUI':True,'sourceGuard':{'model':ref(MODEL),'business':ref(B),'action':ref(P2,'/entries/10'),'selection':ref(SELECTION,'/entries/59')},'actualReading':prose}
 return encoded,json.dumps(evidence,ensure_ascii=False,indent=2)+'\n'

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args();data,ev=build()
 for p,text in [(OUT,data),(EV,ev)]:
  if args.check:require(p.exists() and p.read_text(encoding='utf-8')==text,'产物待重建: '+str(p))
  else:p.write_text(text,encoding='utf-8')
 print(json.dumps({'passed':True,'checkOnly':args.check,'sourceChecks':checks,'units':1,'positions':20},ensure_ascii=False))
if __name__=='__main__':main()
