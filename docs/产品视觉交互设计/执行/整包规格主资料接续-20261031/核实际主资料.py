from pathlib import Path
import json,hashlib
p=Path(__file__).resolve().parent
first=json.loads((p/'06-154主资料第3版原记录.json').read_text())
last=json.loads((p/'13-154撤权恢复跨页后原记录.json').read_text())
assert first['row']==last['row'] and first['history']==last['history']
assert last['row']['row_version']=='3' and last['row']['customer_item_code'] is None
assert last['row']['id']!=last['origin']['nativeSpecId']
assert last['origin']['nativeSpecObservedVersion']=='9007199254740993'
assert last['rowDigest']==hashlib.sha256(last['canonicalRowBytes'].encode()).hexdigest()
assert json.loads(last['canonicalRowBytes'])==last['row']
h=last['history'];assert len(h)==3
assert [x['result']['row_version'] for x in h]==['1','2','3']
assert [x['result']['status'] for x in h]==['active','inactive','active']
assert all(x['result']['id']==last['row']['id'] for x in h)
for n in (1,2):
 assert h[n]['before']==h[n-1]['result']
 assert h[n]['request']['expectedVersion']==str(n) and h[n]['request']['reason']
assert len({x['receiptId'] for x in h})==3
assert '当前只能查看' in (p/'07-154撤编制权仍可读不可写.txt').read_text()
assert '当前不能读取规格资料' in (p/'08-154撤读取权隐藏资料.txt').read_text()
assert '当前只能查看' in (p/'09-154恢复读取不恢复写权.txt').read_text()
result={'passed':True,'id':last['row']['id'],'versions':['1','2','3'],'history':3,'scope':'154实际页面原记录与撤权/恢复/跨页观察独立核对；非全整包或企业原主档'}
(p/'实际主资料原记录独立核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False))
