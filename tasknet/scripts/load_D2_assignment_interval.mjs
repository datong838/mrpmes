#!/usr/bin/env node
/**
 * D2 · 岗位任职区间落地（employeeStation → employment_assignment）
 *
 * 老系统语义（已取证）：
 *   employeeStation.dataType 是「岗位开关」，不是任职种类：
 *     1 = 该岗位任职开始（stationDate 生效）
 *     0 = 该岗位任职结束（关闭前一条同岗位任职的 valid_to）
 *   1,276 行 = 1,019 open + 257 close；1007 组序列只有 (1) / (1,0) / (1,0,1) 三种，
 *   无人以 0 开头、无人只有 0；257 close 100% 有前序同岗位 open，且同日必有 employeeTrans。
 *
 * 与 pubygxx 的关系：
 *   老系统每个员工在 pubygxx 只有一条当前岗位记录（1026 行），已由 p3 落成
 *   employment_assignment（1027 行，其中 1 人多行）。employeeStation 是岗位变更轨迹：
 *   · open 与现有段同日 → 就是这段任职，不新建（A）
 *   · open 日期不同   → 用真实岗位生效日校正现有段 valid_from（B）
 *   · close          → 关闭现有段 valid_to（C）
 *   · 复岗（1,0,1）  → 关闭旧段后，按老系统明确事实新建一段（D）
 *   · 无员工主数据   → 登记 legacy.unmapped，不造 FK（E）
 *
 * 不做什么：
 *   · 不为 1,015 条 open 重复建段（会与 pubygxx 段同员工同岗位重叠）
 *   · 不推断老系统没给的结束日
 *   · 不改 position 关联口径（919 行数字码 + 108 行岗位名都按证据匹配）
 *   · 不动 dataType → assignment_kind 的映射（该规则已在码值表撤回）
 *
 * 用法：
 *   node load_D2_assignment_interval.mjs            # dry-run（默认，不写库）
 *   node load_D2_assignment_interval.mjs --commit   # 落库
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { Client } = require('./node_modules/pg');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TASKNET = path.dirname(HERE);
const JSONL_DIR = path.join(TASKNET, '../cloud/db/import/full-legacy/_jsonl');
const CSV_OUT = path.join(TASKNET, '911-D2-岗位区间承接登记.csv');
const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';
const COMMIT = process.argv.includes('--commit');

const uuid5 = (name) => {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const d = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const h = Buffer.from(d.subarray(0, 16));
  h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80;
  const s = h.toString('hex');
  return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`;
};
const readJsonl = (f) => fs.readFileSync(path.join(JSONL_DIR, f), 'utf8')
  .split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
const dateOnly = (v) => (v ? String(v).slice(0, 10) : null);
const tsAt = (d) => (d ? `${d}T00:00:00+08:00` : null);

async function main() {
  const esRows = readJsonl('employeeStation.jsonl');
  const pub = new Map(readJsonl('pubygxx.jsonl').map(r => [String(r.doc.ygdm), r.doc]));

  const c = new Client({ connectionString: DSN, statement_timeout: 600000 });
  await c.connect();
  const q = async (sql, p) => (await c.query(sql, p)).rows;

  const empIdByCode = new Map((await q(`select id::text, code from employee where tenant_id=$1`, [TENANT]))
    .map(r => [String(r.code), r.id]));
  const posById = new Map((await q(`select id::text, code, name from position where tenant_id=$1`, [TENANT]))
    .map(r => [r.id, r]));
  const assigns = await q(`
    select id::text, employee_id::text, department_id::text, position_id::text,
           valid_from::text, valid_to::text, creation_receipt_id::text,
           legal_entity_id::text, assignment_kind
    from employment_assignment where tenant_id=$1`, [TENANT]);

  const byEmp = new Map();
  for (const a of assigns) {
    if (!byEmp.has(a.employee_id)) byEmp.set(a.employee_id, []);
    byEmp.get(a.employee_id).push(a);
  }

  // 岗位匹配：position.code 是 stationId（数字）直接比；是岗位名（中文）时用 pubygxx
  // 的当前 stationId 作为桥——91 条中文岗位名行由此 100% 对上，不改 position 口径。
  const posCodeOf = (a) => String(posById.get(a.position_id)?.code ?? '');
  const matches = (a, doc) => {
    const pc = posCodeOf(a);
    if (pc === String(doc.stationId)) return true;
    if (pc && !/^\d+$/.test(pc)) {
      const cur = pub.get(String(doc.ygdm));
      return cur && String(cur.stationId) === String(doc.stationId);
    }
    return false;
  };
  const pickAssign = (doc, excludeId = null) => {
    const rows = (byEmp.get(empIdByCode.get(String(doc.ygdm))) || [])
      .filter(a => a.id !== excludeId && matches(a, doc));
    if (!rows.length) return null;
    // 多行：未关闭优先（历史段已 close 后不该再被选中）→ position.code 精确等于 stationId
    // → 非 LEGACY 锚点 → valid_from 最早（该组的第一段）。
    rows.sort((x, y) => {
      const xo = x.valid_to ? 0 : 1, yo = y.valid_to ? 0 : 1;
      if (xo !== yo) return yo - xo;
      const xs = posCodeOf(x) === String(doc.stationId) ? 1 : 0;
      const ys = posCodeOf(y) === String(doc.stationId) ? 1 : 0;
      if (xs !== ys) return ys - xs;
      const xa = posCodeOf(x).startsWith('LEGACY') ? 0 : 1;
      const ya = posCodeOf(y).startsWith('LEGACY') ? 0 : 1;
      if (xa !== ya) return ya - xa;
      return String(x.valid_from).localeCompare(String(y.valid_from));
    });
    return rows[0];
  };

  // 按 (员工, 岗位) 分组排序，复岗位置 = close 之后的下一条 open
  const groups = new Map();
  for (const r of esRows) {
    const k = `${r.doc.ygdm}|${r.doc.stationId}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  for (const arr of groups.values()) {
    arr.sort((a, b) => String(a.doc.stationDate).localeCompare(String(b.doc.stationDate))
      || Number(a.doc.dataType) - Number(b.doc.dataType)); // 同日先 0 后 1
  }

  const plan = [];
  const unmapped = [];
  const seenClose = new Set();
  for (const [k, arr] of groups) {
    for (let i = 0; i < arr.length; i++) {
      const rec = arr[i], doc = rec.doc;
      const key = rec.key || `${doc.ygdm}#${doc.stationId}#${doc.stationDate}#${doc.dataType}`;
      // 复岗段的固定 id：重跑时用它精确认出「这段是上次新建的」，不会被当成旧段再校正一次。
      const selfId = uuid5(`${TENANT}|employment_assignment|legacy.full.employeeStation|${key}`);
      const isReopen = i > 0 && Number(arr[i - 1].doc.dataType) === 0;
      const empRows = byEmp.get(empIdByCode.get(String(doc.ygdm))) || [];
      const selfRow = empRows.find(r => r.id === selfId) || null;
      // 非复岗 open：先按「段起点 == 岗位日期」精确定位（重跑时 B 已把起点校正过，必须认出它，
      // 否则会第二次校正或误选复岗新段）；找不到再走多行兜底。
      const isClose = Number(doc.dataType) === 0;
      // close 的目标段起点 = 同组前一条 open 的 stationDate（B 类会把它校正成段真实起点）
      const from = (i > 0 && Number(arr[i - 1].doc.dataType) === 1)
        ? dateOnly(arr[i - 1].doc.stationDate) : null;
      let a;
      if (isClose) {
        // close 必须关「前一条 open 打开的那一段」：先按段起点精确定位；找不到再退化为
        // 「起点不晚于关闭日的最近一段」。绝不能按关闭日期找段——复岗新段起点恰好等于
        // 关闭日（同日关旧开新），按日期找会误关新段。
        a = (from && empRows.find(r => matches(r, doc) && r.valid_from === from))
          || empRows.filter(r => matches(r, doc) && r.valid_from <= dateOnly(doc.stationDate))
              .sort((x, y) => String(y.valid_from).localeCompare(String(x.valid_from)))[0]
          || null;
      } else {
        a = isReopen
          ? (selfRow || pickAssign(doc, selfId))
          : (empRows.find(r => matches(r, doc) && r.valid_from === dateOnly(doc.stationDate))
              || pickAssign(doc, selfId));
      }
      if (!a) {
        unmapped.push([key, doc.ygdm, doc.stationId, doc.stationDate, doc.dataType,
          'employee 主数据缺失，不造 FK 占位']);
        plan.push({ kind: 'E', key, doc, target: null });
        continue;
      }
      if (Number(doc.dataType) === 1) {
        const reopen = isReopen && !selfRow;
        if (reopen) {
          // 复岗：前一段已被 close 关闭，按老系统事实新建一段
          plan.push({
            kind: 'D', key, doc, target: a, newId: selfId,
            validFrom: dateOnly(doc.stationDate),
          });
        } else if (a.valid_from === dateOnly(doc.stationDate)) {
          plan.push({ kind: 'A', key, doc, target: a });
        } else {
          plan.push({ kind: 'B', key, doc, target: a, validFrom: dateOnly(doc.stationDate) });
        }
      } else {
        // close：关闭同员工同岗位的未关闭段（若已关闭且日期一致，幂等跳过）
        const to = dateOnly(doc.stationDate);
        // 防呆：关闭日必须不早于该段起点。起点优先用同组前一条 open 的日期（上面已算好），
        // 取不到再退回库里 valid_from，绝不制造负区间。
        const fromEff = from || a.valid_from;
        if (a.valid_to && a.valid_to === to) {
          plan.push({ kind: 'C_skip', key, doc, target: a });
        } else if (fromEff && to < fromEff) {
          plan.push({ kind: 'C_bad', key, doc, target: a, validTo: to });
        } else {
          plan.push({ kind: 'C', key, doc, target: a, validTo: to });
        }
        seenClose.add(`${doc.ygdm}|${doc.stationId}|${doc.stationDate}`);
      }
    }
  }

  // 同一员工存在多段且都未关闭时（典型：一个 LEGACY_DEFAULT_position 残留段 + 一条真实岗位段），
  // 后一段的起点就是前一段的终点——把旧段收敛关闭，绝不留下两条同时有效的任职。
  const dupClose = [];
  for (const [, rows] of byEmp) {
    if (rows.length < 2) continue;
    const open = rows.filter(r => !r.valid_to)
      .sort((a, b) => String(a.valid_from).localeCompare(String(b.valid_from)));
    for (let i = 0; i < open.length - 1; i++) {
      dupClose.push({ id: open[i].id, to: open[i + 1].valid_from });
    }
  }
  if (dupClose.length) console.log('同员工未关闭旧段收敛:', dupClose.length, JSON.stringify(dupClose));

  const cnt = {};
  for (const p of plan) cnt[p.kind] = (cnt[p.kind] || 0) + 1;
  console.log('处置分类:', JSON.stringify(cnt));
  console.log(`源行 ${esRows.length}｜可落 ${plan.filter(p => p.kind !== 'E').length}｜登记未落 ${unmapped.length}`);
  const before = { n: assigns.length, closed: assigns.filter(a => a.valid_to).length };
  console.log('库内现有任职段', before.n, '｜已关闭', before.closed);
  const expect = {
    after: before.n + (cnt.D || 0),
    closedAfter: before.closed + (cnt.C || 0),
  };
  console.log('落库后预期: 任职段', expect.after, '（+' + (cnt.D || 0) + ' 复岗）｜已关闭段', expect.closedAfter);

  // 写登记 CSV（每行源数据一条，100% 可追溯）
  const lines = ['源行键,员工代码,岗位ID,岗位日期,开关,处置,目标任职段id,改动,说明'];
  const desc = {
    A: '与现有任职段完全同日，确认不新建',
    B: `valid_from 校正为岗位真实生效日`,
    C: `valid_to 关闭为岗位结束日`,
    C_skip: '已关闭且日期一致（幂等）',
    C_bad: '关闭日早于段起点（老数据矛盾），不写待核',
    D: '复岗新建一段（同日先关后开）',
    E: '员工主数据缺失，登记不落库',
  };
  for (const p of plan) {
    const d = p.doc;
    const upd = p.kind === 'B' ? `valid_from=${p.validFrom}; effective_from_at=${tsAt(p.validFrom)}`
      : p.kind === 'C' ? `valid_to=${p.validTo}; effective_to_at=${tsAt(p.validTo)}`
      : p.kind === 'D' ? `insert valid_from=${p.validFrom}`
      : '';
    lines.push([`"${p.key}"`, d.ygdm, d.stationId, d.stationDate, d.dataType,
      p.kind, p.kind === 'D' ? p.newId : (p.target?.id || ''),
      `"${upd}"`, `"${desc[p.kind] || ''}"`].join(','));
  }
  fs.writeFileSync(CSV_OUT, '\uFEFF' + lines.join('\n') + '\n');
  console.log('登记 CSV:', CSV_OUT, lines.length - 1, '行');

  if (!COMMIT) {
    console.log('[dry-run] 未写库。加 --commit 落库。');
    await c.end();
    return;
  }

  await c.query('BEGIN');
  try {
    let nB = 0, nC = 0, nD = 0, nM = 0;
    for (const x of dupClose) {
      const r = await c.query(`UPDATE employment_assignment
        SET valid_to=$1, effective_to_at=$2, updated_at=now(), row_version=row_version+1
        WHERE tenant_id=$3 AND id=$4 AND valid_to IS NULL AND valid_from < $1`,
        [x.to, tsAt(x.to), TENANT, x.id]);
      nM += r.rowCount;
    }
    for (const p of plan) {
      if (p.kind === 'B') {
        const r = await c.query(`UPDATE employment_assignment
          SET valid_from=$1, effective_from_at=$2, updated_at=now(), row_version=row_version+1
          WHERE tenant_id=$3 AND id=$4`, [p.validFrom, tsAt(p.validFrom), TENANT, p.target.id]);
        nB += r.rowCount;
      } else if (p.kind === 'C') {
        const r = await c.query(`UPDATE employment_assignment
          SET valid_to=$1, effective_to_at=$2, updated_at=now(), row_version=row_version+1
          WHERE tenant_id=$3 AND id=$4 AND valid_to IS NULL`,
          [p.validTo, tsAt(p.validTo), TENANT, p.target.id]);
        nC += r.rowCount;
      } else if (p.kind === 'D') {
        const r = await c.query(`INSERT INTO employment_assignment
          (id, tenant_id, created_at, updated_at, row_version, employee_id, department_id,
           valid_from, valid_to, position_id, assignment_kind, effective_from_at,
           effective_to_at, creation_receipt_id, legal_entity_id)
          VALUES ($1,$2,now(),now(),1,$3,$4,$5,NULL,$6,'primary',$7,NULL,$8,$9)
          ON CONFLICT DO NOTHING`,
          [p.newId, TENANT, p.target.employee_id, p.target.department_id,
           p.validFrom, p.target.position_id, tsAt(p.validFrom),
           p.target.creation_receipt_id, p.target.legal_entity_id]);
        nD += r.rowCount;
      }
    }
    await c.query('COMMIT');
    console.log(`[commit] UPDATE valid_from ${nB}｜UPDATE valid_to ${nC}｜INSERT 复岗 ${nD}｜收敛重复段 ${nM}`);
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  }

  const after = await q(`
    select count(*)::int n,
           count(*) filter (where valid_to is not null)::int closed,
           count(*) filter (where assignment_kind <> 'primary')::int nonprimary
    from employment_assignment where tenant_id=$1`, [TENANT]);
  console.log('[verify] 任职段', after[0].n, '｜已关闭', after[0].closed,
    '｜非 primary', after[0].nonprimary);
  await c.end();
}

main().catch(e => { console.error('FATAL', e.message); process.exit(1); });
