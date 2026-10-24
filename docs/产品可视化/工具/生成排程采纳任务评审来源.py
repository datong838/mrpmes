# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,argparse
V=Path(__file__).resolve().parents[1];R=V.parents[1];OUT=V/'原型/src/schedule-release-task-review-sources.json';EV=V/'核查/排程采纳任务来源验证.json'
U='UNIT515-e07d2fa54ba3a6f9c820a2cb';AV='AV458-375d1b0f10602da4a4fd';S='docs/system/新MES系统设计/';X=S+'全波次设计附件/U25整轮审查/';B=S+'全波次设计附件/U21完整契约/consumers444/contracts/schedule.release--one.business.schema.json';SEL=X+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';MODEL='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';checks=0;cache={}
def require(x,s):
 global checks
 checks+=1
 if not x:raise ValueError(s)
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def load(p):
 if p not in cache:cache[p]=json.loads((R/p).read_text(encoding='utf-8'))
 return cache[p]
def ref(p,ptr=''):return dict(path=p,sha256=sha(p),pointer=ptr)
def at(x,p):
 for k in p[1:].split('/') if p else []:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x
def build():
 state=load('docs/project-memory/10-当前设计状态.json');require(state['working_model']['path']==MODEL and state['working_model']['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63','当前161不符');sel=state[state['current_candidate_submission_selection_key']];require(sel['path']==SEL and sha(SEL)==sel['sha256']=='85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee','当前516不符');entry=load(SEL)['entries'][54];require((entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['pageId'])==(U,AV,'schedule.release','PLN-02'),'准确入口不符')
 product=load('docs/产品可视化/原型/public/data/product.json');model=load('docs/产品可视化/原型/public/data/model.json');require(product['model']==model['source']==state['working_model'],'原型模型不符');require(sha(MODEL)==state['working_model']['sha256'],'模型原字节不符')
 a=next(x for x in product['actions'] if x['unit']==U);f=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==U);g=next(x for x in load('docs/产品可视化/原型/public/data/result-guides.json')['actions'] if x['unit']==U);require((a['av'],a['code'],a['caller'])==(AV,'schedule.release','interactive_main'),'人工身份不符');require(f['rootSource']==ref(B) and sha(B)=='69efa08a0b9ec961506ba34c21e91bd8b6f08f26816fca2850b8371c17b5c284','B原字节不符');require(f['selection']=='exactBusinessContent' and len(f['fields'])==15 and not f['branches'],'B15完整范围不符');require(a['detail']['exactBusinessContent']==f['rootSource'],'动作B来源不符');require(a['detail']['resultPrimaryShape']['source']==g['rootSource'],'动作R来源不符')
 for src in [a['source'],g['rootSource']]+[x['source'] for x in f['fields']]+[x['source'] for x in g['fields']]:require(sha(src['path'])==src['sha256'],'源SHA不符');require(isinstance(at(load(src['path']),src['pointer']),dict),'源指针不可定位')
 pages=[p for p in product['pages'] if p['pageId'] in ['PLN-02','PLN-03','SHOP-01','SHOP-03','WH-02']];require(any(x['unit']==U and x['av']==AV and x['exposedAsButton'] for p in pages if p['pageId']=='PLN-02' for x in p['actualActions']),'不是实际人工surface');tables=[t for t in model['tables'] if t['name'] in ['schedule_revision','schedule_simulation','schedule_input_snapshot','schedule_candidate_assignment','schedule_candidate_resource','schedule_candidate_material','schedule_release','schedule_release_item','schedule_start_condition']];require(len(tables)==9,'候选/正式对象定义不符')
 transport={k:a['detail']['selectedFiveRoles']['transport'][k] for k in ['path','sha256','pointer']};require(sha(transport['path'])==transport['sha256'] and 'approvalBindingRef' in at(load(transport['path']),transport['pointer'])['properties'],'批准transport原定位不符');require('approvalRef' not in load(B)['properties'],'不可向B新添批准字段')
 prose=[]
 for file,scope in [('119-U21排程真实输入冻结仿真来源与候选分配详细设计.md','§2–6/8固定原输入、真实持久候选、原行不可复制编辑、分页与全集。'),('120-U21正式派工材料预约现场开工与实际占用闭环设计.md','§1–7当前重核、全笔原子、未来条件承诺/未知hold、预约预留与开工不同。'),('123-U21恢复意图冻结来源候选采纳与接口字段闭合设计.md','全文，重点§1–3/5；普通恢复分行，首次采纳额度3+2不可再1，原版本/原键。')]:prose.append(dict(source=ref(S+file),actualReadScope=scope))
 prose.append(dict(source=ref(X+'domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md'),actualReadScope='§2–5/9/10，现行准确采纳和现场/输出后继；历史阶段按10选择承接。'))
 reach=[]
 for code,paths in [('schedule.freezeInputs',[]),('schedule.simulate',['payload.inputSnapshotId','payload.inputDigest','payload.seed'])]:
  action=next(x for x in product['actions'] if x['code']==code);form=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==action['unit']);reach.append(dict(unit=action['unit'],av=action['av'],code=code,source=action['source'],formSource=form['rootSource'],fields=[x for x in form['fields'] if x['path'] in paths]))
 fixture=load('docs/产品可视化/原型/src/schedule-release-task-review-cases.json');require(len(fixture['packs'])==2 and all(len(p['rows'])==12 for p in fixture['packs']) and len(fixture['cases'])==9,'固定教案范围变化')
 report=next(r for r in product['reports'] if r['reportId']=='RPT-005')
 data=dict(purpose='VIS328独立合成完整排程采纳演练，无真实业务对象/批准/回执/请求键。',guard=dict(revision=product['revision'],businessRevision=product['businessRevision'],productSource=product['source'],modelSource=model['source'],action={k:a[k] for k in ['unit','av','code','caller','source','detail']},pages=pages,modelTables=tables,report=report,lessonFixture=fixture),form=f,result=g,selectionSource=ref(SEL,'/entries/54'),transportSource=transport,prose=prose,originalTasks=reach,fields={x['path']:x['source'] for x in f['fields']})
 text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';ev=dict(passed=True,unit=U,av=AV,sourceChecks=checks,inputPositions=15,resultPositions=len(g['fields']),sourceOutputSHA256=hashlib.sha256(text.encode()).hexdigest(),browserVerified=False,originalDesignChanged=False,actualBusinessSourcesRead=False,actualReading=prose)
 return text,json.dumps(ev,ensure_ascii=False,indent=2)+'\n'
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args();data,evidence=build()
 for p,t in [(OUT,data),(EV,evidence)]:
  if args.check:require(p.exists() and p.read_text(encoding='utf-8')==t,'产物待重建: '+str(p))
  else:p.write_text(t,encoding='utf-8')
 print(json.dumps(dict(passed=True,checkOnly=args.check,sourceChecks=checks,units=1,inputPositions=15),ensure_ascii=False))
if __name__=='__main__':main()
