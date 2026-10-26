from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[5];HERE=Path(__file__).resolve().parent
B='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
U='docs/system/新MES系统设计/全波次设计附件/U21完整契约/'
records=[]
def read(p,ptr=''):
 path=ROOT/p;x=json.loads(path.read_text());v=x
 for k in ptr.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');v=v[int(k)]if isinstance(v,list)else v[k]
 pin={'path':p,'pointer':ptr,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'nodeSha256':hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()};records.append(pin);return v,pin
m,mp=read('docs/project-memory/10-当前设计状态.json')
product,pp=read('docs/产品可视化/原型/public/data/product.json','/pages/7')
selected,sp=read(B+'finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json','/pages/7')
assert product['pageId']==selected['pageId']=='ENG-02'
bundle=B+'native489/contracts/future139.entry.bundle.schema.json';inner='/$defs/8e338d4a82047ca645fd4eb3/$defs/'
data=[('create',36,'bb57348eb3f8cde0d47a57c3','n3796b24739b3abd80372e3d5','n68c38914a844d2ef76382314'),('revise',37,'a79d0b9dd4a7e04a9f6eeec4','n7adf38c95811f7916ea7af40','ncd13cdfbe5c28a76cace093b'),('publish',38,'f36c0db69e57b9d70444b050','n4cfebc14de82f7520bb3e76a','n397c557b1deffebdcd56f127')]
entries=[]
for phase,i,outer,b,r in data:
 identity,ip=read(B+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json',f'/entries/{i}')
 old,op=read(B+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json',f'/entries/{i}')
 selected515,s515=read(B+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json',old['localOverridePointer'])
 detail,dp=read(selected515['selectedDetailedDesign']['path'],selected515['selectedDetailedDesign']['pointer'])
 pageAction=next(a for a in selected['actualActions']if a['unit']==identity['unitKey']);assert pageAction['av']==identity['actionVariantKey'] and pageAction['caller']=='interactive_main'
 outerNode,outerPin=read(bundle,'/$defs/'+outer);nativeB,bPin=read(bundle,inner+b);nativeR,rPin=read(bundle,inner+r)
 purePath=U+'chain436/contracts/business.'+identity['commandCode']+'.schema.json';pure,purePin=read(purePath)
 logical,lPin=read(B+'boundary509/contracts/five-role.bundle.schema.json','/$defs/logical-'+identity['actionVariantKey'])
 transport,tPin=read(B+'boundary509/contracts/five-role.bundle.schema.json','/$defs/transport-'+identity['actionVariantKey'])
 protocol,prPin=read(B+'protocol477/617入口612提交含二十一采购151设计选择477.json',f'/entries/{i}')
 entries.append({'phase':phase,'currentIdentity':identity,'current516Pin':ip,'inherited515':op,'detailPin':dp,'exactUnitAVCaller':{'unit':pageAction['unit'],'av':pageAction['av'],'caller':pageAction['caller'],'runtimePermissionIssued':False},'nativeOuter':outerPin,'nativeB':bPin,'nativeR':rPin,'pureB':purePin,'currentLogical':lPin,'transport':tPin,'protocol477':prPin,'payloadFields':list(nativeB['properties']['payload']['properties']),'payloadRequired':nativeB['properties']['payload']['required'],'nativeTopRequired':nativeB['required'],'resultFields':list(nativeR['properties']['result']['properties']),'resultRequired':nativeR['properties']['result']['required'],'nativeReceiptResultKind':nativeR['properties']['receipt']['properties']['resultKind']['const'],'callerNotTerminalPermission':'interactive_main是当前设计caller，不等具体六端；封闭logical没有originContext/submissionChannel，不能擅加；本包只模拟既定岗位，不实现P3/IAM/采集服务'})
model,modelPin=read(m['working_model']['path']);modelTables=[]
for name in ['domain_draft_line','route_parameter_profile_revision','route_parameter_profile_member','route_parameter_profile_member_origin']:
 i,t=next((i,t)for i,t in enumerate(model['tables'])if t['name']==name);node,pin=read(m['working_model']['path'],f'/tables/{i}');modelTables.append({'name':name,'pin':pin,'columnNames':[c['name']for c in t['columns']],'primaryKey':t['primary_key'],'checks':t['check_constraints'],'note':'原行payload精确四字段；固定正式三表不造CAS；本包不伪完整SQL运行'})
checker,checkerPin=read(U+'route-profile-checker/签发候选目录.json');parameters,parametersPin=read(U+'route-profile-checker/parameters.schema.json');line,linePin=read(U+'route-profile-checker/line_payload.schema.json');formal,formalPin=read(U+'engineering-nested-design/route_parameter_profile.content.schema.json')
codeDir=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/parameterProfiles'
out={'pageId':'ENG-02','submodule':'工序参数清单','newWorkspaceCreated':False,'actionCount':3,'scope':'3准确动作代表；专用校验/共用审核仅已存在原件，不新增本包workflow动作','product':pp,'current517':sp,'entries':entries,'model':modelPin,'modelTables':modelTables,'checker':{'pin':checkerPin,'revisionCode':checker['revisionCode'],'captureTables':len(checker['captureTables']),'comparisonTables':len(checker['comparisonTables']),'captureColumns':checker['captureColumns'],'parameters':parametersPin,'linePayload':linePin,'formalContent':formalPin},'codeFingerprints':[{'path':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}for p in sorted(codeDir.iterdir())if p.is_file()]}
(HERE/'3准确身份来源与覆盖.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');(HERE/'实际来源节点指纹.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n');print('ENG02 parameter profile:',len(entries),'identities /',len(records),'source nodes /',len(out['codeFingerprints']),'code files')
