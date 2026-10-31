# coding: utf-8
from pathlib import Path
import json,gzip,hashlib,collections
p=Path('docs/产品视觉交互设计/执行/四稿采用实际接续-20261101');v=json.loads(Path('/Users/ddt/Downloads/工程整包-五项校验-原记录.json').read_bytes());s=json.loads(Path('/Users/ddt/Downloads/工程整包-四稿冻结提交-原记录.json').read_bytes());a=v['sourceArchive'];nodes={x['id']:x['node'] for x in a['nodes']};checks=[]
def canon(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def sha(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def c(n,x):checks.append({'name':n,'pass':bool(x)});assert x,n
def at(path):
 node=a['root']
 for part in path: node=dict(nodes[node]['entries'])[part] if nodes[node]['kind']=='object' else nodes[node]['items'][int(part)]
 return node
def decode(node):
 x=nodes[node]
 if x['kind']=='scalar':return x['value']
 if x['kind']=='array':return [decode(k) for k in x['items']]
 return {k:decode(t) for k,t in x['entries']}
policy=decode(at(['policies','body']));intent=decode(at(['source','request','intent']));sourceReview=decode(at(['source','review']));content=decode(at(['bundle','content']));bundleRow=decode(at(['bundle','bundleRow']));
c('报告与提交原请求摘要独立匹配',sha(v['request'])==v['requestDigest'] and sha(s['request'])==s['requestDigest'])
c('五个具名检查真实返回通过且无问题',v['diagnostics']['actualCheckerCount']==5 and {x['code'] for x in v['diagnostics']['checks']}=={'identity','route_graph','bom_graph','quality_standard','spec_requirements'} and all(x['outcome']=='passed' and not x['issues'] for x in v['diagnostics']['checks']))
c('校验回执报告事件同一结果',v['report']['receipt_id']==v['response']['receipt']['id'] and v['report']['outcome']=='passed' and v['report']['bundle_revision_id']==s['resolution']['bundle_revision_id'])
c('无损原件DAG节点逐个摘要与根存在',len(nodes)==len(a['nodes']) and a['root'] in nodes and all(sha(x['node'])==x['id'] for x in a['nodes']))
c('规则报告有效期900秒且批准独立',policy['validation']['reportLifetimeSeconds']==900 and policy['workflow']['approvalLifetimeSeconds']==900 and policy['workflow']['independentReviewerRequired'] is True)
c('规则明确缺源不全及违规失败',policy['validation']['missingSourceOutcome']=='incomplete' and policy['validation']['knownViolationOutcome']=='failed')
c('原采用批准固定同一方案摘要',sourceReview['decision']=='approve' and sourceReview['intentDigest']==sha(intent))
c('原四稿63引用及父闭合未变',dict(collections.Counter(x['role'] for x in intent['adoptionMappings']))=={'spec':16,'route':20,'bom':7,'quality':20} and intent['bodies']['route']['specDraft']['id']==intent['proposedFutureIdentities']['spec']['draftId'])
c('原false负值与固定用量保真',any(x.get('booleanValue') is False for x in intent['bodies']['spec']['parameters']) and any(x.get('numberValue')=='-5' for x in intent['bodies']['spec']['parameters']) and intent['bodies']['bom']['lines'][0]['fixedQuantity']=='9.300000')
c('冻结引用本次通过报告',s['validationReportId']==v['report']['id'] and s['resolution']['validation_report_id']==v['report']['id'])
c('四稿从1版draft一并变2版submitted',len(s['transitions'])==4 and all(x['from_state']=='draft' and x['to_state']=='submitted' and x['from_version']=='1' and x['to_version']=='2' for x in s['transitions']))
c('实际四稿头均为submitted2版',len(s['submittedDraftRows'])==4 and all(x['state']=='submitted' and x['version']=='2' for x in s['submittedDraftRows'].values()))
c('仍未批准发布或企业实施',v['formalConversion'] is None and s['formalConversion'] is None and s['actualApprovalBinding'] is None and v['enterpriseIssued'] is False and s['originalM5RuntimeQualified'] is False)
out={'scope':'浏览器157实际校验与冻结提交原件；节点摘要全核，不声称完整目标/发布完成','checks':checks,'allPass':True,'reportId':v['report']['id'],'expiresAt':v['report']['expires_at'],'bundleRevisionId':v['report']['bundle_revision_id'],'submissionResolutionId':s['resolution']['id'],'archiveNodeCount':len(nodes),'limits':['固定历史通过不证明当前报告仍可消费，后续每次重核原读权和时窗','当前无原子发布结果']};(p/'实际校验冻结原件独立核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print({'passed':len(checks),'archiveNodes':len(nodes)})
