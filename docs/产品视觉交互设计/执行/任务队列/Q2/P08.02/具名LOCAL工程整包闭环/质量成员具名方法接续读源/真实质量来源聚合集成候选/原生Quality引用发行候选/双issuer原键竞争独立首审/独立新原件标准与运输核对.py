from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
R=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源/真实质量来源聚合集成候选/原生Quality引用发行候选/双issuer原键竞争独立首审')
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
h=lambda x:hashlib.sha256(x).hexdigest()
facts=[]
def ck(n,v):
 assert v,n
 facts.append({'name':n,'pass':True})
cat=json.loads(next((R/'完整运行依赖').rglob('localEngineeringQualityNativeReferenceCatalog.json')).read_text())
records=[]
for name in ['winner-B-original.json.gz','P1-original.json.gz','P2-original.json.gz']:
 r=json.load(gzip.open(R/name,'rt'));records.append(r);reg=r['registration'];schemas=reg['schemas']
 for part,value in [('request',r['request']),('response',r['response']),('event',r['event'])]:
  index=['request','response','event'].index(part);errs=list(Draft202012Validator(schemas[index]['schema_document'],format_checker=FormatChecker()).iter_errors(value));ck(name+'/'+part+'_registered_full_schema',not errs)
 ck(name+'/requestDigest_exact',h(canon(r['request']).encode())==r['requestDigest']==r['receiptRow']['payload_digest']);ck(name+'/BRE_receipt_links',r['response']['receipt']['id']==r['receiptRow']['id']==r['event']['receiptId']);
 for t,rows in [('business_subject',r['subjects']),('command_receipt',[r['receiptRow']])]:
  cols=cat['tables'][t]['definition']['columns'];ck(name+'/'+t+'_full_columns',all(set(x)=={c['name'] for c in cols} for x in rows))
 for encoded in r['encodedRows']:
  row=json.loads(encoded['canonicalRowBytes']);ck(name+'/'+encoded['table']+'/'+row['id']+'_canonical_digest',canon(row)==encoded['canonicalRowBytes'] and h(encoded['canonicalRowBytes'].encode())==encoded['rowDigest'])
 ck(name+'/no279_or_application',not r['draftReferenceRowsBorn'] and not r['writerAdmissionQualified'] and not r['naturalPersonObserved'] and not any(x['table']=='domain_draft_reference' for x in r['encodedRows']))
ck('shared_574_rows_command_exact',all(r['registration']==records[0]['registration'] for r in records));ck('different_keys_have_distinct_receipts',len({r['receiptRow']['id'] for r in records})==3);ck('all_native_targets_bridged_exactly',all(all(any(s['id']==x['subject_id'] and s['subject_kind']==x['target_kind'] and s['object_id']==x['sourceObjectId'] for s in r['subjects']) for x in r['references']) for r in records))
transport=[]
for p in sorted(R.glob('*.gz')):
 raw=gzip.decompress(p.read_bytes());json.loads(raw);transport.append({'path':p.name,'gzipSha256':h(p.read_bytes()),'rawSha256':h(raw),'rawBytes':len(raw)})
lock=json.loads((R/'startup51-lock.json').read_text());ck('51_end_bytes_equal',all(h((R/'完整运行依赖'/x['path']).read_bytes())==x['sha256'] for x in lock['files']));(R/'独立新原件标准与运输核对.json').write_text(json.dumps({'scope':'bounded standard B/R/E/native row/canonical associations of actual 3 issuance records; not native139/279/writer admission','checks':facts,'count':len(facts),'allPass':True,'transport':transport},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'count':len(facts),'allPass':True,'transport':len(transport)}))
