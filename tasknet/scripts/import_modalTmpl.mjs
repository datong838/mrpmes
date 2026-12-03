#!/usr/bin/env node
/**
 * T6 · modalTmpl 53 条导入 label_template_revision
 *
 * 用法（在 cloud/server 目录下跑，借它的 node_modules）：
 *   node ../../tasknet/scripts/import_modalTmpl.mjs --dry-run
 *   node ../../tasknet/scripts/import_modalTmpl.mjs --commit        # 默认目标 = $DATABASE_URL
 *   node ../../tasknet/scripts/import_modalTmpl.mjs --dump 19 out.bin
 *
 * 口径见 tasknet/T6-modalTmpl落地口径.md：
 *   layout        = { format:'cell-tap2000', opaque:true, encoding:'base64', prefix_bytes:40,
 *                     magic:'tap.2000', bytes, sha256, payload }
 *   data_contract = { legacy: { lblId, lblName, dataSql, assDataSql, qaFlag } }
 *   code = LBL-<n>（负 lblId → LBL-N<abs>）
 * 幂等：ON CONFLICT (tenant_id, code, revision_no) DO UPDATE
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const BIN_DIR = path.join(ROOT, 'docs/system/旭德MES客户端解析/符号业务解析释义/modalTmpl');
const CSV_PATH = path.join(ROOT, 'docs/dbmodule/旭德MES解析/线上数据/数据/lblSetDetails.csv');
const MAGIC_OFFSET = 40; // 实测 53/53 命中；回执文档写的 32 是错的
const MAGIC = 'tap.2000';

// ---- 最小 RFC4180 CSV 解析（支持引号内换行/双引号转义）----
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false;
      } else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c === '\r') { /* skip */ }
    else field += c;
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

function codeOf(lblId) {
  return lblId < 0 ? `LBL-N${Math.abs(lblId)}` : `LBL-${lblId}`;
}

function loadTemplates() {
  const csvText = fs.readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '');
  const rows = parseCsv(csvText);
  const header = rows[0];
  const idx = Object.fromEntries(header.map((h, i) => [h.trim(), i]));
  const byId = new Map();
  for (const r of rows.slice(1)) {
    if (r.length < header.length) continue;
    const lblId = Number(r[idx.lblId]);
    if (!Number.isFinite(lblId)) continue;
    byId.set(lblId, {
      lblId,
      lblName: r[idx.lblName] ?? '',
      dataSql: r[idx.dataSql] ?? '',
      assDataSql: r[idx.assDataSql] ?? '',
      qaFlag: (r[idx.qaFlag] ?? '').trim() === '' ? null : Number(r[idx.qaFlag]),
    });
  }
  return byId;
}

function buildRows() {
  const meta = loadTemplates();
  const files = fs.readdirSync(BIN_DIR).filter((f) => /^modalTmpl_-?\d+\.bin$/.test(f));
  const out = [];
  for (const f of files) {
    const lblId = Number(f.replace(/^modalTmpl_/, '').replace(/\.bin$/, ''));
    const buf = fs.readFileSync(path.join(BIN_DIR, f));
    const magicOk = buf.slice(MAGIC_OFFSET, MAGIC_OFFSET + MAGIC.length).toString('latin1') === MAGIC;
    if (!magicOk) throw new Error(`${f}: 魔数不在 offset ${MAGIC_OFFSET}，拒绝导入`);
    const m = meta.get(lblId) ?? { lblId, lblName: `lblId=${lblId}`, dataSql: '', assDataSql: '', qaFlag: null };
    out.push({
      code: codeOf(lblId),
      revisionNo: 1,
      name: m.lblName,
      dataContract: { legacy: m },
      layout: {
        format: 'cell-tap2000',
        opaque: true,
        encoding: 'base64',
        prefix_bytes: MAGIC_OFFSET,
        magic: MAGIC,
        bytes: buf.length,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        payload: buf.toString('base64'),
      },
      _src: { file: f, buf },
    });
  }
  out.sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }));
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const dry = argv.includes('--dry-run') || (!argv.includes('--commit') && argv[0] !== '--dump');

  if (argv[0] === '--dump') {
    const id = Number(argv[1]);
    const dest = argv[2] ?? `modalTmpl_${id}.bin`;
    const buf = fs.readFileSync(path.join(BIN_DIR, `modalTmpl_${id}.bin`));
    fs.writeFileSync(dest, buf);
    console.log(`dump ${id} → ${dest} (${buf.length} bytes)`);
    return;
  }

  const rows = buildRows();
  const total = rows.reduce((s, r) => s + r.layout.bytes, 0);
  console.log(`模板数: ${rows.length} | 总字节: ${total} | base64 后约 ${Math.round(total * 4 / 3 / 1024)}KB`);
  console.log(`样例: ${rows[0].code} ${rows[0].name} ${rows[0].layout.bytes}B sha=${rows[0].layout.sha256.slice(0, 12)}…`);
  const noSql = rows.filter((r) => !r.dataContract.legacy.dataSql);
  console.log(`dataSql 为空: ${noSql.map((r) => r.code).join(', ') || '无'}`);

  if (dry) {
    console.log('DRY-RUN：未写库。加 --commit 执行导入。');
    return;
  }

  const { default: pg } = await import('pg');
  const url = process.env.DATABASE_URL;
  const tenant = process.env.TENANT_ID;
  if (!url || !tenant) throw new Error('需要 DATABASE_URL 与 TENANT_ID 环境变量');
  const pool = new pg.Pool({ connectionString: url });
  const sql = `
    insert into label_template_revision
      (id, tenant_id, code, revision_no, name, document_revision_id, data_contract, layout, status)
    values (gen_random_uuid(), $1, $2, $3, $4, null, $5::jsonb, $6::jsonb, 'draft')
    on conflict (tenant_id, code, revision_no) do update
      set name = excluded.name,
          data_contract = excluded.data_contract,
          layout = excluded.layout,
          updated_at = now(),
          row_version = label_template_revision.row_version + 1`;
  let n = 0;
  try {
    for (const r of rows) {
      await pool.query(sql, [tenant, r.code, r.revisionNo, r.name, JSON.stringify(r.dataContract), JSON.stringify(r.layout)]);
      n++;
    }
    const chk = await pool.query(
      `select count(*)::int c, sum((layout->>'bytes')::int)::int b from label_template_revision where tenant_id=$1 and code like 'LBL-%'`,
      [tenant],
    );
    console.log(`已写入 ${n} 行 | 库内 LBL-% 共 ${chk.rows[0].c} 行 / ${chk.rows[0].b} 字节`);
  } finally {
    await pool.end();
  }
}

main().catch((e) => { console.error('FAIL:', e.message); process.exit(1); });
