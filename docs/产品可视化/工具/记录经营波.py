from pathlib import Path
import json
R=Path(__file__).resolve().parents[3];V=R/'docs/产品可视化';M=R/'docs/project-memory'
def read(p):return json.loads(p.read_text())
def save(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
phase='经营三页/52深入场景；56专业任务区，继续全子页六端与质量深化'
p=V/'进度.json';x=read(p);x['phase']=phase
item='MGT01—03专业任务/4深入图，C01现代敞口与C02商品候选，41有限检查及部分实屏；非全部子页完成'
if item not in x['completed']:x['completed'].append(item)
save(p,x)
product=read(V/'数据/现行产品与准确动作.json');units={a['unit'] for q in product['pages'] if q['pageId'].startswith('MGT-') for a in q['actualActions']}
p=V/'数据/细粒度覆盖台账.json';x=read(p)
for q in x['workspaces']:
 if q['id'].startswith('MGT-'):
  q.update(reading='516P1/集中差异/373全文，372关键段、318三节及20任务职责字段；非全部外部Schema',implementation='经营专业指标口径/改进责任措施周期/价格敞口逐腿；其他详情仍底座',browserQA={'MGT-01':'本波离线与既有管理端部分实屏，非全指标聚合','MGT-02':'903px禁代接/0分母/重开清导航保历史','MGT-03':'903px余3拒4/反向2余5、不相容组、现代27位置'}[q['id']],prototypeEvidence=['docs/产品可视化/原型/src/BusinessManagementWorkspace.jsx','docs/产品可视化/经营三页专业端面评审说明.md'])
for a in x['actions']:
 if a['unit'] in units:a.update(reading='现行20任务职责字段层级、516效力差异；全部外部条件继续',implementation='经营专业分组及准确公共输入，C01/C02差异保来源',browserQA='仅独立经营说明所列部分实屏，非逐动作全验收',prototypeEvidence=['docs/产品可视化/经营三页专业端面评审说明.md'])
save(p,x)
p=M/'10-当前设计状态.json';x=read(p);x['active_product_visualization'].update(phase=phase,management_review_document='docs/产品可视化/经营三页专业端面评审说明.md',reading_validation='41有限结构/离线渲染与部分903px，非全语义/子页/六端验收');save(p,x)
summary='''

## VIS-0001 经营口径、改进闭环与真实逐腿波（2026-10-22）

全文读516P1/集中三组差异/373，372关键截点/来源/请求段、318经营三节及20任务职责字段；非全部改进/旧商品公式外部契约。MGT01指标待补证与口径下钻，MGT02本人接责/措施/域效力/可比指标/独立验证与周期，MGT03价格/经济根/不兼容组/独立覆盖账/真实成交逐腿与资金计划。4深入链累计52，56已有专业任务区，完整详情/子页/六端未完。

C01改选373现代公共业务，payload保完整，水位只读可信collector；C02商品4候选位置与64/200限制，161三列已纳入，不沿P1历史159状态。613表单16690原位置＋12补充、281实际JSON/6671注册身份冲突0。41有限检查与903px禁代接/0分母/新周期清导航/余3拒4→反向2余5/不相容组/现代27位置。约733KB主包待拆；全条件选择器/原未知持久/岗位六端/输出知识AI及最终视觉继续，goal active。详独立经营说明。
'''
for rel in ['03-跨轮次交接检查点.md','02-项目决策记录.md','06-变更与待复核记录.md']:
 p=M/rel
 if '## VIS-0001 经营口径、改进闭环与真实逐腿波' not in p.read_text():p.write_text(p.read_text()+summary)
for rel in ['README.md','00-项目记忆摘要.md','01-当前范围与下一步.md']:
 p=M/rel
 if not p.exists():continue
 s=p.read_text();marker='<!-- VIS-LATEST-POINTER -->';new=marker+'\nVIS-0001最新：经营三页/52深入场景，详[进度](../产品可视化/进度.json)、[经营说明](../产品可视化/经营三页专业端面评审说明.md)与03最新节。56专业任务区，完整子页/六端仍未完，goal active。\n';p.write_text(s[:s.index(marker)]+new if marker in s else s+'\n'+new)
p=V/'核查/专题复读与界面落实.md'
if '## VIS-0001 经营口径、改进闭环与真实逐腿波' not in p.read_text():p.write_text(p.read_text()+summary)
p=V/'README.md'
if '[经营三页与原效力]' not in p.read_text():p.write_text(p.read_text()+'\n[经营三页与原效力](经营三页专业端面评审说明.md)：指标口径、改进、现代敞口及真实逐腿，整体持续建设。\n')
p=V/'index.html'
if '经营三页专业端面评审说明.md' not in p.read_text():p.write_text(p.read_text().replace('</body>','<p><a href="经营三页专业端面评审说明.md">经营三页与原效力</a> · 持续建设中</p></body>'))
