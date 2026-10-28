from pathlib import Path
import json,hashlib
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).resolve().parent;pins={};snips=[]
def read(rel):
 p=ROOT/rel;b=p.read_bytes();pins[rel]=hashlib.sha256(b).hexdigest();return json.loads(b)if p.suffix=='.json'else b.decode()
def save(name,v):(O/name).write_text(json.dumps(v,ensure_ascii=False,indent=2))
mem=read('docs/project-memory/10-当前设计状态.json');modelrel=mem['working_model']['path'];m=read(modelrel);assert pins[modelrel]=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';save('161期间三表完整原节点.json',{'source':modelrel,'SHA':pins[modelrel],'nodes':[{'pointer':'/tables/'+str(i),'node':m['tables'][i]}for i in [76,374,375]]})
rel='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513/P2-计划成本费用写者协议/共同祖先五协议与跨域具名writer精确边513.json';j=read(rel);assert pins[rel]=='9ea606d1b64f6d48af4da250ca1cdc529cb4110351e6d84cd8464edf578a5594';save('513期间协议0原节点.json',{'source':rel,'SHA':pins[rel],'pointer':'/protocols/0','node':j['protocols'][0]})
rel='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/二十一业务阶段真实表与完整选择职责475.json';j=read(rel);x=j['rows'][2];assert x['commandCode']=='purchase.submitRequestDraft';save('475提交实际阶段原节点.json',{'source':rel,'SHA':pins[rel],'pointer':'/rows/2','node':x})
selrel=mem['candidate_submission_selection516']['path'];sel=read(selrel);x=sel['entries'][136];assert x['commandCode']=='purchase.submitRequestDraft';save('516准确身份原节点.json',{'source':selrel,'SHA':pins[selrel],'pointer':'/entries/136','node':x})
rel='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json';j=read(rel);key='business.AV458-87af8b134681142b35dc';save('475原B与日期节点.json',{'source':rel,'SHA':pins[rel],'pointer':'/$defs/'+key,'node':j['$defs'][key]})
rel='docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseNamedCheckerCatalog.json';j=read(rel);save('58capturePlan仅目录原节点.json',{'source':rel,'SHA':pins[rel],'pointer':'/sourceManifest/capturePlanTableNames','names':j['sourceManifest']['capturePlanTableNames'],'sourceManifestStatus':j['sourceManifest']['status'],'scope':'58表目录不是查询原件或命令版与scope发布行'})
rel='docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseSourceRowCatalog.json';j=read(rel);save('58目录对应期间表定位.json',{'source':rel,'SHA':pins[rel],'tableCount':j['tableCount'],'periodDefinitions':{k:j['tables'][k]for k in ['accounting_period','period_scope_state','period_command_scope_requirement']}})
# Fixed original prose and relevant line-level excerpts, never new policy rows.
for rel,terms in [
 ('docs/dbmodule/新MES数据库模型方案/44-U21期间范围写入栅栏预检查与有界重开详细设计.md',['期间属于','注册period_command','写入影响注册','GAP14不全关闭','全部命令实际scope映射']),
 ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513/P2-计划成本费用写者协议/计划成本费用全写者最小共同协议513.md',['源效力writer','period scope缺行','正式writer仅消费','真实自然身份']),
 ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/二十一采购业务实际结果与阶段来源统一设计.md',['提交purchase.submitRequestDraft'])]:
 text=read(rel);snips.append({'source':rel,'SHA':pins[rel],'excerpts':[{'line':i+1,'text':s}for i,s in enumerate(text.splitlines())if any(t in s for t in terms)]})
save('原文摘义与行号.json',snips)
# Bounded exact text search among selected original source domains, not whole-repository absence.
scanRoots=['docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/protocol477','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485'];search=[]
for rel in scanRoots:
 files=[f for f in(ROOT/rel).rglob('*')if f.suffix in ['.json','.md']];matches=[]
 for f in files:
  text=f.read_text();terms=[t for t in ['period_command_scope_requirement','purchase.submitRequestDraft']if t in text]
  if terms:matches.append({'path':str(f.relative_to(ROOT)),'SHA':hashlib.sha256(f.read_bytes()).hexdigest(),'terms':terms})
 search.append({'root':rel,'filesScanned':len(files),'matchingFiles':matches})
save('有界原方案搜索记录.json',{'terms':['period_command_scope_requirement','purchase.submitRequestDraft'],'roots':search,'notGlobalNonexistenceProof':True,'meaning':'同一文件命中两词也不等已发布映射行；扫描不把Schema定义/例子当实际发行或采纳'})
save('起pin.json',pins);print('pinned',len(pins),'source domains',[(x['root'].split('/')[-1],x['filesScanned'])for x in search])
