# coding: utf-8
from pathlib import Path
import json,re,uuid,datetime,hashlib,csv
p=Path(__file__).resolve().parent
root=p.parents[6]
base=root/'docs/system/新MES系统设计/全波次设计附件'
doc_schema=json.loads((base/'U21完整契约/equivalence447/contracts/document.ref.schema.json').read_text())
committed_schema=json.loads((base/'U25整轮审查/integration462/contracts/committed.objects.schema.json').read_text())
source_rows=json.loads((base/'U25整轮审查/integration462/contracts/source.rows.schema.json').read_text())
visited=set()
def errors(x,s,p='$'):
    visited.add(p)
    out=[]
    if '$ref' in s:
        ref=s['$ref']
        if ref=='urn:mrpmes:equivalence447:document.ref':return errors(x,doc_schema,p)
        if ref=='urn:mrpmes:integration465:subcontract454.outcome-AV458-ea658ca3a0872ffb91c4':return errors(x,outcome_schema,p)
        if ref=='urn:mrpmes:layout462:committed.objects':
            key=x['objectType'];assert {'$ref':'#/$defs/'+key}in committed_schema['oneOf']
            return errors(x,committed_schema['$defs'][key],p)
        if ref.startswith('urn:mrpmes:layout462:source.rows#/'):
            target=source_rows
            for part in ref.split('#/')[1].split('/'):target=target[part]
            return errors(x,target,p)
        raise AssertionError(ref)
    typ=s.get('type')
    good={'object':isinstance(x,dict),'array':isinstance(x,list),'string':isinstance(x,str),'null':x is None,'boolean':isinstance(x,bool)}
    if typ and not good[typ]:return [p+':type']
    if 'const'in s and x!=s['const']:out.append(p+':const')
    if 'enum'in s and x not in s['enum']:out.append(p+':enum')
    if isinstance(x,str):
        for k,op in [('minLength',lambda n:len(x)<n),('maxLength',lambda n:len(x)>n)]:
            if k in s and op(s[k]):out.append(p+':'+k)
        if 'pattern'in s and not re.search(s['pattern'],x):out.append(p+':pattern')
        if s.get('format')in ['uuid','date','date-time']:
            try:
                if s['format']=='uuid':uuid.UUID(x)
                elif s['format']=='date':datetime.date.fromisoformat(x)
                else:assert datetime.datetime.fromisoformat(x.replace('Z','+00:00')).tzinfo is not None
            except (ValueError,AssertionError):out.append(p+':format')
    if isinstance(x,dict):
        props=s.get('properties',{})
        out += [p+':required:'+k for k in s.get('required',[])if k not in x]
        if s.get('additionalProperties')is False:out += [p+':extra:'+k for k in x if k not in props]
        for k,v in x.items():
            if k in props:out+=errors(v,props[k],p+'/'+k)
    if isinstance(x,list):
        if len(x)<s.get('minItems',0)or len(x)>s.get('maxItems',float('inf')):out.append(p+':length')
        for i,v in enumerate(x):
            if 'items'in s:out+=errors(v,s['items'],p+'/'+str(i))
        if 'contains'in s:
            count=sum(not errors(v,s['contains'],p+'/contains')for v in x)
            if count<s.get('minContains',1):out.append(p+':contains')
    if 'anyOf'in s and not any(not errors(x,b,p+'/anyChoice')for b in s['anyOf']):out.append(p+':anyOf')
    if 'oneOf'in s and sum(not errors(x,b,p+'/choice')for b in s['oneOf'])!=1:out.append(p+':oneOf')
    for b in s.get('allOf',[]):out+=errors(x,b,p+'/allOf')
    if 'not'in s and not errors(x,s['not'],p+'/not'):out.append(p+':not')
    if 'if'in s:
        branch=s.get('then',{})if not errors(x,s['if'],p+'/if')else s.get('else',{})
        out+=errors(x,branch,p+'/conditional')
    return out
bs=json.loads((base/'U25整轮审查/supply467/contracts/business.AV467-4febea59e761aae295f9.schema.json').read_text())
rs=json.loads((base/'U25整轮审查/supply467/contracts/result.AV467-4febea59e761aae295f9.schema.json').read_text())
cs=json.loads((base/'U25整轮审查/supply467/contracts/core.consumption.schema.json').read_text())
fields=list(csv.DictReader((root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig')))
checks=[]
def check(value,label):
 assert value,label
 checks.append(label)
def capture(tab,tag):return {x['summary']:x['pre'] for x in json.loads((p/f'实景{tab}-{tag}-可见原字节.json').read_text())}
def decode(raw):
 b=raw.encode();cursor=0
 def lp():
  nonlocal cursor
  end=b.index(b':',cursor);n=int(b[cursor:end]);cursor=end+1;v=b[cursor:cursor+n].decode();cursor+=n;return v
 check(lp()=='aux-consumption-fixed-core.local.1','actual codec version');out={}
 for name in cs['required']:
  check(lp()==name,'actual fixed core column '+name);typ=lp();marker=b[cursor:cursor+1];cursor+=1
  check(typ==('numeric(20,6)' if name=='quantity' else 'timestamptz' if name in ['created_at','effective_at'] else 'text' if name in ['kind','origin_event_key'] else 'uuid'),'actual fixed core type '+name)
  check(marker in [b'N',b'V'],'actual LP marker');out[name]=None if marker==b'N' else lp()
 check(cursor==len(b),'LP complete bytes no tail');return out
def typecheck(table,row):
 cols=[x for x in fields if x['table']==table];check(set(row)=={x['field'] for x in cols},table+' complete161 fields')
 for f in cols:
  value=row[f['field']];label=table+'.'+f['field'];t=f['type']
  if value is None:check(f['nullable']=='True',label+' nullable');continue
  if t=='uuid':uuid.UUID(value)
  elif t=='timestamptz':check(isinstance(value,str) and datetime.datetime.fromisoformat(value.replace('Z','+00:00')).tzinfo is not None,label+' timestamp')
  elif t=='date':datetime.date.fromisoformat(value)
  elif t in ['int8','bigint']:check(isinstance(value,str) and re.fullmatch(r'[1-9][0-9]*',value) is not None and int(value)<=9223372036854775807,label+' exact int8')
  elif t.startswith('numeric'):
   precision,scale=map(int,re.findall(r'\d+',t));check(isinstance(value,str) and re.fullmatch(r'-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?',value) is not None and len(value.lstrip('-').split('.')[0])<=precision-scale and len(value.split('.')[1])<=scale,label+' native decimal')
  elif t in ['bool','boolean']:check(type(value)is bool,label+' boolean')
  elif t=='text' or t.startswith('varchar'):check(isinstance(value,str),label+' text')
  else:raise AssertionError(('unsupported161 type',label,t))
report=[]
for tab in [37,38]:
 first=None
 for tag,after in [('耗10','20.000000'),('反4','24.000000'),('另耗5','19.000000')]:
  cap=capture(tab,tag);r=json.loads(cap['读取辅料耗用原结果字节'][0]);draft=json.loads(cap['读取完整辅料耗用B原字节'][0]);araw=cap['读取本次或所选历史批准原字节'][0];sraw=cap['读取耗用完整执行来源原字节'][0];core=cap['核本件固定耗用核心与19列解码'][0];body=decode(core);v=r['nativeResultCandidate'];visited.clear()
  be=errors(draft['business'],bs);reachedR=errors(v,rs);ce=errors(body,cs);check(not be,'exact467B '+str(tab)+tag);check(reachedR==['$/sourceUsed:type'],'explicit nativeR missing sourceUsed '+str(tab)+tag);check(not ce,'exact19 core schema')
  check(draft['business']==r['business'],'actual saved B matches R');check(hashlib.sha256(core.encode()).hexdigest()==r['factCore']['contentDigest'],'actual core SHA');check(hashlib.sha256(araw.encode()).hexdigest()==r['approval']['contentDigest'],'actual approval SHA');check(hashlib.sha256(sraw.encode()).hexdigest()==r['sourceUsed']['contentDigest'],'actual execution source SHA')
  check(body==json.loads(cap['核本件固定耗用核心与19列解码'][1]),'independent Python decoder matches UI');mutation=r['actualLocalMutation'];check(mutation['physicalAfter']==after,'exact custody calculation');check(v['inventoryTxnId']is None and r['nativeAdmission']is False and r['formalQualityEffect']is False,'no inventory or formal admission')
  for typed in mutation['rows']:typecheck(typed['objectType'],typed['row'])
  check([x['objectType'] for x in mutation['rows']]==['auxiliary_consumption_fact','subcontract_aux_material','subcontract_order'],'only fact supply order published')
  check(body==mutation['fact'],'core identifies actual fact row');check(v['factId']==body['id']==r['factCore']['id'],'entity core identity');check(body['source_supply_id']==mutation['supplyBefore']['id']==mutation['supplyAfter']['id'],'actual original supply root')
  report.append({'tab':tab,'tag':tag,'key':r['key'],'schemaNodesReached':len(visited),'B_errors':be,'nativeR_expectedMissing':reachedR,'core_errors':ce,'typedRows':len(mutation['rows'])})
  if first is None:first=cap
 history=capture(tab,'后继后回读耗10')
 for title in ['读取辅料耗用原结果字节','核本件固定耗用核心与19列解码','读取本次或所选历史批准原字节','读取耗用完整执行来源原字节']:check(history[title]==first[title],f'tab{tab} old frozen '+title)
 if tab==38:check(history['读取完整辅料耗用B原字节']==first['读取完整辅料耗用B原字节'],'fixed historical B exact')
 else:check(history['读取完整辅料耗用B原字节']!=first['读取完整辅料耗用B原字节'],'preserved old37 historical B mismatch')
out={'scope':'actual UI originals finite467 schema-node/161 typed rows and independent LP decoder; not formal normal/governance/native codec/SQL','result':'pass','checks':len(checks),'rows':report,'historyB37':'known red preserved; current5 draft mixed with historical10 selection','historyB38':'fixed byte-exact original10 draft','nativeAdmission':False}
(p/'实际37-38原字节与准确字段有限核.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps(out,ensure_ascii=False))
