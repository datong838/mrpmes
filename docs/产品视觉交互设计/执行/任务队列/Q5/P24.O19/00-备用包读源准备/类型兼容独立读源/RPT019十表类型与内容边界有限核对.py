from pathlib import Path
from collections import Counter
import json,re,hashlib
from jsonschema import Draft202012Validator,FormatChecker
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');HERE=Path(__file__).resolve().parent
RECORD=HERE.parent/'RPT019完整源参数与五连接程序已读.json'
ROWS=ROOT/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/source.rows.schema.json'
MODEL=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
startPins={str(p.relative_to(ROOT)):sha(p) for p in [RECORD,ROWS,MODEL]};record=json.loads(RECORD.read_text());schema=json.loads(ROWS.read_text());model=json.loads(MODEL.read_text());tables=record['nativeOldCodecToCurrentModelNamesAndNullabilityComparison'];checker=FormatChecker();columns=[];tableResults=[];probes=[];types=Counter();variants={};constraints=[]
def nonnull(s):
    if 'oneOf' not in s:return s,False
    assert len(s['oneOf'])==2
    non=[x for x in s['oneOf'] if x!={'type':'null'}];assert len(non)==1 and {'type':'null'} in s['oneOf'];return non[0],True

def valid(s,v):return Draft202012Validator(s,format_checker=checker).is_valid(v)
def probe(label,s,v,expect,kind='scalar encoding'):
    actual=valid(s,v);assert actual==expect,(label,actual,expect)
    probes.append({'label':label,'value':v,'schemaAccepts':actual,'expected':expect,'scope':kind})
for item in tables:
    name=item['table'];i,t=next((i,t) for i,t in enumerate(model['tables']) if t['name']==name);old=schema['$defs'][name];names={c['name'] for c in t['columns']}
    assert old['type']=='object' and old['additionalProperties'] is False and set(old['required'])==set(old['properties'])==names
    assert len(old['required'])==len(names)
    count=0
    for j,c in enumerate(t['columns']):
        prop=old['properties'][c['name']];s,nullable=nonnull(prop);typ=c['type'];types[typ]+=1;assert nullable==c['nullable'];assert valid(prop,None)==nullable
        if typ=='uuid':assert s=={'type':'string','format':'uuid'}
        elif typ=='timestamptz':assert s=={'type':'string','format':'date-time','pattern':'(?:Z|[+-][0-9]{2}:[0-9]{2})$'}
        elif typ=='bigint':assert set(s)=={'type','pattern'} and s['type']=='string'
        elif typ=='integer':assert s=={'type':'integer','minimum':-2147483648,'maximum':2147483647}
        elif typ=='text':assert s=={'type':'string'}
        elif typ.startswith('varchar'):
            assert s=={'type':'string','maxLength':int(re.fullmatch(r'varchar\((\d+)\)',typ)[1])}
        elif typ=='numeric(20,4)':assert s=={'type':'string','pattern':r'^-?(0|[1-9][0-9]{0,15})(\.[0-9]{1,4})?$'}
        elif typ=='jsonb':
            assert s=={'type':'object','additionalProperties':False,'properties':{'jsonValue':{'oneOf':[{'type':x} for x in ['object','array','string','number','boolean','null']]}},'required':['jsonValue']}
        else:raise AssertionError('unexpected current type '+typ)
        variants[(typ,json.dumps(s,sort_keys=True))]=s
        columns.append({'table':name,'column':c['name'],'currentModelPointer':f'/tables/{i}/columns/{j}','type':typ,'nullable':nullable,'columnEncodingCompatible':True,'requiredEvenWhenNullable':True,'oldScalarSchema':s});count+=1
    cc=t.get('check_constraints',[]);fk=t.get('foreign_keys',[]);constraints.append({'table':name,'currentModelPointer':f'/tables/{i}','rules':t.get('rules'),'checkConstraints':cc,'foreignKeys':fk,'unique':t.get('unique',[]),'partialUniqueIndexes':t.get('partial_unique_indexes',[]),'nullsNotDistinctUniques':t.get('nulls_not_distinct_uniques',[])})
    tableResults.append({'table':name,'columns':count,'sameNamesAndNullable':True,'scalarEncodingCompatible':True,'oldRowSchemaKeys':list(old),'currentCHECKCount':len(cc),'currentFKCount':len(fk),'CHECKandFKNotEncodedByOldRowSchema':True})
# These are scalar validation probes, not generated source rows, UUIDs or runtime observations.
for (typ,_),s in variants.items():
    if typ=='bigint':
        for v,expected in [('0',True),('1',True),('-1',True),('9007199254740993',True),('9223372036854775807',True),('-9223372036854775808',True),('9223372036854775808',False),('-9223372036854775809',False),('+1',False),('01',False),('-0',False),('1e2',False),('1.0',False),(9007199254740992,False)]:probe('signed64 canonical string: '+str(v),s,v,expected)
    elif typ=='integer':
        for v,expected in [(-2147483648,True),(2147483647,True),(-2147483649,False),(2147483648,False),(0,True),(-1,True),('1',False),(1.5,False)]:probe('signed32 integer: '+str(v),s,v,expected)
    elif typ=='numeric(20,4)':
        for v,expected in [('9999999999999999.9999',True),('-9999999999999999.9999',True),('10000000000000000',False),('0.0001',True),('1.00001',False),('1e2',False),('NaN',False),('Infinity',False),('-1.0000',True),('-0.0000',True),('01.00',False),(1,False)]:probe('numeric20,4 canonical quantum: '+str(v),s,v,expected)
    elif typ=='timestamptz':
        for v,expected in [('2000-01-01T00:00:00Z',True),('2000-01-01T08:00:00+08:00',True),('2000-01-01T00:00:00.123456Z',True),('2000-01-01T00:00:00.1234567Z',True),('2000-01-01T00:00:00',False),('2000-02-30T00:00:00Z',False),('2000-01-01T25:00:00Z',False)]:probe('RFC3339 with explicit timezone: '+v,s,v,expected,'format guard; fractional precision not limited to6')
    elif typ.startswith('varchar'):
        n=s['maxLength'];probe(typ+' exact Unicode code-point boundary',s,'🙂'*n,True);probe(typ+' over boundary',s,'🙂'*(n+1),False);probe(typ+' empty string is SQL type content, not nonempty business identity',s,'',True)
    elif typ=='uuid':
        probe('malformed UUID string with format checking',s,'not-a-uuid',False)
        assert Draft202012Validator(s).is_valid('not-a-uuid');probes.append({'label':'JSON Schema format is dormant without explicit format checker','schemaAcceptsWithoutFormatChecker':True,'scope':'consumer integration requirement, no UUID minted'})
    elif typ=='jsonb':
        for v in [{},{'x':'schema-only scalar probe'},[], 'text',1,True,None]:probe('JSONB value wrapped exactly once: '+type(v).__name__,s,{'jsonValue':v},True,'transport wrapper only, not payroll semantic schema')
        probe('JSONB wrapper permits a number beyond JS exact-integer range; inner schema still needed',s,{'jsonValue':9007199254740993},True,'JSONB value-domain shape only, not JS precision safety');probe('SQL NULL is not nonnull JSONB wrapper',s,None,False);probe('raw business JSON object is not transport wrapper',s,{'x':'value'},False);probe('empty wrapper invalid',s,{},False);probe('extra wrapper metadata invalid',s,{'jsonValue':None,'authority':True},False)
# Concrete CHECK gaps: old scalar acceptance is not a claimed row/SQL/authorization success.
gaps=[('payroll_liability_control','row_version','0','row_version>0'),('payroll_component_revision','net_effect','other',"net_effect IN ('add','subtract','not_net')"),('payroll_component_revision','amount_convention','other',"amount_convention IN ('signed','nonnegative')"),('payroll_run','revision_no',0,'revision_no>0'),('payroll_run','status','other',"status IN ('draft','calculated','reviewed','approved','posted')"),('payroll_employee_statement','currency_code','cn','uppercase three-letter currency CHECK'),('payroll_employee_statement','source_digest','not-a-digest','64 lowerhex source digest CHECK'),('payroll_payment_allocation','payroll_amount','-1.0000','payroll_amount>0'),('payroll_liability_control','liability_key','','nonempty stable identity compiler/length CHECK')]
for table,col,value,check in gaps:
    probe(table+'.'+col+' old codec scalar accepts, current guard still needed',schema['$defs'][table]['properties'][col],value,True,'missing business CHECK: '+check)
assert len(columns)==182 and len(tableResults)==10
source=record['readSourceSchemaRPT019'];assert source['properties']['modelSha256']['const']==record['historicalSourceModelSHA']
probe('old RPT019 source modelSha stays historical bound',source['properties']['modelSha256'],record['currentModelSHA'],False,'model binding boundary, not a column-type bug')
probe('old RPT019 source accepts only its declared historical model binding',source['properties']['modelSha256'],record['historicalSourceModelSHA'],True,'historical source declaration preserved')
joinSteps=[]
for program in record['readFiveJoinPrograms']:
    for step in program['steps']:
        owner=next(t for t in model['tables'] if t['name']==step['foreignKeyOwner'])
        matched=any(f['columns']==step['ownerColumns'] and f['target']==step['foreignKeyTarget'] and f['target_columns']==step['targetColumns'] for f in owner.get('foreign_keys',[]))
        assert matched
        joinSteps.append({'programId':program['programId'],'owner':step['foreignKeyOwner'],'target':step['foreignKeyTarget'],'ownerColumns':step['ownerColumns'],'targetColumns':step['targetColumns'],'exactCurrentFKSignatureMatch':matched})
endPins={str(p.relative_to(ROOT)):sha(p) for p in [RECORD,ROWS,MODEL]};assert startPins==endPins
report={'scope':'RPT-019 only; 10 selected row definitions/182 current161 columns. No other21 reports interpreted, no UUIDs/source facts/issuers/runtime/report instances created; finite scalar schema probes only.','startPins':startPins,'endPins':endPins,'modelSHA':sha(MODEL),'historicalSourceModelSHA':source['properties']['modelSha256']['const'],'typeCounts':dict(types),'tables':tableResults,'columns':columns,'probes':probes,'probeCount':len(probes),'providedFiveProgramsEightFKSteps':joinSteps,'constraintCoverageNote':'The36 SQL CHECK expressions are not explicitly implemented as row relations here; finite numeric regex already implies some NaN exclusions. Do not count all36 as independent uncovered defects.','currentConstraintReadSet':constraints,'currentCHECKCount':sum(len(t['checkConstraints']) for t in constraints),'currentFKCount':sum(len(t['foreignKeys']) for t in constraints),'limitedVerdict':'All182 current canonical column representations fit the historical codec encodings with explicit JSONB wrapping and format checks. This is not equality of accepted SQL/business domains, complete current161 constraint/authority equivalence, or permission to change only modelSha256.'}
(HERE/'RPT019十表类型与内容边界有限核对.actual.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps({'tables':len(tableResults),'columns':len(columns),'typeCounts':dict(types),'scalarProbes':len(probes),'CHECKs':report['currentCHECKCount'],'FKs':report['currentFKCount'],'pinsStable':startPins==endPins,'verdict':report['limitedVerdict']},ensure_ascii=False,indent=2))
