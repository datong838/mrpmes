from pathlib import Path
import json,gzip,hashlib
b=Path(__file__).parent;x=json.loads(gzip.decompress((b/'187工序依据实际完整原件.json.gz').read_bytes()));o=x['original'];checks=[]
def check(n,c):assert c,n;checks.append({'name':n,'passed':True})
check('实际编审签三操作完成',len(json.loads((b/'187三条编审签实际历史.json').read_text())['history'])==3 and o['state']=='issued')
check('已签发的新稿采用实际挤压业务名称',o['body']['label']=='挤压工序类型依据' and o['issuance']['body']['label']==o['body']['label'])
check('相对候选仅名称变化，原ID版本及其它字段不改',{k:v for k,v in x['candidate'].items() if k!='label'}=={k:v for k,v in o['body'].items() if k!='label'})
check('三岗实际身份独立',len({o['review']['authorId'],o['review']['reviewerId'],o['issuance']['issuerId']})==3)
check('签发准确绑定本次独审和摘要',o['issuance']['reviewId']==o['review']['id'] and o['contentDigest']==o['review']['contentDigest']==o['issuance']['contentDigest'])
check('仍为LOCAL不冒企业准入',o['issuance']['enterpriseIssued'] is False)
(b/'实际签发原件独立核对.json').write_text(json.dumps({'allPassed':True,'checks':checks,'revisionId':o['revisionId'],'originalSha256':hashlib.sha256(gzip.decompress((b/'187工序依据实际完整原件.json.gz').read_bytes())).hexdigest(),'scope':'一项工序依据的名称/完整字段/实际独审签发；不代其余21项、整包发布或全波验收'},ensure_ascii=False,indent=2)+'\n')
print('passed',len(checks))
