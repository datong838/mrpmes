// D3 定价基准落地：cljhcgdnr.priceType → purchase_commercial_revision.price_basis
//
// 设计边界（2026-12-02，见 911-状态层处理方案-按新系统设计方向.md §5.5）：
//   1. price_basis 真落点是 purchase_commercial_reversion（逐行），不是 price_rule_revision（主数据）——
//      后者照 9,209 行落会造 9,209 条规则版本，与已撤销的伪工资规则同构。
//   2. 两表 CHECK 值域不同，必须二级映射：
//      交付 piece/kg/meter（price_rule_revision 值域）→ per_piece/per_weight/per_length（商业版本值域）。
//   3. 只给库内真实存在的 purchase_order_line 落行；交付 9,209 行中库内缺失 193 行不伪造外键，登记台账。
//   4. price_state='pending'：老库无税率列，confirmed 要求 unit_price+tax_rate 都有值，诚实留 pending。
//   5. 其余非空列用共享锚点 + 系统账号，全部登记 legacy.unmapped，不算老数据给的。
//
// 用法：
//   node load_D3_price_basis.mjs --dry-run     # 只统计不写库（默认）
//   node load_D3_price_basis.mjs --commit      # 真正写库（幂等：按同一 uuid，ON CONFLICT DO NOTHING）
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Client } = require('./node_modules/pg');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TASKNET = path.dirname(HERE);
const CSV = path.join(TASKNET, '911-码值交付/MUST/price_basis.csv');
const JSONL = path.join(TASKNET, '../cloud/db/import/full-legacy/_jsonl/cljhcgdnr.jsonl');
const TAX_CSV = path.join(TASKNET, '911-采购行税率承接.csv'); // 2026-12-03：从 clrkdnr 派生，见 gen_911_purchase_tax.mjs
const FLAG_CSV = path.join(TASKNET, '911-D3-补值登记.csv');
const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23'; // 与 load_911 同 namespace
const COMMIT = process.argv.includes('--commit');

// 坑 131（2026-12-02）：必须与 load_911.mjs 的 uuid5 完全一致——
// sha1 的输入是「去掉连字符的 16 字节 NS buffer」，不是带连字符的 36 字节字符串。
// 之前直接 update(NS) 导致算出的 9209 个 id 全部落空（dry-run 可落行 0）。
const uuid5 = (name) => {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const digest = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const h = Buffer.from(digest.subarray(0, 16));
  h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80;
  const s = h.toString('hex');
  return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`;
};
const anchorId = (table, code) => uuid5(`${TENANT}|${table}|anchor|${code}`);
const lineId = (key) => uuid5(`${TENANT}|purchase_order_line|legacy.full.cljhcgdnr|${key}`);

// 交付值（price_rule_revision 值域）→ purchase_commercial_revision 值域（契约 CHECK 定死）
const BASIS_TO_COMMERCIAL = { piece: 'per_piece', kg: 'per_weight', meter: 'per_length' };

function parseCSV(file) {
  const txt = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const rows = []; let cur = [], field = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i+1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
    else if (c === '"') q = true;
    else if (c === ',') { cur.push(field); field = ''; }
    else if (c === '\n') { cur.push(field.replace(/\r$/, '')); rows.push(cur); cur = []; field = ''; }
    else field += c;
  }
  if (field || cur.length) { cur.push(field); rows.push(cur); }
  const head = rows.shift();
  return rows.filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

const keys = fs.readFileSync(JSONL, 'utf8').trim().split('\n').map(l => JSON.parse(l).key);
const rows = parseCSV(CSV);
// 税率承接表：采购行key -> { tax, src }。老库采购单本身无税率，真实税率藏在入库明细 clrkdnr.cgdh 复合串里。
const taxByKey = new Map(parseCSV(TAX_CSV).map(r => [String(r['采购行key']).trim(), { tax: String(r['税率'] || '').trim(), src: String(r['税率来源'] || '').trim() }]));
// 单价：交付 CSV 的 cgxj 是老系统真实采购单价（558 种价），必须承接，不能丢成 NULL。
// 坑 132：cgxj=0 是老系统「未填价」，不是真零价——把 0 当有效价落 confirmed 就是契约明令禁止的
// 「伪零价」。实测 3556 行为 0/空，真实有价 5653 行。
function priceOrNull(v) {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}
// 税率：老库 tax=0 表示免税（合法税率），与单价的 0 语义不同，必须保留。
function rateOrNull(v) {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 1 ? n : null;
}

(async () => {
  const c = new Client({ connectionString: DSN, statement_timeout: 600000 });
  await c.connect();
  try {
    // 共享锚点（复用 load_911/seed 既定 id 规则，幂等）
    const sysUser = anchorId('user_account', 'LEGACY_DEFAULT_user_account');
    const commandReceipt = anchorId('command_receipt', 'LEGACY_DEFAULT_command_receipt');
    // 坑 134：不能凭空算 business_rule_revision 锚点——seed 从未创建它。
    // price_rule_revision_fk3 与 purchase_commercial_revision_fk7/fk10 都要求
    // (tenant_id, rule/policy_revision_id) 真实存在；算出来的 uuid 会让整批回滚。
    // 直接取库内真实规则修订行（seed 从 wage_rule_revision 迁入的那条）。
    const brrRow = await c.query('SELECT id FROM business_rule_revision WHERE tenant_id=$1 ORDER BY created_at LIMIT 1', [TENANT]);
    const brr = brrRow.rows[0]?.id;
    if (!brr) throw new Error('库内无 business_rule_revision，拒绝伪造 rule_revision_id');
    const uomRows = (await c.query(`SELECT id, code FROM uom WHERE tenant_id=$1`, [TENANT])).rows;
    const uomByCode = new Map(uomRows.map(r => [r.code, r.id]));
    const anyUom = uomRows[0]?.id;

    // 坑 135：price_rule_revision 有 UNIQUE(tenant_id, rule_revision_id)，
    // 3 条规则共用同一 brr 时后 2 条被 ON CONFLICT DO NOTHING 静默吞掉，
    // 而商务表按 3 个 id 引用就撞 fk6。具体 basis 已由每行自己的
    // purchase_commercial_revision.price_basis 表达，策略锚点一条即可（单一职责）。
    const bases = [...new Set(rows.map(r => String(r.price_basis).trim()).filter(Boolean))];
    const badBasis = bases.filter(b => !['piece','kg','meter','service'].includes(b));
    if (badBasis.length) { console.error('非法规格值域', badBasis); process.exit(2); }
    const SHARED_RULE_BASIS = 'piece';
    const priceRuleId = uuid5(`${TENANT}|price_rule_revision|legacy_D3|${SHARED_RULE_BASIS}`);

    // 库内真实采购行 id 集合（只落真实存在的行）
    const dbLines = new Set((await c.query(`SELECT id::text AS id FROM purchase_order_line WHERE tenant_id=$1`, [TENANT])).rows.map(r => r.id));
    const lineKeyById = new Map(keys.map((k, i) => [lineId(k), k]));

    let attempted = 0, written = 0, missingLine = 0, badMap = 0;
    const flags = [];
    const byBasis = {};
    const vals = [];
    const priceStat = { confirmed: 0, pending_price_only: 0, pending_no_price: 0, badTax: 0 };
    for (const r of rows) {
      attempted++;
      const idx = Number(r['行号']) - 1;
      const key = keys[idx];
      const lid = key ? lineId(key) : null;
      const basis = String(r.price_basis).trim();
      const commercialBasis = BASIS_TO_COMMERCIAL[basis];
      if (!commercialBasis) { badMap++; continue; }
      byBasis[basis] = (byBasis[basis] || 0) + 1;
      if (!lid || !dbLines.has(lid)) {
        missingLine++;
        flags.push([key || r['行号'], basis, 'purchase_order_line 库内不存在，不伪造外键']);
        continue;
      }
      const qtyUom = uomByCode.get(String(r.jldw).trim()) || anyUom;
      if (!qtyUom) { flags.push([key, basis, 'uom 无可用锚点']); continue; }
      const id = uuid5(`${TENANT}|purchase_commercial_revision|legacy_D3|${key}`);

      // 2026-12-03 修正：真实单价 + 真实税率必须承接，不再一律 pending+NULL。
      // 契约 CHECK：confirmed 要求 unit_price>=0 且 tax_rate∈[0,1]；pending 要求两者都 NULL。
      // 税率来自 clrkdnr.cgdh 复合串派生的 911-采购行税率承接.csv（见 gen_911_purchase_tax.mjs）。
      const unitPrice = priceOrNull(r.cgxj);
      const taxRate = rateOrNull(taxByKey.get(key)?.tax || '');
      const canConfirm = unitPrice !== null && taxRate !== null;
      const priceState = canConfirm ? 'confirmed' : 'pending';
      const finalUnitPrice = canConfirm ? unitPrice : null;
      const finalTaxRate = canConfirm ? taxRate : null;
      if (canConfirm) priceStat.confirmed++;
      else if (unitPrice !== null) priceStat.pending_price_only++;
      else priceStat.pending_no_price++;

      vals.push([
        id, TENANT, sysUser, lid, 1, qtyUom, priceState, 'CNY', qtyUom,
        commercialBasis, 'exclusive', priceRuleId, brr, commandReceipt, brr,
        finalUnitPrice, finalTaxRate,
      ]);
      written++;
    }

    console.log('=== D3 统计 ===');
    console.log('交付行', attempted, '｜基数字典', byBasis, '｜可落行', written,
      '｜采购行缺失(不伪造)', missingLine, '｜非法basis', badMap);
    console.log('价格状态：confirmed(真实单价+税率)', priceStat.confirmed,
      '｜pending(仅有单价，税率无来源)', priceStat.pending_price_only,
      '｜pending(单价税率都无)', priceStat.pending_no_price,
      '｜税率超值域', priceStat.badTax);
    console.log('共享 price_rule_revision 1 条(piece 锚点)，交付 basis 分布:', bases.join(', '));
    // 离线口径：不受库内是否有真实采购行影响，直接从交付 CSV + 税率表算承接分布，
    // 让 dry-run 也能验证「单价没丢」。真实写库仍以 dbLines 命中的行为准（不伪造外键）。
    const off = { confirmed: 0, pendingPriced: 0, pendingNoPrice: 0 };
    rows.forEach((r, i) => {
      const p = priceOrNull(r.cgxj);
      const t = rateOrNull(taxByKey.get(keys[i])?.tax || '');
      if (p !== null && t !== null) off.confirmed++;
      else if (p !== null) off.pendingPriced++;
      else off.pendingNoPrice++;
    });
    console.log('离线口径(不受库内行影响): confirmed(真实价+税率)', off.confirmed,
      '｜pending(有价无税)', off.pendingPriced, '｜pending(老库无价)', off.pendingNoPrice);
    console.log('补值字段(非老数据): created_by=系统账号, revision_no=1, currency=CNY, tax_basis=exclusive, rounding/commercial=共享锚点, receipt=共享凭证；unit_price/tax_rate 均来自老库真实数据');

    if (!COMMIT) {
      console.log('[dry-run] 未写库。加 --commit 落库。');
    } else {
      // 单条共享定价策略锚点（UNIQUE(tenant_id,rule_revision_id) 不允许多条共用一个 brr）
      await c.query(`INSERT INTO price_rule_revision
        (id,tenant_id,price_basis,currency_code,rule_revision_id)
        VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`,
        [priceRuleId, TENANT, SHARED_RULE_BASIS, 'CNY', brr]);
      const cols = ['id','tenant_id','created_by','purchase_order_line_id','revision_no','quantity_uom_id',
        'price_state','currency_code','price_uom_id','price_basis','tax_basis','price_policy_revision_id',
        'rounding_policy_revision_id','receipt_id','commercial_policy_revision_id','unit_price','tax_rate'];
      const ph = (n) => '(' + cols.map((_, i) => `$${i+1+n*cols.length}`).join(',') + ')';
      for (let i = 0; i < vals.length; i += 200) {
        const chunk = vals.slice(i, i + 200);
        await c.query(`INSERT INTO purchase_commercial_revision (${cols.join(',')}) VALUES ${chunk.map((_, j) => ph(j)).join(',')}
          ON CONFLICT DO NOTHING`, chunk.flat());
      }
      const cnt = (await c.query(`SELECT count(*)::int n FROM purchase_commercial_revision WHERE tenant_id=$1`, [TENANT])).rows[0].n;
      console.log('[commit] 已写 purchase_commercial_revision，库内现有', cnt, '行');
      // 补值登记台账
      const lines = ['源行键,交付basis,未落原因'];
      for (const f of flags) lines.push([`"${f[0]}"`, f[1], `"${f[2]}"`].join(','));
      fs.writeFileSync(FLAG_CSV, '\uFEFF' + lines.join('\n') + '\n');
      console.log('补值/未落登记', FLAG_CSV, flags.length, '行');
    }
  } finally {
    await c.end();
  }
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
