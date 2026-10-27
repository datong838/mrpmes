from pathlib import Path
import csv,json,hashlib,re,collections,subprocess
R=Path(__file__).resolve().parents[4];D=R/'docs/产品视觉交互设计';P=D/'计划';O=P/'任务队列';O.mkdir(exist_ok=True)
def readcsv(p):return list(csv.DictReader(p.open(encoding='utf-8-sig',newline='')))
def rel(p):return p.relative_to(R).as_posix()
def save(p,j):p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')

# Carry explicitly reviewed source-correction annotations into baseline rebuilds.
curated_path=O/'263子波任务队列.json'
curated_rows={x['id']:x for x in json.loads(curated_path.read_text()).get('rows',[])} if curated_path.exists() else {}
base=readcsv(P/'子波次总表.csv');deps={x['子波次']:x for x in readcsv(P/'子波次依赖明细.csv')};topic=readcsv(P/'输出知识规则岗位逐项映射.csv');ids=readcsv(P/'入口身份逐项波次映射.csv');ws=readcsv(P/'工作区波次映射.csv');units=readcsv(P/'领域单元逐项波次映射.csv')
waveq={f'P{i:02}':('Q2' if 7<=i<=10 else 'Q3' if i in [11,15,20] else 'Q4' if 12<=i<=14 else 'Q5' if i in [16,17,18,19,22] else 'Q1') for i in range(27)}
queues={'Q1':{'name':'公共平台与治理/OPS/集成','owner':'模块5','waves':['P00','P01','P02','P03','P04','P05','P06','P21','P23','P24','P25','P26'],'domains':['accountAccess','configurationGovernance','terminalGovernance','masterImports','ruleDrafts','qualityPolicyMaterials','parameterProfiles','documentReview','knowledgeWiki','controlledOutput','reporting','roleTaskHome','customerService']},'Q2':{'name':'销售工程与生产主干','owner':'模块1','waves':['P07','P08','P09','P10'],'domains':['customerDemand','quotation','salesOrders','customerEngineering','orderLifecycle','salesHandoff','productSpecification','engineeringBundle','engineeringChange','productionSources','dispatchCommitments','productionRemainder','execution','actualObservation']},'Q3':{'name':'质量与生产资源','owner':'模块2','waves':['P11','P15','P20'],'domains':['quality','inspection','inspectionStandards','qualityCase','tooling','toolingCustody','toolingLifecycle','equipmentCare','equipmentMaintenance','equipmentQualification','energyMetering','energyAllocation']},'Q4':{'name':'供应与实物交付','owner':'模块3','waves':['P12','P13','P14'],'domains':['procurement','purchaseOrder','subcontracting','materialConversion','receiving','inventory','stocktake','shipping','transportDelivery']},'Q5':{'name':'财务人事与经营','owner':'模块4','waves':['P16','P17','P18','P19','P22'],'domains':['salesSettlement','invoicing','expenses','payments','finance','costing','periodClose','peopleQualifications','payrollCalculation','payrollSettlement','managementOverview','improvementCases','priceRiskPlan']}}
# correctionRecovery is cross-domain public, exclusively coordinator.
queues['Q1']['domains'].append('correctionRecovery')
ruleq={'approvalDelegation':'Q1','costAllocation':'Q5','countVariance':'Q4','credit':'Q2','cutting':'Q2','demand':'Q2','energyMeter':'Q3','engineeringSpec':'Q2','equivalence':'Q2','exposureRisk':'Q5','interestCommission':'Q5','knowledgeAI':'Q1','moldLife':'Q3','partitionCapacity':'Q1','priceTax':'Q5','productionTolerance':'Q2','qualityConcession':'Q3','quality_applicability':'Q3','quality_exemption_scope':'Q3','quality_obligation':'Q3','quality_resolver':'Q3','route_required':'Q2','sampling_sharing':'Q3','sharedAllocation':'Q5','subcontractLoss':'Q4','wageSharing':'Q5','shipmentPolicy':'Q4','accountSecurity':'Q5','cashAccount':'Q5'}
roleq={n:('Q2' if n<=9 else 'Q3' if n in [10,11,12,21,22] else 'Q4' if n in [13,14,15,16] else 'Q5' if n in [17,18,19,20,25] else 'Q1') for n in range(1,26)}
outq={n:('Q2' if n<=6 else 'Q3' if n in [7,8,9,20] else 'Q4' if 10<=n<=14 else 'Q5' if n in [15,16,17,18,19] else 'Q1') for n in range(1,23)}
kbq={1:'Q2',2:'Q2',3:'Q2',4:'Q3',5:'Q3',6:'Q4',7:'Q4',8:'Q5',9:'Q5',10:'Q3',11:'Q1'}
bytopic={(x['类型'],x['标识']):x for x in topic}
wave_evidence={7:'领域/销售需求',8:'领域/产品工程',9:'领域/计划排程',10:'执行/同对象任务连续办理',11:'领域/质量',12:'领域/采购',13:'领域/委外转换',14:'领域/仓储作业',15:'领域/模具',16:'领域/结算费用',17:'领域/资金票据',18:'领域/成本期间',19:'领域/人事工资',20:'领域/设备维修',21:'领域/平台治理',22:'领域/经营管理'}
wavegap={7:'需求/报价/订单/客户工程/变更/履约已有代表，全部业务分支、同对象接力及适用端未完整验收',8:'规格/工程整包/变更已有代表；ENG02四成员、独立审查原子发布及剩余身份未闭合',9:'来源/仿真/派工/余量已有代表；全部16场景、资源物料及正式释放同对象后继未闭合',10:'首3准备开始及现场代表；另2、三耗料/劳动/跨班/三种纠正及生产全后继待完整核',11:'检验/测量/处置/客诉有代表；完整质量政策生命周期、适用分支及跨域消费未闭合',12:'申请/询报价/采购单有代表；多来源完整分配、全部变价与收货质量财务接力待',13:'委外/换棒代表已接；三轨、分次回收、全部计价与后继未完整验收',14:'收货/库存/盘点/发运/运输已有代表；28场景及三基准、原单退回和完整跨端待',15:'定义/资格/保管/寿命/退役已有代表；全部21场景及费用交接未完整验收',16:'FIN01/02/07有有限代表；多来源/币种/票据/费用及完整B/R、全程交接未闭合',17:'FIN03/04有有限代表；完整原款核销B/R、银行安全/现金claim/异币与复杂票据未闭合',18:'FIN05/06有限代表；可信全源、完整collector、并发/期间栅栏与全量历史重现未闭合',19:'HR01/02/03有限代表；全员工政策、本人/代办/申诉全程及劳动到资金真实接力未闭合',20:'设备三工作区/能源两工作区已有代表；维修复验独立责任、完整能源量源/分摊与生产成本接力待',21:'DOC01-03/ADM01-03已有代表；完整作者可信算法/身份/数据/同步和敏感诊断未闭合',22:'经营三工作区有有限代表；可信全指标、原域措施结果、计划消费与安全全程未闭合'}
rows=[]
for x in base:
 sid=x['子波次'];wave=x['主波次'];n=int(wave[1:]);t=None;q=waveq[wave]
 if '.R' in sid:
  key=x['名称'].split()[0];t=bytopic['规则',key];q=ruleq[key]
 elif '.O' in sid:
  key=x['名称'].split()[0];t=bytopic['输出',key];q=outq[int(sid.split('O')[1])]
 elif '.K' in sid:
  key=x['名称'].split()[0];t=bytopic['知识库',key]; k=int(sid.split('K')[1]);q=kbq[k] if k<=11 else roleq[k-11] if k<=36 else 'Q1'
 elif '.V' in sid:
  key=x['名称'].split()[0];t=bytopic['岗位视图',key];q=roleq[int(sid.split('V')[1])]
 plan=next((f for f in (P/'子波次').glob(wave+'-*') if '逐' not in f.name),None)
 if t:
  special={'.R':'P24-29规则族逐族作者与消费子计划.md','.O':'P24-22输出族逐族视觉与全程子计划.md','.K':'P24-39知识库逐库视觉消费子计划.md','.V':'P02-25岗位逐岗任务结构子计划.md'}
  files=list((P/'子波次').iterdir());needle={'规则':'29规则','输出':'22输出','知识库':'39知识','岗位视图':'25岗位'}[t['类型']];plan=next(f for f in files if needle in f.name)
 text=plan.read_text() if plan else ''
 if not t:
  m=re.search(r'### '+re.escape(sid)+r' [^\n]*\n(.*?)(?=\n### |\n## |\Z)',text,re.S);section=m.group(1) if m else ''
  m2=re.search(r'具体工作：([^\n]+)',section);specific=m2.group(1) if m2 else x['具体工作']
 else:specific=x['具体工作']
 pagehits=sorted(set(re.findall(r'\b(?:SAL|ENG|PLN|SHOP|QLT|BUY|WH|MOLD|FIN|HR|EQ|ENE|DOC|ADM|MGT)-\d{2}\b',x['交付']+' '+specific)))
 if t:pagehits=t['现行页面'].split(';') if t['现行页面'] else []
 if sid=='P12.02':pagehits=['BUY-01']
 if not pagehits:pagehits=[w['现行工作区'] for w in ws if w['主责波次']==wave]
 identity=[a for a in ids if a['现行工作区'] in pagehits] if pagehits else []
 # Baseline progress is evidence-based, deliberately does not imply complete business acceptance.
 status='部分完成';evidence=['docs/产品视觉交互设计/执行/05-全工作区实际交付范围.json'];basis='有对应工作区/基础代表成果；本子波完整语义、全部适用端和验收尚未关闭。';gap=wavegap.get(n,'本子波完整交付与评审门槛尚未关闭')
 if n==0:
  status='已完成';evidence=['docs/产品视觉交互设计/计划/06-连续两轮通过与交用户评审说明.md','docs/产品视觉交互设计/执行/00-用户评审通过与执行授权.md'];basis='原P00规划交付并经用户评审通过；此次重排不重新制作原成果';gap='原P00范围关闭；新队列调度作为本次增量记录'
 elif n==1:
  evidence=['docs/产品视觉交互设计/设计基础/P01-当前准确选择与执行范围.json','docs/产品视觉交互设计/设计基础/P01-613准确单元设计承接.csv','docs/产品视觉交互设计/设计基础/P01-读取关系保真.json'];gap='准确目录及读取基线已落地；页面族/逐字段结果/六端25岗/未证专题完整核定仍待'
  if sid=='P01.01':status='已完成';basis='10所选161/516/517已冻结到P01清单，当前重新核对原技术来源SHA；不外推全P01完成';gap='本包选择清单已完成，版本变化需另触发复核'
 elif n==2:
  evidence=['docs/产品视觉交互设计/设计基础/P02-路线目录有限核查.json','docs/产品视觉交互设计/执行/ROOT2岗位任务入口无损载荷与材料分支有限核查.md'];gap='17类型/25岗候选和入口已组织；真实本人待办、全部深层分支、逐动作受权与G1未完整关闭'
 elif n==3:
  evidence=['docs/产品视觉交互设计/视觉探索/三方向实际显示顺序与选择记录.json','docs/产品视觉交互设计/交互原型/AGENTS.md'];gap='三方向探索及选择已有记录；全状态可读性/无障碍比较仍未全域验收'
  if sid=='P03.04':status='已完成';basis='用户明确选定图标窄栏可展开方向，已固化到原型AGENTS，日常不再重问';gap='选定方向已完成；不可按旧编号重选'
 elif n in [4,5]:
  evidence=['docs/产品视觉交互设计/交互原型/design-qa.md','docs/产品视觉交互设计/执行/ROOT2岗位任务入口无损载荷与材料分支有限核查.md'];gap='共用布局/状态/部分治理和宽窄代表已有；六端独立能力、身份隔离和完整无障碍/设备恢复未闭合'
 elif n==6:
  evidence=['docs/产品视觉交互设计/执行/同对象任务连续办理/03-首3准备开始与原当前投影有限核查.md','docs/产品视觉交互设计/设计基础/P02-整件事任务导航与六端结构草案.md'];gap='当前仅恢复5→冻结→一次3+2→首3准备开始；原P06订单分批交付至结算终点、另2及后继/G2未完成'
 elif 7<=n<=22:
  p=D/wave_evidence[n]
  if p.exists():evidence.append(rel(p))
 elif n==23:
  evidence=['docs/产品视觉交互设计/执行/载荷与六端核查','docs/产品视觉交互设计/交互原型/design-qa.md'];gap='局部宽窄/渠道责任证据已有；非六端真实环境完整联合收敛'
 elif n==24:
  if t:
   if t['类型']=='规则':
    evidence+=['docs/产品视觉交互设计/领域/平台治理/ADM02规则编制视觉实现/28族任务与分型边界.md'];gap=f"{t['标识']}已有公共作者/消费代表或设计入口；本族同稿校验模拟批准发布消费失效及全适用端逐项核查待完成"
    if sid in ['P24.R19','P24.R20']:evidence+=['docs/产品视觉交互设计/执行/ROOT5完整质量材料作者与独立前置来源主审.md'];gap='ROOT5两族完整作者已证；材料checker/五动作/原生出生/真实消费未做，首包不重做作者'
    if sid in ['P24.R28','P24.R29']:gap='安全/现金消费有代表；候选作者无公开Unit/AV，独立typed作者及完整发布消费仍待，禁止造公开身份'
   elif t['类型']=='输出':
    evidence+=['docs/产品视觉交互设计/领域/文件知识/DOC03视觉实现/README.md'];gap=f"{t['标识']}目录/共用输出代表已承接；本族全部逻辑列、真实封存生成下载/打印及域消费未逐项验收"
   else:
    evidence+=['docs/产品视觉交互设计/领域/文件知识/DOC02视觉实现/README.md'];gap=f"{t['标识']}共用作者/阅读机制有代表；本库实际资料、任务引用、撤权失效/AI逐段重核及适用端未逐库验收"
   basis='仅公共机制或域消费的有限承接；不宣称本专题已独立完成。'
  else:gap='已有域内代表，不等全域29规则/22输出154列/39库/25岗与AI一致性完成'
 elif n in [25,26]:
  status='待做';basis='局部审查/可运行原型不等本包全量联合验收或开发交付；未找到本子波整体关闭证据';gap='按原子波范围完成全量联合评审/冻结/开发交付，依赖满足前仅可准备清单'
 evidence=[e for e in evidence if (R/e).exists()]
 if not evidence:raise Exception(('missing evidence',sid))
 inputs={'currentAuthority':'docs/project-memory/10-当前设计状态.json','baselineManifest':'docs/产品视觉交互设计/计划/任务队列/冻结基线与分配.json','originalSubplan':rel(plan) if plan else 'docs/产品视觉交互设计/计划/子波次总表.csv','taskSpecific':specific,'workspaces':pagehits,'topicSource':t or None,'exactIdentitySelection':[{'unit':a['领域单元'],'av':a['变体'],'command':a['命令'],'page':a['现行工作区'],'mode':a['调用模式'],'currentSelectionPointer':a['现行采用指针'],'rawIdentity':json.loads(a['原身份保真JSON'])} for a in identity],'originalDetailedSources':re.findall(r'^- (docs/[^\n]+)',text,re.M),'instruction':'引用清单是必读定位，不是已全文读完；历史515/511只作继承，实际采用以516/517及10为准'}
 # Exclusive per-package evidence paths. Runtime domain ownership is single-writer per queue.
 root=f'docs/产品视觉交互设计/执行/任务队列/{q}/{sid}'
 write=[root+'/']+[f'docs/产品视觉交互设计/交互原型/src/domains/{d}/' for d in queues[q]['domains']]
 deliver=f"{x['交付']}；增量补齐：{gap}；提交{sid}动作字段结果映射/端岗状态/交接与未决，局部实现及可复现操作证据"
 acceptance=f"逐项满足原子包「{x['名称']}」：{specific}；全部准确身份及适用分支有对应产物或有据不适用；保完整原输入/结果、来源版本、单位精度、独立责任、权限与原键unknown；各适用端有证据。未闭合事项明确列出，本域验收与主负责人集成/整波关闭分开。"
 if status=='已完成':deliver=x['交付']+'；保留既有成果与证据，不重做';acceptance='仅既定本子包范围已达交付/用户决定，技术来源变化时重核；不外推整波或全目标完成'
 row={'id':sid,'wave':wave,'name':x['名称'],'queue':q,'owner':queues[q]['owner'],'status':status,'basis':basis,'evidence':evidence,'remaining':gap,'specificWork':specific,'inputs':inputs,'deliverable':deliver,'acceptance':acceptance,'originalDependencies':deps[sid],'executionGate':'已完成只读保留' if status=='已完成' else '全域收口门槛未齐，先做清单准备，最终关闭遵原依赖' if n>=23 and not t else '可领取有界域内增量；先核冻结输入，缺项只阻该分支，不造通过；原硬门槛用于整波关闭','writeAllow':write,'writeRestriction':'只写本包所需的本队列独占域；一个模块同时仅一个写包；主负责人统一App/shared全局样式/依赖/模型Schema/记忆台账/导航/费用/Git；Q3禁止qualityPolicyMaterials/ruleDrafts/parameterProfiles，交Q1','sourceRow':x}
 rows.append(row)
# Freeze technical authority, not mutable project-memory hash.
memory=json.loads((R/'docs/project-memory/10-当前设计状态.json').read_text());selections=[]
for key in ['working_model',memory['current_candidate_submission_selection_key'],memory['current_candidate_product_read_unification_key'],memory['current_rule_design_key'],memory['current_domain_source_override_key']]:
 z=memory[key];p=R/z['path'];actual=hashlib.sha256(p.read_bytes()).hexdigest();assert actual==z['sha256'],(key,actual);selections.append({'selectionKey':key,'path':z['path'],'sha256':actual})
manifest={'revision':'PVD-QUEUES-20261027-1','baselineCommit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True).strip(),'authority':'MEM-0518，161-integrated516/516/517；原件只读','sourcePlan':{'path':rel(P/'子波次总表.csv'),'sha256':hashlib.sha256((P/'子波次总表.csv').read_bytes()).hexdigest()},'scope':{'subwaves':263,'core':148,'specialist':115,'mainWaves':27,'workspaces':56,'roles':25,'clients':6,'units':613,'identities':618,'ruleFamilies':29,'outputs':22,'outputColumns':154,'knowledgeLibraries':39,'opsWavesOutside263':8},'queues':queues,'technicalSelections':selections,'summary':dict(collections.Counter(r['status'] for r in rows)),'queueCounts':dict(collections.Counter(r['queue'] for r in rows)),'statusMeaning':'已完成限本子波；部分完成含共用机制/代表稿并明示缺口；待做是未有该完整交付/联合关闭证据，不等于没读过资料。不得按行数计算业务完成率。','mainThread':'01a178f0-f0fa-76e2-9ec2-8caf50841fb3','mainGoalActualStatus':'not_polled_by_generator','latestAuthorization':'用户后续授权总负责人专职管理+五模块，各自独立Goal；当前运行须正式读取，不能由基线生成器推断；blocked按正式路径备份原文原预算恢复','sharedRuntime':'同一checkout独占域写入；各模块不得运行git add/commit/push、全局build写dist、pnpm安装、修改共同台账或重启共享服务；根统一集成','opsOwner':'Q1独占，8专项波不加进263分母，全部保留','unassignedDomains':[]}
all_domains={x.name for x in (D/'交互原型/src/domains').iterdir() if x.is_dir()};own=collections.defaultdict(list)
for q,v in queues.items():
 for d in v['domains']:own[d].append(q)
assert all(len(v)==1 for v in own.values());manifest['unassignedDomains']=sorted(all_domains-set(own));assert not manifest['unassignedDomains'],manifest['unassignedDomains']
assert len(rows)==263 and len({r['id'] for r in rows})==263
save(O/'冻结基线与分配.json',manifest);save(O/'263子波任务队列.json',{'revision':manifest['revision'],'rows':rows})
fields=['子波次','主波次','名称','业务队列','负责人','状态','状态依据','完成证据','待补齐','输入定位','产物','验收条件','原硬门槛','原直接子包前置','领取及关闭条件','写入边界','禁改范围']
with (O/'263子波任务队列.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
 for r in rows:w.writerow(dict(zip(fields,[r['id'],r['wave'],r['name'],r['queue'],r['owner'],r['status'],r['basis'],';'.join(r['evidence']),r['remaining'],f"263子波任务队列.json#/rows/{rows.index(r)}/inputs",r['deliverable'],r['acceptance'],r['originalDependencies']['主波硬门槛'],r['originalDependencies']['直接子波次前置'],r['executionGate'],';'.join(r['writeAllow']),r['writeRestriction']])))
# Directly browseable full table, with complete details retained in JSON/CSV.
s='# 263子波逐项执行队列\n\n2026-10-27；五队列、总负责人+五模块负责人。原27波/263子波ID全保留；原总表仅历史规划，不据其旧“待用户恢复”判当前状态。逐项完整输入/身份/产物/验收/写边界见同目录CSV和JSON。\n\n'
s+='状态为本包交付口径，不计算产品完成百分比。部分完成不等整包验收；共用机制有代表时单列其具体缺口。原硬依赖未删除，跨域页面缺稿不阻本域按合同独立交付；全域关闭仍需联合验收。\n\n'
for q,v in queues.items():
 a=[r for r in rows if r['queue']==q];s+=f"## {q} · {v['name']}（{v['owner']}，{len(a)}包）\n\n|子波次|任务|状态|待补齐/已关闭边界|\n|---|---|---|---|\n"
 for r in a:s+=f"|{r['id']}|{r['name']}|{r['status']}|{r['remaining']}|\n"
 s+='\n'
(O/'263子波任务队列.md').write_text(s.rstrip()+'\n')
print(json.dumps({'summary':manifest['summary'],'queues':manifest['queueCounts'],'unassigned':manifest['unassignedDomains']},ensure_ascii=False))
# Refine evidence granularity after independent reviewers: a common Wiki/output shell
# is reusable preparation, not evidence that each individual topic has started.
for r in rows:
 sid=r['id']
 if '.K' in sid or ('.O' in sid and sid not in ['P24.O05','P24.O06']):
  r['status']='待做';r['basis']='已有共用机制/目录可复用，但未取得本库/本输出逐项执行验收证据；不据共用壳层判专题已开始';r['remaining']='逐项核并完成：'+r['remaining']
 if sid in ['P23.06','P24.02','P14.06','P15.05','P20.06']:
  r['status']='待做';r['basis']='已有局部素材；本包要求全场景/完整旅程/全端签收，尚无本包专门完成或联合执行证据'
 if sid in ['P25.01','P25.02','P25.03','P25.04','P25.05','P26.01','P26.02','P26.03']:
  r['status']='部分完成';r['basis']='已有局部覆盖台账/链路/浏览器/可运行原型和规格基础，但本包全量联合关闭与最终交付仍未完成'
 if sid in ['P24.R28','P24.R29']:
  r['basis']='消费侧有代表，独立作者待做；公共28族实际27参数族+trustGovernance，不是29中的28个'
manifest['summary']=dict(collections.Counter(r['status'] for r in rows));save(O/'冻结基线与分配.json',manifest);save(O/'263子波任务队列.json',{'revision':manifest['revision'],'rows':rows})
with (O/'263子波任务队列.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
 for i,r in enumerate(rows):w.writerow(dict(zip(fields,[r['id'],r['wave'],r['name'],r['queue'],r['owner'],r['status'],r['basis'],';'.join(r['evidence']),r['remaining'],f'263子波任务队列.json#/rows/{i}/inputs',r['deliverable'],r['acceptance'],r['originalDependencies']['主波硬门槛'],r['originalDependencies']['直接子波次前置'],r['executionGate'],';'.join(r['writeAllow']),r['writeRestriction']])))
s='# 263子波逐项执行队列\n\n2026-10-27；五队列、总负责人+五模块。原ID全保；完整输入、准确身份及原详细来源、产物、验收与写边界见CSV/JSON。原总表旧待恢复字样不作当前进度。专题只具共用机制而缺逐项执行证据者保待做，部分不代完整关闭；不以行数计算产品完成率。\n\n'
for q,v in queues.items():
 a=[r for r in rows if r['queue']==q];s+=f"## {q} · {v['name']}（{v['owner']}，{len(a)}包）\n\n|子波次|任务|状态|待补齐/关闭范围|\n|---|---|---|---|\n"
 for r in a:s+=f"|{r['id']}|{r['name']}|{r['status']}|{r['remaining']}|\n"
 s+='\n'
(O/'263子波任务队列.md').write_text(s.rstrip()+'\n')
print('FINAL',manifest['summary'])

# Existing currentTopicSelection additions are maintained in the curated queue JSON;
# this generator is a baseline rebuild tool, not an automatic progress updater.

for r in rows:
 old=curated_rows.get(r['id'],{})
 for k in ['currentTopicSelection','authorConsumerBoundary','historicalPlanCorrection']:
  if k in old.get('inputs',{}):r['inputs'][k]=old['inputs'][k]
 if r['id'] in ['P24.R28','P24.R29'] and old.get('inputs',{}).get('topicSource'):
  r['inputs']['topicSource']=old['inputs']['topicSource']
 if r['id']=='P12.02':r['deliverable']=r['deliverable'].replace('BUY-02报价','BUY-01询报价')
save(O/'263子波任务队列.json',{'revision':manifest['revision'],'rows':rows})

# Curated ownership/review boundaries supersede baseline rebuild defaults.
for r in rows:
 old=curated_rows.get(r["id"],{})
 for k in ["owner","reviewOwner","coordinationBoundary","writeAllow","writeRestriction"]:
  if k in old:r[k]=old[k]
save(O/"263子波任务队列.json",{"revision":manifest["revision"],"rows":rows})

# Refresh bounded review evidence and render the current curated ownership last.
subprocess.run([__import__("sys").executable, str(O/"同步有界采用进度.py")], check=True)
