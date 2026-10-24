# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,argparse
V=Path(__file__).resolve().parents[1];R=V.parents[1];P='docs/产品可视化/原型/';S='docs/system/新MES系统设计/';U='UNIT515-33004b8b0ef0fa20c3f6c6e1';AV='AV458-047dee3937d744173b97';N=0
OUT=V/'原型/src/wiki-submission-task-review-pins.json';EV=V/'核查/Wiki送审演练来源.json'
def need(v,m):
 global N
 N+=1
 if not v:raise ValueError(m)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ref(p,pointer=''):return dict(path=p,sha256=sha(p),pointer=pointer)
def at(o,p):
 for k in p[1:].split('/') if p else []:o=o[int(k)] if isinstance(o,list) else o[k.replace('~1','/').replace('~0','~')]
 return o
def build():
 state=load('docs/project-memory/10-当前设计状态.json');ms=state['working_model'];need(ms['version']=='161-integrated516' and sha(ms['path'])==ms['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63','161不符');sel=state[state['current_candidate_submission_selection_key']];need(sha(sel['path'])==sel['sha256']=='85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee','516不符');entry=load(sel['path'])['entries'][328];need((entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['pageId'])==(U,AV,'wiki.submitRevision','DOC-02') and entry['localOverridePointer']=='/overrides/40','准确选择不符')
 p=load(P+'public/data/product.json');m=load(P+'public/data/model.json');need(p['model']==m['source']==ms,'模型来源不同');a=next(x for x in p['actions'] if x['unit']==U);f=next(x for x in load(P+'public/data/forms.json')['actions'] if x['unit']==U);g=next(x for x in load(P+'public/data/result-guides.json')['actions'] if x['unit']==U);need((a['av'],a['caller'],a['code'])==(AV,'interactive_main','wiki.submitRevision'),'身份不符');need(f['selection']=='actualB.516-declared-business-projection' and len(f['fields'])==12 and not f['branches'],'完整B不符');need(f['rootSource']['pointer']==a['detail']['actualB']['pointer'] and g['rootSource']['pointer']==a['detail']['actualR']['pointer'],'B/R定位不同')
 for s in [a['source'],f['rootSource'],g['rootSource']]+[x['source'] for x in f['fields']]+[x['source'] for x in g['fields']]+[x['source'] for x in g.get('businessSection',{}).get('fields',[])]:need(sha(s['path'])==s['sha256'] and isinstance(at(load(s['path']),s['pointer']),dict),'源SHA或指针不符')
 b=at(load(f['rootSource']['path']),f['rootSource']['pointer']);need(set(b['properties'])=={'schemaVersion','currentSource','iamVector','draft','frozenBody','sourceAssessment'} or set(b['properties'])=={'schemaVersion','draft','frozenBody','sourceAssessment'},'原B根未知');need(not any(x['path'].startswith(('currentSource','iamVector','bodyMarkdown')) for x in f['fields']),'可信源或正文不得加B');need(at(load(g['rootSource']['path']),g['rootSource']['pointer'])['properties']['result']['properties']['stage']['const']=='article_submitted','结果阶段不符')
 pages=[x for x in p['pages'] if x['pageId'] in ['DOC-02','DOC-01']];page=next(x for x in pages if x['pageId']=='DOC-02');need(any(x['unit']==U and x['av']==AV and x['exposedAsButton'] for x in page['actualActions']),'非实际人工surface')
 names=['domain_draft','kb_article','kb_article_revision','content_release_control','kb_membership'];tables=[x for x in m['tables'] if x['name'] in names];need(len(tables)==5,'模型表不齐')
 body=ref(S+'全波次设计附件/U21完整契约/content420/contracts/article.body.schema.json');need('product_candidate' in load(body['path'])['properties']['kind']['enum'],'候选文章类型无据');fixture=load(P+'src/wiki-submission-task-review-teaching-data.json');need(len(fixture['cases'])==5 and len(fixture['roles'])==3,'教学范围不符')
 prose=[]
 for key,title,file,scope in [('authoring','文章编制与同源治理','34-多知识库Wiki产品与知识治理详细方案.md','全文，重点MEM0518及§3–7模板/生命周期/当前权。'),('fence','源撤权与发布读取围栏','419-BP405文档知识发布撤回访问围栏与索引代次详细方案.md','§3–8，来源依赖、独立发布、回放与索引不同。'),('protocol','文章送审与可信原件协议','420-BP405文档知识完整合同当前源与模型整合设计.md','§3/4/6/7，submit创建pending、独立publish、可信DocRef不由UI签发。'),('current','现行准确文章编制与送审','全波次设计附件/U25整轮审查/domainReview516/P2-文件知识输出52/文件知识输出52入口详细设计收口516.md','§1–4，准确业务投影、来源评估和固定内容、unknown原key。')]:prose.append(dict(key=key,title=title,source=ref(S+file),actualReadScope=scope))
 schemaRefs=[f['rootSource'],g['rootSource'],body]+[x['source'] for x in f['fields']]
 schemaNodes={x['path']+'#'+x['pointer']:at(load(x['path']),x['pointer']) for x in schemaRefs}
 data=dict(schemaNodes=schemaNodes,purpose='仅匿名候选Wiki修订送审教学，正文非正式载荷，三角色不生成可信原件。',guard=dict(revision=p['revision'],businessRevision=p['businessRevision'],productSource=p['source'],modelSource=m['source'],action={k:a[k] for k in ['unit','av','code','caller','source','detail']},pages=pages,modelTables=tables,fixture=fixture),form=f,result=g,selectionSource=ref(sel['path'],'/entries/328'),overrideSource=ref(sel['path'],'/overrides/40'),bodySource=body,fields={x['path']:x['source'] for x in f['fields']},prose=prose)
 text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';proof=dict(passed=True,sourceChecks=N,unit=U,av=AV,inputPositions=12,scenes=5,sourceOutputSHA256=hashlib.sha256(text.encode()).hexdigest(),actualReading=prose,browserVerified=False,originalDesignChanged=False);return text,json.dumps(proof,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args();text,proof=build()
 for p,t in [(OUT,text),(EV,proof)]:
  if args.check:need(p.read_text()==t,'待重建 '+str(p))
  else:p.write_text(t)
 print(json.dumps(dict(passed=True,checkOnly=args.check,sourceChecks=N,units=1,scenes=5,inputPositions=12),ensure_ascii=False))
