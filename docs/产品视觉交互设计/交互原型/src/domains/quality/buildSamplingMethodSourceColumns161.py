from pathlib import Path
import json,hashlib,argparse
r=Path(__file__).resolve().parents[6];out=Path(__file__).with_name('samplingMethodSourceColumns161.json')
model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';capture='docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/method-checkers/SAMPLING-METHOD-PUBLISH-CHECK.capture.schema.json';selection='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/三组必要字段来源及协议差异516.json'
def read(n):return json.loads((r/n).read_text())
def pin(n):return {'path':n,'sha256':hashlib.sha256((r/n).read_bytes()).hexdigest()}
m=read(model);assert pin(model)['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
old=read(capture)['properties']['sources']['properties'];tables={t['name']:(i,t) for i,t in enumerate(m['tables'])};defs={};changes=[]
for name in old:
 i,t=tables[name];cols=[{'name':c['name'],'type':c['type'],'nullable':c['nullable']} for c in t['columns']];defs[name]={'modelPointer':'/tables/'+str(i),'columns':cols}
 a=set(old[name]['items']['properties']);b={c['name'] for c in cols}
 if a!=b:changes.append({'table':name,'currentOnly':sorted(b-a),'historicalOnly':sorted(a-b)})
x={'profile':'quality.method-source-columns.current161.local.1','model':pin(model),'historicalCapture':pin(capture),'selectionRule':pin(selection),'tableCount':len(defs),'columnCount':sum(len(t['columns']) for t in defs.values()),'tables':defs,'layoutChanges':changes,'boundary':'current source codec only; historical schema by original ID; no schema issuance/checker approval/runtime authorization'}
raw=json.dumps(x,ensure_ascii=False,indent=2)+'\n';p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');a=p.parse_args()
if a.check:
 assert out.read_text()==raw,'current161 source snapshot changed; inspect exact baseline before regenerating'
else:out.write_text(raw)
print(json.dumps({'ok':True,'tables':len(defs),'columns':x['columnCount'],'changedTables':len(changes),'check':a.check}))
