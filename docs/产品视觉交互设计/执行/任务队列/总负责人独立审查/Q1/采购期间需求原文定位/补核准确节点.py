from pathlib import Path
import json, hashlib, datetime
R=Path('/Users/ddt/work/projects/aiagent/mrpmes')
O=Path(__file__).resolve().parent
pins=json.loads((O/'起pin.json').read_text())
def read(rel):
 p=R/rel; pins[rel]=hashlib.sha256(p.read_bytes()).hexdigest(); return json.loads(p.read_text())
def save(n,x): (O/n).write_text(json.dumps(x,ensure_ascii=False,indent=2))
rel='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/八十五当前预检范围与历史读取分流目录485.json'
x=read(rel)['profiles'][41]
assert x['commandCode']=='purchase.submitRequestDraft'
save('485准确当前范围原节点摘取.json',{'source':rel,'SHA':pins[rel],'pointer':'/profiles/41','identity':{k:x[k] for k in ['unitKey','actionVariantKey','commandCode','callerMode','owner']},'requiredCurrentTables':x['requiredCurrentTables'],'periodTablesPresent':[n for n in ['accounting_period','period_scope_state','period_command_scope_requirement'] if n in x['requiredCurrentTables']],'historicalTablesAreSeparate':x['historicalTablesAreSeparate'],'predicateSemantics':x['predicateSemantics']})
rel='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json'
x=read(rel)['$defs']['compiled.scope']['properties']
save('477仅Schema词汇的准确节点.json',{'source':rel,'SHA':pins[rel],'nodes':[{'pointer':'/$defs/compiled.scope/properties/tablePlans/items/properties/tableCode/enum/479','node':x['tablePlans']['items']['properties']['tableCode']['enum'][479]},{'pointer':'/$defs/compiled.scope/properties/requiredTableCodes/items/enum/479','node':x['requiredTableCodes']['items']['enum'][479]}]})
end=[{'path':k,'readSHA':v,'endSHA':hashlib.sha256((R/k).read_bytes()).hexdigest(),'same':v==hashlib.sha256((R/k).read_bytes()).hexdigest()} for k,v in pins.items()]
save('末pin.json',{'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'files':end,'allStable':all(x['same'] for x in end)})
save('准确定位结论.json',{'status':'NO_SELECTED_PUBLISHED_COMMAND_SCOPE_ROWS_LOCATED_IN_BOUNDED_ORIGINALS','command':'purchase.submitRequestDraft','unit':'UNIT515-b8010562e574f88f23666243','AV':'AV458-87af8b134681142b35dc','selectionPointer':'/entries/136','requirementPointer':'/tables/375','scopePointer':'/tables/374','periodPointer':'/tables/76','protocolSHA':'9ea606d1b64f6d48af4da250ca1cdc529cb4110351e6d84cd8464edf578a5594','protocolPointer':'/protocols/0','leafMapping':None,'emptyRequirementPassed':False,'payableInferred':False,'sourcePublisherVerified':False,'runtimeOrOwnerTouched':False,'boundedOriginalFilesSearched':97,'notGlobalAbsence':True,'pinStable':all(x['same'] for x in end)})
print('stable',all(x['same'] for x in end),'pins',len(end))
