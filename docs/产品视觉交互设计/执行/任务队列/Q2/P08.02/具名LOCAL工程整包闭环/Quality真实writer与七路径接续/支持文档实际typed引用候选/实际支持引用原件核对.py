"""Validate saved originals as evidence; never recreate an opaque runtime owner."""
from pathlib import Path
import gzip, hashlib, json, sys, re
from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path('/Users/ddt/work/projects/aiagent/mrpmes')
RUN = Path(sys.argv[1]).resolve()
MODEL = ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
H = lambda b: hashlib.sha256(b).hexdigest()
canonical = lambda x: json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
digest = lambda x: H(canonical(x).encode())
checks = []
def ck(name, value):
    assert value, name
    checks.append({'name': name, 'pass': True})
def load(name):
    return json.loads(gzip.decompress((RUN/name).read_bytes()))
ck('required_format_checkers_available', {'date','date-time','uuid'} <= set(FormatChecker().checkers))
ck('selected_model_sha', H(MODEL.read_bytes()) == '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63')
tables = {t['name']:t for t in json.loads(MODEL.read_text())['tables']}
docs = load('actual-supporting-documents-before-body.json.gz')
support = load('actual-supporting-received-original.json.gz')
proof = load('actual-supporting-current-proof.json.gz')
accounts = {v['row']['id'] for v in docs['identity']['rows'] if v['table']=='user_account'}
seen = {}
def native_row(table, row, label):
    definition = tables[table]
    ck(label+'.columns', set(row)=={c['name'] for c in definition['columns']})
    for col in definition['columns']:
        value=row[col['name']]
        ck(label+'.'+col['name']+'.nullable', value is not None or col['nullable'])
        if value is None:
            continue
        kind=col['type']
        if kind in ('uuid','date','timestamptz'):
            schema={'type':'string','format':{'uuid':'uuid','date':'date','timestamptz':'date-time'}[kind]}
        elif kind=='bigint':
            schema={'type':'string','pattern':'^-?(0|[1-9][0-9]*)$'}
        elif kind=='integer':
            schema={'type':'integer','minimum':-2147483648,'maximum':2147483647}
        elif kind=='jsonb':
            schema={}
        elif kind=='text' or kind.startswith('varchar('):
            schema={'type':'string'}
            if kind.startswith('varchar('):
                schema['maxLength']=int(re.fullmatch(r'varchar\((\d+)\)',kind)[1])
        else:
            raise AssertionError('unhandled actual model type '+kind)
        Draft202012Validator(schema,format_checker=FormatChecker()).validate(value)
        ck(label+'.'+col['name']+'.physical_type',True)
    if table in ('contract_schema_revision','contract_command_revision','command_receipt','draft_reference_kind_mode'):
        fields = {'contract_schema_revision':('tenant_id','schema_code','schema_digest'),
                  'contract_command_revision':('tenant_id','command_code','manifest_digest'),
                  'command_receipt':('tenant_id','command_code','idempotency_key'),
                  'draft_reference_kind_mode':('tenant_id','subject_kind','reference_mode')}[table]
        key=(table,tuple(row[f] for f in fields))
        old=seen.get(key)
        ck(label+'.native_unique_tuple',old is None or old==row)
        seen[key]=row
def validate_record(record, label, registration):
    schemas = {v['id']:v for v in registration['schemas']}
    command = registration.get('command')
    if command is None:
        command=registration['commands'][record['command'].split('.')[-1]]
    for part in ('request','response','event'):
        schema=schemas[command[part+'_schema_id']]['schema_document']
        Draft202012Validator.check_schema(schema)
        Draft202012Validator(schema,format_checker=FormatChecker()).validate(record[part])
        ck(label+'.'+part+'.registered_schema',True)
    ck(label+'.request_digest',digest(record['request'])==record['requestDigest']==record['receiptRow']['payload_digest'])
    ck(label+'.actual_actor',record['request']['actorId'] in accounts and record['receiptRow']['actor_id']==record['request']['actorId'])
    ck(label+'.receipt_event',record['response']['receipt']['id']==record['receiptRow']['id']==record['event']['receiptId'])
    for i,image in enumerate(record['encodedRows']):
        row=json.loads(image['canonicalRowBytes'])
        ck(label+f'.row{i}.bytes',canonical(row)==image['canonicalRowBytes'] and digest(row)==image['rowDigest'])
        native_row(image['table'],row,label+f'.row{i}')
    for schema in registration['schemas']:
        native_row('contract_schema_revision',schema,label+'.schema.'+schema['id'])
        ck(label+'.schema_digest.'+schema['id'],digest(schema['schema_document'])==schema['schema_digest'])
    native_row('contract_command_revision',command,label+'.command')
for i,record in enumerate(docs['records']):
    validate_record(record,f'document.{i}',record['registry'])
    if record['formal']:
        formal=record['formal']
        for table,key in [('document','document'),('document_revision','revision')]:
            native_row(table,formal[key],f'document.{i}.formal.{key}')
        raw=formal['object']['utf8Bytes'].encode()
        ck(f'document.{i}.artifact_bytes',canonical(formal['artifact']).encode()==raw and H(raw)==formal['revision']['sha256'] and len(raw)==int(formal['revision']['byte_size']))
validate_record(support,'supporting',support['registration'])
reg=support['registration']; mode=reg['mode']
native_row('draft_reference_kind_mode',mode,'supporting.mode')
ck('content_mode_exact_null',mode['subject_kind']=='document_revision' and mode['reference_mode']=='content' and mode['version_column'] is None)
ck('mode_manifest_actor',mode['publisher_manifest_digest']==digest(reg['manifest']) and mode['created_by']==reg['manifest']['roles']['issuer'])
source_by_id={p['record']['formal']['revision']['id']:p['record']['formal'] for p in support['sourceProofs']}
expected={'/coveragePolicyRevisionId','/draftPolicyRevisionId'}
for i,group in enumerate(support['request']['body']['groups']):
    if group['inspectionRequirement']=='exempt':
        expected.add(f'/groups/{i}/exemptionPolicyRevisionId')
    else:
        for j,standard in enumerate(group['standards']):
            for k,_ in enumerate(standard['evidenceRevisionIds']):
                expected.add(f'/groups/{i}/standards/{j}/evidenceRevisionIds/{k}')
ck('every_document_path_once',len(support['references'])==len(expected) and {r['reference_path'] for r in support['references']}==expected)
for i,ref in enumerate(support['references']):
    formal=source_by_id[ref['sourceObjectId']]
    ck(f'reference.{i}.actual_content',ref['subject_id']==formal['subject']['id'] and ref['content_digest']==formal['revision']['sha256'] and ref['sourceRowDigest']==digest(formal['revision']))
    ck(f'reference.{i}.mode_and_schema',ref['reference_mode']=='content' and ref['expected_version'] is None and ref['modeRegistrationId']==mode['id'] and ref['content_schema_revision_id']==reg['sourceArtifactSchema']['id'])
ck('proof_same_immutable_birth',proof['birth']==support and proof['originalReceived'] and proof['currentSourceObservation'])
ck('no_279_or_writer_claim',not support['draftReferenceRowsBorn'] and not support['writerAdmissionQualified'] and not support['public139Qualified'])
lock=json.loads((RUN/'startup60-lock.json').read_text())
ck('60_sources_same_bytes',len(lock['files'])==60 and all(H((RUN/'完整运行依赖'/v['path']).read_bytes())==v['sha256'] for v in lock['files']))
transport=[]
for path in sorted(RUN.glob('*.gz')):
    packed=path.read_bytes();raw=gzip.decompress(packed);json.loads(raw)
    transport.append({'path':path.name,'compressedSHA256':H(packed),'rawSHA256':H(raw),'compressedBytes':len(packed),'rawBytes':len(raw)})
terminal=json.loads((RUN/'实际进程终态.json').read_text()) if (RUN/'实际进程终态.json').exists() else None
report={'scope':'saved actual document and supporting reference originals, registration, model columns, unique tuples, source bytes and transport; no owner recreation or full writer acceptance', 'count':len(checks),'checks':checks,'allPass':True,'transport':transport,'actualProcessTerminal':terminal,'fullRunSucceeded':bool(terminal and terminal['exitCode']==0 and (RUN/'支持文档typed引用实际结果.json').exists()),'quality279Done':False}
(RUN/'实际支持引用原件标准与运输核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':len(checks),'gzip':len(transport),'fullRunSucceeded':report['fullRunSucceeded'],'quality279Done':False}))
