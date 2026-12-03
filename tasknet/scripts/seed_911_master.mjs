#!/usr/bin/env node
// 阶段⑤ 主数据前置预置器（Pre-seed）
//
// 解决的问题：911 契约的主数据链是「必须已存在」的（tenant → site / user_account /
// legal_entity / uom → 全部业务表），而老系统没有对应概念或没被导出，导致
// load_911 每遇到一个外键就造一个占位锚点，最终 703 张表的 created_by、437 列的
// *_uom_id 全部悬空。
//
// 设计铁律（与 load_911.mjs 的 ensureAnchor 严格同构）：
//   id = uuid5(TENANT + '|' + 表名 + '|anchor|' + code)
// 这样 load_911 后续解析同一个 code 时：
//   resolveFk 内存未命中 → ensureAnchor(code) → 算出同一个 id
//   → INSERT … ON CONFLICT DO NOTHING 静默跳过 → 返回的 id 仍指向本脚本预置的真实行
// 等效于「命中」，且 load_911.mjs 一行都不用改。
//
// code 的取法（必须与 resolveFk 的 anchorCode 一致；ISOLATE_FK 默认关闭时 anchorCode = String(rawValue)）：
//   site           老系统无站点概念 → code = 'LEGACY_DEFAULT_site'（吃默认锚点）
//   legal_entity   老系统无映射     → code = 'LEGACY_DEFAULT_legal_entity'
//   user_account   老表 makePerson 存工号 → code = 工号
//   uom            老表 jldw 存单位文本 → code = 单位原文
//
// 用法：
//   DATABASE_URL='postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe' \
//   node tasknet/scripts/seed_911_master.mjs [--dry-run] [--only uom,user_account]
//
// 幂等：全部 ON CONFLICT DO NOTHING，可反复跑。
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
const JSONL_DIR = path.join(ROOT, 'cloud/db/import/full-legacy/_jsonl');

const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const arg = (f, d = '') => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const DRY = has('--dry-run');
const ONLY = new Set(arg('--only', 'tenant,site,user_account,legal_entity,uom,business_subject,approval_instance,command_receipt').split(',').map(s => s.trim()));

function uuid5(name) {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const s = b.toString('hex');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}
// 与 load_911.ensureAnchor 完全一致的锚点 id 规则
const anchorId = (table, code) => uuid5(`${TENANT}|${table}|anchor|${code}`);

// ---------- 单位量纲分类 ----------
// 契约 uom.dimension 是封闭枚举（mass/length/count/volume/time/energy），没有 area。
// 老数据里的「平方米」只能归 length，在 name 保留原字面，不篡改。
const DIM_RULES = [
  ['mass', ['kg', 'KG', 'Kg', 'g', 'G', 't', 'T', '吨', '斤', '克', '千克', '公斤']],
  ['length', ['米', 'm', 'M', '厘米', 'cm', '毫米', 'mm', '平方米']],
  ['volume', ['升', 'L', 'l', '毫升', 'ml']],
  ['time', ['天', '小时', '分钟', '秒']],
  ['energy', ['度', '千瓦时', 'kWh']],
];
const dimOf = (u) => {
  for (const [dim, list] of DIM_RULES) if (list.includes(u)) return dim;
  return 'count';
};
const SCALE = { mass: 3, length: 3, volume: 3, time: 0, energy: 3, count: 0 };

// ---------- JSONL 流式读 ----------
async function readJsonl(file, fn) {
  const rl = readline.createInterface({ input: fs.createReadStream(path.join(JSONL_DIR, file), 'utf8'), crlfDelay: Infinity });
  for await (const line of rl) {
    const s = line.trim();
    if (!s) continue;
    let d;
    try { d = JSON.parse(s); } catch { continue; }
    if (d.doc) d = d.doc;
    if (d._source && String(d._source).endsWith('#structure')) continue;
    if (d.row_count !== undefined && d.columns && d.empty !== undefined) continue; // 结构描述行
    await fn(d);
  }
}

async function main() {
  const client = new Client({ connectionString: DSN });
  await client.connect();
  console.log(`DB   = ${DSN}`);
  console.log(`TENANT = ${TENANT}`);
  console.log(`模式 = ${DRY ? 'DRY-RUN（不写）' : '实写'}\n`);

  const report = [];
  const ins = async (table, row, label) => {
    const cols = Object.keys(row);
    const vals = [];
    const ph = cols.map((c, i) => { vals.push(row[c]); return `$${i + 1}`; }).join(',');
    const sql = `INSERT INTO "${table}" (${cols.map(c => `"${c}"`).join(',')}) VALUES (${ph}) ON CONFLICT DO NOTHING`;
    if (DRY) return 0;
    const r = await client.query(sql, vals);
    return r.rowCount;
  };

  try {
    await client.query('BEGIN');

    // ---------- 1. tenant ----------
    if (ONLY.has('tenant')) {
      const n = await ins('tenant', {
        id: TENANT, code: 'XIDE', name: '张家港旭德铝制品有限公司',
        timezone: 'Asia/Shanghai', status: 'active',
      });
      report.push(['tenant', 1, n]);
    }

    // ---------- 2. site（单站点，全租户共用）----------
    // id 取 LEGACY_DEFAULT_site 锚点，使已入库的 site_id 引用自动闭合
    if (ONLY.has('site')) {
      const n = await ins('site', {
        id: anchorId('site', 'LEGACY_DEFAULT_site'), tenant_id: TENANT,
        code: 'XIDE-01', name: '旭德铝制品', timezone: 'Asia/Shanghai', status: 'active',
      });
      report.push(['site', 1, n]);
    }

    // ---------- 3. user_account ----------
    // 3a 兜底系统账号：703 张表的 created_by 在没有源字段时会落到这个 code
    const sysUserCode = 'LEGACY_DEFAULT_user_account';
    const sysUserId = anchorId('user_account', sysUserCode);
    if (ONLY.has('user_account')) {
      const n0 = await ins('user_account', {
        id: sysUserId, tenant_id: TENANT,
        login_name: sysUserCode, display_name: '系统迁移账号', identity_subject: sysUserCode,
        status: 'active',
      });
      // 3b 真实操作员：sys_czy（435 条），code 用工号，与老表 makePerson 同格式
      let ok = 0;
      const seen = new Set();
      await readJsonl('sys_czy.jsonl', async (d) => {
        const w = String(d.workerid ?? '').trim();
        const nm = String(d.usename ?? '').trim();
        if (!w || seen.has(w)) return;
        seen.add(w);
        const stop = String(d.stopFlag ?? '').trim();
        ok += await ins('user_account', {
          id: anchorId('user_account', w), tenant_id: TENANT,
          login_name: w, display_name: nm || w, identity_subject: w,
          status: stop === '1' ? 'disabled' : 'active',
        });
      });
      report.push(['user_account', 1 + seen.size, 1 + ok]);
    }

    // ---------- 3c. D1 无计划入库的历史豁免凭证 ----------
    // clrkdml 4610 单中 575 单的明细 clrkdnr 没有任何采购单号（cgdh），
    // 契约 goods_receipt CHECK 要求 unplanned 必须挂 exception_permission_id。
    // 老系统没有逐单审批链：按迁移口径建 1 条共享豁免凭证覆盖全部历史 unplanned 单，
    // 既不造 575 张假审批，也不把无采购来源的单据伪装成 planned。
    if (ONLY.has('business_subject')) {
      const subjId = anchorId('business_subject', 'LEGACY_MIGRATION_unplanned_receipt');
      const n = await ins('business_subject', {
        id: subjId, tenant_id: TENANT, row_version: 1,
        subject_kind: 'legacy_anchor', object_id: sysUserId,
      });
      report.push(['business_subject', 1, n]);
    }
    if (ONLY.has('approval_instance')) {
      const n = await ins('approval_instance', {
        id: anchorId('approval_instance', 'LEGACY_MIGRATION_unplanned_receipt'),
        tenant_id: TENANT,
        requester_id: sysUserId,
        workflow_code: 'LEGACY_MIGRATION_unplanned_receipt',
        workflow_version: 0,
        status: 'approved',
        subject_id: anchorId('business_subject', 'LEGACY_MIGRATION_unplanned_receipt'),
        // ck3：command_code 与 payload_digest 必须同为空或同非空，这里都留空
      });
      report.push(['approval_instance', 1, n]);
    }
    // ---------- 3d. 入库单逐单命令凭证（坑 139）----------
    // goods_receipt 有 UNIQUE(tenant_id, command_receipt_id)。老系统没有 command_receipt
    // 概念，通用补值会把 4610 张入库单全部指向同一个 LEGACY_DEFAULT_command_receipt，
    // ON CONFLICT 后只剩 1 行（2026-12-03 全量重建实测 receipts=1，D1 假绿）。
    // 按新系统语义：每张入库单是一次已完成的收货命令的结果，凭证按真实单号逐单派生；
    // command_code 明确标注 LEGACY_MIGRATION，不冒充老系统真有命令链。
    if (ONLY.has('command_receipt')) {
      let n = 0;
      await readJsonl('clrkdml.jsonl', async (d) => {
        const rkdh = String(d?.rkdh ?? '').trim();
        if (!rkdh) return;
        n += await ins('command_receipt', {
          id: anchorId('command_receipt', `GOODS_RECEIPT:${rkdh}`),
          tenant_id: TENANT,
          created_at: new Date().toISOString(),
          row_version: 1,
          command_code: `LEGACY_MIGRATION:goods_receipt:${rkdh}`,
          idempotency_key: `LEGACY:clrkdml:${rkdh}`,
          payload_digest: crypto.createHash('sha256').update(`clrkdml|${rkdh}`).digest('hex'),
          actor_id: sysUserId,
          outcome: 'completed',
        });
      });
      report.push(['command_receipt', 4610, n]);
    }

    // ---------- 4. legal_entity ----------
    // 源：pubzcdw（注册单位，1 行）＝ 公司自身信息
    if (ONLY.has('legal_entity')) {
      let le = null;
      await readJsonl('pubzcdw.jsonl', async (d) => { if (!le) le = d; });
      const nm = String(le?.dwmc ?? '张家港旭德铝制品有限公司').trim();
      const n = await ins('legal_entity', {
        id: anchorId('legal_entity', 'LEGACY_DEFAULT_legal_entity'),
        tenant_id: TENANT,
        created_at: new Date().toISOString(),
        created_by: sysUserId,
        version: 1, status: 'active',
        code: 'XIDE', name: nm,
        functional_currency: 'CNY',
      });
      report.push(['legal_entity', 1, n]);
    }

    // ---------- 5. uom ----------
    // 源：pubclxx.jldw（4,926 行，49 种真实单位文本）
    if (ONLY.has('uom')) {
      const units = new Map(); // 原文 → 出现次数
      await readJsonl('pubclxx.jsonl', async (d) => {
        const v = d.jldw;
        if (v === null || v === undefined) return;
        const s = String(v).trim();
        if (!s) return;
        units.set(s, (units.get(s) || 0) + 1);
      });
      let ok = 0;
      for (const [u] of units) {
        const dim = dimOf(u);
        ok += await ins('uom', {
          id: anchorId('uom', u), tenant_id: TENANT,
          code: u, name: u, dimension: dim, scale_digits: SCALE[dim],
        });
      }
      report.push(['uom', units.size, ok]);
    }

    // ---------- 报告 ----------
    console.log('表'.padEnd(16), '计划', '实际写入');
    let tot = 0, wrote = 0;
    for (const [t, plan, w] of report) {
      console.log(String(t).padEnd(16), String(plan).padStart(5), String(w).padStart(8));
      tot += plan; wrote += w;
    }
    console.log(String('合计').padEnd(16), String(tot).padStart(5), String(wrote).padStart(8));

    if (DRY) { await client.query('ROLLBACK'); console.log('\n已回滚（dry-run）'); }
    else { await client.query('COMMIT'); console.log('\n已提交'); }
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch {}
    console.error('\n失败，已回滚：', e.code || '', e.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();
