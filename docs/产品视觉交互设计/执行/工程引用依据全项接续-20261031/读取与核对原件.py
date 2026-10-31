from pathlib import Path
import gzip,json,hashlib
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');audit=Path(__file__).resolve().parent;index=json.loads((audit/'实际原件索引与独立核对.json').read_text());assert len(index['records'])==25
for item in index['records']:
 stored=(root/item['artifact']).read_bytes()
 if item['storage'].startswith('lossless_gzip'):
  assert hashlib.sha256(stored).hexdigest()==item['gzipSha256'];raw=gzip.decompress(stored)
 else:raw=stored
 assert hashlib.sha256(raw).hexdigest()==item['originalJsonSha256'];parsed=json.loads(raw);o=(parsed[0] if isinstance(parsed,list) else parsed)['original'];assert o['revisionId']==item['revisionId'];assert o['state']=='issued';assert o['review']['authorId']!=o['review']['reviewerId'];assert o['review']['contentDigest']==o['issuance']['contentDigest']==item['contentDigest'];assert o['issuance']['reviewId']==o['review']['id']
print('25 actual original receipts verified; lossless original JSON bytes; no current owner or permission inferred from archive')
