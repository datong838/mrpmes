from pathlib import Path
import json,hashlib,uuid,re
from decimal import Decimal
P=Path(Path('/tmp/m5-writer-stage-dir').read_text().strip());source=P/'owned-stage-public-ports-3374041c-3b70-4263-801a-e8c3c66535b9.json';a=json.loads(source.read_text());modelPath=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json');raw=modelPath.read_bytes();assert hashlib.sha256(raw).hexdigest()=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';model=json.loads(raw);tables={x['name']:x for x in model['tables']};plan=a['artifacts']['stage']['plan'];checks=[]
for name,rows in plan['physicalRows'].items():
 definition=tables[name];columns={x['name']:x for x in definition['columns']}
 for row in rows:
  errors=[]
  if set(row)!=set(columns):errors.append('exact_161_column_set')
  for key,c in columns.items():
   value=row[key];kind=c['type']
   if value is None:
    if not c['nullable']:errors.append(key+':nonnull')
    continue
   if kind=='uuid':
    try:assert isinstance(value,str) and str(uuid.UUID(value))==value.lower()
    except Exception:errors.append(key+':uuid')
   elif kind=='bigint':
    if not isinstance(value,str) or not re.fullmatch(r'(?:0|-?[1-9][0-9]*)',value) or not -(2**63)<=int(value)<2**63:errors.append(key+':bigint')
   elif kind=='integer':
    if not isinstance(value,int) or isinstance(value,bool) or not -(2**31)<=value<2**31:errors.append(key+':integer')
   elif kind.startswith('varchar'):
    if not isinstance(value,str) or '\0' in value or len(value)>int(re.search(r'\((\d+)\)',kind).group(1)):errors.append(key+':varchar')
   elif kind.startswith('numeric'):
    if not isinstance(value,str) or not re.fullmatch(r'-?[0-9]{1,14}(?:\.[0-9]{1,6})?',value):errors.append(key+':numeric20_6')
   elif kind=='date':
    from datetime import date
    try:assert date.fromisoformat(value).isoformat()==value
    except Exception:errors.append(key+':date')
   elif kind=='timestamptz':
    if not isinstance(value,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z',value):errors.append(key+':utc6')
   else:errors.append(key+':unsupported_type_'+kind)
  if name=='purchase_request_line':
   assert Decimal(row['quantity'])>0 and row['line_no']>0
   for key in [c for c in columns if c.startswith('approved_')]:assert key in row and row[key] is None
  checks.append({'table':name,'id':row['id'],'columnCount':len(columns),'pass':not errors,'errors':errors})
out=P/('owned-stage-actual161-physical-columns-'+str(uuid.uuid4())+'.json');out.write_text(json.dumps({'source':str(source),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'model':str(modelPath),'modelSHA256':hashlib.sha256(raw).hexdigest(),'checks':checks,'scope':'actual native161 column sets, scalar bounds, allnineapprovedNULL and positive candidate quantity/line_no; not FK/SQL/approval or existing physical facts'},ensure_ascii=False,indent=2)+'\n');print(out);print(json.dumps(checks));assert len(checks)==6 and all(x['pass'] for x in checks)
