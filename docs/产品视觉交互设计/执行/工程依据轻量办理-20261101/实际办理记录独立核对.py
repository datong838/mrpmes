from pathlib import Path
import json,hashlib,gzip,collections,shutil,datetime
r=Path.cwd(); rel='docs/产品视觉交互设计/执行/工程依据轻量办理-20261101'; b=r/rel
checks=[]
def check(name,ok):
 checks.append({'name':name,'passed':bool(ok)})
 if not ok: raise AssertionError(name)
for sub,tab in [('', '177'),('状态读取修后/', '178')]:
 h=json.loads((b/(sub+'浏览器实际66次办理历史.json')).read_text())['history']
 a=json.loads((b/(sub+'浏览器22项66次实际办理观察.json')).read_text())
 check(sub+'原历史与实际观察均66条',len(h)==len(a)==66)
 check(sub+'22项同稿依次编制审核签发',all([v['action'] for v in h if v['index']==i]==['draft','review','issue'] and len({v['revisionId'] for v in h if v['index']==i})==1 for i in range(22)))
 check(sub+('逐条显式178页签和对应办理' if tab=='178' else '177批次观察对应办理；旧观察未逐条存tabId'),(all(v.get('tabId')==tab for v in a) if tab=='178' else all(v.get('tabId',tab)==tab for v in a)) and [(v['index']+1,v['action']) for v in h]==[(v['index'],v['action']) for v in a])
 check(sub+'每条签发观察呈已签发',all('已签发' in v['state'] for v in a if v['action']=='issue'))
o=json.loads(gzip.decompress((b/'按需读取第1项实际完整原件.json.gz').read_bytes()))['original']
check('显式完整原件同稿同摘要',o['revisionId']==o['review']['revisionId']==o['issuance']['revisionId'] and o['contentDigest']==o['review']['contentDigest']==o['issuance']['contentDigest'])
check('第1项编制独审签发三身份不同',len({o['review']['authorId'],o['review']['reviewerId'],o['issuance']['issuedBy']})==3)
check('第1项原正文保真',o['body']==o['record']['request']['body']==o['issuance']['body'])
check('LOCAL不冒企业准入',o['issuance']['enterpriseIssued'] is False)
check('四份当前源码与最终锁相同',all(hashlib.sha256((r/v['path']).read_bytes()).hexdigest()==v['sha256'] for v in json.loads((b/'最终源码锁.json').read_text())))
(b/'实际办理记录独立核对.json').write_text(json.dumps({'passed':True,'checks':checks,'scope':'离线核对已落盘原历史/页面观察/第1项完整原件；不证明当前页活能力，不代表22份完整原文全审或整包全验'},ensure_ascii=False,indent=2)+'\n')
