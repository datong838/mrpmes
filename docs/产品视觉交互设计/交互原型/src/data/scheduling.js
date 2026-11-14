export const tasks = [
  { id: 'CAND-2026-101', process: '挤压', product: '铝型材 A-01', quantity: 600, unit: 'kg', resource: 'EQ-2026-01', resourceName: '挤压机 1', start: '08:00', end: '10:00', engineering: 'ENG-DEMO-07 · 固定采用版 v3', material: '演示原料批次 MAT-101', owner: '生产计划 · 张工' },
  { id: 'DEMO-102', process: '挤压', product: '铝型材 B-02', quantity: 400, unit: 'kg', resource: 'DEMO-E02', resourceName: '挤压机 2', start: '08:00', end: '10:00', engineering: 'ENG-DEMO-08 · 固定采用版 v2', material: '演示原料批次 MAT-102', owner: '生产计划 · 张工' },
  { id: 'DEMO-103', process: '时效', product: '铝型材 C-03', quantity: 240, unit: 'kg', resource: 'DEMO-E03', resourceName: '时效炉 1', start: '10:00', end: '12:00', engineering: 'ENG-DEMO-09 · 固定采用版 v4', material: '演示前序产出 MAT-103', owner: '生产计划 · 张工' },
];
export const journey = [
  { name: '准备任务', short: '收集需求与约束条件', who: '计划员、工程与供应岗位', preparation: '核真实工单、固定工程依据、任务量和资源范围。', result: '本次安排的任务与范围明确；缺项有责任人。', boundary: '工单出生由生产单释放负责，不在排程时重复创建。' },
  { name: '冻结输入', short: '锁定范围与版本', who: '计划员', preparation: '核完整工序、资源能力/日历、人员、材料和当前约束。', result: '成功冻结后形成可还原的输入快照；实际时刻以本次结果为准。', boundary: '缺来源为不完整，不把空首屏或未知量当作零。' },
  { name: '仿真比较', short: '核对可行性与资源负荷', who: '计划员', preparation: '使用原输入快照、算法/政策、权重和 seed。', result: '成功仿真后读取候选任务、时段与阻断；没有结果时不冒已有候选。', boundary: '仿真可行只针对冻结输入，尚未形成正式排程承诺。' },
  { name: '正式释放', short: '形成任务与资源预约', who: '获权计划员及必要复核岗位', preparation: '引用真实候选，重新核对当前来源、资格、质量、材料和现场条件。', result: '实际释放结果、assignment、资源预约及材料预留。', boundary: '预约不是领料；正式释放不生成第二套工单、不自动开机。' },
  { name: '现场执行', short: '核实条件后登记执行', who: '班组长、实际作业员工', preparation: '核当前人员、资源真实状态、质量用途及全部开工条件。', result: '按实际开工/阶段/结束记录；报工和占用清理另有真实事实。', boundary: '计划到点不自动开工，执行结束不等报工或清空全部占用。' },
];
export const checks = [
  { id:'source', title:'当前来源版本', description:'核对固定采用版本及当前有效性', owner:'工程与计划', evidence:'三项任务的固定工程依据和输入版本相容；演示中没有自动切换为最新版。' },
  { id:'customer', title:'客户 / 工程可行性', description:'交期、技术要求与客户条件', owner:'跟单与工程', evidence:'本次范围、客户条件与原工程包相容；不以销售代录冒客户批准。' },
  { id:'quality', title:'质量与用途', description:'检验要求、限制与可用范围', owner:'质量与仓储', evidence:'核当前材料与任务用途；库存可见或已定价不代质量放行。' },
  { id:'site', title:'现场实际条件', description:'设备状态、模具、人员与物料齐套', owner:'现场与计划', evidence:'重新核实际占用和现场认知；预约、预计结束和旧的空闲记录不代当前事实。' },
];
export const scenarios = [
  { id:'feasible', label:'正常候选', status:'仿真可行', note:'输入已冻结，仿真可行；正式释放前仍需核对当前条件。' },
  { id:'blocked', label:'现场状态未知', status:'当前现场待核', note:'EQ-2026-01 当前现场状态未知。请现场负责人核实；不能按预计结束认定空闲。' },
  { id:'incomplete', label:'材料来源不完整', status:'输入不完整', note:'MAT-102 的可用范围读取不完整。缺资料不等于数量为零；需先补齐来源。' },
  { id:'changed', label:'来源版本变化', status:'需要重新准备', note:'固定工程依据的当前适用条件发生变化。先看差异并重新准备，不能沿用旧批准。' },
  { id:'unknown', label:'释放结果未知', status:'结果待核', note:'提交后尚未确认结果。保留原意图与原尝试，只核对原回执；不能换键再释放。' },
];
