from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[5]
HERE=Path(__file__).resolve().parent
BASE='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
reads=[]
def read(path,pointer=''):
 p=ROOT/path;v=json.loads(p.read_text());node=v
 for part in pointer.split('/')[1:]:
  part=part.replace('~1','/').replace('~0','~');node=node[int(part)] if isinstance(node,list) else node[part]
 pin={'path':path,'pointer':pointer,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'nodeSha256':hashlib.sha256(json.dumps(node,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()};reads.append(pin)
 return node,pin
memory,mp=read('docs/project-memory/10-当前设计状态.json')
product,pp=read('docs/产品可视化/原型/public/data/product.json','/pages/5')
selected,sp=read(BASE+'finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json','/pages/5')
assert product['pageId']==selected['pageId']=='SAL-06' and product['actualActions']==selected['actualActions']==[]
submission,sup=read(BASE+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json')
fieldsPath=BASE+'finalReview517/主代理集中采用/现行583字段374外键及3目录解析读取设计517.json'
modelPath=memory['working_model']['path'];model,modelPin=read(modelPath)
fields=[]
for i in range(44,50):
 f,fp=read(fieldsPath,'/fields/'+str(i));assert f['pageId']=='SAL-06'
 ti,t=next((i,t)for i,t in enumerate(model['tables'])if t['name']==f['table'])
 ci,c=next((i,c)for i,c in enumerate(t['columns'])if c['name']==f['column'])
 col,cp=read(modelPath,f'/tables/{ti}/columns/{ci}')
 checks=[]
 for j,ck in enumerate(t.get('check_constraints',[])):
  if f['column'] in ck.get('columns',[]):
   ck,ckp=read(modelPath,f'/tables/{ti}/check_constraints/{j}');checks.append({'definition':ck,'pin':ckp})
 fields.append({'field':f,'currentFieldPin':fp,'column':col,'columnPin':cp,'constraints':checks,'coverage':'逐原件只读展示；原字段与源身份在展开详情，不提供编辑或正式动作'})
bundlePath=BASE+'product511/readers-reports-139.bundle.schema.json'
contracts=[]
for role,uri in selected['reads'].items():
 tail=uri.split(':')[-1].split('#')[0];ptr='/$defs/'+tail
 if '#' in uri:ptr+=uri.split('#')[1]
 node,pin=read(bundlePath,ptr)
 contracts.append({'role':role,'uri':uri,'pin':pin,'required':node.get('required',[]),'branches':len(node.get('oneOf',[])),'note':'原product511/139字节由517明确采用；本包不伪造161新响应或执行注册，展示模型不是完整服务响应'})
for p in ['docs/system/新MES系统设计/402-U22销售六页现行合同读投影与在手发货一致性详细设计.md','docs/system/新MES系统设计/315-U22二十五岗位责任矩阵与销售六页详细设计.md','docs/system/新MES系统设计/314-U21已发生开工发运事实核实与受控处置完整方案.md','docs/system/新MES系统设计/501-运输责任发货许可与三类原生来源整合设计.md']:
 reads.append({'path':p,'pointer':'Markdown范围见实际读源说明','sha256':hashlib.sha256((ROOT/p).read_bytes()).hexdigest()})
codeDir=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/salesHandoff'
output={'pageId':'SAL-06','name':selected['name'],'actualActionCount':0,'fieldCount':6,'formalWritePayloads':[],'executionAuthorized':False,'product':pp,'current517':sp,'current516':sup,'model':modelPin,'fields':fields,'readContracts':contracts,'codeFingerprints':[{'path':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}for p in sorted(codeDir.iterdir())if p.is_file()],'sourceNotes':'0动作不等无业务：按402正文承接跨域风险读取；未声称读取全613个入口或161全库；技术原件不替岗位界面，完整服务ACL由根后续实现。'}
(HERE/'6字段读取来源与覆盖.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
(HERE/'实际来源节点指纹.json').write_text(json.dumps(reads,ensure_ascii=False,indent=2)+'\n')
print('SAL06: 0 writes /',len(fields),'fields /',len(contracts),'read contracts /',len(reads),'pin records /',len(output['codeFingerprints']),'code files')
