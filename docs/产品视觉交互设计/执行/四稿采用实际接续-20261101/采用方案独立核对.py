# coding: utf-8
import gzip,json,pathlib,hashlib,collections
p=pathlib.Path('docs/产品视觉交互设计/执行/四稿采用实际接续-20261101');o=json.loads(gzip.decompress((p/'采用方案编制-可见完整JSON.json.gz').read_bytes()));i=o['prepared']['intent'];checks=[]
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def digest(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def c(n,v):checks.append({'name':n,'pass':bool(v)});assert v,n
def ptr(o,path):
 for k in path.lstrip('/').split('/'):o=o[int(k)] if isinstance(o,list) else o[k.replace('~1','/').replace('~0','~')]
 return o
c('方案尚未采用且当前来源一致',o['state']=='not_adopted' and o['current'] and o['head'] is None and o['pending'] is None)
c('完整方案摘要独立重算一致',digest(i)==o['prepared']['intentDigest'])
c('63项引用覆盖四稿且无路径重复',len(i['adoptionMappings'])==63 and dict(collections.Counter(x['role'] for x in i['adoptionMappings']))=={'spec':16,'route':20,'bom':7,'quality':20} and len({(x['role'],x['path']) for x in i['adoptionMappings']})==63)
c('所有目标替换值与拟采用正文相同',all(ptr(i['bodies'][x['role']],x['path'])==x['replacement'] for x in i['adoptionMappings']))
c('原三稿身份版本保全',all(i['originalNative'][k]['id']==v and i['originalNative'][k]['version']=='1' for k,v in {'spec':'4005e6f2-7199-4720-8605-1bcd4332d401','route':'5b95d68c-37b6-4444-bb99-d4c708eaf5b4','bom':'a2782b91-941b-435d-9975-ed108cec28b8'}.items()))
c('原规格高精度版本仍为字符串',i['originalNative']['productSpecObservation']['expectedVersion']=='9007199254740993')
c('新主资料与拟采用规格正文相同',i['productSpec']['id']==i['bodies']['spec']['spec']['id'] and i['productSpec']['expectedVersion']=='1')
c('拟采用三稿新父关系闭合',i['bodies']['route']['specDraft']['id']==i['proposedFutureIdentities']['spec']['draftId'] and i['bodies']['bom']['routeDraft']['id']==i['proposedFutureIdentities']['route']['draftId'])
c('质量仍为本次实际保存原修订',i['originalNative']['qualityRevisionId']=='7c7c52d1-3a3c-4a8b-a8ac-715a89ff5703')
c('布尔false及负温差保持',any(x.get('booleanValue') is False for x in i['bodies']['spec']['parameters']) and any(x.get('numberValue')=='-5' for x in i['bodies']['spec']['parameters']))
c('固定用量不变且没有编造公式',i['bodies']['bom']['lines'][0]['quantityKind']=='fixed' and i['bodies']['bom']['lines'][0]['fixedQuantity']=='9.300000' and i['bodies']['bom']['lines'][0]['scrapRatio']=='0.020000')
c('保留LOCAL资格边界',i['enterpriseNativeQualification'] is False and i['sqlTargetForeignKeysProven'] is False)
(p/'采用方案独立核对.json').write_text(json.dumps({'scope':'实际浏览器157采用前方案，不是采用结果或整包验收','checks':checks,'allPass':True,'intentDigest':o['prepared']['intentDigest']},ensure_ascii=False,indent=2)+'\n');print({'passed':len(checks)})
