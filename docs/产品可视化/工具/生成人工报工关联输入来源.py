# -*- coding: utf-8 -*-
"""One exact manual report association reader. No schema or shared file changes."""
from pathlib import Path
import json,hashlib,argparse
V=Path(__file__).resolve().parents[1];R=V.parents[1]
OUT=V/'原型/src/report-execution-allocation-input-sources.json';EV=V/'核查/人工报工关联输入来源验证.json'
U='UNIT515-9854435c1a9e7409ddf1d2b6';A='AV458-04958a5fa6ab501159ca';C='production.submitReport'
SYS='docs/system/新MES系统设计/';X=SYS+'全波次设计附件/U25整轮审查/'
B=X+'integration465/contracts/production449.business.manual.schema.json';LOG=X+'integration465/contracts/production449.logicalRequest-'+A+'.schema.json';SEL=X+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';MAP=X+'integration465/二十可达当前类型准确映射.json';EVENT=X+'eventAdopt502/613领域单元仅48准确事件边界采用502.json';MODEL='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
PINS={B:'4c5461d804302ebc4e60fe7efc77aa523ef3c12864c3d10fdeef0c64f316ccc0',LOG:'499ddf3de87f47fe031a58f15b64a44444b35636610265e20d0f04b816b14efd',SEL:'85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee',EVENT:'a09c8552226068db257f05b4b42dfb9540e6f796cbac41124e542e22466146b3',MODEL:'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'}
checks=0;cache={}
def require(x,s):
 global checks
 checks+=1
 if not x:raise ValueError(s)
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def load(p):
 if p not in cache:cache[p]=json.loads((R/p).read_text(encoding='utf-8'))
 return cache[p]
def ref(p,pointer=''):return {'path':p,'sha256':sha(p),'pointer':pointer}
def at(x,p):
 for k in p[1:].split('/') if p else []:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x

def build():
 for p,h in PINS.items():require(sha(p)==h,'原字节变化: '+p)
 state=load('docs/project-memory/10-当前设计状态.json');require(state['working_model']['path']==MODEL and state['working_model']['sha256']==PINS[MODEL],'161当前选择变化');selection=state[state['current_candidate_submission_selection_key']];require(selection['path']==SEL and selection['sha256']==PINS[SEL],'516当前选择变化')
 s=load(SEL);row=s['entries'][64];require((row['unitKey'],row['actionVariantKey'],row['commandCode'],row['pageId'])==(U,A,C,'SHOP-02'),'当前人工身份不符');require(row['newSubmissionAllowed'] and not row['runtimePermissionIssued'],'当前仅候选设计采用')
 base=s['base515'];require(sha(base['path'])==base['sha256'],'515原件变化');baseEntry=at(load(base['path']),row['inheritFrom']['pointer']);require((baseEntry['unitKey'],baseEntry['actionVariantKey'])==(U,A),'继承身份不符')
 product=load('docs/产品可视化/原型/public/data/product.json');a=next(x for x in product['actions'] if x['unit']==U);require((a['av'],a['code'],a['caller'])==(A,C,'interactive_main'),'实际动作身份不符');require(a['source']==ref(EVENT,'/rows/64'),'真实动作来源不符');page=next(p for p in product['pages'] if p['pageId']=='SHOP-02');require(any(x['unit']==U and x['av']==A and x['exposedAsButton'] for x in page['actualActions']),'不是实际页面按钮')
 model=load('docs/产品可视化/原型/public/data/model.json')['source'];require(model['path']==MODEL and model['sha256']==PINS[MODEL],'原型161不符');form=next(f for f in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if f['unit']==U);require((form['av'],form['code'],form['selection'])==(A,C,'logicalRequest.business'),'准确B选择不符');require(form['rootSource']==ref(LOG,'/properties/business'),'准确B根不符');require(len(form['fields'])==123,'当前B123位置变化')
 literal=at(load(LOG),'/properties/business');mapping=at(load(MAP),'/resources/168');body=load(B);require(literal=={'$ref':mapping['currentUri']},'真实外部引用不同');require(mapping['current']['path']==B and mapping['current']['sha256']==PINS[B] and body['$id']==mapping['currentUri'],'当前映射/$id不符')
 for field in form['fields']:
  src=field['source'];require(sha(src['path'])==src['sha256'],'原字段字节不同');raw=at(load(src['path']),src['pointer']);require(isinstance(raw,dict),'字段指针不可定位')
  for k,v in field.get('constraints',{}).items():require(raw.get(k)==v,'原字段约束不同: '+field['path']+'/'+k)
 audit=load('docs/产品可视化/核查/计划生产后续任务差距只读审计.VIS324.json');targetpaths=[x['fieldPath'] for x in audit['selectedTask']['positions']];require(len(targetpaths)==31 and len(set(targetpaths))==31,'目标31位置变化')
 fields={}
 for p in targetpaths:
  field=next(f for f in form['fields'] if f['path']==p);src=field['source'];fields[p]={'source':src,'schema':at(load(src['path']),src['pointer'])}
 conditionPointers=['/properties/payload/properties/executionContext/oneOf','/properties/payload/allOf/2','/properties/payload/properties/outputs/items/properties/output/properties/value/not','/properties/payload/properties/completionAllocations/items/properties/nativeQuantity/properties/value/not']
 conditions=[{'source':ref(B,p),'schema':at(body,p)} for p in conditionPointers];require(conditions[0]['schema'][0]['properties']['mode']['const']=='scheduled' and conditions[0]['schema'][1]['properties']['mode']['const']=='unscheduled','模式条件不符')
 prose=[]
 for p,scope in [(SYS+'124-U21报工主副产执行归属与计划完成量详细设计.md','§2–11、§13及MEM0449：四量轴、真实多执行、原量/完成与父链。'),(SYS+'125-U21统一报工人工自动更正草稿与输出要求发布契约.md','全文，重点§1/3/4：本请求稳定键唯一、输出/绑定/原量分量、草稿批准与正式效力。'),(SYS+'131-U21报工校验完整输入输出与批准循环消除设计.md','全文，重点§3–5/7：完整原件、当前源/批准/原键。'),(X+'production449/生产人工自动与三模式更正完整采用程序.md','全文，重点§1/5/6：完整业务、同原事件/原键、结果分责。')]:prose.append({'source':ref(p),'actualReadScope':scope})
 data={'purpose':'准确人工报工当前试填三集合只读关联；不是完整校验、原件读取或正式结果。','guard':{'form':form,'modelSource':model,'actionSource':a['source'],'caller':'interactive_main','pageId':'SHOP-02'},'selectionSource':ref(SEL,'/entries/64'),'selectionChain':[ref(SEL,'/rows/64'),ref(base['path'],row['inheritFrom']['pointer'])],'refChain':{'root':form['rootSource'],'literalRef':literal['$ref'],'mapping':ref(MAP,'/resources/168'),'business':ref(B),'id':body['$id']},'fields':fields,'conditions':conditions,'prose':prose,'flatRowConventionSource':ref('docs/产品可视化/原型/src/form-array-state.js'),'limits':['client稳定键是原字符串，比较不trim、不变大小写；UUID仅在准确字段格式合格后比较身份可大小写等价。','uniqueItems不保证client键唯一；重复键不选第一行、无目标不按行数猜。','mode缺项不是unscheduled；图不判原件完整、正式原量守恒、业务资格或转换结果。']}
 text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';evidence={'scope':'VIS324准确人工报工输入三集合关联来源，原Schema/model不改。','unit':U,'av':A,'code':C,'sourceChecks':checks,'fullFormPositions':123,'targetPositions':31,'sourceOutputSHA256':hashlib.sha256(text.encode()).hexdigest(),'refChain':data['refChain'],'browserVerified':False,'actualBusinessSourceRead':False,'formalValuesChanged':False,'actualReading':prose}
 return text,json.dumps(evidence,ensure_ascii=False,indent=2)+'\n'
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args();text,evidence=build()
 for p,t in [(OUT,text),(EV,evidence)]:
  if args.check:require(p.exists() and p.read_text(encoding='utf-8')==t,'产物待重建: '+str(p))
  else:p.write_text(t,encoding='utf-8')
 print(json.dumps({'passed':True,'checkOnly':args.check,'sourceChecks':checks,'units':1,'fullPositions':123,'targetPositions':31},ensure_ascii=False))
if __name__=='__main__':main()
