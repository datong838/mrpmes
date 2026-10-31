# coding: utf-8
import gzip,json,pathlib,hashlib,collections
p=pathlib.Path('docs/产品视觉交互设计/执行/工程依据实际接续-20261101'); h=json.loads(gzip.decompress((p/'工程依据75条审签原记录.json.gz').read_bytes()));o=json.loads(gzip.decompress((p/'完整可见原记录-2.json.gz').read_bytes()))['original'];rows=h['history'];checks=[]
def c(n,v): checks.append({'name':n,'pass':bool(v)}); assert v,n
c('实际依据历史当前且非企业运行',h['state']=='current' and h['enterpriseIssued'] is False)
c('25项均有编制独审签发三条成功历史',len(rows)==75 and set(x['index'] for x in rows)==set(range(25)) and all([x['action'] for x in rows if x['index']==i]==['draft','review','issue'] for i in range(25)))
c('每项历史保持同一固定修订',all(len(set(x['revisionId'] for x in rows if x['index']==i))==1 for i in range(25)))
positions={(x['index'],x['action']):i for i,x in enumerate(rows)}
c('单位签发先于数值参数编制',all(positions[(i,'issue')]<positions[(j,'draft')] for i,j in [(0,5),(1,9),(2,10)]))
c('两个工序和参数定义先签发再编清单',all(positions[(i,'issue')]<positions[(j,'draft')] for j,dep in [(14,[10,11,12,13]),(16,[10,11,12,15])] for i in dep))
c('规格要求与末级投料前置已签发',positions[(18,'issue')]<positions[(21,'draft')] and positions[(22,'issue')]<positions[(24,'draft')])
c('末级投料完整原件已审核签发且当前',o['state']=='issued' and o['current'] and o['review']['decision']=='approve' and o['issuance']['revisionId']==o['revisionId'] and o['issuance']['reviewId']==o['review']['id'])
c('末级投料三岗位身份分离',len({o['review']['authorId'],o['review']['reviewerId'],o['issuance']['issuedBy']})==3)
c('末级投料按原物料集合不展开子清单',o['body']['effect']=='terminal_material_no_child_bom_expansion' and o['body']==o['issuance']['body'] and len(o['body']['nativeItemIds'])==1)
c('原高精度版本号仍为字符串',o['origin']['specObservedVersion']=='9007199254740993')
result={'scope':'25项实际UI审签历史结构与依赖顺序、选中第25项完整原件独立核对；不冒25项全原件审验','checks':checks,'allPass':True,'counts':dict(collections.Counter(x['kind'] for x in rows if x['action']=='issue')),'limits':['本次保全75条成功历史摘要和第25项完整原件，尚未逐项下载25份完整原件','主资料登记UI已成功，采用在补25项前被来源不足阻断；补齐后尚未核回采用','原浏览器焦点/CDP观察超时，不证明会话结束或业务失败；不得重载或重复提交']}
(p/'工程依据实际历史独立核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print({'passed':len(checks),'issued':len(rows)//3})
