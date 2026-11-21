// 期初四类共用一套「批次 + 行 + 校验 + 签认」骨架，只有列与校验规则不同。
// 口径来自 526 §4.4–4.8：期初只建账，不生成出库单、不动库存流水；一经结账锁定。

const stockRows = [
  {id: 1, wh: 'WH-01', loc: 'R-AB-01', batch: 'LB-2026-016', material: '6063 铝棒 φ120', spec: '6m', mat: '6063', color: '—', qty: 8.6, unit: '吨', price: 19800, amount: 170280},
  {id: 2, wh: 'WH-01', loc: 'R-AB-02', batch: 'LB-2026-021', material: '6061 铝棒 φ100', spec: '6m', mat: '6061', color: '—', qty: 7.2, unit: '吨', price: 19550, amount: 140760},
  {id: 3, wh: 'WH-01', loc: 'R-XC-01', batch: 'XC-2026-031', material: '6063 型材坯', spec: '6m', mat: '6063', color: '—', qty: 42, unit: '托', price: 12600, amount: 529200},
  {id: 4, wh: 'WH-01', loc: 'R-FL-01', batch: 'FL-2026-008', material: '包装膜 / 护角', spec: '—', mat: '—', color: '—', qty: 6, unit: '托', price: 820, amount: 4920},
  {id: 5, wh: 'WH-02', loc: 'W-EX-01', batch: 'XS-2026-041-01', material: '挤压在制 华辰', spec: '6m', mat: '6063', color: '银白', qty: 6, unit: '托', price: 0, amount: 0},
  {id: 6, wh: 'WH-02', loc: 'W-OX-01', batch: 'XS-2026-052-02', material: '氧化在制 恒达', spec: '6m', mat: '6063', color: '香槟', qty: 12, unit: '挂', price: 0, amount: 0},
  {id: 7, wh: 'WH-03', loc: 'F-DS-01', batch: 'XS-2026-041', material: '成品 华辰 6m', spec: '6m', mat: '6063', color: '银白', qty: 12, unit: '托', price: 23400, amount: 280800},
  {id: 8, wh: 'WH-03', loc: 'F-QC-01', batch: 'XS-2026-047', material: '待检成品 明远', spec: '6m', mat: '6061', color: '砂白', qty: 3, unit: '托', price: 22800, amount: 68400},
  {id: 9, wh: 'WH-05', loc: 'H-IS-01', batch: 'XS-2026-038', material: '隔离品 色差', spec: '6m', mat: '6063', color: '古铜', qty: 2, unit: '托', price: 0, amount: 0},
  {id: 10, wh: 'WH-06', loc: 'S-SC-01', batch: 'SC-2026-014', material: '废铝屑', spec: '—', mat: '混合', color: '—', qty: 9, unit: '托', price: 6400, amount: 57600},
  {id: 11, wh: 'WH-01', loc: 'R-XC-02', batch: 'XC-2026-034', material: '6005 型材坯', spec: '6.5m', mat: '6005', color: '—', qty: 26, unit: '托', price: 12400, amount: 322400},
  {id: 12, wh: 'WH-03', loc: 'F-DS-02', batch: 'XS-2026-044', material: '成品 金鹏 6m', spec: '6m', mat: '6063', color: '砂白', qty: 18, unit: '托', price: 24100, amount: 433800},
  {id: 13, wh: 'WH-02', loc: 'W-PK-01', batch: 'XS-2026-049-01', material: '包装在制 明远', spec: '6m', mat: '6061', color: '香槟', qty: 4, unit: '托', price: 0, amount: 0},
  {id: 14, wh: 'WH-01', loc: 'R-AB-03', batch: 'LB-2026-026', material: '6063 铝棒 φ90', spec: '6m', mat: '6063', color: '—', qty: 5.4, unit: '吨', price: 19700, amount: 106380},
  {id: 15, wh: 'WH-03', loc: 'F-RT-01', batch: 'XS-2026-036-R', material: '退回品 明远', spec: '6m', mat: '6063', color: '银白', qty: 1, unit: '托', price: 0, amount: 0},
  {id: 16, wh: 'WH-01', loc: 'R-FL-02', batch: 'FL-2026-011', material: '紧固件 / 标签', spec: '—', mat: '—', color: '—', qty: 3, unit: '托', price: 460, amount: 1380},
  {id: 17, wh: 'WH-02', loc: 'W-PT-01', batch: 'XS-2026-051-03', material: '喷涂在制 恒达', spec: '6m', mat: '6063', color: '深灰', qty: 8, unit: '挂', price: 0, amount: 0},
  {id: 18, wh: 'WH-03', loc: 'F-DS-03', batch: 'XS-2026-045', material: '成品 华辰 6.5m', spec: '6.5m', mat: '6005', color: '银白', qty: 9, unit: '托', price: 24600, amount: 221400},
  {id: 19, wh: 'WH-01', loc: 'R-XC-03', batch: 'XC-2026-029', material: '6063 型材坯 4m', spec: '4m', mat: '6063', color: '—', qty: 14, unit: '托', price: 11900, amount: 166600},
  {id: 20, wh: 'WH-06', loc: 'S-SC-01', batch: 'SC-2026-015', material: '废铝块', spec: '—', mat: '混合', color: '—', qty: 4, unit: '托', price: 6100, amount: 24400},
  {id: 21, wh: 'WH-02', loc: 'W-EX-02', batch: 'XS-2026-053-01', material: '挤压在制 金鹏', spec: '6m', mat: '6061', color: '砂白', qty: 5, unit: '托', price: 0, amount: 0},
  {id: 22, wh: 'WH-05', loc: 'H-IS-01', batch: 'NC-2026-004', material: '隔离品 划伤', spec: '6m', mat: '6063', color: '银白', qty: 1, unit: '托', price: 0, amount: 0},
];

const shipmentRows = [
  {id: 1, order: 'XS-2026-041', customer: '华辰建材', product: '6063 型材 6m', kind: '发货', date: '2026-10-18', qty: 12, unit: '托', amount: 280800, invoiced: '已开票'},
  {id: 2, order: 'XS-2026-044', customer: '金鹏门窗', product: '6063 型材 6m', kind: '发货', date: '2026-10-21', qty: 18, unit: '托', amount: 433800, invoiced: '未开票'},
  {id: 3, order: 'XS-2026-047', customer: '明远幕墙', product: '6061 型材 6m', kind: '产量', date: '2026-10-22', qty: 3, unit: '托', amount: 68400, invoiced: '未开票'},
  {id: 4, order: 'XS-2026-045', customer: '华辰建材', product: '6005 型材 6.5m', kind: '产量', date: '2026-10-23', qty: 9, unit: '托', amount: 221400, invoiced: '已开票'},
  {id: 5, order: 'XS-2026-036', customer: '明远幕墙', product: '6063 型材 6m', kind: '发货', date: '2026-10-15', qty: 6, unit: '托', amount: 140400, invoiced: '已开票'},
  {id: 6, order: 'XS-2026-038', customer: '恒达铝业', product: '6063 型材 6m', kind: '产量', date: '2026-10-16', qty: 2, unit: '托', amount: 46800, invoiced: '未开票'},
  {id: 7, order: 'XS-2026-049', customer: '明远幕墙', product: '6061 型材 6m', kind: '发货', date: '2026-10-24', qty: 4, unit: '托', amount: 91200, invoiced: '未开票'},
  {id: 8, order: 'XS-2026-051', customer: '恒达铝业', product: '6063 型材 6m', kind: '产量', date: '2026-10-25', qty: 8, unit: '挂', amount: 0, invoiced: '未开票'},
  {id: 9, order: 'XS-2026-052', customer: '恒达铝业', product: '6063 型材 6m', kind: '发货', date: '2026-10-26', qty: 12, unit: '挂', amount: 0, invoiced: '未开票'},
  {id: 10, order: 'XS-2026-053', customer: '金鹏门窗', product: '6061 型材 6m', kind: '产量', date: '2026-10-27', qty: 5, unit: '托', amount: 114000, invoiced: '未开票'},
  {id: 11, order: 'XS-2026-042', customer: '华辰建材', product: '6063 型材 6m', kind: '发货', date: '2026-10-19', qty: 10, unit: '托', amount: 234000, invoiced: '已开票'},
  {id: 12, order: 'XS-2026-043', customer: '金鹏门窗', product: '6063 型材 6m', kind: '发货', date: '2026-10-20', qty: 7, unit: '托', amount: 163800, invoiced: '已开票'},
  {id: 13, order: 'XS-2026-046', customer: '明远幕墙', product: '6005 型材 6.5m', kind: '产量', date: '2026-10-28', qty: 3, unit: '托', amount: 73800, invoiced: '未开票'},
  {id: 14, order: 'XS-2026-048', customer: '恒达铝业', product: '6061 型材 6m', kind: '产量', date: '2026-10-29', qty: 4, unit: '托', amount: 91200, invoiced: '未开票'},
  {id: 15, order: 'XS-2026-050', customer: '金鹏门窗', product: '6063 型材 6m', kind: '发货', date: '2026-10-30', qty: 9, unit: '托', amount: 210600, invoiced: '未开票'},
  {id: 16, order: 'XS-2026-039', customer: '华辰建材', product: '6063 型材 6m', kind: '产量', date: '2026-10-17', qty: 5, unit: '托', amount: 117000, invoiced: '已开票'},
];

const arRows = [
  {id: 1, partner: '华辰建材', currency: 'CNY', rate: 1, book: 1286400, unbilled: 280800, total: 1567200, asOf: '2026-10-31'},
  {id: 2, partner: '金鹏门窗', currency: 'CNY', rate: 1, book: 864200, unbilled: 433800, total: 1298000, asOf: '2026-10-31'},
  {id: 3, partner: '明远幕墙', currency: 'CNY', rate: 1, book: 512000, unbilled: 159600, total: 671600, asOf: '2026-10-31'},
  {id: 4, partner: '恒达铝业', currency: 'CNY', rate: 1, book: 398000, unbilled: 46800, total: 444800, asOf: '2026-10-31'},
  {id: 5, partner: '海联装饰', currency: 'CNY', rate: 1, book: 226000, unbilled: 0, total: 226000, asOf: '2026-10-31'},
  {id: 6, partner: '德信工程', currency: 'CNY', rate: 1, book: 184500, unbilled: 22000, total: 206500, asOf: '2026-10-31'},
  {id: 7, partner: '锐驰门窗', currency: 'CNY', rate: 1, book: 96000, unbilled: 0, total: 96000, asOf: '2026-10-31'},
  {id: 8, partner: '新华幕墙', currency: 'USD', rate: 7.12, book: 28600, unbilled: 0, total: 203632, asOf: '2026-10-31'},
  {id: 9, partner: '华辰建材（华南）', currency: 'CNY', rate: 1, book: 132000, unbilled: 0, total: 132000, asOf: '2026-10-31'},
  {id: 10, partner: '金鹏门窗（西南）', currency: 'CNY', rate: 1, book: 74500, unbilled: 0, total: 74500, asOf: '2026-10-31'},
  {id: 11, partner: '明远幕墙（华东）', currency: 'CNY', rate: 1, book: 58200, unbilled: 8600, total: 66800, asOf: '2026-10-31'},
  {id: 12, partner: '恒达铝业（出口）', currency: 'USD', rate: 7.12, book: 9400, unbilled: 0, total: 66928, asOf: '2026-10-31'},
];

const apRows = [
  {id: 1, partner: '南山铝业', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 1620000, unbilled: 210000, due: 1410000, asOf: '2026-10-31'},
  {id: 2, partner: '兴发铝业', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 986000, unbilled: 120000, due: 986000, asOf: '2026-10-31'},
  {id: 3, partner: '亚泰化工', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 236000, unbilled: 0, due: 236000, asOf: '2026-10-31'},
  {id: 4, partner: '金桥物流', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 86000, unbilled: 12000, due: 74000, asOf: '2026-10-31'},
  {id: 5, partner: '恒信包装', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 52000, unbilled: 0, due: 52000, asOf: '2026-10-31'},
  {id: 6, partner: '中铝国贸', company: '鑫达铝型材', currency: 'USD', rate: 7.12, book: 68000, unbilled: 0, due: 68000, asOf: '2026-10-31'}, // due 与原币同口径；折人民币 484,160 由汇率算出，不写死
  {id: 7, partner: '宏远模具', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 148000, unbilled: 0, due: 148000, asOf: '2026-10-31'},
  {id: 8, partner: '华通电力', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 96000, unbilled: 0, due: 96000, asOf: '2026-10-31'},
  {id: 9, partner: '南山铝业（辅料）', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 31000, unbilled: 0, due: 31000, asOf: '2026-10-31'},
  {id: 10, partner: '金桥物流（外协）', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 27000, unbilled: 0, due: 27000, asOf: '2026-10-31'},
  {id: 11, partner: '兴发铝业（氧化）', company: '鑫达铝型材', currency: 'CNY', rate: 1, book: 43000, unbilled: 0, due: 43000, asOf: '2026-10-31'},
];

const money = v => `¥ ${Number(v || 0).toLocaleString('zh-CN')}`;

export const CONFIGS = {
  stock: {
    key: 'stock', route: 'opening-stocktake', title: '期初物料库存', eyebrow: 'WH-02 · 库存期初',
    sub: '切换当日一次性建账：细到仓库、库位、批次、材质、定尺、色质。只建期初，不产生收发流水；同一批次只能建一次。',
    batch: {no: 'OP-STK-2026-01', period: '2026-11-01 启用', owner: '收货员 周敏', approver: '财务主管 罗敏'},
    defaultActor: '收货员 周敏', approvers: ['财务主管 罗敏', '厂长 陈立'],
    columns: [
      {key: 'wh', label: '仓库', w: 9}, {key: 'loc', label: '库位', w: 11}, {key: 'batch', label: '批次', w: 14},
      {key: 'material', label: '物料', w: 22}, {key: 'mat', label: '材质', w: 8}, {key: 'spec', label: '定尺', w: 7},
      {key: 'qty', label: '数量', w: 12, type: 'qty'}, {key: 'amount', label: '金额', w: 17, type: 'money'},
    ],
    rows: stockRows,
    unit: '行',
    main: r => `${r.material} · ${r.batch}`,
    // 第 6 条：期初物料库存明细（老系统独立窗体）。同一批数据换个切面看：
    // 汇总按「仓库 × 批次」建账，明细按「材质 / 规格 / 定尺 / 色质 / 加工编号」拆到能挑货的粒度。
    // 两者是同一批的两种视角，不是两套数——明细合计必须等于汇总合计。
    detail: {
      label: '明细（按规格拆）',
      columns: [
        {key: 'mat', label: '材质', w: 8}, {key: 'spec', label: '定尺', w: 8}, {key: 'color', label: '色质', w: 9},
        {key: 'sku', label: '规格 / 加工编号', w: 24}, {key: 'batch', label: '批次', w: 15},
        {key: 'loc', label: '库位', w: 10}, {key: 'pcs', label: '支数', w: 8, type: 'qty'},
        {key: 'qty', label: '数量', w: 9, type: 'qty'}, {key: 'price', label: '单价', w: 9, type: 'money'},
      ],
      rows: stockRows.flatMap(r => {
        const pcs = r.unit === '吨' ? null : r.unit === '挂' ? r.qty * 46 : r.unit === '托' ? r.qty * 60 : r.qty;
        const base = {...r, sku: `${r.material}${r.color && r.color !== '—' ? ` / ${r.color}` : ''}`, pcs};
        // 一批多规格时真的拆开：XS-2026-044 的 18 托里 12 托 6m、6 托 6.5m。
        // 不拆的话明细只是汇总换个列名，挑货时仍看不出定尺分布。
        if (r.batch === 'XS-2026-044') {
          return [
            {...base, id: r.id, spec: '6m', qty: 12, pcs: 720, sku: `${r.material} / 6m`},
            {...base, id: r.id + 0.5, spec: '6.5m', qty: 6, pcs: 348, sku: `${r.material} / 6.5m`},
          ];
        }
        return [base];
      }),
      main: r => `${r.sku} · ${r.batch}`,
      note: '支数按定尺折算（6m 托≈60 支、6.5m 托≈58 支、挂≈46 支），吨料不出支数；单价为零的是在制/隔离/退回，与汇总页同一批零估值行。一批多规格会拆行（如 XS-2026-044 拆 12+6 托），拆行后合计仍等于汇总。',
    },
    validate: rows => {
      const issues = [];
      const seen = new Set();
      rows.forEach(r => {
        if (seen.has(r.batch)) issues.push({row: r.id, level: 'block', msg: `批次 ${r.batch} 重复，同一批次只能建一次`});
        seen.add(r.batch);
        if (!r.loc) issues.push({row: r.id, level: 'block', msg: '库位不存在或未指定'});
        if (!(r.qty > 0)) issues.push({row: r.id, level: 'block', msg: '数量必须大于 0'});
        if (r.amount === 0 && r.price !== 0) issues.push({row: r.id, level: 'block', msg: '单价缺失，金额算不出'});
        if (r.price === 0 && r.qty > 0) issues.push({row: r.id, level: 'warn', msg: '未填单价：在制/隔离/退回可估值为 0，需备注说明，不阻断签认'});
      });
      return issues;
    },
    totals: rows => {
      const byUnit = rows.reduce((acc, r) => { acc[r.unit] = (acc[r.unit] || 0) + r.qty; return acc; }, {});
      return [
        ['行数', `${rows.length} 行`], ['数量合计', Object.entries(byUnit).map(([u, v]) => `${v.toFixed(1)} ${u}`).join(' · ')],
        ['金额合计', money(rows.reduce((s, r) => s + r.amount, 0))], ['零估值行', `${rows.filter(r => r.amount === 0).length} 行（在制/隔离/退回）`],
      ];
    },
  },
  shipment: {
    key: 'shipment', route: 'opening-shipment', title: '期初发货/产量', eyebrow: 'SL-03 · 发货与产量期初',
    sub: '切换时已发货未结算、已生产未报工的量必须带进来，否则首月对账与产量统计全错。只计入期初口径，不进当期发生额。',
    batch: {no: 'OP-SHP-2026-01', period: '2026-11-01 启用', owner: '发货员 何静', approver: '销售主管 王芳'},
    defaultActor: '发货员 何静', approvers: ['销售主管 王芳', '生产主管 马涛'],
    columns: [
      {key: 'order', label: '订单号', w: 14}, {key: 'customer', label: '客户', w: 13}, {key: 'product', label: '产品', w: 21},
      {key: 'kind', label: '口径', w: 9}, {key: 'date', label: '发生日期', w: 12}, {key: 'qty', label: '数量', w: 9, type: 'qty'},
      {key: 'amount', label: '金额', w: 13, type: 'money'}, {key: 'invoiced', label: '开票', w: 9},
    ],
    rows: shipmentRows,
    unit: '行',
    main: r => `${r.order} · ${r.customer}`,
    validate: rows => {
      const issues = [];
      rows.forEach(r => {
        if (!/^XS-2026-\d{3}$/.test(r.order)) issues.push({row: r.id, level: 'block', msg: `订单号 ${r.order} 格式不对，应形如 XS-2026-041`});
        if (!(r.qty > 0)) issues.push({row: r.id, level: 'block', msg: '数量必须大于 0'});
        if (r.date >= '2026-11-01') issues.push({row: r.id, level: 'block', msg: `发生日期 ${r.date} 不早于启用日 2026-11-01，应计入当期而非期初`});
        if (r.kind === '产量' && r.amount === 0) issues.push({row: r.id, level: 'warn', msg: '产量行金额为 0：仅当未定价时允许，须说明'});
      });
      return issues;
    },
    totals: rows => [
      ['行数', `${rows.length} 行`], ['发货', `${rows.filter(r => r.kind === '发货').length} 行`],
      ['产量', `${rows.filter(r => r.kind === '产量').length} 行`], ['未开票', `${rows.filter(r => r.invoiced === '未开票').length} 行`],
    ],
  },
  ar: {
    key: 'ar', route: 'opening-receivable', title: '客户期初应收', eyebrow: 'FN-01 · 应收期初',
    sub: '应收是债权：切换不带过来，收款核销就没起点、账龄会断。按客户 × 币种录余额，核销先冲期初。',
    batch: {no: 'OP-AR-2026-01', period: '2026-10-31 截止', owner: '结算会计 陈静', approver: '财务主管 罗敏'},
    defaultActor: '结算会计 陈静', approvers: ['财务主管 罗敏', '厂长 陈立'],
    columns: [
      {key: 'partner', label: '客户', w: 20}, {key: 'currency', label: '币种', w: 8}, {key: 'rate', label: '汇率', w: 9},
      {key: 'book', label: '账面余额', w: 20, type: 'money'}, {key: 'unbilled', label: '未开票', w: 17, type: 'money'},
      {key: 'total', label: '合计欠款', w: 17, type: 'money'}, {key: 'asOf', label: '截止日', w: 9},
    ],
    rows: arRows,
    unit: '户',
    main: r => `${r.partner} · ${r.currency}`,
    validate: rows => {
      const issues = [];
      rows.forEach(r => {
        if (!r.currency) issues.push({row: r.id, level: 'block', msg: '币种必填'});
        if (r.currency !== 'CNY' && !(r.rate > 0)) issues.push({row: r.id, level: 'block', msg: '外币必须填汇率'});
        if (r.currency === 'CNY' && r.rate !== 1) issues.push({row: r.id, level: 'block', msg: '本币汇率应为 1'});
        // 账面与未开票是原币，合计欠款是折人民币：外币行必须先乘汇率再比，否则每一行外币都会被误判阻断。
        const cny = (Number(r.book) + Number(r.unbilled)) * (r.currency === 'CNY' ? 1 : r.rate);
        if (Math.abs(cny - r.total) > 1) issues.push({row: r.id, level: 'block', msg: '合计 ≠（账面 + 未开票）× 汇率'});
      });
      return issues;
    },
    totals: rows => [
      ['客户户数', `${rows.length} 户`], ['折人民币合计', money(rows.reduce((s, r) => s + Number(r.total ?? 0), 0))], // total 已折人民币，只加不再乘汇率
      ['含外币', `${rows.filter(r => r.currency !== 'CNY').length} 户`], ['有未开票', `${rows.filter(r => r.unbilled > 0).length} 户`],
    ],
  },
  ap: {
    key: 'ap', route: 'opening-payable', title: '客户期初应付', eyebrow: 'FN-02 · 应付期初',
    sub: '与「本期应付明细导入」分开：这是余额，那是明细。付款核销先冲期初，到期余额要与账龄首段对得上。',
    batch: {no: 'OP-AP-2026-01', period: '2026-10-31 截止', owner: '结算会计 陈静', approver: '财务主管 罗敏'},
    defaultActor: '结算会计 陈静', approvers: ['财务主管 罗敏', '厂长 陈立'],
    columns: [
      {key: 'partner', label: '供应商', w: 20}, {key: 'company', label: '结算公司', w: 14}, {key: 'currency', label: '币种', w: 7},
      {key: 'rate', label: '汇率', w: 8}, {key: 'book', label: '账面余额', w: 18, type: 'money'},
      {key: 'unbilled', label: '未开票', w: 15, type: 'money'}, {key: 'due', label: '到期余额', w: 18, type: 'money'},
    ],
    rows: apRows,
    unit: '户',
    main: r => `${r.partner} · ${r.company}`,
    validate: rows => {
      const issues = [];
      rows.forEach(r => {
        if (!r.company) issues.push({row: r.id, level: 'block', msg: '结算公司必填'});
        if (r.currency !== 'CNY' && !(r.rate > 0)) issues.push({row: r.id, msg: '外币必须填汇率'});
        if (r.currency === 'CNY' && r.rate !== 1) issues.push({row: r.id, msg: '本币汇率应为 1'});
        if (r.due > r.book) issues.push({row: r.id, level: 'warn', msg: '到期余额大于账面余额，核对是否重复计息'});
      });
      return issues;
    },
    totals: rows => [
      ['供应商户数', `${rows.length} 户`], ['折人民币合计', money(rows.reduce((s, r) => s + (Number(r.book) + Number(r.unbilled)) * (r.currency === 'CNY' ? 1 : r.rate), 0))], // 与应收同口径：账面 + 未开票
      ['含外币', `${rows.filter(r => r.currency !== 'CNY').length} 户`], ['有未开票', `${rows.filter(r => r.unbilled > 0).length} 户`],
    ],
  },
};

export const moneyText = money;
