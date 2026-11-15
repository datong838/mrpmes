// 全局业务链路数据：从 design.js 独立出来，供链路定位条与流程视图共用。
// 链名、说明、节点顺序与交接含义均取自原设计数据，不新增业务规则。
import readingIndex from './workspace-reading-index.json';

export const flowDefinitions=[
 {id:'main',name:'订单兑现与生产经营主干',desc:'从客户需求到交付、结算和期间；采购供应与支持链独立衔接。',pages:['SAL-01','SAL-02','SAL-05','ENG-02','SAL-03','PLN-01','PLN-02','SHOP-01','SHOP-02','QLT-03','WH-04','WH-05','FIN-01','FIN-03','FIN-06'],kinds:['业务交接','引用','客户决定 / 条件引用','工程依据','需求分配','正式工单与完整输入来源','现场交接','执行事实','质量用途','放行用途 / 可用范围','责任交接','商业来源','资金分配','期间检查'],support:['BUY-01','BUY-03','BUY-04','MOLD-03','EQ-02','ENE-02','HR-02','DOC-01','ADM-01']},
 {id:'sales',name:'需求、报价与订单承诺',desc:'预测、授权需求、草稿、商业承诺、客户工程确认和变更分别产生效力。',pages:['SAL-01','SAL-02','SAL-05','SAL-03','SAL-04','SAL-06'],support:['ENG-01','FIN-04']},
 {id:'engineering',name:'规格、路线、BOM与受控变更',desc:'四成员工程包先校验和独立审查，再形成准确发布映射；在制不自动换版。',pages:['ENG-01','ENG-02','ENG-03'],support:['SAL-05','PLN-02','QLT-01']},
 {id:'planning',name:'需求齐套、仿真与余量处理',desc:'建议/草稿、仿真、正式释放与派工读取分开；关闭余量不计完工。',pages:['PLN-01','BUY-01','PLN-02','PLN-03','SHOP-01','PLN-04'],support:['MOLD-01','EQ-01','WH-02']},
 {id:'production',name:'现场、报工、质量与纠正',desc:'实物、计划完成、订单完成、劳动和核算量分开。劳动局部纠正不重复库存。',pages:['SHOP-01','SHOP-02','QLT-02','QLT-03','WH-02','SHOP-03'],support:['HR-02','FIN-05','MOLD-03']},
 {id:'quality',name:'标准、原值、处置与客诉',desc:'缺测不填零，部分处置按用途；客诉措施需独立验证。',pages:['QLT-01','QLT-02','QLT-03','QLT-04'],support:['WH-02','WH-04','ENG-03']},
 {id:'mold',name:'模具资格、保管与生命周期',desc:'定义、资格、保管、使用、维修和费用分轴；报废再评估只回待资格。',pages:['MOLD-01','MOLD-02','MOLD-03'],support:['SHOP-02','BUY-02','FIN-05']},
 {id:'procurement',name:'采购、暂收、实收与商业确认',desc:'用途/数量批准、采购签发、真实实收、质量与价税逐段完成。',pages:['BUY-01','BUY-02','WH-01','QLT-03','FIN-01','FIN-03'],support:['PLN-01','WH-02']},
 {id:'subcontract',name:'委外、直交、分次回收与换棒',desc:'工序委外与独立材料转换分开；真实直交不伪造本库收发。',pages:['BUY-03','WH-02','WH-01','FIN-01'],support:['BUY-04','QLT-02','QLT-03'],branches:[['BUY-04','WH-01']]},
 {id:'warehouse',name:'库存、盘点与物流交付',desc:'货权、保管、质量、单位与截点共同决定范围，实物差异与缓存差异分开。',pages:['WH-01','WH-02','WH-03','WH-04','WH-05'],support:['QLT-03','FIN-01','BUY-03']},
 {id:'finance',name:'结算、发票、资金、成本与期间',desc:'实物、计价、债务、发票、资金事实及核销不是同一状态；撤核销不退款。',pages:['FIN-01','FIN-02','FIN-04','FIN-03','FIN-05','FIN-06'],support:['FIN-07','MGT-03','HR-03']},
 {id:'people',name:'人员归属、工资与支付核实',desc:'真实人员及发生日归属、来源草算、发布、支付与本人申诉分责。',pages:['HR-01','HR-02','HR-03'],support:['SHOP-02','FIN-04']},
 {id:'equipment',name:'设备、维修、复验与能源',desc:'报障、接责、维修、独立复验与恢复分步；换表读数分段确认。',pages:['EQ-01','EQ-02','EQ-03'],support:['ENE-01','ENE-02','WH-02','FIN-05'],branches:[['ENE-01','ENE-02']]},
 {id:'energy',name:'能源计量、分摊与估值',desc:'原观察、确认、覆盖用量、互斥预算与量价分别保留；调价不重耗物量。',pages:['ENE-01','ENE-02','FIN-05'],support:['EQ-01','DOC-01'],branches:[['ENE-01','ENE-02']]},
 {id:'platform',name:'文件、知识、输出与平台治理',desc:'文件清洁不等发布，文章不等实时事实；参数保存不等规则生效。',pages:['DOC-01','DOC-02','DOC-03','ADM-02','ADM-01','ADM-03'],support:['MGT-02','MGT-01']},
 {id:'improvement',name:'经营风险与跨域改进闭环',desc:'获权指标解释与异常登记、措施、独立验证；套保记录不发交易或付款。',pages:['MGT-01','MGT-03','MGT-02'],support:['FIN-05','DOC-02','ADM-01']},
 {id:'correction',name:'跨域纠正、未知与恢复',desc:'先固定原事实与影响；各域独立处理后继责任，unknown沿原键对账。',pages:['SHOP-02','QLT-03','WH-03','FIN-05','HR-02','FIN-06'],support:['ADM-03','MGT-02']}
];
// 首页省略了商业、派工、质量与结算节点，连线必须单独解释，不能继承完整主干的数组下标。
export const overviewFlowDefinition={
 ...flowDefinitions[0],
 pages:['SAL-01','ENG-02','PLN-02','SHOP-02','WH-04','FIN-03'],
 kinds:['需求阅读 / 商业另核','发布工程依据','释放任务 / 经派工','执行与库存 / 质量另核','交付来源 / 结算后核销'],
 support:[]
};

// 工作区短名取自已登记的正文阅读导航，链路节点不另造标题。
export const workspaceShortTitles = Object.fromEntries(
  Object.entries(readingIndex.pages).map(([pageId, entry]) => [pageId, entry.title])
);
export const mainChain = flowDefinitions.find(chain => chain.id === 'main');
export const chainById = Object.fromEntries(flowDefinitions.map(chain => [chain.id, chain]));
export const chainsForPage = pageId => flowDefinitions.filter(chain => chain.pages.includes(pageId));

// 选本工作区所在的专门业务链：主干只作全局定位，专门链负责说明先办什么、后办什么。
// 少数工作区以横向支撑身份登记在链的 support / branches 中（如 BUY-04、FIN-07），
// 按这些已登记的关联选本域链，不把支撑节点写进主干顺序。
export function primaryChainFor(pageId) {
  const prefix = pageId.split('-')[0];
  const linked = chain => (chain.support || []).includes(pageId) || (chain.branches || []).some(branch => branch.includes(pageId));
  const specific = chainsForPage(pageId).filter(chain => chain.id !== 'main');
  const pool = specific.length ? specific : flowDefinitions.filter(chain =>
    chain.id !== 'main' && (linked(chain) || chain.pages.some(id => id.split('-')[0] === prefix)));
  if (!pool.length) return mainChain;
  const related = pool.filter(linked);
  const candidates = related.length ? related : pool;
  const sameDomain = chain => chain.pages.filter(id => id.split('-')[0] === prefix).length;
  return candidates.reduce((best, chain) => {
    if (sameDomain(chain) !== sameDomain(best)) return sameDomain(chain) > sameDomain(best) ? chain : best;
    return chain.pages.length > best.pages.length ? chain : best;
  }, candidates[0]);
}

function chainNodes(chain, pageId) {
  const index = chain.pages.indexOf(pageId);
  return chain.pages.map((id, i) => ({
    pageId: id,
    position: i + 1,
    title: workspaceShortTitles[id] || id,
    handoff: chain.kinds?.[i] || '',
    relation: i < index ? '前序' : i === index ? '本工作区' : '后续'
  }));
}

// 链路定位条数据：全局主干 + 本域所在业务链 + 前后交接岗位。
export function chainLocator(pageId) {
  const chain = primaryChainFor(pageId);
  const nodes = chainNodes(chain, pageId);
  const index = chain.pages.indexOf(pageId);
  const shortTitle = workspaceShortTitles[pageId] || pageId;
  // 横向支撑工作区不在链的顺序节点里：作为末端的衔接节点显式列出，保证进入即能定位自己。
  const supportOnly = index < 0;
  if (supportOnly) {
    nodes.forEach(node => { node.relation = '关联链段'; });
    nodes.push({ pageId, position: nodes.length + 1, title: shortTitle, handoff: '横向衔接', relation: '本工作区', supportOnly: true });
  }
  const currentIndex = supportOnly ? nodes.length - 1 : index;
  const trunkIndex = mainChain.pages.indexOf(pageId);
  return {
    pageId,
    shortTitle,
    chain,
    chainIndex: currentIndex,
    supportOnly,
    chainPosition: supportOnly ? '横向衔接' : `${index + 1} / ${chain.pages.length}`,
    nodes,
    previous: currentIndex > 0 ? nodes[currentIndex - 1] : null,
    next: currentIndex >= 0 && currentIndex < nodes.length - 1 ? nodes[currentIndex + 1] : null,
    trunk: {
      chain: mainChain,
      nodes: chainNodes(mainChain, pageId),
      inTrunk: trunkIndex >= 0,
      position: trunkIndex >= 0 ? `${trunkIndex + 1} / ${mainChain.pages.length}` : '横向衔接',
      handoff: trunkIndex >= 0 ? mainChain.kinds?.[trunkIndex] || '' : ''
    },
    relatedChains: chainsForPage(pageId).filter(item => item.id !== 'main' && item.id !== chain.id)
  };
}
