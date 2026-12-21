#!/usr/bin/env node
// 阶段⑤数据承接器：legacy JSONL → 911 实体表 + legacy 旁表
//
// 用法（演练库小样本自测）：
//   DATABASE_URL='postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe' \
//   TENANT_ID='11111111-1111-4111-8111-111111111111' \
//   node tasknet/scripts/load_911.mjs --tables khddml,khddnr --limit 20 --fk-policy placeholder
//
// 全流程（正式库，需单独确认后执行）：
//   node tasknet/scripts/load_911.mjs --all --fk-policy placeholder
//
// 选项：--dry-run（只算不写） / --tables <老表,..> / --limit N / --fk-policy strict|placeholder
//
// 🐞 踩坑记录（2026-12-01，全部来自本阶段实查）
//  坑 1：UUID 必须 v5（namespace SHA-1），v4 重跑换键 → 旁表对账全乱。
//  坑 2：91 个 FK 环不存在全局拓扑序，DDL 又是 deferrable:false，SET CONSTRAINTS DEFERRED 无效；
//        导入会话用 session_replication_role=replica 关触发器，导完恢复 origin 再逐条 VALIDATE。
//  坑 3：SET replica 若异常未恢复，后续会话全部无约束；必须 try/finally 恢复。
//  坑 4：911 冻结契约没有 entity_attribute / legacy_id_map，旁表建在 legacy schema，绝不给实体表加下划线列。
//  坑 5：B2/B3 未确认值不能猜码；strict 下不写实体表、进 legacy.unmapped，原值进 legacy.attribute。
//  坑 6：p.query(整段SQL) 在 PG 只执行最后一条，所有 DDL/DML 逐语句执行。
//  坑 7：源表 0 行时保留上一批（沿用 load_full.py 坑 2），不把结构记录清成 0。
//  坑 8：CSV 带 UTF-8 BOM，读映射台账必须去 BOM。
//  坑 9：legacy_tables 有一条中文伪名「供应商直发委外业务能力」，不是表名，必须剔除。
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const MODEL = path.join(ROOT, 'cloud/db/baseline-161/model-proposal.json');
const COLLEDGER = path.join(ROOT, 'tasknet/散文件归档-20261221/收尾探查族/收尾探查-列级承接台账.csv');
const CODEMAPCSV = path.join(ROOT, 'tasknet/911-码值映射表.csv');
const JSONL_DIR = path.join(ROOT, 'cloud/db/import/full-legacy/_jsonl');

const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23'; // 项目专用 UUIDv5 namespace，定版不改
const PSEUDO = new Set(['供应商直发委外业务能力']);
const UNCERTAIN = /需确认|待确认|需业务确认|码值需|重新定义|语义相近|同维度|需判断|是否允许/;

const argv = process.argv.slice(2);
const arg = (name, dflt) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : dflt;
};
const has = (name) => argv.includes(name);
const TABLES = arg('--tables', '').split(',').filter(Boolean);
const LIMIT = Number(arg('--limit', '0')) || 0;
const FK_POLICY = arg('--fk-policy', 'strict');
const DRY = has('--dry-run');
const GAP_CSV = arg('--gap-csv', '');
const STATS_CSV = arg('--stats-csv', '');
const DEFAULT_CSV = arg('--default-csv', '');
const CONFLICT_CSV = arg('--conflict-csv', '');
const CONFLICT_RAW = arg('--conflict-raw', '');
// 坑 65：本机可用内存约 1.5GB，单进程跑 12 万行就被系统杀掉（exit 137）。
// 大表按窗口切片（--offset/--limit）+ 原始计数落盘，再由外部脚本合并，避免"跑不动就放弃"。
const SKIP = Number(arg('--offset', '0')) || 0;
// 坑 66：分窗口跑必须续接行号状态。assignSeq 的已用值集合若每窗口清零，
// 每个窗口都会从 1 重排 → (report_id, line_no) 这类唯一键会出现"每窗口 2 万组撞键"的假象，
// 决策包数字完全失真（实测 produceFinishDetails 报 287,199 行，实为伪影）。
const SEQ_STATE = arg('--seq-state', '');
// 坑 68：主数据表被锚点占位后，真实数据插不进去。
// 根因：实体行 id = uuid5(TENANT|表|legacy.full.源表|key)，锚点行 id = uuid5(TENANT|表|anchor|code)，
// 两者不同，同一 code 必然撞 (tenant_id, code) 唯一键 → 36 张主数据表全部卡死、实体行 0。
// 解法：--promote-anchors 打开后，撞 (tenant_id, code) 时若现有行是锚点（name = code），
// 就原地 UPDATE 写入真实字段、id 保持不变 → 所有既有外键引用自动指向真实数据，不删任何行。
// 若现有行是另一条真实数据（name != code），则 WHERE 不满足、静默跳过，计为真冲突。
const PROMOTE = has('--promote-anchors');
let PROMOTED = 0, PROMOTE_DUP = 0, SKIPPED_REAL = 0, GHOST_REPOINT = 0;
// 坑 86：锚点插入撞上「同 code 真实行」而回查复用的次数（幽灵引用被纠正的计数）
let ANCHOR_REUSED = 0;
// 坑 109：配对表只有一半落地的次数 / 坑 110：因父实体锚点造不出来而整体丢弃的行数
let PAIR_HALF = 0;
const PAIR_HALF_NOTED = new Set();
const GHOST_DROPPED = new Map(); // `列｜原因` → 次数
// 坑 119：整批插入失败降级逐行后，被数据库拒绝的行（CHECK/NOT NULL/类型）逐条记账，
// 不再让一行坏数据把整张表打回 ROLLBACK。
const REJECT_STATS = new Map(); // `实体｜错误` → 次数
// 坑 73：ON CONFLICT 的目标列必须与库内真实唯一约束完全一致（department 是 tenant_id+site_id+code 三列）。
// 启动时按库内实况建表 → 唯一键列数组。
const UQ_TENANT_CODE = new Map();
// 坑 76：这些「实体.列」的外键列本身是目标表唯一键的一部分（1:1），兜底锚点必须按源行独立生成
const PER_ROW_ANCHOR = new Set([
  'wage_rule_revision.rule_revision_id',
  'wage_rule_revision.formula_revision_id',
]);
// 坑 78：material_lot 的 lot_no 在老系统是「日期+班次」（20240708B），同一批次号被几十上百行报工共用，
// 它不是业务唯一批次。撞 (site_id, lot_no) 时绝不能合并（合并等于把多批料压成一批），
// 只能用 DO NOTHING 跳过，冲突值靠 legacy.attribute 保真（旁表已按行落库）。
// 坑 100：work_operation 也进 DO NOTHING —— 它与 production_order 的业务键有重叠
// （排产表已为 3,064 张工单写过作业），撞键时保留既有行、不覆盖、更不整表回滚。
const DO_NOTHING_TABLES = new Set(['material_lot', 'work_operation']);
// 坑 83：台账映射缺列时的覆盖表，优先级高于台账。键为「源表.实体表.目标列」。
// production_report.report_no 台账只取了 flowVouId，漏掉程序号 flowVouCx →
// 同一凭证下多行报工全撞 report_no。实测 (flowVouId, flowVouCx) 307,199 组全部唯一，用它拼单号。
// D1：入库单的「计划性」从明细表 clrkdnr.cgdh 派生。
// rkms 是采购类型（01 材料采购 / 02 材料回收），不是计划性；真正的证据在明细：
// 有任一明细挂采购单号即 planned（含 46 单部分挂的混合单，用户定版走 planned），
// 一条都没挂才是 unplanned。4610 单实测 = 4035 planned + 575 unplanned。
const RECEIPT_PLANNED = new Set();
for (const line of fs.readFileSync(path.join(JSONL_DIR, 'clrkdnr.jsonl'), 'utf8').split('\n')) {
  if (!line.trim()) continue;
  let d;
  try { d = JSON.parse(line).doc; } catch { continue; }
  if (d?.cgdh) RECEIPT_PLANNED.add(String(d.rkdh));
}
// 与 seed_911_master.mjs 同一 uuid5 规则：1 条共享历史豁免凭证覆盖 575 张无采购来源的入库单
const UNPLANNED_EXEMPTION = uuid5(`${TENANT}|approval_instance|anchor|LEGACY_MIGRATION_unplanned_receipt`);

const MAP_OVERRIDE = {
  'clrkdml.goods_receipt.receipt_mode': (doc) =>
    RECEIPT_PLANNED.has(String(doc.rkdh)) ? 'planned' : 'unplanned',
  'clrkdml.goods_receipt.exception_permission_id': (doc) =>
    RECEIPT_PLANNED.has(String(doc.rkdh)) ? null : UNPLANNED_EXEMPTION,
  // 坑 139：goods_receipt 有 UNIQUE(tenant_id, command_receipt_id)。老系统无命令凭证概念，
  // 通用补值让 4610 单共用一个锚点 → ON CONFLICT 合并成 1 行（D1 全量落库假绿）。
  // 逐单凭证由 seed 按 clrkdml.rkdh 预置，这里按同一 uuid5 规则解析，保证 FK + 唯一键都成立。
  'clrkdml.goods_receipt.command_receipt_id': (doc) =>
    uuid5(`${TENANT}|command_receipt|anchor|GOODS_RECEIPT:${doc.rkdh}`),
  // 坑 140：入库明细的 receipt_id 不能走 resolveFk——goods_receipt 的业务键是 receipt_no，
  // 但 codeIndex 里没有它，placeholder 策略会给 9808 行造同一个 LEGACY_DEFAULT_goods_receipt
  // 锚点（2026-12-03 实测）。入库单 id 就是 clrkdml 行键派生的 uuid5，直接按同一公式对齐。
  'clrkdnr.goods_receipt_line.receipt_id': (doc) =>
    uuid5(`${TENANT}|goods_receipt|legacy.full.clrkdml|${doc.rkdh}`),
  // 坑 133：cljhcgdnr.cgxj 有 5653 行真实单价，但另 3555 行是 0（老系统"未填价"，不是零价）。
  // purchase_order_line_ck6 规定 price_state=pending 时 unit_price/tax_rate 必须全 NULL；
  // 而老采购明细自身没有税率字段（真实税率从 clrkdnr 复合单号派生，属 D3 商务修订层）。
  // 因此订单行的价格位必须留空，否则 0.0000 撞 ck6 让 9209 行整批回滚。
  // 真实单价不丢：由 D3 落到 purchase_commercial_revision 的 confirmed 行（真实价+真实税）。
  'cljhcgdnr.purchase_order_line.unit_price': () => null,
  'produceFinishDetails.production_report.report_no':
    (doc) => `${doc.flowVouId}-${doc.flowVouCx ?? 0}`,
  // 坑 100：台账把 prjNo 映射成工单号，但报工的 prjNo 实测 30.7 万行 100% 为空，
  // 真正的工单号是 flowVouId（`2024080001`）。不覆盖就永远缺 order_no。
  'produceFinishDetails.production_order.order_no':
    (doc) => doc.flowVouId || doc.wfddbh || null,
};
// 坑 100：同一源表的多行可能描述同一个实体（报工 30.7 万行去重后只有 74,866 个「工单×工序」）。
// 更麻烦的是**多个源表描述同一个实体**：khddcpzpgxb（排产）和 produceFinishDetails（报工）
// 都在产工单与作业。若 id 依赖源表，同一张工单会得到两个 uuid → 撞唯一键或彼此悬空。
// 因此这类实体的 id 直接由业务键派生（与源表无关），跨表、跨运行天然对齐。
const SHARED_KEY_SRC = {
  'produceFinishDetails:work_operation': (doc) => `${doc.flowVouId}#${doc.gydm}`,
  'khddcpzpgxb:work_operation': (doc) => `${doc.wfddbh}#${doc.gydm}`,
  'produceFinishDetails:production_order': (doc) => String(doc.flowVouId ?? ''),
  'khddcpzpgxb:production_order': (doc) => String(doc.wfddbh ?? ''),
};
const DEDUPE_BY_ID = new Set(['work_operation', 'production_order']);
// 坑 108：契约里「头表 + _data」共享主键的配对关系（见 rowIds 处的注释）
const PAIRED_ENTITIES = {
  production_report_line: 'production_report_line_data',
  labor_entry: 'labor_entry_data',
  inventory_txn_line: 'inventory_txn_line_data',
};
// 坑 100：排产与报工都会产作业，但两者的工序序号口径不同（排产是「批次×工序序」、
// 报工是「工序码」），同时产出会为同一 (工单,工序) 写出两条互相打架的行。
// 以报工为准：它覆盖 3 万工单（排产只覆盖 3,064 张），并且是实际发生的作业。
const SKIP_TARGETS = {
  khddcpzpgxb: new Set(['work_operation']),
  // 坑 122c：排产/投产单不再旁挂规格版本实体。clcz→alloy_grade 的 B 档承接在实测里
  // 暴露出无法自洽的身份问题：spec 实体按行键派生 id 会撞唯一键变幽灵（坑 122），
  // 按产品 biz 键派生又会与 khddnr/wlPmNo/wlmz 等主实体源抢 (spec_id, revision_no)
  // ——同一产品的规格版本是**一条行**，多个来源各自算 id 必有一边悬空。
  // 规格版本的主承接是 khddnr 等主实体源；排产侧只**引用**（见 SIDE_SPEC_LOOKUP）。
  khddcpzpgxb: new Set(['work_operation', 'product_spec_revision']),
  khddPmDetails: new Set(['product_spec_revision']),
};
// 坑 122c：工单的 spec_revision_id（NOT NULL）改为查库解析：按源行产品码找现有规格版本
// （主实体源落的行），找到就引用真实 id；找不到才落 LEGACY_DEFAULT 锚点（诚实占位）。
const SIDE_SPEC_LOOKUP = {
  khddcpzpgxb: 'cpdm',
  khddPmDetails: 'cpdm',
};

// 坑 80：这些列在契约里带 >0 的正数 CHECK，源数据 0/负值不能凑数，直接判该行不合格
const POSITIVE_REQUIRED = new Set(['production_report_line_data.output_qty']);
// 坑 100：这些列指向的父实体不可用「兜底锚点」代替——父实体本行没写成时，
// 该行整体不入表（否则多行挤同一锚点会撞唯一键，或产生语义上不存在的父子关系）。
const NO_ORPHAN = new Set([
  'work_operation.production_order_id',
  'production_report_line_data.production_report_line_id',
  // 坑 107：报工必须挂在真实作业上。work_operation 若因父工单未落地被拦（数量<=0 的无效报工行），
  // 报工主表不能再无条件引用它——否则又是一批 100% 悬空的 work_operation_id。
  'production_report.work_operation_id',
  // 坑 123：工序必须挂在真实路线版本上。produceComGy/produceRoadMap 旁挂的 route_revision
  // 按行键派生 id，撞唯一键被静默跳过时（坑 122 同类），route_step 不能继承幽灵 uuid。
  // 实测漏网 1 行：XD-01-0067#72#normalPmno 的路线实体未落库，工序引用悬空。
  'route_step.route_revision_id',
]);
// 坑 120：这些列**永远不许造锚点**——父行不存在就是这行不该存在。
// 实测 wlxhFinishedQuan 只映射到 production_report_line_data（成品入库量），源里没有对应的报工行，
// 于是 required 兜底为每一行都造了一个 production_report_line 锚点：4,461 条 line_no=900xxx 的
// 假报工行，外键"闭合"了，但语义上它们是凭空多出来的报工明细。
// NO_ORPHAN 只在「父实体在本表 plan 里」时生效，这种情况父实体根本不在 plan 里，绕过去了。
// 坑 126：交易链表（单据行，非主数据）——孤儿兜底绝不为它们造锚点行（见 inheritPend 处理处）
const NO_ANCHOR_TABLES = new Set([
  'production_report', 'production_report_line', 'production_report_line_data',
  'work_operation', 'labor_entry', 'labor_entry_data',
]);
const NO_ANCHOR = new Set([
  'production_report_line_data.production_report_line_id',
  'production_report.work_operation_id',
  // 坑 124b：produceDutyBm.flowVouId（老报工流水号）台账接到 responsibility_allocation.report_line_id
  // （真 FK → production_report_line）。老流水号永远解析不出新系统的报工行 id，resolveFk 会为
  // 每一行造一个报工行锚点：4,461 条 line_no=9xxxxx 的假报工行（坑 120 同病，但走的是
  // resolveFk 路径而非 required 路径）。真实解析走 SOFT_REF（确定性 id 回查），查不到就不入表。
  'responsibility_allocation.report_line_id',
  // 坑 124e：契约里还有一批「*.report_line_id → production_report_line」的外键，源侧登记的
  // 全是老系统代码（mjsyjl.cldm 是材料代码！），语义上就不可能解析成新报工行 id。
  // 实测 mjsyjl 一张表就灌出 3,184 条假报工行锚点（且是否爆雷取决于库里既有行占没占到
  // anchorSeqFor 的序号——纯顺序运气，可复现演练必须消灭这种不确定性）。
  'mold_use.report_line_id',
  'inspection.report_line_id',
  'lot_genealogy.report_line_id',
  'quantity_conversion_result.report_line_id',
  'report_output_allocation.report_line_id',
  'schedule_input_source.production_report_line_id',
  'report_output_profile.report_line_id',
  'material_dimension_group.source_report_line_id',
]);
// 坑 121：单例节点（tenant/site/legal_entity）不接受从业务表新建。
// 台账把 pubAccset.accsetId/accsetName → tenant.code/name、pubzcdw.dwjc/dwmc → tenant.code/name，
// 结果每导一次就多出「01」「旭德」两条租户，与 XIDE 并存 —— 单租户约定直接被破坏。
// 单例只允许 pre-seed 建一次，业务表只能引用，不能新增。
const SINGLETON_TARGETS = new Set(['tenant', 'site', 'legal_entity']);
const MASTER_TABLES = new Set([
  'employee', 'business_partner', 'item', 'department', 'product_spec', 'product_spec_revision',
  'uom', 'legal_entity', 'site', 'tenant', 'operation_type', 'work_operation', 'equipment',
  'production_resource', 'bank_account', 'partner_item_reference', 'dictionary_entry',
  'subcontract_order', 'sales_order', 'production_order', 'purchase_order', 'inventory_txn',
]);
// 坑 62：冲突诊断不需要明细行。36 张阻塞表 49.7 万行，旁表/未映射明细可到千万条小数组，
// 8GB 堆也会被 OOM 杀掉（实测 exit 137）。--lean 只计数不累积明细。
const LEAN = has('--lean') || (DRY && !!CONFLICT_CSV);
const ANCHOR_CSV = arg('--anchor-csv', '');
// 坑 85：契约补值（CELL_FILL/MIGRATION_FILL/DERIVE_TRACE）命中台账，证明"哪些值不是老数据"
const FH_CSV = arg('--fill-csv', '');
// 实验开关（默认关闭）：跨老表同名单号是否隔离到不同父实体。
// 关闭=同名单号视为同一业务实体（业务正确但可能撞唯一键）；
// 开启=按源表隔离（不丢行，但会产生重复主数据，需⑥去重）。
const ISOLATE_FK = has('--isolate-fk-scope');
const BATCH = 500;

// ---------- 工具 ----------
function uuid5(name) {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const s = b.toString('hex');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}

function parseCSV(file) {
  // 简易 CSV 状态机：支持 "..." 内的逗号与换行；去 UTF-8 BOM（坑 8）
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const out = [];
  let row = [], cur = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n') { row.push(cur); out.push(row); row = []; cur = ''; }
    else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) { row.push(cur); out.push(row); }
  const head = out.shift();
  return out.filter(r => r.length === head.length).map(r =>
    Object.fromEntries(head.map((h, j) => [h, r[j]])));
}

// 坑 70：从老日期串取 YYYY-MM-DD（老库写作 "2014-01-01 0:00:00"，小时无前导零）
function dateOnly(v) {
  if (v === null || v === undefined || v === '') return null;
  const m = String(v).trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : null;
}
// 坑 81：老库时间串 "2024-08-11 0:00:00"（小时无前导零），转成带时区的 ISO 交 PG
function tsOf(v) {
  if (v === null || v === undefined || v === '') return null;
  const m = String(v).trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2}):(\d{1,2}))?/);
  if (!m) return null;
  const p = (x) => String(x || 0).padStart(2, '0');
  return `${m[1]}-${p(m[2])}-${p(m[3])}T${p(m[4])}:${p(m[5])}:${p(m[6])}+08:00`;
}
function coerce(v, type) {
  if (v === null || v === undefined || v === '') return null;
  const t = (type || '').toLowerCase();
  if (t.startsWith('uuid') || t.startsWith('varchar') || t.startsWith('text') || t.startsWith('char')) return String(v);
  if (t.includes('timestamp') || t === 'date') {
    // 坑 10：老库日期写作 "2023-01-31 0:00:00"（小时无前导零），
    // 直接 new Date(v.replace(' ','T')) 在 JS 里解析失败 → 静默变 null。必须按段解析。
    const m = String(v).match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2}):(\d{1,2}))?/);
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  if (t.startsWith('int') || t.startsWith('bigint') || t.startsWith('smallint')) {
    const n = Number(v); return Number.isFinite(n) ? Math.trunc(n) : null;
  }
  if (t.startsWith('numeric') || t.startsWith('decimal') || t.startsWith('float') || t.startsWith('double') || t.startsWith('real')) {
    const n = Number(v); return Number.isFinite(n) ? n : null;
  }
  if (t === 'boolean' || t === 'bool') {
    if (typeof v === 'boolean') return v;
    return String(v) === '1' || String(v).toLowerCase() === 'true';
  }
  if (t === 'jsonb' || t === 'json') return typeof v === 'string' ? v : JSON.stringify(v);
  return String(v);
}

// ---------- 加载契约与映射 ----------
const model = JSON.parse(fs.readFileSync(MODEL, 'utf8'));
const tables = Object.fromEntries(model.tables.map(t => [t.name, t]));
const colRows = parseCSV(COLLEDGER);
const mapBySrc = new Map();
for (const r of colRows) {
  if (!mapBySrc.has(r['老表'])) mapBySrc.set(r['老表'], []);
  mapBySrc.get(r['老表']).push(r);
}

// ---------- 码值映射表（912 契约枚举的唯一事实源）----------
// 背景：老系统的状态码（'01'、'0'、'Y'…）撞 911 枚举 CHECK 时，旧逻辑一律「不猜义」转旁表、
// 实体列留空（见下方 checkRules 注释），这是对的——但缺口清单会一直挂着，且每个码值的语义
// 散落在各人的脑袋里。这里把决策收敛到一张可审计的 CSV：
//   tasknet/911-码值映射表.csv
//   列：老表,老列,目标列,老码值,新码值,依据,状态,匹配方式
//   - 老表 写 `*` 表示不限来源表；目标列写 `实体.列`
//   - 匹配方式：`精确`（默认）| `包含`（老码值当子串，用于自由文本归类）
//   - **只有 状态=已确认 的行才会生效**；`待业务确认` 只登记、不参与映射。
//     这是「不造假」的闸门：码值语义没有依据就不落库，宁可留缺口也不编一个枚举值。
//   - `包含` 规则按 CSV 出现顺序**先匹配先生效**，所以具体规则要写在宽泛规则前面。
const CODE_MAP = new Map();       // `${源表}|${实体}.${列}|${老值}` → 新值
const CODE_MAP_CONTAINS = [];     // [{src, dst, pat, val, basis}] 自由文本归类规则
if (fs.existsSync(CODEMAPCSV)) {
  for (const r of parseCSV(CODEMAPCSV)) {
    const st = (r['状态'] || '').trim();
    if (st !== '已确认') continue;
    const dst = String(r['目标列'] || '').trim();
    if (!dst.includes('.')) continue;
    const src = (r['老表'] || '*').trim();
    if ((r['匹配方式'] || '').trim() === '包含') {
      CODE_MAP_CONTAINS.push({ src, dst, pat: String(r['老码值'] ?? ''), val: r['新码值'], basis: r['依据'] || '' });
      continue;
    }
    const key = `${src}|${dst}|${String(r['老码值'] ?? '')}`;
    if (CODE_MAP.has(key)) continue;  // 先到先得，重复行不互相覆盖
    CODE_MAP.set(key, r['新码值']);
  }
} else {
  console.warn(`[warn] 码值映射表不存在，所有码值列继续走「转旁表」保守路径: ${CODEMAPCSV}`);
}
const codeMapLookup = (srcTable, entity, col, raw) => {
  const k = String(raw);
  const hit = CODE_MAP.get(`${srcTable}|${entity}.${col}|${k}`);
  if (hit !== undefined) return hit;
  const wild = CODE_MAP.get(`*|${entity}.${col}|${k}`);
  if (wild !== undefined) return wild;
  // 自由文本归类：按登记顺序，先命中的规则生效（具体→宽泛）。
  // 老码值为空的规则是**兜底**（匹配一切），必须排在同类规则的最后一行。
  const dst = `${entity}.${col}`;
  for (const rule of CODE_MAP_CONTAINS) {
    if (rule.dst !== dst) continue;
    if (rule.src !== '*' && rule.src !== srcTable) continue;
    if (!rule.pat || k.includes(rule.pat)) return rule.val;
  }
  return undefined;
};
const CODE_MAP_HITS = new Map(); // `源表|实体.列` → 命中次数（复盘点）

// 值清洗（不是码值映射，是同一含义的字符级归一化）
// 只登记有契约依据的：列约束本身要求规范形式，清洗后语义不变。
// bank_account.account_code：契约 CHECK 要求 btrim 且不含首尾引号；老库导出的账号带前导单引号
// （Excel/文本导出防科学计数法的习惯写法），不去掉就会整表判「码值待确认」，而它根本不是枚举。
const VALUE_TRANSFORM = {
  'bank_account.account_code': (v) => String(v).replace(/^[\s'"]+|[\s'"]+$/g, ''),
};

// 坑 128：由契约表达式唯一决定的列，按「依赖列有没有值」派生，而不是去老表里硬找一个枚举码。
// 这不是猜值——契约的 CHECK 本来就把这两列绑死了，只有一种合法组合：
//   purchase_order_line：spec_match='exact_revision' ⇔ spec_revision_id IS NOT NULL
//   delivery_line      ：source_kind='order'         ⇔ sales_order_line_id IS NOT NULL
// 之前台账把老表里的**规格文本**（400*195*70）往 spec_match 里塞，语义完全不对，
// 结果是 1,961 个不同值全部判「码值待确认」，整表挂死。
const DERIVE_BY_PRESENCE = {
  'purchase_order_line.spec_match': { dep: 'spec_revision_id', has: 'exact_revision', no: 'item_only', noNeeds: [] },
  'delivery_line.source_kind': { dep: 'sales_order_line_id', has: 'order', no: 'stock', noNeeds: ['stock_purpose'] },
};

// 每个目标表的非空列（排除有 default_sql 的，PG 会自动填）
const required = new Map();
const entityCols = new Map();
for (const [name, t] of Object.entries(tables)) {
  required.set(name, (t.columns || []).filter(c => c.nullable === false && !c.default_sql));
  entityCols.set(name, new Set((t.columns || []).map(c => c.name)));
}
// 坑 130：状态类列带 DEFAULT 的地方，必须单独记账——它们不在 required 里，缺了也不会报错，
// PG 会静默填 'draft'/'active'。这个清单就是「哪些列可能被默认值冒充老状态」的白名单。
// 只收 status 语义的列（不含 legacy_flat/fixed_nested 这类技术默认值），避免噪声。
const statusDefaultCols = new Map();
for (const [name, t] of Object.entries(tables)) {
  const list = [];
  for (const c of (t.columns || [])) {
    if (!c.default_sql) continue;
    if (!/(^|_)(status)$/i.test(c.name)) continue;
    const m = String(c.default_sql).trim().match(/^'([a-z_]+)'$/);
    if (!m) continue;                       // 只认文本枚举型默认值，CURRENT_TIMESTAMP/1/0 不算
    list.push({ name: c.name, def: m[1] });
  }
  if (list.length) statusDefaultCols.set(name, list);
}
const DEFAULT_FILL = new Map();  // `${源表}|${实体}.列=默认值` → 行次（复盘点）
// 坑 32：老状态码（'01' 等）撞上 911 的枚举 CHECK，不能直接塞实体表——
// 猜 '01'→draft 就是伪造业务状态。把受 CHECK 约束的文本列登记为「码值待确认」，
// 老值转旁表，实体字段留空并计入缺口，等人工确认码值后再补。
const checkRules = new Map(); // entity.col → {kind:'enum'|'other', values:Set}
for (const [name, t] of Object.entries(tables)) {
  const colType = Object.fromEntries((t.columns || []).map(c => [c.name, c.type]));
  const isText = (c) => /^(varchar|char|text|citext)/.test(colType[c] || '');
  const allCols = (t.columns || []).map(c => c.name);
  for (const chk of (t.check_constraints || [])) {
    const expr = String(chk.expression);
    // 坑 56：部分 CHECK 只给表达式、没有 columns 字段（mold_maintenance_request 5 条全无），
    // 旧逻辑按 chk.columns 过滤 → 一条规则都登记不上 → 锚点用老单号冒充枚举 → 23514。
    // 改为「表达式里出现过的本表列」兜底，再按列名作用域逐列解析。
    const mentioned = chk.columns && chk.columns.length
      ? chk.columns
      : allCols.filter(c => new RegExp(`\\b${c}\\b`).test(expr));
    for (const col of mentioned.filter(isText)) {
      const key = `${name}.${col}`;
      const prev = checkRules.get(key);
      if (prev && prev.kind === 'enum') continue;      // 白名单优先，永不被覆盖
      const notIn = new RegExp(`\\b${col}\\s+NOT\\s+IN\\s*\\(`, 'i').test(expr);
      const inM = notIn ? null : expr.match(new RegExp(`\\b${col}\\s+IN\\s*\\(([^)]+)\\)`));
      if (inM) {
        const vals = new Set([...inM[1].matchAll(/'([^']*)'/g)].map(x => x[1]));
        if (vals.size) checkRules.set(key, { kind: 'enum', values: vals });
      } else if (notIn) {
        checkRules.set(key, { kind: 'other', values: new Set() }); // 黑名单：锚点用 legacy_anchor 即满足
      } else if (!new RegExp(`${col}\\s*[<>]=?\\s*\\d`).test(expr)) {
        // 坑 54：数值比较必须限定在本列。旧写法 /[>]=?\s*\d/ 看的是整条表达式，
        // 像 price_state 的复合 CHECK 里带 unit_price>=0，就被误判为"数值约束"而放弃白名单，
        // 锚点于是把占位码写进 price_state → 违反 ck6。
        checkRules.set(key, { kind: 'other', values: new Set() });
      }
    }
  }
}
// 唯一约束索引：实体 → [列数组]。用于「冲突决策包」：dry-run 时统计真实撞键，不写库。
// 含 id 的组合（如 [tenant_id,id]）天然不会撞，直接跳过。
const uniqCols = new Map();
for (const [name, t] of Object.entries(tables)) {
  const list = [];
  for (const u of (t.unique || [])) {
    const cols = Array.isArray(u) ? u : (u && u.columns) || [];
    if (!cols.length || cols.includes('id')) continue;
    list.push(cols);
  }
  if (list.length) uniqCols.set(name, list);
}
// 版本号父键：实体 → 唯一键里除 revision_no 外的父列。
// 坑 67：revision_no 若按"来源产品码"分组编号，而 spec_id 是统一锚点，编号会跨组重复 → 唯一键照撞。
// 必须按父列（spec_id / route_revision_id …）编号，且放在 FK 解析之后执行。
const REV_PARENT = new Map();
for (const [name, t] of Object.entries(tables)) {
  for (const u of (t.unique || [])) {
    const cols = Array.isArray(u) ? u : [];
    if (!cols.includes('revision_no')) continue;
    const parent = cols.find(c => c !== 'revision_no' && c !== 'tenant_id');
    if (parent && !REV_PARENT.has(name)) REV_PARENT.set(name, parent);
  }
}

// FK 索引：目标表.列 → {target, targetCols}
const fkByCol = new Map();
// 坑 98：全库单例节点（site / tenant / legal_entity）→ 直连已有行的 id，不建锚点
const SINGLETON_FK = new Map();
for (const [name, t] of Object.entries(tables)) {
  for (const fk of (t.foreign_keys || [])) {
    fk.columns.forEach((col, i) => {
      const key = `${name}.${col}`;
      if (!fkByCol.has(key)) fkByCol.set(key, { target: fk.target, targetCol: fk.target_columns[i] });
    });
  }
}
// 坑 109：配对表的复合外键列必须**照抄主表**，不能各算各的。
// 实测 production_report_line ↔ _data 的 id 100% 相同、created_at 100% 相同，
// 但 line_no 有 254,604 行不同——因为 _data 的 line_no 不在自己的唯一键里，
// seqCols 根本不认识它，直接落到 MIGRATION_FILL 的 line_no:1；而主表的 line_no
// 是按 (report_id, line_no) 组内序号排的（2,3,4…）。
// 结果：外键 (tenant_id+id+created_at+report_id+line_no) 五列里差一列 → 25 万行悬空。
// 这里从**冻结契约的外键定义**反推要同步哪些列，不硬编码。
const PAIR_FK = new Map(); // `${主表}|${配对表}` → [[配对表列, 主表列], ...]
for (const [a, b] of Object.entries(PAIRED_ENTITIES)) {
  const fk = (tables[b]?.foreign_keys || []).find(f => f.target === a);
  const pairs = fk ? fk.columns.map((c, i) => [c, fk.target_columns[i]]) : [];
  // 坑 113：光同步外键列还不够。labor_entry_data 的 employee_id / starts_at / report_id 是
  // NOT NULL，而台账只把它们映射到主表 labor_entry（"同一行"的字段被拆到两张表登记），
  // 外键列里又没有它们 → _data 行必缺列被丢，整张明细表 0 行。
  // 配对表按定义描述同一条业务行，因此**两表同名的列必须一致**，可以直接照抄主表。
  // 这不是猜值：列名相同、语义必然是同一个字段，值来自同一行源数据。
  const ca = new Set((tables[a]?.columns || []).map(x => x.name));
  const seen = new Set(pairs.map(p => p[0]));
  for (const col of (tables[b]?.columns || [])) {
    if (seen.has(col.name)) continue;
    if (col.name === 'id') continue;
    if (ca.has(col.name)) { pairs.push([col.name, col.name]); seen.add(col.name); }
  }
  PAIR_FK.set(`${a}|${b}`, pairs);
}

const generatedCols = new Set(); // 启动后从库内元数据填充
// 坑 40：唯一键里的 line_no/step_no 是「行标识」不是业务版本，老表缺该列时按组内序号补齐
// 是保真（否则多行无法共存），不伪造业务含义；revision_no/version 属业务版本，绝不在此列。
const SEQ_NAMES = new Set(['line_no', 'step_no', 'seq_no', 'sort_no', 'detail_no', 'item_no']);
const seqCols = new Map(); // entity → [{name, groupCols}]
for (const [name, t] of Object.entries(tables)) {
  const list = [], seen = new Set();
  for (const u of (t.unique || [])) {
    const cols = Array.isArray(u) ? u : (u.columns || []);
    const seq = cols.find(c => SEQ_NAMES.has(c));
    if (!seq || seen.has(seq)) continue;
    seen.add(seq);
    list.push({ name: seq, groupCols: cols.filter(c => c !== 'tenant_id' && c !== seq) });
  }
  if (list.length) seqCols.set(name, list);
}
// 坑 41：老行号优先保留；同组内已占用时顺延到下一个可用号。
// 这样单表内行号原样保真，只有跨老表撞同一父实体时才重排——不丢行、不伪造业务版本。
const usedSeq = new Map();
if (SEQ_STATE && fs.existsSync(SEQ_STATE)) {
  try {
    const st = JSON.parse(fs.readFileSync(SEQ_STATE, 'utf8'));
    for (const [k, arr] of Object.entries(st)) usedSeq.set(k, new Set(arr));
  } catch { /* 状态文件损坏就当首次跑，后面会重新覆盖 */ }
} // `${entity}|${grp}` → Set(已用序号)
function assignSeq(entity, groupVals, preferred) {
  const k = `${entity}|${groupVals.join('\u0001')}`;
  if (!usedSeq.has(k)) usedSeq.set(k, new Set());
  const set = usedSeq.get(k);
  let v = Number(preferred);
  if (!Number.isFinite(v) || v <= 0 || set.has(v)) {
    v = 1;
    while (set.has(v)) v++;
  }
  set.add(v);
  return v;
}
const codeIndex = new Map(); // 目标表 → Map(老代码 → uuid)
// 坑 124f：目标实体 → 引用它的子表外键列（用于幽灵 id 重指）
const childFkByTarget = new Map();
for (const [name, t] of Object.entries(tables)) {
  for (const fk of (t.foreign_keys || [])) {
    const i = (fk.target_columns || []).indexOf('id');
    if (!fk.target || i < 0) continue;
    if (!childFkByTarget.has(fk.target)) childFkByTarget.set(fk.target, []);
    childFkByTarget.get(fk.target).push({ table: name, col: fk.columns[i] });
  }
}
function indexCode(entityTable, row) {
  if (!codeIndex.has(entityTable)) codeIndex.set(entityTable, new Map());
  const idx = codeIndex.get(entityTable);
  // 坑 149：只认 code/no/order_no/name 会漏掉「业务键不是这四个」的表——
  // delivery 的业务键是 delivery_no（uq = tenant_id+site_id+delivery_no），结果 delivery_line
  // 55,009 行的 delivery_id 全部解析失败、被 placeholder 塞进同一个锚点（实测 23,349 行指向 1 个单）。
  // 这里按库内真实业务唯一键补索引列，排除 _id 结尾的列（site_id/tenant_id 等不是业务键）。
  const keys = ['code', 'no', 'order_no', 'name'];
  const uq = UQ_TENANT_CODE.get(entityTable);
  if (uq) for (const c of uq) if (!/_id$/.test(c) && !keys.includes(c)) keys.push(c);
  for (const k of keys) {
    const v = row[k];
    if (typeof v === 'string' && v && !idx.has(v)) idx.set(v, row.id);
  }
}

// 迁移补齐规则：只在老数据确实没有来源时使用，全部登记到 code_map / load_log，可审计。
// 坑 11：这些不是"猜业务值"，而是显式迁移政策；FK 类必须真的建出父记录，否则 VALIDATE 必失败。
// 坑 71：item.item_kind 是 911 新增必填枚举（raw/profile/semi/finished/packaging/spare/scrap），
// 老系统只有 pubcllb 的 65 条类别码。按一级类别码映射（依据 pubcllb 真实类别名，非臆测）：
//   01 原材料(铝棒/粉末/钢板/素材) → raw     02 能源 → spare     03 包装材料 → packaging
//   05 五金 / 06 办公用品 / 07 模具工装 / 20 劳保 / 60 低值易耗 / 70 设备 / 80 固定资产 / 90 费用 → spare
//   08 产品 / 09 外来加工 → finished         22 化工辅料 → raw    40 铝废料 → scrap
// 例外：6002「铝板铝排」是原材料，不能因为它挂在 60 低值易耗品下就算备件。
const CLLB_PREFIX_KIND = {
  '01': 'raw', '02': 'spare', '03': 'packaging', '05': 'spare', '06': 'spare',
  '07': 'spare', '08': 'finished', '09': 'finished', '20': 'spare', '22': 'raw',
  '40': 'scrap', '60': 'spare', '70': 'spare', '80': 'spare', '90': 'spare',
};
const CLLB_KIND_EXCEPTIONS = { '6002': 'raw' };
function itemKindOf(cllb) {
  const c = String(cllb ?? '').trim();
  if (!c) return 'spare';
  if (CLLB_KIND_EXCEPTIONS[c]) return CLLB_KIND_EXCEPTIONS[c];
  return CLLB_PREFIX_KIND[c.slice(0, 2)] || 'spare';
}

// 坑 93：老工单号 100% 是 `YYYYMM + 序号`（67,379 行实测，无一例外，分布 2024-08~2025-03）。
// khddcpzpgxb 里所有日期字段（startPmDate / finishDate / pmOrder）全空 → 交期无直接来源。
// 唯一可辩护的推导：工单号里的年月 → 该月最后一天 23:59:59+08（制造业「当月交付」口径）。
// 这是「从真实数据推导」而不是「编一个日期」，且会在 legacy.unmapped 记明来源。
function monthEndFromOrderNo(v) {
  const m = String(v ?? '').match(/^(20\d{2})(\d{2})\d{2}/);
  if (!m) return null;
  const y = +m[1], mo = +m[2];
  if (mo < 1 || mo > 12) return null;
  const last = new Date(Date.UTC(y, mo, 0)).getUTCDate(); // 下月 0 日 = 本月最后一天
  return `${m[1]}-${String(mo).padStart(2, '0')}-${String(last).padStart(2, '0')}T23:59:59+08:00`;
}

const CELL_FILL = {
  // D3 修复：cljhcgdnr 采购明细落库的最后两个必填缺口（2026-12-02 诊断）。
  // price_state：契约 CHECK 要求 confirmed 必须同时有 unit_price 和 tax_rate(0~1)。
  // 老表 cgxj 有 5653 行单价，但整表没有税率字段——编税率 = 造假，故全量落 pending，
  // 单价/税率留空。这不丢数据：真实单价走旁表 price_basis 与 D3 的 purchase_commercial_revision。
  'purchase_order_line.price_state': () => 'pending',
  // 坑 140：入库明细 9808 行的三个契约必填列，老系统都没有对应概念，统一走迁移口径：
  //   price_state        老库无价格状态；真实价格在 D3 商务修订层，本表留 pending（不编 confirmed）
  //   confirmation_state 老库无新系统的收货确认动作；jzzt=01 是记账状态，不冒充 confirmed，
  //                      统一 temporary（契约合法值），原始 jzzt 在 legacy.full 快照可查
  //   supplier_delivery_ref 老表 shdh（送货单号）实测 9808 行全空；用 LEGACY: 前缀明确标注迁移生成
  'goods_receipt_line.price_state': () => 'pending',
  'goods_receipt_line.confirmation_state': () => 'temporary',
  'goods_receipt_line.supplier_delivery_ref': (ctx) => `LEGACY:clrkdnr:${ctx.key}`,
  // useDetails 有 291 行为空；码值表兜底规则「包含」对空源值不触发。
  // 来源未说明归 other（契约值域内），不猜成 production。
  'cljhcgdnr.purchase_order_line.purpose': (ctx) =>
    ctx.doc.useDetails === null || ctx.doc.useDetails === undefined || String(ctx.doc.useDetails).trim() === '' ? 'other' : null,
  'item.item_kind': (ctx) => itemKindOf(ctx.doc.cllb ?? ctx.doc.wllb),
  // 坑 72：台账只把 wlmz.wlmc→item.name、wlmz.wllb→category_code，漏了 wlxh→code，
  // 导致 wlmz 拆出的 905 条产品 item 全部因缺 code 被丢弃。wlxh（XD-03-0001）才是产品型号，
  // 与 pubclxx.cldm（010010001）编码空间不同，不会互相撞键。
  'item.code': (ctx) => ctx.doc.wlxh || ctx.doc.cldm || null,
  // 坑 71b：item_uom_conversion 由 pubclxx.hsdw（换算单位）拆出，老数据没有生效日与换算依据。
  // valid_from 取迁移日（语义就是"该换算自迁移起生效"），basis 取 fixed（老系统是固定换算关系）。
  'item_uom_conversion.valid_from': () => new Date().toISOString().slice(0, 10),
  'item_uom_conversion.basis': () => 'fixed',
  // 坑 75：produceRoadMap 拆出的 route_revision / wage_rule_revision 缺必填列：
  //   · route_revision.code 老系统无此概念 → 用「型号#工序号#源行号」保证唯一且可溯源
  //   · wage_rule_revision.basis 台账把 dailyWages(金额) 映射成了 basis(计价单位枚举)，属映射错位；
  //     老系统是计件工资 → piece；allocation_mode 老数据未区分 → individual（个人计件）
  'route_revision.code': (ctx) =>
    `${ctx.doc.wlxh || 'NA'}#${ctx.doc.gycx ?? ''}#${String(ctx.key).split('#').pop()}`,
  'wage_rule_revision.basis': () => 'piece',
  'wage_rule_revision.allocation_mode': () => 'individual',
  // 坑 81：production_report（报工主表）缺 4 个 911 新增必填列，全部取自源数据或迁移标识：
  //   occurred_at ← finishDate（真实完工时间）  business_date ← finishDate 的日期
  //   idempotency_key / origin_event_key ← 源行键（天然唯一）  origin_system ← 固定迁移来源
  'production_report.occurred_at': (ctx) => tsOf(ctx.doc.finishDate) || tsOf(ctx.doc.createDate),
  'production_report.business_date': (ctx) => dateOnly(ctx.doc.finishDate) || dateOnly(ctx.doc.createDate),
  'production_report.idempotency_key': (ctx) => `LEGACY:${ctx.key}`,
  'production_report.origin_system': () => 'LEGACY_MES',
  'production_report.origin_event_key': (ctx) => String(ctx.key),
  // 坑 70：pubygxx 拆出三张子表（employment_assignment / employment_contract / employee_identifier），
  // 其中有 911 新增、老系统无对应概念的必填列。取值原则：
  //   · 能用源数据的一律用源数据（gzsj 入职时间 100% 非空）
  //   · 语义常量取契约枚举里唯一合理值（老系统只有单一在职关系 → primary）
  //   · 绝不编造业务单号，contract_no 用 LEGACY- 前缀明确标注为迁移生成
  'employment_assignment.assignment_kind': () => 'primary',
  'employment_assignment.valid_from': (ctx) => dateOnly(ctx.doc.gzsj),
  'employment_assignment.effective_from_at': (ctx) => {
    const d = dateOnly(ctx.doc.gzsj);
    return d ? `${d}T00:00:00+08:00` : null;
  },
  'employment_contract.contract_no': (ctx) =>
    `LEGACY-${ctx.doc.ygdm || 'NA'}-${String(ctx.key).split('#').pop()}`,
  'employee_identifier.namespace': () => 'legacy',
  'employee_identifier.identifier_kind': () => 'external',
  'employment_identifier.assigned_at': (ctx) => {
    const d = dateOnly(ctx.doc.gzsj);
    return d ? `${d}T00:00:00+08:00` : null;
  },
  // 坑 93：khddcpzpgxb（排产工序明细，67,379 行 = 3,064 工单 × 每单多序）拆出
  //   production_order（工单，唯一键 order_no）与 work_operation（工序作业，唯一键
  //   (production_order_id, sequence_no, attempt_no)）。两表各缺 1 个必填列：
  //   · work_operation.planned_qty ← 源 ypcsl（计划产量，99.6% 非空）——台账只映射给工单，
  //     同一源列要喂两个目标表，属映射漏连不是数据缺
  //   · production_order.due_at ← 源侧无任何日期，只能由工单号年月推导月末（见 monthEndFromOrderNo）
  'work_operation.planned_qty': (ctx) => {
    const v = Number(ctx.doc.ypcsl);
    return Number.isFinite(v) && v > 0 ? v : null;
  },
  'production_order.due_at': (ctx) => monthEndFromOrderNo(ctx.doc.wfddbh || ctx.doc.flowVouId),
  // 坑 100：报工的工单没有计划产量字段，同行的 quantity 就是这道工序的报工量，
  // 拿它当工单的计划数量是唯一有源数据支撑的选择（旧值是缺失导致整表跳过）。
  'produceFinishDetails.production_order.planned_qty': (ctx) => {
    const v = Number(ctx.doc.quantity);
    return Number.isFinite(v) && v > 0 ? v : null;
  },
  // 老 khddnr.pmno（型材型号）常为空，product_spec.code 改用产品代码/客户产品码/行键兜底
  // 坑 19：product_spec 唯一键 (customer_id,code)，老 khddnr 同产品多行会有不同规格参数；
  // 先按老行键区分（规格版本粒度），⑥阶段再做主数据去重，不在此丢数据。
  'product_spec.code': (ctx) => `${ctx.doc.cpdm || ctx.doc.khcpdm || ctx.doc.pmno || 'UNKNOWN'}#${ctx.key}`,
  // 坑 17：external_reference 唯一键 (system_code,object_type,external_key)，
  // 老 dhfs/gyzt 是 '01' 这类短码，多行必撞；外部键改用老行主键。
  'external_reference.external_key': (ctx) => ctx.key,
  // 坑 18：product_spec_revision 唯一键 (spec_id,revision_no)，老行没有版本概念；
  // 用源行序号做版本，保证同规格多行不撞。
};
const CELL_FORCE = {
  // 坑 118：produceWorkers 的工时来源实测是「三个字段全空，只有 workHour（单位=小时）」。
  // 台账在「依据」里写明"工时 3.00（小时）→实际分钟，需×60"，但加载器只是把 workHour 原样
  // 塞进 actual_minutes —— 3 小时被写成 3 分钟，单位错 60 倍，而且日志完全正常。
  // 同时 allocated_minutes 的两个来源（totalWorkMin / leaderWorkMin）全空，NOT NULL 让
  // 45.7 万行工时整体丢弃（[drop] labor_entry: 457230 → 0）。
  // 口径（写死在这里，可从补值台账回溯）：
  //   actual_minutes    = factTotalWorkMin ?? workHour×60
  //   allocated_minutes = totalWorkMin ?? leaderWorkMin ?? actual_minutes
  // 末档不是编数：这张表记「这条报工行上该工人分摊了多少分钟」，源里没有共享/线长分摊时，
  // 该工人这一单的全部工时就是这一行的分摊额；一旦源里有分摊值就按源值走，绝不覆盖。
  // 必须用 CELL_FORCE 而不是 CELL_FILL —— 后者只在「列未映射」时兜底，
  // 而 workHour 已经映射进来了，值虽然是错的也算"已填"。
  'produceWorkers.labor_entry_data.actual_minutes': (ctx) => {
    const f = Number(ctx.doc.factTotalWorkMin);
    if (Number.isFinite(f) && f > 0) return Math.round(f);
    const h = Number(ctx.doc.workHour);
    return Number.isFinite(h) && h > 0 ? Math.round(h * 60) : null;
  },
  'produceWorkers.labor_entry_data.allocated_minutes': (ctx) => {
    for (const k of ['totalWorkMin', 'leaderWorkMin', 'factTotalWorkMin']) {
      const v = Number(ctx.doc[k]);
      if (Number.isFinite(v) && v > 0) return Math.round(v);
    }
    const h = Number(ctx.doc.workHour);
    return Number.isFinite(h) && h > 0 ? Math.round(h * 60) : null;
  },
  'produceWorkers.labor_entry_data.ends_at': (ctx) => {
    // 坑 119：源里 45.99 万行只有 2 行违反 labor_entry_data_ck4（starts_at < ends_at），
    // 而这 2 行会让整批 INSERT 回滚、整表 45.5 万行全丢（一次 [FAIL] 全没了）。
    // 逐个看清楚再处理，不做"通用兜底"：
    //   ① 2026071506#1#1  08:00→08:00，workHour=0.0 —— 派了工但零工时，
    //      本来就不该进 labor_entry（对账台账里单列为「空壳行」），让它自然缺列不进表。
    //   ② 2026101861#2#1  19:30→19:00，workHour=0.5 —— 工时明确记了 30 分钟，
    //      是结束时间录错（写成开工前半小时）。按 workHour 把结束时间修正为
    //      starts_at + workHour 分钟 = 20:00，时长与工时字段自洽，行照常入库。
    // 修正值来自同一行的 workHour，不是凭空补时间，且已登记在修正说明里可回溯。
    const s = Date.parse(String(ctx.doc.startTime || '').replace(' ', 'T'));
    const e = Date.parse(String(ctx.doc.endTime || '').replace(' ', 'T'));
    if (Number.isFinite(s) && Number.isFinite(e) && e <= s) {
      const h = Number(ctx.doc.workHour);
      if (!(Number.isFinite(h) && h > 0)) return null; // 零工时：无可承接内容，按空壳行处理
      // 关键：返回值必须和 coerce 同一套编码。coerce 把老库「墙上时间」按 UTC 存
      // （Date.UTC 分段解析 → toISOString），全表都是这个口径；
      // 若这里返回本地时间字符串，PG 会按会话时区 +08 解释 → 比别的行整体差 8 小时，
      // 时间先后直接颠倒（实测 2024-08-10 17:00 → 2024-08-11 01:00，把一批正常行搞成倒挂）。
      const m = String(ctx.doc.startTime).match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2}):(\d{1,2}))?/);
      if (!m) return null;
      const base = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
      const d = new Date(base + Math.round(h * 60) * 60000);
      const p2 = (x) => String(x).padStart(2, '0');
      const naive = `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} `
        + `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`;
      return coerce(naive, 'timestamptz');
    }
    // 正常路径也必须过 coerce：starts_at 是走 coerce 的（墙上时间按 UTC 存），
    // ends_at 若原样返回本地字符串，PG 会按会话时区解释 → 同一行两列差 8 小时。
    return coerce(ctx.doc.endTime, 'timestamptz');
  },
  // 坑 94：khddcpzpgxb 的 (ddhc, gyOrder) 才是「批次 × 工序序」二维定位（实测 67,379 行
  // 三元组 (wfddbh, ddhc, gyOrder) 全唯一，ddhc∈{1,2,3}、gyOrder≤19）。
  // work_operation 唯一键只有一维 sequence_no，用 1000 步长压平：
  // 字典序 = 先批次后工序，下游按 sequence_no 排序仍是正确的工艺顺序。
  'work_operation.sequence_no': (ctx) => {
    const b = Number(ctx.doc.ddhc), g = Number(ctx.doc.gyOrder ?? ctx.doc.sonGyOrder);
    if (!(b > 0) || !(g > 0)) return null;
    return (b - 1) * 1000 + g;
  },
  // 坑 100：produceFinishDetails 的工单只有 flowVouId（prjNo 全空、ddhc 全空），
  // 工序码 gydm 71 种全为数字（最小时 '00'，直接 Number() 会得 0 撞 sequence_no>0）。
  // 用 Number+1 做序列：'00'→1、'4'→5、'9991'→9992，同工单内必然唯一且保留大小序。
  'produceFinishDetails.work_operation.sequence_no': (ctx) => {
    const g = Number(ctx.doc.gydm);
    return Number.isFinite(g) ? g + 1 : null;
  },
  // 坑 102：pubgyxx（工序主表 91 行）的 stopFlag 是 0/1 老状态码，台账直接映射到
  // operation_type.status（枚举 active/inactive）→ 撞 CHECK 后整行丢弃，工序主数据 0 行，
  // operation_type 只能靠 66 条占位锚点撑着（name=code，工序名全是代号）。
  // 0/1 是「停用标志」的唯一合理解释，按布尔语义转换，不猜第三个值。
  'operation_type.status': (ctx) => {
    const v = ctx.doc.stopFlag;
    if (v === null || v === undefined || v === '') return null;
    return Number(v) === 0 ? 'active' : 'inactive';
  },
};
// 坑 100：台账只把 produceFinishDetails 映射到 production_report，工单/工序两级的
// 关键列没连上（production_order.order_no 接的是 prjNo，实测 100% 为空）。
// 报工本身携带 (flowVouId, gydm) 全部信息（30.7 万行去重得 74,866 个「工单×工序」），
// 足以还原工单与作业两级实体，这里补上映射。
const EXTRA_FIELDS = {
  produceFinishDetails: {
    production_order: [{ src: 'flowVouId', dst: 'order_no', grade: 'B' }],
    work_operation: [
      { src: 'gydm', dst: 'route_step_id', grade: 'B' },
      { src: 'quantity', dst: 'planned_qty', grade: 'B' },
    ],
  },
};

// 坑 100：production_report.work_operation_id 在台账里接的是 wfddbh / gydm（两个源列），
// 都是「老库字符串」，直接当 uuid 解析只会造锚点。真正的作业就是同一行生成的 work_operation，
// 强制继承本行 id，才是这条外键的语义。
const FORCE_INHERIT = {
  produceFinishDetails: { 'production_report.work_operation_id': 'work_operation' },
};

// 坑 106：有些 uuid 列**没有外键约束**，但语义上指向另一张表（如 production_report.posted_by
// 存的是工号，指向 user_account.login_name）。没有 FK 时 resolveFk 根本不介入，
// 工号字符串直接被当 uuid 强转 → null → 整行被判缺列丢弃（实测报工主表 0 行全是这个原因）。
// 这里显式登记「软引用」，按真实字段查库拿 id，查不到就判缺列，绝不编 uuid。
const SOFT_REF = {
  'production_report.posted_by': ['user_account', 'login_name'],
  // 坑 124b：produceDutyBm 的报工行引用——按确定性公式算 id 回查（见 SOFT_KEY）
  'responsibility_allocation.report_line_id': ['production_report_line', 'id'],
  // 坑 111：labor_entry.report_id 有真实外键（labor_entry_fk2），但它的值来自
  // produceWorkers.flowVouId（老凭证号），而 production_report 的 id 是
  // uuid5(TENANT|production_report|legacy.full.produceFinishDetails|<行键>)，
  // 两张老表行键不同 → 按公式推出来的 uuid 必然是幽灵。
  // 唯一能对上的是业务号 report_no = `${flowVouId}-${flowVouCx ?? 0}`，按它回查才是真 id。
  'labor_entry.report_id': ['production_report', 'report_no'],
};
  // 坑 111：软引用的「查询键」不一定等于源列原值（labor_entry 要把 flowVouId+flowVouCx 拼起来），
  // 单独登记键构造函数，避免为此新增一条只为拼字符串的 MAP_OVERRIDE。
  // 坑 124b：produceDutyBm 的报工行引用与 produceFinishDetails 同域——报工行的 id 就是
  // uuid5(TENANT|production_report_line|legacy.full.produceFinishDetails|flowVouId#flowVouCx)，
  // 直接按公式算出 id 回查，命中即真实引用，查不到判缺列（绝不造锚点，见 NO_ANCHOR）。
  const SOFT_KEY = {
  'labor_entry.report_id': (doc) => `${doc.flowVouId ?? ''}-${doc.flowVouCx ?? 0}`,
  'responsibility_allocation.report_line_id': (doc) =>
    uuid5(`${TENANT}|production_report_line|legacy.full.produceFinishDetails|${doc.flowVouId ?? ''}#${doc.flowVouCx ?? 0}`),
};
const softRefCache = new Map();
async function resolveSoftRef(entity, col, value) {
  const cfg = SOFT_REF[`${entity}.${col}`];
  if (!cfg || value === null || value === undefined || value === '') return null;
  const [tbl, field] = cfg;
  const k = `${tbl}|${field}|${value}`;
  if (softRefCache.has(k)) return softRefCache.get(k);
  let id = null;
  try {
    const r = await client.query(
      `SELECT id::text AS id FROM ${tbl} WHERE tenant_id = $1 AND ${field} = $2 LIMIT 1`, [TENANT, String(value)]);
    if (r.rowCount) id = r.rows[0].id;
  } catch { /* 表/字段不存在则视为未命中 */ }
  softRefCache.set(k, id);
  return id;
}

// 坑 122c：排产/投产单工单的 spec_revision_id 解析。按源行产品码找现有规格版本
// （khddnr/wlPmNo/wlmz 等主实体源落的行，经 product_spec.code 关联），找到引用真实行；
// 找不到落 LEGACY_DEFAULT_product_spec_revision 锚点（诚实占位，可审计）。带缓存。
const sideSpecCache = new Map(); // cpdm（空串归一类）→ id
async function resolveSideSpec(srcTable, doc) {
  const field = SIDE_SPEC_LOOKUP[srcTable];
  const cpdm = String(doc[field] ?? '').trim();
  const k = cpdm;
  if (sideSpecCache.has(k)) return sideSpecCache.get(k);
  let id = null;
  if (cpdm) {
    try {
      const r = await client.query(
        `SELECT s.id::text AS id FROM product_spec_revision s
         JOIN product_spec ps ON ps.id = s.spec_id
         WHERE s.tenant_id = $1 AND ps.code = $2
         ORDER BY s.revision_no DESC LIMIT 1`, [TENANT, cpdm]);
      if (r.rowCount) id = r.rows[0].id;
    } catch { /* 表结构异常按未命中处理 */ }
  }
  if (!id) id = await ensureAnchor('product_spec_revision', 'LEGACY_DEFAULT_product_spec_revision', 0, `side-spec:${srcTable}`);
  sideSpecCache.set(k, id);
  return id;
}

const MIGRATION_FILL = {
  currency_code: 'CNY',
  system_code: 'LEGACY_MES',
  object_type: (ctx) => ctx.entity,
  timezone: 'Asia/Shanghai',
  payment_terms_days: 0,
  customer_enabled: true,
  supplier_enabled: true,
  subcontractor_enabled: false,
  sort_order: 0,
  revision_no: 1,
  version: 1,
  // 坑 27：row_version 也是并发版本，契约里普遍有 >0 CHECK；
  // 早先只补 version 不补 row_version，锚点行会被填 0 触发 23514。
  row_version: 1,
  line_no: 1,
  quantity: 0,
};
// 坑 84：911 给多张表加了「溯源列」——幂等键 / 来源系统 / 来源事件键 / 源行指纹。
// 老系统没有这些字段，但它们**不是业务语义**，是"这行从哪来"的记账，由源行唯一确定，
// 不存在任何业务选择余地，因此可以统一生成，不必逐表 CELL_FILL 打补丁。
// 判定标准（必须同时满足才配进这张表）：换任何业务专家来填，都只能填这一个值。
//   反例：quantity / due_on / *_kind 不在此列——那是有业务口径的，宁可留缺口也不能编。
function sha1hex(s) {
  return crypto.createHash('sha1').update(String(s), 'utf8').digest('hex');
}
// 坑 85：填充规则全是「静默生效」——填了什么、填了多少次，导入结束一概看不到。
// MIGRATION_FILL.quantity = 0 就是个典型隐患：某张表若只靠它过约束，会写进一批数量为 0 的假行，
// 而日志只会显示"这表成功了"。加一个纯观测计数器（不改变任何行为），把每条规则的命中次数打出来，
// 让"哪些值是契约补的、不是老数据"变成可审计的数字。
const FILL_HITS = new Map();
const noteFill = (k) => FILL_HITS.set(k, (FILL_HITS.get(k) || 0) + 1);
// 坑 90：锚点模板凑不出来的「异或型 CHECK」，按表登记该走哪个分支（见 ensureAnchor 处的注释）
const ANCHOR_PATCH = {
  // ck5：(fixed_qty IS NULL) <> (formula_revision_id IS NULL) → 定量 BOM 分支
  // ck6：fixed_qty > 0 → 取 1，不用 0
  bom_line: { fixed_qty: 1 },
};
const DERIVE_TRACE = {  // 幂等键：同一源行重复导入必须得到同一个值。优先用可读形式，超列长才退化为定长哈希
  // （不能简单截断——截断会让不同源行撞成同一个键，把幂等语义做废）。
  idempotency_key: ({ srcTable, key, colType }) => {
    const plain = `LEGACY:${srcTable}:${key}`;
    const m = /\((\d+)\)/.exec(colType || '');
    const L = m ? Number(m[1]) : 64;
    if (plain.length <= L) return plain;
    return `LEGACY:${sha1hex(`${srcTable}|${key}`).slice(0, Math.max(8, L - 7))}`;
  },
  origin_system: () => 'LEGACY_MES',
  origin_event_key: ({ key, colType }) => {
    const m = /\((\d+)\)/.exec(colType || '');
    const L = m ? Number(m[1]) : 128;
    const s = String(key);
    return s.length <= L ? s : sha1hex(s).slice(0, L);
  },
  source_digest: ({ doc }) => sha1hex(JSON.stringify(doc)),
};

// 坑 14：不同表的 status CHECK 枚举不同（draft/confirmed/... vs open/closed/...）。
// 从冻结契约的 CHECK 表达式里机械提取第一个允许值，不猜。
function safeEnumValue(table, col, fallback) {
  for (const chk of (tables[table]?.check_constraints || [])) {
    if (chk.columns?.length === 1 && chk.columns[0] === col) {
      const expr = String(chk.expression);
      const m = expr.match(/IN \('([^']+)'/);
      if (m) return m[1];
      // 坑 16：正则 CHECK（如 subject_kind ~ '^[a-z][a-z0-9_]{0,63}$'）拒绝老数字码，
      // 用满足该格式的固定锚值，不用业务值冒充。
      if (expr.includes("~ '")) return 'legacy_anchor';
    }
  }
  return fallback;
}
const anchors = new Set();
// 坑 50：锚点建失败要"记住这张表这个码建不出来"。否则 anchors 里已登记过 key，
// 第二次调用会跳过插入、直接返回一个库里不存在的 UUID → 后续外键校验炸全表。
const anchorDead = new Map();   // key → 失败原因
const anchorFailures = [];      // 供台账落盘，逐条可审

// 坑 59：复合 CHECK 的分支互斥（subcontract_order_ck5 里 job_kind 为空与不空是两条互斥分支），
// 一次性把所有 "IS NOT NULL" 的 uuid 列都补上，反而哪条分支都不满足。
// 正确做法：把表达式按顶层 OR 拆成分支，逐条按其要求构造候选行（填 NOT NULL、清 IS NULL、取分支字面值），
// 由数据库判定合法性——候选值只来自冻结契约自身，不引入任何猜测。
function splitTopLevelOr(expr) {
  const out = [];
  let depth = 0, cur = '', quote = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'") quote = !quote;
    if (!quote) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (depth === 0 && /^or\b/i.test(expr.slice(i, i + 2)) &&
          !/[A-Za-z0-9_]/.test(expr[i - 1] || ' ')) {
        out.push(cur); cur = ''; i += 1; continue;
      }
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(s => s.trim().replace(/^\((.*)\)$/s, '$1')).filter(Boolean);
}

async function* anchorBranchVariants(table, base, code, depth) {
  const cols = (tables[table].columns || []);
  const typeOf = Object.fromEntries(cols.map(c => [c.name, c.type]));
  const notNull = new Set(cols.filter(c => c.nullable === false).map(c => c.name));
  for (const chk of (tables[table].check_constraints || [])) {
    const branches = splitTopLevelOr(String(chk.expression));
    if (branches.length < 2) continue;         // 单分支没有选择余地，交给首次尝试
    for (const br of branches) {
      const v = { ...base };
      let possible = true;
      for (const m of br.matchAll(/([a-z_][a-z0-9_]*)\s*=\s*'([^']*)'/g)) {
        if (typeOf[m[1]] && /^(varchar|char|text|citext)/.test(typeOf[m[1]])) v[m[1]] = m[2];
      }
      for (const [col, typ] of Object.entries(typeOf)) {
        if (typ !== 'uuid') continue;
        if (new RegExp(`\\b${col}\\s+IS\\s+NOT\\s+NULL`).test(br)) {
          if (v[col] === undefined) {
            const fk = fkByCol.get(`${table}.${col}`);
            v[col] = fk
              ? await ensureAnchor(fk.target, `LEGACY_DEFAULT_${fk.target}`, depth + 1)
              : uuid5(`${TENANT}|anchor|${table}|${col}|${code}`);
          }
        } else if (new RegExp(`\\b${col}\\s+IS\\s+NULL`).test(br)) {
          if (notNull.has(col)) { possible = false; break; }  // 分支要求 NULL 但列非空 → 死分支
          delete v[col];
        }
      }
      if (!possible) continue;
      // 坑 112：见 anchorSeqFor 注释——占位序号必须逐条递增，否则同父锚点互相撞唯一键
      for (const sc of seqCols.get(table) || []) v[sc.name] = v[sc.name] ?? anchorSeqFor(table, sc.name, code);
      yield v;
    }
  }
}

// reason：谁把它造出来的（<源表>.<列> / required:<实体>.<列>）。⑥ 阶段要靠它逐条回溯替换，
// 早前所有锚点都写死 'migration_anchor'，等于没有出处，已修。
// 坑 97：锚点 code 有长度上限（varchar(64)，锚点又是递归构造的父键 code），
// 直接拼接层级链会 22001 value too long，整条链建不出来。定长 hash 保证唯一且不超长。
const shortHash = (s) => crypto.createHash('sha1').update(String(s), 'utf8').digest('hex').slice(0, 10);
// 坑 112：锚点的占位序号必须**逐条不同**，从 9xxxxx 起（避开真实数据区间）。
// 上一版全表统一 999999，于是同表多个锚点只要还有第二个唯一键含父键列就互撞，
// 当时用「每条锚点造一个独立假父键」绕开，代价是假主数据指数繁殖。
// 坑 116b：不能再用「进程内自增计数器」——分批导入每个窗口都是新进程，计数器从 999999 重来，
// 第二个窗口的锚点必然撞上第一个窗口建的锚点（product_spec_revision 无 code 列，
// 回查不到就直接抛错）。改成**由 code 确定性派生**：同一个 code 永远得到同一个序号，
// 跨进程、跨运行都幂等；不同 code 撞号概率约 1/10 万，撞了就显性报错，不会静默。
const anchorSeq = new Map(); // 保留：同进程内同 (表,列,code) 复用同一序号
function anchorSeqFor(table, col, code) {
  const k = `${table}|${col}|${code}`;
  if (anchorSeq.has(k)) return anchorSeq.get(k);
  const h = parseInt(shortHash(k).slice(0, 6), 16);
  const v = 900000 + (h % 99999);
  anchorSeq.set(k, v);
  return v;
}
function childAnchorCode(parentTable, code) {
  return `L_${String(parentTable).slice(0, 16)}_${shortHash(code)}`;
}
async function ensureAnchor(table, code, depth = 0, reason = 'migration_anchor') {
  const id = uuid5(`${TENANT}|${table}|anchor|${code}`);
  if (depth > 5 || !tables[table]) return id;
  // 坑 98b：单例表（site/tenant/legal_entity）全库只允许一行，锚点入口必须**无条件短路**。
  // 上一版只在 resolveFk / required 分支里判了 SINGLETON_FK，但 ensureAnchor 自己有个
  // 「给父键递归造锚点」的分支（childAnchorCode），它不知道单例，于是再造一批 site 行。
  // 实测一次 2,000 行的小窗口就灌出 4,392 条假站点——正是"单站点"约定被绕过的样子。
  if (SINGLETON_FK.has(table)) return SINGLETON_FK.get(table);
  const key = `${table}|${code}`;
  if (anchorDead.has(key)) throw new Error(anchorDead.get(key));
  // 坑 86：effId 是本函数真正返回的 id。默认等于公式算出来的 anchor uuid，
  // 但若插入撞上「同 code 的真实行」，要改成那条真实行的 id（幽灵引用归零）。
  let effId = id;
  if (!anchors.has(key)) {
    anchors.add(key);
    try {
    // 坑 12：不是所有主表都有 code/name（user_account 用 login_name/display_name）；
    // 只写契约里真实存在的列，否则 42703 undefined_column。
    const actualCols = new Set((tables[table].columns || []).map(c => c.name));
    const row = { id, tenant_id: TENANT };
    if (actualCols.has('code')) row.code = code;
    if (actualCols.has('name')) row.name = code;
    for (const c of (required.get(table) || [])) {
      if (!actualCols.has(c.name) || row[c.name] !== undefined) continue;
      const fk = fkByCol.get(`${table}.${c.name}`);
      if (fk && c.type === 'uuid') {
        // 坑 95：锚点的父键不能全表共用一个 `LEGACY_DEFAULT_<父表>`，
        // 否则同表多个锚点行只要还有第二个唯一键含父键列，就会互相撞。
        // 坑 112：这里改了两处——① 单例父表（site/tenant/legal_entity）走真行；
        // ② 唯一性交给 seqCols 的递增占位号（anchorSeqFor），父键恢复**共享**。
        // 旧的 childAnchorCode 会给每条锚点造独立假父，实测繁殖出 4,392 假站点 / 3,050 假部门。
        if (SINGLETON_FK.has(fk.target)) row[c.name] = SINGLETON_FK.get(fk.target);
        else row[c.name] = await ensureAnchor(fk.target, `LEGACY_DEFAULT_${fk.target}`, depth + 1);
      } else if (MIGRATION_FILL[c.name]) {
        const f = MIGRATION_FILL[c.name];
        row[c.name] = typeof f === 'function' ? f({ entity: table }) : f;
      } else if (c.type === 'boolean') row[c.name] = false;
      else if (/^(int|numeric|decimal|float|bigint)/.test(c.type)) {
        // 坑 30：序号/版本列普遍带 >0 CHECK，填 0 会违反约束；按契约表达式判定
        // 坑 52：表达式常写成 `step_no > 0`（带空格），旧正则 `>0` 匹配不到 → 填 0 → 23514。
        const positive = (tables[table].check_constraints || []).some(ch =>
          (ch.columns || []).includes(c.name) && />\s*=?\s*0|>=\s*1/.test(String(ch.expression)));
        row[c.name] = positive ? 1 : 0;
      }
      else if (c.type.includes('timestamp') || c.type === 'date') row[c.name] = new Date().toISOString();
      else if (c.type === 'uuid') {
        // 坑 15：uuid 列不一定有 FK（如 business_subject.object_id），不能塞老代码字符串
        row[c.name] = uuid5(`${TENANT}|anchor|${table}|${c.name}|${code}`);
      }
      else {
        // 坑 13：char(3)/varchar(n) 列塞长字符串会 22001；按声明长度截断
        // 坑 53：json/jsonb 列塞普通字符串会 22P02 invalid input syntax for type json，
        // 锚点用空对象占位（结构合法的空文档），不能塞 'legacy_anchor'
        if (/^jsonb?$/.test(c.type)) { row[c.name] = '{}'; continue; }
        const len = c.type.match(/\((\d+)\)/);
        const rule = checkRules.get(`${table}.${c.name}`);
        let v;
        if (rule?.kind === 'enum' && rule.values.size) {
          v = [...rule.values][0]; // 坑 33：锚点不是业务行，才允许用契约枚举首值
        } else if (rule?.kind === 'other') {
          // 复合 CHECK 从表达式里取显式安全值（如 receipt_mode='planned'），
          // 取不到才用 legacy_anchor，绝不塞老单号冒充码值
          let safe = null;
          for (const chk of (tables[table].check_constraints || [])) {
            const chkCols = chk.columns && chk.columns.length
              ? chk.columns : [c.name];   // 坑 56：无 columns 字段的 CHECK 也要参与取值
            if (!chkCols.includes(c.name)) continue;
            const m = String(chk.expression).match(new RegExp(`${c.name}\\s*=\\s*'([^']+)'`));
            if (m) { safe = m[1]; break; }
          }
          v = safe || 'legacy_anchor';
        } else v = safeEnumValue(table, c.name, code);
        row[c.name] = len ? String(v).slice(0, Number(len[1])) : v;
      }
    }
    // 坑 58：锚点行必须避开真实数据的序号区间。route_step 唯一键是 (route_revision_id, step_no)，
    // 锚点若用 step_no=1，会和 produceRoadMap 真实第 1 步撞车 → 整张表回滚（实测 16,347 行全丢）。
    // 坑 112：但「全表统一 999999」又会让同父锚点互相撞（坑 95），当时的补丁是**给每条锚点造一个
    // 独一无二的假父键**（childAnchorCode）——结果假主数据爆炸：2,000 行小窗口就灌出 4,392 条假站点、
    // 3,050 条假部门，而假部门又引出假站点，层层繁殖。
    // 正确做法：唯一性由**占位序号**承担（逐条递增），父键则可以共享一个锚点。
    for (const sc of seqCols.get(table) || []) row[sc.name] = anchorSeqFor(table, sc.name, code);
    // 坑 90：有些表的 CHECK 是「两列异或」（如 bom_line_ck5：
    // `(fixed_qty IS NULL) <> (formula_revision_id IS NULL)`——定量 BOM 和公式 BOM 二选一）。
    // 锚点模板默认两列都空，必然违反；anchorBranchVariants 逐列试也凑不出成对取值，
    // 试满 24 次仍失败 → 锚点建不出来 → 引用只能悬空。
    // 这里显式登记「锚点该走哪个分支」：取业务上最简单的那一支，值固定可回溯。
    if (ANCHOR_PATCH[table]) Object.assign(row, ANCHOR_PATCH[table]);
    if (!DRY) {
      const tryInsert = async (r) => {
        const cols = Object.keys(r);
        const vals = [], ph = cols.map(c => { vals.push(r[c]); return `$${vals.length}`; }).join(',');
        // 坑 49：锚点插入必须包 SAVEPOINT。坑 46 把 BEGIN 提前到构建行阶段后，
        // 任一失败的 INSERT 会把整个事务打成 aborted（25P02），后续所有语句连带失败，
        // 表现为"头一张表报唯一键，后面一串表报 current transaction is aborted"。
        // 用保存点把失败局部化：只回滚这条锚点，事务继续可用。
        await client.query('SAVEPOINT anchor_ins');
        try {
          // 坑 86：必须拿 rowCount。ON CONFLICT DO NOTHING 在「同 code 的真实行已存在」时
          // 会静默跳过——这恰恰是**最该命中**的情况（主数据真实行就是那个 code），
          // 但旧代码照样返回自己算出来的 anchor uuid → 指向一条不存在行的幽灵引用。
          // 实测：sales_order_line.item_id 19,234 行全部是这种幽灵（item 里 code 真有，id 不同）。
          const res = await client.query(
            `INSERT INTO ${table} (${cols.join(',')}) VALUES (${ph}) ON CONFLICT DO NOTHING RETURNING id`, vals);
          await client.query('RELEASE SAVEPOINT anchor_ins');
          return { err: null, inserted: res.rowCount > 0 };
        } catch (e) {
          await client.query('ROLLBACK TO SAVEPOINT anchor_ins');
          return { err: e, inserted: false };
        }
      };
      let out = await tryInsert(row);
      if (out.err && out.err.code === '23514') {
        // 坑 59：按 CHECK 分支逐条构造候选（见 anchorBranchVariants 注释），由数据库判定。
        let tried = 0;
        for await (const variant of anchorBranchVariants(table, row, code, depth)) {
          if (++tried > 24) break;                 // 上限：防止表达式异常导致爆炸
          const o2 = await tryInsert(variant);
          if (process.env.DEBUG_ANCHOR) console.error('[anchor-variant]', table, code, tried, o2.err ? o2.err.message : 'OK');
          if (!o2.err) { Object.assign(row, variant); out = o2; break; }
          out = o2;
        }
      }
      const err = out.err;
      if (err) {
        anchors.delete(key); // 允许下次重试，且不会返回不存在的 UUID
        anchorDead.set(key, `${table}/${code}: ${err.code || ''} ${err.message}`.trim());
        anchorFailures.push({ table, code, reason: `${err.code || ''} ${err.message}`.trim(), detail: err.detail || '' });
        if (process.env.DEBUG_ANCHOR) console.error('[anchor-debug]', table, code, JSON.stringify(row));
        throw err;
      }
      if (!out.inserted) {
        // 坑 86：插入没落地（撞了已有行的唯一键）→ 回查真实行 id，把幽灵引用改成实引用。
        // 坑 96：回查不到也绝不能返回自算 uuid —— 那是凭空造一条不存在的外键。
        // 实测 route_step 无 code 列、route_revision 有 code 但回查为空，
        // 两处都静默返回 uuid，导致 67,379 行 work_operation.route_step_id 全部悬空而日志一路 [ok]。
        let hit = null;
        if (actualCols.has('code')) {
          try {
            const real = await client.query(
              `SELECT id FROM ${table} WHERE tenant_id = $1 AND code = $2 ORDER BY id LIMIT 1`, [TENANT, String(code)]);
            if (real.rowCount) { hit = real.rows[0].id; effId = hit; ANCHOR_REUSED++; }
          } catch { /* 回查本身失败，按未命中处理 */ }
        }
        // 坑 116：上面的「按 code 回查」只对**有 code 列**的表成立。而 911 里有一批
        // 「无 code 也无 name」的表（product_spec_revision 就是：id/tenant/spec_id/revision_no/
        // requirements/status），它们的锚点第二次创建时必然撞 (spec_id, revision_no) 唯一键，
        // 回查永远为空 → 抛「锚点未落地」→ 引用落回幽灵 uuid。
        // 分批导入时每个窗口都是新进程，除首窗以外**全部**踩这个坑：
        // 实测 production_order.spec_revision_id 35,535 行悬空就是这样来的。
        // 锚点 id 是 uuid5(TENANT|表|anchor|code) 确定性算出来的，按 id 回查能百分百确认
        // 「这条锚点上一轮已经建好」，属于幂等复用，不是凭空造引用。
        if (!hit) {
          try {
            const byId = await client.query(
              `SELECT id::text AS id FROM ${table} WHERE id = $1 LIMIT 1`, [id]);
            if (byId.rowCount) { hit = byId.rows[0].id; effId = hit; }
          } catch { /* 表无 id 列等异常情况，按未命中处理 */ }
        }
        if (!hit) {
          anchors.delete(key);
          const msg = `${table}/${code}: 锚点未落地（撞唯一键，按 code 回查${actualCols.has('code') ? '为空' : '不可用'}）`;
          anchorDead.set(key, msg);
          anchorFailures.push({ table, code, reason: 'ANCHOR_NOT_INSERTED', detail: msg });
          throw new Error(msg);
        }
      }
    }
    pendingPlaceholders.push({ table, code, uuid: effId, reason });
    } catch (ce) {
      // 坑 125：创建中途失败（最常见是递归父锚点炸了）必须摘掉 anchors 标记再抛。
      // 旧代码只在 tryInsert 失败 / 未落地两条路摘标记，递归 throw 会绕过它们——
      // 标记残留后，后续所有 ensureAnchor 调用看到「已创建」直接返回公式 id，
      // 而那行从来没插进库：实测 10 条 route_step 锚点全部指向不存在的
      // LEGACY_DEFAULT_route_revision（eb1e2628），外键悬空且无任何失败日志。
      anchors.delete(key);
      throw ce;
    }
  }
  if (!codeIndex.has(table)) codeIndex.set(table, new Map());
  if (!codeIndex.get(table).has(String(code))) codeIndex.get(table).set(String(code), effId);
  return effId;
}

async function resolveFk(entityTable, col, rawValue, srcTable, srcKey) {
  const fk = fkByCol.get(`${entityTable}.${col}`);
  if (!fk || rawValue === null || rawValue === undefined || rawValue === '') return { value: null, kind: 'empty' };
  // 坑 98：单例节点直连（见 SINGLETON_FK 注释），不看 rawValue
  if (SINGLETON_FK.has(fk.target)) return { value: SINGLETON_FK.get(fk.target), kind: 'singleton' };
  // 坑 124b：NO_ANCHOR 必须同时约束 resolveFk——登记列在没有真实父行时绝不造锚点行
  //（实测 4,461 条假报工行正是从这条路溜进来的，坑 120 只堵了 required 分支）
  if (NO_ANCHOR.has(`${entityTable}.${col}`)) return { value: null, kind: 'fk_missing' };
  if (fk.targetCol === 'id' || fk.targetCol.endsWith('_id')) {
    const idx = codeIndex.get(fk.target);
    const hit = idx && idx.get(String(rawValue));
    if (hit) return { value: hit, kind: 'code_hit' };
    const direct = uuid5(`${TENANT}|${fk.target}|${srcTable}|${srcKey}`);
    if (FK_POLICY === 'placeholder') {
      // 坑 11：必须真的建出父记录；只登记内存 UUID 会让 VALIDATE 失败
      const anchorCode = ISOLATE_FK ? `${srcTable}:${rawValue}` : String(rawValue);
      let anchorId;
      try { anchorId = await ensureAnchor(fk.target, anchorCode, 0, `${srcTable}.${col}`); }
      catch (ae) { return { value: null, kind: 'fk_missing' }; }
      if (!codeIndex.get(fk.target).has(anchorCode)) {
        codeIndex.get(fk.target).set(anchorCode, anchorId);
        pendingPlaceholders.push({ table: fk.target, code: anchorCode, uuid: anchorId, reason: `${srcTable}.${col}` });
      }
      return { value: anchorId, kind: 'placeholder' };
    }
    return { value: null, kind: 'fk_missing' };
  }
  return { value: coerce(rawValue, (tables[fk.target]?.columns || []).find(c => c.name === fk.targetCol)?.type), kind: 'direct' };
}
const pendingPlaceholders = [];
const missingCols = new Map(); // 诊断：非空列缺失频次（全局）
// 坑 23：全局 TOP30 会把「哪张老表缺什么」抹平，无法按域出缺口清单。
// 逐表收集，口径与导入器真实判定完全一致，供 --gap-csv 输出。
const gapBySrc = new Map(); // srcTable → entity → col → 次数
const noteMissing = (entity, names, srcTable) => {
  for (const n of names) {
    const k = `${entity}.${n}`;
    missingCols.set(k, (missingCols.get(k) || 0) + 1);
    if (srcTable) {
      if (!gapBySrc.has(srcTable)) gapBySrc.set(srcTable, new Map());
      const byEntity = gapBySrc.get(srcTable);
      if (!byEntity.has(entity)) byEntity.set(entity, new Map());
      const byCol = byEntity.get(entity);
      byCol.set(n, (byCol.get(n) || 0) + 1);
    }
  }
};

// ---------- 旁表 DDL ----------
const DDL = [
  `CREATE SCHEMA IF NOT EXISTS legacy`,
  `CREATE TABLE IF NOT EXISTS legacy.id_map (
     tenant_id uuid NOT NULL, entity_table varchar(128) NOT NULL, legacy_kind varchar(128) NOT NULL,
     legacy_key text NOT NULL, new_uuid uuid NOT NULL, source_column varchar(128),
     created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
     PRIMARY KEY (tenant_id, entity_table, legacy_kind, legacy_key))`,
  `CREATE TABLE IF NOT EXISTS legacy.attribute (
     tenant_id uuid NOT NULL, entity_table varchar(128) NOT NULL, entity_id uuid NOT NULL,
     source_table varchar(128) NOT NULL, source_column varchar(128) NOT NULL,
     attr_value jsonb NOT NULL, attr_type varchar(32) NOT NULL, grade varchar(4) NOT NULL,
     created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
     PRIMARY KEY (tenant_id, entity_table, entity_id, source_table, source_column))`,
  `CREATE TABLE IF NOT EXISTS legacy.code_map (
     tenant_id uuid NOT NULL, source_table varchar(128) NOT NULL, source_column varchar(128) NOT NULL,
     legacy_value text NOT NULL, target_table varchar(128) NOT NULL, target_column varchar(128) NOT NULL,
     target_value text, confirmed boolean NOT NULL DEFAULT false, hit_count integer NOT NULL DEFAULT 0,
     PRIMARY KEY (tenant_id, source_table, source_column, legacy_value, target_table, target_column))`,
  `CREATE TABLE IF NOT EXISTS legacy.unmapped (
     tenant_id uuid NOT NULL, source_table varchar(128) NOT NULL, legacy_key text NOT NULL,
     reason varchar(64) NOT NULL, detail text, created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
     PRIMARY KEY (tenant_id, source_table, legacy_key, reason))`,
  `CREATE TABLE IF NOT EXISTS legacy.load_log (
     id bigserial PRIMARY KEY, tenant_id uuid NOT NULL, source_table varchar(128) NOT NULL,
     phase varchar(32) NOT NULL, status varchar(16) NOT NULL,
     src_rows integer NOT NULL DEFAULT 0, entity_rows integer NOT NULL DEFAULT 0,
     attr_rows integer NOT NULL DEFAULT 0, detail text, ran_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
];

// ---------- 主流程 ----------
const client = new Client({ connectionString: DSN });
const stats = { tables: 0, srcRows: 0, entityRows: 0, attrRows: 0, unmapped: 0, skippedRows: 0 };
// 逐表对账（⑤-E）：记录「源表 → 实体表」的尝试/写入/缺列跳过/码值转旁表，
// 目的：任何一行没落进实体表都必须有可解释的账，禁止静默丢行。
// 键 `${srcTable}|${entity}`，值 {attempted, written, missSkip, codeSkip, missing: Map<col,n>}
const RECON = new Map();
const RECON_STATUS = new Map(); // 源表 → ok / FAIL / dry / skip（对账口径必须能区分失败表）
const conflicts = [];           // 唯一键撞车诊断（仅 dry-run + --conflict-csv 时填充）
// 坑 64：冲突诊断必须流式计数，不能先攒整表行对象——30.7 万行 × 多列在低内存机器上必被 OOM 杀。
// 键 `${entity}|${cols}` → Map(键值 → 出现次数)，只存字符串，不存行。
const conflictMaps = new Map();
function noteConflict(entity, row) {
  for (const cols of uniqCols.get(entity) || []) {
    if (!cols.every(c => c in row)) continue;
    const mk = `${entity}|${cols.join('+')}`;
    let m = conflictMaps.get(mk);
    if (!m) { m = new Map(); conflictMaps.set(mk, m); }
    const kv = cols.map(c => String(row[c] ?? '')).join('\u0001');
    m.set(kv, (m.get(kv) || 0) + 1);
  }
}
function flushConflicts(srcTable) {
  if (CONFLICT_RAW) {
    // 原始「键值→次数」全量落盘，供外部按窗口合并（撞键统计不能靠抽样外推）
    const out = [];
    for (const [mk, m] of conflictMaps) {
      const [entity, cols] = mk.split('|');
      for (const [k, v] of m) out.push(`${srcTable}\t${entity}\t${cols}\t${k}\t${v}`);
    }
    if (out.length) fs.appendFileSync(CONFLICT_RAW, out.join('\n') + '\n');
  }
  for (const [mk, m] of conflictMaps) {
    const [entity, cols] = mk.split('|');
    const dups = [...m.entries()].filter(([, n]) => n > 1);
    if (!dups.length) continue;
    const sample = dups.slice(0, 3)
      .map(([k, n]) => `${k.replace(/\u0001/g, ' | ')} ×${n}`).join(' ； ');
    conflicts.push({
      src: srcTable, entity, cols,
      groups: dups.length,
      rows: dups.reduce((a, [, n]) => a + n, 0),
      extra: dups.reduce((a, [, n]) => a + n - 1, 0),
      sample,
    });
  }
  conflictMaps.clear();
}
const reconOf = (src, ent) => {
  const k = `${src}|${ent}`;
  if (!RECON.has(k)) RECON.set(k, { attempted: 0, written: 0, missSkip: 0, codeSkip: 0, missing: new Map() });
  return RECON.get(k);
};

async function ensureSideTables() {
  for (const sql of DDL) await client.query(sql); // 坑 6：逐语句
}

function buildPlan(srcTable) {
  const maps = mapBySrc.get(srcTable) || [];
  const byTarget = new Map();
  const attrs = [];
  const uncertain = [];
  for (const m of maps) {
    const txt = `${m['依据'] || ''}${m['建议档位'] || ''}`;
    const target = m['目标表'];
    if (target === 'EXTENSION' || !target) {
      // 坑 43：C 档是「无对应字段」列，原始值已完整存在 legacy.full 快照（records_data.doc），
      // 逐行逐列再写一份旁表会放大数百倍（实测 4,610 行 → 2,131 万行并打爆 Node 堆），
      // 改为不写；需要查原文时直接读快照。
      continue;
    } else if (m['档'] === 'A') {
      if (!byTarget.has(target)) byTarget.set(target, []);
      byTarget.get(target).push({ src: m['老列'], dst: m['目标字段'], grade: 'A' });
    } else if (m['档'] === 'B') {
      // 坑 17：external_reference 的 B 档多是老短码（订货方式/工艺状态），
      // 不是真正的外部系统键；写进实体表会撞唯一键且语义不对，留旁表。
      const externalCodeMismatch = target === 'external_reference' && m['目标字段'] === 'external_key';
      if (UNCERTAIN.test(txt) || externalCodeMismatch) {
        uncertain.push(m['老列']);
        attrs.push({ col: m['老列'], grade: 'B3' });
      } else {
        if (!byTarget.has(target)) byTarget.set(target, []);
        byTarget.get(target).push({ src: m['老列'], dst: m['目标字段'], grade: m['档'], evidence: m['依据'] || '' });
      }
    }
  }
  // 主承接表 = A/B 映射数最多者
  // 坑 100：跨表补充映射（见 EXTRA_FIELDS 注释）要在统计主表之前合入，
  // 且同目标列已存在时以台账为准，不被覆盖。
  const extra = EXTRA_FIELDS[srcTable];
  if (extra) {
    for (const [t, arr] of Object.entries(extra)) {
      if (!byTarget.has(t)) byTarget.set(t, []);
      const have = new Set(byTarget.get(t).map((x) => x.dst));
      for (const f of arr) if (!have.has(f.dst)) byTarget.get(t).push(f);
    }
  }
  // 坑 100：按 SKIP_TARGETS 剔除本表不该产的实体（见注释），
  // 必须在统计主表之前剔除，否则 mainTable 可能落在一个被禁的实体上。
  const skip = SKIP_TARGETS[srcTable];
  if (skip) for (const t of skip) byTarget.delete(t);
  // 坑 121：单例节点（tenant/site/legal_entity）只允许 pre-seed 建一次，业务表只能引用、不能新增。
  // 实测 pubAccset.accsetId→tenant.code、pubzcdw.dwjc→tenant.code，每导一次就多出「01」「旭德」
  // 两条假租户，与正式租户 XIDE 并存。这里无条件从所有 plan 里剔除这三个目标。
  for (const t of [...byTarget.keys()]) if (SINGLETON_TARGETS.has(t)) byTarget.delete(t);
  // 坑 117：配对表（头表 + _data）是**同一条业务行拆成两张表**，但台账登记时经常只把字段
  // 映射到其中一张。实测 produceWorkers → labor_entry.starts_at / labor_entry.employee_id，
  // 而 labor_entry_data 同样有这两列且 NOT NULL —— 结果 _data 每一行都缺列被丢，
  // 配对规则再把 labor_entry 一起丢掉，45.7 万行工时全没了（[drop] labor_entry: 457230 → 0）。
  // 配对表的字段映射必须**取并集**：一列只要在任一侧有来源，就同时补给两侧。
  // 这不是猜值——两张表描述同一行，同一列名的值必然相同。
  for (const [a, b] of Object.entries(PAIRED_ENTITIES)) {
    const fa = byTarget.get(a), fb = byTarget.get(b);
    if (!fa && !fb) continue;
    const colsB = new Set((tables[b]?.columns || []).map(x => x.name));
    const colsA = new Set((tables[a]?.columns || []).map(x => x.name));
    const dstB = new Set((fb || []).map(f => f.dst));
    const dstA = new Set((fa || []).map(f => f.dst));
    if (fa && fb) {
      for (const f of fa) if (colsB.has(f.dst) && !dstB.has(f.dst)) { fb.push(f); dstB.add(f.dst); }
      for (const f of fb) if (colsA.has(f.dst) && !dstA.has(f.dst)) { fa.push(f); dstA.add(f.dst); }
    }
  }
  let mainTable = '', best = -1;
  for (const [t, arr] of byTarget) if (arr.length > best) { best = arr.length; mainTable = t; }
  // 坑 100：byTarget 必须按「被依赖者在前」排——同一源行拆出的实体之间有父子关系
  // （production_report → work_operation → production_order），若子实体先构造，
  // 父实体本行还没写，子实体的父键只能落到兜底锚点 → 同工单多行全挤一个锚点 → 撞唯一键整表回滚。
  // 拓扑排序保证构造子实体时 writtenThisRow 已经反映父实体真实结果。
  const entList = [...byTarget.keys()];
  const depOf = new Map();
  for (const e of entList) {
    const d = new Set();
    for (const c of (required.get(e) || [])) {
      const fk = fkByCol.get(`${e}.${c.name}`);
      if (fk && fk.target !== e && byTarget.has(fk.target)) d.add(fk.target);
    }
    depOf.set(e, d);
  }
  const ordered = [];
  const done = new Set();
  while (ordered.length < entList.length) {
    let progressed = false;
    for (const e of entList) {
      if (done.has(e)) continue;
      if ([...depOf.get(e)].every((x) => done.has(x))) { ordered.push(e); done.add(e); progressed = true; }
    }
    if (!progressed) { // 有环：按剩余原序收尾，不死循环
      for (const e of entList) if (!done.has(e)) { ordered.push(e); done.add(e); }
    }
  }
  return { byTarget: new Map(ordered.map((e) => [e, byTarget.get(e)])), attrs, uncertain, mainTable };
}

async function importTableInner(srcTable, plan) {
  const file = path.join(JSONL_DIR, `${srcTable}.jsonl`);
  if (!fs.existsSync(file)) {
    console.log(`[skip] ${srcTable}: 无 JSONL`);
    RECON_STATUS.set(srcTable, 'skip');
    return;
  }
  const rl = readline.createInterface({ input: fs.createReadStream(file, 'utf8'), crlfDelay: Infinity });
  // 坑 46：BEGIN 必须在读行之前。ensureAnchor 在构建行阶段就会插入占位主数据，
  // 早前 BEGIN 放在写库阶段 → 锚点落在事务外（autocommit），失败表 ROLLBACK 后锚点仍残留，
  // 造成"失败表却有条目"的假象（演练库 goods_receipt / material_lot / route_revision 各残留 1 行）。
  if (!DRY) await client.query('BEGIN');
  let n = 0;
  let seen = 0;
  let idRows = [], attrRows = [], unmRows = [];
  const entityRows = new Map(); // 目标表 → 行数组
  const uuidOf = new Map();
  // 坑 87：本表各行里，各目标实体的 code 来自哪个老列（台账映射到 code 的那个）。
  // 用来把「子表父键」从「按源行键算的 uuid」纠正成「按 code 解析的真实行 id」。
  const codeFieldOf = new Map();
  for (const [ent, fields] of plan.byTarget) {
    const f = fields.find((x) => x.dst === 'code');
    if (f) codeFieldOf.set(ent, f.src);
  }
  const parentCodeOf = (target, doc) => {
    const src = codeFieldOf.get(target);
    if (!src) return null;
    const v = doc[src];
    return (v === null || v === undefined || v === '') ? null : String(v);
  };
  // 坑 92：同一源表的多行经常共享同一父实体（khddcpzpgxb 的 67,379 行只有 3,064 个工单号，
  // 即平均 22 行工序属于同一张工单）。父实体 production_order 的唯一键是 (tenant_id,site_id,order_no)，
  // 落库时只有首行真插入、其余走 ON CONFLICT；但子实体 work_operation.production_order_id
  // 若按「本行 key」算 uuid，就只有首行能对上，其余全部是幽灵引用（实测 100 行里 95 行悬空）。
  // 修法：父实体带真实唯一键时，按「唯一键值」锁定首次出现的 id，同键各行共用。
  // 注意这两张表必须在行循环【外】——放在循环里等于每行重置，共享直接失效（已踩过一次）。
  const uqSrcOf = new Map(); // 实体 → 参与区分行的源列名数组
  // 坑 105：这里**故意不自动推导**共享键。早前按「唯一键里的源列」自动合并，
  // 结果 production_report_line 的唯一键是 (tenant_id, report_id, line_no)，而 report_id 是继承来的、
  // 没有源列 → 只剩 line_no 参与 → 把不同凭证的第 1 行全并成一条（200 行只剩 30 个 id），
  // 插入时撞主键。共享只允许显式登记（SHARED_KEY_SRC），逐条写清业务键是什么。
  for (const [ent, fields] of plan.byTarget) {
    if (!SHARED_KEY_SRC[`${srcTable}:${ent}`]) continue;
    const uq = UQ_TENANT_CODE.get(ent);
    if (!uq || !uq.includes('tenant_id')) continue;
    const usable = uq.filter((c) => c !== 'tenant_id')
      .map((c) => { const f = fields.find((x) => x.dst === c); return f ? f.src : null; })
      .filter(Boolean);
    if (usable.length) uqSrcOf.set(ent, usable);   // 仅用于台账（不再参与 id 计算）
  }
  const sharedIdOf = new Map(); // `${实体}\u0002${唯一键值}` → 首次出现时的 uuid（跨行）
  for await (const line of rl) {
    if (!line.trim()) continue;
    if (SKIP && seen < SKIP) { seen++; continue; }
    if (LIMIT && n >= LIMIT) break;
    let rec;
    try { rec = JSON.parse(line); } catch { stats.skippedRows++; continue; }
    n++;
    const doc = rec.doc || {};
    const key = rec.key || String(n);
    // 坑 44：localAttrs 必须在「每行」重置。早前定义在行循环外，每行都往同一数组 push，
    // 遍历时形成 O(n²)（cljhcgdml 4,069 行 → 828 万条并打爆 Node 堆）。
    // 坑 63：LEAN 模式下不能每行深拷贝 plan.attrs —— C 档列可达数百个，307,199 行 × 数百 = 上亿条目，
    // 单表就能把 6GB 堆打爆（produceFinishDetails 实测 exit 137）。只读共享同一份即可。
    const localAttrs = LEAN ? plan.attrs : [...plan.attrs];
    // 坑 91：mainUuid 必须与「本行实际用的主实体 id」一致（坑 92 后会按唯一键共享），
    // 且 id_map 只在实体真落地时才记——见行末。这里先占位。
    let mainUuid = null;
    let idRow = null;

    // 坑 69：同一源行常被拆成「主实体 + 若干 1:1 子表」（pubygxx → employee / employee_private /
    // employment_assignment / employment_contract / employee_identifier）。子表的父键列（employee_id）
    // 在老表里没有对应字段、台账也没映射，于是全部落到同一个 LEGACY_DEFAULT_employee 锚点 →
    // 批内 20 行的 (tenant_id, employee_id) 互相撞唯一键 → 整表回滚、实体行 0。
    // 修法：预先把本行将要生成的各实体 id 算好，子表父键优先继承同源行的父实体 id。
  // 坑 92：见行循环外 uqSrcOf / sharedIdOf 的定义（放在循环内会每行重置，共享失效）
  const rowIds = new Map();
  for (const [entity] of plan.byTarget) {
    let id = uuid5(`${TENANT}|${entity}|legacy.full.${srcTable}|${key}`);
    const synth = SHARED_KEY_SRC[`${srcTable}:${entity}`];
    if (synth) {
      // 合成键优先：同 (工单, 工序) 的多条报工必须落到同一条作业上，
      // 且与其它源表产出的同业务实体共用同一 uuid（见 SHARED_KEY_SRC 注释）
      const biz = String(synth(doc));
      id = uuid5(`${TENANT}|${entity}|biz|${biz}`);
      const k2 = `${entity}\u0002${biz}`;
      if (!sharedIdOf.has(k2)) sharedIdOf.set(k2, id);
    } else {
      const srcs = null; // 坑 105：不再按唯一键自动共享 id（见 uqSrcOf 注释）
      if (srcs) {
        const kv = srcs.map((s) => String(doc[s] ?? '').trim()).join('\u0001');
        const k2 = `${entity}\u0002${kv}`;
        if (sharedIdOf.has(k2)) id = sharedIdOf.get(k2);
        else sharedIdOf.set(k2, id);
      }
    }
    rowIds.set(entity, id);
  }
    mainUuid = rowIds.get(plan.mainTable) ||
      uuid5(`${TENANT}|${plan.mainTable || srcTable}|legacy.full.${srcTable}|${key}`);
    uuidOf.set(key, mainUuid);
    idRow = [TENANT, plan.mainTable || srcTable, `legacy.full.${srcTable}`, key, mainUuid, ''];
    // 坑 108：911 契约里有一批「头表 + _data 明细」**共享同一主键**（如 production_report_line 与
  // production_report_line_data，外键列就是 tenant_id+id+created_at）。它们由同一条老记录拆出，
  // 必须落成同一个 id 才能互相引用。早前各算各的 uuid → 每张表都有数据、引用却 100% 悬空
  // （实测 line↔line_data 各 29 万行、labor_entry↔labor_entry_data 各 45.7 万行，全部对不上）。
  for (const [a, b] of Object.entries(PAIRED_ENTITIES)) {
    if (rowIds.has(a) && rowIds.has(b)) rowIds.set(b, rowIds.get(a));
  }
  // 坑 89：本行写成功的实体集合 + 待验证的继承父键（见下方实体循环结束处的收尾）
    const writtenThisRow = new Set();
    // 坑 109/110：本行已收进 entityRows 的行对象，供配对列同步与幽灵丢弃回查
    const entRow = new Map();
    const inheritPend = [];

    for (const [entity, fields] of plan.byTarget) {
      const rec = reconOf(srcTable, entity);
      rec.attempted += 1;
      // 坑 28：不是所有表都有 row_version（inventory_txn_line 没有），
      // 硬塞会 42703 undefined_column；补列以契约实际列为准。
      // 坑 104：行 id 必须取 rowIds 里算好的值（可能来自业务键派生），
      // 不能自己再按「源表+行键」重算一遍——两处公式不同会让子实体继承的父 id
      // 与父实体真实落库的 id 完全对不上，表现为「父子引用 100% 悬空但两边都有数据」。
      // 实测：production_order 37,348 行、work_operation 69,314 行，引用一条都对不上。
      const row = { id: rowIds.get(entity) ?? uuid5(`${TENANT}|${entity}|legacy.full.${srcTable}|${key}`) };
      // 坑 34：部分控制面表无 tenant_id 列，硬塞会 42703
      if (entityCols.get(entity)?.has('tenant_id')) row.tenant_id = TENANT;
      if (entityCols.get(entity)?.has('row_version')) row.row_version = 1;
      const colTypes = Object.fromEntries((tables[entity]?.columns || []).map(c => [c.name, c.type]));
      const supplied = new Set(Object.keys(row));
      let missing = [];
      for (const f of fields) {
        // 坑 100：强制继承本行父实体 id（见 FORCE_INHERIT 注释），优先于台账映射
        const fi = FORCE_INHERIT[srcTable];
        if (fi && fi[`${entity}.${f.dst}`]) {
          const tgt = fi[`${entity}.${f.dst}`];
          if (rowIds.has(tgt)) {
            if (NO_ORPHAN.has(`${entity}.${f.dst}`) && !writtenThisRow.has(tgt)) {
              missing.push(`${f.dst}(父实体${tgt}未落地)`);
              continue;
            }
            row[f.dst] = rowIds.get(tgt); supplied.add(f.dst); continue;
          }
        }
        // 坑 83：映射覆盖优先于台账（见 MAP_OVERRIDE 注释）
        const ovKey = `${srcTable}.${entity}.${f.dst}`;
        if (MAP_OVERRIDE[ovKey]) {
          const ov = MAP_OVERRIDE[ovKey](doc, key);
          if (ov !== null && ov !== undefined) { row[f.dst] = String(ov); supplied.add(f.dst); }
          continue;
        }
        let v = doc[f.src] ?? null;
        // 坑 106：软引用（无外键的 uuid 列）先按真实字段解析
        if (SOFT_REF[`${entity}.${f.dst}`]) {
          const sk = SOFT_KEY[`${entity}.${f.dst}`];
          const probe = sk ? sk(doc) : v;
          const sid = await resolveSoftRef(entity, f.dst, probe);
          if (sid) { row[f.dst] = sid; supplied.add(f.dst); continue; }
          missing.push(f.dst); continue;
        }
        // 坑 82：外键列不一定以 _id 结尾（production_report.posted_by 就是 uuid 外键）。
        // 只按名字判断会导致工号字符串被直接塞进 uuid 列 → 22P02 invalid input syntax。
        if (f.dst.endsWith('_id') || f.dst === 'id' || colTypes[f.dst] === 'uuid') {
          const r = await resolveFk(entity, f.dst, v, srcTable, key);
          if (r.kind === 'fk_missing') {
            // 坑 141：可空外键解析不到父行时应留 NULL、行照常落库。
            // 旧逻辑一律 missing → 整行丢弃，入库明细 358 行（cgdh 指向的采购单已不存在）
            // 就是这样丢的；这些行本身的老数据（数量/物料/仓库）是真实的，不能陪葬。
            const meta = (tables[entity]?.columns || []).find(c => c.name === f.dst);
            if (meta && meta.nullable) { row[f.dst] = null; supplied.add(f.dst); continue; }
            missing.push(f.dst); continue;
          }
          v = r.value ?? v;
        } else v = coerce(v, colTypes[f.dst]);
        const vt = VALUE_TRANSFORM[`${entity}.${f.dst}`];
        if (vt && v !== null && v !== undefined) v = vt(v);
        const rule = checkRules.get(`${entity}.${f.dst}`);
        if (rule && v !== null && v !== undefined && v !== '' &&
            !(rule.kind === 'enum' && rule.values.has(String(v)))) {
          // 坑 127：先查 911-码值映射表（人工确认过的码值语义），命中就按映射值入表。
          // 这张表是「不造假」的闸门：只有 状态=已确认 的行才生效，码值语义没依据的仍走下面的
          // 保守路径（转旁表 + 记缺口），绝不就地编一个枚举值。
          const mapped = codeMapLookup(srcTable, entity, f.dst, v);
          if (mapped !== undefined) {
            const mv = coerce(mapped, colTypes[f.dst]);
            if (mv !== null) {
              row[f.dst] = mv; supplied.add(f.dst);
              const hk = `${srcTable}|${entity}.${f.dst}`;
              CODE_MAP_HITS.set(hk, (CODE_MAP_HITS.get(hk) || 0) + 1);
              continue;
            }
          }
          // 老码值未经业务确认，转旁表保真，不写实体、不猜枚举
          if (!LEAN) localAttrs.push({ col: f.src, grade: 'B3' }); // 旁表 grade 列 varchar(4)，不能用长标签
          rec.codeSkip += 1;
          if (!LEAN) unmRows.push([TENANT, srcTable, key, 'code_value_pending',
            `${entity}.${f.dst}=${String(v)}`]);
          continue;
        }
        // 坑 35：undefined 也要跳过，否则显式写入 undefined → PG 存成 null，
        // Fried updated_at 这类非空列会被静默击穿
        if (v !== null && v !== undefined) { row[f.dst] = v; supplied.add(f.dst); }
      }
      // 坑 94：台账里有「一个目标列被多个源列同时映射」的错位——khddcpzgbxb 的
      // sequence_no 同时接了 ddhc / gyOrder / stepOrder / sonGyOrder 四列，脚本按顺序覆盖，
      // 结果同工单下几十道工序的 sequence_no 全是 1 → 撞 work_operation 唯一键整表失败。
      // 这类列需要「多列合并成一个值」，CELL_FILL 只能补缺失列、管不到已映射列，故单列强制层。
      // 排序保证两段（全局）先应用、三段（精确）后应用并覆盖
      for (const [cc, fn] of Object.entries(CELL_FORCE).sort((a, b) => a[0].split('.').length - b[0].split('.').length)) {
        // 坑 100：同一目标列在不同源表里语义不同（khddcpzpgxb 的 sequence_no 来自
        // 「批次×工序序」，produceFinishDetails 的 sequence_no 来自工序码），
        // 故 key 支持两段 `实体.列`（全局）与三段 `源表.实体.列`（精确），三段优先。
        const parts = cc.split('.');
        let col = null;
        if (parts.length === 3) { if (parts[0] === srcTable && parts[1] === entity) col = parts[2]; }
        else if (parts.length === 2) { if (parts[0] === entity) col = parts[1]; }
        if (!col) continue;
        const v = fn({ entity, doc, key, n, srcTable });
        if (v !== null && v !== undefined) { row[col] = v; supplied.add(col); }
        else { delete row[col]; supplied.delete(col); }
      }
      for (const c of required.get(entity) || []) {
        if (supplied.has(c.name)) continue;
        if (c.name === 'created_at' || c.name === 'updated_at') {
          row[c.name] = new Date().toISOString(); supplied.add(c.name); continue;
        }
        const fk = fkByCol.get(`${entity}.${c.name}`);
        // 坑 98：单例节点（site/tenant/legal_entity）一律直连，不继承、不造锚点
        if (fk && SINGLETON_FK.has(fk.target)) {
          row[c.name] = SINGLETON_FK.get(fk.target); supplied.add(c.name); continue;
        }
        // 坑 69：1:1 子表的父键优先继承同一源行生成的父实体 id（不跨行、不自引用）
        if (fk && c.type === 'uuid' && fk.target !== entity && rowIds.has(fk.target)) {
          // 坑 100：作业（work_operation）在语义上不能脱离工单存在——唯一键就是
          // (production_order_id, sequence_no, attempt_no)。父工单本行没写成时，
          // 旧逻辑把父键换成兜底锚点，结果同工单多道工序全挂在同一个锚点上、撞键整表回滚。
          // 这类「必须依附父实体」的列，父实体缺失时该行整体不入表（源数据仍在 legacy.full）。
          if (NO_ORPHAN.has(`${entity}.${c.name}`) && !writtenThisRow.has(fk.target)) {
            missing.push(`${c.name}(父实体${fk.target}未落地)`);
            continue;
          }
          // 坑 87：继承「按源行键算出来的 uuid」会指向幽灵——因为父实体一旦走了锚点升级（坑 68），
          // 真实数据就落在 **锚点 uuid** 上，而 uuid5(源行键) 那条行从来没被插入过。
          // 实测 employee_private.employee_id 839 行悬空、product_spec_revision.spec_id 12,753 行悬空，
          // 全是这个错配。修法：父实体若在本行有 code 映射，就用 code 走 ensureAnchor
          // —— 它现在是「先插、插不上就回查真实行」的语义（坑 86），拿回的必然是真实 id。
          const pcode = parentCodeOf(fk.target, doc);
          if (pcode !== null) {
            try {
              row[c.name] = await ensureAnchor(fk.target, pcode, 0, `inherit:${entity}.${c.name}`);
              supplied.add(c.name); continue;
            } catch { /* 落回按源行键继承，与旧行为一致 */ }
          }
          // 坑 143：material_lot 没有 code 列（业务键是 site_id+lot_no），ensureAnchor 按 code
          // 回查不到真实行，撞键时只能返回幽灵公式 id（2026-12-03 实测 83 行 lot_id 悬空）。
          // 有真实批号时按 (site_id, lot_no) 直接回查——同号批次常已由其它源表先落库。
          if (fk.target === 'material_lot' && doc.ph) {
            const m = await client.query(
              'SELECT id::text AS id FROM material_lot WHERE tenant_id=$1 AND site_id=$2 AND lot_no=$3 LIMIT 1',
              [TENANT, SINGLETON_FK.get('site'), String(doc.ph).trim()]);
            if (m.rows.length) { row[c.name] = m.rows[0].id; supplied.add(c.name); continue; }
          }
          // 坑 142：父实体本行没落库（如 clrkdnr.ph 空导致 material_lot 被跳过）时，
          // 继承 uuid5 公式 id 必然幽灵（2026-12-03 实测 83 行 goods_receipt_line.lot_id 悬空）。
          // 此时不继承，继续走下面的 placeholder 分支去复用真实锚点行。
          if (!writtenThisRow.has(fk.target)) { /* fallthrough → placeholder */ }
          else {
            row[c.name] = rowIds.get(fk.target); supplied.add(c.name);
            inheritPend.push({ row, col: c.name, target: fk.target });
            continue;
          }
        }
        if (fk && c.type === 'uuid' && FK_POLICY === 'placeholder') {
          // 坑 120：登记的「禁止造锚点」列，父行不存在就判该行缺列（源数据仍在 legacy.full）
          if (NO_ANCHOR.has(`${entity}.${c.name}`)) {
            missing.push(`${c.name}(无真实父行，且不允许造占位)`);
            continue;
          }
          // 坑 29：锚点创建在 importTable 的 try 之外，失败会 FATAL 中断整批；
          // 降级为缺口列，保证其它表照常跑完。
          try {
            // 坑 122c：排产/投产单的工单规格引用——按产品码查主实体源落的规格版本，
            // 查到引用真实行，查不到用 LEGACY_DEFAULT 锚点（不再旁挂实体，见 SKIP_TARGETS 注释）。
            if (entity === 'production_order' && c.name === 'spec_revision_id' && SIDE_SPEC_LOOKUP[srcTable]) {
              row[c.name] = await resolveSideSpec(srcTable, doc);
              supplied.add(c.name); continue;
            }
            // 坑 76：若该外键列本身参与目标表的唯一键（1:1 关系，如 wage_rule_revision.rule_revision_id
            // 唯一键就是 (tenant_id, rule_revision_id)），用固定 LEGACY_DEFAULT 会让所有源行挤在
            // 同一个父记录上 → 批内互撞唯一键 → 整表回滚。此时按源行生成独立父记录。
            const perRowKey = `${entity}.${c.name}`;
            const perRow = PER_ROW_ANCHOR.has(perRowKey);
            row[c.name] = await ensureAnchor(
              fk.target,
              perRow ? `LEGACY_${entity}:${key}` : `LEGACY_DEFAULT_${fk.target}`,
              0, `required:${perRowKey}`);
            supplied.add(c.name); continue;
          } catch (ae) {
            noteMissing(entity, [c.name], srcTable);
            missing.push(c.name);
            continue;
          }
        }
        const cellKey = `${entity}.${c.name}`;
        // 坑 100：填充规则同样支持三段 `源表.实体.列`，精确规则优先于全局规则
        const cellFn = CELL_FILL[`${srcTable}.${cellKey}`] || CELL_FILL[cellKey];
        if (cellFn) {
          const v = cellFn({ entity, doc, key, n, srcTable });
          // 坑 99：填值函数返回 null 表示「这一行源数据确实给不出值」，必须当成缺列让该行跳过。
          // 旧写法无条件 supplied.add，把 null 当已填 → 插入时撞 NOT NULL →
          // 一条坏行把整张表 67,379 行全部 ROLLBACK（khddcpzpgxb 全量就挂在这）。
          if (v === null || v === undefined) { missing.push(c.name); continue; }
          row[c.name] = v;
          noteFill(`CELL_FILL ${cellKey}`);
          supplied.add(c.name); continue;
        }
        if (MIGRATION_FILL[c.name]) {
          const f = MIGRATION_FILL[c.name];
          row[c.name] = typeof f === 'function' ? f({ entity }) : f;
          noteFill(`MIGRATION_FILL ${c.name}`);
          supplied.add(c.name); continue;
        }
        // 坑 84：溯源列统一生成（见 DERIVE_TRACE 注释），不逐表打补丁
        if (DERIVE_TRACE[c.name]) {
          const v = DERIVE_TRACE[c.name]({ srcTable, key, doc, colType: c.type });
          if (v !== null && v !== undefined) { row[c.name] = v; noteFill(`DERIVE_TRACE ${c.name}`); supplied.add(c.name); continue; }
        }
        missing.push(c.name);
      }
      // 坑 128：契约表达式唯一决定的列（见 DERIVE_BY_PRESENCE 注释）在必填补齐之后派生——
      // 必须放在 required 循环之后，因为依赖列（spec_revision_id / sales_order_line_id）是那一步才算出来的。
      for (const [k, rule] of Object.entries(DERIVE_BY_PRESENCE)) {
        const dot = k.indexOf('.');
        if (k.slice(0, dot) !== entity) continue;
        const col = k.slice(dot + 1);
        if (supplied.has(col)) continue;
        const hasDep = row[rule.dep] !== undefined && row[rule.dep] !== null;
        if (!hasDep) {
          // 走「否」分支时，契约可能还要求另一列有值（stock_purpose），给不出就不能派生
          const blocked = (rule.noNeeds || []).some(n => row[n] === undefined || row[n] === null);
          if (blocked) continue;
        }
        row[col] = hasDep ? rule.has : rule.no;
        supplied.add(col);
        noteFill(`DERIVE_BY_PRESENCE ${k}=${row[col]}`);
        missing = missing.filter(m => m !== col);
      }
      // 坑 67：版本号在 FK 解析之后按父键编号（老数据自带版本号则完全不碰）
      const revParent = REV_PARENT.get(entity);
      if (revParent && !fields.some(f => f.dst === 'revision_no')) {
        row.revision_no = assignSeq(`${entity}.rev`, [String(row[revParent] ?? '')], null);
        supplied.add('revision_no');
      }
      // 行序号处理：有老值就保真，同组撞了才顺延；完全没有才从 1 起
      for (const sc of seqCols.get(entity) || []) {
        const grp = sc.groupCols.map(g => String(row[g] ?? ''));
        const had = supplied.has(sc.name) ? row[sc.name] : null;
        const v = assignSeq(entity, grp, had);
        if (!supplied.has(sc.name) || Number(had) !== v) {
          row[sc.name] = v;
          supplied.add(sc.name);
        }
      }
      // 补齐后重算缺失：序号列可能刚好补上一个 required 列
      missing = missing.filter(m => !supplied.has(m));
      // 坑 80：契约里有正数 CHECK（如 production_report_line_data.output_qty > 0），
      // 源数据存在 0 值（无效报工行）。不能把 0 改成 1 去凑约束（等于伪造产量），
      // 按「该行不具备入表资格」处理：计入缺口并跳过，源数据仍在 legacy.full 快照里。
      for (const pc of POSITIVE_REQUIRED) {
        const [pe, pcol] = pc.split('.');
        if (pe !== entity) continue;
        if (row[pcol] !== undefined && !(Number(row[pcol]) > 0)) missing.push(`${pcol}(<=0)`);
      }
      // 坑 124d：bom_line_ck5 是「定量 / 公式二选一」的 XOR CHECK：
      //   CHECK ((fixed_qty IS NULL) <> (formula_revision_id IS NULL))
      // 两端同时给不出值（fixed_qty 缺失或 ≤0、formula_revision_id 缺失）= 该行没有入表资格，
      // 诚实跳过（源数据仍在 legacy.full）。只有公式端有值而定量端为 0 时，按契约语义把 0 归空
      // （0 不是有效定量，坑 80 同源）——这不算伪造，是让契约表达式成立的最小改动。
      if (entity === 'bom_line') {
        const fq = row.fixed_qty, fr = row.formula_revision_id;
        const fqReal = fq !== undefined && fq !== null && Number(fq) > 0;
        const frReal = fr !== undefined && fr !== null;
        if (fqReal && frReal) missing.push('fixed_qty|formula_revision_id(XOR 两端同时有值)');
        else if (!fqReal && !frReal) missing.push('fixed_qty|formula_revision_id(XOR 两端同时缺失)');
        else if (frReal && fq !== undefined && fq !== null && !(Number(fq) > 0)) {
          delete row.fixed_qty; supplied.delete('fixed_qty');
        }
      }
      if (process.env.DBG_ORDER && entity === 'labor_entry_data'
          && row.starts_at && row.ends_at
          && String(row.starts_at) >= String(row.ends_at)) {
        console.error('[order]', srcTable, key, 'doc', doc.startTime, '->', doc.endTime,
          '| row', row.starts_at, '->', row.ends_at, 'h=', doc.workHour);
      }
      if (missing.length) {
        if (process.env.DBG_MISS) console.error('[miss]', srcTable, entity, missing.join(','));
        noteMissing(entity, missing, srcTable);
        // 对账：这一行没有进实体表，必须记在账上（源数据仍在 legacy.full 快照，未丢）
        rec.missSkip += 1;
        for (const m of missing) rec.missing.set(m, (rec.missing.get(m) || 0) + 1);
        if (!LEAN) unmRows.push([TENANT, srcTable, key, 'required_missing', `${entity}:${missing.join(',')}`]);
        continue;
      }
      // 坑 130：「状态类列有 DEFAULT」是这轮最隐蔽的造假源——911 契约里 89 个 status/kind 列带默认值
      //（41 个 'draft'、22 个 'active'…）。源侧给不出业务状态时，列不在 required 里（有默认值就跳过），
      // 于是 INSERT 不写这一列，PG 静默填上 'draft'/'active' —— 数据看起来完整，实际是老数据里根本没有的状态。
      // 实测演练库 1,180,265 行里 1,179,562 行（99.9%）的状态等于默认值。
      // 这里把「将被默认值填充」的列逐行记账，让每一轮导入都能报出暴露面，而不是靠人肉发现。
      for (const dc of statusDefaultCols.get(entity) || []) {
        if (supplied.has(dc.name)) continue;
        const k2 = `${srcTable}|${entity}.${dc.name}=${dc.def}`;
        DEFAULT_FILL.set(k2, (DEFAULT_FILL.get(k2) || 0) + 1);
      }
      if (!entityRows.has(entity)) entityRows.set(entity, []);
      if (LEAN) { entityRows.get(entity).push(null); noteConflict(entity, row); }  // 只计数不驻留
      else { entityRows.get(entity).push(row); entRow.set(entity, row); }
      writtenThisRow.add(entity);
      rec.written += 1;
    }
    // 坑 109：配对表（头表 + _data）必须先对齐再入库。
    // ① 两边都落地 → 按契约外键列把主表的值照抄给配对表（id/created_at/report_id/line_no …）；
    // ② 只有一边落地 → 整对丢弃。半条明细（有头无内容）既没有业务价值，
    //    又会让「行数对不上」变成永远解释不清的悬空。
    for (const [a, b] of Object.entries(PAIRED_ENTITIES)) {
      const ra = entRow.get(a), rb = entRow.get(b);
      if (!ra && !rb) continue;
      if (ra && rb) {
        for (const [ccol, pcol] of (PAIR_FK.get(`${a}|${b}`) || [])) {
          if (ra[pcol] !== undefined) rb[ccol] = ra[pcol];
        }
        continue;
      }
      const only = ra ? a : b;
      (ra || rb).__drop = `pair_half:${only}`;
      PAIR_HALF += 1;
      if (PAIR_HALF_NOTED.size < 20) PAIR_HALF_NOTED.add(`${srcTable}:${only}`);
    }
    // 坑 89：子表已继承的父键，若「父实体本行没写成」（缺列被跳过 / 整表被跳），
    // 那个 uuid 就是幽灵——它只存在于内存，库里没有这条父行。
    // 实测 `material_requirement.bom_line_id` 668 行 100% 悬空、而 bom_line 表 0 行，就是这个。
    // 处理：本行实体全部判完之后，把没落地的继承改成「兜底锚点」——锚点会真的插进库，
    // 引用至少闭合到一条可解释的占位主数据上（有 reason 字段可回溯，不是凭空数字）。
    // 注意 entityRows 存的是对象引用，此处改写仍会体现在后面的 INSERT 上。
    // 坑 124c：先摘掉「已判丢弃」的行（配对半丢弃 1612-1625、后续幽灵丢弃），再做继承兜底。
    // 旧顺序里摘标记在兜底【之后】——子实体检查 writtenThisRow 时父行还挂着「已写」，
    // 兜底被跳过，子行保留指向「将被丢弃父行」的幽灵 id（实测 route_step→route_revision 悬空 1 行）。
    for (const [e, r] of entRow) if (r && r.__drop) writtenThisRow.delete(e);
    for (const p of inheritPend) {
      const prow = entRow.get(p.target);
      if (writtenThisRow.has(p.target) && !(prow && prow.__drop)) continue;
      // 坑 126：交易链表（报工/作业/工时等单据行）不是主数据，孤儿兜底绝不能为它们造锚点行——
      // 实测 P1 里 mold_use 继承的报工行在配对半丢弃后走了这条兜底，凭空造出
      // LEGACY_DEFAULT_production_report_line（d7b380f0，line_no=943513），成为
      // 「有行无数据」的幽灵报工明细。这类表父行缺失=子行不该存在，诚实丢弃。
      if (NO_ANCHOR_TABLES.has(p.target)) {
        p.row.__drop = `ghost:${p.col}`;
        GHOST_DROPPED.set(`${p.col}｜交易链表禁止锚点:${p.target}`, (GHOST_DROPPED.get(`${p.col}｜交易链表禁止锚点:${p.target}`) || 0) + 1);
        continue;
      }
      try {
        p.row[p.col] = await ensureAnchor(p.target, `LEGACY_DEFAULT_${p.target}`, 0, `orphan:${p.col}`);
      } catch (he) {
        // 坑 110：这里原来是 `catch {}`——建不出锚点就保留公式算出来的 uuid。
        // 那不是"降级"，那是**内存幽灵**：库里从来没有这条父行，外键核查里表现为
        // 「父子表都有数据、引用却全悬空」。实测 production_order.spec_revision_id
        // 35,535 行、material_requirement 668 行都是这个错。
        // 纪律：宁可不入表，也不留悬空引用。打丢弃标记，由对账说清楚。
        p.row.__drop = `ghost:${p.col}`;
        const gk = `${p.col}｜${he.message}`.slice(0, 160);
        GHOST_DROPPED.set(gk, (GHOST_DROPPED.get(gk) || 0) + 1);
      }
    }
    // 坑 109/110：被丢弃的行必须从「本行已写」里摘掉，否则 id_map 会记一条指向不存在行的映射（坑 91 同源）
    for (const [e, r] of entRow) if (r && r.__drop) writtenThisRow.delete(e);

    // 坑 91：id_map 必须只指向「真写进库的行」。原来在行首无条件 push，实体因缺列被跳过时
    // 映射照记 → 实测 khddcpzpgxb 记了 67,379 条 production_order 映射，而表里只有 1 行，
    // 所有下游引用这些 uuid 的表全部变成幽灵（外键核查里最大的那类悬空就是这么来的）。
    {
      const mainEnt = writtenThisRow.has(plan.mainTable)
        ? plan.mainTable
        : ([...writtenThisRow][0] || null);
      if (mainEnt) idRows.push([TENANT, mainEnt, `legacy.full.${srcTable}`, key, rowIds.get(mainEnt), '']);
      else if (!LEAN) unmRows.push([TENANT, srcTable, key, 'all_entities_skipped',
        [...plan.byTarget.keys()].join(',')]);
    }

    for (const a of localAttrs) {
      const v = doc[a.col];
      if (v === null || v === undefined || v === '') continue;
      if (!LEAN) attrRows.push([TENANT, plan.mainTable || srcTable, mainUuid, srcTable, a.col,
        JSON.stringify(v), typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'bool' : 'text', a.grade]);
    }
    if (plan.uncertain.length) {
      if (!LEAN) unmRows.push([TENANT, srcTable, key, 'B3_pending', plan.uncertain.join(',')]);
    }
  }

  // 坑 61：源文件非空却读到 0 行 → 必须显性失败，绝不能当"ok 0 行"放过。
  // 实测出现过一次（20 表批量跑时 temp_order 读成 0，单跑不复现），属偶发流读取异常；
  // 静默 0 行会让整张表"成功但没数据"，是最难发现的数据丢失。回滚交给外层包装器统一做。
  if (n === 0 && !SKIP && fs.statSync(file).size > 0) {
    throw new Error(`源文件非空(${fs.statSync(file).size} 字节)但读到 0 行，疑似流读取异常，请重跑`);
  }
  stats.tables++; stats.srcRows += n;
  if (DRY) {
    // 坑 126：dry 分支原先直接 return，跳过了写入段里的 indexCode()——codeIndex 全程为空，
    // 于是所有指向主数据的外键（employee/item/uom/department/production_order…）都走
    // resolveFk 的 fk_missing 分支，表现为「274/289 个映射全缺列、700 万行次跳过」。
    // 那是度量假象，不是真实缺口（真实库里 employee 4,030 / item 6,497 / uom 53 早已落地）。
    // 这里在 dry 下补建同样的索引：id 用公式 uuid（真实写入时可能升级为锚点 id，值不同但
    // 「能否解析」的结论一致），目的是让 dry-run 的缺口统计与真跑同口径。
    for (const [entity, rows0] of entityRows) {
      for (const r of rows0) if (r && !r.__drop) indexCode(entity, r);
    }
    RECON_STATUS.set(srcTable, 'dry');
    if (CONFLICT_CSV) flushConflicts(srcTable);
    console.log(`[dry] ${srcTable}: 源 ${n} / 主表 ${plan.mainTable || '-'} / 实体 ${[...entityRows.values()].reduce((a,b)=>a+b.length,0)} / 旁表 ${attrRows.length} / 未映射 ${unmRows.length}`);
    return;
  }

  try {
    // 重跑：先清本表在旁表的旧痕迹（坑 7：0 行时保留，靠 n>0 判断）
    if (n > 0) {
      await client.query(`DELETE FROM legacy.id_map WHERE tenant_id=$1 AND legacy_kind=$2`, [TENANT, `legacy.full.${srcTable}`]);
      await client.query(`DELETE FROM legacy.attribute WHERE tenant_id=$1 AND source_table=$2`, [TENANT, srcTable]);
      await client.query(`DELETE FROM legacy.unmapped WHERE tenant_id=$1 AND source_table=$2`, [TENANT, srcTable]);
    }
    const repointJobs = []; // 坑 125b：整批 flush 后统一执行的幽灵重指任务（批级，跨实体）
    for (const [entity, rows0raw] of entityRows) {
      // 坑 124f：本表内「库内真实 id ≠ 内存公式 id」的重指表（批后对账填充）
      const ghostToReal = new Map();
      // 坑 109/110：丢弃标记的行不能入库（配对半条 / 幽灵引用）
      const rows0 = rows0raw.every(r => !r) ? rows0raw : rows0raw.filter(r => r && !r.__drop);
      if (rows0.length !== rows0raw.length) {
        console.log(`  [drop] ${entity}: ${rows0raw.length} → ${rows0.length}`);
      }
      if (process.env.DBG_INS) {
        console.error('[rows]', entity, 'n=', rows0.length, 'uniqId=', new Set(rows0.map(r => r && r.id)).size,
          'hasDedupe=', DEDUPE_BY_ID.has(entity));
      }
      // 坑 100：合成键实体（作业/工单）跨批会重复——同一 (工单,工序) 有几十条报工行，
      // 它们共用同一个 id，逐批 INSERT 必然撞主键/唯一键。按 id 全局去重，只保留首条。
      let rows = rows0;
      if (DEDUPE_BY_ID.has(entity)) {
        const seen = new Set(); const keep = [];
        for (const r of rows0) {
          if (!r || seen.has(r.id)) continue;
          seen.add(r.id); keep.push(r);
        }
        rows = keep;
        if (rows0.length !== rows.length) {
          console.log(`  [dedupe] ${entity}: ${rows0.length} → ${rows.length}`);
        }
      }
      // 按 UUID 删除旧行（重跑幂等）
      const ids = rows.map(r => r.id);
      const hasTenant = entityCols.get(entity)?.has('tenant_id');
      const delSql = hasTenant
        ? `DELETE FROM ${entity} WHERE tenant_id=$1 AND id = ANY($2::uuid[])`
        : `DELETE FROM ${entity} WHERE id = ANY($1::uuid[])`; // 坑 37：控制面表无 tenant_id
      for (let i = 0; i < ids.length; i += BATCH) {
        await client.query(delSql, hasTenant ? [TENANT, ids.slice(i, i + BATCH)] : [ids.slice(i, i + BATCH)]);
      }
      for (let i = 0; i < rows.length; i += BATCH) {
        const chunk = rows.slice(i, i + BATCH);
        // 坑 36：生成列（is_generated ALWAYS）不能显式插非 DEFAULT 值，
        // 写入前按库内实际元数据剔除
        const cols = [...new Set(chunk.flatMap(r => Object.keys(r)))]
          .filter(c => !generatedCols.has(`${entity}.${c}`));
        // 坑 68/77：批内同一冲突键出现两次会让 ON CONFLICT 报 "cannot affect row a second time"。
        // 按「真实冲突键」去重（不一定叫 code，sales_order 是 tenant_id+site_id+order_no），保留首条。
        const uqCols = UQ_TENANT_CODE.get(entity);
        // 坑 79：不再按表名白名单限制——两种策略本身都安全（有 name 的只升级锚点、无 name 的只补空缺），
        // 白名单只会导致「每遇到一张新表就失败一次」，正是前面反复卡住的原因。
        // 坑 101：旧判定还要求「冲突键每一列都出现在本次 INSERT 的列里」，但 PG 没有这个限制
        // （ON CONFLICT (a,b,c) 只要求存在该唯一索引，缺的列按 DEFAULT 处理）。
        // 这个多余条件让 work_operation 这类「attempt_no 走默认值」的表彻底拿不到 ON CONFLICT，
        // 撞键就直接整表回滚。uqCols 来自 pg_constraint，索引必然存在，可直接使用。
        const conflictOk = PROMOTE && !!uqCols;
        let use = chunk;
        if (conflictOk) {
          const seenKey = new Set();
          use = [];
          for (const r of chunk) {
            const k = uqCols.map(c => String(r[c])).join('\u0001');
            if (seenKey.has(k)) { PROMOTE_DUP++; continue; }
            seenKey.add(k); use.push(r);
          }
        }
        // 坑 39：cols 是整批并集，缺列的行若写 null 会击穿 DEFAULT（employee.updated_at 即此），
        // PG 支持 VALUES 里写 DEFAULT，缺列必须用 DEFAULT 而不是 null。
        const vals = [], ph = use.map(r => {
          const v = cols.map(c => {
            if (!(c in r) || r[c] === undefined) return 'DEFAULT';
            vals.push(r[c]);
            return `$${vals.length}`;
          });
          return `(${v.join(',')})`;
        }).join(',');
        // 坑 68：锚点升级。撞 (tenant_id, code) 时，只有现有行是锚点（name=code）才 UPDATE，
        // 否则 WHERE 不满足 → 静默跳过（真冲突，不覆盖真实数据）。
        // id 不在 SET 列表里，保证既有外键引用全部继续有效。
        let onConflict = '';
        // 冲突目标列必须全部出现在本次 INSERT 的列里，否则 PG 会报 no unique constraint matching
        if (conflictOk && DO_NOTHING_TABLES.has(entity)) {
          onConflict = ` ON CONFLICT (${uqCols.map(c => `"${c}"`).join(',')}) DO NOTHING`;
        } else if (conflictOk) {
          // 冲突目标列不进 SET（PG 不允许更新冲突键列）
          const updCols = cols.filter(c => c !== 'id' && !uqCols.includes(c));
          if (updCols.length) {
            const hasName = new Set((tables[entity]?.columns || []).map(c => c.name)).has('name');
            const hasCode = cols.includes('code');
            if (hasName && hasCode) {
              // 有 name + code：只有现有行是锚点（name=code）才覆盖，真冲突静默跳过
              const upd = updCols.map(c => `"${c}"=EXCLUDED."${c}"`).join(',');
              onConflict = ` ON CONFLICT (${uqCols.map(c => `"${c}"`).join(',')}) DO UPDATE SET ${upd}`
                + ` WHERE "${entity}".name = "${entity}".code`;
            } else {
              // 坑 74/77：无 name 或无 code 的表无法用 name=code 判锚点。
              // 改用 COALESCE(已有, 新值)：只补空缺、绝不覆盖已有真实值。
              const upd = updCols.map(c => `"${c}"=COALESCE("${entity}"."${c}", EXCLUDED."${c}")`).join(',');
              onConflict = ` ON CONFLICT (${uqCols.map(c => `"${c}"`).join(',')}) DO UPDATE SET ${upd}`;
            }
          } else {
            onConflict = ` ON CONFLICT (${uqCols.map(c => `"${c}"`).join(',')}) DO NOTHING`;
          }
        }
        const ret = onConflict ? ' RETURNING (xmax = 0) AS ins' : '';
        const r2 = await client.query(`INSERT INTO ${entity} (${cols.join(',')}) VALUES ${ph}${onConflict}${ret}`, vals);
        // 坑 91：实体计数记的是「够格进 entityRows 的行数」，不等于「真写进库的行数」。
        // 实测 khddcpzpgxb 报「实体 67,379」而 production_order 只有 1 行真实工单——
        // id_map 记了 67,379 条映射，全部指向幽灵 uuid。这里必须把回执打出来对账。
        if (process.env.DBG_INS) {
          console.error('[ins]', entity, 'batch=', use.length, 'rowCount=', r2.rowCount,
            'returned=', r2.rows.length, 'ins=', r2.rows.filter(x => x.ins).length,
            onConflict ? 'onConflict' : 'plain');
        }
        if (onConflict) {
          const ins = r2.rows.filter(x => x.ins).length;
          PROMOTED += r2.rows.length - ins;        // 锚点被升级为真实数据
          SKIPPED_REAL += use.length - r2.rows.length; // 撞真实行，跳过
          // 坑 124f：DO UPDATE 升级时库内行 id 保持既有 id，内存行的公式 id 成为幽灵——
          // 同表子行（route_step→route_revision）和后续表的 codeIndex 引用（employee→department、
          // employment_assignment→position）全是悬空。批后按唯一键回查：库内 id ≠ 内存 id 的行，
          // 把全库引用从幽灵重指到真实 id。
          if (uqCols) {
            const keyCols = uqCols.filter(cn => cn !== 'tenant_id');
            const conds = [], kv = [];
            for (const r of use) {
              if (!keyCols.every(cn => r[cn] !== undefined && r[cn] !== null)) continue;
              const ph = keyCols.map(cn => { kv.push(r[cn]); return `"${cn}" = $${kv.length}`; }).join(' AND ');
              conds.push(`(${ph})`);
            }
            if (conds.length) {
              const q = await client.query(
                `SELECT id::text AS id, ${keyCols.map(cn => `"${cn}"`).join(',')} FROM ${entity}
                 WHERE tenant_id = $${kv.length + 1} AND (${conds.join(' OR ')})`,
                [...kv, TENANT]);
              const dbByKey = new Map();
              for (const rr of q.rows) {
                dbByKey.set(keyCols.map(cn => String(rr[cn])).join('\u0001'), rr.id);
              }
              for (const r of use) {
                const kk = keyCols.map(cn => String(r[cn])).join('\u0001');
                const dbId = dbByKey.get(kk);
                if (!dbId || dbId === String(r.id)) continue;
                ghostToReal.set(String(r.id), dbId);
                // 坑 125b：重指不再在这里执行——同批的子实体（route_step→route_revision）此刻
                // 还没 flush，DB 里查不到可改的子行，UPDATE 是空操作，子行随后带着幽灵 id 入表
                // （实测 c1cfebbd 悬空 1 行，全链第四轮才暴露）。只收集，flush 循环结束后统一执行。
                repointJobs.push({ entity, ghost: String(r.id), real: dbId });
                GHOST_REPOINT += 1;
              }
            }
          }
        }
      }
      // 坑 124f：索引必须用「库内真实 id」——被升级的行用公式 id 建索引，
      // 后续 resolveFk 命中后引用的就是不存在的幽灵行。
      for (const r of rows) indexCode(entity, ghostToReal.has(String(r.id)) ? { ...r, id: ghostToReal.get(String(r.id)) } : r);
    }
    // 坑 125b：整批 flush 完成后再执行幽灵重指——此时子行已全部入表，UPDATE 才真正命中
    for (const job of repointJobs) {
      for (const cf of (childFkByTarget.get(job.entity) || [])) {
        await client.query(
          `UPDATE ${cf.table} SET "${cf.col}" = $1 WHERE tenant_id = $2 AND "${cf.col}" = $3`,
          [job.real, TENANT, job.ghost]);
      }
      // 本批还没写入的 id_map 行（idRows 在后面统一插入）直接改内存值，避免先插幽灵再 UPDATE
      for (const ir of idRows) {
        if (ir[1] === job.entity && ir[4] === job.ghost) ir[4] = job.real;
      }
      await client.query(
        `UPDATE legacy.id_map SET new_uuid = $1 WHERE entity_table = $2 AND new_uuid = $3`,
        [job.real, job.entity, job.ghost]);
    }
    for (let i = 0; i < idRows.length; i += BATCH) {
      const ch = idRows.slice(i, i + BATCH);
      const vals = [], ph = ch.map(r => { const v = r.map(x => vals.push(x) && `$${vals.length}`); return `(${v.join(',')})`; }).join(',');
      await client.query(`INSERT INTO legacy.id_map (tenant_id,entity_table,legacy_kind,legacy_key,new_uuid,source_column) VALUES ${ph} ON CONFLICT DO NOTHING`, vals);
    }
    for (const [table, arr, cols] of [
      ['legacy.attribute', attrRows, 8],
      ['legacy.unmapped', unmRows, 5],
    ]) {
      for (let i = 0; i < arr.length; i += BATCH) {
        const ch = arr.slice(i, i + BATCH);
        const vals = [], ph = ch.map(r => { const v = r.slice(0, cols).map(x => vals.push(x) && `$${vals.length}`); return `(${v.join(',')})`; }).join(',');
        await client.query(`INSERT INTO ${table} (${table === 'legacy.attribute'
          ? 'tenant_id,entity_table,entity_id,source_table,source_column,attr_value,attr_type,grade'
          : 'tenant_id,source_table,legacy_key,reason,detail'}) VALUES ${ph} ON CONFLICT DO NOTHING`, vals);
      }
    }
    await client.query(`INSERT INTO legacy.load_log (tenant_id,source_table,phase,status,src_rows,entity_rows,attr_rows,detail)
      VALUES ($1,$2,'insert','ok',$3,$4,$5,$6)`,
      [TENANT, srcTable, n, [...entityRows.values()].reduce((a,b)=>a+b.length,0), attrRows.length, plan.mainTable || '']);
    await client.query('COMMIT');
    RECON_STATUS.set(srcTable, 'ok');
    stats.entityRows += [...entityRows.values()].reduce((a,b)=>a+b.length,0);
    stats.attrRows += attrRows.length; stats.unmapped += unmRows.length;
    console.log(`[ok] ${srcTable}: 源 ${n} / 实体 ${[...entityRows.values()].reduce((a,b)=>a+b.length,0)} / 旁表 ${attrRows.length} / 未映射 ${unmRows.length}`);
  } catch (e) {
    await client.query('ROLLBACK');
    // 坑 88：ROLLBACK 把本表事务里插入的锚点一起撤销了，但 `anchors` / `codeIndex` 是进程内缓存，
    // 不会跟着回滚 → 后续表继续拿到这些「已经不存在」的 uuid，写成幽灵引用。
    // 实测：`work_operation` 的 72 个锚点、`product_spec_revision` 的 16,347 个锚点，
    // 全都在被引用它们的表里 0 命中，而父表里也确实没有——就是这个缓存脏了。
    // 缓存只是去重加速，清掉最安全：下次会重新 INSERT（ON CONFLICT DO NOTHING），拿到真实 id。
    anchors.clear();
    codeIndex.clear();
    RECON_STATUS.set(srcTable, 'FAIL');
    // 坑 31：只打 message 看不到违反哪一行哪个值，detail 必须一起落日志
    console.error(`[FAIL] ${srcTable}: ${e.message} | detail=${e.detail || ''}${process.env.DBG_STACK ? '\n' + e.stack : ''}`);
    stats.skippedRows += n;
  }
}

// 坑 47：BEGIN 提前到读行阶段后，构建行阶段的异常（锚点/解析/类型转换）不再被内层 try 捕获，
// 会留下悬挂事务并把后续表拖垮。外层统一兜底：回滚 + 记 FAIL，保证"一张表失败不影响其它表"。
async function importTable(srcTable, plan) {
  try {
    await importTableInner(srcTable, plan);
  } catch (e) {
    try { if (!DRY) await client.query('ROLLBACK'); } catch { /* 无事务时 ROLLBACK 只是警告 */ }
    // 坑 88：同 importTableInner 的 catch，回滚后必须清缓存，否则后续表拿到幽灵 uuid
    anchors.clear();
    codeIndex.clear();
    RECON_STATUS.set(srcTable, 'FAIL');
    console.error(`[FAIL] ${srcTable}: ${e.message} | detail=${e.detail || ''} | stage=build`);
  }
}

(async () => {
  await client.connect();
  try {
    // 坑 36：生成列清单必须来自库内实际元数据，冻结契约没有该标记
    const gc = await client.query(`SELECT table_name, column_name FROM information_schema.columns
      WHERE table_schema='public' AND (is_generated='ALWAYS' OR generation_expression IS NOT NULL)`);
    for (const r of gc.rows) generatedCols.add(`${r.table_name}.${r.column_name}`);
    // 坑 73：ON CONFLICT (tenant_id, code) 要求目标表真有这条唯一约束。
    // 有些实体表虽然有 code 列，但唯一键是别的组合（如 shift_calendar 按 shift_code+business_date），
    // 硬写会报 "no unique or exclusion constraint matching"，整表回滚。启动时按库内实况建白名单。
    const uk = await client.query(`
      SELECT c.conrelid::regclass::text AS t,
             array_agg(a.attname::text ORDER BY a.attname::text) AS cols
      FROM pg_constraint c
      JOIN LATERAL unnest(c.conkey) k ON true
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k
      WHERE c.contype = 'u' AND c.connamespace = 'public'::regnamespace
      GROUP BY c.conrelid, c.conname`);
    for (const r of uk.rows) {
      const cs = r.cols || [];
      // 坑 124a：regclass::text 对保留字表名返回带引号的 `"position"`，而实体查找用裸名
      // `position` → 永远 miss → 该表拿不到 ON CONFLICT，撞键直接整表回滚（实测 position）。
      // 统一去掉引号再入表。
      const tname = String(r.t).replace(/"/g, '');
      // 坑 77：业务唯一键不一定叫 code（sales_order 是 order_no、route_revision 是 revision_no）。
      // 只要含 tenant_id、不含 id、且列数 2~3，就认为是可 upsert 的业务键。
      if (cs.includes('tenant_id') && !cs.includes('id') && cs.length >= 2 && cs.length <= 5) {
        if (!UQ_TENANT_CODE.has(tname)) UQ_TENANT_CODE.set(tname, cs);
      }
    }
    if (!DRY) await ensureSideTables();
    // 坑 148：契约增量列不在 161 模型快照里（如 0002 迁移加的 delivery.business_kind），
    // 模型驱动的 checkRules 拿不到枚举 → 老码值（0/1/2）原样写入撞 CHECK，整表回滚
    // （实测 xsfhdml 7,359 行全丢，只剩 [FAIL] 一行日志）。
    // 这里按库内真实 CHECK 补一层白名单，只认「单列 IN (...)」与
    // 「(col)::text = ANY ((ARRAY['a',...]))」两种枚举式约束，别的表达式一律不猜。
    const dbCols = new Set((await client.query(`
      SELECT table_name || '.' || column_name AS c
      FROM information_schema.columns WHERE table_schema='public'`)).rows.map(r => r.c));
    const cks = await client.query(`
      SELECT conrelid::regclass::text AS t, pg_get_constraintdef(oid) AS def
      FROM pg_constraint WHERE contype='c' AND connamespace='public'::regnamespace`);
    let dbEnumAdded = 0;
    for (const r of cks.rows) {
      const tname = String(r.t).replace(/"/g, '');
      const def = String(r.def);
      const mAny = def.match(/\((\w+)\)::text = ANY \(\(ARRAY\[([^\]]+)\]\)/);
      const mIn = def.match(/\b(\w+)\s+IN\s*\(([^)]*)\)/);
      const col = mAny ? mAny[1] : (mIn ? mIn[1] : null);
      const listSrc = mAny ? mAny[2] : (mIn ? mIn[2] : null);
      if (!col || !listSrc || !dbCols.has(`${tname}.${col}`)) continue;
      const vals = new Set([...listSrc.matchAll(/'([^']*)'/g)].map(x => x[1]));
      if (!vals.size || vals.size > 32) continue;   // 超过 32 个值的不是状态枚举，别当白名单
      const key = `${tname}.${col}`;
      const prev = checkRules.get(key);
      if (prev && prev.kind === 'enum') continue;   // 模型白名单优先，不覆盖
      checkRules.set(key, { kind: 'enum', values: vals });
      dbEnumAdded++;
    }
    if (dbEnumAdded) console.log(`库内 CHECK 补齐枚举白名单 ${dbEnumAdded} 列（模型快照未含）`);
    // 坑 98：site / tenant 是全库单例上下文节点（本项目只有 1 个站点、1 个租户），
    // 老库里它们是「公司/账套」这类非主数据字段。走 resolveFk 会按每个源表去造
    // `LEGACY_<源表>_..._site` 锚点 → site 表被灌进一堆假站点（实测已出现 1 条），
    // 而真正的 XIDE-01 反而没人用。这里直接查出现有行做直连，绝不再造。
    for (const [tbl, codeOf] of Object.entries({ site: 'XIDE-01', tenant: 'XIDE', legal_entity: null })) {
      try {
        const q = codeOf
          ? await client.query(`SELECT id::text AS id FROM ${tbl} WHERE code = $1 LIMIT 1`, [codeOf])
          : await client.query(`SELECT id::text AS id FROM ${tbl} ORDER BY created_at LIMIT 1`);
        if (q.rowCount) SINGLETON_FK.set(tbl, q.rows[0].id);
      } catch { /* 表不存在或列不匹配，跳过 */ }
    }
    if (SINGLETON_FK.size) console.log('单例直连:', Object.fromEntries(SINGLETON_FK));
    // 坑 2/3：导入会话关 FK 触发器，finally 必须恢复
    if (!DRY) await client.query('SET session_replication_role = replica');
    const list = TABLES.length ? TABLES : [...mapBySrc.keys()].filter(t => fs.existsSync(path.join(JSONL_DIR, `${t}.jsonl`)));
    for (const t of list) await importTable(t, buildPlan(t));
    console.log('\n=== 汇总 ===', JSON.stringify(stats));
    console.log('缺失非空列 TOP30:', [...missingCols.entries()].sort((a,b)=>b[1]-a[1]).slice(0,30));
    // 坑 85：契约补值命中次数（不是老数据，是迁移政策填的）——审计必看
    const fh = [...FILL_HITS.entries()].sort((a, b) => b[1] - a[1]);
    console.log('契约补值命中 TOP30:', fh.slice(0, 30));
    if (FH_CSV) {
      fs.writeFileSync(FH_CSV, '\ufeff' + ['规则,命中行次', ...fh.map(([k, v]) => `"${k}",${v}`)].join('\n') + '\n');
      console.log('契约补值台账', FH_CSV, fh.length, '条');
    }
    console.log('占位主数据', pendingPlaceholders.length, pendingPlaceholders.slice(0, 10));
    // 坑 127：码值映射表命中统计——这张表是「老码值语义」的唯一出口，命中多少必须看得见，
    // 否则改了映射表却不知道生效没生效，等于没有复盘。
    if (CODE_MAP_HITS.size) {
      console.log('码值映射命中:', [...CODE_MAP_HITS.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20));
      console.log('码值映射命中合计:', [...CODE_MAP_HITS.values()].reduce((a, b) => a + b, 0), '行次');
    } else if (CODE_MAP.size) {
      console.log('码值映射命中: 0（表里有规则但没有一行命中，检查 老表/目标列/老码值 是否写错）');
    }
    // 坑 130：默认值填充暴露面——这些行的状态不是从老数据来的，是契约 DEFAULT 兜的。
    if (DEFAULT_FILL.size) {
      const df = [...DEFAULT_FILL.entries()].sort((a, b) => b[1] - a[1]);
      const dfSum = df.reduce((a, [, v]) => a + v, 0);
      console.log('状态默认值填充合计:', dfSum, '行次（不是老数据的状态，是契约 DEFAULT）');
      console.log('状态默认值填充 TOP20:', df.slice(0, 20));
      if (DEFAULT_CSV) {
        fs.writeFileSync(DEFAULT_CSV, '\ufeff' + ['源表|实体.列=默认值,行次', ...df.map(([k, v]) => `"${k}",${v}`)].join('\n') + '\n');
        console.log('默认值填充台账', DEFAULT_CSV, df.length, '条');
      }
    }
    // 坑 115：这个计数原来叫「坑 68 锚点升级」，但它把两件事混成一件事了：
    //   ① 真的把占位锚点原地升级成真实数据（name=code 的 WHERE 命中）；
    //   ② 这一行上次已经写过，这次是幂等重写（同一 id 冲突 → UPDATE）。
    // 二者都表现为 "rowCount 有返回但 xmax<>0"，从 SQL 侧分不出来。
    // 数字本身不假，但**标签是假的**——看到 10,000 会误以为升级了 10,000 条锚点。
    // 改成中性口径，不再宣称是哪一种。
    if (ANCHOR_REUSED || PROMOTED) console.log('坑 86 锚点复用真实行:', ANCHOR_REUSED, '｜撞键改更新(锚点升级+幂等重写):', PROMOTED);
    // 坑 109/110/119：三类「没进库的行」必须显性报出来，否则又是假绿
    if (PAIR_HALF) console.log('配对只落一半而整对丢弃:', PAIR_HALF, '次（样例:', [...PAIR_HALF_NOTED].slice(0, 6).join(' , '), '）');
    if (GHOST_DROPPED.size) console.log('幽灵引用整行丢弃:', [...GHOST_DROPPED.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10));
    if (REJECT_STATS.size) console.log('数据库拒绝的行（逐行降级）:', [...REJECT_STATS.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10));
    if (GAP_CSV) {
      // 坑 24：CSV 必须可重跑覆盖，且只有真有缺口时才写，避免空结果抹掉上轮证据。
      const lines = ['老表,实体表,缺失列,出现次数'];
      for (const [src, byEntity] of gapBySrc) {
        for (const [entity, byCol] of byEntity) {
          for (const [col, n] of byCol) lines.push([src, entity, col, n].join(','));
        }
      }
      if (lines.length > 1) fs.writeFileSync(GAP_CSV, '\ufeff' + lines.join('\n') + '\n');
      console.log('逐表缺口 CSV', GAP_CSV, lines.length - 1, '行');
    }
    if (STATS_CSV) {
      // 坑 45：对账表必须带「状态」，否则失败表会被误读成「0 行承接」；
      // 缺列清单带出现次数，便于判断是"整表无来源"还是"个别行空值"。
      // 坑 48：必须带「锚点行数」。ensureAnchor 会为目标表插入占位主数据（uuid 确定、幂等），
      // 库内实有 = 本表写入 + 锚点，否则对账会误判成"多写了行"。
      // 坑 48：锚点行数不放在这里。锚点是全局共享的（同一张父表被多张源表引用只建一次），
      // 挂到每条映射上会被重复计数；正确做法见 --anchor-csv + 对账脚本的按实体表汇总。
      const lines = ['老表,实体表,状态,尝试行数,写入行数,缺列跳过行数,码值转旁表列次,缺列清单'];
      for (const [k, r] of RECON) {
        const [src, ent] = k.split('|');
        const miss = [...r.missing.entries()].sort((a, b) => b[1] - a[1])
          .map(([c, n]) => `${c}(${n})`).join(';');
        lines.push([src, ent, RECON_STATUS.get(src) || '?', r.attempted, r.written,
          r.missSkip, r.codeSkip, `"${miss}"`].join(','));
      }
      if (lines.length > 1) fs.writeFileSync(STATS_CSV, '\ufeff' + lines.join('\n') + '\n');
      console.log('逐表对账 CSV', STATS_CSV, lines.length - 1, '行');
    }
    if (ANCHOR_CSV) {
      // 占位主数据台账：每条都是"为满足外键而造出来的主数据"，业务必须逐条确认或替换为真实记录。
      // 这是 ⑥ 服务层上线前必须清零的清单，不能沉默。
      // 坑 60：必须回库核验「是否真的存在」。失败表的事务会连锚点一起回滚，
      // 仅凭内存登记会把"没落地的锚点"算成有，对账就永远对不上。
      const groups = new Map();
      for (const p of pendingPlaceholders) {
        if (!groups.has(p.table)) groups.set(p.table, []);
        groups.get(p.table).push(p);
      }
      const alive = new Set();
      if (!DRY) {
        for (const [tbl, list] of groups) {
          for (let i = 0; i < list.length; i += BATCH) {
            const ids = list.slice(i, i + BATCH).map(p => p.uuid);
            const r = await client.query(`SELECT id::text AS id FROM ${tbl} WHERE id = ANY($1::uuid[])`, [ids]);
            for (const x of r.rows) alive.add(x.id);
          }
        }
      }
      const lines = ['目标表,占位代码,UUID,来源,结果'];
      for (const p of pendingPlaceholders) {
        const ok = DRY ? true : alive.has(p.uuid);
        lines.push([p.table, `"${p.code}"`, p.uuid, p.reason, ok ? '已建' : '未落地'].join(','));
      }
      for (const f of anchorFailures) lines.push([f.table, `"${f.code}"`, '', 'anchor_insert_failed', `"建失败 ${f.reason}"`].join(','));
      if (lines.length > 1) fs.writeFileSync(ANCHOR_CSV, '\ufeff' + lines.join('\n') + '\n');
      const bad = anchorFailures.length + (DRY ? 0 : pendingPlaceholders.filter(p => !alive.has(p.uuid)).length);
      console.log('占位主数据台账', ANCHOR_CSV, lines.length - 1, '行（其中建失败/未落地', bad, '条）');
    }
    if (CONFLICT_CSV) {
      const lines = ['老表,实体表,唯一键,撞键组数,涉及行数,多余行数,样例'];
      for (const c of conflicts.sort((a, b) => b.extra - a.extra)) {
        lines.push([c.src, c.entity, c.cols, c.groups, c.rows, c.extra, `"${c.sample}"`].join(','));
      }
      fs.writeFileSync(CONFLICT_CSV, '\ufeff' + lines.join('\n') + '\n');
      console.log('唯一键冲突 CSV', CONFLICT_CSV, lines.length - 1, '行');
    }
    if (!DRY) {
      await client.query('SET session_replication_role = origin');
      const bad = await client.query(`SELECT conname, conrelid::regclass::text t FROM pg_constraint WHERE contype='f' AND NOT convalidated AND connamespace='public'::regnamespace`);
      console.log('未验证 FK', bad.rows.length, bad.rows.slice(0, 10));
    }
  } finally {
    // 坑 3：异常也必须恢复约束触发器
    try { await client.query('SET session_replication_role = origin'); } catch {}
    // 坑 66：行号已用值集合必须落盘，供下一个窗口续接，否则分窗跑会出现假撞键
    if (SEQ_STATE) {
      const out = {};
      for (const [k, set] of usedSeq) out[k] = [...set];
      fs.writeFileSync(SEQ_STATE, JSON.stringify(out));
    }
    await client.end();
  }
})().catch(e => { console.error('FATAL', e); process.exit(1); });
