#!/usr/bin/env python3
"""Independent finite approval-row carrier; never installs native parents or rules."""
import argparse,hashlib,json,re
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'docs/dbmodule').is_dir())
MODEL=ROOT/json.loads((HERE/'corePurchaseSubmit161ContractCatalog.json').read_text())['model']['path']
MODEL_SHA='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
NS='LOCAL-PURCHASE-SUBMIT-APPROVAL-ROWS.1'
URI='urn:mrpmes:local:purchase-submit-approval-rows:1'
SEEDS=[153,154,157,107,108,282,538,707]
END=r'$(?![\s\S])'
def canon(v):
 if isinstance(v,dict):return '{'+','.join(json.dumps(k,ensure_ascii=False)+':'+canon(v[k]) for k in sorted(v,key=lambda k:k.encode('utf-16-be')))+'}'
 if isinstance(v,list):return '['+','.join(canon(x) for x in v)+']'
 return json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def digest(v):return hashlib.sha256(canon(v).encode()).hexdigest()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def upto(n):
 s=str(n);a=[r'[1-9][0-9]{0,'+str(len(s)-2)+'}'] if len(s)>1 else []
 for i,c in enumerate(s):
  lo=1 if i==0 else 0;hi=int(c)-1
  if hi>=lo:a.append(s[:i]+(str(lo) if hi==lo else '['+str(lo)+'-'+str(hi)+']')+(r'[0-9]{'+str(len(s)-i-1)+'}' if i<len(s)-1 else ''))
 return '(?:'+'|'.join(a+[s])+')'
def scalar(t):
 if t=='uuid':return {'type':'string','format':'uuid','pattern':r'^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}'+END}
 if t=='bigint':return {'type':'string','pattern':r'^(?:0|'+upto(2**63-1)+'|-'+upto(2**63)+')'+END}
 if t=='integer':return {'type':'integer','minimum':-2147483648,'maximum':2147483647}
 if t=='boolean':return {'type':'boolean'}
 if t in ['timestamptz','timestamptz(6)']:return {'type':'string','format':'date-time','pattern':r'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z'+END}
 if t=='date':return {'type':'string','format':'date','pattern':r'^[0-9]{4}-[0-9]{2}-[0-9]{2}'+END}
 if t=='bytea':return {'type':'string','pattern':r'^\\x(?:[0-9a-f]{2})*'+END}
 if t=='jsonb':return {'$ref':'#/$defs/__json_value'}
 if t=='text':return {'type':'string','pattern':r'^[^\u0000]*'+END}
 m=re.fullmatch(r'(?:var)?char\((\d+)\)',t)
 if m:return {'type':'string','maxLength':int(m[1]),'pattern':r'^[^\u0000]*'+END}
 m=re.fullmatch(r'numeric\((\d+),(\d+)\)',t)
 if m:
  p,z=map(int,m.groups());return {'type':'string','pattern':r'^(?!-0(?:\.0+)?'+END+r')-?(?:0|[1-9][0-9]{0,'+str(p-z-1)+r'})(?:\.[0-9]{1,'+str(z)+'})?'+END}
 raise ValueError('unsupported model scalar '+t)
# Small SQL CHECK grammar. Unsupported syntax is retained verbatim, never ignored.
TOKEN=re.compile(r"\s*(?:(?P<string>'(?:[^']|'')*')|(?P<number>[0-9]+)|(?P<word>[A-Za-z_][A-Za-z_0-9]*)|(?P<op><>|<=|>=|[=<>~+(),]))")
def parse(expr):
 tokens=[];pos=0
 while pos<len(expr):
  m=TOKEN.match(expr,pos)
  if not m:raise ValueError('unsupported SQL token')
  kind=m.lastgroup;v=m.group(kind);tokens.append((kind,v));pos=m.end()
 p=0
 def eat(v):
  nonlocal p
  if p<len(tokens) and tokens[p][1].upper()==v:p+=1;return True
  return False
 def need(v):
  if not eat(v):raise ValueError('expected '+v)
 def atom():
  nonlocal p
  if eat('('):x=orr();need(')');return x
  if p>=len(tokens):raise ValueError('missing operand')
  k,v=tokens[p];p+=1
  if k=='string':return {'op':'literal','value':v[1:-1].replace("''", "'")}
  if k=='number':return {'op':'literal','value':int(v)}
  if k!='word':raise ValueError('operand')
  if v.upper()=='NULL':return {'op':'literal','value':None}
  if v.upper() in ['TRUE','FALSE']:return {'op':'literal','value':v.upper()=='TRUE'}
  if eat('('):
   args=[]
   if not eat(')'):
    args.append(add())
    while eat(','):args.append(add())
    need(')')
   if v.lower() not in ['num_nonnulls','octet_length','jsonb_typeof','jsonb_array_length','length','btrim']:raise ValueError('unknown SQL function')
   return {'op':'call','name':v.lower(),'args':args}
  return {'op':'column','name':v}
 def add():
  x=atom()
  while eat('+'):x={'op':'+','left':x,'right':atom()}
  return x
 def pred():
  nonlocal p
  x=add()
  if eat('IS'):
   inv=eat('NOT');need('NULL');return {'op':'is_not_null' if inv else 'is_null','value':x}
  inv=eat('NOT')
  if eat('IN'):
   need('(');xs=[add()]
   while eat(','):xs.append(add())
   need(')');return {'op':'not_in' if inv else 'in','value':x,'items':xs}
  if inv:raise ValueError('unsupported NOT')
  if p<len(tokens) and tokens[p][1] in ['=','<>','<','>','<=','>=','~']:
   op=tokens[p][1];p+=1;return {'op':op,'left':x,'right':add()}
  return x
 def andd():
  xs=[pred()]
  while eat('AND'):xs.append(pred())
  return xs[0] if len(xs)==1 else {'op':'and','items':xs}
 def orr():
  xs=[andd()]
  while eat('OR'):xs.append(andd())
  return xs[0] if len(xs)==1 else {'op':'or','items':xs}
 ast=orr()
 if p!=len(tokens):raise ValueError('trailing SQL tokens')
 return ast
# Only Schema-expressible CHECK fragments. Cross-field checks stay in finite JS.
def shape_ast(a,cols):
 op=a['op']
 if op in ['=','<>'] and a['left']['op']=='is_null' and a['right']['op']=='is_null':
  left=shape_ast(a['left'],cols);right=shape_ast(a['right'],cols)
  if left is not None and right is not None:return {'anyOf':[{'allOf':[left,({'not':right} if op=='<>' else right)]},{'allOf':[{'not':left},(right if op=='<>' else {'not':right})]}]}
 if op in ['and','or']:
  shapes=[shape_ast(x,cols) for x in a['items']]
  return {('allOf' if op=='and' else 'anyOf'):shapes} if all(x is not None for x in shapes) else None
 if op in ['is_null','is_not_null'] and a['value']['op']=='column':return {'properties':{a['value']['name']:({'type':'null'} if op=='is_null' else {'not':{'type':'null'}})}}
 if op in ['in','not_in'] and a['value']['op']=='column' and all(x['op']=='literal' for x in a['items']):
  n=a['value']['name'];v=[x['value'] for x in a['items']];sh={'enum':v} if op=='in' else {'not':{'enum':v}}
  return {'properties':{n:{'anyOf':[{'type':'null'},sh]}}}
 if op in ['=','~','>','>='] and a['left']['op']=='column' and a['right']['op']=='literal':
  n=a['left']['name'];v=a['right']['value'];t=cols[n]['type']
  if op=='=':sh={'const':v}
  elif op=='~':sh={'pattern':v}
  elif v in [0,1] and (op=='>' and v==0 or op=='>=' and v==1):sh={'pattern':'^'+upto(2**63-1)+END} if t=='bigint' else {'minimum':1} if t=='integer' else None
  else:sh=None
  return {'properties':{n:{'anyOf':[{'type':'null'},sh]}}} if sh is not None else None
 return None
def build():
 assert sha(MODEL)==MODEL_SHA,'selected model drift'
 model=json.loads(MODEL.read_text());assert len(model['tables'])==911
 by={t['name']:(i,t) for i,t in enumerate(model['tables'])};names={model['tables'][i]['name'] for i in SEEDS};q=list(names)
 while q:
  for f in by[q.pop()][1].get('foreign_keys',[]):
   if f['target'] not in names:names.add(f['target']);q.append(f['target'])
 types=sorted({c['type'] for n in names for c in by[n][1]['columns']});defs={'__json_value':{'oneOf':[{'type':'null'},{'type':'boolean'},{'type':'integer','minimum':-9007199254740991,'maximum':9007199254740991},{'type':'string','pattern':r'^[^\u0000]*'+END},{'type':'array','items':{'$ref':'#/$defs/__json_value'}},{'type':'object','propertyNames':{'pattern':r'^[^\u0000]*'+END},'additionalProperties':{'$ref':'#/$defs/__json_value'}}]}}
 scalarIds={t:'__scalar_'+str(i) for i,t in enumerate(types)}
 for t,key in scalarIds.items():defs[key]=scalar(t)
 tables={}
 for i,t in enumerate(model['tables']):
  n=t['name']
  if n not in names:continue
  cols={c['name']:c for c in t['columns']};props={c['name']:({'anyOf':[{'$ref':'#/$defs/'+scalarIds[c['type']]},{'type':'null'}]} if c['nullable'] and c['type']!='jsonb' else {'$ref':'#/$defs/'+scalarIds[c['type']]}) for c in t['columns']};checks=[];shapes=[]
  for ck in t.get('check_constraints',[]):
   try:ast=parse(ck['expression']);sh=shape_ast(ast,cols)
   except (ValueError,KeyError) as e:ast=None;sh=None
   checks.append({'source':ck,'ast':ast,'finiteEvaluationSupported':ast is not None,'schemaRepresented':sh is not None})
   if sh:shapes.append(sh)
  generated=[]
  for c in t['columns']:
   if c.get('generated'):
    match=re.fullmatch("'([^']+)'",c.get('generation_expression',''))
    generated.append({'column':c['name'],'expression':c.get('generation_expression'),'finiteEvaluationSupported':bool(match),'constant':match[1] if match else None})
    if match:shapes.append({'properties':{c['name']:{'const':match[1]}}})
  defs[n]={'type':'object','additionalProperties':False,'properties':props,'required':list(props),'allOf':shapes} if shapes else {'type':'object','additionalProperties':False,'properties':props,'required':list(props)}
  tables[n]={'pointer':'/tables/'+str(i),'definitionDigest':digest(t),'columnsDigest':digest(t['columns']),'definition':t,'checks':checks,'generated':generated,'typedJsonbPending':[{'column':c['name'],'jsonContract':c.get('json_contract'),'qualified':False} for c in t['columns'] if c['type']=='jsonb']}
 layout={'namespace':NS,'modelSHA256':MODEL_SHA,'seedPointers':['/tables/'+str(i) for i in SEEDS],'tables':[{'name':n,'pointer':t['pointer'],'definitionDigest':t['definitionDigest'],'columnsDigest':t['columnsDigest']} for n,t in tables.items()]}
 catalog={'namespace':NS,'profileVersion':'1','model':{'path':str(MODEL.relative_to(ROOT)),'sha256':MODEL_SHA,'tableCount':911},'closurePolicy':'all static FK targets recursively from eight exact seeds, including nullable alternatives; catalog membership does not require absent branches to be fabricated','seedPointers':layout['seedPointers'],'tableCount':len(tables),'tables':tables,'layout':layout,'layoutDigest':digest(layout),'rowDigestProfile':'LOCAL-PURCHASE-SUBMIT-APPROVAL-ROW.1','carrierProfile':{'timestamp':'UTC6 Z only, finite LOCAL subset, not general PG timestamptz codec compatibility','numeric':'exact decimal strings; no float','jsonb':'finite JSON structure only; SQL NULL versus JSON null unresolved; no typed contract currentness'},'qualified':False,'foreignKeysQualified':False,'SQLChecksProven':False,'sourceComplete':False,'issuerQualified':False,'approvalProduced':False}
 schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':URI,'$comment':'Independent LOCAL row shape. No source/FK/typed JSON or native registration qualification. $defs contains exact complete row carriers.','type':'object','additionalProperties':False,'properties':{'namespace':{'const':NS},'table':{'enum':list(tables)},'row':{}},'required':['namespace','table','row'],'allOf':[{'if':{'properties':{'table':{'const':n}}},'then':{'properties':{'row':{'$ref':'#/$defs/'+n}}}} for n in tables],'$defs':defs}
 for x in [catalog,schema]:assert len(canon(x).encode())<2*1024*1024,'new document exceeds command codec bound'
 return catalog,schema
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');ap.add_argument('--evidence',type=Path);a=ap.parse_args();cat,sch=build();outs=[]
 for name,obj in [('corePurchaseSubmitApprovalRowCatalog.json',cat),('corePurchaseSubmitApprovalRows.schema.json',sch)]:
  p=HERE/name;b=(canon(obj)+'\n').encode()
  if a.check:assert p.read_bytes()==b,'generated drift '+name
  else:p.write_bytes(b)
  outs.append({'path':str(p),'sha256':sha(p),'bytes':len(b)})
 result={'check':a.check,'tableCount':cat['tableCount'],'layoutDigest':cat['layoutDigest'],'outputs':outs,'finiteChecks':sum(x['finiteEvaluationSupported'] for t in cat['tables'].values() for x in t['checks']),'pendingChecks':sum(not x['finiteEvaluationSupported'] for t in cat['tables'].values() for x in t['checks'])}
 if a.evidence:
  with a.evidence.open('x') as f:json.dump(result,f,indent=2);f.write('\n')
 print(json.dumps(result))
