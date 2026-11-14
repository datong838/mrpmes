from pathlib import Path
import gzip,json,hashlib
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');e=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环';index=json.loads((e/'实际校验发布目标修后.json').read_text());f=e/index['file'];raw=gzip.decompress(f.read_bytes());sha=hashlib.sha256(raw).hexdigest();assert sha==index['uncompressedSha256'];wire=json.loads(raw);del raw;nodes={x['id']:x['node']for x in wire['nodes']}
def read(i):
 n=nodes[i]
 if n['kind']=='scalar':return n['value']
 if n['kind']=='array':return [read(x)for x in n['items']]
 return {k:read(v)for k,v in n['entries']}
def pointer(i,keys):
 trace=[]
 for k in keys:
  n=nodes[i];trace.append({'nodeId':i,'key':k});i=n['items'][int(k)]if n['kind']=='array'else next(v for key,v in n['entries']if key==k)
 return i,trace
base,tr=pointer(wire['root'],['validationRecord']);paths={'report':['report'],'bundle':['sourceArchive'],'publishCommand':['commandRows','publish'],'composeCommand':['commandRows','compose'],'requestTarget':['request','business','payload','targetPublishCommandRevisionId'],'checkerRows':['checkerSet','checkers'],'algorithmRows':['checkerSet','algorithms'],'outcome':['response','result','outcome']};actual={};trace={}
for k,p in paths.items():
 i,t=pointer(base,p)
 if k in ['bundle','checkerRows','algorithmRows']:continue
 actual[k]=read(i);trace[k]=t
for key,arrayPath,sub in [('checkers',['checkerSet','checkers'],['row']),('algorithmTargets',['checkerSet','algorithms'],['manifest','targetCommandRevisionId'])]:
 node,_=pointer(base,arrayPath);actual[key]=[]
 for item in nodes[node]['items']:
  itemId,t=pointer(item,sub);actual[key].append(read(itemId))
# bundle root is embedded in validation sourceArchive, itself a standalone DAG.
archiveId,_=pointer(base,['sourceArchive']);archive=read(archiveId);inner={x['id']:x['node']for x in archive['nodes']};outerNodes=nodes;nodes=inner;bundleId,t=pointer(archive['root'],['bundle','bundleRow']);actual['bundleRow']=read(bundleId);trace['bundleRowInValidationSourceArchive']=t;nodes=outerNodes
mPath=r/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';model=json.loads(mPath.read_text());rules=[]
for table in [507,500,511]:
 t=model['tables'][table]
 for j,c in enumerate(t['columns']):
  if c['name']=='command_revision_id':rules.append({'table':t['name'],'pointer':f'/tables/{table}/columns/{j}','description':c['description']})
pub=actual['publishCommand']['id'];compose=actual['composeCommand']['id'];out={'scope':'actual gzip-transport report evidence, partial DAG path extraction only; no live owner restored','transport':index,'transportGzipSHA256':hashlib.sha256(f.read_bytes()).hexdigest(),'verifiedUncompressedSHA256':sha,'modelPath':str(mPath),'modelSHA256':hashlib.sha256(mPath.read_bytes()).hexdigest(),'rules':rules,'actual':actual,'trace':trace,'expected':'bundle formal target, checker and report command_revision_id all reference the actually registered LOCAL publish command revision; source producer remains compose separately','targetRepairPass':actual['requestTarget']==pub and actual['report']['command_revision_id']==pub and actual['bundleRow']['command_revision_id']==pub and all(x['command_revision_id']==pub for x in actual['checkers'])};(e/'实际校验发布目标修后独立核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(e/'实际校验发布目标修后独立核对.py').write_text(Path('/tmp/validate-target-fixed-proof.py').read_text());print(json.dumps({'targetRepairPass':out['targetRepairPass'],'requestTarget':actual['requestTarget'],'publish':pub,'compose':compose,'reportTarget':actual['report']['command_revision_id'],'bundleTarget':actual['bundleRow']['command_revision_id'],'checkerTargets':[x['command_revision_id']for x in actual['checkers']],'outcome':actual['outcome'],'rules':rules},ensure_ascii=False))
