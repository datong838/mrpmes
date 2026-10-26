"""Read selected 54+21 composition and bounded referenced schema channels.

Only writes this package. --check validates stored findings without writing.
No old schema is relabelled as a current generated transport.
"""
import hashlib
import json
import sys
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes')
OUT=Path(__file__).resolve().parent
cache={}; sources={}; registry=defaultdict(list); indexed=set()
MAX_DEPTH=32
CHANNEL_FIELDS={'submissionChannel','trustedEntryChannel','entryChannel','callerChannel','interactionChannel','clientChannel'}
CHANNEL_VALUES={'interactive_desktop','authorized_assistant','approved_import_adapter','approved_capture_adapter','workflow_terminal_dispatch','authorized_scheduler'}


def pointer(d,p):
    for k in p.removeprefix('#').split('/')[1:]:
        k=k.replace('~1','/').replace('~0','~')
        d=d[int(k)] if isinstance(d,list) else d[k]
    return d


def read(p):
    if p not in cache:
        b=(ROOT/p).read_bytes();sources[p]=hashlib.sha256(b).hexdigest();cache[p]=json.loads(b)
    return cache[p]


def pin(p,ptr=''):
    read(p)
    return dict(path=p,pointer=ptr,sha256=sources[p])


def index_schema(path):
    if path in indexed:return
    indexed.add(path)
    def walk(x,ptr):
        if isinstance(x,list):
            for i,y in enumerate(x):walk(y,ptr+'/'+str(i))
        if isinstance(x,dict):
            if isinstance(x.get('$id'),str):registry[x['$id']].append((path,ptr))
            for k,y in x.items():walk(y,ptr+'/'+k.replace('~','~0').replace('/','~1'))
    walk(read(path),'')


def resolve(ref,path,scope):
    if ref.startswith('#'):
        return path, scope+ref[1:] if ref!='#' else scope, scope, None
    uri,_,frag=ref.partition('#')
    candidates=registry.get(uri,[])
    same=[r for r in candidates if r[0]==path]
    if len(same)==1:candidates=same
    if len(candidates)>1:
        bodies={json.dumps(pointer(read(p),q),sort_keys=True) for p,q in candidates}
        if len(bodies)!=1:return None,None,None,'AMBIGUOUS_RESOURCE_ID'
    if not candidates:return None,None,None,'RESOURCE_ID_NOT_LOADED'
    p,q=candidates[0]
    return p,q+frag,q,None


def scan(seeds):
    matches=[];unresolved=[];truncated=[];seen=set();visited=0
    def walk(path,ptr,depth,scope='',trail=None):
        nonlocal visited
        trail=trail or []
        if depth>MAX_DEPTH:
            truncated.append(dict(source=pin(path,ptr),reason='DEPTH_LIMIT',depth=depth));return
        key=(path,ptr,scope)
        if key in seen:return
        seen.add(key);visited+=1
        x=pointer(read(path),ptr)
        if isinstance(x,list):
            for i in range(len(x)):walk(path,ptr+'/'+str(i),depth+1,scope,trail)
            return
        if not isinstance(x,dict):return
        if isinstance(x.get('$id'),str):scope=ptr
        declared=x.get('enum',[])
        if not isinstance(declared,list):declared=[]
        if isinstance(x.get('const'),str):declared=declared+[x['const']]
        if any(isinstance(v,str) and v in CHANNEL_VALUES for v in declared):
            matches.append(dict(source=pin(path,ptr),field=ptr.rsplit('/',1)[-1],node=x,matchedBy='KNOWN_CHANNEL_ENUM_OR_CONST_VALUE',conditionalBranch=any(z in ptr for z in ['/if/','/then/','/else/','/oneOf/','/anyOf/']),referenceTrail=trail))
        if isinstance(x.get('$ref'),str):
            p,q,target_scope,error=resolve(x['$ref'],path,scope)
            if error:unresolved.append(dict(source=pin(path,ptr),ref=x['$ref'],reason=error,referenceTrail=trail))
            else:
                try:walk(p,q,depth+1,target_scope,trail+[dict(fromSource=pin(path,ptr),ref=x['$ref'])])
                except (KeyError,IndexError,TypeError) as e:unresolved.append(dict(source=pin(path,ptr),ref=x['$ref'],reason='UNRESOLVED_JSON_POINTER',detail=str(e)))
        for k,y in x.items():
            q=ptr+'/'+k.replace('~','~0').replace('/','~1')
            if k in CHANNEL_FIELDS and isinstance(y,dict):
                matches.append(dict(source=pin(path,q),field=k,node=y,matchedBy='CHANNEL_PROPERTY_NAME',conditionalBranch=any(z in q for z in ['/if/','/then/','/else/','/oneOf/','/anyOf/']),referenceTrail=trail))
            if k not in ['$defs','definitions'] and isinstance(y,(dict,list)):walk(path,q,depth+1,scope,trail)
    for s in seeds:
        walk(s['path'],s.get('pointer',''),0)
    # Same definition may be reached from different roots; pin retains precise
    # branch and a reference trail, but this is still not an unconditional grant.
    unique={json.dumps(m['source'],sort_keys=True):m for m in matches}
    return dict(channelMatches=list(unique.values()),unresolvedReferences=unresolved,depthStops=truncated,visitedNodes=visited,maxDepth=MAX_DEPTH,
                evidenceMeaning='只检查种子实际可达结构/local或已装载URI引用，不遍历未被引用的defs；条件节点不转全局许可，未解/限深保留。')


MEM='docs/project-memory/10-当前设计状态.json'
mem=read(MEM);sel_path=mem[mem['current_candidate_submission_selection_key']]['path'];sel=read(sel_path)
base=read(sel['base515']['path'])
idx=read('docs/产品可视化/原型/public/data/product.json')
SHARED='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeRoles514/主代理共用端云合同/54入口端云事件与岗位联合设计目录514.json'
SHARED_TEXT='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeRoles514/主代理共用端云合同/共用端云字段与单一快照设计514.md'
HR='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P3-人员工资21/二十一准确入口人员工资来源效力与岗位目录515.json'
HR_TEXT='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P3-人员工资21/人员工资稳定责任二十一入口收束设计515.md'
JOINT='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/主代理财务准确选择/本轮联合设计采用与必要差异收口515.md'
for p in [SHARED_TEXT,HR_TEXT,JOINT]:sources[p]=hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
selected={(r['unitKey'],r['actionVariantKey']):(i,r) for i,r in enumerate(sel['entries'])}
overrides={(r['unitKey'],r['actionVariantKey']):r for r in base['overrides']}
shared=read(SHARED);hr=read(HR)
units=[]
all_seeds=[]


def add_schema_refs(obj,seeds,kind):
    if isinstance(obj,dict):
        if obj.get('path','').endswith('.schema.json'):
            s=pin(obj['path'],obj.get('pointer',''));s['evidenceRole']=kind
            if s not in seeds:seeds.append(s)
        for v in obj.values():add_schema_refs(v,seeds,kind)
    elif isinstance(obj,list):
        for v in obj:add_schema_refs(v,seeds,kind)


for catalog,group in [(SHARED,'FINANCE54'),(HR,'HR21')]:
    d=read(catalog)
    for i,e in enumerate(d['entries']):
        identity=(e['unitKey'],e['actionVariantKey']);j,s=selected[identity];o=overrides[identity]
        assert o['selectedDetailedDesign']['path']==catalog and o['selectedDetailedDesign']['pointer']==f'/entries/{i}'
        assert s['commandCode']==e['commandCode']
        seeds=[];meta=[]
        if group=='FINANCE54':
            add_schema_refs(e.get('business'),seeds,'CURRENT_PURE_BUSINESS')
            writer_ref=e['sourceAndTransaction'];writer=pointer(read(writer_ref['path']),writer_ref['pointer'])
            assert (writer['unitKey'],writer['actionVariantKey'])==identity
            for k in ['definitions','governanceOverrides']:add_schema_refs(writer.get(k),seeds,'CURRENT_PRIVATE_SOURCE_OR_ADMISSION')
            meta.append(pin(writer_ref['path'],writer_ref['pointer']))
            contribution=e.get('roleAndJobContribution')
            if contribution:meta.append(pin(contribution['path'],contribution['pointer']))
        else:
            assert '514' in e['businessProjection']['transportProposal']
            add_schema_refs(e['pins'].get('nativeInput'),seeds,'PRESERVED_NATIVE_BUSINESS_SOURCE_NOT_CURRENT_TRANSPORT')
            add_schema_refs(e['pins'].get('originalExactRoles',[])[:1],seeds,'ORIGINAL_REQUEST_FOR_PROVENANCE_NOT_CURRENT_TRANSPORT')
            # Relevant source groups in this current selected catalogue; no full
            # unrelated employee/payroll source closure is added to each action.
            meta += [pin(HR,f'/sourceGroups/{g}') for g in e['sourceGroups']]
        units.append(dict(unit=identity[0],av=identity[1],command=e['commandCode'],group=group,
            selected=pin(sel_path,f'/entries/{j}'),selectedDetailedDesign=pin(catalog,f'/entries/{i}'),
            composition=dict(status='CURRENT_SHARED_ROLE_FIELD_DESIGN_NOT_CONCRETE_PER_ENTRY_SCHEMA',
                             sharedFieldContract=dict(path=SHARED_TEXT,sha256=sources[SHARED_TEXT],section='1 Transport/Logical；2 PrivateExecution；8准确覆盖'),
                             logicalFields=shared['rootOverrides']['logicalFields'],
                             transportFields=['actionVariantKey','commandCode','commandRevisionId','idempotencyKey','business','approvalBindingRef'],
                             privateExecutionFields=['tenant/actor','route/shard epoch','受准Schema组合','原Transport/Logical及摘要','准确source与准备计划'],
                             applicationRule=e.get('businessProjection',{}).get('transportProposal','本条直接选择514共同字段和准确B/R/来源/写前事务'),
                             concreteCurrentWireSchemaFound=False,channelEnumDeclaredBySharedFieldContract=False,
                             originalNativeRequestIsNotCurrentLogicalSchema=True),
            associatedCurrentMetadata=meta,seeds=seeds))
        all_seeds+=seeds

chain_src='docs/产品视觉交互设计/执行/独立复核/恢复意图到新排程衔接/准确动作表与模型读取定位.json'
first=read(chain_src)['entries'];chain=[]
for e in first:
    a=next(a for a in idx['actions'] if a['unit']==e['unit'] and a['av']==e['av'])
    d=pointer(read(a['source']['path']),a['source']['pointer']);seeds=[]
    add_schema_refs(d['selectedFiveRoles']['logicalRequest'],seeds,'CURRENT_LOGICAL')
    add_schema_refs(d['selectedFiveRoles']['transport'],seeds,'CURRENT_TRANSPORT')
    add_schema_refs(d['selectedFiveRoles']['execution'],seeds,'CURRENT_EXECUTION')
    add_schema_refs(d['nativeInput'],seeds,'SELECTED_NATIVE_INPUT')
    add_schema_refs(d['exactBusinessContent'],seeds,'SELECTED_BUSINESS')
    purpose=d['employmentAndTemporalPurpose']
    add_schema_refs(purpose.get('originalGuardRole'),seeds,'ORIGINAL_GUARD_PRESERVED_OBLIGATIONS')
    add_schema_refs(purpose.get('originalRoles',[])[:1],seeds,'ORIGINAL_REQUEST_PRESERVED_OBLIGATIONS')
    chain.append(dict(unit=e['unit'],av=e['av'],command=e['command'],selectedDetailedDesign=pin(a['source']['path'],a['source']['pointer']),seeds=seeds))
    all_seeds+=seeds

for seed in all_seeds:index_schema(seed['path'])
# Three bounded discovery passes resolve only literal resource IDs actually seen
# unresolved in these selected graphs. rg identifies files; indexing their IDs
# is not semantic reading of those full documents or their unrelated definitions.
discovery=[]
search_roots=['docs/system/新MES系统设计/全波次设计附件/U21完整契约/'+g+'/contracts' for g in ['chain436','operations437','cohort435','contracts440']]
search_roots+=['docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeNative512']
search_roots+=['docs/system/新MES系统设计/全波次设计附件/U21完整契约/producer441']
for pass_no in range(3):
    for r in units+chain:r['boundedRecursiveEvidence']=scan(r['seeds'])
    missing=sorted({u['ref'].partition('#')[0] for r in units+chain for u in r['boundedRecursiveEvidence']['unresolvedReferences'] if u['reason']=='RESOURCE_ID_NOT_LOADED' and u['ref'].startswith('urn:')})
    if not missing:break
    args=['rg','-l','--fixed-strings','--glob','*.schema.json']
    for uri in missing:args+=['-e','"$id": "'+uri+'"']
    proc=subprocess.run(args+search_roots,cwd=ROOT,text=True,capture_output=True)
    if proc.returncode not in [0,1]:raise RuntimeError(proc.stderr)
    found=sorted(set(proc.stdout.splitlines())-indexed)
    discovery.append(dict(passNumber=pass_no+1,requestedResourceIds=missing,discoveredFiles=found,meaning='仅按所遇精确$id定位并索引；不计全文语义阅读'))
    if not found:break
    for path in found:index_schema(path)
for r in units+chain:r['boundedRecursiveEvidence']=scan(r['seeds'])
summary=dict(identities75=len(units),groups=dict(Counter(r['group'] for r in units)),
             identities75WithReferencedChannelNodes=sum(bool(r['boundedRecursiveEvidence']['channelMatches']) for r in units),
             chainIdentities=len(chain),chainWithReferencedChannelNodes=sum(bool(r['boundedRecursiveEvidence']['channelMatches']) for r in chain),
             unresolvedReferences75=sum(len(r['boundedRecursiveEvidence']['unresolvedReferences']) for r in units),
             unresolvedReferencesChain=sum(len(r['boundedRecursiveEvidence']['unresolvedReferences']) for r in chain),
             depthStops75=sum(len(r['boundedRecursiveEvidence']['depthStops']) for r in units),
             depthStopsChain=sum(len(r['boundedRecursiveEvidence']['depthStops']) for r in chain))
result=dict(revision='PVD-CHANNEL-75-DEEP-20261027',scope='补当前选中54共用端云＋21人员身份及首链10；不签发Schema或运行授权',maxDepth=MAX_DEPTH,resourceIdDiscovery=discovery,
            summary=summary,composedRoleEvidence=units,firstChainDeeperEvidence=chain,sourceSha256=sources,
            boundary='五角色字段当前设计已定位，不等已生成每入口运输/执行Schema。旧native精确原件只作仍保业务/私有义务的来源，不冒当前外层渠道。条件/私有标签不是新产品端准入。')
assert len(units)==75 and len(chain)==10
if '--check' in sys.argv:
    stored=json.loads((OUT/'06-75角色组合与首链深层证据.json').read_text())
    assert stored['composedRoleEvidence']==units
    assert stored['firstChainDeeperEvidence']==chain
    for p,h in stored['sourceSha256'].items():
        if p!=MEM:assert hashlib.sha256((ROOT/p).read_bytes()).hexdigest()==h,p
    print(json.dumps(dict(ok=True,summary=summary,readOnly=True),ensure_ascii=False))
else:
    (OUT/'06-75角色组合与首链深层证据.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(dict(ok=True,summary=summary),ensure_ascii=False))
