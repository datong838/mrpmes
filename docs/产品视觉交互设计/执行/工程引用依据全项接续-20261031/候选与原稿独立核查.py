from pathlib import Path
import json
r=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行');d=r/'工程引用依据全项接续-20261031';p=json.loads((d/'148-剩余24项候选原文.json').read_text());a=r/'三稿保存原行-20261031';sp=json.loads((a/'148-规格实际保存原件.json').read_text());rt=json.loads((a/'148-路线实际保存原件.json').read_text());bm=json.loads((a/'148-用料实际保存原件-v2.json').read_text());bs=sp['head']['body'];br=rt['head']['body'];bb=bm['head']['body'];checks=[]
def check(i,ok,scope):
 assert ok,(i,scope)
 checks.append({'index':i,'passed':True,'scope':scope})
for x in p:
 i=x['index'];b=x['candidate'];assert x['original'] is None
 if i==2:
  u=next(u for u in sp['sourceSnapshot']['units']['original'] if u['id']==b['nativeUnitId']);check(i,b['code']==u['code'] and b['dimension']==u['dimension'],'温差单位与实际规格来源一致，非绝对温度')
 elif i in [3,4,5]:
  ids=[z.get('uomId') for s in br['steps'] for z in s['parameters']]+[bb['quantityBasis']['basisUom']['id']]+[z['uom']['id'] for z in bb['lines']];check(i,b['nativeUnitId'] in ids and b['dimension']=={3:'temperature',4:'count',5:'mass'}[i],'当前路线/用料实际引用；维度另按准确单位合同核，不推企业发布历史')
 elif 6<=i<=10:
  v=next(v for v in sp['sourceSnapshot']['definitions']['original'] if v['id']==b['nativeDefinitionId']);check(i,all(b[k]==v.get(j) for k,j in [('nativeRevisionId','revisionId'),('code','code'),('label','name'),('valueKind','storageValueKind')]) and b['nativeUnitId']==v.get('uomId') and b['minimum']==v.get('min') and b['maximum']==v.get('max') and b['allowedTextValues']==v.get('allowedValues',[]),'实际固定规格定义及类型/单位/范围/枚举逐项对应')
 elif 11<=i<=13:
  vals=[v for s in br['steps'] for v in s['parameters'] if v['definitionId']==b['nativeDefinitionId']];check(i,bool(vals) and all(v['definitionRevisionId']==b['nativeRevisionId'] and v['valueKind']==b['valueKind'] and v.get('uomId')==b['nativeUnitId'] for v in vals),'实际原参数版本/类型/单位；本独立路线原合同数值有符号六位，文本1—2000，不借145参数清单批准')
 elif i in [14,16]:
  steps=[s for s in br['steps'] if s['operationType']==b['nativeOperationType']];check(i,bool(steps) and b['allowSubcontract']==any(s['allowSubcontract'] for s in steps) and b['minimumStandardMinutes']=='0' and b['maximumYieldRatio']=='1','当前工序CAS和本独立路线原合同工时/收得率边界；不产生现场执行许可')
 elif i in [15,17]:
  s=next(s for s in br['steps'] if s['parameterProfileRevisionId']==b['nativeRevisionId']);check(i,s['operationType']==b['nativeOperationType'] and sorted(v['definitionRevisionId'] for v in s['parameters'])==sorted(v['definitionRevisionId'] for v in b['members']) and all(v['required'] is True for v in b['members']),'仅148独立路线固定必要集合：原保存器要求与baseline参数数量相等；不套有可选成员的实际profileReader路径')
 elif i==18:
  v=next(v for v in sp['sourceSnapshot']['drawings']['original'] if v['id']==b['nativeRevisionId']);check(i,json.loads(b['bodyText'])==v['content'],'实际JSON图纸说明内容，不冒真实上传图纸/检疫')
 elif i in [19,20,21]:
  v={'spec':bs,'route':br,'bom':bb}[b['domain']];check(i,v['draftPolicyRevisionId']==b['nativeRevisionId'] and b['requireFullReplacement'] and b['preservePreviousRevision'],'原政策固定修订、完整替换及保历史要求')
 elif i==22:
  v=sp['sourceSnapshot']['specPolicy']['original'];q=v['parameters'];check(i,b['nativeRevisionId']==bs['engineeringSpecPolicyRevisionId'] and b['nativeSpec']==bs['spec'] and b['requiredBuiltinFields']==q['requiredBuiltinFieldCodes'] and b['requiredDefinitionRevisionIds']==q['requiredDefinitionRevisionIds'] and b['optionalDefinitionRevisionIds']==q['optionalDefinitionRevisionIds'] and b['requireDrawing']==q['requireDrawing'] and b['alloyGrades']==v['dictionaries']['alloyGrades'],'完整规格政策准确必填/可选集合不互换')
 elif i==23:check(i,any(v['materialItem']==b['nativeItem'] and v['uom']==b['nativeUom'] and v['componentResolution']['kind']=='terminal_input' for v in bb['lines']),'本实际铝棒/千克CAS及末级物料含义')
 elif i==24:check(i,b['nativeRevisionId']==bb['quantityPolicyRevisionId'] and b['maximumQuantityPrecision']==6 and b['positiveBasisRequired'] and b['scrapRatioMinimum']=='0' and b['scrapRatioMaximum']=='1','原用量合同六位精度/正基准/损耗比例')
 elif i==25:check(i,sorted(b['nativeItemIds'])==sorted(set(v['materialItem']['id'] for v in bb['lines'] if v['componentResolution'].get('terminalPolicyRevisionId')==b['nativeRevisionId'])),'本末级投料政策完整物料集合，不造子清单展开')
(d/'候选与实际三原稿独立核对.json').write_text(json.dumps({'passed':True,'checks':checks,'scope':'逐项核原始材料及现行本独立源保存合同；不代当前owner读权/企业发行准入'},ensure_ascii=False,indent=2)+'\n');print(len(checks),'passed')
