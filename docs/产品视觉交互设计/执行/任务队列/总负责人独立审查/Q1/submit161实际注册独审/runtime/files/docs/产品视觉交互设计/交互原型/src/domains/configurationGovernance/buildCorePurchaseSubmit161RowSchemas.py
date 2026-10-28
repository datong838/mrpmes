#!/usr/bin/env python3
"""Generate only the new LOCAL 161 row/raw resources. Never edits original models/contracts."""
import argparse, copy, hashlib, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p/'docs/dbmodule').is_dir())
MODEL = ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
OLD = ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts'
MODEL_SHA = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
PREFIX = 'urn:mrpmes:local:purchase-submit161:1:'
END = r'$(?![\s\S])'
def canon(x):
    if isinstance(x, dict): return '{'+','.join(json.dumps(k,ensure_ascii=False)+':'+canon(x[k]) for k in sorted(x,key=lambda v:v.encode('utf-16-be'))) +'}'
    if isinstance(x, list): return '['+','.join(map(canon,x))+']'
    return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def digest(x): return hashlib.sha256(canon(x).encode()).hexdigest()
def read(p): return json.loads(p.read_text())
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def upto(n):
    s=str(n); out=[r'[1-9][0-9]{0,'+str(len(s)-2)+'}'] if len(s)>1 else []
    for i,c in enumerate(s):
        low=1 if i==0 else 0; high=int(c)-1
        if high>=low:
            atom=str(low) if low==high else '['+str(low)+'-'+str(high)+']'
            out.append(s[:i]+atom+(r'[0-9]{'+str(len(s)-i-1)+'}' if i<len(s)-1 else ''))
    return '(?:'+'|'.join(out+[s])+')'
def scalar(t):
    no_nul={'type':'string','pattern':r'^[^\u0000]*'+END}
    if t=='uuid': return {'type':'string','format':'uuid','pattern':r'^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}'+END}
    if t=='bigint': return {'type':'string','pattern':r'^(?:0|'+upto(2**63-1)+'|-'+upto(2**63)+')'+END}
    if t in ('integer','smallint'): return {'type':'integer','minimum':-32768 if t=='smallint' else -2147483648,'maximum':32767 if t=='smallint' else 2147483647}
    if t=='boolean': return {'type':'boolean'}
    if t=='date': return {'type':'string','format':'date','pattern':r'^[0-9]{4}-[0-9]{2}-[0-9]{2}'+END}
    if t in ('timestamptz','timestamptz(6)'): return {'type':'string','format':'date-time','pattern':r'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]{1,6})?(?:Z|[+-](?:0[0-9]|1[0-5]):[0-5][0-9])'+END}
    if t=='text': return no_nul
    m=re.fullmatch(r'(?:varchar|char)\((\d+)\)',t)
    if m:return {**no_nul,'maxLength':int(m[1])}
    m=re.fullmatch(r'numeric\((\d+),(\d+)\)',t)
    if m:
        p,s=map(int,m.groups());return {'type':'string','pattern':r'^(?!-0(?:\.0+)?'+END+r')-?(?:0|[1-9][0-9]{0,'+str(p-s-1)+r'})(?:\.[0-9]{1,'+str(s)+'})?'+END}
    if t=='bytea':return {'type':'string','pattern':r'^\\x(?:[0-9a-f]{2})*'+END}
    if t=='jsonb':return {'$ref':'#/$defs/__json_value'}
    if t in ('text[]','varchar(64)[]'):return {'type':'array','items':{'anyOf':[scalar(t[:-2]),{'type':'null'}]}}
    raise ValueError('unimplemented actual model type '+t)
def build():
    assert sha(MODEL)==MODEL_SHA,'selected model drift'
    model=read(MODEL);tables=model['tables'];assert len(tables)==911 and len({t['name'] for t in tables})==911
    assert sha(OLD/'source.raw.schema.json')=='2abee094ca22876e01e1f4321b1ba7921ee7fcaf900777d3993cbe0448db85a6' and sha(OLD/'source.rows.schema.json')=='15564b7d6c2a659f5a590ff9c274eb6348f811e57cb6fccd216480ecf0af0f0a','original474 source drift'
    oldraw=read(OLD/'source.raw.schema.json');oldrows=read(OLD/'source.rows.schema.json')
    types=sorted({(c['type'],c['nullable']) for t in tables for c in t['columns']})
    defs={'__json_value':{'oneOf':[{'type':'null'},{'type':'boolean'},{'type':'integer','minimum':-9007199254740991,'maximum':9007199254740991},{'type':'string','pattern':r'^[^\u0000]*'+END},{'type':'array','items':{'$ref':'#/$defs/__json_value'}},{'type':'object','propertyNames':{'pattern':r'^[^\u0000]*'+END},'additionalProperties':{'$ref':'#/$defs/__json_value'}}]}}
    scalar_map={};scalar_names={}
    for i,(t,nullable) in enumerate(types):
        key='__scalar_'+str(i);scalar_names[t,nullable]=key;scalar_map[key]={'type':t,'nullable':nullable};shape=scalar(t)
        defs[key]={'anyOf':[shape,{'type':'null'}]} if nullable and t!='jsonb' else shape
    layout=[]
    for i,t in enumerate(tables):
        name=t['name'];assert not name.startswith('__');cols=t['columns'];assert len({c['name'] for c in cols})==len(cols)
        pointer='/tables/'+str(i);dd=digest(t);cd=digest(cols)
        defs[name]={'type':'object','additionalProperties':False,'properties':{c['name']:{'$ref':'#/$defs/'+scalar_names[c['type'],c['nullable']]} for c in cols},'required':[c['name'] for c in cols],
          'x-model-pointer':pointer,'x-definition-digest':dd,'x-columns-digest':cd,'x-check-count':len(t.get('check_constraints',[])),'x-foreign-key-count':len(t.get('foreign_keys',[])),'x-unique-count':len(t.get('unique',[]))+len(t.get('nulls_not_distinct_uniques',[]))}
        layout.append({'name':name,'pointer':pointer,'columns':[{'name':c['name'],'type':c['type'],'nullable':c['nullable']} for c in cols],'definitionDigest':dd,'columnsDigest':cd})
    body={'profile':'LOCAL-PURCHASE-SUBMIT161-LAYOUT.1','modelSHA256':MODEL_SHA,'tables':layout};ld=digest(body)
    rows={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':PREFIX+'source.rows','$defs':defs,'x-model-sha256':MODEL_SHA,'x-table-count':911,'x-layout-digest':ld,'x-scalar-types':scalar_map,
      'x-profile-limits':'Finite LOCAL JSON row transmission: exact columns, safe JSON integer tokens, decimal/bigint strings, no NUL/lone surrogate; no SQL CHECK/FK/uniqueness, typed jsonb or source qualification. JSON null cannot distinguish SQL NULL and JSONB null.'}
    raw=copy.deepcopy(oldraw);raw['$id']=PREFIX+'source.raw';raw['properties']['schemaVersion']={'const':'local.purchase-submit161.source.raw.1'};raw['properties']['modelSha256']={'const':MODEL_SHA};raw['properties']['layoutDigest']={'const':ld}
    sample=copy.deepcopy(next(iter(oldraw['properties']['sets']['properties'].values())));sample['properties']['rows']['items']={}
    for original in oldraw['properties']['sets']['properties'].values():
        normalized=copy.deepcopy(original);normalized['properties']['rows']['items']={}
        assert normalized==sample,'original set-specific wrapper cannot be silently factored'
    # Preserve all completion/rows/chunks/count/digest/scopeEvidence requirements, oneOf and if/then clauses exactly.
    raw['$defs']={'table_set':sample};raw['properties']['sets']['properties']={t['name']:{'allOf':[{'$ref':'#/$defs/table_set'},{'properties':{'rows':{'items':{'$ref':PREFIX+'source.rows#/$defs/'+t['name']}}}}]} for t in tables}
    raw['x-layout-profile']=body['profile'];raw['x-row-digest-profile']='LOCAL-PURCHASE-SUBMIT161-ROW.1';raw['x-source-qualification']='All 911 allowed named keys; original optional sets/phase prohibitions preserved. Shape registration/complete/NA flags never prove query completeness or applicability.'
    for x in [rows,raw]:assert len(canon(x).encode())<=2*1024*1024,'schema exceeds 2MiB profile'
    oldnames=set(oldraw['properties']['sets']['properties']);newnames={t['name'] for t in tables}
    evidence={'model':{'path':str(MODEL.relative_to(ROOT)),'sha256':MODEL_SHA,'tableCount':911},'sourcePins':[{'path':str(p.relative_to(ROOT)),'sha256':sha(p)} for p in [OLD/'source.rows.schema.json',OLD/'source.raw.schema.json']],
      'layoutPreimage':body,'layoutDigest':ld,'manifest':{'rowDefinitionCount':911,'rowColumnCount':sum(len(t['columns']) for t in tables),'scalarTypes':scalar_map,'businessSubjectPointer':'/tables/233','businessSubjectColumns':[c['name'] for c in tables[233]['columns']]},
      'oldToNew':{'oldRowDefs':len(oldrows['$defs']),'oldSetKeys':len(oldnames),'newSetKeys':911,'addedSetKeys':sorted(newnames-oldnames),'removedSetKeys':sorted(oldnames-newnames),'old394TupleNotReused':True,'oldModelSHA':oldraw['properties']['modelSha256'],'newModelSHA':MODEL_SHA,'capturePurpose':raw['properties']['capturePurpose'],'phaseAllOfPreserved':raw['allOf']==oldraw['allOf'],'setsRequiredPreserved':raw['properties']['sets']['required']==oldraw['properties']['sets']['required'],'commonSetBodyPreservedExceptRowReference':True,'compatibilityWithOld151Asserted':False}}
    return rows,raw,evidence
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');parser.add_argument('--evidence',type=Path);a=parser.parse_args();rows,raw,e=build();outputs=[HERE/'corePurchaseSubmit161Rows.schema.json',HERE/'corePurchaseSubmit161Raw.schema.json']
    for p,x in zip(outputs,[rows,raw]):
        b=(canon(x)+'\n').encode()
        if a.check:assert p.read_bytes()==b,'generated drift '+str(p)
        else:p.write_bytes(b)
    e['outputs']=[{'path':str(p),'sha256':sha(p),'bytes':p.stat().st_size,'canonicalBytes':len(canon(x).encode())} for p,x in zip(outputs,[rows,raw])]
    if a.evidence:
        with a.evidence.open('x') as f:json.dump(e,f,ensure_ascii=False,indent=2);f.write('\n')
    print(json.dumps({'check':a.check,'layoutDigest':e['layoutDigest'],'tables':911,'outputs':e['outputs']},ensure_ascii=False))
