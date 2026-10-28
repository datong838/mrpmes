// notice:fake
var useCallback = (f) => f;
var useRef = () => ({ current: null });
function useState(init) {
  const hooks = globalThis.__noticeHooks, i = globalThis.__noticeIndex++;
  if (!(i in hooks)) hooks[i] = typeof init === "function" ? init() : init;
  return [hooks[i], (v) => hooks[i] = typeof v === "function" ? v(hooks[i]) : v];
}
var useLayoutEffect = (f) => globalThis.__noticeEffects.push(f);
var fake_default = { createElement: (type, props, ...children) => ({ type, props: props || {}, children }) };

// docs/产品视觉交互设计/交互原型/src/shared/WorkspaceSession.jsx
var useWorkspaceState = (key, init) => {
  const slots = globalThis.__noticeSlots;
  if (!slots.has(key)) slots.set(key, typeof init === "function" ? init() : init);
  return [slots.get(key), (v) => slots.set(key, typeof v === "function" ? v(slots.get(key)) : v)];
};

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/PayrollSettlementFxGuidedWorkspace.jsx
import { publicationView as publicationView3 } from "/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u4EA4\u4E92\u539F\u578B/src/domains/payrollSettlement/publicationCase.mjs";

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationPresentationCommit.mjs
var presentationCAS = (expected, next4) => (current) => current === expected ? next4 : current;
function preserveLatePresentation(current, expected, next4) {
  if (!Array.isArray(current) || !next4 || typeof next4.caseId !== "string") throw Error("\u665A\u5230\u72B6\u6001\u987B\u5B9E\u9645\u8FD4\u56DE\u7684\u539F\u4EFB\u52A1DTO");
  const previous = current.find((item2) => item2.caseId === next4.caseId);
  if (previous && BigInt(previous.dto.generation) > BigInt(next4.generation)) return current;
  const item = { caseId: next4.caseId, expectedGeneration: expected?.generation ?? null, dto: next4, meaning: "late_original_task_state_not_current_owner", doesNotGrantWrite: true };
  return [...current.filter((x) => x.caseId !== next4.caseId), item];
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/usePresentationCommit.mjs
function usePresentationCommit(key, expected, setNative, getCurrent) {
  const [late, setLate] = useWorkspaceState(key + ".late-presentations.1", () => []);
  function commit(next4) {
    if (!next4) return true;
    if (typeof getCurrent !== "function") {
      setLate((list) => preserveLatePresentation(list, expected, next4));
      return false;
    }
    setNative(presentationCAS(expected, next4));
    const adopted = getCurrent() === next4;
    if (!adopted) setLate((list) => preserveLatePresentation(list, expected, next4));
    return adopted;
  }
  return { commit, late, setLate };
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/LatePresentationResults.jsx
function LatePresentationResults({ current, getCurrent, setNative, late, setLate, view, lookup, original, busy = false }) {
  const [record, setRecord] = useState(null), [notice, setNotice] = useState("");
  function readable(dto) {
    try {
      return dto && view(dto).kind === "readable";
    } catch {
      return false;
    }
  }
  function sameContext(dto) {
    return getCurrent?.() === current && readable(current) && (!current.actorId || current.actorId === dto.actorId) && (!current.source?.tenantId || current.source.tenantId === dto.source?.tenantId);
  }
  function candidate(item) {
    const now = getCurrent?.();
    return now?.caseId === item.caseId ? now : item.dto;
  }
  const visible = late.filter((item) => sameContext(item.dto) && readable(candidate(item)));
  function inspect(item, key) {
    setNotice("");
    setRecord(null);
    try {
      const before = candidate(item);
      if (!sameContext(before) || !readable(before)) throw Error("\u5F53\u524D\u539F\u7ED3\u679C\u8BFB\u53D6\u6761\u4EF6\u4E0D\u8DB3\uFF0C\u5148\u8FD4\u56DE\u83B7\u6743\u539F\u4EFB\u52A1\u6838\u5BF9\u3002");
      const next4 = lookup(before, key);
      if (getCurrent?.() === before) setNative(presentationCAS(before, next4));
      setLate((list) => preserveLatePresentation(list, before, next4));
      const body = original(next4, key, false);
      setRecord({ dto: next4, body });
      setNotice("\u5DF2\u6309\u539F\u4EFB\u52A1\u539F\u952E\u8BFB\u53D6\uFF1B\u6CA1\u6709\u518D\u529E\u7406\uFF0C\u4E5F\u6CA1\u6709\u66FF\u6362\u5F53\u524D\u65B0\u4EFB\u52A1\u3002");
    } catch (e) {
      setNotice(e.message);
    }
  }
  if (!visible.length) return null;
  return /* @__PURE__ */ fake_default.createElement("section", { className: "surface", "aria-label": "\u539F\u4EFB\u52A1\u665A\u5230\u72B6\u6001\u4E0E\u56DE\u6267" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u539F\u4EFB\u52A1\u665A\u5230\u72B6\u6001\u5DF2\u4FDD\u7559"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4EFB\u52A1\u6CA1\u6709\u88AB\u65E7\u56DE\u8C03\u8986\u76D6\u3002\u8FD9\u91CC\u4EC5\u6309\u539F\u4EFB\u52A1\u539F\u952E\u6838\u5B9E\uFF0C\u4E0D\u80FD\u636E\u56DE\u5199\u88AB\u62D2\u5224\u65AD\u4E1A\u52A1\u672A\u529E\u7406\u6216\u91CD\u65B0\u63D0\u4EA4\u3002"), visible.map((item) => /* @__PURE__ */ fake_default.createElement("article", { key: item.caseId }, /* @__PURE__ */ fake_default.createElement("h3", null, "\u53E6\u4E00\u539F\u4EFB\u52A1\u7684\u53D7\u63A7\u56DE\u6267"), item.dto.attempts.length ? item.dto.attempts.map((a, i) => /* @__PURE__ */ fake_default.createElement("button", { className: "button", key: a.key, disabled: busy, onClick: () => inspect(item, a.key) }, "\u67E5\u8BE2\u539F\u4EFB\u52A1\u7B2C", i + 1, "\u6B21\u539F\u56DE\u6267")) : /* @__PURE__ */ fake_default.createElement("p", null, "\u8BE5\u539F\u72B6\u6001\u5C1A\u672A\u5E26\u53EF\u67E5\u8BE2\u7684\u5C1D\u8BD5\u952E\uFF1B\u539F\u4E0A\u4E0B\u6587\u5DF2\u4FDD\u7559\uFF0C\u5F53\u524D\u4EFB\u52A1\u672A\u56DE\u9000\u3002"))), notice && /* @__PURE__ */ fake_default.createElement("p", { role: "status" }, notice), record && sameContext(record.dto) && readable(record.dto) && /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u665A\u5230\u539F\u4EFB\u52A1\u53D7\u63A7\u539F\u7ED3\u679C" }, JSON.stringify(record.body, null, 2)));
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/PublicationNoticeAwarePanel.jsx
import * as m from "/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u4EA4\u4E92\u539F\u578B/src/domains/payrollSettlement/publicationCase.mjs";

// docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollCaseSources.mjs
var id = (n) => "19100000-0000-4000-8000-" + String(n).padStart(12, "0");
var tenant = id(1);

// docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollExact.mjs
var canonical = (v) => Array.isArray(v) ? "[" + v.map(canonical).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}" : JSON.stringify(v);
var freeze = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze);
    Object.freeze(v);
  }
  return v;
};
async function digest(v) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical(v))))].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function decimal(value, scale = 4) {
  if (![4, 6].includes(scale) || typeof value !== "string" || !new RegExp("^-?(?:0|[1-9][0-9]{0," + (19 - scale) + "})(?:\\.[0-9]{1," + scale + "})?$").test(value)) throw Error("\u987B\u6709\u754C\u539F\u7CBE\u5EA6\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0D\u63A5\u53D7number\u6216NaN");
  const negative = value.startsWith("-"), [whole, fraction = ""] = (negative ? value.slice(1) : value).split(".");
  const n = BigInt(whole) * 10n ** BigInt(scale) + BigInt(fraction.padEnd(scale, "0"));
  if (n > 99999999999999999999n) throw Error("numeric(20,scale)\u8D85\u754C");
  return negative ? -n : n;
}
function amount(n, scale = 4) {
  if (typeof n !== "bigint" || n > 99999999999999999999n || n < -99999999999999999999n) throw Error("\u91D1\u989D\u6216\u539F\u91CF\u8D85\u754C\uFF0C\u4E0D\u622A\u65AD");
  const a = n < 0n ? -n : n, b = 10n ** BigInt(scale);
  return (n < 0n ? "-" : "") + String(a / b) + "." + String(a % b).padStart(scale, "0");
}
function halfUp(n, d) {
  if (typeof n !== "bigint" || typeof d !== "bigint" || d <= 0n) throw Error("\u56FA\u5B9A\u820D\u5165\u5206\u6BCD\u987B\u6B63\u6570");
  const a = n < 0n ? -n : n;
  return (n < 0n ? -1n : 1n) * ((a + d / 2n) / d);
}
function sharePool(pool, weights) {
  if (pool < 0n || !weights.length || weights.some((x) => typeof x !== "bigint" || x < 0n)) throw Error("\u672C\u5730\u5171\u4EAB\u653F\u7B56\u53EA\u5904\u7406\u975E\u8D1F\u6C60\u53CA\u5B8C\u6574\u5177\u540D\u6743\u91CD");
  const total = weights.reduce((a, b) => a + b, 0n);
  if (total <= 0n) throw Error("\u672A\u77E5\u6216\u96F6\u6743\u91CD\u4E0D\u80FD\u9ED8\u8BA4\u5747\u644A");
  const allocated = weights.map((w) => pool * w / total), tail = pool - allocated.reduce((a, b) => a + b, 0n);
  return { allocated, tail, tailRecipient: weights.length - 1 };
}
function componentTotals(lines, expectedCurrency = null) {
  const ids = /* @__PURE__ */ new Set(), groups = /* @__PURE__ */ new Set();
  let raw = 0n, net = 0n;
  for (const l of lines) {
    const n = decimal(l.amount);
    if (!["add", "subtract", "not_net"].includes(l.netEffect) || !["signed", "nonnegative"].includes(l.amountConvention)) throw Error("\u7EC4\u4EF6\u51C0\u6548\u529B\u6216\u7B26\u53F7\u7EA6\u5B9A\u672A\u6838\u5B9A");
    if (l.amountConvention === "nonnegative" && n < 0n) throw Error("nonnegative\u7EC4\u4EF6\u62D2\u7EDD\u8D1F\u8F93\u5165");
    if (l.id) {
      if (ids.has(l.id)) throw Error("\u91CD\u590D\u5B9E\u9645line\u8EAB\u4EFD");
      ids.add(l.id);
    }
    if (l.employeeId && l.componentCode) {
      const k = l.employeeId + ":" + l.componentCode;
      if (groups.has(k)) throw Error("\u540Crun\u5458\u5DE5\u7EC4\u4EF6\u91CD\u590D");
      groups.add(k);
    }
    if (expectedCurrency && l.currencyCode && l.currencyCode !== expectedCurrency) throw Error("\u6DF7\u5E01\u5206\u9879\u4E0D\u80FD\u76F4\u63A5\u6C47\u603B");
    raw += n;
    net += l.netEffect === "not_net" ? 0n : l.netEffect === "subtract" ? -n : n;
  }
  return { itemTotal: amount(raw), projectedNet: amount(net) };
}
function assertSharedConservation(pool, allocations, residual) {
  if (decimal(pool) !== allocations.reduce((n, v) => n + decimal(v), 0n) + decimal(residual)) throw Error("\u5171\u4EAB\u539F\u6C60\u4E0E\u8D21\u732E/\u5C3E\u5DEE\u4E0D\u5B88\u6052\uFF0C\u4E0D\u80FD\u91CD\u590D\u8BA1\u5C3E\u5DEE");
}
function assertUniqueRows(rows, keys, label) {
  const seen = /* @__PURE__ */ new Set();
  for (const row of rows) {
    if (keys.some((k) => typeof row[k] !== "string" || !row[k])) throw Error(label + "\u7F3A\u5B8C\u6574\u539F\u8EAB\u4EFD");
    const key = canonical(keys.map((k) => row[k]));
    if (seen.has(key)) throw Error(label + "\u91CD\u590D\u539F\u6765\u6E90\u8EAB\u4EFD");
    seen.add(key);
  }
}

// docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleModel.js
function dateOnly(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m2, d] = v.split("-").map(Number);
  if (y < 1 || m2 < 1 || m2 > 12 || d < 1 || d > 31) return false;
  const t = /* @__PURE__ */ new Date(0);
  t.setUTCFullYear(y, m2 - 1, d);
  t.setUTCHours(0, 0, 0, 0);
  return t.getUTCFullYear() === y && t.getUTCMonth() === m2 - 1 && t.getUTCDate() === d;
}
function instant(v) {
  if (typeof v !== "string") return null;
  const m2 = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/.exec(v);
  if (!m2 || !dateOnly(m2[1]) || +m2[2] > 23 || +m2[3] > 59 || +m2[4] > 59) return null;
  const zone = m2[6], h = zone === "Z" ? 0 : +zone.slice(1, 3), mi = zone === "Z" ? 0 : +zone.slice(4, 6);
  if (h > 23 || mi > 59) return null;
  const t = /* @__PURE__ */ new Date(m2[1] + "T" + m2[2] + ":" + m2[3] + ":" + m2[4] + "Z");
  const offset = BigInt((h * 60 + mi) * (zone[0] === "-" ? -1 : 1)) * 60000000n;
  return BigInt(t.getTime()) * 1000n + BigInt((m2[5] || "").padEnd(6, "0")) - offset;
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollCase.mjs
var payrollIdentity = Object.freeze({ commandCode: "payroll.calculateDraft", unitKey: "UNIT515-e6a720a0534a45eec78a90bf", actionVariantKey: "AV458-5bfe7d4f5b44bfc77cd8" });
var vault = /* @__PURE__ */ new Map();
var version = "p1902-payroll.3";
var clone = (v) => structuredClone(v);
function frame(input) {
  const s = freeze(clone(input)), v = vault.get(s?.caseId);
  if (!v || s.modelVersion !== version || v.head !== canonical(s)) throw Error("\u5DE5\u8D44\u5B8C\u6574\u79C1\u6709\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u5F52\u6863\u8865\u7B7E");
  return { s, v };
}
function access(s) {
  if (!s.permissions.read || !s.online || s.purpose !== "payroll") throw Error("\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u6761\u4EF6\u4E0D\u542B\u5185\u90E8\u5DE5\u8D44\u8349\u7B97");
}
function ownsPayrollCase(s) {
  try {
    frame(s);
    return true;
  } catch {
    return false;
  }
}
function evaluate(s) {
  const f = s.source, issues = [], lines = [];
  for (const [rows, keys, label] of [[f.labor, ["tenant_id", "id"], "labor_anchor"], [f.laborData, ["tenant_id", "id", "created_at"], "labor_payload"], [f.attendance, ["tenant_id", "id"], "attendance_anchor"], [f.attendanceData, ["tenant_id", "id", "created_at"], "attendance_payload"], [f.wageRules, ["tenant_id", "id"], "wage_rule"]]) assertUniqueRows(rows, keys, label);
  const components = Object.fromEntries(f.components.map((c) => [c.component_code, c]));
  for (const c of f.components) {
    const rule = f.wageRules.find((r) => r.id === c.ruleRevisionId && r.tenant_id === f.tenantId && r.currency_code === f.currencyCode);
    if (!rule) throw Error("\u7F3A\u5F53\u524D\u5B8C\u6574\u539F\u5DE5\u8D44\u89C4\u5219\u6B63\u6587");
    if (!["kg", "piece", "hour", "attendance"].includes(rule.basis) || !["individual", "shared", "leader"].includes(rule.allocation_mode)) throw Error("\u5DE5\u8D44\u89C4\u5219\u539Ftyped\u679A\u4E3E\u4E0D\u7B26\uFF0Ccodec\u4E0D\u80FD\u5192\u539F\u5217\u503C");
    if (c.component_code === "HOURS" && rule.rate !== f.policy.hourRate || c.component_code === "PIECE" && rule.rate !== f.policy.pieceRate) throw Error("\u56FA\u5B9A\u7B97\u6CD5\u53C2\u6570\u4E0E\u539F\u5DE5\u8D44\u89C4\u5219\u6B63\u6587\u4E0D\u7B26");
  }
  function line(employeeId, code) {
    let l = lines.find((x) => x.employeeId === employeeId && x.componentCode === code);
    if (!l) {
      const c = components[code];
      if (!c) throw Error("\u7F3A\u56FA\u5B9A\u7EC4\u4EF6\u4FEE\u8BA2");
      l = { employeeId, componentCode: code, componentRevisionId: c.id, ruleRevisionId: c.ruleRevisionId, netEffect: c.net_effect, amountConvention: c.amount_convention, contributions: [], nonSourceAdjustments: [], unknown: false };
      lines.push(l);
    }
    return l;
  }
  for (const b of f.adjustments) line(b.employeeId, b.componentCode).nonSourceAdjustments.push({ basisId: b.id, reasonCode: b.reasonCode, amount: b.amount, body: clone(b) });
  const valid = [];
  for (const anchor of f.labor) {
    const d = s.missingLaborIds.includes(anchor.id) ? null : f.laborData.find((d2) => d2.id === anchor.id && d2.created_at === anchor.created_at);
    const report = f.reports.find((r) => r.id === anchor.report_id && r.tenant_id === f.tenantId), code = report?.kind === "piece" ? "PIECE" : "HOURS", l = line(anchor.employee_id, code);
    if (!d || !report || !report.known) {
      l.unknown = true;
      issues.push({ kind: "incomplete", role: "labor_anchor_and_partition_payload", employeeId: anchor.employee_id, anchorId: anchor.id });
      continue;
    }
    for (const k of ["id", "tenant_id", "created_at", "report_id", "employee_id", "starts_at"]) if (d[k] !== anchor[k]) throw Error("\u52B3\u52A8\u951A\u548C\u6708\u8F7D\u8377\u5B8C\u6574\u539F\u8EAB\u4EFD\u4E0D\u7B26");
    if (d.tenant_id !== f.tenantId || instant(d.starts_at) === null || instant(d.ends_at) === null || instant(d.starts_at) >= instant(d.ends_at)) throw Error("\u52B3\u52A8\u539F\u65F6\u7A97\u4E0D\u7B26");
    const minutes = decimal(d.actual_minutes, 6), allocated = decimal(d.allocated_minutes, 6);
    if (minutes < 0n || allocated < 0n || allocated > minutes || minutes * 60n > instant(d.ends_at) - instant(d.starts_at)) throw Error("\u5B9E\u9645/\u5206\u644A\u5206\u949F\u6216\u539F\u65F6\u6BB5\u4E0D\u5B88\u6052");
    const historical = f.historicalAssignments.find((a) => a.employeeId === d.employee_id);
    if (!historical || !historical.complete || s.missingAssignmentEmployees.includes(d.employee_id) || !historical.segments.some((a) => a.legalEntityId === f.legalEntityId && instant(d.starts_at) >= instant(a.from) && (a.to === null || instant(d.ends_at) <= instant(a.to)))) {
      l.unknown = true;
      issues.push({ kind: "incomplete", role: "historical_assignment_frame", employeeId: d.employee_id });
      continue;
    }
    valid.push({ anchor, d, report, l });
  }
  for (const anchor of f.attendance) {
    const d = f.attendanceData.find((d2) => d2.id === anchor.id && d2.created_at === anchor.created_at && d2.source_key === anchor.source_key && d2.tenant_id === anchor.tenant_id);
    if (!d) throw Error("\u8003\u52E4\u951A\u548C\u6708\u8F7D\u8377\u539Fcreated_at/source_key\u7F3A\u5931");
    decimal(d.present_minutes, 6);
    decimal(d.overtime_minutes, 6);
  }
  const shared = valid.filter((x) => x.d.shared_group_code !== null);
  if (shared.some((x) => x.d.shared_group_code !== f.policy.groupCode)) throw Error("\u672C\u5730\u7B97\u6CD5\u6CA1\u6709\u8BE5\u5171\u4EAB\u7EC4\u7684\u5B8C\u6574\u653F\u7B56");
  const ordered = f.policy.sharedOrder.map((eid) => shared.filter((x) => x.d.employee_id === eid));
  let sharedResult = null;
  if (f.policy.sharedGroupApplicability === "not_applicable_fixed_only") {
    if (shared.length || f.labor.length || f.policy.sharedOrder.length || f.components.some((c) => c.component_code !== "FIXED")) throw Error("\u975E\u9002\u7528\u5171\u4EAB\u7EC4\u5FC5\u987B\u6709\u56FA\u5B9A\u9879\u9650\u5B9A\u653F\u7B56\uFF0C\u4E0D\u628A\u7F3A\u7EC4\u5F530");
  } else if (ordered.some((a) => a.length !== 1)) {
    for (const eid of f.policy.sharedOrder) line(eid, "HOURS").unknown = true;
    issues.push({ kind: "incomplete", role: "complete_shared_group" });
  } else {
    const rows = ordered.map((a) => a[0]), weights = rows.map((x) => decimal(x.d.allocated_minutes, 6)), groupMinutes = decimal(f.policy.groupMinutes, 6);
    if (weights.reduce((a, b) => a + b, 0n) !== groupMinutes || rows.some((x) => decimal(x.d.actual_minutes, 6) !== groupMinutes)) throw Error("\u5171\u4EAB\u7EC4\u539F\u91CF/\u5B8C\u6574\u5206\u914D\u4E0D\u5B88\u6052\uFF0C\u4E0D\u80FD\u53E0\u52A0\u91CD\u590Dactual_minutes");
    const pool = halfUp(decimal(f.policy.hourRate) * groupMinutes, 60000000n), allocation = sharePool(pool, weights);
    rows.forEach((x, i) => x.l.contributions.push({ kind: "labor", originId: x.anchor.id, createdAt: x.anchor.created_at, amount: amount(allocation.allocated[i]), groupCode: f.policy.groupCode }));
    if (allocation.tail !== 0n) {
      const recipient = f.policy.sharedOrder[allocation.tailRecipient];
      line(recipient, "HOURS").nonSourceAdjustments.push({ basisId: f.policy.roundingPolicyRevisionId, reasonCode: "approved_rounding_residual", amount: amount(allocation.tail), body: { groupCode: f.policy.groupCode, poolAmount: amount(pool), weights: weights.map(String), sourceIds: rows.map((x) => x.anchor.id), truncated: allocation.allocated.map((n) => amount(n)), residual: amount(allocation.tail), recipient, roundingPolicyRevisionId: f.policy.roundingPolicyRevisionId, localOnly: true, formalApprovalIssued: false } });
    }
    sharedResult = { pool: amount(pool), contributions: allocation.allocated.map((n) => amount(n)), residual: amount(allocation.tail), recipient: f.policy.sharedOrder[allocation.tailRecipient] };
    assertSharedConservation(sharedResult.pool, sharedResult.contributions, sharedResult.residual);
  }
  for (const x of valid.filter((x2) => x2.d.shared_group_code === null)) {
    const units = x.report.kind === "piece" ? halfUp(decimal(x.report.pieceQuantity, 6) * decimal(f.policy.pieceRate), 1000000n) : halfUp(decimal(x.d.allocated_minutes, 6) * decimal(f.policy.hourRate), 60000000n);
    x.l.contributions.push({ kind: "labor", originId: x.anchor.id, createdAt: x.anchor.created_at, amount: amount(units), groupCode: null });
  }
  for (const l of lines) {
    if (s.missingAssignmentEmployees.includes(l.employeeId)) l.unknown = true;
    const units = [...l.contributions, ...l.nonSourceAdjustments].reduce((sum, x) => sum + decimal(x.amount), 0n);
    if (l.amountConvention === "nonnegative" && units < 0n) throw Error("nonnegative\u7EC4\u4EF6\u4E0D\u80FD\u5B58\u8D1F\u989D\u6216\u53CC\u8D1F\u6263\u9879");
    l.amount = l.unknown ? null : amount(units);
  }
  if (s.hasDispute) issues.push({ kind: "exception", role: "attendance_labor_dispute", message: "\u5B8C\u6574\u539F\u51FA\u52E4/\u62A5\u5DE5\u5DEE\u5F02\u5F85\u72EC\u7ACB\u590D\u6838\uFF0C\u4E0D\u5220\u4EBA\u6216\u6539\u539F\u52B3\u52A8" });
  const complete = !issues.some((i) => i.kind === "incomplete"), known = lines.filter((l) => l.amount !== null), totals = componentTotals(known, f.currencyCode), itemSubtotal = totals.itemTotal, projectedNetSubtotal = totals.projectedNet;
  return freeze({ complete, issues, hasExceptions: issues.some((i) => i.kind === "exception"), lines, shared: sharedResult, itemTotal: complete ? itemSubtotal : null, projectedNet: complete ? projectedNetSubtotal : null, knownItemSubtotal: itemSubtotal, knownProjectedNetSubtotal: projectedNetSubtotal, nativeResultTotalMeaning: "sum_of_component_line_amounts_not_statement_net", resultInterpretationProfile: "PAYROLL-CALCULATION-LINE-SUM.local.1" });
}
function payrollCaseOriginal(input, key, includeSources = false) {
  const f = freeze(clone({ input, key, includeSources })), { s, v } = frame(f.input);
  access(s);
  if (f.includeSources && !s.permissions.sourceRead) throw Error("\u539F\u7ED3\u679C\u8BFB\u53D6\u6743\u4E0D\u4EE3\u5B8C\u6574\u7528\u6E90\u6B63\u6587");
  const a = s.attempts.find((a2) => a2.key === f.key), o = v.originals.get(f.key);
  if (!a || !o) throw Error("\u65E0\u6B64\u539F\u952E");
  return freeze({ attempt: clone(a), prepared: f.includeSources ? clone(o.prepared) : null, run: a.status === "recorded" ? clone(f.includeSources ? o.effect.run : { id: o.effect.run.id, result: o.effect.result, projectedNet: o.effect.run.projectedNet }) : null });
}
function payrollCaseView(input) {
  const { s } = frame(input);
  try {
    access(s);
  } catch {
    return freeze({ kind: "unavailable", attempts: null, runs: null, current: null });
  }
  const unknown = s.attempts.some((a) => a.status === "unknown");
  return freeze({ kind: "readable", sourceRead: s.permissions.sourceRead, preview: s.permissions.sourceRead ? evaluate(s) : null, attempts: clone(s.attempts), runs: s.runs.map((r) => ({ id: r.id, revision: r.revision_no, result: clone(r.result), projectedNet: r.projectedNet })), current: unknown ? { kind: "unknown", latestRun: null } : { kind: "known", latestRun: s.runs.at(-1)?.id ?? null }, nativeSourceUsedIssued: false, statementOrPaymentIssued: false });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/publicationPrerequisiteGuidance.mjs
function assertPublicationParentGuidance(getParent) {
  if (typeof getParent !== "function") throw Error("\u672C\u7A97\u53E3\u5DE5\u8D44\u8BFB\u53D6\u63A5\u53E3\u5C1A\u672A\u63A5\u9F50\uFF0C\u5148\u4FDD\u7559\u539F\u4EFB\u52A1\u3002");
  const parent = getParent();
  if (!parent) throw Error("\u5148\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4E0E\u8349\u7B97\uFF0C\u5B8C\u6210\u672C\u6B21\u8349\u7B97\u5E76\u6838\u5B9E\u539F\u56DE\u6267\uFF0C\u518D\u53D1\u5E03\u8D23\u4EFB\u3002");
  const view = payrollCaseView(parent);
  if (view.kind !== "readable") throw Error("\u5F53\u524D\u5DE5\u8D44\u7ED3\u679C\u8BFB\u53D6\u804C\u8D23\u672A\u5F00\u653E\uFF0C\u8BF7\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4EFB\u52A1\u6062\u590D\u76F8\u5E94\u8BFB\u53D6\u3002");
  if (view.current?.kind === "unknown") throw Error("\u5DE5\u8D44\u7ED3\u679C\u5F85\u6838\u5B9E\uFF0C\u8BF7\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4E0E\u8349\u7B97\u6838\u5B9E\u539F\u56DE\u6267\u540E\u518D\u53D1\u5E03\u3002");
  if (!view.sourceRead) throw Error("\u5F53\u524D\u5DE5\u8D44\u6765\u6E90\u8BFB\u53D6\u672A\u5F00\u653E\uFF0C\u8BF7\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4EFB\u52A1\u6838\u5BF9\u76F8\u5E94\u804C\u8D23\u3002");
  if (!view.current?.latestRun) throw Error("\u672C\u7A97\u53E3\u5C1A\u65E0\u5DF2\u6838\u5B9E\u7684\u5B8C\u6574\u5DE5\u8D44\u8349\u7B97\uFF0C\u8BF7\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4E0E\u8349\u7B97\u5B8C\u6210\u672C\u6B21\u4EFB\u52A1\u3002");
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/PublicationNoticeAwarePanel.jsx
var stages = { source_ready: "\u51C6\u5907\u5B8C\u6574\u590D\u6838", source_stale: "\u5148\u91CD\u8BFB\u6765\u6E90", awaiting_validation: "\u5F85\u72EC\u7ACB\u6821\u9A8C", awaiting_approval: "\u5F85\u72EC\u7ACB\u6279\u51C6", approved: "\u6279\u51C6\u5B8C\u6210\uFF0C\u5F85\u53D1\u5E03", unknown: "\u7ED3\u679C\u5F85\u6838\u5B9E", published: "\u672C\u5730\u8D23\u4EFB\u5DF2\u53D1\u5E03" };
function PublicationNoticeAwarePanel({ getParent, getCurrent, onBusyChange, onCurrentChange }) {
  const [s, setNative] = useWorkspaceState("hr03-publication-native.1", () => null), [intent, setIntent] = useWorkspaceState("hr03-publication-intent.1." + (s?.caseId ?? "unclaimed"), () => ({ businessDate: "2026-10-28", reason: "" })), [reviewReason, setReviewReason] = useWorkspaceState("hr03-publication-role-note.1." + (s?.caseId ?? "unclaimed") + "." + (s?.actorId ?? "none"), () => ""), [busy, setBusy] = useState(false), [notice, setNotice] = useState(""), [full, setFull] = useState(null), [record, setRecord] = useState(null), [recordWithSources, setRecordWithSources] = useState(false), [lose, setLose] = useState(true);
  const { commit, late, setLate } = usePresentationCommit("hr03-publication-native.1", s, setNative, getCurrent);
  const stable = useRef(null);
  let view = null, unavailable = "";
  if (s) try {
    view = m.publicationView(s);
  } catch (e) {
    unavailable = e.message;
  }
  useLayoutEffect(() => {
    if (notice) stable.current?.focus();
  }, [notice]);
  useLayoutEffect(() => {
    if (s && view?.kind === "readable") onCurrentChange?.(s);
  }, [s, onCurrentChange, view?.kind, view?.stage]);
  async function act(fn, message) {
    if (typeof getCurrent !== "function") {
      setNotice("\u5F53\u524D\u4F1A\u8BDD\u4FDD\u5B58\u63A5\u53E3\u672A\u63A5\u9F50\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\uFF0C\u6682\u4E0D\u529E\u7406\u3002");
      return;
    }
    if (getCurrent() !== s) {
      setNotice("\u5F53\u524D\u4EFB\u52A1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u4EFB\u52A1\u540E\u518D\u529E\u7406\u3002");
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setNotice("");
    setFull(null);
    setRecord(null);
    try {
      const next4 = await fn();
      const adopted = commit(next4);
      setNotice(adopted ? message : "\u539F\u4EFB\u52A1\u72B6\u6001\u5DF2\u4FDD\u7559\uFF0C\u5F53\u524D\u65B0\u4EFB\u52A1\u672A\u56DE\u9000\uFF1B\u6309\u539F\u952E\u6838\u5BF9\uFF0C\u4E0D\u91CD\u590D\u53D1\u5E03\u3002");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  const transition = (event, id2) => act(() => m.transitionPublicationCase(s, event, id2), "\u5DF2\u66F4\u65B0\u5F53\u524D\u5C97\u4F4D\u6216\u8BFB\u53D6\u6761\u4EF6\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u7EE7\u7EED\u3002");
  const readable = view?.kind === "readable", summary = view?.summary, stage = view?.stage;
  function originals() {
    try {
      return m.publicationReviewOriginal(s);
    } catch {
      return null;
    }
  }
  const basis = readable && view.sourceRead ? originals() : null, sourceAvailable = !!basis && view.sourceObservation === "current";
  return /* @__PURE__ */ fake_default.createElement("section", { className: "publication-case", "aria-label": "\u539F\u5DE5\u8D44\u72EC\u7ACB\u590D\u6838\u4E0E\u8D23\u4EFB\u53D1\u5E03" }, /* @__PURE__ */ fake_default.createElement("header", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("p", null, "HR-03 \xB7 \u672C\u5730\u5B8C\u6574\u5DE5\u8D44\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("h1", null, "\u590D\u6838\u6574\u6279\u5DE5\u8D44\uFF0C\u518D\u53D1\u5E03\u672C\u5730\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("p", null, "\u627F\u63A5\u5F53\u524D\u5B8C\u6574\u8349\u7B97 \u2192 \u6821\u9A8C\u6BCF\u9879\u6765\u6E90\u4E0E\u51C0\u989D \u2192 \u4E09\u4EBA\u72EC\u7ACB\u529E\u7406 \u2192 \u4E00\u6B21\u53D1\u5E03\u8D23\u4EFB \u2192 \u4FDD\u5B58\u539F\u56DE\u6267\u3002\u6B64\u4EFB\u52A1\u4E0D\u53D1\u9001\u5DE5\u8D44\u3001\u4E0D\u5199\u5165\u771F\u5B9E\u4E1A\u52A1\u7CFB\u7EDF\u3002"), /* @__PURE__ */ fake_default.createElement("ol", { className: "publication-route" }, /* @__PURE__ */ fake_default.createElement("li", null, "\u7ECF\u529E\u6838\u9F50\u6574\u6279"), /* @__PURE__ */ fake_default.createElement("li", null, "\u72EC\u7ACB\u6821\u9A8C\u539F\u9879"), /* @__PURE__ */ fake_default.createElement("li", null, "\u7B2C\u4E09\u4EBA\u6279\u51C6"), /* @__PURE__ */ fake_default.createElement("li", null, "\u53D1\u5E03\u5E76\u4EA4\u63A5\u8D23\u4EFB"))), notice && /* @__PURE__ */ fake_default.createElement("div", { className: "surface publication-notice", role: "status", tabIndex: -1, ref: stable }, notice), !s ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u63A5\u8FC7\u672C\u7A97\u53E3\u7684\u5B8C\u6574\u5DE5\u8D44\u8349\u7B97"), /* @__PURE__ */ fake_default.createElement("p", null, "\u53EA\u63A5\u672C\u7A97\u53E3\u4ECD\u53EF\u8BFB\u53D6\u7684\u5F53\u524D\u5B8C\u6574\u539F\u7248\u3002\u6CA1\u6709\u8349\u7B97\u3001\u56DE\u6267\u5F85\u6838\u5B9E\u6216\u6765\u6E90\u672A\u9F50\u65F6\uFF0C\u5148\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4EFB\u52A1\u5904\u7406\u3002"), /* @__PURE__ */ fake_default.createElement("div", { className: "publication-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy, onClick: () => act(() => {
    assertPublicationParentGuidance(getParent);
    return m.createPublicationCase(getParent);
  }, "\u5DF2\u63A5\u8FC7\u5F53\u524D\u539F\u7248\uFF1B\u4E0B\u4E00\u6B65\u7531\u7ECF\u529E\u63D0\u8BF7\u6574\u6279\u590D\u6838\u3002") }, "\u63A5\u8FC7\u5F53\u524D\u5B8C\u6574\u5DE5\u8D44"), /* @__PURE__ */ fake_default.createElement("a", { href: "#payroll-calculation" }, "\u8FD4\u56DE\u5DE5\u8D44\u6765\u6E90\u4E0E\u8349\u7B97"))) : unavailable ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface", role: "alert" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u539F\u4EFB\u52A1\u6682\u4E0D\u53EF\u8BFB"), /* @__PURE__ */ fake_default.createElement("p", null, unavailable), /* @__PURE__ */ fake_default.createElement("p", null, "\u4FDD\u7559\u65AD\u70B9\uFF0C\u4E0D\u7528\u5F52\u6863\u91CD\u5EFA\u6216\u53E6\u5EFA\u53D1\u5E03\u4EFB\u52A1\u3002")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, readable ? stages[stage] : "\u5F53\u524D\u8BFB\u53D6\u804C\u8D23\u672A\u5F00\u653E"), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u672C\u5730\u5C97\u4F4D\u4E0E\u8BFB\u53D6\u6761\u4EF6\u6F14\u793A"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8D26\u53F7\u6765\u81EA\u672C\u5730\u4EBA\u5458\u76EE\u5F55\u3002\u7ECF\u529E\u3001\u6821\u9A8C\u548C\u6279\u51C6\u5FC5\u987B\u5BF9\u5E94\u4E09\u540D\u4E0D\u540C\u81EA\u7136\u4EBA\uFF1B\u53E6\u4E00\u8D26\u53F7\u4E0D\u80FD\u4EE3\u66FF\u72EC\u7ACB\u4EBA\u5458\u3002"), readable && /* @__PURE__ */ fake_default.createElement("label", null, "\u5F53\u524D\u529E\u7406\u4EBA", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u5F53\u524D\u529E\u7406\u4EBA", disabled: busy, value: s.actorId, onChange: (e) => transition("actor", e.target.value) }, view.accounts.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, a.name)))), /* @__PURE__ */ fake_default.createElement("div", { className: "publication-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => transition(s.permissions.read ? "revoke_read" : "restore_read") }, s.permissions.read ? "\u64A4\u56DE\u7ED3\u679C\u8BFB\u53D6" : "\u4EC5\u6062\u590D\u7ED3\u679C\u8BFB\u53D6"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => transition(s.permissions.sourceRead ? "revoke_source" : "restore_source") }, s.permissions.sourceRead ? "\u64A4\u56DE\u6765\u6E90\u539F\u6587" : "\u6062\u590D\u6765\u6E90\u539F\u6587\u8BFB\u53D6"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => transition(s.permissions.write ? "revoke_write" : "restore_write") }, s.permissions.write ? "\u64A4\u56DE\u529E\u7406\u804C\u8D23" : "\u53E6\u884C\u6062\u590D\u529E\u7406\u804C\u8D23"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => transition(s.purpose === "payroll" ? "self" : "payroll") }, s.purpose === "payroll" ? "\u5207\u6362\u672C\u4EBA\u76EE\u7684" : "\u8FD4\u56DE\u85AA\u8D44\u76EE\u7684"))), !readable && /* @__PURE__ */ fake_default.createElement("p", null, "\u5DE5\u8D44\u3001\u4EBA\u6570\u53CA\u539F\u4EF6\u5DF2\u9690\u85CF\uFF1B\u6062\u590D\u8BFB\u53D6\u4E0D\u6062\u590D\u529E\u7406\u804C\u8D23\u3002")), readable && /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, summary && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u6B21\u6574\u6279\u6838\u5BF9"), /* @__PURE__ */ fake_default.createElement("dl", { className: "publication-summary" }, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5458\u5DE5"), /* @__PURE__ */ fake_default.createElement("dd", null, summary.employeeCount, "\u4EBA")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u539F\u5DE5\u8D44\u5206\u9879"), /* @__PURE__ */ fake_default.createElement("dd", null, summary.lineCount, "\u9879")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5206\u9879\u5408\u8BA1"), /* @__PURE__ */ fake_default.createElement("dd", null, summary.rawAmount, " ", summary.currencyCode)), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u672C\u6B21\u51C0\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("dd", null, summary.netAmount, " ", summary.currencyCode))), /* @__PURE__ */ fake_default.createElement("p", null, summary.hasExceptions ? "\u539F\u8349\u7B97\u4FDD\u7559\u4E89\u8BAE\u6807\u8BB0\uFF1B\u6821\u9A8C\u4EBA\u987B\u9010\u9879\u6838\u5B8C\u6574\u6279\uFF0C\u5E76\u5199\u660E\u5904\u7406\u5224\u65AD\u3002" : "\u672C\u6B21\u539F\u8349\u7B97\u672A\u5E26\u4E89\u8BAE\u6807\u8BB0\uFF0C\u4ECD\u987B\u72EC\u7ACB\u6838\u5B8C\u6574\u6279\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u524D80\u5143\u8D23\u4EFB\u300170\u5143\u6E05\u507F\u4FDD\u7559\u539F\u4E8B\u5B9E\u3002\u672C\u6B21\u6309\u5B8C\u6574\u6765\u6E90\u9009\u62E9\u66FF\u6362\u539F\u8D23\u4EFB\u6216\u65B0\u751F\u8D23\u4EFB\uFF0C\u5DF2\u4ED8\u91D1\u989D\u4E0D\u968F\u53D1\u5E03\u6539\u5199\u3002"), !sourceAvailable && /* @__PURE__ */ fake_default.createElement("p", { role: "alert" }, "\u5F53\u524D\u6765\u6E90\u4E0D\u53EF\u8BFB\u6216\u5DF2\u53D8\u5316\uFF0C\u4E0D\u80FD\u6CBF\u7528\u65E7\u590D\u6838\u7EE7\u7EED\u53D1\u5E03\u3002\u5386\u53F2\u7ED3\u679C\u4ECD\u6309\u5F53\u524D\u7ED3\u679C\u8BFB\u53D6\u804C\u8D23\u67E5\u770B\u3002"), ["awaiting_validation", "awaiting_approval", "approved"].includes(stage) && /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !view.sourceRead || !view.write, onClick: () => act(() => m.reobservePublicationSource(s), "\u5DF2\u91CD\u8BFB\u6765\u6E90\uFF1B\u539F\u590D\u6838\u4E0E\u6279\u51C6\u4FDD\u7559\u4E3A\u5931\u6548\u5386\u53F2\uFF0C\u8BF7\u7531\u7ECF\u529E\u91CD\u65B0\u63D0\u8BF7\u3002") }, "\u91CD\u8BFB\u6765\u6E90\u5E76\u91CD\u65B0\u590D\u6838")), ["source_ready", "source_stale"].includes(stage) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u529E\uFF1A\u51C6\u5907\u6574\u6279\u590D\u6838"), stage === "source_stale" ? /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u6587\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u6062\u590D\u8BFB\u53D6\u540E\u8FD8\u9700\u663E\u5F0F\u91CD\u8BFB\uFF0C\u539F\u6279\u51C6\u4E0D\u4F1A\u81EA\u52A8\u56DE\u6765\u3002") : /* @__PURE__ */ fake_default.createElement("div", { className: "publication-fields" }, /* @__PURE__ */ fake_default.createElement("label", null, "\u4E1A\u52A1\u65E5", /* @__PURE__ */ fake_default.createElement("input", { type: "date", disabled: busy, value: intent.businessDate, onChange: (e) => setIntent({ ...intent, businessDate: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("label", null, "\u63D0\u8BF7\u539F\u56E0", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u63D0\u8BF7\u539F\u56E0", disabled: busy, value: intent.reason, onChange: (e) => setIntent({ ...intent, reason: e.target.value }) }))), /* @__PURE__ */ fake_default.createElement("div", { className: "publication-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !view.write || !view.sourceRead, onClick: () => act(() => m.reobservePublicationSource(s), "\u5DF2\u91CD\u8BFB\u5F53\u524D\u5B8C\u6574\u6765\u6E90\uFF1B\u65E7\u63D0\u8BF7\u3001\u6821\u9A8C\u4E0E\u6279\u51C6\u5747\u5931\u6548\u3002") }, "\u91CD\u8BFB\u5B8C\u6574\u6765\u6E90"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || stage !== "source_ready" || !sourceAvailable || !view.write, onClick: () => act(() => m.submitPublicationReview(s, intent), "\u6574\u6279\u63D0\u8BF7\u5DF2\u4FDD\u5B58\uFF1B\u4E0B\u4E00\u4F4D\u7531\u72EC\u7ACB\u6821\u9A8C\u5C97\u6838\u539F\u9879\u3002") }, "\u63D0\u8BF7\u6574\u6279\u72EC\u7ACB\u590D\u6838"))), ["awaiting_validation", "awaiting_approval"].includes(stage) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, stage === "awaiting_validation" ? "\u72EC\u7ACB\u6821\u9A8C\uFF1A\u6838\u5BF9\u5168\u90E8\u5DE5\u8D44\u5206\u9879" : "\u72EC\u7ACB\u6279\u51C6\uFF1A\u786E\u8BA4\u6574\u6279\u8D23\u4EFB\u4E0E\u6821\u9A8C\u7ED3\u8BBA"), basis && /* @__PURE__ */ fake_default.createElement("div", { className: "publication-table" }, /* @__PURE__ */ fake_default.createElement("table", null, /* @__PURE__ */ fake_default.createElement("thead", null, /* @__PURE__ */ fake_default.createElement("tr", null, /* @__PURE__ */ fake_default.createElement("th", null, "\u5458\u5DE5\uFF08\u672C\u5730\u6F14\u793A\u540D\uFF09"), /* @__PURE__ */ fake_default.createElement("th", null, "\u5DE5\u8D44\u9879\u76EE"), /* @__PURE__ */ fake_default.createElement("th", null, "\u539F\u91D1\u989D"), /* @__PURE__ */ fake_default.createElement("th", null, "\u51C0\u6548\u529B"))), /* @__PURE__ */ fake_default.createElement("tbody", null, basis.snapshot.original.run.lines.map((l) => /* @__PURE__ */ fake_default.createElement("tr", { key: l.id }, /* @__PURE__ */ fake_default.createElement("td", null, "\u5458\u5DE5", basis.calculation.employeeTotals.findIndex((e) => e.employeeId === l.employee_id) + 1), /* @__PURE__ */ fake_default.createElement("td", null, { FIXED: "\u56FA\u5B9A\u9879\u76EE", HOURS: "\u5DE5\u65F6\u4E0E\u5206\u644A", PIECE: "\u8BA1\u4EF6", MANUAL: "\u624B\u5DE5\u9879", DEDUCT: "\u6263\u9879", STAT: "\u7EDF\u8BA1\u9879\u76EE" }[l.component_code] ?? l.component_code), /* @__PURE__ */ fake_default.createElement("td", null, l.amount), /* @__PURE__ */ fake_default.createElement("td", null, { add: "\u8BA1\u5165", subtract: "\u6263\u9664", not_net: "\u4E0D\u5165\u51C0\u989D" }[l.calculation_snapshot.netEffect])))))), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u5C97\u72EC\u7ACB\u5224\u65AD\u4E0E\u529E\u7406\u8BF4\u660E", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u5C97\u72EC\u7ACB\u5224\u65AD\u4E0E\u529E\u7406\u8BF4\u660E", value: reviewReason, disabled: busy, onChange: (e) => setReviewReason(e.target.value) })), /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u5728\u5C97\u4F4D\u6F14\u793A\u4E2D\u9009\u62E9\u672C\u5C97\u4EBA\u5458\u3002\u6309\u94AE\u4F1A\u6838\u5BF9\u81EA\u7136\u4EBA\u8EAB\u4EFD\u3001\u5B8C\u6574\u539F\u6587\u3001\u539F\u7248\u548C\u5F53\u524D\u6743\u9650\uFF1B\u6D4F\u89C8\u539F\u9879\u4E0D\u7B49\u4E8E\u6279\u51C6\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !sourceAvailable || !view.write, onClick: () => act(() => stage === "awaiting_validation" ? m.validatePublicationReview(s, { reason: reviewReason, exceptionLineIds: basis.snapshot.original.run.lines.map((l) => l.id) }) : m.approvePublicationReview(s, reviewReason), stage === "awaiting_validation" ? "\u72EC\u7ACB\u6821\u9A8C\u5DF2\u4FDD\u5B58\uFF1B\u4EA4\u7B2C\u4E09\u540D\u81EA\u7136\u4EBA\u6279\u51C6\u3002" : "\u72EC\u7ACB\u6279\u51C6\u5DF2\u4FDD\u5B58\uFF1B\u4EA4\u7ECF\u529E\u53D1\u5E03\u672C\u5730\u8D23\u4EFB\u3002") }, stage === "awaiting_validation" ? "\u4FDD\u5B58\u6574\u6279\u72EC\u7ACB\u6821\u9A8C" : "\u6279\u51C6\u672C\u5730\u6574\u6279\u8D23\u4EFB")), stage === "approved" && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u529E\uFF1A\u53D1\u5E03\u672C\u5730\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5DF2\u5B8C\u6210\u4E09\u4EBA\u72EC\u7ACB\u590D\u6838\u3002\u53D1\u5E03\u4F1A\u4E00\u6B21\u751F\u6210\u6574\u6279\u8D23\u4EFB\u4E0E\u5206\u9879\u3001\u63A8\u8FDB\u5F53\u524D\u57FA\u51C6\uFF0C\u5E76\u5C01\u5B58\u5B8C\u6574\u6765\u6E90\u548C\u539F\u56DE\u6267\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: lose, disabled: busy, onChange: (e) => setLose(e.target.checked) }), "\u6F14\u793A\u54CD\u5E94\u4E22\u5931\uFF1A\u63D0\u4EA4\u540E\u4FDD\u539F\u952E\uFF0C\u53EA\u67E5\u539F\u56DE\u6267"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !sourceAvailable || !view.write, onClick: () => act(() => m.executePublication(s, { loseResponse: lose }), lose ? "\u54CD\u5E94\u5F85\u6838\u5B9E\u3002\u4FDD\u7559\u539F\u952E\uFF0C\u4E0B\u4E00\u6B65\u53EA\u67E5\u8FD9\u6B21\u539F\u56DE\u6267\u3002" : "\u672C\u5730\u8D23\u4EFB\u5DF2\u53D1\u5E03\uFF1B\u67E5\u770B\u7ED3\u679C\u5E76\u4EA4\u540E\u7EE7\u6838\u5BF9\u539F\u6E05\u507F\u3002") }, "\u53D1\u5E03\u672C\u5730\u5DE5\u8D44\u8D23\u4EFB")), view.attempts?.length > 0 && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, stage === "unknown" ? "\u5148\u6838\u5B9E\u8FD9\u6B21\u539F\u56DE\u6267" : "\u5DF2\u53D1\u5E03\u7ED3\u679C\u4E0E\u540E\u7EE7"), view.attempts.map((a) => /* @__PURE__ */ fake_default.createElement("article", { key: a.key, className: "publication-result" }, /* @__PURE__ */ fake_default.createElement("p", null, a.status === "unknown" ? "\u7ED3\u679C\u5F85\u6838\u5B9E\uFF0C\u4E0D\u6362\u952E\u8865\u53D1\u3002" : `\u5DF2\u4FDD\u5B58${a.result.statementCount}\u4EFD\u672C\u5730\u8D23\u4EFB\uFF1B\u539F\u5DF2\u4ED8\u4E8B\u5B9E\u4FDD\u6301\u3002`), a.status === "recorded" && /* @__PURE__ */ fake_default.createElement("ul", null, a.result.statements.map((r, i) => /* @__PURE__ */ fake_default.createElement("li", { key: r.statementId }, "\u5458\u5DE5", i + 1, "\uFF1A\u672C\u6B21\u8D23\u4EFB ", r.liabilityAmount, " ", r.currencyCode))), /* @__PURE__ */ fake_default.createElement("div", { className: "publication-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => act(() => m.lookupPublication(s, a.key), "\u5DF2\u67E5\u8FD9\u6B21\u539F\u952E\uFF1B\u5B8C\u6210\u539F\u4EF6\u6309\u539F\u56DE\u6267\u6062\u590D\uFF0C\u672A\u5B8C\u6210\u4E0D\u865A\u6784\u6210\u529F\u3002") }, "\u67E5\u8FD9\u6B21\u539F\u56DE\u6267"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => {
    setRecord({ ownerDTO: s, body: m.publicationOriginal(s, a.key) });
    setRecordWithSources(false);
    setFull(null);
  } }, "\u67E5\u770B\u539F\u8F93\u5165\u4E0E\u7ED3\u679C"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded" || !basis, onClick: () => {
    try {
      setRecord({ ownerDTO: s, body: m.publicationOriginal(s, a.key, true) });
      setRecordWithSources(true);
      setFull(null);
    } catch (e) {
      setNotice(e.message);
    }
  } }, "\u67E5\u770B\u8FD9\u6B21\u5B8C\u6574\u6765\u6E90\u4E0E\u56DE\u6267\u539F\u6587")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u56DE\u6267\u8EAB\u4EFD\u4E0E\u6280\u672F\u5BF9\u7167"), /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u952E\uFF1A", a.key), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5730\u8FFD\u8E2A\u91C7\u7528\u72EC\u7ACB\u534F\u8BAE\uFF1B\u539F\u751F\u6267\u884C\u6765\u6E90\u4E24\u95E8\u4ECD\u672A\u901A\u8FC7\uFF0C\u672C\u7ED3\u679C\u4E0D\u5192\u6B63\u5F0F\u540E\u53F0\u7B7E\u53D1\u3002")))), stage === "published" && /* @__PURE__ */ fake_default.createElement("p", null, "\u4E0B\u4E00\u4F4D\u7531\u85AA\u8D44\u4E0E\u8D44\u91D1\u5C97\u4F4D\u6838\u5BF9\u8FD9\u6279\u8D23\u4EFB\u7684\u539F\u6B3E\u53CA\u6E05\u507F\u8303\u56F4\u3002\u6B64\u9875\u6CA1\u6709\u53D1\u85AA\u3001\u9000\u6B3E\u6216\u65B0\u4ED8\u6B3E\u52A8\u4F5C\u3002")), /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u4F9D\u636E\u4E0E\u5386\u53F2\u539F\u4EF6"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5B8C\u6574\u539F\u4EF6\u6309\u5F53\u524D\u6765\u6E90\u8BFB\u53D6\u804C\u8D23\u5F00\u653E\uFF1B\u7ED3\u679C\u8BFB\u53D6\u4E0D\u80FD\u89E3\u9501\u5DE5\u8D44\u5168\u6587\u3002\u539F\u8F93\u5165\u3001\u6765\u6E90\u548C\u56DE\u6267\u4FDD\u7559\u539F\u7248\u672C\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !sourceAvailable, onClick: () => {
    setFull({ ownerDTO: s, body: m.publicationReviewOriginal(s) });
    setRecord(null);
  } }, "\u67E5\u770B\u6574\u6279\u4F9D\u636E\u3001\u72EC\u7ACB\u590D\u6838\u4E0E\u539F\u6587"), sourceAvailable && full && full.ownerDTO === s && /* @__PURE__ */ fake_default.createElement("details", { open: true }, /* @__PURE__ */ fake_default.createElement("summary", null, "\u53D7\u51C6\u5B8C\u6574\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u5DE5\u8D44\u53D1\u5E03\u5B8C\u6574\u6765\u6E90\u4E0E\u590D\u6838\u539F\u6587" }, JSON.stringify(full.body, null, 2))), record && record.ownerDTO === s && (!recordWithSources || basis) && /* @__PURE__ */ fake_default.createElement("details", { open: true }, /* @__PURE__ */ fake_default.createElement("summary", null, recordWithSources ? "\u53D7\u51C6\u5B8C\u6574\u6765\u6E90\u8FFD\u8E2A\u4E0E\u539F\u56DE\u6267" : "\u5F53\u524D\u83B7\u51C6\u539F\u8F93\u5165\u4E0E\u4E1A\u52A1\u7ED3\u679C"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u5DE5\u8D44\u53D1\u5E03\u539F\u8F93\u5165\u4E0E\u7ED3\u679C" }, JSON.stringify(record.body, null, 2)))))), /* @__PURE__ */ fake_default.createElement(LatePresentationResults, { current: s, getCurrent, setNative, late, setLate, view: m.publicationView, lookup: m.lookupPublication, original: m.publicationOriginal, busy }));
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationParent.mjs
import * as publication from "/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u4EA4\u4E92\u539F\u578B/src/domains/payrollSettlement/publicationCase.mjs";
var claims = /* @__PURE__ */ new Map();
var tokens = /* @__PURE__ */ new WeakMap();
var copy = (v) => structuredClone(v);
function captureLivePublicationForReconciliation(input, wageInput, key) {
  const { parent, wage } = freeze(copy({ parent: input, wage: wageInput }));
  let view;
  try {
    view = publication.publicationView(parent);
  } catch {
    throw Error("\u539F\u53D1\u5E03\u79C1\u6709owner\u4E0D\u53EF\u8FBE\uFF0C\u4E0D\u80FD\u7528\u5F52\u6863\u91CD\u5EFA\u6E05\u507F\u6765\u6E90");
  }
  if (view.kind !== "readable" || !view.sourceRead) throw Error("\u539F\u53D1\u5E03\u5F53\u524D\u76EE\u7684\u6216\u6765\u6E90\u8BFB\u53D6\u672A\u83B7\u51C6");
  if (view.stage !== "published" || view.attempts.some((a) => a.status === "unknown")) throw Error("\u539F\u53D1\u5E03\u5C1A\u672A\u786E\u8BA4\uFF0C\u53EA\u67E5\u539F\u952E\uFF0C\u4E0D\u8FDB\u5165\u6E05\u507F");
  const selectedKey = key ?? view.attempts.at(-1)?.key;
  if (selectedKey !== view.attempts.at(-1)?.key) throw Error("\u987B\u5B9E\u9645\u5F53\u524D\u5DF2\u53D1\u5E03\u539F\u952E\uFF0C\u4E0D\u5012\u7528\u65E7\u53D1\u5E03");
  const original = publication.publicationOriginal(parent, selectedKey, true), review = publication.publicationReviewOriginal(parent), effect = original.effect;
  if (!wage || wage.caseId !== review.snapshot.reader.caseId || !ownsPayrollCase(wage)) throw Error("\u987B\u540C\u6D3B\u5DE5\u8D44\u6765\u6E90\u5F53\u524D\u89C2\u5BDF\uFF0C\u7F3A\u5931\u6216\u65E7\u5FEB\u7167\u4E0D\u5192\u6E90\u8D44\u683C");
  const wageOriginal = payrollCaseOriginal(wage, review.snapshot.reader.selectedKey, true);
  if (canonical(wageOriginal) !== canonical(review.snapshot.original)) throw Error("\u5DE5\u8D44\u539F\u53D1\u5E03\u4F9D\u636E\u7236\u94FE\u4E0D\u7B26");
  if (!effect || original.attempt.status !== "recorded" || effect.objects.payroll_run.status !== "posted" || effect.result.runId !== view.summary?.runId || effect.result.runVersion !== view.summary?.runVersion) throw Error("\u539F\u53D1\u5E03\u56DE\u6267\u4E0E\u771F\u5B9Eposted\u6279\u6B21\u4E0D\u7B26");
  publication.publicationOriginal(parent, selectedKey, false);
  if (!ownsPayrollCase(wage)) throw Error("\u6700\u540E\u6765\u6E90\u8BFB\u53D6\u671F\u95F4\u5DE5\u8D44\u79C1\u6709\u5934\u5DF2\u53D8");
  return freeze({
    reader: { wageSourceObservation: { caseId: wage.caseId, generation: wage.generation, sourceReadViewId: wage.source.sourceReadViewId, selectedOriginalKey: review.snapshot.reader.selectedKey, purpose: wage.purpose }, publicationCaseId: parent.caseId, generation: parent.generation, purpose: parent.purpose, selectedKey, receiptId: effect.receipt.receiptId, resultDigest: effect.resultDigest, receiptDigest: effect.receiptDigest, runId: effect.result.runId, runVersion: effect.result.runVersion, fullSourceRead: true },
    original,
    initialLedgerAtPublication: { run: copy(effect.objects.payroll_run), controls: copy(effect.objects.payroll_liability_control), statements: [...copy(review.universe.statements), ...copy(effect.objects.payroll_employee_statement)], bases: [...copy(review.universe.bases), ...copy(effect.objects.payroll_liability_basis)], statementLines: copy(effect.objects.payroll_statement_line) },
    priorRootSet: copy(review.universe.completeRootSet),
    publishedScopeAuthority: copy(review.universe.scopeAuthority),
    initialPaidProjection: copy(review.universe.preservedOriginal),
    initialPaidExplanation: copy(review.universe.paidEvidence),
    originIsImmutable: true,
    isCurrentClearingHead: false,
    bankSourceAndFullAllocationFactsQualified: false,
    clearingApprovalGranted: false,
    formalIssuerIssued: false
  });
}
function owned(token) {
  const r = tokens.get(token);
  if (!r) throw Error("\u987B\u539F\u79C1\u6709\u6E05\u507F\u9886\u53D6\u4EE4\u724C\uFF0CJSON\u526F\u672C\u4E0D\u662F\u6D3Bowner");
  return r;
}
function reservePublicationReconciliation(parent, wage, key) {
  const snapshot = captureLivePublicationForReconciliation(parent, wage, key);
  if (claims.has(snapshot.reader.publicationCaseId)) throw Error("\u540C\u53D1\u5E03\u5DF2\u6709\u6E05\u507F\u540E\u7EE7\uFF0C\u4E0D\u518D\u590D\u5236\u7B2C\u4E8C\u4E2A\u5F53\u524D\u63A7\u5236\u5934");
  const token = Object.freeze({});
  tokens.set(token, { snapshot, phase: "reserved", ownerId: null, stale: false });
  claims.set(snapshot.reader.publicationCaseId, token);
  return token;
}
function reservedReconciliationOrigin(token) {
  return freeze(copy(owned(token).snapshot));
}
function bindPublicationReconciliation(token, ownerId) {
  const r = owned(token);
  if (r.phase !== "reserved" || typeof ownerId !== "string" || !ownerId) throw Error("\u540C\u539F\u53D1\u5E03\u6E05\u507F\u9886\u53D6\u4E0D\u53EF\u518D\u6B21\u5206\u914D");
  r.phase = "owned";
  r.ownerId = ownerId;
}
function abandonReconciliationReservation(token) {
  const r = owned(token);
  if (r.phase !== "reserved") throw Error("\u5DF2\u7ED1\u5B9A\u540E\u7EE7\u4E0D\u80FD\u91CA\u653E\u518D\u5EFA\u7B2C\u4E8C\u5934");
  claims.delete(r.snapshot.reader.publicationCaseId);
  tokens.delete(token);
}
function checkReconciliationPublicationOrigin(token, parent, wage) {
  const r = owned(token);
  if (r.stale) throw Error("\u539F\u53D1\u5E03\u8BFB\u53D6\u89C2\u5BDF\u5DF2\u5931\u6548\uFF0C\u987B\u663E\u5F0F\u91CD\u8BFB\u5E76\u91CD\u65B0\u51C6\u5907\u6E05\u507F");
  try {
    const current = captureLivePublicationForReconciliation(parent, wage, r.snapshot.reader.selectedKey);
    if (canonical(current.reader) !== canonical(r.snapshot.reader)) throw Error("\u539F\u53D1\u5E03\u89C2\u5BDF\u4EE3\u6B21\u5DF2\u53D8");
    return freeze(copy(current));
  } catch (e) {
    r.stale = true;
    throw e;
  }
}
function reobserveReconciliationPublicationOrigin(token, parent, wage) {
  const r = owned(token), current = captureLivePublicationForReconciliation(parent, wage, r.snapshot.reader.selectedKey);
  if (current.reader.publicationCaseId !== r.snapshot.reader.publicationCaseId || current.reader.receiptId !== r.snapshot.reader.receiptId || current.reader.resultDigest !== r.snapshot.reader.resultDigest || current.reader.receiptDigest !== r.snapshot.reader.receiptDigest) throw Error("\u4E0D\u80FD\u5C06\u53E6\u4E00\u53D1\u5E03\u66FF\u6362\u6210\u539F\u6E05\u507F\u8D77\u6E90");
  r.snapshot = current;
  r.stale = false;
  return freeze({ reader: copy(current.reader), clearPreparedAndApprovalRequired: true, reinitializeClearingHeads: false });
}
async function verifyReconciliationPublicationOrigin(input) {
  const frame5 = freeze(copy(input)), checked = await publication.verifyFrozenPublicationOriginal(frame5.original), effect = frame5.original.effect, seed = frame5.initialLedgerAtPublication;
  const resolve = (ref, role) => {
    const d = effect.documents.find((d2) => d2.reference.documentRevisionId === ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref) || d.localSchemaRole !== role) throw Error("\u539F\u53D1\u5E03\u6765\u6E90\u4E09\u5F15\u7528\u6216\u5177\u540D\u89D2\u8272\u65AD\u94FE");
    return d.body;
  }, prior = resolve(frame5.priorRootSet, "existing_root_set"), authority = resolve(frame5.publishedScopeAuthority, "scope_authority"), paid = resolve(frame5.initialPaidExplanation, "paid_explanation");
  if (prior.complete !== true || canonical(prior.scopeAuthority) !== canonical(frame5.publishedScopeAuthority) || canonical(seed.controls) !== canonical(effect.objects.payroll_liability_control) || canonical(seed.run) !== canonical(effect.objects.payroll_run) || canonical(seed.statements) !== canonical([...prior.statements, ...effect.objects.payroll_employee_statement]) || canonical(seed.bases) !== canonical([...prior.bases, ...effect.objects.payroll_liability_basis]) || canonical(seed.statementLines) !== canonical(effect.objects.payroll_statement_line) || canonical(frame5.initialPaidProjection) !== canonical(effect.traceBody.paidOriginalUnchanged) || paid.paidNet !== frame5.initialPaidProjection.liabilityControls[0].paidNet) throw Error("\u521D\u59CB\u8D23\u4EFB\u5934\u6216\u5B8C\u6574\u5148\u524D\u672C\u91D1\u6765\u6E90\u4E0D\u7B26");
  if (frame5.reader.wageSourceObservation?.caseId !== effect.traceBody.parentReader.caseId || frame5.reader.wageSourceObservation?.selectedOriginalKey !== effect.traceBody.parentReader.selectedKey || frame5.reader.publicationCaseId !== effect.traceBody.caseId || frame5.reader.selectedKey !== frame5.original.attempt.key || frame5.reader.receiptId !== effect.receipt.receiptId || frame5.reader.resultDigest !== effect.resultDigest || frame5.reader.receiptDigest !== effect.receiptDigest || frame5.reader.runId !== effect.result.runId || frame5.reader.runVersion !== effect.result.runVersion || authority.tenantId !== effect.objects.payroll_run.tenant_id) throw Error("\u539F\u53D1\u5E03\u8BFB\u53D6\u5E27\u4E0E\u5B9E\u9645\u56DE\u6267\u4E0D\u7B26");
  const statements = new Map(seed.statements.map((s) => [s.id, s])), bases = new Map(seed.bases.map((b) => [b.id, b]));
  if (statements.size !== seed.statements.length || bases.size !== seed.bases.length) throw Error("\u53D1\u5E03\u8D23\u4EFB\u539F\u4EF6\u8EAB\u4EFD\u91CD\u590D");
  for (const c of seed.controls) {
    const basis = bases.get(c.current_basis_id), root = statements.get(c.liability_root_id);
    if (!basis || !root || root.statement_mode !== "original" || root.liability_root_id !== root.id || basis.control_id !== c.id || basis.liability_root_id !== root.id) throw Error("\u5B9E\u9645\u672C\u91D1/\u539F\u6839/\u5F53\u524D\u57FA\u51C6\u7236\u94FE\u4E0D\u7B26");
  }
  return freeze({ ...checked, initialControlCount: seed.controls.length, priorPaidFactsAreOnlyOriginProjection: true, clearingSourceOrApprovalGranted: false });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationLocalTables.mjs
var fields = { "payment": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["payment_no", "varchar(64)", false], ["direction", "varchar(64)", false], ["partner_id", "uuid", true], ["bank_account_id", "uuid", true], ["paid_on", "date", false], ["amount", "numeric(20,4)", false], ["currency_code", "varchar(3)", false], ["method", "varchar(64)", false], ["status", "varchar(64)", false], ["journal_entry_id", "uuid", true], ["legal_entity_id", "uuid", false], ["cash_vault_id", "uuid", true], ["counterparty_kind", "varchar(32)", false], ["employee_id", "uuid", true], ["payroll_run_id", "uuid", true], ["source_namespace", "varchar(128)", false], ["source_event_key", "varchar(200)", false]], "approval_instance": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["requester_id", "uuid", false], ["workflow_code", "varchar(64)", false], ["workflow_version", "integer", false], ["status", "varchar(64)", false], ["route_rule_revision_id", "uuid", true], ["command_code", "varchar(128)", true], ["payload_digest", "varchar(64)", true], ["dependency_digest", "varchar(64)", true], ["subject_id", "uuid", false]], "command_receipt": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["row_version", "bigint", false], ["command_code", "varchar(128)", false], ["idempotency_key", "varchar(128)", false], ["payload_digest", "varchar(64)", false], ["actor_id", "uuid", false], ["outcome", "varchar(64)", false], ["completed_at", "timestamptz", true]], "payment_valuation_snapshot": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["payment_id", "uuid", false], ["legal_entity_id", "uuid", false], ["revision_no", "integer", false], ["original_currency_code", "varchar(3)", false], ["functional_currency_code", "varchar(3)", false], ["original_amount", "numeric(20,4)", false], ["base_amount", "numeric(20,4)", false], ["valuation_mode", "varchar(16)", false], ["rate", "numeric(20,6)", false], ["rate_revision_id", "uuid", true], ["policy_revision_id", "uuid", false], ["rounding_policy_revision_id", "uuid", false], ["algorithm_revision_id", "uuid", false], ["valued_at", "timestamptz", false], ["receipt_id", "uuid", false]], "payroll_payment_allocation": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["effective_at", "timestamptz", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["policy_revision_id", "uuid", true], ["approval_id", "uuid", true], ["evidence_revision_id", "uuid", true], ["statement_id", "uuid", false], ["employee_id", "uuid", false], ["legal_entity_id", "uuid", false], ["payment_id", "uuid", false], ["payment_valuation_id", "uuid", false], ["payroll_currency_code", "varchar(3)", false], ["payment_currency_code", "varchar(3)", false], ["payroll_amount", "numeric(20,4)", false], ["payment_amount", "numeric(20,4)", false], ["valuation_mode", "varchar(16)", false], ["fx_rate_revision_id", "uuid", true], ["conversion_schema_revision_id", "uuid", false], ["conversion_document_revision_id", "uuid", false], ["bank_statement_document_revision_id", "uuid", true], ["bank_row_key_digest", "varchar(64)", true], ["allocation_kind", "varchar(16)", false], ["original_allocation_id", "uuid", true], ["payment_evidence_kind", "varchar(32)", true], ["payment_evidence_schema_revision_id", "uuid", true], ["payment_evidence_document_revision_id", "uuid", true], ["payment_evidence_digest", "varchar(64)", true], ["bank_event_id", "uuid", true], ["source_event_key", "varchar(128)", true], ["liability_basis_id", "uuid", true], ["liability_root_id", "uuid", true], ["liability_period_id", "uuid", true], ["payment_counterparty_line_id", "uuid", false]], "payment_bank_event": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["bank_account_id", "uuid", false], ["legal_entity_id", "uuid", false], ["payment_id", "uuid", false], ["currency_code", "varchar(3)", false], ["event_namespace", "varchar(128)", false], ["event_key", "varchar(200)", false], ["event_kind", "varchar(24)", false], ["parent_event_id", "uuid", true], ["direction", "varchar(16)", false], ["amount", "numeric(20,4)", false], ["occurred_at", "timestamptz", false], ["source_schema_revision_id", "uuid", false], ["source_document_revision_id", "uuid", false], ["source_digest", "varchar(64)", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false]], "payment_counterparty_line": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["payment_id", "uuid", false], ["payment_kind", "varchar(32)", false], ["employee_id", "uuid", false], ["single_employee_id", "uuid", true], ["payroll_run_id", "uuid", true], ["legal_entity_id", "uuid", false], ["currency_code", "varchar(3)", false], ["source_namespace", "varchar(128)", false], ["source_event_key", "varchar(200)", false], ["source_line_key", "varchar(200)", false], ["evidence_kind", "varchar(32)", false], ["bank_event_id", "uuid", true], ["source_schema_revision_id", "uuid", false], ["source_document_revision_id", "uuid", false], ["source_digest", "varchar(64)", false], ["intended_use_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["version", "bigint", false], ["state", "varchar(16)", false], ["current_revision_id", "uuid", false]], "payment_counterparty_line_revision": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["line_id", "uuid", false], ["revision_no", "bigint", false], ["previous_revision_id", "uuid", true], ["state", "varchar(16)", false], ["actual_amount", "numeric(20,4)", true], ["value_date", "date", true], ["resolution_schema_revision_id", "uuid", false], ["resolution_document_revision_id", "uuid", false], ["resolution_digest", "varchar(64)", false], ["approval_binding_id", "uuid", true], ["receipt_id", "uuid", false]], "business_subject": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["row_version", "bigint", false], ["subject_kind", "varchar(64)", false], ["object_id", "uuid", false]], "financial_document": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["document_no", "varchar(64)", false], ["direction", "varchar(64)", false], ["document_kind", "varchar(64)", false], ["partner_id", "uuid", true], ["issued_on", "date", false], ["due_on", "date", false], ["currency_code", "varchar(3)", false], ["net_amount", "numeric(20,4)", false], ["tax_amount", "numeric(20,4)", false], ["total_amount", "numeric(20,4)", false], ["status", "varchar(64)", false], ["journal_entry_id", "uuid", true], ["legal_entity_id", "uuid", false], ["counterparty_kind", "varchar(32)", false], ["employee_id", "uuid", true]], "settlement_allocation": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["payment_id", "uuid", false], ["document_id", "uuid", false], ["allocated_amount", "numeric(20,4)", false], ["payment_amount", "numeric(20,4)", false], ["exchange_rate", "numeric(20,6)", false], ["allocated_at", "timestamptz", false], ["reversal_of_id", "uuid", true], ["functional_amount", "numeric(20,6)", false], ["fx_difference_amount", "numeric(20,6)", false], ["legal_entity_id", "uuid", false], ["payment_currency_code", "varchar(3)", false], ["document_currency_code", "varchar(3)", false], ["functional_currency_code", "varchar(3)", false], ["exchange_mode", "varchar(16)", false], ["rate_revision_id", "uuid", true], ["payment_valuation_id", "uuid", false], ["debt_valuation_id", "uuid", false], ["policy_revision_id", "uuid", false], ["rounding_policy_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["original_digest", "varchar(64)", false], ["counterparty_kind", "varchar(32)", false], ["partner_id", "uuid", true], ["employee_id", "uuid", true], ["payment_counterparty_line_id", "uuid", true], ["balance_effective_on", "date", false], ["effective_date_basis", "varchar(64)", false]], "allocation_valuation_snapshot": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["allocation_id", "uuid", false], ["payment_id", "uuid", false], ["document_id", "uuid", false], ["payment_valuation_id", "uuid", false], ["debt_valuation_id", "uuid", false], ["functional_currency_code", "varchar(3)", false], ["payment_carrying_base", "numeric(20,4)", false], ["debt_carrying_base", "numeric(20,4)", false], ["fx_difference_base", "numeric(20,4)", false], ["rounding_policy_revision_id", "uuid", false], ["algorithm_revision_id", "uuid", false], ["receipt_id", "uuid", false]], "settlement_allocation_reversal": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["allocation_id", "uuid", false], ["payment_id", "uuid", false], ["document_id", "uuid", false], ["valuation_snapshot_id", "uuid", false], ["document_currency_code", "varchar(3)", false], ["payment_currency_code", "varchar(3)", false], ["functional_currency_code", "varchar(3)", false], ["document_amount", "numeric(20,4)", false], ["payment_amount", "numeric(20,4)", false], ["payment_carrying_base", "numeric(20,4)", false], ["debt_carrying_base", "numeric(20,4)", false], ["fx_difference_base", "numeric(20,4)", false], ["original_digest", "varchar(64)", false], ["policy_revision_id", "uuid", false], ["approval_id", "uuid", false], ["impact_snapshot_id", "uuid", false], ["receipt_id", "uuid", false], ["balance_effective_on", "date", false], ["effective_date_basis", "varchar(64)", false]], "payment_use_scope": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["payment_id", "uuid", false], ["legal_entity_id", "uuid", false], ["currency_code", "varchar(3)", false], ["economic_use_key", "varchar(200)", false], ["row_version", "bigint", false], ["current_event_id", "uuid", false], ["creation_receipt_id", "uuid", false], ["source_schema_revision_id", "uuid", false], ["source_document_revision_id", "uuid", false], ["source_digest", "varchar(64)", false]], "payment_use_event": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["scope_id", "uuid", false], ["payment_id", "uuid", false], ["legal_entity_id", "uuid", false], ["currency_code", "varchar(3)", false], ["previous_event_id", "uuid", true], ["allocation_mode", "varchar(32)", false], ["amount_payment", "numeric(20,4)", false], ["origin_kind", "varchar(32)", false], ["trade_settlement_id", "uuid", true], ["commodity_trade_id", "uuid", true], ["bill_event_id", "uuid", true], ["bill_id", "uuid", true], ["settlement_allocation_id", "uuid", true], ["source_schema_revision_id", "uuid", false], ["source_document_revision_id", "uuid", false], ["source_digest", "varchar(64)", false], ["policy_revision_id", "uuid", false], ["approval_id", "uuid", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["effective_at", "timestamptz", false], ["source_event_key", "varchar(128)", false]], "outbox_event": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["event_key", "varchar(64)", false], ["aggregate_type", "varchar(64)", false], ["aggregate_id", "uuid", false], ["aggregate_version", "bigint", false], ["event_type", "varchar(64)", false], ["payload", "jsonb", false], ["occurred_at", "timestamptz", false], ["status", "varchar(64)", false], ["published_at", "timestamptz", true]], "payroll_liability_control": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["liability_root_id", "uuid", false], ["employee_id", "uuid", false], ["legal_entity_id", "uuid", false], ["liability_period_id", "uuid", false], ["currency_code", "varchar(3)", false], ["row_version", "bigint", false], ["current_basis_id", "uuid", false], ["last_receipt_id", "uuid", false], ["liability_namespace", "varchar(128)", false], ["liability_key", "varchar(200)", false], ["identity_schema_revision_id", "uuid", false], ["identity_document_revision_id", "uuid", false], ["identity_digest", "varchar(64)", false]] };
function assertReconciliationLocalRow(table, row) {
  const definition = fields[table];
  if (!definition || !row || typeof row !== "object" || Array.isArray(row)) throw Error("\u672A\u5177\u540DLOCAL\u8868\u6216\u8BB0\u5F55");
  const expected = definition.map((c) => c[0]);
  if (Object.keys(row).length !== expected.length || Object.keys(row).some((k) => !expected.includes(k))) throw Error(table + "\u5217\u96C6\u5408\u4E0D\u7B26");
  for (const [name, type, nullable] of definition) {
    const v = row[name], fail = () => {
      throw Error(table + "." + name + "\u987B\u539F\u7C7B\u578B " + type);
    };
    if (v === null) {
      if (!nullable) fail();
      continue;
    }
    if (v === void 0) fail();
    if (type === "uuid") {
      if (typeof v !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) fail();
    } else if (type === "bigint") {
      if (typeof v !== "string" || !/^-?(?:0|[1-9][0-9]{0,18})$/.test(v) || BigInt(v) < -9223372036854775808n || BigInt(v) > 9223372036854775807n) fail();
    } else if (type === "integer") {
      if (!Number.isInteger(v) || v < -2147483648 || v > 2147483647) fail();
    } else if (type === "date") {
      if (!dateOnly(v)) fail();
    } else if (type === "timestamptz") {
      if (typeof v !== "string" || !dateOnly(v.slice(0, 10)) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(v) || !Number.isFinite(Date.parse(v))) fail();
    } else if (type.startsWith("numeric")) {
      const scale = Number(type.match(/,(\d+)\)/)?.[1]);
      try {
        decimal(v, scale);
      } catch {
        fail();
      }
    } else if (type === "jsonb") {
      try {
        const walk = (x) => {
          if (x === null || typeof x === "string" || typeof x === "boolean") return;
          if (typeof x === "number" && Number.isFinite(x)) return;
          if (Array.isArray(x)) {
            x.forEach(walk);
            return;
          }
          if (x && typeof x === "object") {
            Object.values(x).forEach(walk);
            return;
          }
          fail();
        };
        walk(v);
        JSON.stringify(v);
      } catch {
        fail();
      }
    } else if (type.startsWith("varchar")) {
      const length = Number(type.match(/\((\d+)\)/)?.[1]);
      if (typeof v !== "string" || [...v].length > length) fail();
    } else fail();
  }
  return true;
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationSources.mjs
var reconciliationProfile = "PAYROLL-RECONCILE-LOCAL161.1";
var uid = () => crypto.randomUUID();
var copy2 = (v) => structuredClone(v);
var sid = (n) => "19400000-0000-4000-8000-" + String(n).padStart(12, "0");
var roles = ["initial_scope", "policy", "bank_statement", "beneficiary", "line_resolution", "conversion", "initial_receipt", "prior_allocation_authority", "payment_evidence"];
function localReconciliationDocumentStore(originals = []) {
  const documents = copy2(originals), ids = new Set(documents.map((d) => d.reference.documentRevisionId));
  if (ids.size !== documents.length) throw Error("\u6E05\u507F\u6587\u6863\u8EAB\u4EFD\u91CD\u590D");
  return { documents, async add(role, body) {
    if (!roles.includes(role)) throw Error("\u672A\u5177\u540D\u6E05\u507FLOCAL\u89D2\u8272");
    const reference = { documentRevisionId: uid(), schemaRevisionId: sid(1e3 + roles.indexOf(role)), digest: await digest(body) };
    ids.add(reference.documentRevisionId);
    documents.push({ reference, codec: reconciliationProfile + "." + role, localSchemaRole: role, formalIssuerIssued: false, body: copy2(body) });
    return freeze(copy2(reference));
  }, resolve(reference) {
    const d = documents.find((d2) => d2.reference.documentRevisionId === reference?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(reference)) throw Error("\u6E05\u507F\u6587\u6863\u5B8C\u6574\u4E09\u5F15\u7528\u4E0D\u7B26");
    return freeze(copy2(d.body));
  } };
}
var columns = (ref, prefix = "source") => ({ [prefix + "_schema_revision_id"]: ref.schemaRevisionId, [prefix + "_document_revision_id"]: ref.documentRevisionId, [prefix + "_digest"]: ref.digest });
function clearingContentReference(ref) {
  return freeze({ id: ref.documentRevisionId, contentSchemaRevisionId: ref.schemaRevisionId, contentDigest: ref.digest });
}
async function explicitLocalReconciliationSource(input, store) {
  const origin = freeze(copy2(input));
  await verifyReconciliationPublicationOrigin(origin);
  const initial = origin.initialLedgerAtPublication, paid = origin.initialPaidProjection, old = paid.statements[0], oldPayment = paid.payments[0], oldControl = paid.liabilityControls[0];
  const evidence = origin.original.effect.documents.find((d) => d.reference.documentRevisionId === origin.initialPaidExplanation.documentRevisionId)?.body;
  if (!old || !oldPayment || !oldControl || paid.statements.length !== 1 || paid.payments.length !== 1 || evidence?.localInitialAllocationSet?.length !== 1 || old.amount !== "80.0000" || oldPayment.amount !== "70.0000" || oldControl.paidNet !== "70.0000" || oldControl.remaining !== "10.0000") throw Error("\u672C\u5177\u540DLOCAL\u521D\u59CB\u6765\u6E90\u4EC5\u652F\u6301\u660E\u786E\u539F80/70/10\uFF0C\u672A\u77E5\u6E90\u4E0D\u80FD\u8865\u5168");
  const prior = evidence.localInitialAllocationSet[0], oldStatement = initial.statements.find((s) => s.id === old.id), oldBasis = initial.bases.find((b) => b.id === old.basisId), statements = origin.original.effect.objects.payroll_employee_statement;
  if (prior.id !== "19300000-0000-4000-8000-000000000033" || prior.paymentId !== oldPayment.id || prior.statementId !== old.id || prior.payrollAmount !== "70.0000" || !oldStatement || !oldBasis || statements.length !== 2 || statements.reduce((a, s) => a + decimal(s.net_payable_amount), 0n) !== 27900000n) throw Error("\u5177\u540D\u539Fallocation\u6216\u53D1\u5E03\u8D23\u4EFB\u4E0E\u5B8C\u6574\u6765\u6E90\u4E0D\u7B26");
  const tenant2 = initial.run.tenant_id, legal = oldStatement.legal_entity_id, currency2 = oldStatement.currency_code, employeeIds = statements.map((s) => s.employee_id), actor4 = sid(1), time = "2026-10-28T13:00:00.000000+08:00", date = "2026-10-28";
  if (currency2 !== "CNY" || new Set(employeeIds).size !== 2 || !employeeIds.includes(old.employeeId) || oldStatement.liability_root_id !== old.id || oldBasis.primary_statement_id !== old.id) throw Error("\u5177\u540D\u5408\u6210\u6765\u6E90\u5458\u5DE5/\u539F\u5E01/\u539F\u8D23\u4EFB\u4E0D\u7B26");
  const fixtureKey = "LOCAL-CLEARING-80-70:" + origin.reader.publicationCaseId;
  const policy = await store.add("policy", { profileCode: reconciliationProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, currencyCode: currency2, threeIndependentNaturalPersonsRequired: true, allocationKeepsOriginalStatement: true, refundRequiresNewIncoming: true, paymentVersionIsImmutableTechnicalAnchor: true, formalPolicyIssued: false });
  const policyId = sid(20), roundingId = sid(21), algorithmId = sid(22), commandId = sid(23), bankAccountId = sid(24);
  const initialReceipts = [], initialReceiptEvidence = [];
  const initialReceipt = async (label) => {
    const ref = await store.add("initial_receipt", { profileCode: reconciliationProfile, fixtureKey, kind: "explicit_synthetic_initial_fact_not_new_command_effect", label, formalReceiptIssued: false }), id2 = uid();
    initialReceipts.push({ id: id2, tenant_id: tenant2, created_at: time, row_version: "1", command_code: "LOCAL.reconciliationInitialFact", idempotency_key: id2, payload_digest: ref.digest, actor_id: actor4, outcome: "local_fixture_initial", completed_at: null });
    initialReceiptEvidence.push({ receiptId: id2, source: ref });
    return id2;
  };
  const payments = [], valuations = [], bankEvents = [], lines = [], revisions = [];
  async function bankPayment({ id: id2, direction, amount: amount2, employeeId = null, runId = null, label, parts }) {
    const receiptId = await initialReceipt(label), rootId = uid(), valuationId = uid();
    const body = { schemaVersion: reconciliationProfile + ".bank_statement", fixtureKey, tenantId: tenant2, legalEntityId: legal, currencyCode: currency2, bankAccountId, paymentId: id2, eventNamespace: "LOCAL-BANK-SYNTHETIC", eventKey: fixtureKey + ":" + label, direction, amount: amount2, valueDate: date, rootEventId: rootId, beneficiaries: parts.map((p, i) => ({ employeeId: p.employeeId, amount: p.amount, lineKey: label + ":beneficiary:" + i, componentEventId: uid() })), actualExternalBankEvidence: false };
    if (parts.reduce((n, p) => n + decimal(p.amount), 0n) !== decimal(amount2)) throw Error("\u5177\u540D\u94F6\u884C\u6839\u4E0E\u4E92\u65A5\u53D7\u76CA\u5206\u91CF\u4E0D\u5B88\u6052");
    const source = await store.add("bank_statement", body), kind = runId ? "payroll_batch" : "employee";
    const payment = { id: id2, tenant_id: tenant2, created_at: time, updated_at: time, row_version: "9007199254742093", payment_no: "LOCAL-" + label, direction, partner_id: null, bank_account_id: bankAccountId, paid_on: date, amount: amount2, currency_code: currency2, method: "bank", status: "posted", journal_entry_id: null, legal_entity_id: legal, cash_vault_id: null, counterparty_kind: kind, employee_id: employeeId, payroll_run_id: runId, source_namespace: body.eventNamespace, source_event_key: body.eventKey };
    payments.push(payment);
    const eventBase = { tenant_id: tenant2, created_at: time, created_by: actor4, bank_account_id: bankAccountId, legal_entity_id: legal, payment_id: id2, currency_code: currency2, event_namespace: body.eventNamespace, direction, occurred_at: time, ...columns(source), command_revision_id: commandId, receipt_id: receiptId };
    bankEvents.push({ ...eventBase, id: rootId, event_key: body.eventKey, event_kind: "payment_root", parent_event_id: null, amount: amount2 });
    const valuationReceipt = await initialReceipt(label + ":valuation");
    valuations.push({ id: valuationId, tenant_id: tenant2, created_at: time, created_by: actor4, payment_id: id2, legal_entity_id: legal, revision_no: 1, original_currency_code: currency2, functional_currency_code: currency2, original_amount: amount2, base_amount: amount2, valuation_mode: "identity", rate: "1.000000", rate_revision_id: null, policy_revision_id: policyId, rounding_policy_revision_id: roundingId, algorithm_revision_id: algorithmId, valued_at: time, receipt_id: valuationReceipt });
    const createdLines = [];
    for (const b of body.beneficiaries) {
      const lineId = uid(), revisionId = uid(), lineReceipt = await initialReceipt(label + ":" + b.lineKey), beneficiary = await store.add("beneficiary", { schemaVersion: reconciliationProfile + ".beneficiary", fixtureKey, paymentId: id2, bankStatement: source, bankRootId: rootId, bankComponentId: b.componentEventId, employeeId: b.employeeId, sourceLineKey: b.lineKey, confirmedAmount: b.amount, valueDate: date, formalBeneficiaryIssuerIssued: false });
      bankEvents.push({ ...eventBase, id: b.componentEventId, event_key: body.eventKey + ":" + b.lineKey, event_kind: "beneficiary_component", parent_event_id: rootId, amount: b.amount });
      const resolution = await store.add("line_resolution", { schemaVersion: reconciliationProfile + ".line_resolution", fixtureKey, lineId, revisionNo: "1", state: "confirmed", actualAmount: b.amount, valueDate: date, beneficiaryProof: beneficiary, sourceStatement: source, formalSuccessIssuerIssued: false });
      const line = { id: lineId, tenant_id: tenant2, created_at: time, created_by: actor4, payment_id: id2, payment_kind: kind, employee_id: b.employeeId, single_employee_id: kind === "employee" ? employeeId : null, payroll_run_id: runId, legal_entity_id: legal, currency_code: currency2, source_namespace: body.eventNamespace, source_event_key: body.eventKey, source_line_key: b.lineKey, evidence_kind: "bank_line", bank_event_id: b.componentEventId, ...columns(beneficiary), intended_use_revision_id: policyId, receipt_id: lineReceipt, version: "1", state: "confirmed", current_revision_id: revisionId };
      const revision = { id: revisionId, tenant_id: tenant2, created_at: time, created_by: actor4, line_id: lineId, revision_no: "1", previous_revision_id: null, state: "confirmed", actual_amount: b.amount, value_date: date, ...columns(resolution, "resolution"), approval_binding_id: null, receipt_id: lineReceipt };
      lines.push(line);
      revisions.push(revision);
      createdLines.push({ line, revision, source, beneficiary, componentId: b.componentEventId });
    }
    return { payment, valuationId, createdLines, source, receiptId };
  }
  const oldFunds = await bankPayment({ id: oldPayment.id, direction: "outgoing", amount: "70.0000", employeeId: old.employeeId, label: "ORIGINAL70", parts: [{ employeeId: old.employeeId, amount: "70.0000" }] });
  const batch = await bankPayment({ id: uid(), direction: "outgoing", amount: "3000.0000", runId: initial.run.id, label: "BATCH3000", parts: employeeIds.map((id2) => ({ employeeId: id2, amount: id2 === old.employeeId ? "2200.0000" : "800.0000" })) });
  const refund = await bankPayment({ id: uid(), direction: "incoming", amount: "20.0000", employeeId: old.employeeId, label: "NEW-INCOMING20", parts: [{ employeeId: old.employeeId, amount: "20.0000" }] });
  const originalLine = oldFunds.createdLines[0], conversion = await store.add("conversion", { schemaVersion: reconciliationProfile + ".conversion", fixtureKey, paymentId: oldPayment.id, statementId: old.id, mode: "same_currency", payrollCurrencyCode: currency2, paymentCurrencyCode: currency2, payrollAmount: "70.0000", paymentAmount: "70.0000", fxRateRevisionId: null, bookFunctionalFxAsserted: false, formalConversionIssuerIssued: false });
  const authority = await store.add("prior_allocation_authority", { profileCode: reconciliationProfile, fixtureKey, originalAllocationId: prior.id, originalPublicationPaidExplanation: origin.initialPaidExplanation, oldPaymentId: oldPayment.id, oldStatementId: old.id, originalLiabilityRootId: old.id, payrollAmount: "70.0000", meaning: "explicit independent LOCAL initial full allocation consistent with prior projection; not inferred bank evidence or new clearing approval", formalApprovalIssued: false });
  const originalRowDigest = await digest({ eventKey: oldFunds.payment.source_event_key, lineKey: originalLine.line.source_line_key }), paymentEvidence = await store.add("payment_evidence", { kind: "bank_statement", bankEvent: { kind: "existing_event", eventId: originalLine.componentId, evidence: oldFunds.source }, bankStatement: oldFunds.source, bankRowKeyDigest: originalRowDigest, beneficiaryProof: originalLine.beneficiary });
  const historicalSubject = { id: uid(), tenant_id: tenant2, created_at: time, row_version: "1", subject_kind: "payroll_employee_statement", object_id: old.id }, subjects = [historicalSubject];
  const historicalApprovalId = uid(), initialApprovals = [{ id: historicalApprovalId, tenant_id: tenant2, created_at: time, updated_at: time, row_version: "1", requester_id: actor4, workflow_code: "LOCAL-INITIAL-ALLOCATION", workflow_version: 1, status: "approved", route_rule_revision_id: null, command_code: null, payload_digest: null, dependency_digest: authority.digest, subject_id: historicalSubject.id }], initialApprovalBindings = [{ approvalId: historicalApprovalId, source: authority, semantics: "explicit synthetic initial historical authority only; never approval for a new clearing command" }];
  const originalAllocation = { id: prior.id, tenant_id: tenant2, created_at: time, created_by: actor4, effective_at: time, command_revision_id: commandId, receipt_id: await initialReceipt("ORIGINAL-ALLOCATION70"), policy_revision_id: policyId, approval_id: historicalApprovalId, evidence_revision_id: originalLine.beneficiary.documentRevisionId, statement_id: old.id, employee_id: old.employeeId, legal_entity_id: legal, payment_id: oldPayment.id, payment_valuation_id: oldFunds.valuationId, payroll_currency_code: currency2, payment_currency_code: currency2, payroll_amount: "70.0000", payment_amount: "70.0000", valuation_mode: "same_currency", fx_rate_revision_id: null, conversion_schema_revision_id: conversion.schemaRevisionId, conversion_document_revision_id: conversion.documentRevisionId, bank_statement_document_revision_id: oldFunds.source.documentRevisionId, bank_row_key_digest: originalRowDigest, allocation_kind: "allocate", original_allocation_id: null, payment_evidence_kind: "bank_statement", payment_evidence_schema_revision_id: paymentEvidence.schemaRevisionId, payment_evidence_document_revision_id: paymentEvidence.documentRevisionId, payment_evidence_digest: paymentEvidence.digest, bank_event_id: originalLine.componentId, source_event_key: fixtureKey + ":ORIGINAL70:allocate", liability_basis_id: oldBasis.id, liability_root_id: old.id, liability_period_id: oldStatement.liability_period_id, payment_counterparty_line_id: originalLine.line.id };
  const scope = await store.add("initial_scope", { profileCode: reconciliationProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, currencyCode: currency2, originPublicationCaseId: origin.reader.publicationCaseId, originPublicationReceiptId: origin.reader.receiptId, explicitSyntheticDataset: true, paymentIds: payments.map((p) => p.id), stableLineIds: lines.map((l) => l.id), initialPayrollAllocationIds: [prior.id], initialSettlementAllocationIds: [], initialSettlementReversalIds: [], initialUseScopeIds: [], initialUseEventIds: [], initialOtherConsumerIds: [], initialFinancialDocumentIds: [], initialAllocationValuationIds: [], initialPurposeAttributionIds: [], absenceMeaning: "all named LOCAL initial fixture tables explicitly enumerated here; no claim of absence in external systems", sourceCompletenessInExternalSystemsEstablished: false });
  return freeze({ profileCode: reconciliationProfile, fixtureKey, sourceOnlyNotCurrentHeads: true, scope, policy, policyRevisionId: policyId, accounts: [{ id: actor4, naturalPersonId: sid(11), role: "author", name: "\u6E05\u507F\u7ECF\u529E" }, { id: sid(2), naturalPersonId: sid(12), role: "validator", name: "\u72EC\u7ACB\u6E05\u507F\u6821\u9A8C" }, { id: sid(3), naturalPersonId: sid(13), role: "approver", name: "\u72EC\u7ACB\u6E05\u507F\u6279\u51C6" }], bankAccountProjection: { id: bankAccountId, tenant_id: tenant2, legal_entity_id: legal, currency_code: currency2 }, payments, valuations, bankEvents, lines, revisions, initialReceipts, initialReceiptEvidence, initialApprovals, initialApprovalBindings, subjects, payrollAllocations: [originalAllocation], financialDocuments: [], allocationValuations: [], purposeAttributions: [], settlementAllocations: [], settlementReversals: [], useScopes: [], useEvents: [], otherConsumers: [], selections: { batchPaymentId: batch.payment.id, refundPaymentId: refund.payment.id, originalPaymentId: oldPayment.id }, newClearingApprovalGranted: false, nativeSourceUsedGatesPassed: false, formalBankOrIssuerIssued: false });
}
async function verifyLocalReconciliationSourceContent(input, originInput, documentsInput) {
  const s = freeze(copy2(input)), origin = freeze(copy2(originInput)), documents = freeze(copy2(documentsInput));
  await verifyReconciliationPublicationOrigin(origin);
  if (s.profileCode !== reconciliationProfile || s.sourceOnlyNotCurrentHeads !== true || s.newClearingApprovalGranted !== false || s.nativeSourceUsedGatesPassed !== false || s.formalBankOrIssuerIssued !== false) throw Error("\u521D\u59CB\u5185\u5BB9\u4E0D\u6388\u5F53\u524D\u6E90/\u6279\u51C6/\u94F6\u884C\u6267\u884C");
  for (const [key, table] of [["payments", "payment"], ["valuations", "payment_valuation_snapshot"], ["bankEvents", "payment_bank_event"], ["lines", "payment_counterparty_line"], ["revisions", "payment_counterparty_line_revision"], ["payrollAllocations", "payroll_payment_allocation"], ["initialReceipts", "command_receipt"], ["initialApprovals", "approval_instance"], ["subjects", "business_subject"]]) {
    if (!Array.isArray(s[key])) throw Error("\u521D\u59CB\u8BB0\u5F55\u96C6\u5408\u7F3A\u5931 " + key);
    for (const row of s[key]) assertReconciliationLocalRow(table, row);
  }
  const docs = /* @__PURE__ */ new Map();
  for (const d of documents) {
    if (docs.has(d.reference?.documentRevisionId) || d.codec !== reconciliationProfile + "." + d.localSchemaRole || !roles.includes(d.localSchemaRole) || d.formalIssuerIssued !== false || d.reference.schemaRevisionId !== sid(1e3 + roles.indexOf(d.localSchemaRole)) || await digest(d.body) !== d.reference.digest) throw Error("LOCAL\u6E05\u507F\u6E90\u5E03\u5C40/\u539F\u6587/\u6458\u8981\u4E0D\u7B26");
    docs.set(d.reference.documentRevisionId, d);
  }
  const resolve = (ref, role) => {
    const d = docs.get(ref?.documentRevisionId);
    if (!d || d.localSchemaRole !== role || canonical(ref) !== canonical(d.reference)) throw Error("LOCAL\u6E05\u507F\u4E09\u5F15\u7528\u6216\u89D2\u8272\u4E0D\u7B26");
    return d.body;
  };
  const refFrom2 = (r, prefix = "source") => ({ documentRevisionId: r[prefix + "_document_revision_id"], schemaRevisionId: r[prefix + "_schema_revision_id"], digest: r[prefix + "_digest"] });
  const scope = resolve(s.scope, "initial_scope"), policy = resolve(s.policy, "policy"), tenant2 = origin.initialLedgerAtPublication.run.tenant_id;
  const unique = (rows, label) => {
    if (!Array.isArray(rows)) throw Error(label + "\u7F3A\u5B8C\u6574\u6570\u7EC4");
    const m2 = /* @__PURE__ */ new Map();
    for (const r of rows) {
      if (!r || typeof r.id !== "string" || !r.id || m2.has(r.id) || r.tenant_id !== tenant2) throw Error(label + "\u8EAB\u4EFD\u91CD\u590D/\u79DF\u6237\u4E0D\u7B26");
      m2.set(r.id, r);
    }
    return m2;
  };
  const payments = unique(s.payments, "\u539F\u6B3E"), lines = unique(s.lines, "\u6210\u529F\u884C"), revisions = unique(s.revisions, "\u786E\u8BA4\u7248"), events = unique(s.bankEvents, "\u94F6\u884C\u4E8B\u4EF6"), receipts = unique(s.initialReceipts, "\u521D\u59CB\u56DE\u6267"), approvals = unique(s.initialApprovals, "\u521D\u59CB\u5386\u53F2\u6279\u51C6"), subjects = unique(s.subjects, "\u521D\u59CB\u8D23\u4EFB\u76EE\u5F55");
  unique(s.valuations, "\u539F\u4F30\u503C");
  const same5 = (a2, b, keys) => keys.every((k) => typeof a2[k] === "string" && a2[k] === b[k]), positive4 = (v) => {
    const n = decimal(v);
    if (n <= 0n) throw Error("\u6765\u6E90\u91CF\u987B\u771F\u5B9E\u6B63\u6570");
    return n;
  };
  const absence = ["financialDocuments", "allocationValuations", "purposeAttributions", "settlementAllocations", "settlementReversals", "useScopes", "useEvents", "otherConsumers"];
  for (const k of absence) if (!Array.isArray(s[k]) || s[k].length) throw Error("\u6B64\u51FD\u6570\u4EC5\u6838\u660E\u786E\u65E0\u5176\u5B83\u6D88\u8D39\u7684\u521D\u59CBfixture\uFF0C\u4E0D\u4EE3\u63D0\u4EA4\u540Ecollector");
  if (s.initialReceiptEvidence.length !== receipts.size || new Set(s.initialReceiptEvidence.map((b) => b.receiptId)).size !== receipts.size || s.initialApprovalBindings.length !== approvals.size || new Set(s.initialApprovalBindings.map((b) => b.approvalId)).size !== approvals.size) throw Error("\u521D\u59CB\u56DE\u6267/\u5386\u53F2\u6279\u51C6\u4F9D\u636E\u4E0D\u5B8C\u6574");
  for (const binding of s.initialReceiptEvidence) {
    const row = receipts.get(binding.receiptId), body = resolve(binding.source, "initial_receipt");
    if (!row || docs.has(row.id) || row.command_code !== "LOCAL.reconciliationInitialFact" || row.payload_digest !== binding.source.digest || row.outcome !== "local_fixture_initial" || row.completed_at !== null || body.fixtureKey !== s.fixtureKey || body.kind !== "explicit_synthetic_initial_fact_not_new_command_effect" || body.formalReceiptIssued !== false) throw Error("\u521D\u59CB\u6E90\u56DE\u6267\u4E0D\u662F\u65B0\u547D\u4EE4\u6548\u679C\uFF0C\u6587\u6863ID\u4E0D\u80FD\u5192receipt\u7236");
  }
  for (const rows of [s.valuations, s.bankEvents, s.lines, s.revisions, s.payrollAllocations]) for (const row of rows) if (!receipts.has(row.receipt_id)) throw Error("\u5B9E\u9645\u521D\u59CB\u6E90receipt\u5F15\u7528\u65AD\u94FE");
  const originalProjection = origin.initialPaidProjection.payments[0], oldStatement = origin.initialLedgerAtPublication.statements.find((x) => x.id === origin.initialPaidProjection.statements[0].id);
  if (s.payments.length !== 3 || s.lines.length !== 4 || s.revisions.length !== 4 || s.valuations.length !== 3 || s.bankEvents.length !== 7 || s.payrollAllocations.length !== 1 || s.selections.originalPaymentId !== originalProjection.id || new Set(Object.values(s.selections)).size !== 3) throw Error("\u5177\u540D\u521D\u59CB\u8D44\u91D1/\u6210\u529F\u884C\u96C6\u5408\u4E0D\u5B8C\u6574");
  if (s.fixtureKey !== "LOCAL-CLEARING-80-70:" + origin.reader.publicationCaseId || scope.fixtureKey !== s.fixtureKey || policy.fixtureKey !== s.fixtureKey || scope.originPublicationCaseId !== origin.reader.publicationCaseId || scope.originPublicationReceiptId !== origin.reader.receiptId || scope.tenantId !== tenant2 || scope.legalEntityId !== oldStatement.legal_entity_id || scope.currencyCode !== "CNY" || scope.explicitSyntheticDataset !== true || scope.sourceCompletenessInExternalSystemsEstablished !== false) throw Error("\u521D\u59CB\u5B8C\u6574LOCAL\u8303\u56F4\u4E0E\u53D1\u5E03\u8D77\u6E90\u4E0D\u7B26");
  const equalIds = (a2, b) => canonical([...a2].sort()) === canonical([...b].sort());
  if (!equalIds(scope.paymentIds, payments.keys()) || !equalIds(scope.stableLineIds, lines.keys()) || !equalIds(scope.initialPayrollAllocationIds, s.payrollAllocations.map((a2) => a2.id)) || ["initialSettlementAllocationIds", "initialSettlementReversalIds", "initialUseScopeIds", "initialUseEventIds", "initialOtherConsumerIds", "initialFinancialDocumentIds", "initialAllocationValuationIds", "initialPurposeAttributionIds"].some((k) => !Array.isArray(scope[k]) || scope[k].length)) throw Error("\u663E\u5F0F\u521D\u59CB\u5168\u96C6\u4E0E\u8303\u56F4\u6587\u6863\u4E0D\u7B26");
  const sourceKeys = /* @__PURE__ */ new Set(), lineKeys = /* @__PURE__ */ new Set(), eventKeys = /* @__PURE__ */ new Set();
  for (const p2 of s.payments) {
    const isBatch = p2.id === s.selections.batchPaymentId, isRefund = p2.id === s.selections.refundPaymentId;
    if (p2.amount !== (isBatch ? "3000.0000" : isRefund ? "20.0000" : "70.0000") || p2.direction !== (isRefund ? "incoming" : "outgoing") || p2.counterparty_kind !== (isBatch ? "payroll_batch" : "employee") || p2.partner_id !== null || p2.employee_id !== (isBatch ? null : originalProjection.employeeId) || p2.payroll_run_id !== (isBatch ? origin.initialLedgerAtPublication.run.id : null) || p2.status !== "posted" || p2.method !== "bank" || p2.cash_vault_id !== null || !dateOnly(p2.paid_on) || !/^[1-9][0-9]{0,18}$/.test(p2.row_version) || !same5(p2, s.bankAccountProjection, ["tenant_id", "legal_entity_id", "currency_code"]) || p2.bank_account_id !== s.bankAccountProjection.id) throw Error("\u5177\u540D\u539F\u6B3E\u4E09\u8EAB\u4EFD/\u539F\u91CF/\u65B9\u5411/\u8D26\u6237\u4E0D\u7B26");
    const sourceKey = canonical([p2.tenant_id, p2.source_namespace, p2.source_event_key]);
    if (sourceKeys.has(sourceKey)) throw Error("\u539F\u6B3E\u89C4\u8303\u6765\u6E90\u91CD\u590D");
    sourceKeys.add(sourceKey);
    const roots = s.bankEvents.filter((e) => e.payment_id === p2.id && e.event_kind === "payment_root");
    if (roots.length !== 1) throw Error("\u6BCF\u539F\u6B3E\u987B\u552F\u4E00\u94F6\u884C\u6839");
    const root = roots[0], statement = resolve(refFrom2(root), "bank_statement");
    if (root.parent_event_id !== null || root.amount !== p2.amount || root.event_key !== p2.source_event_key || root.event_namespace !== p2.source_namespace || !same5(root, p2, ["tenant_id", "legal_entity_id", "currency_code", "direction", "bank_account_id"]) || statement.schemaVersion !== reconciliationProfile + ".bank_statement" || statement.tenantId !== p2.tenant_id || statement.legalEntityId !== p2.legal_entity_id || statement.currencyCode !== p2.currency_code || statement.eventNamespace !== p2.source_namespace || statement.eventKey !== p2.source_event_key || statement.valueDate !== p2.paid_on || statement.paymentId !== p2.id || statement.rootEventId !== root.id || statement.amount !== p2.amount || statement.direction !== p2.direction || statement.bankAccountId !== p2.bank_account_id || statement.fixtureKey !== s.fixtureKey || statement.actualExternalBankEvidence !== false) throw Error("\u94F6\u884C\u6839\u539F\u6863\u4E0E\u539F\u6B3E\u4E0D\u7B26");
    const components = s.bankEvents.filter((e) => e.payment_id === p2.id && e.event_kind === "beneficiary_component"), currentLines = s.lines.filter((l2) => l2.payment_id === p2.id);
    if (components.reduce((a2, e) => a2 + positive4(e.amount), 0n) !== positive4(root.amount) || components.length !== statement.beneficiaries.length || components.length !== currentLines.length) throw Error("\u94F6\u884C\u6839/\u4E92\u65A5\u53D7\u76CA\u5206\u91CF\u4E0D\u5B88\u6052\uFF0C\u7EC4\u4EF6\u4E0D\u751F\u7B2C\u4E8C\u7B14\u6B3E");
    const values = s.valuations.filter((v2) => v2.payment_id === p2.id);
    if (values.length !== 1) throw Error("\u987B\u5177\u540D\u521D\u59CB\u539F\u8D44\u91D1\u4F30\u503C");
    const v = values[0];
    if (!same5(v, p2, ["tenant_id", "legal_entity_id"]) || v.original_currency_code !== p2.currency_code || v.functional_currency_code !== p2.currency_code || v.original_amount !== p2.amount || v.base_amount !== p2.amount || v.valuation_mode !== "identity" || v.rate !== "1.000000" || v.rate_revision_id !== null || v.revision_no !== 1) throw Error("\u539F\u8D44\u91D1\u4F30\u503C\u8986\u76D6\u6216\u540C\u5E01\u5206\u652F\u4E0D\u7B26");
    for (const l2 of currentLines) {
      const r = revisions.get(l2.current_revision_id), component = events.get(l2.bank_event_id), proof = resolve(refFrom2(l2), "beneficiary");
      const b = statement.beneficiaries.find((b2) => b2.componentEventId === component?.id);
      if (!r || !component || !b || !same5(l2, p2, ["tenant_id", "legal_entity_id", "currency_code"]) || l2.payment_kind !== p2.counterparty_kind || l2.single_employee_id !== (isBatch ? null : p2.employee_id) || l2.payroll_run_id !== p2.payroll_run_id || l2.evidence_kind !== "bank_line" || l2.source_namespace !== p2.source_namespace || l2.source_event_key !== p2.source_event_key || l2.source_line_key !== b.lineKey || l2.employee_id !== b.employeeId || l2.state !== "confirmed" || l2.version !== "1" || r.revision_no !== l2.version || r.line_id !== l2.id || r.state !== l2.state || r.previous_revision_id !== null || r.actual_amount !== b.amount || !dateOnly(r.value_date) || r.value_date !== statement.valueDate) throw Error("\u7A33\u5B9A\u5458\u5DE5\u6210\u529F\u884C/\u539F\u6B3E/\u5F53\u524D\u786E\u8BA4\u7236\u94FE\u4E0D\u7B26");
      if (component.parent_event_id !== root.id || component.event_kind !== "beneficiary_component" || component.amount !== r.actual_amount || !same5(component, root, ["tenant_id", "payment_id", "legal_entity_id", "bank_account_id", "direction", "currency_code"]) || canonical(refFrom2(component)) !== canonical(refFrom2(root))) throw Error("\u53D7\u76CA\u5206\u91CF\u5FC5\u987B\u5F3A\u6307\u540C\u539F\u6B3E\u771F\u5B9E\u6839");
      if (proof.schemaVersion !== reconciliationProfile + ".beneficiary" || proof.fixtureKey !== s.fixtureKey || proof.formalBeneficiaryIssuerIssued !== false || proof.employeeId !== l2.employee_id || proof.paymentId !== p2.id || proof.bankRootId !== root.id || proof.bankComponentId !== component.id || proof.sourceLineKey !== l2.source_line_key || proof.confirmedAmount !== r.actual_amount || proof.valueDate !== r.value_date || canonical(proof.bankStatement) !== canonical(refFrom2(root))) throw Error("\u53D7\u76CA\u539F\u6587\u4E0E\u5B9E\u9645\u6210\u529F\u884C\u4E0D\u7B26");
      const resolution = resolve(refFrom2(r, "resolution"), "line_resolution");
      if (resolution.schemaVersion !== reconciliationProfile + ".line_resolution" || resolution.fixtureKey !== s.fixtureKey || resolution.formalSuccessIssuerIssued !== false || canonical(resolution.sourceStatement) !== canonical(refFrom2(root)) || resolution.lineId !== l2.id || resolution.revisionNo !== l2.version || resolution.state !== r.state || resolution.actualAmount !== r.actual_amount || resolution.valueDate !== r.value_date || canonical(resolution.beneficiaryProof) !== canonical(refFrom2(l2))) throw Error("\u5F53\u524D\u786E\u8BA4\u7248\u539F\u6587\u4E0D\u7B26");
      const lineKey = canonical([l2.tenant_id, l2.source_namespace, l2.source_event_key, l2.source_line_key]);
      if (lineKeys.has(lineKey)) throw Error("\u7A33\u5B9A\u6210\u529F\u6765\u6E90\u884C\u91CD\u590D");
      lineKeys.add(lineKey);
    }
  }
  for (const e of s.bankEvents) {
    if (!payments.has(e.payment_id) || !["payment_root", "beneficiary_component"].includes(e.event_kind)) throw Error("\u94F6\u884C\u4E8B\u4EF6\u5B64\u7ACB\u6216\u79CD\u7C7B\u672A\u77E5");
    const k = canonical([e.tenant_id, e.bank_account_id, e.event_namespace, e.event_key]);
    if (eventKeys.has(k)) throw Error("\u94F6\u884C\u7A33\u5B9A\u4E8B\u4EF6\u91CD\u590D");
    eventKeys.add(k);
  }
  const a = s.payrollAllocations[0], prior = origin.original.effect.documents.find((d) => d.reference.documentRevisionId === origin.initialPaidExplanation.documentRevisionId).body.localInitialAllocationSet[0], p = payments.get(a.payment_id), l = lines.get(a.payment_counterparty_line_id), basis = origin.initialLedgerAtPublication.bases.find((b) => b.id === a.liability_basis_id);
  if (a.id !== prior.id || a.statement_id !== prior.statementId || a.payment_id !== prior.paymentId || a.liability_root_id !== oldStatement.id || a.liability_period_id !== oldStatement.liability_period_id || a.employee_id !== oldStatement.employee_id || a.payroll_amount !== "70.0000" || a.payment_amount !== "70.0000" || a.allocation_kind !== "allocate" || a.original_allocation_id !== null || a.valuation_mode !== "same_currency" || a.fx_rate_revision_id !== null || !p || !l || !basis || basis.primary_statement_id !== a.statement_id || !same5(a, p, ["tenant_id", "legal_entity_id"]) || !same5(a, l, ["tenant_id", "employee_id", "payment_id", "legal_entity_id"]) || a.payment_currency_code !== p.currency_code || a.payroll_currency_code !== oldStatement.currency_code || !s.valuations.some((v) => v.id === a.payment_valuation_id && v.payment_id === p.id)) throw Error("\u5B8C\u6574\u539F70\u5206\u914D\u4E0E\u539F\u8D23\u4EFB/\u8D44\u91D1/\u6210\u529F\u884C\u4E0D\u7B26");
  const historicalApproval = approvals.get(a.approval_id), approvalBinding = s.initialApprovalBindings.find((b) => b.approvalId === a.approval_id), authority = approvalBinding && resolve(approvalBinding.source, "prior_allocation_authority");
  if (!historicalApproval || docs.has(a.approval_id) || subjects.size !== 1 || !subjects.has(historicalApproval.subject_id) || subjects.get(historicalApproval.subject_id).subject_kind !== "payroll_employee_statement" || subjects.get(historicalApproval.subject_id).object_id !== a.statement_id || historicalApproval.subject_id === a.statement_id || historicalApproval.dependency_digest !== approvalBinding.source.digest || historicalApproval.status !== "approved" || historicalApproval.command_code !== null || historicalApproval.payload_digest !== null || authority.originalAllocationId !== a.id || authority.oldPaymentId !== a.payment_id || authority.oldStatementId !== a.statement_id || authority.formalApprovalIssued !== false) throw Error("\u539F\u5386\u53F2\u6279\u51C6\u7236\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u7528\u6587\u6863ID\u6216\u65B0\u6E05\u507F\u6279\u51C6\u4EE3\u66FF");
  const conversion = resolve({ documentRevisionId: a.conversion_document_revision_id, schemaRevisionId: a.conversion_schema_revision_id, digest: docs.get(a.conversion_document_revision_id)?.reference.digest }, "conversion");
  if (conversion.schemaVersion !== reconciliationProfile + ".conversion" || conversion.fixtureKey !== s.fixtureKey || conversion.formalConversionIssuerIssued !== false || conversion.payrollCurrencyCode !== a.payroll_currency_code || conversion.paymentCurrencyCode !== a.payment_currency_code || conversion.fxRateRevisionId !== a.fx_rate_revision_id || conversion.paymentId !== p.id || conversion.statementId !== a.statement_id || conversion.mode !== a.valuation_mode || conversion.payrollAmount !== a.payroll_amount || conversion.paymentAmount !== a.payment_amount || conversion.bookFunctionalFxAsserted !== false) throw Error("\u539F\u4E24\u5E01\u8F6C\u6362\u4E0D\u5F97\u5192\u8D26\u9762FX");
  const paymentEvidence = resolve({ documentRevisionId: a.payment_evidence_document_revision_id, schemaRevisionId: a.payment_evidence_schema_revision_id, digest: a.payment_evidence_digest }, "payment_evidence");
  if (a.payment_evidence_kind !== "bank_statement" || a.bank_event_id !== l.bank_event_id || paymentEvidence.kind !== a.payment_evidence_kind || canonical(paymentEvidence.beneficiaryProof) !== canonical(refFrom2(l)) || canonical(paymentEvidence.bankStatement) !== canonical(refFrom2(events.get(a.bank_event_id))) || paymentEvidence.bankRowKeyDigest !== a.bank_row_key_digest || canonical(paymentEvidence.bankEvent) !== canonical({ kind: "existing_event", eventId: a.bank_event_id, evidence: paymentEvidence.bankStatement })) throw Error("\u539Fallocation\u5B9E\u9645\u94F6\u884C/\u53D7\u76CA\u8BC1\u636E\u4E0D\u7B26");
  const bank = resolve(refFrom2(events.get(a.bank_event_id)), "bank_statement");
  if (a.bank_statement_document_revision_id !== refFrom2(events.get(a.bank_event_id)).documentRevisionId || a.bank_row_key_digest !== await digest({ eventKey: p.source_event_key, lineKey: l.source_line_key }) || bank.paymentId !== p.id) throw Error("\u539F\u94F6\u884C\u884C\u89C4\u8303\u6458\u8981\u4E0D\u7B26");
  return freeze({ profileCode: reconciliationProfile, contentOnly: true, paymentCount: 3, stableLineCount: 4, bankRootCount: 3, bankComponentCount: 4, initialPayrollAllocationId: a.id, initialPaidNet: "70.0000", currentClearingHeadGranted: false, newClearingApprovalGranted: false, nativeSourceUsedGatesPassed: false, externalBankEvidenceEstablished: false });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationCaseDocuments.mjs
var roles2 = ["published_origin", "intent", "source_frame", "payment_budget", "liability_state", "scope_review", "conversion", "payment_evidence", "reconciliation_source", "party_source", "party_admission", "recipient_plan", "cohort_guard", "approval_binding", "transaction_evidence", "actual_objects", "actual_uses", "payment_budget_after", "local_source_trace", "local_receipt_snapshot", "task_handoff"];
function reconciliationCaseDocumentStore(originals = []) {
  const documents = structuredClone(originals), ids = new Set(documents.map((d) => d.reference.documentRevisionId));
  if (ids.size !== documents.length) throw Error("\u6E05\u507F\u539F\u6587\u8EAB\u4EFD\u91CD\u590D");
  return { documents, async add(role, body, reservedId) {
    if (!roles2.includes(role)) throw Error("\u672A\u77E5\u6E05\u507F\u529E\u7406\u6587\u6863\u89D2\u8272");
    const id2 = reservedId ?? crypto.randomUUID();
    if (ids.has(id2)) throw Error("\u6E05\u507F\u6587\u6863ID\u91CD\u590D");
    const ref = { documentRevisionId: id2, schemaRevisionId: "19500000-0000-4000-8000-" + String(1e3 + roles2.indexOf(role)).padStart(12, "0"), digest: await digest(body) };
    ids.add(ref.documentRevisionId);
    documents.push({ reference: ref, codec: reconciliationProfile + ".case." + role, localSchemaRole: role, formalIssuerIssued: false, body: structuredClone(body) });
    return freeze(structuredClone(ref));
  }, resolve(ref) {
    const d = documents.find((d2) => d2.reference.documentRevisionId === ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref)) throw Error("\u6E05\u507F\u539F\u6587\u5B8C\u6574\u5F15\u7528\u4E0D\u7B26");
    return freeze(structuredClone(d.body));
  } };
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationArithmetic.mjs
var copy3 = (v) => structuredClone(v);
var positive = (v) => {
  const n = decimal(v);
  if (n <= 0n) throw Error("\u6E05\u507F\u539F\u4E24\u5E01\u5206\u91CF\u5FC5\u987B\u4E3A\u5DF2\u77E5\u6B63\u6570");
  return n;
};
function knownIdentity(o, keys) {
  for (const k of keys) if (typeof o[k] !== "string" || !o[k]) throw Error("\u8EAB\u4EFD\u6216\u8303\u56F4\u672A\u77E5\uFF0C\u4E0D\u75280\u66FF\u4EE3 " + k);
}
var same = (a, b, keys) => keys.every((k) => typeof a[k] === "string" && a[k] === b[k]);
var parentKeys = ["tenant_id", "statement_id", "employee_id", "legal_entity_id", "liability_root_id", "liability_period_id", "payroll_currency_code"];
var signedForPayment = (r) => r.allocation_kind === "reverse" ? -positive(r.payment_amount) : positive(r.payment_amount);
var signedForLiability = (r) => r.allocation_kind === "allocate" ? positive(r.payroll_amount) : -positive(r.payroll_amount);
function facts(input) {
  const rows = freeze(copy3(input));
  if (!Array.isArray(rows)) throw Error("\u987B\u5B8C\u6574\u5206\u914D\u4E8B\u5B9E\u6570\u7EC4\uFF0C\u7F3A\u5931\u4E0D\u586B\u7A7A");
  const byId = /* @__PURE__ */ new Map();
  for (const r of rows) {
    if (typeof r.id !== "string" || !r.id || byId.has(r.id)) throw Error("\u539F\u5206\u914D\u8EAB\u4EFD\u91CD\u590D\u6216\u7F3A\u5931");
    if (!["allocate", "reverse", "refund"].includes(r.allocation_kind)) throw Error("\u672A\u77E5\u6E05\u507F\u79CD\u7C7B\u4E0D\u5957\u6B63\u8D1F\u53F7");
    positive(r.payroll_amount);
    positive(r.payment_amount);
    for (const k of [...parentKeys, "payment_id", "payment_counterparty_line_id", "payment_currency_code"]) if (typeof r[k] !== "string" || !r[k]) throw Error("\u73B0\u4EE3\u6E05\u507F\u7F3A\u771F\u5B9E\u7236\u8EAB\u4EFD " + k);
    if (!/^[A-Z]{3}$/.test(r.payroll_currency_code) || !/^[A-Z]{3}$/.test(r.payment_currency_code)) throw Error("\u6E05\u507F\u539F\u5E01\u672A\u77E5");
    if (r.allocation_kind === "allocate" && r.original_allocation_id !== null) throw Error("\u539Fallocate\u4E0D\u80FD\u5192\u53CD\u5411\u7236");
    byId.set(r.id, r);
  }
  const unwind = /* @__PURE__ */ new Map(), reversedPayment = /* @__PURE__ */ new Map();
  for (const r of rows) {
    if (r.allocation_kind === "allocate") continue;
    const original = byId.get(r.original_allocation_id);
    if (!original || original.allocation_kind !== "allocate" || !same(r, original, parentKeys)) throw Error("\u53CD\u5411\u6216\u9000\u6B3E\u5FC5\u987B\u4FDD\u539Fallocation/statement/\u8D23\u4EFB\u7236\u94FE");
    if (r.allocation_kind === "reverse" && (r.payment_id !== original.payment_id || r.payment_currency_code !== original.payment_currency_code || r.payment_counterparty_line_id !== original.payment_counterparty_line_id)) throw Error("reverse\u5FC5\u987B\u540C\u539F\u6B3E/\u539F\u5E01/\u7A33\u5B9A\u5458\u5DE5\u6210\u529F\u884C");
    if (r.allocation_kind === "refund" && r.payment_id === original.payment_id) throw Error("refund\u987B\u771F\u5B9E\u53E6\u4E00incoming\uFF0C\u4E0D\u80FD\u91CA\u653E\u65E7outgoing");
    unwind.set(original.id, (unwind.get(original.id) ?? 0n) + positive(r.payroll_amount));
    if (r.allocation_kind === "reverse") reversedPayment.set(original.id, (reversedPayment.get(original.id) ?? 0n) + positive(r.payment_amount));
  }
  for (const [id2, n] of unwind) if (n > positive(byId.get(id2).payroll_amount)) throw Error("\u7D2F\u8BA1reverse/refund\u8D85\u8FC7\u539F\u85AA\u8D44\u5E01\u6E05\u507F\u5206\u91CF");
  for (const [id2, n] of reversedPayment) if (n > positive(byId.get(id2).payment_amount)) throw Error("\u7D2F\u8BA1reverse\u8D85\u8FC7\u539F\u4ED8\u6B3E\u5E01\u5206\u91CF");
  return rows;
}
function observedVersion(value) {
  if (typeof value !== "string" || !/^[1-9][0-9]{0,18}$/.test(value) || BigInt(value) > 9223372036854775807n) throw Error("\u987B\u539F\u6B63BIGINT\u89C2\u5BDF\u7248\u672C\u5B57\u7B26\u4E32");
  return value;
}
function payrollPaymentUsage(payment, allocations, { settlementNetUsed, otherNetUsed } = {}) {
  const p = freeze(copy3(payment));
  knownIdentity(p, ["id", "tenant_id", "legal_entity_id", "currency_code"]);
  if (!/^[A-Z]{3}$/.test(p.currency_code)) throw Error("\u539F\u4ED8\u6B3E\u5E01\u672A\u77E5");
  const rows = facts(allocations), total = positive(p.amount), settlement = decimal(settlementNetUsed), other = decimal(otherNetUsed);
  if (settlement < 0n || other < 0n) throw Error("\u5176\u5B83\u7528\u9014\u672A\u77E5\u6216\u51C0\u91CF\u4E3A\u8D1F\uFF0C\u987B\u56DE\u539F\u6E90\u6838");
  observedVersion(p.row_version);
  if (!["incoming", "outgoing"].includes(p.direction) || !["employee", "payroll_batch", "business_partner"].includes(p.counterparty_kind)) throw Error("\u539F\u6B3E\u65B9\u5411\u6216\u5BF9\u624B\u65B9\u7C7B\u578B\u672A\u77E5");
  if (p.status !== "posted") throw Error("\u53EA\u80FD\u6838\u771F\u5B9E\u5DF2\u767B\u8BB0\u539F\u6B3E\uFF0C\u4E0D\u628Adraft\u5F53\u5DF2\u53D1\u751F");
  let payroll = 0n;
  for (const r of rows.filter((r2) => r2.payment_id === p.id)) {
    if (p.counterparty_kind === "business_partner" || p.counterparty_kind === "employee" && p.employee_id !== r.employee_id || p.counterparty_kind === "payroll_batch" && p.direction !== "outgoing") throw Error("\u5DE5\u8D44\u53D7\u76CA\u4EBA\u4E0D\u80FD\u7531payment.partner\u731C\u6D4B\u6216\u501F\u53E6\u4E00\u5458\u5DE5");
    if (r.tenant_id !== p.tenant_id || r.legal_entity_id !== p.legal_entity_id || r.payment_currency_code !== p.currency_code) throw Error("\u539F\u6B3E/\u6CD5\u4EBA/\u4ED8\u6B3E\u5E01\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u8DE8\u5E01\u6C42\u548C");
    if (r.allocation_kind === "allocate" && p.direction !== "outgoing" || r.allocation_kind === "refund" && p.direction !== "incoming") throw Error("allocate\u53EA\u539F\u652F\u51FA\u3001refund\u53EA\u5B9E\u9645\u65B0\u6536\u5165");
    payroll += signedForPayment(r);
  }
  if (payroll < 0n) throw Error("\u672C\u6B3E\u786E\u8BC1reverse\u4E0D\u80FD\u8D85\u8FC7\u672C\u6B3E\u539Fallocate");
  const remaining = total - settlement - other - payroll;
  return freeze({ paymentId: p.id, paymentVersion: p.row_version, currencyCode: p.currency_code, amount: amount(total), settlementNetUsed: amount(settlement), payrollNetUsed: amount(payroll), otherNetUsed: amount(other), remainingAmount: amount(remaining), overConsumed: remaining < 0n, paymentVersionAdvanced: false });
}
function payrollLiabilityPaid(scope, allocations) {
  const s = freeze(copy3(scope));
  knownIdentity(s, ["tenant_id", "employee_id", "legal_entity_id", "liability_root_id", "liability_period_id", "currency_code"]);
  if (!/^[A-Z]{3}$/.test(s.currency_code)) throw Error("\u539F\u8D23\u4EFB\u5E01\u672A\u77E5");
  const rows = facts(allocations);
  let paid = 0n;
  const selected = rows.filter((r) => r.tenant_id === s.tenant_id && r.liability_root_id === s.liability_root_id);
  for (const r of selected) {
    if (!same(r, s, ["tenant_id", "employee_id", "legal_entity_id", "liability_root_id", "liability_period_id"]) || r.payroll_currency_code !== s.currency_code) throw Error("\u8D23\u4EFB\u539F\u6839/\u5458\u5DE5/\u6CD5\u4EBA/\u539F\u671F/\u85AA\u8D44\u5E01\u6DF7\u5408");
    paid += signedForLiability(r);
  }
  return freeze({ liabilityRootId: s.liability_root_id, currencyCode: s.currency_code, netPaid: amount(paid), matchedFactCount: String(selected.length) });
}
function payrollRecipientUsage(line, revision, allocations, { settlementNetUsed, otherNetUsed } = {}) {
  const l = freeze(copy3(line)), v = freeze(copy3(revision));
  knownIdentity(l, ["id", "tenant_id", "payment_id", "employee_id", "legal_entity_id", "currency_code", "current_revision_id"]);
  if (!/^[A-Z]{3}$/.test(l.currency_code)) throw Error("\u6210\u529F\u884C\u539F\u5E01\u672A\u77E5");
  const rows = facts(allocations);
  observedVersion(l.version);
  observedVersion(v.revision_no);
  if (v.line_id !== l.id || v.id !== l.current_revision_id || v.tenant_id !== l.tenant_id || v.state !== l.state || v.revision_no !== l.version) throw Error("\u7A33\u5B9A\u5458\u5DE5\u884C\u987B\u5B9E\u9645\u5F53\u524D\u786E\u8BA4\u7248\uFF0C\u4E0D\u7528\u65E7revision\u91CD\u5F00\u9884\u7B97");
  if (!["confirmed", "restricted", "void"].includes(v.state)) throw Error("\u6210\u529F\u884C\u72B6\u6001\u672A\u77E5");
  if (v.state === "confirmed" && !dateOnly(v.value_date) || v.value_date !== null && !dateOnly(v.value_date)) throw Error("\u6210\u529F\u884C\u987B\u771F\u5B9Evalue_date\uFF1B\u672A\u77E5\u6216\u975E\u6CD5\u65E5\u671F\u4E0D\u5F53\u786E\u8BA4");
  const settlement = decimal(settlementNetUsed), other = decimal(otherNetUsed);
  if (settlement < 0n || other < 0n) throw Error("\u6210\u529F\u884C\u5176\u5B83\u7528\u9014\u987B\u5DF2\u77E5\u975E\u8D1F\u51C0\u5360\u91CF");
  let used = 0n;
  for (const r of rows.filter((r2) => r2.payment_counterparty_line_id === l.id)) {
    if (!same(r, l, ["tenant_id", "payment_id", "employee_id", "legal_entity_id"]) || r.payment_currency_code !== l.currency_code) throw Error("\u5458\u5DE5\u6210\u529F\u884C\u4E0D\u80FD\u501F\u53E6\u4E00\u5458\u5DE5/\u4ED8\u6B3E/\u6CD5\u4EBA/\u5E01");
    used += signedForPayment(r);
  }
  if (used < 0n) throw Error("\u7A33\u5B9A\u884C\u53CD\u5411\u8D85\u8FC7\u539F\u6D88\u8D39");
  const actual = v.actual_amount === null ? null : positive(v.actual_amount);
  if (v.state === "confirmed" && actual === null || v.state === "void" && actual !== null) throw Error("\u786E\u8BA4\u884C\u987B\u5DF2\u77E5\u6B63\u91CF\uFF1Bvoid\u4E0D\u9020\u91D1\u989D");
  const payrollUsed = used;
  used += settlement + other;
  const remaining = actual === null ? null : actual - used;
  return freeze({ lineId: l.id, lineVersion: l.version, currentRevisionId: v.id, state: v.state, actualAmount: actual === null ? null : amount(actual), payrollUsedAmount: amount(payrollUsed), settlementNetUsed: amount(settlement), otherNetUsed: amount(other), usedAmount: amount(used), remainingAmount: remaining === null ? null : amount(remaining), hasPositiveArithmeticCapacity: v.state === "confirmed" && remaining !== null && remaining > 0n });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationBudget.mjs
var copy4 = (v) => structuredClone(v);
var same2 = (a, b, keys) => keys.every((k) => a[k] === b[k]);
var positive2 = (v) => {
  const n = decimal(v);
  if (n <= 0n) throw Error("\u5B9E\u9645\u5360\u91CF\u987B\u5DF2\u77E5\u6B63\u6570");
  return n;
};
var mapping = { payments: "payment", lines: "payment_counterparty_line", revisions: "payment_counterparty_line_revision", payrollAllocations: "payroll_payment_allocation", financialDocuments: "financial_document", settlementAllocations: "settlement_allocation", settlementReversals: "settlement_allocation_reversal", allocationValuations: "allocation_valuation_snapshot", useScopes: "payment_use_scope", useEvents: "payment_use_event" };
function collectReconciliationBudgetContent(input, paymentId) {
  const f = freeze(copy4(input)), maps = {};
  for (const [key, table] of Object.entries(mapping)) {
    if (!Array.isArray(f[key])) throw Error("\u987B\u5B9E\u9645\u5B8C\u6574\u96C6\u5408\uFF0C\u4E0D\u5C06\u7F3A\u5931\u5145\u7A7A " + key);
    const m2 = /* @__PURE__ */ new Map();
    for (const r of f[key]) {
      assertReconciliationLocalRow(table, r);
      if (m2.has(r.id)) throw Error(table + "\u539F\u8EAB\u4EFD\u91CD\u590D");
      m2.set(r.id, r);
    }
    maps[key] = m2;
  }
  if (!Array.isArray(f.purposeAttributions) || !Array.isArray(f.otherConsumers)) throw Error("\u7528\u9014\u53D7\u76CA\u5F52\u5C5E\u53CA\u5176\u5B83\u6D88\u8D39\u8005\u96C6\u5408\u7F3A\u5931\uFF0C\u4E0D\u9ED8\u8BA40");
  const p = maps.payments.get(paymentId);
  if (!p || !["employee", "payroll_batch"].includes(p.counterparty_kind) || p.partner_id !== null || p.counterparty_kind === "employee" && (!p.employee_id || p.payroll_run_id !== null) || p.counterparty_kind === "payroll_batch" && (p.employee_id !== null || !p.payroll_run_id || p.direction !== "outgoing")) throw Error("\u987B\u540C\u4E00\u5B9E\u9645\u5458\u5DE5\u6216\u5DE5\u8D44\u6279\u6B21\u539F\u6B3E\uFF0C\u4E0D\u80FD\u501Fpartner");
  const lineRows = f.lines.filter((l) => l.payment_id === p.id), byLine = new Map(lineRows.map((l) => [l.id, { settlement: 0n, direct: 0n, unknownDirect: false }]));
  for (const l of lineRows) {
    if (!same2(l, p, ["tenant_id", "legal_entity_id", "currency_code"]) || l.payment_kind !== p.counterparty_kind || l.single_employee_id !== (p.counterparty_kind === "employee" ? p.employee_id : null) || l.payroll_run_id !== p.payroll_run_id || p.counterparty_kind === "employee" && l.employee_id !== p.employee_id) throw Error("\u7A33\u5B9A\u6210\u529F\u884C\u4E0E\u539F\u6B3E\u771F\u5B9E\u8EAB\u4EFD\u4E0D\u7B26");
    const seen = /* @__PURE__ */ new Set();
    let r = maps.revisions.get(l.current_revision_id);
    while (r) {
      if (seen.has(r.id) || r.line_id !== l.id || r.tenant_id !== l.tenant_id) throw Error("\u6210\u529F\u884C\u5386\u53F2\u94FE\u7F3A\u5931/\u5FAA\u73AF/\u6362\u884C");
      seen.add(r.id);
      if (r.previous_revision_id === null) {
        if (r.revision_no !== "1") throw Error("\u786E\u8BA4\u7248\u7F3A\u521D\u59CB\u524D\u5E8F");
        break;
      }
      const prev = maps.revisions.get(r.previous_revision_id);
      if (!prev || BigInt(prev.revision_no) + 1n !== BigInt(r.revision_no) || !r.approval_binding_id) throw Error("\u6210\u529F\u884C\u4FEE\u8BA2\u987B\u539F\u8FDE\u7EED\u524D\u5E8F\u4E0E\u72EC\u7ACB\u6279\u51C6\u7ED1\u5B9A");
      r = prev;
    }
    if (!seen.size || f.revisions.filter((r2) => r2.line_id === l.id).some((r2) => !seen.has(r2.id))) throw Error("\u786E\u8BA4\u5386\u53F2\u4E0D\u80FD\u5206\u53C9\u6216\u6F0F\u5F53\u524D\u7236");
  }
  for (const a of f.payrollAllocations.filter((a2) => a2.payment_id === p.id)) {
    const l = maps.lines.get(a.payment_counterparty_line_id);
    if (!l || !byLine.has(l.id) || !same2(a, l, ["tenant_id", "payment_id", "employee_id", "legal_entity_id"]) || a.payment_currency_code !== l.currency_code) throw Error("\u5DE5\u8D44\u6D88\u8D39\u987B\u5B9E\u9645\u540C\u6B3E\u7A33\u5B9A\u5458\u5DE5\u884C\uFF0C\u4E0D\u80FD\u53EA\u5728\u4ED8\u6B3E\u603B\u989D\u6263\u91CF\u800C\u6F0F\u884C");
  }
  const allocations = f.settlementAllocations.filter((a) => a.payment_id === p.id), remaining = /* @__PURE__ */ new Map();
  let settlement = 0n;
  for (const a of allocations) {
    const d = maps.financialDocuments.get(a.document_id), l = maps.lines.get(a.payment_counterparty_line_id);
    if (BigInt(a.row_version) <= 0n || a.reversal_of_id !== null || p.counterparty_kind !== "employee" || a.counterparty_kind !== "employee" || a.partner_id !== null || !d || !l || !byLine.has(l.id) || !same2(a, p, ["tenant_id", "legal_entity_id", "employee_id"]) || !same2(a, d, ["tenant_id", "legal_entity_id", "counterparty_kind", "employee_id"]) || d.partner_id !== null || !same2(a, l, ["tenant_id", "payment_id", "legal_entity_id", "employee_id"]) || a.payment_currency_code !== p.currency_code || a.document_currency_code !== d.currency_code) throw Error("\u666E\u901A\u6838\u9500\u987B\u771F\u5B9E\u540C\u5458\u5DE5\u539F\u6B3E/\u6210\u529F\u884C/\u8D22\u52A1\u503A\u52A1\uFF0C\u4E0D\u62FF\u5DE5\u8D44statement\u5192\u7236");
    let pay = positive2(a.payment_amount), doc = positive2(a.allocated_amount);
    const originalPay = pay, originalDoc = doc, rs = f.settlementReversals.filter((r) => r.allocation_id === a.id);
    let paymentBase = 0n, debtBase = 0n, fx = 0n;
    for (const r of rs) {
      if (!same2(r, a, ["tenant_id", "payment_id", "document_id", "payment_currency_code", "document_currency_code", "functional_currency_code"])) throw Error("\u666E\u901A\u53CD\u5411\u5FC5\u987B\u540C\u539Fallocation\u4E24\u5E01\u4E0E\u672C\u4F4D\u7236");
      const v = maps.allocationValuations.get(r.valuation_snapshot_id);
      if (!v || v.allocation_id !== a.id || !same2(v, a, ["tenant_id", "payment_id", "document_id", "payment_valuation_id", "debt_valuation_id", "functional_currency_code"])) throw Error("\u53CD\u5411\u987B\u539F\u6838\u9500\u8D26\u9762\u5FEB\u7167\uFF0C\u4E0D\u501F\u4ECA\u65E5\u4F30\u503C");
      if (decimal(v.payment_carrying_base) < 0n || decimal(v.debt_carrying_base) < 0n || decimal(a.functional_amount, 6) !== decimal(v.debt_carrying_base) * 100n || decimal(a.fx_difference_amount, 6) !== decimal(v.fx_difference_base) * 100n || v.receipt_id !== a.receipt_id) throw Error("\u539F\u6838\u9500\u516D\u4F4D\u8D26\u9762\u6295\u5F71\u4E0E\u771F\u5B9E\u56DB\u4F4D\u5FEB\u7167/\u56DE\u6267\u4E0D\u7B26");
      pay -= positive2(r.payment_amount);
      doc -= positive2(r.document_amount);
      const pb = decimal(r.payment_carrying_base), db = decimal(r.debt_carrying_base), delta = decimal(r.fx_difference_base);
      if (pb < 0n || db < 0n || pb - db !== delta) throw Error("\u539F\u53CD\u5411\u8D26\u9762\u5206\u91CF\u4E0D\u5B88\u6052");
      const originalDelta = decimal(v.fx_difference_base);
      if (originalDelta >= 0n ? delta < 0n || delta > originalDelta : delta > 0n || delta < originalDelta) throw Error("\u9010\u6761\u53CD\u5411\u6C47\u5DEE\u987B\u4FDD\u6301\u539F\u7B26\u53F7\u53CA\u5269\u4F59\uFF0C\u4E0D\u80FD\u540E\u7EED\u76F8\u62B5\u5192\u6062\u590D");
      paymentBase += pb;
      debtBase += db;
      fx += delta;
    }
    if (pay < 0n || doc < 0n) throw Error("\u7D2F\u8BA1\u666E\u901A\u53CD\u5411\u8D85\u8FC7\u539F\u4E24\u5E01\u5206\u91CF");
    if (rs.length) {
      if (pay === 0n !== (doc === 0n)) throw Error("\u539F\u4E24\u5E01\u672B\u6B21\u6062\u590D\u5FC5\u987B\u5171\u540C\u5438\u6536\u5C3E\u5DEE");
      const v = maps.allocationValuations.get(rs[0].valuation_snapshot_id);
      if (rs.some((r) => r.valuation_snapshot_id !== v.id) || paymentBase > decimal(v.payment_carrying_base) || debtBase > decimal(v.debt_carrying_base) || decimal(v.payment_carrying_base) - decimal(v.debt_carrying_base) !== decimal(v.fx_difference_base)) throw Error("\u7D2F\u8BA1\u539F\u8D26\u9762\u6062\u590D\u8D85\u754C\u6216\u5FEB\u7167\u4E0D\u5B88\u6052");
      const originalFx = decimal(v.fx_difference_base);
      if (originalFx >= 0n ? fx < 0n || fx > originalFx : fx > 0n || fx < originalFx) throw Error("\u7D2F\u8BA1\u6062\u590D\u6C47\u5DEE\u8D85\u8FC7\u539F\u6709\u7B26\u53F7\u5206\u91CF");
      if (pay === 0n && doc === 0n && (paymentBase !== decimal(v.payment_carrying_base) || debtBase !== decimal(v.debt_carrying_base) || fx !== decimal(v.fx_difference_base))) throw Error("\u672B\u6B21\u53CD\u5411\u5FC5\u987B\u4FDD\u539F\u4E94\u7EF4\u5C3E\u5DEE");
    }
    remaining.set(a.id, { payment: pay, document: doc, originalPayment: originalPay, originalDocument: originalDoc });
    settlement += pay;
    byLine.get(l.id).settlement += pay;
  }
  for (const r of f.settlementReversals.filter((r2) => r2.payment_id === p.id)) if (!remaining.has(r.allocation_id)) throw Error("\u53CD\u5411\u7F3A\u539F\u6838\u9500\uFF0C\u4E0D\u80FD\u4EE5\u8D1F\u91CF\u91CA\u653E\u9884\u7B97");
  let direct = 0n;
  const mirrors = /* @__PURE__ */ new Map(), scopeIds = /* @__PURE__ */ new Set(), economicKeys = /* @__PURE__ */ new Set(), attributionsUsed = /* @__PURE__ */ new Set();
  for (const scope of f.useScopes.filter((s) => s.payment_id === p.id)) {
    if (!same2(scope, p, ["tenant_id", "legal_entity_id", "currency_code"]) || BigInt(scope.row_version) <= 0n || !scope.economic_use_key.trim()) throw Error("\u5F53\u524D\u7528\u9014scope\u4E0E\u539F\u6B3E\u4E0D\u7B26");
    const natural = canonical([scope.tenant_id, scope.payment_id, scope.economic_use_key]);
    if (economicKeys.has(natural)) throw Error("\u540C\u7ECF\u6D4E\u7528\u9014\u91CD\u590Dscope");
    economicKeys.add(natural);
    scopeIds.add(scope.id);
    let e = maps.useEvents.get(scope.current_event_id), head = e;
    const seen = /* @__PURE__ */ new Set(), sourceKeys = /* @__PURE__ */ new Set();
    while (e) {
      if (seen.has(e.id) || e.scope_id !== scope.id || !same2(e, scope, ["tenant_id", "payment_id", "legal_entity_id", "currency_code"]) || sourceKeys.has(e.source_event_key) || !e.source_event_key.trim()) throw Error("\u7528\u9014\u4E8B\u4EF6\u5F53\u524D\u5934/\u524D\u5E8F/\u771F\u5B9E\u6E90key\u4E0D\u7B26");
      seen.add(e.id);
      sourceKeys.add(e.source_event_key);
      if (e.origin_kind === "trade_settlement" ? !e.trade_settlement_id || !e.commodity_trade_id || e.bill_event_id !== null || e.bill_id !== null : e.origin_kind === "bill_event" ? !e.bill_event_id || !e.bill_id || e.trade_settlement_id !== null || e.commodity_trade_id !== null : true) throw Error("\u7528\u9014\u987B\u5177\u540D\u4E13\u7528\u7236\uFF0C\u4E0D\u80FD\u81EA\u7531\u731C\u6765\u6E90");
      const n = decimal(e.amount_payment);
      if (e.allocation_mode === "withdrawn" ? n !== 0n || e.settlement_allocation_id !== null : e.allocation_mode === "direct_use" ? n <= 0n || e.settlement_allocation_id !== null : e.allocation_mode === "settlement_mirror" ? n <= 0n || !e.settlement_allocation_id : true) throw Error("\u7528\u9014\u6A21\u5F0F/\u786E\u8BC1\u91CF/\u6838\u9500\u7236\u4E0D\u7B26");
      if (e.previous_event_id === null) break;
      e = maps.useEvents.get(e.previous_event_id);
      if (!e) throw Error("\u7528\u9014\u5386\u53F2\u524D\u5E8F\u7F3A\u5931");
    }
    if (!head || f.useEvents.filter((e2) => e2.scope_id === scope.id).some((e2) => !seen.has(e2.id))) throw Error("\u7528\u9014\u5F53\u524D\u5934\u7F3A\u5931\u6216\u4E8B\u4EF6\u5206\u53C9/\u672A\u5F52\u5165\u5386\u53F2");
    if (head.allocation_mode === "settlement_mirror") {
      const a = maps.settlementAllocations.get(head.settlement_allocation_id), net = remaining.get(head.settlement_allocation_id);
      if (!a || !net || !same2(head, a, ["tenant_id", "payment_id", "legal_entity_id"]) || head.currency_code !== a.payment_currency_code) throw Error("mirror\u987B\u540C\u539F\u6B3E\u771F\u5B9E\u51C0\u6838\u9500");
      const n = (mirrors.get(a.id) ?? 0n) + positive2(head.amount_payment);
      if (n > net.payment) throw Error("mirror\u8D85\u8FC7\u5F53\u524D\u51C0\u6838\u9500\uFF0C\u987B\u771F\u5B9E\u91CD\u5F52direct\u4E0D\u80FD\u91CA\u653E\u7528\u9014");
      mirrors.set(a.id, n);
    }
    if (head.allocation_mode === "direct_use") {
      const n = positive2(head.amount_payment);
      direct += n;
      const parts = f.purposeAttributions.filter((a) => a.scopeId === scope.id);
      if (!parts.length) {
        for (const value of byLine.values()) value.unknownDirect = true;
        continue;
      }
      let sum = 0n;
      const assigned = /* @__PURE__ */ new Set();
      for (const part of parts) {
        if (part.eventId !== head.id || part.paymentId !== p.id || part.tenantId !== p.tenant_id || part.legalEntityId !== p.legal_entity_id || part.currencyCode !== p.currency_code || assigned.has(part.lineId)) throw Error("\u7528\u9014\u53D7\u76CA\u5F52\u5C5E\u987B\u56FA\u5B9A\u5F53\u524Devent/\u540C\u6B3E\u6CD5\u4EBA\u5E01\u4E0E\u7A33\u5B9A\u884C");
        assigned.add(part.lineId);
        attributionsUsed.add(part);
        const value = positive2(part.amountPayment);
        sum += value;
        if (part.lineId !== null) {
          if (part.kind !== "employee_line") throw Error("\u5458\u5DE5\u884C\u7528\u9014\u5F52\u5C5E\u987B\u5177\u540D\u5E03\u5C40");
          const l = maps.lines.get(part.lineId);
          if (!l || !byLine.has(l.id) || part.employeeId !== l.employee_id) throw Error("\u7528\u9014\u53D7\u76CA\u5F52\u5C5E\u4E0D\u80FD\u501F\u522B\u6B3E\u6216\u53E6\u4E00\u5458\u5DE5");
          byLine.get(l.id).direct += value;
        } else if (part.employeeId !== null || part.kind !== "outside_employee_lines") throw Error("\u884C\u5916\u7528\u9014\u9700\u663E\u5F0F\u5177\u540D\uFF0C\u672A\u77E5\u4E0D\u5145NULL\u5F52\u96F6");
      }
      if (sum !== n) throw Error("\u5F53\u524D\u76F4\u63A5\u7528\u9014\u5168\u90E8\u53D7\u76CA\u5F52\u5C5E\u987B\u5B88\u6052\uFF0C\u4E0D\u628A\u672A\u77E5\u4F59\u91CF\u88650");
    }
  }
  for (const e of f.useEvents.filter((e2) => e2.payment_id === p.id)) if (!scopeIds.has(e.scope_id)) throw Error("\u7528\u9014\u4E8B\u4EF6\u7F3A\u5B9E\u9645scope");
  for (const part of f.purposeAttributions.filter((a) => a.paymentId === p.id)) if (!attributionsUsed.has(part)) throw Error("\u7528\u9014\u53D7\u76CA\u5F52\u5C5E\u6307\u8FC7\u671F/\u975Edirect\u6216\u672A\u77E5scope");
  const unknownConsumers = f.otherConsumers.filter((c) => c.payment_id === p.id);
  for (const c of f.otherConsumers) if (!c || !c.payment_id) throw Error("\u5176\u5B83\u6D88\u8D39\u8005\u7F3A\u771F\u5B9E\u539F\u6B3E\u8EAB\u4EFD");
  const raw = payrollPaymentUsage(p, f.payrollAllocations, { settlementNetUsed: amount(settlement), otherNetUsed: amount(direct) }), root = unknownConsumers.length ? { ...raw, remainingAmount: null, overConsumed: null, knownOtherNetUsed: raw.otherNetUsed, otherNetUsed: null, otherConsumerQuantityUnknown: true } : raw;
  const recipients = lineRows.map((l) => {
    const nonpay = byLine.get(l.id), raw2 = payrollRecipientUsage(l, maps.revisions.get(l.current_revision_id), f.payrollAllocations, { settlementNetUsed: amount(nonpay.settlement), otherNetUsed: amount(nonpay.direct) });
    return nonpay.unknownDirect || unknownConsumers.length ? { ...raw2, remainingAmount: null, usedAmount: null, knownUsedAmount: raw2.usedAmount, hasPositiveArithmeticCapacity: false, knownDirectAttributed: amount(nonpay.direct), otherNetUsed: null, unresolvedDirectAttribution: nonpay.unknownDirect, otherConsumerQuantityUnknown: !!unknownConsumers.length } : raw2;
  });
  return freeze({ contentOnly: true, sourceCompletenessEstablished: false, currentWriterAuthorized: false, payment: root, recipients, settlementRemaining: [...remaining].map(([allocationId, r]) => ({ allocationId, paymentRemaining: amount(r.payment), documentRemaining: amount(r.document) })), currentPurposeHeads: f.useScopes.filter((s) => s.payment_id === p.id).map((s) => ({ scopeId: s.id, scopeVersion: s.row_version, eventId: s.current_event_id })), purposeOriginProducerQualified: false, beneficiaryAttributionProducerQualified: false, unknownConsumerCount: unknownConsumers.length });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationIdentity.mjs
var reconciliationIdentity = Object.freeze({ commandCode: "payroll.reconcilePayment", unitKey: "UNIT515-3bdb6d9dbf07692bf0bbd0b2", actionVariantKey: "AV458-4b433703f299076a8b3c" });
var reconciliationModelSHA = "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63";
var reconciliationCommandRevisionId = "19500000-0000-4000-8000-000000000023";

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationEffect.mjs
var copy5 = (v) => structuredClone(v);
var uid2 = () => crypto.randomUUID();
var reconciliationBudgetLayout = Object.freeze({ schemaVersion: reconciliationProfile + ".budget-after.1", modelSha256: reconciliationModelSHA, rowCodec: "LOCAL161.exact_table_columns", requiredFields: ["schemaVersion", "tenantId", "actorId", "actionVariantKey", "commandCode", "selectedCommandRevisionId", "pureBusinessIntentDigest", "modelSha256", "layoutDigest", "sourceReadViewId", "originalLocalSource", "preparedAt", "nativeExecutionAuthorized", "actualPaymentRow", "actualSuccessfulLines", "actualLineRevisions", "allActualSettlements", "allActualReversals", "allActualPurposeScopes", "allActualPurposeEvents", "allActualPayrollAndOtherUses", "afterBudgetSnapshot", "actualReceiptId", "actualChangedObjects", "transactionAfterReadSetEvidence", "cutMeaning", "newGlobalCommittedReadViewAsserted", "futureAllowanceGranted", "complete", "missingReasons"], native139Compatible: false });
var increment = (n) => {
  const v = BigInt(n) + 1n;
  if (v > 9223372036854775807n) throw Error("\u8D23\u4EFB\u7248\u672C\u5230\u8FBEBIGINT\u4E0A\u754C");
  return String(v);
};
async function constructReconciliationEffect(context, guard, { failAt = null } = {}) {
  const c = freeze(copy5(context)), b = c.validated.business, p = c.data.payments.find((p2) => p2.id === b.payload.payment.id), sourceDocs = reconciliationCaseDocumentStore(c.documents), matchSource = sourceDocs.resolve(b.payload.reconciliationSource), approval = sourceDocs.resolve(c.approval.approvalBinding), admission = sourceDocs.resolve({ documentRevisionId: b.partyAdmission.id, schemaRevisionId: b.partyAdmission.contentSchemaRevisionId, digest: b.partyAdmission.contentDigest });
  if (admission.profileCode !== reconciliationProfile || admission.nativeExecutionAuthorized !== false || admission.localAdmissionPolicy !== "qualified_private_source_then_current_independent_approval" || "executionAuthorized" in admission) throw Error("\u987B\u65B0\u5177\u540DLOCAL\u51C6\u5165\uFF0C\u4E0D\u80FD\u5FFD\u7565\u4E8B\u524DexecutionAuthorized=false");
  const check = () => guard(), abort = (step4) => {
    if (failAt === step4) throw Error("\u6E05\u507F\u672C\u5730\u539F\u5B50\u6545\u969C\u6CE8\u5165\uFF1A" + step4 + "\uFF0C\u5168\u90E8\u56DE\u6EDA");
  }, hash = async (value) => {
    const d = await digest(value);
    check();
    return d;
  }, put = async (role, body, id2) => {
    const ref = await sourceDocs.add(role, body, id2);
    check();
    return ref;
  };
  const requestDigest = await hash(b);
  if (requestDigest !== c.validated.requestDigest || approval.requestDigest !== requestDigest || canonical(approval.business) !== canonical(b) || c.approval.approvalInstance.status !== "approved" || new Set(approval.threeIndependentPeople.map((a) => a.naturalPersonId)).size !== 3 || b.approvalRef !== c.approval.approvalInstance.id) throw Error("\u672C\u6B21\u5B8C\u6574\u8BF7\u6C42\u6216\u4E09\u5C97\u6279\u51C6\u5931\u6548");
  const transactionId = uid2(), receiptId = uid2(), snapshotId = uid2(), outboxId = uid2(), now = (/* @__PURE__ */ new Date()).toISOString().replace(/(\.\d{3})Z$/, "$1000Z"), nextData = copy5(c.data), controls = copy5(c.controls), allocations = [], changedControls = /* @__PURE__ */ new Set();
  const receiptRow = { id: receiptId, tenant_id: p.tenant_id, created_at: now, row_version: "1", command_code: reconciliationIdentity.commandCode, idempotency_key: b.idempotencyKey, payload_digest: requestDigest, actor_id: c.author.id, outcome: "posted", completed_at: now };
  assertReconciliationLocalRow("command_receipt", receiptRow);
  for (let i = 0; i < matchSource.matches.length; i++) {
    const match = matchSource.matches[i], intent = c.intent.matches[i], t = match.target, control = controls.find((x) => x.id === t.control.id), line = c.data.lines.find((x) => x.id === intent.lineId), bank = c.data.bankEvents.find((x) => x.id === line?.bank_event_id), valuation = c.data.valuations.find((x) => x.id === b.payload.paymentValuationSnapshotId);
    if (!control || control.current_basis_id !== t.currentBasisId || c.controls.find((x) => x.id === control.id).row_version !== t.control.expectedVersion || !line || line.payment_id !== p.id || line.employee_id !== t.employeeId || !bank || bank.id !== match.paymentEvidence.bankEvent.eventId || !valuation || valuation.payment_id !== p.id) throw Error("\u63D0\u4EA4\u539F\u6B3E/\u7A33\u5B9A\u884C/\u5F53\u524D\u8D23\u4EFB\u63A7\u5236\u7236\u4E0D\u7B26");
    if (match.kind !== "allocate" && await hash(c.data.payrollAllocations.find((a) => a.id === match.originalAllocationId)) !== match.originalAllocationDigest) throw Error("\u539F\u5206\u914D\u6458\u8981\u5DF2\u53D8");
    if (nextData.payrollAllocations.some((a) => a.tenant_id === p.tenant_id && a.source_event_key === match.sourceEventKey)) throw Error("\u540C\u771F\u5B9E\u5339\u914D\u4E8B\u4EF6\u5DF2\u5904\u7406\uFF0C\u4E0D\u6362caller key\u91CD\u590D\u6E05\u507F");
    const evidence = await put("payment_evidence", match.paymentEvidence), conversion = sourceDocs.resolve(match.conversion.conversion);
    if (match.conversion.kind !== "same_currency" || conversion.kind !== "same_currency" || conversion.payrollCurrencyCode !== p.currency_code || conversion.paymentCurrencyCode !== p.currency_code || conversion.payrollAmount !== intent.amount || conversion.paymentAmount !== intent.amount) throw Error("\u5F53\u524D\u5177\u540D\u8F6C\u6362\u539F\u6587\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u8865\u9ED8\u8BA4\u6C47\u7387");
    const row = { id: uid2(), tenant_id: p.tenant_id, created_at: now, created_by: c.author.id, effective_at: now, command_revision_id: reconciliationCommandRevisionId, receipt_id: receiptId, policy_revision_id: b.payload.policyRevisionId, approval_id: b.approvalRef, evidence_revision_id: evidence.documentRevisionId, statement_id: t.statementId, employee_id: t.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_valuation_id: valuation.id, payroll_currency_code: match.conversion.payrollCurrencyCode, payment_currency_code: match.conversion.paymentCurrencyCode, payroll_amount: match.conversion.payrollAmount, payment_amount: match.conversion.paymentAmount, valuation_mode: match.conversion.kind, fx_rate_revision_id: null, conversion_schema_revision_id: match.conversion.conversion.schemaRevisionId, conversion_document_revision_id: match.conversion.conversion.documentRevisionId, bank_statement_document_revision_id: match.paymentEvidence.bankStatement.documentRevisionId, bank_row_key_digest: match.paymentEvidence.bankRowKeyDigest, allocation_kind: match.kind, original_allocation_id: match.originalAllocationId ?? null, payment_evidence_kind: "bank_statement", payment_evidence_schema_revision_id: evidence.schemaRevisionId, payment_evidence_document_revision_id: evidence.documentRevisionId, payment_evidence_digest: evidence.digest, bank_event_id: bank.id, source_event_key: match.sourceEventKey, liability_basis_id: t.currentBasisId, liability_root_id: t.liabilityRootId, liability_period_id: t.liabilityPeriodId, payment_counterparty_line_id: line.id };
    assertReconciliationLocalRow("payroll_payment_allocation", row);
    allocations.push(row);
    nextData.payrollAllocations.push(row);
    changedControls.add(control.id);
    abort("allocation");
  }
  for (const id2 of changedControls) {
    const control = controls.find((c2) => c2.id === id2);
    control.row_version = increment(control.row_version);
    control.last_receipt_id = receiptId;
    assertReconciliationLocalRow("payroll_liability_control", control);
  }
  abort("control");
  const budget = collectReconciliationBudgetContent(nextData, p.id);
  if (budget.payment.remainingAmount === null || decimal(budget.payment.remainingAmount) < 0n || allocations.some((a) => {
    const line = budget.recipients.find((l) => l.lineId === a.payment_counterparty_line_id);
    return !line || line.remainingAmount === null || decimal(line.remainingAmount) < 0n;
  })) throw Error("\u5B9E\u9645\u8FFD\u52A0\u540E\u539F\u6B3E\u6216\u5458\u5DE5\u884C\u51C0\u7528\u9014\u4E0D\u8DB3");
  const matches = allocations.map((a) => {
    const control = controls.find((c2) => c2.liability_root_id === a.liability_root_id), basis = c.bases.find((b2) => b2.id === control.current_basis_id), paid = payrollLiabilityPaid({ tenant_id: control.tenant_id, employee_id: control.employee_id, legal_entity_id: control.legal_entity_id, liability_root_id: control.liability_root_id, liability_period_id: control.liability_period_id, currency_code: control.currency_code }, nextData.payrollAllocations);
    if (a.allocation_kind === "allocate" && decimal(paid.netPaid) > decimal(basis.liability_amount)) throw Error("\u5B9E\u9645\u5199\u540E\u5DE5\u8D44\u8D23\u4EFB\u8D85\u6E05\u507F");
    return { allocationId: a.id, kind: a.allocation_kind, statementId: a.statement_id, liabilityRootId: a.liability_root_id, controlId: control.id, controlVersion: control.row_version, currentBasisId: control.current_basis_id, payrollAmount: a.payroll_amount, paymentAmount: a.payment_amount, originalAllocationId: a.original_allocation_id, bankEventId: a.bank_event_id, netPaidAfter: paid.netPaid, liabilityRemainingAfter: amount(decimal(basis.liability_amount) - decimal(paid.netPaid)) };
  });
  const reserved = { actualObjects: uid2(), transactionEvidence: uid2(), uses: uid2(), budget: uid2(), trace: uid2() }, inputDocumentIds = c.documents.map((d) => d.reference.documentRevisionId), newDocumentIds = [...sourceDocs.documents.filter((d) => !inputDocumentIds.includes(d.reference.documentRevisionId)).map((d) => d.reference.documentRevisionId), ...Object.values(reserved)];
  const changed = [...newDocumentIds.map((id2) => ({ kind: "LOCAL_document_revision", id: id2, afterVersion: null })), ...allocations.map((a) => ({ kind: "payroll_payment_allocation", id: a.id, afterVersion: null })), ...controls.filter((x) => changedControls.has(x.id)).map((x) => ({ kind: "payroll_liability_control", id: x.id, afterVersion: x.row_version })), { kind: "command_receipt", id: receiptId, afterVersion: "1" }, { kind: "LOCAL_receipt_snapshot", id: snapshotId, afterVersion: null }, { kind: "outbox_event", id: outboxId, afterVersion: "1" }];
  const actualObjects = await put("actual_objects", { payroll_payment_allocation: allocations, payroll_liability_control: controls.filter((c2) => changedControls.has(c2.id)), command_receipt: receiptRow }, reserved.actualObjects), transactionEvidence = await put("transaction_evidence", { profileCode: reconciliationProfile, caseId: c.caseId, transactionId, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, inputSourceFrame: c.validated.sourceFrame, sourceReadViewId: c.sourceViewId, inputBudgetVersion: c.budgetVersion, afterLocalBudgetVersion: increment(c.budgetVersion), controlBefore: c.controls, controlAfter: controls, actualObjects, actualChangedObjects: changed, observedOnlyPaymentVersion: p.row_version, observedOnlyPublishedRunId: c.publishedRun.id, paymentMutated: false, publishedRunMutated: false, noSecondEndpoint: true, globalDatabaseCommitProven: false }, reserved.transactionEvidence), uses = await put("actual_uses", { profileCode: reconciliationProfile, paymentId: p.id, allPayrollAllocations: nextData.payrollAllocations, otherConsumers: nextData.otherConsumers, purposeAttributions: nextData.purposeAttributions }, reserved.uses);
  const budgetBody = { schemaVersion: reconciliationProfile + ".budget-after.1", tenantId: p.tenant_id, actorId: c.author.id, actionVariantKey: reconciliationIdentity.actionVariantKey, commandCode: reconciliationIdentity.commandCode, selectedCommandRevisionId: reconciliationCommandRevisionId, pureBusinessIntentDigest: requestDigest, modelSha256: reconciliationModelSHA, layoutDigest: await hash(reconciliationBudgetLayout), sourceReadViewId: c.sourceViewId, originalLocalSource: c.validated.sourceFrame, preparedAt: now, nativeExecutionAuthorized: false, actualPaymentRow: copy5(p), actualSuccessfulLines: nextData.lines.filter((l) => l.payment_id === p.id), actualLineRevisions: nextData.revisions.filter((r) => nextData.lines.some((l) => l.payment_id === p.id && l.id === r.line_id)), allActualSettlements: nextData.settlementAllocations.filter((a) => a.payment_id === p.id), allActualReversals: nextData.settlementReversals.filter((a) => a.payment_id === p.id), allActualPurposeScopes: nextData.useScopes.filter((a) => a.payment_id === p.id), allActualPurposeEvents: nextData.useEvents.filter((a) => a.payment_id === p.id), allActualPayrollAndOtherUses: uses, afterBudgetSnapshot: budget, actualReceiptId: receiptId, actualChangedObjects: changed, transactionAfterReadSetEvidence: transactionEvidence, cutMeaning: "actual_after_writes_under_original_input_view_and_actual_write_overlay", newGlobalCommittedReadViewAsserted: false, futureAllowanceGranted: false, complete: true, missingReasons: [] }, budgetRef = await put("payment_budget_after", budgetBody, reserved.budget);
  abort("budget");
  const traceBody = { profileCode: reconciliationProfile, ...reconciliationIdentity, caseId: c.caseId, transactionId, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, originalKey: b.idempotencyKey, requestDigest, inputSourceFrame: c.validated.sourceFrame, approvalBinding: c.approval.approvalBinding, paymentBudgetAfter: budgetRef, actualObjects, transactionEvidence, actualChangedObjects: changed, originReader: c.originReader, inputDocumentIds, modelSha256: reconciliationModelSHA, nativeSourceUsedGatesPassed: false, formalIssuerIssued: false }, traceRef = await put("local_source_trace", traceBody, reserved.trace);
  const result = { kind: "actual_payment_reconciled", paymentId: p.id, paymentVersion: p.row_version, paymentBudgetAfter: budgetRef, matches, sourceContextUsed: { schemaVersion: reconciliationProfile + ".source-used.1", capture: c.validated.sourceFrame, modelSha256: reconciliationModelSHA, capturedAt: now, sourceSetDigest: await hash(sourceDocs.resolve(c.validated.sourceFrame)), transactionEvidence, actualLocalExecutionOrigin: { caseId: c.caseId, transactionId, actualReceiptId: receiptId } } };
  const receipt = { receiptId, commandCode: reconciliationIdentity.commandCode, requestSchemaVersion: b.schemaVersion, idempotencyKey: b.idempotencyKey, requestDigest, completedAt: now, replayed: false }, recipientOutcome = { schemaVersion: "payment-recipient-outcome.1", registeredLineIds: [], lineRevisionIds: [], actualAllocationBindings: allocations.map((a) => ({ selector: { kind: "payroll_source_event", sourceEventKey: a.source_event_key }, recipientLineId: a.payment_counterparty_line_id, allocationId: a.id })), recipientCoverage: "complete", bankCommandSent: false, replayedAsNewEffect: false };
  const response = { schemaVersion: reconciliationProfile + ".response.1", profileCode: reconciliationProfile, entryCode: reconciliationIdentity.commandCode, tenantId: p.tenant_id, actorId: c.author.id, nativeResult: { schemaVersion: reconciliationProfile + ".result.1", status: "completed", receipt, result, recipientOutcome }, sourceUsed: clearingContentReference(traceRef), effectReceipt: { kind: "local_transaction_committed", actualReceiptId: receiptId, actualResultSnapshotId: snapshotId }, localRoleBindings: { approvalBinding: c.approval.approvalBinding, inputSourceFrame: c.validated.sourceFrame, native137RoleBindingsQualified: false, bankCommandSent: false } }, responseDigest = await hash(response);
  abort("trace");
  const employeeIds = [...new Set(c.controls.map((c2) => c2.employee_id))], presentation = { schemaVersion: reconciliationProfile + ".presentation.1", syntheticNamesOnly: true, items: allocations.map((a) => ({ allocationId: a.id, employeeId: a.employee_id, employeeLabel: "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(a.employee_id)] ?? String(employeeIds.indexOf(a.employee_id) + 1)) })) };
  const snapshotBody = { presentation, schemaVersion: reconciliationProfile + ".receipt-snapshot.1", id: snapshotId, receiptId, commandCode: reconciliationIdentity.commandCode, originalKey: b.idempotencyKey, request: b, requestDigest, response, responseDigest, canonicalizationCode: "LOCAL.sorted-keys.1", modelSha256: reconciliationModelSHA, notPhysical641CanonicalizationClaim: true }, snapshotRef = await put("local_receipt_snapshot", snapshotBody, snapshotId);
  const outbox = { id: outboxId, tenant_id: p.tenant_id, created_at: now, updated_at: now, row_version: "1", event_key: outboxId, aggregate_type: "command_receipt", aggregate_id: receiptId, aggregate_version: "1", event_type: "payroll.reconcilePayment.completed", payload: { profileCode: reconciliationProfile, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, responseDigest, responseSchemaRole: reconciliationProfile + ".response.1", privatePayrollResultRequiresPurpose: true }, occurred_at: now, status: "pending", published_at: null };
  assertReconciliationLocalRow("outbox_event", outbox);
  abort("receipt");
  return freeze({ profileCode: reconciliationProfile, transactionId, business: b, requestDigest, result, recipientOutcome, receipt, receiptRow, response, responseDigest, presentation, snapshotRef, snapshotBody, objects: { payroll_payment_allocation: allocations, payroll_liability_control: controls.filter((x) => changedControls.has(x.id)), command_receipt: receiptRow, outbox_event: outbox, local_receipt_snapshot: snapshotBody }, actualChangedObjects: changed, controlsAfter: controls, dataAfter: nextData, budgetAfter: budgetBody, budgetRef, traceBody, traceRef, documents: copy5(sourceDocs.documents), nativeSourceUsedGatesPassed: false });
}
async function verifyReconciliationEffectContent(input) {
  const e = freeze(copy5(input)), b = e.business, docs = /* @__PURE__ */ new Map();
  for (const d of e.documents) {
    if (docs.has(d.reference?.documentRevisionId) || await digest(d.body) !== d.reference.digest) throw Error("\u6E05\u507F\u7ED3\u679C\u6587\u6863\u8EAB\u4EFD/\u6458\u8981\u4E0D\u7B26");
    docs.set(d.reference.documentRevisionId, d);
  }
  const resolve = (ref) => {
    const d = docs.get(ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref)) throw Error("\u6E05\u507F\u7ED3\u679C\u5B8C\u6574\u4E09\u5F15\u7528\u65AD\u94FE");
    return d.body;
  }, source = resolve(e.traceBody.inputSourceFrame), before = source.actualCurrentData, p = before.payments.find((p2) => p2.id === e.result.paymentId), requestDigest = await digest(b);
  if (e.profileCode !== reconciliationProfile || e.traceBody.commandCode !== reconciliationIdentity.commandCode || e.traceBody.unitKey !== reconciliationIdentity.unitKey || e.traceBody.actionVariantKey !== reconciliationIdentity.actionVariantKey || e.requestDigest !== requestDigest || e.receipt.requestDigest !== requestDigest || e.receiptRow.payload_digest !== requestDigest || e.receipt.commandCode !== reconciliationIdentity.commandCode || e.receipt.requestSchemaVersion !== b.schemaVersion || e.receipt.idempotencyKey !== b.idempotencyKey || e.receipt.replayed !== false) throw Error("\u6E05\u507F\u8EAB\u4EFD\u6216\u5B8C\u6574\u539F\u8BF7\u6C42/\u56DE\u6267\u6458\u8981\u4E0D\u7B26");
  if (await digest(e.response) !== e.responseDigest || e.snapshotBody.responseDigest !== e.responseDigest || canonical(e.snapshotBody.request) !== canonical(b) || canonical(e.snapshotBody.response) !== canonical(e.response) || canonical(resolve(e.snapshotRef)) !== canonical(e.snapshotBody) || e.snapshotRef.documentRevisionId !== e.response.effectReceipt.actualResultSnapshotId || e.snapshotBody.receiptId !== e.receipt.receiptId || e.receiptRow.id !== e.receipt.receiptId) throw Error("\u6E05\u507F\u539FR\u4E0E\u5B9E\u9645\u5FEB\u7167/\u56DE\u6267\u4E0D\u7B26");
  if (!p || e.result.paymentVersion !== p.row_version || canonical(e.budgetAfter.actualPaymentRow) !== canonical(p) || canonical(resolve(e.budgetRef)) !== canonical(e.budgetAfter) || canonical(resolve(e.traceRef)) !== canonical(e.traceBody) || canonical(e.response.sourceUsed) !== canonical(clearingContentReference(e.traceRef)) || canonical(e.response.nativeResult.result) !== canonical(e.result) || canonical(e.response.nativeResult.receipt) !== canonical(e.receipt)) throw Error("\u89C2\u5BDF\u539F\u6B3E\u4E0D\u53D8\u6216\u7ED3\u679C\u6765\u6E90\u5F15\u7528\u4E0D\u7B26");
  if (e.budgetAfter.modelSha256 !== reconciliationModelSHA || e.budgetAfter.newGlobalCommittedReadViewAsserted !== false || e.budgetAfter.futureAllowanceGranted !== false || e.budgetAfter.cutMeaning !== "actual_after_writes_under_original_input_view_and_actual_write_overlay" || e.budgetAfter.actualReceiptId !== e.receiptRow.id || e.result.sourceContextUsed.capture.documentRevisionId !== b.dependencySnapshotId || canonical(e.result.sourceContextUsed.capture) !== canonical(e.traceBody.inputSourceFrame)) throw Error("\u5199\u540E\u9884\u7B97\u4E0D\u80FD\u6362\u4E8B\u524Dcapture\u6216\u6388\u672A\u6765\u989D\u5EA6");
  if (e.budgetAfter.layoutDigest !== await digest(reconciliationBudgetLayout) || canonical(Object.keys(e.budgetAfter).sort()) !== canonical([...reconciliationBudgetLayout.requiredFields].sort())) throw Error("\u5177\u540DLOCAL\u9884\u7B9730\u5B57\u6BB5\u5E03\u5C40\u4E0D\u7B26");
  const rows = e.objects.payroll_payment_allocation, sourceMatches = resolve(b.payload.reconciliationSource).matches;
  if (rows.length !== e.result.matches.length || rows.length !== sourceMatches.length || canonical(e.dataAfter.payrollAllocations) !== canonical([...before.payrollAllocations, ...rows])) throw Error("\u539F\u5206\u914D\u4E0D\u53EF\u6539\u5199\uFF0C\u65B0\u589E\u7ED3\u679C\u987B\u9010\u9879\u5B8C\u6574");
  for (const key of Object.keys(before)) if (key !== "payrollAllocations" && canonical(before[key]) !== canonical(e.dataAfter[key])) throw Error("\u6E05\u507F\u4E0D\u6539\u539F\u4ED8\u6B3E/\u53D7\u76CA\u6210\u529F/\u4F30\u503C\u6216\u5176\u5B83\u539F\u59CB\u6765\u6E90");
  if (canonical(e.presentation) !== canonical(e.snapshotBody.presentation) || e.presentation.items.length !== e.objects.payroll_payment_allocation.length || e.presentation.items.some((item) => !e.objects.payroll_payment_allocation.some((a) => a.id === item.allocationId && a.employee_id === item.employeeId))) throw Error("\u539F\u7ED3\u679C\u4E1A\u52A1\u5448\u73B0\u5FC5\u987B\u7ED1\u5B9A\u5B9E\u9645\u5206\u914D\uFF0C\u4E0D\u80FD\u6309\u4ECA\u5929\u76EE\u5F55\u91CD\u62FC");
  const expectedControls = /* @__PURE__ */ new Set(), paidByRoot = /* @__PURE__ */ new Map();
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i], m2 = sourceMatches[i], r = e.result.matches[i], c = e.controlsAfter.find((c2) => c2.id === m2.target.control.id), l = before.lines.find((l2) => l2.id === a.payment_counterparty_line_id), basis = source.bases.find((b2) => b2.id === c?.current_basis_id);
    assertReconciliationLocalRow("payroll_payment_allocation", a);
    const expected = { kind: m2.kind, statement_id: m2.target.statementId, employee_id: m2.target.employeeId, liability_root_id: m2.target.liabilityRootId, liability_period_id: m2.target.liabilityPeriodId, liability_basis_id: m2.target.currentBasisId, payroll_amount: m2.conversion.payrollAmount, payment_amount: m2.conversion.paymentAmount, source_event_key: m2.sourceEventKey };
    if (Object.entries(expected).some(([k, v]) => a[k === "kind" ? "allocation_kind" : k] !== v) || a.receipt_id !== e.receiptRow.id || a.approval_id !== b.approvalRef || a.payment_id !== p.id || !l || l.payment_id !== p.id || l.employee_id !== a.employee_id || a.bank_event_id !== l.bank_event_id || canonical(resolve({ documentRevisionId: a.payment_evidence_document_revision_id, schemaRevisionId: a.payment_evidence_schema_revision_id, digest: a.payment_evidence_digest })) !== canonical(m2.paymentEvidence)) throw Error("\u65B0\u589E\u5206\u914D\u4E0D\u662F\u672C\u6B21\u771F\u5B9E\u539F\u5339\u914D/\u5458\u5DE5\u6210\u529F\u884C/\u6279\u51C6");
    expectedControls.add(c.id);
    const paid = payrollLiabilityPaid({ tenant_id: c.tenant_id, employee_id: c.employee_id, legal_entity_id: c.legal_entity_id, liability_root_id: c.liability_root_id, liability_period_id: c.liability_period_id, currency_code: c.currency_code }, e.dataAfter.payrollAllocations);
    paidByRoot.set(c.id, paid.netPaid);
    if (r.allocationId !== a.id || r.kind !== a.allocation_kind || r.statementId !== a.statement_id || r.liabilityRootId !== a.liability_root_id || r.controlId !== c.id || r.controlVersion !== c.row_version || r.currentBasisId !== c.current_basis_id || r.payrollAmount !== a.payroll_amount || r.paymentAmount !== a.payment_amount || r.originalAllocationId !== a.original_allocation_id || r.bankEventId !== a.bank_event_id || r.netPaidAfter !== paid.netPaid || r.liabilityRemainingAfter !== amount(decimal(basis.liability_amount) - decimal(paid.netPaid))) throw Error("\u6E05\u507F\u7ED3\u679C\u5B9E\u9645\u5F53\u524D\u8D23\u4EFB\u4F59\u989D\u4E0D\u7B26");
  }
  if (e.controlsAfter.length !== source.controls.length) throw Error("\u6E05\u507F\u4E0D\u5F97\u65B0\u751F\u8D23\u4EFB\u6839");
  for (const original of source.controls) {
    const current = e.controlsAfter.find((c) => c.id === original.id);
    assertReconciliationLocalRow("payroll_liability_control", current);
    const expected = expectedControls.has(original.id) ? { ...copy5(original), row_version: increment(original.row_version), last_receipt_id: e.receiptRow.id } : original;
    if (canonical(current) !== canonical(expected)) throw Error("\u5B9E\u9645\u8D23\u4EFBCAS\u53EA\u80FD\u672C\u6B21\u540C\u6839\u4E00\u6B21\u63A8\u8FDB\uFF0Cbasis\u4E0D\u6362");
  }
  if (canonical(collectReconciliationBudgetContent(e.dataAfter, p.id)) !== canonical(e.budgetAfter.afterBudgetSnapshot) || canonical(e.actualChangedObjects) !== canonical(e.budgetAfter.actualChangedObjects) || e.actualChangedObjects.some((c) => ["payment", "payroll_run", "payroll_liability_basis", "payroll_employee_statement"].includes(c.kind))) throw Error("\u5B9E\u9645\u5199\u540E\u9884\u7B97/\u5199\u96C6\u5305\u542B\u672A\u6539\u5199\u5BF9\u8C61");
  const actualNewDocs = e.documents.filter((d) => !e.traceBody.inputDocumentIds.includes(d.reference.documentRevisionId)).map((d) => d.reference.documentRevisionId).sort(), listedNewDocs = e.actualChangedObjects.filter((x) => ["LOCAL_document_revision", "LOCAL_receipt_snapshot"].includes(x.kind)).map((x) => x.id).sort();
  if (canonical(actualNewDocs) !== canonical(listedNewDocs)) throw Error("\u5B9E\u9645\u8FFD\u52A0LOCAL\u6587\u6863\u4E0E\u5199\u96C6\u4E0D\u5B8C\u6574");
  assertReconciliationLocalRow("command_receipt", e.receiptRow);
  assertReconciliationLocalRow("outbox_event", e.objects.outbox_event);
  if (e.objects.outbox_event.aggregate_id !== e.receiptRow.id || e.objects.outbox_event.payload.responseDigest !== e.responseDigest || e.objects.outbox_event.payload.actualResultSnapshotId !== e.snapshotBody.id || e.objects.outbox_event.event_type !== "payroll.reconcilePayment.completed") throw Error("\u672C\u6B21\u5B8C\u6210\u4E8B\u4EF6\u4E0E\u539F\u56DE\u6267/\u7ED3\u679C\u4E0D\u7B26");
  return freeze({ contentOnly: true, profileCode: reconciliationProfile, newAllocationCount: rows.length, changedControlCount: expectedControls.size, paymentVersionUnchanged: true, nativeSourceUsedGatesPassed: false, doesNotGrantExecution: true });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationCase.mjs
var version2 = "p1903-clearing.2";
var vault2 = /* @__PURE__ */ new Map();
var copy6 = (v) => structuredClone(v);
var uid3 = () => crypto.randomUUID();
var step = (n) => {
  const v = BigInt(n) + 1n;
  if (v > 9223372036854775807n) throw Error("BIGINT\u5F53\u524D\u7248\u672C\u5DF2\u5230\u4E0A\u754C");
  return String(v);
};
function frame2(input) {
  const s = freeze(copy6(input)), v = vault2.get(s?.caseId);
  if (!v || s.modelVersion !== version2 || v.head !== canonical(s)) throw Error("\u6E05\u507F\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u5F52\u6863\u91CD\u5EFA");
  return { s, v };
}
function access2(s, source = false) {
  if (!s.online || !s.permissions.read || s.purpose !== "payroll") throw Error("\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u804C\u8D23\u4E0D\u542B\u5185\u90E8\u6E05\u507F");
  if (source && !s.permissions.sourceRead) throw Error("\u7ED3\u679C\u8BFB\u53D6\u4E0D\u6388\u5F53\u524D\u6E05\u507F\u5B8C\u6574\u6765\u6E90");
}
function live(s, v, write = true) {
  frame2(s);
  access2(s, true);
  if (write && !s.permissions.write) throw Error("\u6E05\u507F\u529E\u7406\u804C\u8D23\u672A\u6062\u590D");
  const publication2 = v.getPublication(), wage = v.getWage(), origin = checkReconciliationPublicationOrigin(v.token, publication2, wage);
  if (write && (wage.source.period.status !== "open" || canonical(wage.source.period) !== canonical(v.postingPeriod))) throw Error("\u5F53\u524D\u771F\u5B9E\u5165\u8D26\u671F\u95F4\u5173\u95ED\u6216\u89C2\u5BDF\u5DF2\u53D8");
  if (canonical(origin.reader) !== canonical(v.originReader)) throw Error("\u987B\u663E\u5F0F\u91CD\u8BFB\u6D3B\u8D77\u6E90\uFF0C\u4E0D\u91CD\u7F6E\u6E05\u507F\u5F53\u524D\u5934");
  frame2(s);
  if (!v.initialContentVerified) throw Error("\u521D\u59CB\u5177\u540D\u6765\u6E90\u672A\u901A\u8FC7\u79C1\u6709\u751F\u4EA7\u8005\u6838\u9A8C");
  return origin;
}
function save(s, v) {
  const next4 = freeze(copy6(s));
  v.head = canonical(next4);
  return next4;
}
function actor(s, v, role) {
  const a = v.source.accounts.find((a2) => a2.id === s.actorId);
  if (!a || role && a.role !== role) throw Error(role === "validator" ? "\u672C\u6B65\u987B\u72EC\u7ACB\u6E05\u507F\u6821\u9A8C\u4EBA" : role === "approver" ? "\u672C\u6B65\u987B\u72EC\u7ACB\u6E05\u507F\u6279\u51C6\u4EBA" : "\u672C\u6B65\u987B\u539F\u6E05\u507F\u7ECF\u529E");
  return a;
}
var next = (s, stage = s.stage) => ({ ...copy6(s), generation: step(s.generation), stage });
function note(value) {
  if (typeof value !== "string" || !value.trim() || [...value].length > 2e3) throw Error("\u672C\u5C97\u8BF4\u660E\u987B1\u81F32000\u4E2A\u5B57\u7B26");
  return value;
}
var dataStamp = (v) => canonical({ sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, originReader: v.originReader, postingPeriod: v.postingPeriod, data: v.data, controls: v.controls, bases: v.bases, statements: v.statements });
function assertDraft(v) {
  if (!v.proposal || v.proposal.dataStamp !== dataStamp(v)) throw Error("\u51C6\u5907\u6765\u6E90\u6216\u9884\u7B97\u5DF2\u53D8\uFF0C\u987B\u91CD\u65B0\u63D0\u8BF7");
}
async function createReconciliationCase(getPublication, getWage) {
  if (typeof getPublication !== "function" || typeof getWage !== "function") throw Error("\u987B\u4E24\u4E2A\u5B9E\u9645\u53EA\u8BFB\u6D3Bowner getter");
  const token = reservePublicationReconciliation(getPublication(), getWage());
  let bound = false;
  try {
    const origin = reservedReconciliationOrigin(token), initialStore = localReconciliationDocumentStore(), source = await explicitLocalReconciliationSource(origin, initialStore);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    await verifyLocalReconciliationSourceContent(source, origin, initialStore.documents);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const caseId = uid3(), subjectTime = (/* @__PURE__ */ new Date()).toISOString(), paymentSubjects = source.payments.map((p) => ({ id: uid3(), tenant_id: p.tenant_id, created_at: subjectTime, row_version: "1", subject_kind: "payment", object_id: p.id }));
    for (const row of paymentSubjects) assertReconciliationLocalRow("business_subject", row);
    const v = { token, getPublication, getWage, origin, originReader: copy6(origin.reader), source, data: copy6(source), controls: copy6(origin.initialLedgerAtPublication.controls), bases: copy6(origin.initialLedgerAtPublication.bases), statements: copy6(origin.initialLedgerAtPublication.statements), paymentSubjects, postingPeriod: null, sourceViewId: uid3(), budgetVersion: "1", initialContentVerified: true, originals: /* @__PURE__ */ new Map(), completedReceipts: [], completedSnapshots: [], outbox: [], handoffs: [], documents: reconciliationCaseDocumentStore(initialStore.documents), proposal: null, validated: null, approval: null, history: [], inFlight: false, head: null };
    const s = { modelVersion: version2, caseId, generation: "1", actorId: source.accounts[0].id, purpose: "payroll", online: true, permissions: { read: true, sourceRead: true, write: true }, stage: "idle", attempts: [] };
    const finalPublication = getPublication(), finalWage = getWage(), current = checkReconciliationPublicationOrigin(token, finalPublication, finalWage);
    v.postingPeriod = copy6(finalWage.source.period);
    if (canonical(current.reader) !== canonical(origin.reader)) throw Error("\u6765\u6E90\u521D\u59CB\u5316\u671F\u95F4\u89C2\u5BDF\u5DF2\u53D8");
    bindPublicationReconciliation(token, caseId);
    bound = true;
    vault2.set(caseId, v);
    return save(s, v);
  } catch (e) {
    if (!bound) abandonReconciliationReservation(token);
    throw e;
  }
}
function transitionReconciliationCase(input, action, value) {
  const { s, v } = frame2(input), n = next(s);
  if (!["restore_read", "online", "purpose"].includes(action)) access2(s);
  if (action === "actor") {
    if (!v.source.accounts.some((a) => a.id === value)) throw Error("\u4E0D\u5728\u5177\u540D\u672C\u5730\u5C97\u4F4D\u76EE\u5F55");
    n.actorId = value;
  } else if (["revoke_read", "restore_read", "revoke_write", "restore_write", "revoke_source", "restore_source"].includes(action)) {
    const kind = action.endsWith("read") ? "read" : action.endsWith("write") ? "write" : "sourceRead";
    n.permissions[kind] = action.startsWith("restore");
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "online") {
    if (typeof value !== "boolean") throw Error("\u8FDE\u63A5\u72B6\u6001\u987B\u660E\u786E");
    n.online = value;
  } else if (action === "purpose") {
    if (!["payroll", "self", "shared", "management"].includes(value)) throw Error("\u672A\u77E5\u672C\u5730\u76EE\u7684");
    n.purpose = value;
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "new_review") {
    if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u529E\u7406\u4E2D\u6216\u539F\u952E\u672A\u77E5\uFF0C\u4E0D\u80FD\u91CD\u5F00\u8BF7\u6C42");
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else throw Error("\u672A\u77E5\u6E05\u507F\u5448\u73B0\u52A8\u4F5C");
  return save(n, v);
}
function reobserveReconciliationCase(input) {
  const { s, v } = frame2(input);
  access2(s, true);
  if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u5148\u67E5\u539F\u672A\u77E5\u56DE\u6267\uFF0C\u4E0D\u4EE5\u91CD\u8BFB\u66FF\u4EE3\u6062\u590D");
  const sourceViewId = uid3(), publication2 = v.getPublication(), wage = v.getWage(), result = reobserveReconciliationPublicationOrigin(v.token, publication2, wage);
  frame2(s);
  v.postingPeriod = copy6(wage.source.period);
  v.originReader = copy6(result.reader);
  v.sourceViewId = sourceViewId;
  v.proposal = null;
  v.validated = null;
  v.approval = null;
  return save(next(s, "idle"), v);
}
function normalizeIntent(v, input) {
  if (!input || typeof input !== "object" || Object.keys(input).sort().join("|") !== "businessDate|matches|paymentId|reason") throw Error("\u987B\u5B8C\u6574\u539F\u6B3E\u3001\u4E1A\u52A1\u65E5\u3001\u8BF4\u660E\u4E0E\u9010\u9879\u5339\u914D\uFF0C\u4E0D\u63A5\u53D7\u989D\u5916\u540E\u53F0\u5B57\u6BB5");
  note(input.reason);
  if (!dateOnly(input.businessDate) || input.businessDate < v.postingPeriod.startsOn || input.businessDate > v.postingPeriod.endsOn || !Array.isArray(input.matches) || input.matches.length < 1 || input.matches.length > 500) throw Error("\u987B\u771F\u5B9E\u4E1A\u52A1\u65E5\u548C1\u81F3500\u9879\u5339\u914D");
  const p = v.data.payments.find((p2) => p2.id === input.paymentId);
  if (!p) throw Error("\u987B\u5177\u540D\u5B9E\u9645\u539F\u6B3E");
  const duplicate = /* @__PURE__ */ new Set();
  const matches = input.matches.map((m2) => {
    const allowed = m2?.kind === "allocate" ? ["amount", "kind", "lineId", "statementId"] : ["amount", "kind", "lineId", "originalAllocationId", "statementId"];
    if (!m2 || Object.keys(m2).sort().join("|") !== allowed.sort().join("|") || !["allocate", "reverse", "refund"].includes(m2.kind) || decimal(m2.amount) <= 0n) throw Error("\u5339\u914D\u79CD\u7C7B\u3001\u539F\u7236\u548C\u6B63\u91CF\u7F3A\u5931");
    const statement = v.statements.find((s) => s.id === m2.statementId), line = v.data.lines.find((l) => l.id === m2.lineId), control = statement && v.controls.find((c) => c.liability_root_id === statement.liability_root_id), basis = control && v.bases.find((b) => b.id === control.current_basis_id), original = m2.kind === "allocate" ? null : v.data.payrollAllocations.find((a) => a.id === m2.originalAllocationId);
    if (!statement || !line || !control || !basis || statement.tenant_id !== p.tenant_id || statement.legal_entity_id !== p.legal_entity_id || line.payment_id !== p.id || line.employee_id !== statement.employee_id || statement.currency_code !== p.currency_code) throw Error("\u5F53\u524D\u5177\u540D\u540C\u5E01\u6765\u6E90/\u5458\u5DE5/\u6CD5\u4EBA/\u7A33\u5B9A\u884C\u4E0D\u7B26\uFF1B\u5176\u5B83\u8F6C\u6362\u987B\u5B9E\u9645\u5177\u540D\u6765\u6E90");
    if (m2.kind === "allocate" ? p.direction !== "outgoing" || basis.primary_statement_id !== statement.id : !original || original.allocation_kind !== "allocate" || original.statement_id !== statement.id || original.liability_root_id !== control.liability_root_id || original.employee_id !== line.employee_id || m2.kind === "reverse" && (p.id !== original.payment_id || line.id !== original.payment_counterparty_line_id) || m2.kind === "refund" && (p.direction !== "incoming" || p.id === original.payment_id)) throw Error("\u539F\u6B3E\u65B9\u5411/\u539F\u5206\u914D/\u539Fstatement\u5F3A\u7236\u4E0D\u7B26");
    const unique = canonical([m2.kind, line.id, statement.id, original?.id ?? null]);
    if (duplicate.has(unique)) throw Error("\u672C\u6B21\u539F\u5339\u914D\u91CD\u590D");
    duplicate.add(unique);
    return { ...copy6(m2), amount: amount(decimal(m2.amount)), employeeId: statement.employee_id, liabilityRootId: control.liability_root_id, liabilityPeriodId: statement.liability_period_id, controlId: control.id, controlVersion: control.row_version, currentBasisId: basis.id };
  });
  return freeze({ paymentId: p.id, businessDate: input.businessDate, reason: input.reason, matches });
}
function preview(v, intent) {
  const p = v.data.payments.find((p2) => p2.id === intent.paymentId), rows = intent.matches.map((m2, i) => ({ ...copy6(v.data.payrollAllocations[0]), id: "19500000-0000-4000-8000-" + String(5e3 + i).padStart(12, "0"), statement_id: m2.statementId, employee_id: m2.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_counterparty_line_id: m2.lineId, payroll_currency_code: p.currency_code, payment_currency_code: p.currency_code, payroll_amount: m2.amount, payment_amount: m2.amount, allocation_kind: m2.kind, original_allocation_id: m2.originalAllocationId ?? null, liability_basis_id: m2.currentBasisId, liability_root_id: m2.liabilityRootId, liability_period_id: m2.liabilityPeriodId })), prospective = { ...copy6(v.data), payrollAllocations: [...copy6(v.data.payrollAllocations), ...rows] }, before = collectReconciliationBudgetContent(v.data, p.id), after = collectReconciliationBudgetContent(prospective, p.id);
  if (after.payment.remainingAmount === null || decimal(after.payment.remainingAmount) < 0n) throw Error("\u540C\u539F\u6B3E\u5B8C\u6574\u7528\u9014\u9884\u7B97\u4E0D\u8DB3\u6216\u672A\u77E5");
  for (const m2 of intent.matches) {
    const line = before.recipients.find((l) => l.lineId === m2.lineId), lineAfter = after.recipients.find((l) => l.lineId === m2.lineId);
    if (!line || line.state !== "confirmed" || line.remainingAmount === null || !lineAfter || lineAfter.remainingAmount === null || decimal(lineAfter.remainingAmount) < 0n) throw Error("\u7A33\u5B9A\u5458\u5DE5\u884C\u987B\u5DF2\u8BC1\u3001\u5F53\u524D\u660E\u786E\u4E14\u4E0D\u80FD\u8D85\u914D");
    const control = v.controls.find((c) => c.id === m2.controlId), basis = v.bases.find((b) => b.id === control.current_basis_id), scope = { tenant_id: control.tenant_id, employee_id: control.employee_id, legal_entity_id: control.legal_entity_id, liability_root_id: control.liability_root_id, liability_period_id: control.liability_period_id, currency_code: control.currency_code }, paid = payrollLiabilityPaid(scope, prospective.payrollAllocations);
    if (m2.kind === "allocate" && decimal(paid.netPaid) > decimal(basis.liability_amount)) throw Error("\u5B9E\u9645\u5DE5\u8D44\u8D23\u4EFB\u5269\u4F59\u4E0D\u8DB3\uFF0C\u4E0D\u6309\u94F6\u884C\u6B3E\u989D\u591A\u6E05\u507F");
  }
  return freeze({ paymentBefore: before, projectedPaymentAfter: after, simulationOnly: true });
}
async function submitReconciliationReview(input, intentInput) {
  const captured = freeze(copy6({ input, intentInput })), { s, v } = frame2(captured.input);
  live(s, v);
  const author = actor(s, v, "author");
  if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u6E05\u507F\u5C01\u5B58\u4E2D\u6216\u539F\u952E\u672A\u77E5");
  v.inFlight = true;
  try {
    const intent = normalizeIntent(v, captured.intentInput), calculation = preview(v, intent), stamp = dataStamp(v), docs = reconciliationCaseDocumentStore(v.documents.documents), intentRef = await docs.add("intent", { profileCode: reconciliationProfile, ...reconciliationIdentity, author: copy6(author), intent, calculation, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion });
    live(s, v);
    v.proposal = { author: copy6(author), intent, calculation, intentRef, dataStamp: stamp };
    v.validated = null;
    v.approval = null;
    v.documents = docs;
    v.history.push({ kind: "proposed", intentRef });
    return save(next(s, "proposed"), v);
  } finally {
    v.inFlight = false;
  }
}
async function validateReconciliationReview(input, reason) {
  const { s, v } = frame2(input);
  live(s, v);
  const reviewer = actor(s, v, "validator");
  note(reason);
  assertDraft(v);
  if (s.stage !== "proposed" || v.inFlight || reviewer.naturalPersonId === v.proposal.author.naturalPersonId) throw Error("\u987B\u53E6\u4E00\u81EA\u7136\u4EBA\u9010\u9879\u6838\u6E90\uFF0C\u4E0D\u80FD\u81EA\u6821");
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore(v.documents.documents), proposal = copy6(v.proposal), stamp = proposal.dataStamp, calculation = preview(v, proposal.intent), key = uid3().replaceAll("-", ""), approvalId = uid3(), now = (/* @__PURE__ */ new Date()).toISOString(), p = v.data.payments.find((p2) => p2.id === proposal.intent.paymentId), subject = v.paymentSubjects.find((s2) => s2.object_id === p.id), valuation = v.data.valuations.find((x) => x.payment_id === p.id), put = async (role, body) => {
      const ref = await docs.add(role, body);
      live(s, v);
      if (dataStamp(v) !== stamp) throw Error("\u6838\u9A8C\u671F\u95F4\u5B8C\u6574\u9884\u7B97\u6765\u6E90\u5DF2\u53D8");
      return ref;
    };
    const sourceFrame = await put("source_frame", { profileCode: reconciliationProfile, ...reconciliationIdentity, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, originReader: v.originReader, origin: v.origin, initialSourceScope: v.source.scope, actualCurrentData: v.data, actualCompletedReceipts: v.completedReceipts, actualCompletedSnapshotRefs: v.completedSnapshots, postingPeriod: v.postingPeriod, controls: v.controls, bases: v.bases, statements: v.statements, formalProducerIssued: false }), budgetRef = await put("payment_budget", { profileCode: reconciliationProfile, sourceFrame, actualSharedBudget: calculation.paymentBefore, sourceCompletenessForNative139Established: false });
    const scopeReview = await put("scope_review", { profileCode: reconciliationProfile, intentRef: proposal.intentRef, sourceFrame, budgetRef, reviewer: copy6(reviewer), reason, matchedEmployeeIds: proposal.intent.matches.map((m2) => m2.employeeId), matchedStableLineIds: proposal.intent.matches.map((m2) => m2.lineId), sourceScopeReviewOnly: true, newCommandApproved: false });
    const states = [], matches = [];
    for (const m2 of proposal.intent.matches) {
      const control = v.controls.find((c) => c.id === m2.controlId), basis = v.bases.find((b) => b.id === m2.currentBasisId), line = v.data.lines.find((l) => l.id === m2.lineId), bank = v.data.bankEvents.find((e) => e.id === line.bank_event_id), bankStatement = { documentRevisionId: bank.source_document_revision_id, schemaRevisionId: bank.source_schema_revision_id, digest: bank.source_digest }, beneficiary = { documentRevisionId: line.source_document_revision_id, schemaRevisionId: line.source_schema_revision_id, digest: line.source_digest };
      states.push(await put("liability_state", { profileCode: reconciliationProfile, sourceFrame, control, basis, allOriginalAllocations: v.data.payrollAllocations.filter((a) => a.liability_root_id === m2.liabilityRootId) }));
      const conversion = await put("conversion", { profileCode: reconciliationProfile, paymentId: p.id, statementId: m2.statementId, payrollCurrencyCode: p.currency_code, paymentCurrencyCode: p.currency_code, payrollAmount: m2.amount, paymentAmount: m2.amount, kind: "same_currency", scopeReview, bookFxAsserted: false }), bankRowKeyDigest = await digest({ eventKey: p.source_event_key, lineKey: line.source_line_key });
      live(s, v);
      const paymentEvidence = { kind: "bank_statement", bankEvent: { kind: "existing_event", eventId: bank.id, evidence: bankStatement }, bankStatement, bankRowKeyDigest, beneficiaryProof: beneficiary };
      const sourceEventKey = "local-match1:" + await digest({ namespace: p.source_namespace, event: p.source_event_key, line: line.source_line_key, root: m2.liabilityRootId, controlVersion: m2.controlVersion, kind: m2.kind, originalAllocationId: m2.originalAllocationId ?? null });
      live(s, v);
      const match = { kind: m2.kind, target: { statementId: m2.statementId, employeeId: m2.employeeId, liabilityRootId: m2.liabilityRootId, liabilityPeriodId: m2.liabilityPeriodId, control: { id: m2.controlId, expectedVersion: m2.controlVersion }, currentBasisId: m2.currentBasisId }, conversion: { kind: "same_currency", payrollCurrencyCode: p.currency_code, paymentCurrencyCode: p.currency_code, payrollAmount: m2.amount, paymentAmount: m2.amount, conversion }, paymentEvidence, sourceEventKey };
      if (m2.originalAllocationId) {
        match.originalAllocationId = m2.originalAllocationId;
        match.originalAllocationDigest = await digest(v.data.payrollAllocations.find((a) => a.id === m2.originalAllocationId));
        live(s, v);
      }
      matches.push(match);
    }
    const reconciliationSource = await put("reconciliation_source", { paymentId: p.id, paymentBudget: budgetRef, liabilityStates: states, liabilityStateChunks: [], matches, bankOrCashSource: sourceFrame, scopeApproval: scopeReview, completeness: "complete" }), partySource = await put("party_source", { profileCode: reconciliationProfile, sourceFrame, payment: p, valuation, actualSelectedLines: v.data.lines.filter((l) => proposal.intent.matches.some((m2) => m2.lineId === l.id)), sourceUsedIsNative139: false }), partyAdmission = await put("party_admission", { profileCode: reconciliationProfile, partySource, sourceFrame, scopeReview, actualSharedBudget: calculation.paymentBefore, initializerCodecVerifiedByPrivateOwner: true, nativeExecutionAuthorized: false, localAdmissionPolicy: "qualified_private_source_then_current_independent_approval", formalIssuerIssued: false }), recipientPlan = await put("recipient_plan", { profileCode: reconciliationProfile, commandCode: reconciliationIdentity.commandCode, decision: "use_existing_lines", entries: matches.map((m2, i) => ({ sourceEventKey: m2.sourceEventKey, lineId: proposal.intent.matches[i].lineId, currentRevisionId: v.data.lines.find((l) => l.id === proposal.intent.matches[i].lineId).current_revision_id })), scopeReview, bankCommandIssued: false, nativeExecutionAuthorized: false, localAdmissionPolicy: "existing_confirmed_lines_under_private_owner" }), cohortGuard = await put("cohort_guard", { profileCode: reconciliationProfile, sourceFrame, partySource, partyAdmission, recipientPlan, actualPaymentId: p.id, actualEmployeeIds: proposal.intent.matches.map((m2) => m2.employeeId), sourceScopeReview: scopeReview, formalIssuerIssued: false });
    const sourceWatermarkDigest = await digest({ sourceFrame, partySource, partyAdmission, recipientPlan, cohortGuard, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion });
    live(s, v);
    const business = { schemaVersion: "u21-payment-identity.design.2.native464", idempotencyKey: key, businessDate: proposal.intent.businessDate, reason: proposal.intent.reason, approvalRef: approvalId, dependencySnapshotId: sourceFrame.documentRevisionId, subjectId: subject.id, payload: { payment: { id: p.id, expectedVersion: p.row_version }, paymentValuationSnapshotId: valuation.id, legalEntityId: p.legal_entity_id, policyRevisionId: v.source.policyRevisionId, reconciliationSource, sourceWatermarkDigest }, partySource: clearingContentReference(partySource), partyAdmission: clearingContentReference(partyAdmission), recipientPlan: clearingContentReference(recipientPlan), cohortGuard: clearingContentReference(cohortGuard) }, requestDigest = await digest(business);
    live(s, v);
    const approvalInstance = { id: approvalId, tenant_id: p.tenant_id, created_at: now, updated_at: now, row_version: "1", requester_id: proposal.author.id, workflow_code: "LOCAL-PAYROLL-CLEARING-THREE", workflow_version: 1, status: "pending", route_rule_revision_id: null, command_code: reconciliationIdentity.commandCode, payload_digest: requestDigest, dependency_digest: sourceWatermarkDigest, subject_id: subject.id };
    assertReconciliationLocalRow("approval_instance", approvalInstance);
    const validated = { business, requestDigest, approvalInstance, sourceFrame, scopeReview, reviewer: copy6(reviewer), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, dataStamp: stamp };
    live(s, v);
    assertDraft(v);
    v.validated = freeze(copy6(validated));
    v.approval = null;
    v.documents = docs;
    v.history.push({ kind: "source_validated", scopeReview });
    return save(next(s, "validated"), v);
  } finally {
    v.inFlight = false;
  }
}
async function approveReconciliationReview(input, reason) {
  const { s, v } = frame2(input);
  live(s, v);
  const approver = actor(s, v, "approver");
  note(reason);
  assertDraft(v);
  if (s.stage !== "validated" || !v.validated || v.inFlight || (/* @__PURE__ */ new Set([v.proposal.author.naturalPersonId, v.validated.reviewer.naturalPersonId, approver.naturalPersonId])).size !== 3) throw Error("\u672C\u6B21\u987B\u7B2C\u4E09\u81EA\u7136\u4EBA\u6279\u51C6\uFF0C\u4E0D\u501F\u539F\u5DE5\u8D44\u53D1\u5E03\u6279\u51C6");
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore(v.documents.documents), validated = copy6(v.validated), requestDigest = await digest(validated.business);
    live(s, v);
    if (requestDigest !== validated.requestDigest || validated.dataStamp !== dataStamp(v)) throw Error("\u5B8C\u6574\u8BF7\u6C42\u6216\u9884\u7B97\u4E0E\u72EC\u7ACB\u6838\u9A8C\u4E0D\u7B26");
    const approvalInstance = { ...copy6(validated.approvalInstance), status: "approved", row_version: "2", updated_at: (/* @__PURE__ */ new Date()).toISOString() }, approvalBinding = await docs.add("approval_binding", { profileCode: reconciliationProfile, ...reconciliationIdentity, approvalInstance, requestDigest, business: validated.business, intentRef: v.proposal.intentRef, scopeReview: validated.scopeReview, sourceFrame: validated.sourceFrame, threeIndependentPeople: [v.proposal.author, v.validated.reviewer, copy6(approver)], reason, newClearingEffectIssued: false });
    live(s, v);
    assertDraft(v);
    v.approval = freeze({ approvalInstance, approvalBinding, approver: copy6(approver) });
    v.documents = docs;
    v.history.push({ kind: "command_approved", approvalBinding });
    return save(next(s, "approved"), v);
  } finally {
    v.inFlight = false;
  }
}
function reconciliationView(input) {
  const { s, v } = frame2(input);
  try {
    access2(s);
  } catch {
    return freeze({ kind: "restricted", notice: "\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u804C\u8D23\u4E0D\u542B\u5185\u90E8\u6E05\u507F", caseId: s.caseId });
  }
  let observation = "unread";
  if (s.permissions.sourceRead) try {
    const current = checkReconciliationPublicationOrigin(v.token, v.getPublication(), v.getWage());
    frame2(s);
    observation = canonical(current.reader) === canonical(v.originReader) ? "current" : "stale";
  } catch {
    observation = "stale";
  }
  frame2(s);
  access2(s);
  if (!s.permissions.sourceRead || observation !== "current" || s.attempts.some((a) => a.status === "unknown")) return freeze({ kind: "readable", stage: s.stage, actorId: s.actorId, accounts: copy6(v.source.accounts), sourceObservation: observation, write: s.permissions.write, sourceRead: s.permissions.sourceRead, sourceReadable: false, payments: [], allocations: [], lineRevisions: [], budgets: [], handoffs: [], controls: [], statements: [], bases: [], recipientLines: [], proposal: null, validated: null, approval: null, history: [], attempts: copy6(s.attempts), documentCount: s.attempts.some((a) => a.status === "unknown") ? null : v.documents.documents.length, clearingEffectIssued: s.attempts.some((a) => a.status === "recorded"), nativeSourceUsedGatesPassed: false });
  return freeze({ kind: "readable", profileCode: reconciliationProfile, stage: s.stage, actorId: s.actorId, accounts: copy6(v.source.accounts), sourceObservation: observation, write: s.permissions.write, sourceRead: s.permissions.sourceRead, sourceReadable: true, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, activeIntentRef: copy6(v.proposal?.intentRef ?? null), payments: copy6(v.data.payments), allocations: copy6(v.data.payrollAllocations), lineRevisions: copy6(v.data.revisions), budgets: v.data.payments.map((p) => collectReconciliationBudgetContent(v.data, p.id)), handoffs: copy6(v.handoffs), controls: copy6(v.controls), statements: copy6(v.statements), bases: copy6(v.bases), recipientLines: copy6(v.data.lines), proposal: v.proposal ? { intent: copy6(v.proposal.intent), calculation: copy6(v.proposal.calculation) } : null, validated: v.validated ? { business: copy6(v.validated.business), requestDigest: v.validated.requestDigest, approvalStatus: v.approval ? "approved" : "pending" } : null, approval: v.approval ? copy6(v.approval) : null, history: copy6(v.history), attempts: copy6(s.attempts), documentCount: v.documents.documents.length, clearingEffectIssued: s.attempts.some((a) => a.status === "recorded"), nativeSourceUsedGatesPassed: false });
}
function reconciliationSourceOriginal(input) {
  const { s, v } = frame2(input);
  live(s, v, false);
  if (s.attempts.some((a) => a.status === "unknown")) throw Error("\u539F\u952E\u672A\u77E5\uFF0C\u5148\u67E5\u56DE\u6267\uFF0C\u4E0D\u4ECE\u5F53\u524D\u660E\u7EC6\u731C\u7ED3\u679C");
  return freeze({ currentOriginReader: copy6(v.originReader), currentPostingPeriod: copy6(v.postingPeriod), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, origin: copy6(v.origin), source: copy6(v.source), currentData: copy6(v.data), controls: copy6(v.controls), paymentSubjects: copy6(v.paymentSubjects), proposal: copy6(v.proposal), validated: copy6(v.validated), approval: copy6(v.approval), documents: copy6(v.documents.documents), handoffs: copy6(v.handoffs), completedReceiptRows: copy6(v.completedReceipts), completedSnapshotRefs: copy6(v.completedSnapshots), outbox: copy6(v.outbox), clearingEffectIssued: s.attempts.some((a) => a.status === "recorded") });
}
async function executeReconciliation(input, options = {}) {
  const captured = freeze(copy6({ input, options })), { s, v } = frame2(captured.input), o = captured.options;
  access2(s);
  if (Object.keys(o).some((k) => !["loseResponse", "commit", "failAt"].includes(k)) || o.loseResponse !== void 0 && typeof o.loseResponse !== "boolean" || o.commit !== void 0 && typeof o.commit !== "boolean" || o.failAt !== void 0 && !["allocation", "control", "budget", "trace", "receipt", null].includes(o.failAt)) throw Error("\u672A\u77E5\u672C\u5730\u4E8B\u52A1\u9009\u9879");
  if (v.validated && s.attempts.some((a) => a.key === v.validated.business.idempotencyKey && a.status === "recorded")) return save(s, v);
  live(s, v);
  const author = actor(s, v, "author");
  assertDraft(v);
  if (v.inFlight || s.stage !== "approved" || !v.validated || !v.approval || author.id !== v.proposal.author.id || s.attempts.some((a) => a.status === "unknown")) throw Error("\u987B\u672C\u6B21\u5DF2\u6279\u51C6\u8BF7\u6C42\u7531\u539F\u7ECF\u529E\u767B\u8BB0\uFF1B\u672A\u77E5\u53EA\u67E5\u539F\u952E");
  v.inFlight = true;
  try {
    const context = { caseId: s.caseId, author: copy6(author), validated: copy6(v.validated), approval: copy6(v.approval), intent: copy6(v.proposal.intent), source: copy6(v.source), data: copy6(v.data), controls: copy6(v.controls), bases: copy6(v.bases), statements: copy6(v.statements), originReader: copy6(v.originReader), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, publishedRun: copy6(v.origin.initialLedgerAtPublication.run), documents: copy6(v.documents.documents) }, key = context.validated.business.idempotencyKey, nextViewId = uid3(), guard = () => {
      live(s, v);
      assertDraft(v);
      if (v.validated.requestDigest !== context.validated.requestDigest || v.approval.approvalBinding.digest !== context.approval.approvalBinding.digest) throw Error("\u672C\u6B21\u72EC\u7ACB\u6279\u51C6\u5DF2\u53D8");
    };
    preview(v, v.proposal.intent);
    const staged = await constructReconciliationEffect(context, guard, { failAt: o.failAt ?? null });
    guard();
    await verifyReconciliationEffectContent(staged);
    guard();
    const committed = o.commit !== false, status = o.loseResponse || !committed ? "unknown" : "recorded", effect = committed ? staged : null, attempt = { key, requestDigest: staged.requestDigest, status, receiptId: status === "recorded" ? staged.receipt.receiptId : null, result: status === "recorded" ? copy6(staged.response) : null, responseDigest: status === "recorded" ? staged.responseDigest : null, presentation: status === "recorded" ? copy6(staged.presentation) : null };
    const originals = new Map(v.originals);
    originals.set(key, freeze({ business: copy6(staged.business), requestDigest: staged.requestDigest, approvalBinding: copy6(context.approval.approvalBinding), effect, journalOutcome: committed ? "committed" : "not_committed" }));
    const nextLedger = effect ? { data: copy6(effect.dataAfter), controls: copy6(effect.controlsAfter), documents: reconciliationCaseDocumentStore(effect.documents), receipts: [...v.completedReceipts, copy6(effect.receiptRow)], snapshots: [...v.completedSnapshots, copy6(effect.snapshotRef)], outbox: [...v.outbox, copy6(effect.objects.outbox_event)], budgetVersion: step(v.budgetVersion) } : null;
    const out = next(s, status);
    out.attempts.push(attempt);
    const publicState = freeze(copy6(out)), head = canonical(publicState), history = [...v.history, { kind: status, key }];
    guard();
    v.originals = originals;
    if (nextLedger) {
      v.data = nextLedger.data;
      v.controls = nextLedger.controls;
      v.documents = nextLedger.documents;
      v.completedReceipts = nextLedger.receipts;
      v.completedSnapshots = nextLedger.snapshots;
      v.outbox = nextLedger.outbox;
      v.budgetVersion = nextLedger.budgetVersion;
      v.sourceViewId = nextViewId;
    }
    v.history = history;
    v.head = head;
    return publicState;
  } finally {
    v.inFlight = false;
  }
}
function lookupReconciliation(input, key) {
  const { s, v } = frame2(input);
  access2(s);
  if (v.inFlight) throw Error("\u6E05\u507F\u4E8B\u52A1\u5C01\u5B58\u4E2D");
  const original = v.originals.get(key), index = s.attempts.findIndex((a2) => a2.key === key);
  if (!original || index < 0 || s.attempts[index].requestDigest !== original.requestDigest) throw Error("\u987B\u540C\u6E05\u507F\u8EAB\u4EFD\u4E0E\u539F\u952E\uFF0C\u4E0D\u731C\u5176\u5B83\u4EFB\u52A1");
  if (s.attempts[index].status !== "unknown") return save(s, v);
  const out = next(s, original.journalOutcome === "committed" ? "recorded" : "not_found"), a = out.attempts[index];
  if (original.effect) {
    a.status = "recorded";
    a.receiptId = original.effect.receipt.receiptId;
    a.result = copy6(original.effect.response);
    a.responseDigest = original.effect.responseDigest;
    a.presentation = copy6(original.effect.presentation);
  } else {
    a.status = "not_found";
    a.confirmation = "LOCAL_journal_definitively_not_committed";
  }
  v.history.push({ kind: "original_key_checked", key, status: a.status });
  return save(out, v);
}
function reconciliationOriginal(input, key, includeSources = false) {
  const { s, v } = frame2(input);
  access2(s);
  if (includeSources) live(s, v, false);
  const a = s.attempts.find((a2) => a2.key === key), o = v.originals.get(key);
  if (!a || !o) throw Error("\u65E0\u6B64\u6E05\u507F\u539F\u952E");
  const effect = a.status === "recorded" && o.effect ? includeSources ? copy6(o.effect) : { response: copy6(o.effect.response), responseDigest: o.effect.responseDigest, presentation: copy6(o.effect.presentation), receiptRow: copy6(o.effect.receiptRow), snapshotId: o.effect.snapshotBody.id, actualChangedObjects: copy6(o.effect.actualChangedObjects) } : null;
  return freeze({ attempt: copy6(a), business: copy6(o.business), requestDigest: o.requestDigest, approvalBinding: copy6(o.approvalBinding), effect });
}
async function takeReconciliationHandoff(input) {
  const { s, v } = frame2(input);
  live(s, v);
  assertDraft(v);
  const expected = { proposed: "validator", validated: "approver", approved: "author" }[s.stage];
  if (!expected || v.inFlight) throw Error("\u5F53\u524D\u6CA1\u6709\u53EF\u63A5\u6536\u7684\u672C\u6B21\u529E\u7406\u8D44\u6599");
  const receiver = actor(s, v, expected), scopeKey = canonical([s.stage, v.proposal.intentRef, v.sourceViewId, v.budgetVersion, receiver.id]);
  if (v.handoffs.some((h) => h.scopeKey === scopeKey)) return save(s, v);
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore(v.documents.documents), body = { profileCode: reconciliationProfile, caseId: s.caseId, kind: "local_task_material_received", stage: s.stage, scopeKey, intentRef: v.proposal.intentRef, requestDigest: v.validated?.requestDigest ?? null, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, receiver: copy6(receiver), receivedAt: (/* @__PURE__ */ new Date()).toISOString(), doesNotApproveOrExecute: true, formalTaskIssuerIssued: false }, ref = await docs.add("task_handoff", body);
    live(s, v);
    assertDraft(v);
    v.documents = docs;
    v.handoffs.push(freeze({ ...body, reference: ref }));
    v.history.push({ kind: "materials_received", reference: ref, receiverId: receiver.id });
    return save(next(s), v);
  } finally {
    v.inFlight = false;
  }
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/ReconciliationLegacyPresentationPanel.jsx
var stageNames = { idle: "\u786E\u8BA4\u6765\u6E90\u5E76\u586B\u5199\u672C\u6B21\u6838\u5B9E", proposed: "\u5F85\u72EC\u7ACB\u6821\u9A8C\u4EBA\u63A5\u624B", validated: "\u72EC\u7ACB\u6821\u9A8C\u5B8C\u6210\uFF0C\u5F85\u7B2C\u4E09\u4EBA\u6279\u51C6", approved: "\u672C\u6B21\u5DF2\u6279\u51C6\uFF0C\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0", unknown: "\u7ED3\u679C\u5F85\u6838\u5B9E\uFF1A\u5148\u67E5\u539F\u952E", recorded: "\u672C\u5730\u6838\u5B9E\u5DF2\u4FDD\u5B58", not_found: "\u539F\u952E\u660E\u786E\u672A\u767B\u8BB0\uFF1A\u91CD\u65B0\u6838\u5BF9\u540E\u63D0\u8BF7" };
var modes = [["web", "Web\u534F\u540C"], ["desktop", "\u4E13\u4E1A\u684C\u9762"], ["mobile", "\u79FB\u52A8\u63A5\u8D23\u4E0E\u5BA1\u6838"], ["touch", "\u5171\u4EAB\u89E6\u6478\u63A5\u7EED"], ["management", "\u7ECF\u8425\u7BA1\u7406\u8303\u56F4"], ["device", "\u8BBE\u5907\u4E0E\u540C\u6B65\u8FB9\u754C"]];
var zero = 0n;
function ReconciliationLegacyPresentationPanel({ getWage, getPublication, onReturnPublication, getCurrent, onBusyChange }) {
  const [s, setNative] = useWorkspaceState("hr03-reconciliation-native.2", () => null), [form, setForm] = useWorkspaceState("hr03-reconciliation-form.2." + (s?.caseId ?? "unclaimed"), () => ({ kind: "allocate", paymentId: "", originalId: "", businessDate: "2026-10-28", reason: "", selected: [], amounts: {}, unwindAmount: "" })), [notes, setNotes] = useWorkspaceState("hr03-reconciliation-role-notes.2." + (s?.caseId ?? "unclaimed"), () => ({})), [mode, setMode] = useWorkspaceState("hr03-reconciliation-mode.1." + (s?.caseId ?? "unclaimed"), () => "web");
  const { commit, late, setLate } = usePresentationCommit("hr03-reconciliation-native.2", s, setNative, getCurrent);
  const [busy, setBusy] = useState(false), [notice, setNotice] = useState(""), [full, setFull] = useState(null), [record, setRecord] = useState(null), [lose, setLose] = useState(true), [reviewed, setReviewed] = useState(false), status = useRef(null);
  let view = null, unavailable = "";
  if (s) try {
    view = reconciliationView(s);
  } catch (e) {
    unavailable = e.message;
  }
  const readable = view?.kind === "readable", source = readable && view.sourceReadable, actor4 = view?.accounts?.find((a) => a.id === s?.actorId), unknown = s?.attempts.some((a) => a.status === "unknown"), stage = unknown ? "unknown" : view?.stage, compact = mode === "mobile", restrictedMode = ["touch", "management", "device"].includes(mode);
  useLayoutEffect(() => {
    if (notice) status.current?.focus();
  }, [notice]);
  async function act(fn, message) {
    if (typeof getCurrent !== "function") {
      setNotice("\u5F53\u524D\u4F1A\u8BDD\u4FDD\u5B58\u63A5\u53E3\u672A\u63A5\u9F50\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\uFF0C\u6682\u4E0D\u529E\u7406\u3002");
      return;
    }
    if (getCurrent() !== s) {
      setNotice("\u5F53\u524D\u4EFB\u52A1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u4EFB\u52A1\u540E\u518D\u529E\u7406\u3002");
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setNotice("");
    setFull(null);
    setRecord(null);
    try {
      const next4 = await fn();
      const adopted = commit(next4);
      setReviewed(false);
      setNotice(adopted ? message : "\u539F\u4EFB\u52A1\u72B6\u6001\u5DF2\u4FDD\u7559\uFF0C\u5F53\u524D\u65B0\u4EFB\u52A1\u672A\u56DE\u9000\uFF1B\u6309\u539F\u952E\u6838\u5BF9\uFF0C\u4E0D\u91CD\u590D\u767B\u8BB0\u3002");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  const change = (action, value) => act(() => transitionReconciliationCase(s, action, value), "\u5DF2\u66F4\u65B0\u5F53\u524D\u4F1A\u8BDD\u6761\u4EF6\u3002\u5DF2\u6210\u7ACB\u7684\u6E05\u507F\u8BB0\u5F55\u4FDD\u6301\u539F\u4EF6\uFF0C\u672C\u6B21\u51C6\u5907\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u6838\u5BF9\u3002");
  const employeeIds = source ? [...new Set(view.controls.map((c) => c.employee_id))] : [], employee = (id2) => "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(id2)] ?? String(employeeIds.indexOf(id2) + 1));
  const budget = (id2) => view?.budgets?.find((b) => b.payment.paymentId === id2), paymentLabel = (p2) => `${p2.counterparty_kind === "payroll_batch" ? "\u6574\u6279" : employee(p2.employee_id)}\u94F6\u884C${p2.direction === "incoming" ? "\u6536\u5165" : "\u652F\u51FA"} ${p2.amount} ${p2.currency_code}`;
  const originals = source ? view.allocations.filter((a) => a.allocation_kind === "allocate") : [], original = originals.find((a) => a.id === form.originalId) ?? originals[0], candidates = source ? view.payments.filter((p2) => form.kind === "refund" ? p2.direction === "incoming" && p2.employee_id === original?.employee_id : form.kind === "reverse" ? p2.id === original?.payment_id : p2.direction === "outgoing") : [], p = candidates.find((p2) => p2.id === form.paymentId) ?? candidates.find((p2) => decimal(budget(p2.id)?.payment.remainingAmount ?? "0") > zero) ?? candidates[0];
  const selectedLines = source && p ? view.recipientLines.filter((l) => l.payment_id === p.id && (form.kind === "allocate" || l.employee_id === original?.employee_id)) : [];
  const controlFor = (id2) => view.controls.find((c) => c.employee_id === id2), basisFor = (id2) => view.bases.find((b) => b.id === controlFor(id2)?.current_basis_id);
  function remaining(id2) {
    const c = controlFor(id2), basis = basisFor(id2);
    if (!c || !basis) return null;
    const paid = payrollLiabilityPaid({ tenant_id: c.tenant_id, employee_id: c.employee_id, legal_entity_id: c.legal_entity_id, liability_root_id: c.liability_root_id, liability_period_id: c.liability_period_id, currency_code: c.currency_code }, view.allocations);
    return amount(decimal(basis.liability_amount) - decimal(paid.netPaid));
  }
  function buildIntent() {
    if (!p) throw Error("\u7F3A\u672C\u6B21\u771F\u5B9E\u539F\u6B3E\u8D44\u6599\uFF0C\u5148\u6838\u8D44\u91D1\u6765\u6E90\u3002");
    const matches = form.kind === "allocate" ? selectedLines.filter((l) => form.selected.includes(l.employee_id)).map((l) => ({ kind: "allocate", statementId: basisFor(l.employee_id).primary_statement_id, lineId: l.id, amount: form.amounts[l.employee_id] ?? "" })) : [{ kind: form.kind, statementId: original.statement_id, lineId: form.kind === "reverse" ? original.payment_counterparty_line_id : selectedLines[0]?.id, amount: form.unwindAmount, originalAllocationId: original.id }];
    return { paymentId: p.id, businessDate: form.businessDate, reason: form.reason, matches };
  }
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  function chooseMode(value) {
    setFull(null);
    setRecord(null);
    setMode(value);
    if (value === "touch" && s && s.purpose === "payroll") change("purpose", "shared");
  }
  const canReadResult = readable && !restrictedMode, canWork = source && view.write && s?.online && !unknown && !restrictedMode;
  const expected = { proposed: "validator", validated: "approver", approved: "author" }[stage];
  const receivedHere = source && view.handoffs.some((h) => h.stage === stage && h.receiver.id === s.actorId && h.intentRef.digest === view.activeIntentRef?.digest && h.sourceViewId === view.sourceViewId);
  const resultItems = readable ? view.attempts ?? [] : [];
  function inspect(key, withSources) {
    try {
      setRecord({ ownerDTO: s, withSources, body: reconciliationOriginal(s, key, withSources) });
      setFull(null);
    } catch (e) {
      setNotice(e.message);
    }
  }
  function download(key) {
    try {
      const item = reconciliationOriginal(s, key, false);
      if (!item.effect) throw Error("\u539F\u56DE\u6267\u5C1A\u672A\u786E\u8BA4\uFF0C\u4E0D\u4E0B\u8F7D\u5047\u6210\u529F\u7ED3\u679C\u3002");
      const url = URL.createObjectURL(new Blob([JSON.stringify(item, null, 2)], { type: "application/json" })), a = document.createElement("a");
      a.href = url;
      a.download = "\u5DE5\u8D44\u539F\u6B3E\u6838\u5B9E-" + key + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (e) {
      setNotice(e.message);
    }
  }
  return /* @__PURE__ */ fake_default.createElement("section", { className: "reconciliation-case mode-" + mode, "aria-label": "\u539F\u6B3E\u4E0E\u5DE5\u8D44\u6E05\u507F\u6838\u5B9E" }, /* @__PURE__ */ fake_default.createElement("header", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("p", null, "HR-03 \xB7 \u5DF2\u53D1\u5E03\u5DE5\u8D44\u8D23\u4EFB\u7684\u540E\u7EE7"), /* @__PURE__ */ fake_default.createElement("h1", null, "\u6838\u5BF9\u539F\u6B3E\uFF0C\u518D\u767B\u8BB0\u672C\u6B21\u6E05\u507F"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6838\u8D23\u4EFB\u4E0E\u6210\u529F\u8D44\u6599 \u2192 \u7ECF\u529E\u63D0\u8BF7 \u2192 \u72EC\u7ACB\u6821\u9A8C \u2192 \u7B2C\u4E09\u4EBA\u6279\u51C6 \u2192 \u767B\u8BB0\u5E76\u67E5\u539F\u56DE\u6267\u3002\u4F7F\u7528\u5177\u540D\u5408\u6210\u8D44\u6599\uFF0C\u4E0D\u53D1\u8D77\u771F\u5B9E\u4ED8\u6B3E\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u4EFB\u52A1\u5DE5\u4F5C\u65B9\u5F0F", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u4EFB\u52A1\u5DE5\u4F5C\u65B9\u5F0F", value: mode, disabled: busy, onChange: (e) => chooseMode(e.target.value) }, modes.map(([id2, name]) => /* @__PURE__ */ fake_default.createElement("option", { key: id2, value: id2 }, name)))), /* @__PURE__ */ fake_default.createElement("ol", { className: "clearing-route" }, /* @__PURE__ */ fake_default.createElement("li", null, "\u786E\u8BA4\u539F\u6B3E\u4E0E\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("li", null, "\u63D0\u8BF7\u4E0E\u72EC\u7ACB\u6821\u9A8C"), /* @__PURE__ */ fake_default.createElement("li", null, "\u672C\u6B21\u72EC\u7ACB\u6279\u51C6"), /* @__PURE__ */ fake_default.createElement("li", null, "\u767B\u8BB0\u4E0E\u539F\u952E\u6838\u5B9E")), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: (onReturnPublication, getCurrent, onBusyChange), disabled: busy }, "\u8FD4\u56DE\u5DE5\u8D44\u8D23\u4EFB\u4E0E\u53D1\u5E03")), notice && /* @__PURE__ */ fake_default.createElement("div", { className: "surface clearing-notice", role: "status", tabIndex: -1, ref: status }, notice), mode === "touch" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u5171\u4EAB\u89E6\u6478\uFF1A\u5148\u4FDD\u62A4\u5F53\u524D\u4EBA\u7684\u79C1\u5BC6\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u5171\u4EAB\u4F1A\u8BDD\u6CA1\u6709\u672C\u4EFB\u52A1\u7684\u85AA\u8D44\u79C1\u5BC6\u8303\u56F4\u3002\u5DE5\u8D44\u3001\u539F\u6B3E\u3001\u524D\u4EBA\u8BF4\u660E\u53CA\u5B8C\u6574\u539F\u4EF6\u5747\u4E0D\u5728\u6B64\u5448\u73B0\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8D44\u6599\u4EA4\u63A5\u5E94\u56DE\u5230\u672C\u4EBA\u83B7\u6743\u4F1A\u8BDD\uFF1B\u5F53\u524D\u672A\u63A5\u5165\u7EC8\u7AEF\u6362\u4EBA\u8BA4\u8BC1\uFF0C\u9690\u85CF\u6B64\u4EFB\u52A1\u4E0D\u4EE3\u8868\u5B8C\u6210\u7EC8\u7AEF\u767B\u51FA\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u56DE\u5230\u672C\u4EBA\u83B7\u6743\u63A5\u7EED\u5165\u53E3")) : mode === "management" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u8425\u6C47\u603B\u8303\u56F4\u5C1A\u672A\u5F00\u653E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5408\u6210\u76EE\u5F55\u53EA\u6709\u7ECF\u529E\u3001\u72EC\u7ACB\u6821\u9A8C\u548C\u6279\u51C6\u5C97\u4F4D\uFF0C\u6CA1\u6709\u7ECF\u8425\u6C47\u603B\u6388\u6743\u53CA\u5176\u622A\u81F3\u53E3\u5F84\u3002\u6B64\u5904\u4E0D\u663E\u793A\u4E2A\u4EBA\u5DE5\u8D44\u3001\u94F6\u884C\u884C\u6216\u63A8\u7B97\u4E3A0\u7684\u6307\u6807\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u56DE\u539F\u6838\u5B9E\u4EFB\u52A1")) : mode === "device" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u52A8\u4F5C\u7531\u83B7\u6743\u4EBA\u5458\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5165\u53E3\u4E0D\u5411\u94F6\u884C\u6216\u673A\u5668\u53D1\u9001\u4ED8\u6B3E\u6307\u4EE4\u3002\u8BBE\u5907\u91C7\u96C6\u3001\u7A33\u5B9A\u4E8B\u4EF6\u4E0E\u540C\u6B65\u56DE\u6267\u9700\u6CBF\u5404\u81EA\u6765\u6E90\u804C\u8D23\u529E\u7406\uFF1B\u5F53\u524D\u6CA1\u6709\u8FDE\u63A5\u5916\u90E8\u8BBE\u5907\u961F\u5217\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u6B21\u767B\u8BB0\u82E5\u7ED3\u679C\u672A\u77E5\uFF0C\u8FD4\u56DE\u539F\u4EFB\u52A1\u6309\u539F\u952E\u67E5\u8BE2\uFF1B\u4E0D\u4EE5\u6362\u8BBE\u5907\u6216\u65B0\u952E\u8865\u529E\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u8FD4\u56DE\u539F\u4EFB\u52A1\u6838\u5BF9\u56DE\u6267")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, !s ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u63A5\u8FC7\u672C\u7A97\u53E3\u5DF2\u6210\u7ACB\u7684\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u5728\u672C\u7A97\u53E3\u5B8C\u6210\u5DE5\u8D44\u53D1\u5E03\u5E76\u6838\u5B9E\u539F\u56DE\u6267\u3002\u6765\u6E90\u672A\u9F50\u3001\u7ED3\u679C\u672A\u77E5\u6216\u65E0\u8BFB\u53D6\u8303\u56F4\u65F6\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\u5904\u7406\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !getPublication || !getWage, onClick: () => act(() => createReconciliationCase(getPublication, getWage), "\u5DF2\u63A5\u8FC7\u5DF2\u6210\u7ACB\u8D23\u4EFB\u3002\u5148\u6838\u672C\u6B21\u539F\u6B3E\u4E0E\u5458\u5DE5\u6210\u529F\u8D44\u6599\u3002") }, "\u63A5\u8FC7\u5F53\u524D\u5DF2\u53D1\u5E03\u8D23\u4EFB")) : unavailable ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface", role: "alert" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u5F53\u524D\u8FD0\u884C\u4E0A\u4E0B\u6587\u5DF2\u53D8\u5316"), /* @__PURE__ */ fake_default.createElement("p", null, unavailable), /* @__PURE__ */ fake_default.createElement("p", null, "\u4FDD\u7559\u6B64\u7A97\u53E3\u548C\u539F\u56DE\u6267\uFF0C\u8FD4\u56DE\u5F53\u524D\u8D44\u6599\u63A5\u7EED\uFF1B\u4E0D\u4ECE\u5F52\u6863\u53E6\u5EFA\u76F8\u540C\u4EFB\u52A1\u3002")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, readable ? stageNames[stage] : "\u5F53\u524D\u4E0D\u80FD\u8BFB\u53D6\u672C\u4EFB\u52A1"), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u672C\u5730\u5C97\u4F4D\u3001\u76EE\u7684\u4E0E\u8FDE\u63A5\u6F14\u793A"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5207\u6362\u5DE5\u4F5C\u65B9\u5F0F\u4E0D\u6388\u65B0\u6743\u9650\u3002\u4E09\u4F4D\u529E\u7406\u4EBA\u5FC5\u987B\u662F\u4E0D\u540C\u81EA\u7136\u4EBA\uFF1B\u4E0B\u5217\u5F00\u5173\u53EA\u6F14\u793A\u672C\u4EFB\u52A1\u7684\u8BFB\u53D6\u4E0E\u529E\u7406\u6761\u4EF6\u3002"), readable && /* @__PURE__ */ fake_default.createElement("label", null, "\u5F53\u524D\u6E05\u507F\u529E\u7406\u4EBA", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u5F53\u524D\u6E05\u507F\u529E\u7406\u4EBA", value: s.actorId, disabled: busy, onChange: (e) => change("actor", e.target.value) }, view.accounts.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, a.name)))), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change(s.permissions.read ? "revoke_read" : "restore_read") }, s.permissions.read ? "\u64A4\u56DE\u6E05\u507F\u8BFB\u53D6" : "\u4EC5\u6062\u590D\u6E05\u507F\u8BFB\u53D6"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.read || !s.online || s.purpose !== "payroll", onClick: () => change(s.permissions.sourceRead ? "revoke_source" : "restore_source") }, s.permissions.sourceRead ? "\u64A4\u56DE\u6765\u6E90\u539F\u6587" : "\u6062\u590D\u6765\u6E90\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.read || !s.online || s.purpose !== "payroll", onClick: () => change(s.permissions.write ? "revoke_write" : "restore_write") }, s.permissions.write ? "\u64A4\u56DE\u529E\u7406\u804C\u8D23" : "\u53E6\u884C\u6062\u590D\u529E\u7406\u804C\u8D23"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change("online", !s.online) }, s.online ? "\u6A21\u62DF\u65AD\u5F00\u8FDE\u63A5" : "\u6062\u590D\u8FDE\u63A5"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change("purpose", s.purpose === "payroll" ? "self" : "payroll") }, s.purpose === "payroll" ? "\u5207\u5230\u672C\u4EBA\u9605\u89C8\u76EE\u7684" : "\u56DE\u5230\u85AA\u8D44\u529E\u7406\u76EE\u7684"))), !readable && /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4EFB\u52A1\u5185\u5BB9\u5DF2\u9690\u85CF\u3002\u6062\u590D\u8FDE\u63A5\u6216\u672C\u4EBA\u83B7\u6743\u76EE\u7684\u540E\u518D\u8BFB\uFF1B\u6062\u590D\u8BFB\u53D6\u4E0D\u6062\u590D\u529E\u7406\u804C\u8D23\u3002"), readable && !source && !unknown && /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u6765\u6E90\u8BFB\u53D6\u6216\u89C2\u5BDF\u5DF2\u5931\u6548\uFF0C\u5B8C\u6574\u6765\u6E90\u4E0E\u5F85\u6279\u8BF7\u6C42\u5DF2\u9690\u85CF\uFF1B\u5DF2\u6210\u7ACB\u7684\u539F\u7ED3\u679C\u4FDD\u7559\u3002\u5148\u6062\u590D\u76F8\u5E94\u6765\u6E90\u804C\u8D23\uFF0C\u518D\u663E\u5F0F\u91CD\u8BFB\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.sourceRead, onClick: () => act(() => reobserveReconciliationCase(s), "\u5DF2\u91CD\u8BFB\u5F53\u524D\u6765\u6E90\uFF0C\u672C\u6B21\u51C6\u5907\u4E0E\u6279\u51C6\u5DF2\u6E05\u9664\u3002\u5F53\u524D\u6E05\u507F\u6570\u636E\u548C\u5386\u53F2\u8BB0\u5F55\u4FDD\u6301\u3002") }, "\u91CD\u8BFB\u5F53\u524D\u6765\u6E90"))), !s.online && s.permissions.read && s.purpose === "payroll" && s.attempts.some((a) => a.status === "unknown") && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u79BB\u7EBF\u4FDD\u7559\u539F\u4EFB\u52A1"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8FDE\u63A5\u6062\u590D\u540E\u53EA\u67E5\u8FD9\u6B21\u539F\u952E\u3002\u5F53\u524D\u4E0D\u65B0\u5EFA\u8BF7\u6C42\uFF0C\u4E5F\u4E0D\u5224\u65AD\u767B\u8BB0\u6210\u529F\u6216\u5931\u8D25\u3002"), s.attempts.filter((a) => a.status === "unknown").map((a) => /* @__PURE__ */ fake_default.createElement("p", { className: "clearing-key", key: a.key }, "\u672C\u6B21\u539F\u952E\uFF1A", a.key))), source && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u6B21\u529E\u7406\u8DEF\u7EBF\u4E0E\u6765\u6E90"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4E3A", actor4?.name, "\u3002", stage === "proposed" ? "\u4E0B\u4E00\u6B65\u4EA4\u72EC\u7ACB\u6821\u9A8C\u4EBA\u6838\u5168\u90E8\u5206\u9879\u3002" : stage === "validated" ? "\u4E0B\u4E00\u6B65\u4EA4\u7B2C\u4E09\u4EBA\u6279\u51C6\u56FA\u5B9A\u8BF7\u6C42\u3002" : stage === "approved" ? "\u4E0B\u4E00\u6B65\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0\uFF1B\u767B\u8BB0\u65F6\u4ECD\u6838\u5F53\u524D\u6765\u6E90\u548C\u9884\u7B97\u3002" : "\u6838\u5BF9\u539F\u6B3E\u3001\u5458\u5DE5\u6210\u529F\u884C\u4E0E\u5F53\u524D\u8D23\u4EFB\u540E\u7EE7\u7EED\u3002"), compact && expected && /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-receive" }, /* @__PURE__ */ fake_default.createElement("h3", null, "\u79FB\u52A8\u63A5\u8D23\uFF1A\u63A5\u6536\u8FD9\u4EFD\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5BF9\u8C61\u3001\u8303\u56F4\u4E0E\u7248\u672C\u968F\u540C\u4E00\u4E2A\u4EFB\u52A1\u63A5\u7EED\u3002\u63A5\u6536\u8D44\u6599\u4E0D\u4EE3\u66FF\u72EC\u7ACB\u5224\u65AD\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || actor4?.role !== expected || !view.write, onClick: () => act(() => takeReconciliationHandoff(s), "\u672C\u5730\u4EFB\u52A1\u8D44\u6599\u5DF2\u7531\u5F53\u524D\u4EBA\u63A5\u6536\uFF1B\u7EE7\u7EED\u672C\u5C97\u6838\u5BF9\uFF0C\u5C1A\u672A\u4EE3\u6279\u51C6\u6216\u767B\u8BB0\u3002") }, receivedHere ? "\u672C\u5C97\u5DF2\u63A5\u6536\uFF0C\u53EF\u7EE7\u7EED\u6838\u5BF9" : "\u63A5\u6536\u672C\u6B21\u529E\u7406\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("desktop") }, "\u4FDD\u7559\u5F53\u524D\u8F93\u5165\uFF0C\u8F6C\u4E13\u4E1A\u65B9\u5F0F\u7EED\u529E")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u5DF2\u53D1\u751F\u539F\u6B3E\u4E0E\u6210\u529F\u8D44\u6599"), view.payments.map((p2) => /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-source", key: p2.id }, /* @__PURE__ */ fake_default.createElement("h3", null, paymentLabel(p2)), /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u767B\u8BB0\u65E5 ", p2.paid_on, "\uFF1B\u672C\u6B3E\u5F85\u5F52\u5C5E ", budget(p2.id)?.payment.remainingAmount ?? "\u672A\u77E5", " ", p2.currency_code, "\u3002\u8FD9\u662F\u539F\u6B3E\u7528\u9014\u8303\u56F4\uFF0C\u4E0D\u662F\u94F6\u884C\u8D26\u6237\u53EF\u4ED8\u6B3E\u4F59\u989D\u3002"), /* @__PURE__ */ fake_default.createElement("ul", null, view.recipientLines.filter((l) => l.payment_id === p2.id).map((l) => {
    const r = view.lineRevisions.find((r2) => r2.id === l.current_revision_id);
    return /* @__PURE__ */ fake_default.createElement("li", { key: l.id }, employee(l.employee_id), "\uFF1A\u6210\u529F\u8D44\u6599 ", r?.state === "confirmed" ? "\u5DF2\u786E\u8BA4" : "\u53D7\u9650\u6216\u672A\u77E5", "\uFF0C\u5DF2\u8BC1\u91D1\u989D ", r?.actual_amount ?? "\u672A\u77E5", " ", l.currency_code, "\uFF0C\u4EF7\u503C\u65E5 ", r?.value_date ?? "\u672A\u77E5", "\u3002");
  })))))), source && stage === "idle" && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u529E\uFF1A\u586B\u5199\u672C\u6B21\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-fields" }, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u529E\u7406\u65B9\u5F0F", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u6B21\u529E\u7406\u65B9\u5F0F", value: form.kind, disabled: busy, onChange: (e) => update({ kind: e.target.value, paymentId: "", selected: [], amounts: {}, unwindAmount: "" }) }, /* @__PURE__ */ fake_default.createElement("option", { value: "allocate" }, "\u5F52\u5C5E\u672C\u6B21\u5B9E\u9645\u6E05\u507F"), /* @__PURE__ */ fake_default.createElement("option", { value: "reverse" }, "\u7EA0\u6B63\u539F\u9519\u8BEF\u5339\u914D"), /* @__PURE__ */ fake_default.createElement("option", { value: "refund" }, "\u6838\u5B9E\u771F\u5B9E\u65B0\u6536\u5165\u9000\u6B3E"))), form.kind !== "allocate" && /* @__PURE__ */ fake_default.createElement("label", null, "\u539F\u6E05\u507F\u8BB0\u5F55", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u539F\u6E05\u507F\u8BB0\u5F55", value: original?.id ?? "", disabled: busy, onChange: (e) => update({ originalId: e.target.value, paymentId: "", unwindAmount: "" }) }, originals.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, employee(a.employee_id), " \xB7 \u539F\u6E05\u507F ", a.payroll_amount, " ", a.payroll_currency_code)))), /* @__PURE__ */ fake_default.createElement("label", null, "\u539F\u6B3E\u6765\u6E90", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u539F\u6B3E\u6765\u6E90", value: p?.id ?? "", disabled: busy || form.kind === "reverse", onChange: (e) => update({ paymentId: e.target.value, selected: [], amounts: {} }) }, candidates.map((p2) => /* @__PURE__ */ fake_default.createElement("option", { key: p2.id, value: p2.id }, paymentLabel(p2))))), /* @__PURE__ */ fake_default.createElement("label", null, "\u4E1A\u52A1\u65E5\u671F", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u6E05\u507F\u4E1A\u52A1\u65E5\u671F", type: "date", value: form.businessDate, disabled: busy, onChange: (e) => update({ businessDate: e.target.value }) }))), !p ? /* @__PURE__ */ fake_default.createElement("p", { role: "alert" }, "\u6CA1\u6709\u5339\u914D\u8BE5\u5458\u5DE5\u548C\u65B9\u5411\u7684\u5B9E\u9645\u539F\u6B3E\u8D44\u6599\u3002\u5148\u6838\u8D44\u91D1\u6765\u6E90\uFF0C\u4E0D\u501F\u7528\u53E6\u4E00\u5458\u5DE5\u6216\u5047\u9020\u6536\u5165\u3002") : form.kind === "allocate" ? /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-employees" }, selectedLines.map((l) => {
    const due = remaining(l.employee_id), lb = budget(p.id)?.recipients.find((r) => r.lineId === l.id);
    return /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-employee", key: l.id }, /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: form.selected.includes(l.employee_id), disabled: busy, onChange: (e) => update({ selected: e.target.checked ? [...form.selected, l.employee_id] : form.selected.filter((id2) => id2 !== l.employee_id) }) }), "\u672C\u6B21\u5305\u542B", employee(l.employee_id)), /* @__PURE__ */ fake_default.createElement("dl", null, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u8D23\u4EFB\u5C1A\u672A\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("dd", null, due ?? "\u672A\u77E5", " ", l.currency_code)), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u6210\u529F\u884C\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lb?.remainingAmount ?? "\u672A\u77E5", " ", l.currency_code))), /* @__PURE__ */ fake_default.createElement("label", null, employee(l.employee_id), "\u672C\u6B21\u91D1\u989D", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": employee(l.employee_id) + "\u672C\u6B21\u6838\u5B9E\u91D1\u989D", inputMode: "decimal", value: form.amounts[l.employee_id] ?? "", disabled: busy || !form.selected.includes(l.employee_id), onChange: (e) => setForm((f) => ({ ...f, amounts: { ...f.amounts, [l.employee_id]: e.target.value } })) })), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !form.selected.includes(l.employee_id) || due === null || decimal(due) <= zero, onClick: () => setForm((f) => ({ ...f, amounts: { ...f.amounts, [l.employee_id]: due } })) }, "\u6309\u5F53\u524D\u8D23\u4EFB\u586B\u5199\u91D1\u989D"));
  })) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, form.kind === "reverse" ? "\u53EA\u6062\u590D\u539F\u6B3E\u539F\u884C\u7684\u539F\u5339\u914D\u8303\u56F4\uFF0C\u4E0D\u751F\u6210\u9000\u6B3E\u3002" : "\u987B\u6D88\u8D39\u53E6\u4E00\u7B14\u771F\u5B9Eincoming\uFF1B\u539Foutgoing\u5DF2\u7528\u989D\u5EA6\u4FDD\u6301\u3002", "\u539Fstatement\u4FDD\u539F\u7236\uFF0C\u5269\u4F59\u8D23\u4EFB\u6309\u5F53\u524Dbasis\u6838\u5BF9\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u91D1\u989D", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u672C\u6B21\u53CD\u5411\u6216\u9000\u6B3E\u91D1\u989D", inputMode: "decimal", value: form.unwindAmount, disabled: busy, onChange: (e) => update({ unwindAmount: e.target.value }) }))), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u6838\u5B9E\u539F\u56E0", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u6B21\u6838\u5B9E\u539F\u56E0", value: form.reason, disabled: busy, onChange: (e) => update({ reason: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("p", null, [...form.reason].length, "/2000\u4E2A\u5B57\u7B26\u3002\u5206\u91CF\u4FDD\u7559\u539F\u5E01\u56DB\u4F4D\u7CBE\u5EA6\uFF1B\u63D0\u8BF7\u4F1A\u91CD\u65B0\u6821\u9A8C\u5B8C\u6574\u6765\u6E90\u4E0E\u4E0A\u754C\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || actor4?.role !== "author" || !p, onClick: () => act(() => submitReconciliationReview(s, buildIntent()), "\u672C\u6B21\u8D44\u6599\u5DF2\u63D0\u8BF7\uFF0C\u4E0B\u4E00\u6B65\u4EA4\u53E6\u4E00\u81EA\u7136\u4EBA\u72EC\u7ACB\u6821\u9A8C\u3002") }, "\u63D0\u8BF7\u672C\u6B21\u6E05\u507F\u590D\u6838"), actor4?.role !== "author" && /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u4EA4\u539F\u7ECF\u529E\u586B\u5199\uFF1B\u672C\u5C97\u4E0D\u80FD\u4EE3\u63D0\u8BF7\u3002")), source && ["proposed", "validated", "approved"].includes(stage) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, stage === "proposed" ? "\u72EC\u7ACB\u6821\u9A8C\u672C\u6B21\u5168\u90E8\u5206\u9879" : stage === "validated" ? "\u7B2C\u4E09\u4EBA\u6279\u51C6\u672C\u6B21\u56FA\u5B9A\u8BF7\u6C42" : "\u539F\u7ECF\u529E\u767B\u8BB0\u672C\u5730\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u7ECF\u529E\u539F\u56E0\uFF1A", view.proposal.intent.reason), /* @__PURE__ */ fake_default.createElement("p", null, "\u4E1A\u52A1\u65E5\u671F\uFF1A", view.proposal.intent.businessDate, "\uFF1B\u539F\u6B3E\uFF1A", paymentLabel(view.payments.find((p2) => p2.id === view.proposal.intent.paymentId))), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u6B21\u767B\u8BB0\u524D\u539F\u6B3E\u5F85\u5F52\u5C5E ", view.proposal.calculation.paymentBefore.payment.remainingAmount ?? "\u672A\u77E5", " CNY\uFF1B\u6309\u672C\u6B21\u5206\u9879\u8BD5\u7B97\u540E ", view.proposal.calculation.projectedPaymentAfter.payment.remainingAmount ?? "\u672A\u77E5", " CNY\u3002\u8BD5\u7B97\u5C1A\u672A\u5199\u5165\u3002"), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-employees" }, view.proposal.intent.matches.map((m2, i) => {
    const lineBefore = view.proposal.calculation.paymentBefore.recipients.find((l) => l.lineId === m2.lineId), lineAfter = view.proposal.calculation.projectedPaymentAfter.recipients.find((l) => l.lineId === m2.lineId);
    return /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-employee", key: m2.lineId + ":" + i }, /* @__PURE__ */ fake_default.createElement("h3", null, employee(m2.employeeId)), /* @__PURE__ */ fake_default.createElement("p", null, { allocate: "\u5B9E\u9645\u6E05\u507F\u5F52\u5C5E", reverse: "\u539F\u9519\u8BEF\u5339\u914D\u53CD\u5411", refund: "\u65B0\u6536\u5165\u9000\u6B3E\u6838\u5B9E" }[m2.kind], "\uFF1A", m2.amount, " CNY"), /* @__PURE__ */ fake_default.createElement("dl", null, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u5DE5\u8D44\u8D23\u4EFB\u603B\u989D"), /* @__PURE__ */ fake_default.createElement("dd", null, basisFor(m2.employeeId)?.liability_amount ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u8D23\u4EFB\u5C1A\u672A\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("dd", null, remaining(m2.employeeId) ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u8BE5\u6210\u529F\u884C\u767B\u8BB0\u524D\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lineBefore?.remainingAmount ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u8BE5\u6210\u529F\u884C\u672C\u6B21\u8BD5\u7B97\u540E\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lineAfter?.remainingAmount ?? "\u672A\u77E5", " CNY"))), /* @__PURE__ */ fake_default.createElement("p", null, m2.kind === "allocate" ? "\u5BF9\u5E94\u5F53\u524D\u8D23\u4EFB\u7684\u539F\u5DE5\u8D44\u660E\u7EC6\u3002" : "\u4FDD\u7559\u8BE5\u539F\u5339\u914D\u7684\u539F\u5DE5\u8D44\u660E\u7EC6\uFF1B\u5F53\u524D\u5269\u4F59\u8D23\u4EFB\u6309\u73B0\u884C\u8D23\u4EFB\u4F9D\u636E\u6838\u5B9E\u3002", "\u672C\u6B21\u539F\u4EF6\u53EF\u5728\u4E0B\u65B9\u83B7\u6743\u4F9D\u636E\u4E2D\u5C55\u5F00\u3002"));
  })), stage !== "approved" ? /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u5C97\u72EC\u7ACB\u6838\u5BF9\u8BF4\u660E", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u5C97\u72EC\u7ACB\u6838\u5BF9\u8BF4\u660E", value: notes[s.actorId] ?? "", disabled: busy, onChange: (e) => setNotes((n) => ({ ...n, [s.actorId]: e.target.value })) })), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: reviewed === s, disabled: busy, onChange: (e) => setReviewed(e.target.checked ? s : null) }), "\u6211\u5DF2\u6838\u672C\u6B21\u663E\u793A\u7684\u5206\u9879\u4E0E\u6765\u6E90\uFF0C\u6309\u672C\u5C97\u7ED9\u51FA\u72EC\u7ACB\u5224\u65AD"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || reviewed !== s || actor4?.role !== expected || compact && !receivedHere, onClick: () => act(() => stage === "proposed" ? validateReconciliationReview(s, notes[s.actorId] ?? "") : approveReconciliationReview(s, notes[s.actorId] ?? ""), stage === "proposed" ? "\u672C\u6B21\u72EC\u7ACB\u6E90\u590D\u6838\u5DF2\u5C01\u5B58\uFF0C\u4EA4\u7B2C\u4E09\u81EA\u7136\u4EBA\u6279\u51C6\u56FA\u5B9A\u8BF7\u6C42\u3002" : "\u672C\u6B21\u72EC\u7ACB\u6279\u51C6\u5DF2\u5C01\u5B58\uFF0C\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0\u3002") }, stage === "proposed" ? "\u4FDD\u5B58\u672C\u6B21\u72EC\u7ACB\u6821\u9A8C" : "\u6279\u51C6\u672C\u6B21\u56FA\u5B9A\u6E05\u507F")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, "\u767B\u8BB0\u5C06\u4E00\u6B21\u4FDD\u5B58\u5206\u914D\u3001\u63A8\u8FDB\u5B9E\u9645\u8D23\u4EFB\u63A7\u5236\u5E76\u5C01\u5B58\u5199\u540E\u9884\u7B97\u548C\u539F\u56DE\u6267\u3002\u5B9E\u9645\u539F\u6B3E\u3001\u539F\u8D23\u4EFB\u4E0E\u94F6\u884C\u8D44\u6599\u4FDD\u6301\u5404\u81EA\u539F\u4EF6\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: lose, disabled: busy, onChange: (e) => setLose(e.target.checked) }), "\u6A21\u62DF\u54CD\u5E94\u4E22\u5931\uFF0C\u767B\u8BB0\u540E\u6309\u539F\u952E\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || actor4?.role !== "author" || compact && !receivedHere, onClick: () => act(() => executeReconciliation(s, { loseResponse: lose }), lose ? "\u54CD\u5E94\u5F85\u6838\u5B9E\u3002\u4FDD\u7559\u8FD9\u6B21\u539F\u952E\uFF0C\u4E0B\u4E00\u6B65\u53EA\u67E5\u539F\u56DE\u6267\u3002" : "\u672C\u5730\u6838\u5B9E\u5DF2\u4FDD\u5B58\uFF1B\u67E5\u770B\u5206\u9879\u3001\u539F\u56DE\u6267\u53CA\u540E\u7EE7\u3002") }, "\u767B\u8BB0\u672C\u5730\u6E05\u507F\u6838\u5B9E"))), canReadResult && resultItems.length > 0 && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u539F\u56DE\u6267\u4E0E\u6E05\u507F\u5386\u53F2"), resultItems.map((a) => /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-result", key: a.key }, /* @__PURE__ */ fake_default.createElement("h3", null, a.status === "unknown" ? "\u672C\u6B21\u7ED3\u679C\u672A\u77E5" : a.status === "not_found" ? "\u672C\u6B21\u660E\u786E\u672A\u767B\u8BB0" : "\u5DF2\u4FDD\u5B58\u7684\u672C\u5730\u6838\u5B9E"), a.status === "unknown" ? /* @__PURE__ */ fake_default.createElement("p", null, "\u4E0D\u6362\u952E\u8865\u529E\u3002\u6062\u590D\u8FDE\u63A5\u540E\u67E5\u539F\u56DE\u6267\uFF1B\u6765\u6E90\u6216\u529E\u7406\u804C\u8D23\u64A4\u56DE\u4E5F\u4E0D\u81EA\u52A8\u91CD\u7B7E\u6216\u91CD\u6267\u3002") : a.status === "not_found" ? /* @__PURE__ */ fake_default.createElement("p", null, "LOCAL\u4E8B\u52A1\u65E5\u5FD7\u5DF2\u660E\u786E\u6CA1\u6709\u63D0\u4EA4\uFF0C\u6CA1\u6709\u751F\u6210\u6210\u529F\u7ED3\u679C\u3002\u4FDD\u7559\u8BE5\u539F\u952E\u8BB0\u5F55\uFF0C\u91CD\u65B0\u6838\u5BF9\u5E76\u72EC\u7ACB\u63D0\u8BF7\u4E0B\u4E00\u6B21\u4EFB\u52A1\u3002") : /* @__PURE__ */ fake_default.createElement("ul", null, a.result.nativeResult.result.matches.map((r) => /* @__PURE__ */ fake_default.createElement("li", { key: r.allocationId }, a.presentation?.items.find((item) => item.allocationId === r.allocationId)?.employeeLabel ?? "\u672C\u6B21\u5206\u9879", "\uFF1A", { allocate: "\u6E05\u507F\u5F52\u5C5E", reverse: "\u539F\u5339\u914D\u53CD\u5411", refund: "\u65B0\u6536\u5165\u9000\u6B3E" }[r.kind], " ", r.payrollAmount, " CNY\uFF1B\u8BE5\u539F\u8D23\u4EFB\u51C0\u5DF2\u4ED8 ", r.netPaidAfter, "\uFF0C\u5F53\u524D\u5C1A\u4F59 ", r.liabilityRemainingAfter, " CNY\u3002"))), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => act(() => lookupReconciliation(s, a.key), "\u5DF2\u6309\u8FD9\u6B21\u539F\u952E\u6838\u5B9E\uFF1B\u539F\u7ED3\u679C\u6309\u539F\u4EF6\u8FD4\u56DE\uFF0C\u672A\u63D0\u4EA4\u4E0D\u5192\u6210\u529F\u3002") }, "\u67E5\u8BE2\u8FD9\u6B21\u539F\u56DE\u6267"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => inspect(a.key, false) }, "\u67E5\u770B\u8FD9\u6B21\u539F\u8F93\u5165\u4E0E\u7ED3\u679C"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded" || !source, onClick: () => inspect(a.key, true) }, "\u67E5\u770B\u8FD9\u6B21\u5B8C\u6574\u6765\u6E90\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => download(a.key) }, "\u4E0B\u8F7D\u8FD9\u6B21\u6838\u5B9E\u539F\u4EF6")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u539F\u4EFB\u52A1\u8EAB\u4EFD\u4E0E\u6280\u672F\u5BF9\u7167"), /* @__PURE__ */ fake_default.createElement("p", { className: "clearing-key" }, "\u539F\u952E\uFF1A", a.key), /* @__PURE__ */ fake_default.createElement("p", null, "\u5177\u540DLOCAL\u7ED3\u679C\u53CA\u5FEB\u7167\u5355\u72EC\u7559\u5B58\u3002\u539F\u751F\u6765\u6E90\u3001\u6B63\u5F0FIAM/SQL\u4E0E\u5168\u7AEF\u9A8C\u6536\u4ECD\u6309\u5404\u81EA\u8BC1\u636E\u5904\u7406\u3002")))), !unknown && /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !source || !view.write, onClick: () => act(() => transitionReconciliationCase(s, "new_review"), "\u5DF2\u5F00\u59CB\u4E0B\u4E00\u6B21\u72EC\u7ACB\u6838\u5BF9\u3002\u539F\u8BB0\u5F55\u4FDD\u7559\uFF0C\u8BF7\u91CD\u6838\u672C\u6B21\u5BF9\u8C61\u548C\u91D1\u989D\u3002") }, "\u5F00\u59CB\u4E0B\u4E00\u6B21\u72EC\u7ACB\u6838\u5BF9")), source && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u6765\u6E90\u3001\u590D\u6838\u4E0E\u6280\u672F\u4F9D\u636E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6B64\u5904\u7684\u5B8C\u6574\u8D44\u6599\u4EC5\u5728\u5F53\u524D\u6765\u6E90\u804C\u8D23\u5F00\u653E\u65F6\u53EF\u8BFB\uFF0C\u5386\u53F2\u7ED3\u679C\u6309\u539F\u56DE\u6267\u53E6\u884C\u8BFB\u53D6\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || unknown, onClick: () => {
    try {
      setFull({ ownerDTO: s, body: reconciliationSourceOriginal(s) });
      setRecord(null);
    } catch (e) {
      setNotice(e.message);
    }
  } }, "\u67E5\u770B\u5F53\u524D\u5B8C\u6574\u4F9D\u636E"), full && full.ownerDTO === s && /* @__PURE__ */ fake_default.createElement("details", { open: true }, /* @__PURE__ */ fake_default.createElement("summary", null, "\u83B7\u6743\u5B8C\u6574\u6765\u6E90\u4E0E\u4E09\u5C97\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u6E05\u507F\u5B8C\u6574\u6765\u6E90\u4E0E\u4E09\u5C97\u539F\u6587" }, JSON.stringify(full.body, null, 2)))), record && record.ownerDTO === s && readable && (!record.withSources || source) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u8FD9\u6B21\u4FDD\u5B58\u7684\u539F\u4EF6"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u6E05\u507F\u539F\u8F93\u5165\u4E0E\u7ED3\u679C" }, JSON.stringify(record.body, null, 2))))), !restrictedMode && /* @__PURE__ */ fake_default.createElement(LatePresentationResults, { current: s, getCurrent, setNative, late, setLate, view: reconciliationView, lookup: lookupReconciliation, original: reconciliationOriginal, busy }));
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationExtendedIdentity.mjs
var reconciliationProfile2 = "PAYROLL-RECONCILE-LOCAL161.2";
var reconciliationCommandRevisionId2 = "19800000-0000-4000-8000-000000000023";

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationExtendedDocuments.mjs
var roles3 = ["published_origin", "intent", "source_frame", "payment_budget", "liability_state", "scope_review", "conversion", "payment_evidence", "reconciliation_source", "party_source", "party_admission", "recipient_plan", "cohort_guard", "approval_binding", "transaction_evidence", "actual_objects", "actual_uses", "payment_budget_after", "local_source_trace", "local_receipt_snapshot", "task_handoff"];
function reconciliationCaseDocumentStore2(originals = []) {
  const documents = structuredClone(originals), ids = new Set(documents.map((d) => d.reference.documentRevisionId));
  if (ids.size !== documents.length) throw Error("\u6E05\u507F\u539F\u6587\u8EAB\u4EFD\u91CD\u590D");
  return { documents, async add(role, body, reservedId) {
    if (!roles3.includes(role)) throw Error("\u672A\u77E5\u6E05\u507F\u529E\u7406\u6587\u6863\u89D2\u8272");
    const id2 = reservedId ?? crypto.randomUUID();
    if (ids.has(id2)) throw Error("\u6E05\u507F\u6587\u6863ID\u91CD\u590D");
    const ref = { documentRevisionId: id2, schemaRevisionId: "19800000-0000-4000-8000-" + String(1e3 + roles3.indexOf(role)).padStart(12, "0"), digest: await digest(body) };
    ids.add(ref.documentRevisionId);
    documents.push({ reference: ref, codec: reconciliationProfile2 + ".case." + role, localSchemaRole: role, formalIssuerIssued: false, body: structuredClone(body) });
    return freeze(structuredClone(ref));
  }, resolve(ref) {
    const d = documents.find((d2) => d2.reference.documentRevisionId === ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref)) throw Error("\u6E05\u507F\u539F\u6587\u5B8C\u6574\u5F15\u7528\u4E0D\u7B26");
    return freeze(structuredClone(d.body));
  } };
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationCashTables.mjs
var cashSourceModelSHA = "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63";
var fields2 = { "cash_account_movement": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["effective_at", "timestamptz", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["policy_revision_id", "uuid", true], ["approval_id", "uuid", true], ["evidence_revision_id", "uuid", true], ["bank_account_id", "uuid", true], ["legal_entity_id", "uuid", false], ["currency_code", "varchar(3)", false], ["amount_original", "numeric(20,4)", false], ["source_kind", "varchar(24)", false], ["payment_id", "uuid", true], ["peer_account_id", "uuid", true], ["source_event_key", "varchar(128)", false], ["movement_kind", "varchar(16)", false], ["original_movement_id", "uuid", true], ["cash_vault_id", "uuid", true], ["peer_cash_vault_id", "uuid", true], ["transfer_peer_movement_id", "uuid", true], ["movement_protocol", "varchar(16)", true]], "cash_vault": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["site_id", "uuid", false], ["legal_entity_id", "uuid", false], ["account_code", "varchar(64)", false], ["display_name", "varchar(200)", false], ["currency_code", "varchar(3)", false], ["custodian_user_id", "uuid", false], ["status", "varchar(16)", false], ["current_custody_event_id", "uuid", false], ["formal_subject_id", "uuid", false], ["creation_evidence_revision_id", "uuid", false], ["policy_revision_id", "uuid", false], ["creation_receipt_id", "uuid", false], ["formal_subject_kind", "varchar(64)", false]], "cash_vault_custody_event": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["cash_vault_id", "uuid", false], ["event_kind", "varchar(16)", false], ["from_user_id", "uuid", true], ["to_user_id", "uuid", false], ["previous_event_id", "uuid", true], ["effective_at", "timestamptz", false], ["count_evidence_revision_id", "uuid", false], ["old_confirmation_revision_id", "uuid", true], ["new_confirmation_revision_id", "uuid", false], ["watermark_document_revision_id", "uuid", false], ["policy_revision_id", "uuid", false], ["approval_id", "uuid", true], ["receipt_id", "uuid", false]], "fx_rate_revision": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["from_currency_code", "varchar(3)", false], ["to_currency_code", "varchar(3)", false], ["rate", "numeric(20,6)", false], ["effective_at", "timestamptz", false], ["valid_until", "timestamptz", false], ["source_kind", "varchar(24)", false], ["source_key", "varchar(2000)", false], ["source_digest", "varchar(64)", false], ["policy_revision_id", "uuid", false], ["approval_id", "uuid", false]] };
function assertOwnCashRow(table, row) {
  const definition = fields2[table];
  if (!definition || !row || typeof row !== "object" || Array.isArray(row)) throw Error("\u672A\u5177\u540DLOCAL\u8868\u6216\u8BB0\u5F55");
  const expected = definition.map((c) => c[0]);
  if (Object.keys(row).length !== expected.length || Object.keys(row).some((k) => !expected.includes(k))) throw Error(table + "\u5217\u96C6\u5408\u4E0D\u7B26");
  for (const [name, type, nullable] of definition) {
    const v = row[name], fail = () => {
      throw Error(table + "." + name + "\u987B\u539F\u7C7B\u578B " + type);
    };
    if (v === null) {
      if (!nullable) fail();
      continue;
    }
    if (v === void 0) fail();
    if (type === "uuid") {
      if (typeof v !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) fail();
    } else if (type === "bigint") {
      if (typeof v !== "string" || !/^-?(?:0|[1-9][0-9]{0,18})$/.test(v) || BigInt(v) < -9223372036854775808n || BigInt(v) > 9223372036854775807n) fail();
    } else if (type === "integer") {
      if (!Number.isInteger(v) || v < -2147483648 || v > 2147483647) fail();
    } else if (type === "date") {
      if (!dateOnly(v)) fail();
    } else if (type === "timestamptz") {
      if (typeof v !== "string" || !dateOnly(v.slice(0, 10)) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(v) || !Number.isFinite(Date.parse(v))) fail();
    } else if (type.startsWith("numeric")) {
      const scale = Number(type.match(/,(\d+)\)/)?.[1]);
      try {
        decimal(v, scale);
      } catch {
        fail();
      }
    } else if (type === "jsonb") {
      try {
        const walk = (x) => {
          if (x === null || typeof x === "string" || typeof x === "boolean") return;
          if (typeof x === "number" && Number.isFinite(x)) return;
          if (Array.isArray(x)) {
            x.forEach(walk);
            return;
          }
          if (x && typeof x === "object") {
            Object.values(x).forEach(walk);
            return;
          }
          fail();
        };
        walk(v);
        JSON.stringify(v);
      } catch {
        fail();
      }
    } else if (type.startsWith("varchar")) {
      const length = Number(type.match(/\((\d+)\)/)?.[1]);
      if (typeof v !== "string" || [...v].length > length) fail();
    } else fail();
  }
  return true;
}
function assertCashSourceRow(table, row) {
  return fields2[table] ? assertOwnCashRow(table, row) : assertReconciliationLocalRow(table, row);
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationCashSource.mjs
var cashSourceProfile = "PAYROLL-CASH-SOURCE-LOCAL161.1";
var uid4 = () => crypto.randomUUID();
var copy7 = (x) => structuredClone(x);
var sid2 = (n) => "19700000-0000-4000-8000-" + String(n).padStart(12, "0");
var roles4 = ["policy", "fixture_fact", "vault_creation", "custody_confirmation", "custody_watermark", "employee_receipt", "movement_evidence", "beneficiary_identity", "cash_receipt_aggregate", "line_resolution", "scope"];
var aggregateFields = ["paymentId", "cashMovementId", "cashVaultId", "legalEntityId", "currencyCode", "employeeId", "canonicalReceiptNamespace", "canonicalReceiptKey", "occurredAt", "amount", "signedReceipt", "actualCashMovementEvidence", "beneficiaryIdentityEvidence", "completeness"];
function cashSourceDocumentStore(input = []) {
  const documents = copy7(input), ids = new Set(documents.map((d) => d.reference.documentRevisionId));
  if (ids.size !== documents.length) throw Error("\u73B0\u91D1\u521D\u59CB\u6587\u6863\u91CD\u590D");
  return { documents, async add(role, body, reservedId) {
    if (!roles4.includes(role)) throw Error("\u672A\u77E5\u73B0\u91D1\u521D\u59CB\u89D2\u8272");
    const id2 = reservedId ?? uid4();
    if (ids.has(id2)) throw Error("\u73B0\u91D1\u6587\u6863ID\u91CD\u590D");
    const reference = { documentRevisionId: id2, schemaRevisionId: sid2(1e3 + roles4.indexOf(role)), digest: await digest(body) };
    ids.add(id2);
    documents.push({ reference, codec: cashSourceProfile + "." + role, localSchemaRole: role, formalIssuerIssued: false, body: copy7(body) });
    return freeze(copy7(reference));
  } };
}
var refs = (ref, prefix = "source") => ({ [prefix + "_schema_revision_id"]: ref.schemaRevisionId, [prefix + "_document_revision_id"]: ref.documentRevisionId, [prefix + "_digest"]: ref.digest });
var tableMap = { payments: "payment", valuations: "payment_valuation_snapshot", cashVaults: "cash_vault", cashCustodies: "cash_vault_custody_event", cashMovements: "cash_account_movement", lines: "payment_counterparty_line", revisions: "payment_counterparty_line_revision", initialReceipts: "command_receipt", subjects: "business_subject" };
var emptySets = ["payrollAllocations", "financialDocuments", "allocationValuations", "settlementAllocations", "settlementReversals", "useScopes", "useEvents", "otherConsumers", "purposeAttributions", "approvedOpenings", "approvedBalanceCuts"];
async function explicitLocalCashSupplement(originInput, baseInput, baseDocuments, store) {
  const origin = freeze(copy7(originInput)), base = freeze(copy7(baseInput));
  await verifyLocalReconciliationSourceContent(base, origin, baseDocuments);
  const run = origin.initialLedgerAtPublication.run, employeeId = origin.initialPaidProjection.statements[0].employeeId, statement = origin.initialLedgerAtPublication.statements.find((s2) => s2.employee_id === employeeId), tenant2 = run.tenant_id, legal = statement.legal_entity_id, currency2 = statement.currency_code;
  if (currency2 !== "CNY" || !base.accounts.length) throw Error("\u672C\u5177\u540D\u73B0\u91D1\u521D\u59CB\u5B87\u5B99\u9650\u539FCNY\u5458\u5DE5\uFF0C\u4E0D\u80FD\u8865\u5E01\u6216\u4EBA\u5458");
  const fixtureKey = "LOCAL-CASH-SUPPLEMENT:" + origin.reader.publicationCaseId, actor4 = base.accounts[0].id, time = "2026-10-28T13:10:00.000000+08:00", date = "2026-10-28", policyId = sid2(20), commandId = sid2(23), vaultId = uid4(), custodyId = uid4(), subjectId = uid4(), outId = uid4(), inId = uid4(), movementIds = [uid4(), uid4()];
  const siteProjection = { id: sid2(70), tenant_id: tenant2, legal_entity_id: legal, sourceMeaning: "explicit_LOCAL_cash_fixture_dimension_not_wage_observation", formalSiteRepositoryIssued: false };
  const s = { profileCode: cashSourceProfile, fixtureKey, modelSha256: cashSourceModelSHA, parentBaseScope: copy7(base.scope), parentPublishedReader: copy7(origin.reader), siteProjection, policyRevisionId: policyId, sourceOnlyNotCurrentHeads: true, sourceAuthorityEstablished: false, newClearingApprovalGranted: false, formalSignatureVerified: false, formalIssuerIssued: false, balanceStatus: "incomplete_no_approved_cut", paymentEvidenceCashReceiptMapping: "full_cash_receipt_aggregate", payments: [], valuations: [], cashVaults: [], cashCustodies: [], cashMovements: [], lines: [], revisions: [], initialReceipts: [], initialReceiptEvidence: [], subjects: [], cashReceipts: [] };
  for (const k of emptySets) s[k] = [];
  s.policy = await store.add("policy", { profileCode: cashSourceProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, currencyCode: currency2, policyRevisionId: policyId, siteProjection, recognizeOccurredOnly: true, cashReceiptMapping: s.paymentEvidenceCashReceiptMapping, formalPolicyIssued: false });
  async function initialReceipt(label, target) {
    const source = await store.add("fixture_fact", { profileCode: cashSourceProfile, fixtureKey, label, target, kind: "declared_synthetic_initial_fact_not_command_effect", formalReceiptIssued: false }), id2 = uid4();
    s.initialReceipts.push({ id: id2, tenant_id: tenant2, created_at: time, row_version: "1", command_code: "LOCAL.cashSupplementInitialFact", idempotency_key: id2, payload_digest: source.digest, actor_id: actor4, outcome: "local_fixture_initial", completed_at: null });
    s.initialReceiptEvidence.push({ receiptId: id2, source });
    return id2;
  }
  const creation = await store.add("vault_creation", { profileCode: cashSourceProfile, fixtureKey, vaultId, siteProjection, tenantId: tenant2, legalEntityId: legal, currencyCode: currency2, formalVaultCreationIssued: false }), confirmation = await store.add("custody_confirmation", { profileCode: cashSourceProfile, fixtureKey, vaultId, custodyId, custodianId: actor4, syntheticInitialAcceptanceFact: true, formalSignatureVerified: false }), watermark = await store.add("custody_watermark", { profileCode: cashSourceProfile, fixtureKey, vaultId, observedMovementIds: movementIds, openingAndBalanceCutKnown: false });
  const creationReceipt = await initialReceipt("VAULT-INITIAL-FACT", { kind: "cash_vault", id: vaultId }), custodyReceipt = await initialReceipt("CUSTODY-INITIAL-FACT", { kind: "cash_vault_custody_event", id: custodyId, cashVaultId: vaultId });
  s.subjects.push({ id: subjectId, tenant_id: tenant2, created_at: time, row_version: "1", subject_kind: "cash_vault", object_id: vaultId });
  s.cashVaults.push({ id: vaultId, tenant_id: tenant2, created_at: time, updated_at: time, row_version: "9007199254742193", site_id: siteProjection.id, legal_entity_id: legal, account_code: "LOCAL-CASH-PAYROLL", display_name: "\u5177\u540D\u5408\u6210\u85AA\u8D44\u73B0\u91D1\u7BB1", currency_code: currency2, custodian_user_id: actor4, status: "active", current_custody_event_id: custodyId, formal_subject_id: subjectId, creation_evidence_revision_id: creation.documentRevisionId, policy_revision_id: policyId, creation_receipt_id: creationReceipt, formal_subject_kind: "cash_vault" });
  s.cashCustodies.push({ id: custodyId, tenant_id: tenant2, created_at: time, created_by: actor4, cash_vault_id: vaultId, event_kind: "initial", from_user_id: null, to_user_id: actor4, previous_event_id: null, effective_at: time, count_evidence_revision_id: watermark.documentRevisionId, old_confirmation_revision_id: null, new_confirmation_revision_id: confirmation.documentRevisionId, watermark_document_revision_id: watermark.documentRevisionId, policy_revision_id: policyId, approval_id: null, receipt_id: custodyReceipt });
  for (const [i, p] of [{ id: outId, direction: "outgoing", amount: "50.0000", label: "CASH-OUT50" }, { id: inId, direction: "incoming", amount: "10.0000", label: "CASH-IN10" }].entries()) {
    const movementId = movementIds[i], lineId = uid4(), revisionId = uid4(), receiptId = await initialReceipt(p.label, { kind: "cash_payment_source_group", paymentId: p.id, cashMovementId: movementId, lineId, revisionId }), valuationId = uid4(), valuationReceipt = await initialReceipt(p.label + ":VALUATION", { kind: "payment_valuation_snapshot", id: valuationId, paymentId: p.id }), namespace = "LOCAL-CASH-SYNTHETIC", key = p.label + ":" + origin.reader.publicationCaseId;
    const movementEvidence = await store.add("movement_evidence", { profileCode: cashSourceProfile, fixtureKey, paymentId: p.id, cashMovementId: movementId, cashVaultId: vaultId, tenantId: tenant2, legalEntityId: legal, currencyCode: currency2, direction: p.direction, amount: p.amount, signedMovementAmount: p.direction === "outgoing" ? "-" + p.amount : p.amount, occurredAt: time, sourceNamespace: namespace, sourceEventKey: key, formalMovementIssuerIssued: false });
    const beneficiary = await store.add("beneficiary_identity", { profileCode: cashSourceProfile, fixtureKey, tenantId: tenant2, paymentId: p.id, cashMovementId: movementId, employeeId, sourceStatementId: statement.id, legalEntityId: legal, formalIdentityIssuerIssued: false });
    const signed = await store.add("employee_receipt", { profileCode: cashSourceProfile, fixtureKey, paymentId: p.id, cashMovementId: movementId, cashVaultId: vaultId, tenantId: tenant2, employeeId, legalEntityId: legal, currencyCode: currency2, amount: p.amount, direction: p.direction, occurredAt: time, canonicalReceiptNamespace: namespace, canonicalReceiptKey: key, syntheticEmployeeAcceptanceFact: true, formalSignatureVerified: false });
    const aggregate = await store.add("cash_receipt_aggregate", { paymentId: p.id, cashMovementId: movementId, cashVaultId: vaultId, legalEntityId: legal, currencyCode: currency2, employeeId, canonicalReceiptNamespace: namespace, canonicalReceiptKey: key, occurredAt: time, amount: p.amount, signedReceipt: signed, actualCashMovementEvidence: movementEvidence, beneficiaryIdentityEvidence: beneficiary, completeness: "complete" });
    const resolution = await store.add("line_resolution", { profileCode: cashSourceProfile, fixtureKey, lineId, revisionNo: "1", state: "confirmed", actualAmount: p.amount, valueDate: date, sourceReceipt: aggregate, beneficiaryProof: beneficiary, formalSuccessIssuerIssued: false });
    s.payments.push({ id: p.id, tenant_id: tenant2, created_at: time, updated_at: time, row_version: "9007199254742293", payment_no: "LOCAL-" + p.label, direction: p.direction, partner_id: null, bank_account_id: null, paid_on: date, amount: p.amount, currency_code: currency2, method: "cash", status: "posted", journal_entry_id: null, legal_entity_id: legal, cash_vault_id: vaultId, counterparty_kind: "employee", employee_id: employeeId, payroll_run_id: null, source_namespace: namespace, source_event_key: key });
    s.cashMovements.push({ id: movementId, tenant_id: tenant2, created_at: time, created_by: actor4, effective_at: time, command_revision_id: commandId, receipt_id: receiptId, policy_revision_id: policyId, approval_id: null, evidence_revision_id: movementEvidence.documentRevisionId, bank_account_id: null, legal_entity_id: legal, currency_code: currency2, amount_original: p.direction === "outgoing" ? "-" + p.amount : p.amount, source_kind: "payment", payment_id: p.id, peer_account_id: null, source_event_key: key, movement_kind: "original", original_movement_id: null, cash_vault_id: vaultId, peer_cash_vault_id: null, transfer_peer_movement_id: null, movement_protocol: "native.1" });
    s.valuations.push({ id: valuationId, tenant_id: tenant2, created_at: time, created_by: actor4, payment_id: p.id, legal_entity_id: legal, revision_no: 1, original_currency_code: currency2, functional_currency_code: currency2, original_amount: p.amount, base_amount: p.amount, valuation_mode: "identity", rate: "1.000000", rate_revision_id: null, policy_revision_id: policyId, rounding_policy_revision_id: sid2(21), algorithm_revision_id: sid2(22), valued_at: time, receipt_id: valuationReceipt });
    s.lines.push({ id: lineId, tenant_id: tenant2, created_at: time, created_by: actor4, payment_id: p.id, payment_kind: "employee", employee_id: employeeId, single_employee_id: employeeId, payroll_run_id: null, legal_entity_id: legal, currency_code: currency2, source_namespace: namespace, source_event_key: key, source_line_key: key + ":employee", evidence_kind: "cash_receipt", bank_event_id: null, ...refs(aggregate), intended_use_revision_id: policyId, receipt_id: receiptId, version: "1", state: "confirmed", current_revision_id: revisionId });
    s.revisions.push({ id: revisionId, tenant_id: tenant2, created_at: time, created_by: actor4, line_id: lineId, revision_no: "1", previous_revision_id: null, state: "confirmed", actual_amount: p.amount, value_date: date, ...refs(resolution, "resolution"), approval_binding_id: null, receipt_id: receiptId });
    s.cashReceipts.push({ paymentId: p.id, cashMovementId: movementId, source: aggregate, paymentEvidence: { kind: "cash_receipt", cashMovementId: movementId, cashReceipt: aggregate, beneficiaryProof: beneficiary } });
  }
  for (const [k, t] of Object.entries(tableMap)) for (const row of s[k]) assertCashSourceRow(t, row);
  const scopeId = uid4();
  s.scope = await store.add("scope", { profileCode: cashSourceProfile, fixtureKey, parentBaseScope: s.parentBaseScope, parentPublishedReader: s.parentPublishedReader, tenantId: tenant2, legalEntityId: legal, employeeId, currencyCode: currency2, siteProjection, ...Object.fromEntries(Object.keys(tableMap).map((k) => [k + "Ids", s[k].map((r) => r.id)])), ...Object.fromEntries(emptySets.map((k) => [k + "Ids", []])), documentIds: [...store.documents.map((d) => d.reference.documentRevisionId), scopeId], initialOnly: true, formalIssuerIssued: false }, scopeId);
  return freeze(copy7(s));
}
async function verifyLocalCashSupplementContent(input, originInput, baseInput, baseDocumentsInput, documentsInput) {
  const s = freeze(copy7(input)), origin = freeze(copy7(originInput)), base = freeze(copy7(baseInput)), documents = freeze(copy7(documentsInput));
  await verifyLocalReconciliationSourceContent(base, origin, baseDocumentsInput);
  const tenant2 = origin.initialLedgerAtPublication.run.tenant_id, statement = origin.initialLedgerAtPublication.statements.find((r) => r.employee_id === origin.initialPaidProjection.statements[0].employeeId), legal = statement.legal_entity_id, employee = statement.employee_id;
  if (s.profileCode !== cashSourceProfile || s.modelSha256 !== cashSourceModelSHA || s.fixtureKey !== "LOCAL-CASH-SUPPLEMENT:" + origin.reader.publicationCaseId || canonical(s.parentBaseScope) !== canonical(base.scope) || canonical(s.parentPublishedReader) !== canonical(origin.reader) || s.sourceOnlyNotCurrentHeads !== true || s.sourceAuthorityEstablished !== false || s.newClearingApprovalGranted !== false || s.formalIssuerIssued !== false || s.formalSignatureVerified !== false || s.paymentEvidenceCashReceiptMapping !== "full_cash_receipt_aggregate" || s.balanceStatus !== "incomplete_no_approved_cut") throw Error("\u73B0\u91D1\u521D\u59CB\u6765\u6E90\u8EAB\u4EFD\u6216\u975E\u6388\u6743\u8FB9\u754C\u4E0D\u7B26");
  const maps = {};
  for (const [k, t] of Object.entries(tableMap)) {
    if (!Array.isArray(s[k])) throw Error("\u73B0\u91D1\u96C6\u5408\u7F3A\u5931 " + k);
    const m2 = /* @__PURE__ */ new Map();
    for (const row of s[k]) {
      assertCashSourceRow(t, row);
      if (row.tenant_id !== tenant2 || m2.has(row.id)) throw Error("\u73B0\u91D1\u884C\u91CD\u590D/\u79DF\u6237\u4E0D\u7B26");
      m2.set(row.id, row);
    }
    maps[k] = m2;
  }
  for (const key of emptySets) if (!Array.isArray(s[key]) || s[key].length) throw Error("\u521D\u59CB\u73B0\u91D1\u5168\u96C6\u4E0D\u662F\u5177\u540D\u7A7A\u96C6 " + key);
  for (const key of Object.keys(tableMap)) if (base[key]?.some((r) => maps[key].has(r.id))) throw Error("\u73B0\u91D1\u8865\u5145\u4E0D\u80FD\u8986\u76D6\u539F\u94F6\u884C\u521D\u59CB\u8EAB\u4EFD");
  const uniqueCombined = (rows, keys, label) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of rows) {
      if (keys.some((k) => r[k] === null)) continue;
      const key = canonical(keys.map((k) => r[k]));
      if (seen.has(key)) throw Error("\u94F6\u884C\u73B0\u91D1\u5408\u5E76\u96C6\u5408\u81EA\u7136\u952E\u51B2\u7A81 " + label);
      seen.add(key);
    }
  };
  for (const [collection, keys] of [["payments", ["tenant_id", "source_namespace", "source_event_key"]], ["payments", ["tenant_id", "direction", "payment_no"]], ["valuations", ["tenant_id", "payment_id", "revision_no"]], ["lines", ["tenant_id", "source_namespace", "source_event_key", "source_line_key"]], ["revisions", ["tenant_id", "line_id", "revision_no"]]]) uniqueCombined([...base[collection] ?? [], ...s[collection]], keys, collection);
  uniqueCombined(s.cashMovements, ["tenant_id", "cash_vault_id", "source_event_key"], "cash movement");
  const docs = /* @__PURE__ */ new Map();
  for (const d of documents) {
    if (d.localSchemaRole !== "cash_receipt_aggregate" && (d.body.profileCode !== cashSourceProfile || d.body.fixtureKey !== s.fixtureKey)) throw Error("\u73B0\u91D1\u521D\u59CB\u53F6\u4E0D\u5C5E\u672C\u5177\u540D\u6E90");
    if (docs.has(d.reference?.documentRevisionId) || !roles4.includes(d.localSchemaRole) || d.codec !== cashSourceProfile + "." + d.localSchemaRole || d.reference.schemaRevisionId !== sid2(1e3 + roles4.indexOf(d.localSchemaRole)) || d.formalIssuerIssued !== false || await digest(d.body) !== d.reference.digest) throw Error("\u73B0\u91D1\u89D2\u8272/\u539F\u6587\u6458\u8981\u4E0D\u7B26");
    docs.set(d.reference.documentRevisionId, d);
  }
  const resolve = (ref, role) => {
    const d = docs.get(ref?.documentRevisionId);
    if (!d || d.localSchemaRole !== role || canonical(ref) !== canonical(d.reference)) throw Error("\u73B0\u91D1\u5B8C\u6574DocRef/\u89D2\u8272\u4E0D\u7B26");
    return d.body;
  }, docId = (id2, role) => {
    const d = docs.get(id2);
    if (!d || d.localSchemaRole !== role) throw Error("\u73B0\u91D1\u7269\u7406\u8BC1\u636E\u672A\u547D\u4E2D\u5177\u540D\u89D2\u8272");
    return d.body;
  }, refFrom2 = (r, prefix = "source") => ({ documentRevisionId: r[prefix + "_document_revision_id"], schemaRevisionId: r[prefix + "_schema_revision_id"], digest: r[prefix + "_digest"] });
  const scope = resolve(s.scope, "scope"), policy = resolve(s.policy, "policy"), eq = (a, b) => canonical([...a].sort()) === canonical([...b].sort());
  if (scope.fixtureKey !== s.fixtureKey || scope.tenantId !== tenant2 || scope.legalEntityId !== legal || scope.employeeId !== employee || scope.currencyCode !== statement.currency_code || scope.initialOnly !== true || scope.formalIssuerIssued !== false || canonical(scope.parentBaseScope) !== canonical(base.scope) || canonical(scope.parentPublishedReader) !== canonical(origin.reader) || !eq(scope.documentIds, docs.keys())) throw Error("\u73B0\u91D1\u5168\u96C6scope\u4E0D\u7B26");
  for (const key of Object.keys(tableMap)) if (!Array.isArray(scope[key + "Ids"]) || !eq(scope[key + "Ids"], maps[key].keys())) throw Error("\u73B0\u91D1\u5177\u540D\u96C6\u5408\u8FB9\u754C\u4E0D\u5B8C\u6574 " + key);
  for (const key of emptySets) if (!Array.isArray(scope[key + "Ids"]) || scope[key + "Ids"].length) throw Error("\u73B0\u91D1\u7A7A\u96C6\u8FB9\u754C\u4E0D\u5B8C\u6574");
  if (policy.profileCode !== cashSourceProfile || policy.fixtureKey !== s.fixtureKey || policy.tenantId !== tenant2 || policy.legalEntityId !== legal || policy.currencyCode !== statement.currency_code || policy.policyRevisionId !== s.policyRevisionId || policy.recognizeOccurredOnly !== true || policy.formalPolicyIssued !== false || policy.cashReceiptMapping !== s.paymentEvidenceCashReceiptMapping) throw Error("\u73B0\u91D1\u5177\u540D\u653F\u7B56\u4E0D\u7B26");
  const site = s.siteProjection;
  if (site?.id !== sid2(70) || site.tenant_id !== tenant2 || site.legal_entity_id !== legal || site.sourceMeaning !== "explicit_LOCAL_cash_fixture_dimension_not_wage_observation" || site.formalSiteRepositoryIssued !== false || canonical(site) !== canonical(scope.siteProjection) || canonical(site) !== canonical(policy.siteProjection)) throw Error("\u73B0\u91D1site\u4E3A\u663E\u5F0F\u5408\u6210\u7EF4\u5EA6\uFF0C\u4E0D\u53EF\u5192\u5DE5\u8D44\u89C2\u5BDF\u6216\u522B\u7684\u6CD5\u4EBA");
  if (s.payments.length !== 2 || s.valuations.length !== 2 || s.cashMovements.length !== 2 || s.cashVaults.length !== 1 || s.cashCustodies.length !== 1 || s.lines.length !== 2 || s.revisions.length !== 2 || s.subjects.length !== 1 || s.cashReceipts.length !== 2 || s.initialReceipts.length !== 6 || s.initialReceiptEvidence.length !== 6) throw Error("\u672C\u5177\u540D\u73B0\u91D1\u521D\u59CB\u5168\u96C6\u8BA1\u6570\u4E0D\u7B26");
  const vault5 = s.cashVaults[0], custody = s.cashCustodies[0], subject = s.subjects[0], actor4 = base.accounts[0].id;
  if (vault5.policy_revision_id !== s.policyRevisionId || custody.policy_revision_id !== s.policyRevisionId || vault5.site_id !== site.id || vault5.legal_entity_id !== legal || vault5.currency_code !== statement.currency_code || vault5.formal_subject_kind !== "cash_vault" || vault5.status !== "active" || vault5.custodian_user_id !== actor4 || vault5.current_custody_event_id !== custody.id || custody.cash_vault_id !== vault5.id || custody.to_user_id !== actor4 || custody.event_kind !== "initial" || custody.from_user_id !== null || custody.previous_event_id !== null || custody.old_confirmation_revision_id !== null || subject.id !== vault5.formal_subject_id || subject.object_id !== vault5.id || subject.subject_kind !== "cash_vault") throw Error("\u73B0\u91D1vault/\u4FDD\u7BA1/\u76EE\u5F55\u5B9E\u9645\u7236\u4E0D\u7B26");
  const creation = docId(vault5.creation_evidence_revision_id, "vault_creation"), confirmation = docId(custody.new_confirmation_revision_id, "custody_confirmation"), watermark = docId(custody.watermark_document_revision_id, "custody_watermark");
  if (creation.fixtureKey !== s.fixtureKey || creation.vaultId !== vault5.id || creation.tenantId !== tenant2 || creation.legalEntityId !== legal || creation.currencyCode !== vault5.currency_code || creation.formalVaultCreationIssued !== false || canonical(creation.siteProjection) !== canonical(site) || confirmation.vaultId !== vault5.id || confirmation.custodyId !== custody.id || confirmation.custodianId !== actor4 || confirmation.syntheticInitialAcceptanceFact !== true || confirmation.formalSignatureVerified !== false || watermark.vaultId !== vault5.id || watermark.openingAndBalanceCutKnown !== false || custody.count_evidence_revision_id !== custody.watermark_document_revision_id || !eq(watermark.observedMovementIds, maps.cashMovements.keys())) throw Error("\u73B0\u91D1\u4FDD\u7BA1\u521D\u59CB\u539F\u6587\u4E0D\u7B26");
  const usedReceipts = /* @__PURE__ */ new Set([vault5.creation_receipt_id, custody.receipt_id]), receiptEvidence = /* @__PURE__ */ new Map();
  for (const r of s.initialReceiptEvidence) {
    if (receiptEvidence.has(r.receiptId)) throw Error("\u73B0\u91D1\u521D\u59CB\u56DE\u6267\u7ED1\u5B9A\u91CD\u590D");
    const row = maps.initialReceipts.get(r.receiptId), body = resolve(r.source, "fixture_fact");
    if (!row || row.command_code !== "LOCAL.cashSupplementInitialFact" || row.idempotency_key !== row.id || row.payload_digest !== r.source.digest || row.actor_id !== actor4 || row.outcome !== "local_fixture_initial" || row.completed_at !== null || body.fixtureKey !== s.fixtureKey || body.kind !== "declared_synthetic_initial_fact_not_command_effect" || body.formalReceiptIssued !== false) throw Error("\u73B0\u91D1\u521D\u59CBreceipt\u4E0D\u662F\u5177\u540D\u4E8B\u5B9E");
    receiptEvidence.set(row.id, r.source);
  }
  if (canonical(s.payments.map((p) => p.direction + ":" + p.amount).sort()) !== canonical(["incoming:10.0000", "outgoing:50.0000"])) throw Error("\u5177\u540D\u73B0\u91D1\u539F\u6B3E\u65B9\u5411\u96C6\u5408\u4E0D\u7B26");
  const receiptFact = (id2, label, target) => {
    const source = receiptEvidence.get(id2), body = source && resolve(source, "fixture_fact");
    if (!body || body.label !== label || canonical(body.target) !== canonical(target)) throw Error("\u73B0\u91D1\u521D\u59CB\u56DE\u6267\u89D2\u8272/\u5B9E\u9645\u76EE\u6807\u4E0D\u7B26");
  };
  receiptFact(vault5.creation_receipt_id, "VAULT-INITIAL-FACT", { kind: "cash_vault", id: vault5.id });
  receiptFact(custody.receipt_id, "CUSTODY-INITIAL-FACT", { kind: "cash_vault_custody_event", id: custody.id, cashVaultId: vault5.id });
  const naturalKeys = /* @__PURE__ */ new Set();
  for (const p of s.payments) {
    const expected = p.direction === "outgoing" ? "50.0000" : p.direction === "incoming" ? "10.0000" : null, m2 = s.cashMovements.find((m3) => m3.payment_id === p.id), line = s.lines.find((l) => l.payment_id === p.id), v = s.valuations.find((v2) => v2.payment_id === p.id), entry = s.cashReceipts.find((e2) => e2.paymentId === p.id);
    if (!expected || p.amount !== expected || p.method !== "cash" || p.bank_account_id !== null || p.cash_vault_id !== vault5.id || p.legal_entity_id !== legal || p.currency_code !== vault5.currency_code || p.status !== "posted" || p.counterparty_kind !== "employee" || p.employee_id !== employee || p.partner_id !== null || p.payroll_run_id !== null || !dateOnly(p.paid_on) || !m2 || !line || !v || !entry) throw Error("\u73B0\u91D1\u5B9E\u9645\u539F\u6B3E/\u5458\u5DE5/\u5B8C\u6574\u5173\u8054\u4E0D\u7B26");
    if (m2.cash_vault_id !== vault5.id || m2.bank_account_id !== null || m2.legal_entity_id !== legal || m2.currency_code !== p.currency_code || m2.source_kind !== "payment" || m2.movement_kind !== "original" || m2.original_movement_id !== null || m2.movement_protocol !== "native.1" || m2.peer_account_id !== null || m2.peer_cash_vault_id !== null || m2.transfer_peer_movement_id !== null || m2.source_event_key !== p.source_event_key || m2.amount_original !== (p.direction === "outgoing" ? "-" : "") + p.amount || m2.policy_revision_id !== s.policyRevisionId) throw Error("\u73B0\u91D1movement\u65B9\u5411/\u539F\u6B3E/\u540C\u6839/\u539F\u5E01\u4E0D\u7B26");
    if (line.evidence_kind !== "cash_receipt" || line.bank_event_id !== null || line.employee_id !== employee || line.single_employee_id !== employee || line.payment_kind !== "employee" || line.payroll_run_id !== null || line.legal_entity_id !== legal || line.currency_code !== p.currency_code || line.source_namespace !== p.source_namespace || line.source_event_key !== p.source_event_key || line.source_line_key !== p.source_event_key + ":employee" || line.state !== "confirmed" || line.version !== "1" || line.intended_use_revision_id !== s.policyRevisionId) throw Error("\u73B0\u91D1\u7A33\u5B9A\u5458\u5DE5\u6210\u529F\u884C\u7236\u4E0D\u7B26");
    const r = maps.revisions.get(line.current_revision_id);
    if (!r || r.line_id !== line.id || r.revision_no !== line.version || r.state !== line.state || r.previous_revision_id !== null || r.approval_binding_id !== null || r.actual_amount !== p.amount || r.value_date !== p.paid_on || r.receipt_id !== line.receipt_id) throw Error("\u73B0\u91D1\u5F53\u524D\u786E\u8BA4\u7248/\u6B63\u91CF/\u65E5\u671F\u4E0D\u7B26");
    const a = resolve(entry.source, "cash_receipt_aggregate"), resolution = resolve(refFrom2(r, "resolution"), "line_resolution"), e = entry.paymentEvidence;
    if (entry.cashMovementId !== m2.id || canonical(Object.keys(a).sort()) !== canonical(aggregateFields.slice().sort()) || canonical(Object.keys(e).sort()) !== canonical(["kind", "cashMovementId", "cashReceipt", "beneficiaryProof"].sort()) || e.kind !== "cash_receipt" || e.cashMovementId !== m2.id || canonical(e.cashReceipt) !== canonical(entry.source) || canonical(refFrom2(line)) !== canonical(entry.source) || canonical(e.beneficiaryProof) !== canonical(a.beneficiaryIdentityEvidence) || a.paymentId !== p.id || a.cashMovementId !== m2.id || a.cashVaultId !== vault5.id || a.legalEntityId !== legal || a.currencyCode !== p.currency_code || a.employeeId !== employee || a.amount !== p.amount || a.completeness !== "complete" || a.canonicalReceiptNamespace !== p.source_namespace || a.canonicalReceiptKey !== p.source_event_key || resolution.lineId !== line.id || resolution.revisionNo !== line.version || resolution.state !== r.state || resolution.actualAmount !== r.actual_amount || resolution.valueDate !== r.value_date || canonical(resolution.sourceReceipt) !== canonical(entry.source) || canonical(resolution.beneficiaryProof) !== canonical(e.beneficiaryProof) || resolution.formalSuccessIssuerIssued !== false) throw Error("\u73B0\u91D1\u805A\u5408/4\u5B57\u6BB5\u8BC1\u636E/\u5F53\u524D\u786E\u8BA4\u6B63\u6587\u4E0D\u7B26");
    const key = canonical([a.canonicalReceiptNamespace, a.canonicalReceiptKey]);
    if (naturalKeys.has(key)) throw Error("\u540C\u73B0\u91D1\u89C4\u8303\u6536\u636E\u91CD\u590D\u8BA4\u9886\u521D\u59CB\u884C");
    naturalKeys.add(key);
    const signed = resolve(a.signedReceipt, "employee_receipt"), movement = resolve(a.actualCashMovementEvidence, "movement_evidence"), beneficiary = resolve(a.beneficiaryIdentityEvidence, "beneficiary_identity");
    for (const leaf of [signed, movement, beneficiary]) if (leaf.profileCode !== cashSourceProfile || leaf.fixtureKey !== s.fixtureKey || leaf.tenantId !== tenant2 || leaf.paymentId !== p.id || leaf.cashMovementId !== m2.id || leaf.legalEntityId !== legal) throw Error("\u73B0\u91D1\u7B7E\u6536/\u5B9E\u6D41/\u8EAB\u4EFD\u53F6\u4E0D\u5C5E\u8BE5\u539F\u6B3E");
    if (signed.employeeId !== employee || signed.cashVaultId !== vault5.id || signed.currencyCode !== p.currency_code || signed.amount !== p.amount || signed.direction !== p.direction || signed.occurredAt !== a.occurredAt || a.occurredAt.slice(0, 10) !== p.paid_on || signed.canonicalReceiptNamespace !== a.canonicalReceiptNamespace || signed.canonicalReceiptKey !== a.canonicalReceiptKey || signed.syntheticEmployeeAcceptanceFact !== true || signed.formalSignatureVerified !== false || movement.cashVaultId !== vault5.id || movement.currencyCode !== p.currency_code || movement.direction !== p.direction || movement.amount !== p.amount || movement.signedMovementAmount !== m2.amount_original || movement.occurredAt !== m2.effective_at || movement.occurredAt !== a.occurredAt || movement.sourceNamespace !== p.source_namespace || movement.sourceEventKey !== p.source_event_key || movement.formalMovementIssuerIssued !== false || m2.evidence_revision_id !== a.actualCashMovementEvidence.documentRevisionId || beneficiary.employeeId !== employee || beneficiary.sourceStatementId !== statement.id || beneficiary.formalIdentityIssuerIssued !== false) throw Error("\u73B0\u91D1\u7B7E\u6536\u6B63\u6587/\u6D41\u91CF\u7B26\u53F7/\u5458\u5DE5\u539F\u7236\u4E0D\u7B26");
    if (v.legal_entity_id !== legal || v.original_currency_code !== p.currency_code || v.functional_currency_code !== p.currency_code || v.original_amount !== p.amount || v.base_amount !== p.amount || v.valuation_mode !== "identity" || v.rate !== "1.000000" || v.rate_revision_id !== null || v.policy_revision_id !== s.policyRevisionId) throw Error("\u73B0\u91D1\u539F\u4F30\u503C\u4E0D\u7B26");
    const label = p.direction === "outgoing" ? "CASH-OUT50" : "CASH-IN10";
    if (m2.receipt_id !== line.receipt_id) throw Error("\u73B0\u91D1\u6D41\u4E0E\u6210\u529F\u884C\u7684\u521D\u59CB\u4E8B\u5B9E\u4E0D\u4E00\u81F4");
    receiptFact(m2.receipt_id, label, { kind: "cash_payment_source_group", paymentId: p.id, cashMovementId: m2.id, lineId: line.id, revisionId: r.id });
    receiptFact(v.receipt_id, label + ":VALUATION", { kind: "payment_valuation_snapshot", id: v.id, paymentId: p.id });
    usedReceipts.add(m2.receipt_id);
    usedReceipts.add(line.receipt_id);
    usedReceipts.add(v.receipt_id);
  }
  if (!eq(usedReceipts, maps.initialReceipts.keys())) throw Error("\u73B0\u91D1receipt\u7236\u95ED\u5305\u7F3A\u5931/\u591A\u4F59");
  return freeze({ contentOnly: true, profileCode: cashSourceProfile, payments: 2, cashMovements: 2, confirmedEmployeeLines: 2, formalSignatureVerified: false, sourceAuthorityEstablished: false, newClearingApprovalGranted: false, doesNotGrantExecution: true, sourceSetDigest: await digest(s) });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationExtendedEffect.mjs
var copy8 = (v) => structuredClone(v);
var uid5 = () => crypto.randomUUID();
var reconciliationBudgetLayout2 = Object.freeze({ schemaVersion: reconciliationProfile2 + ".budget-after.1", modelSha256: reconciliationModelSHA, rowCodec: "LOCAL161.exact_table_columns", requiredFields: ["schemaVersion", "tenantId", "actorId", "actionVariantKey", "commandCode", "selectedCommandRevisionId", "pureBusinessIntentDigest", "modelSha256", "layoutDigest", "sourceReadViewId", "originalLocalSource", "preparedAt", "nativeExecutionAuthorized", "actualPaymentRow", "actualSuccessfulLines", "actualLineRevisions", "allActualSettlements", "allActualReversals", "allActualPurposeScopes", "allActualPurposeEvents", "allActualPayrollAndOtherUses", "afterBudgetSnapshot", "actualReceiptId", "actualChangedObjects", "transactionAfterReadSetEvidence", "cutMeaning", "newGlobalCommittedReadViewAsserted", "futureAllowanceGranted", "complete", "missingReasons"], native139Compatible: false });
var increment2 = (n) => {
  const v = BigInt(n) + 1n;
  if (v > 9223372036854775807n) throw Error("\u8D23\u4EFB\u7248\u672C\u5230\u8FBEBIGINT\u4E0A\u754C");
  return String(v);
};
async function constructReconciliationEffect2(context, guard, { failAt = null } = {}) {
  const c = freeze(copy8(context)), b = c.validated.business, p = c.data.payments.find((p2) => p2.id === b.payload.payment.id), sourceDocs = reconciliationCaseDocumentStore2(c.documents), matchSource = sourceDocs.resolve(b.payload.reconciliationSource), approval = sourceDocs.resolve(c.approval.approvalBinding), admission = sourceDocs.resolve({ documentRevisionId: b.partyAdmission.id, schemaRevisionId: b.partyAdmission.contentSchemaRevisionId, digest: b.partyAdmission.contentDigest });
  if (admission.profileCode !== reconciliationProfile2 || admission.nativeExecutionAuthorized !== false || admission.localAdmissionPolicy !== "qualified_private_source_then_current_independent_approval" || "executionAuthorized" in admission) throw Error("\u987B\u65B0\u5177\u540DLOCAL\u51C6\u5165\uFF0C\u4E0D\u80FD\u5FFD\u7565\u4E8B\u524DexecutionAuthorized=false");
  const check = () => guard(), abort = (step4) => {
    if (failAt === step4) throw Error("\u6E05\u507F\u672C\u5730\u539F\u5B50\u6545\u969C\u6CE8\u5165\uFF1A" + step4 + "\uFF0C\u5168\u90E8\u56DE\u6EDA");
  }, hash = async (value) => {
    const d = await digest(value);
    check();
    return d;
  }, put = async (role, body, id2) => {
    const ref = await sourceDocs.add(role, body, id2);
    check();
    return ref;
  };
  const requestDigest = await hash(b);
  if (requestDigest !== c.validated.requestDigest || approval.requestDigest !== requestDigest || canonical(approval.business) !== canonical(b) || c.approval.approvalInstance.status !== "approved" || new Set(approval.threeIndependentPeople.map((a) => a.naturalPersonId)).size !== 3 || b.approvalRef !== c.approval.approvalInstance.id) throw Error("\u672C\u6B21\u5B8C\u6574\u8BF7\u6C42\u6216\u4E09\u5C97\u6279\u51C6\u5931\u6548");
  const transactionId = uid5(), receiptId = uid5(), snapshotId = uid5(), outboxId = uid5(), now = (/* @__PURE__ */ new Date()).toISOString().replace(/(\.\d{3})Z$/, "$1000Z"), nextData = copy8(c.data), controls = copy8(c.controls), allocations = [], changedControls = /* @__PURE__ */ new Set();
  const receiptRow = { id: receiptId, tenant_id: p.tenant_id, created_at: now, row_version: "1", command_code: reconciliationIdentity.commandCode, idempotency_key: b.idempotencyKey, payload_digest: requestDigest, actor_id: c.author.id, outcome: "posted", completed_at: now };
  assertReconciliationLocalRow("command_receipt", receiptRow);
  for (let i = 0; i < matchSource.matches.length; i++) {
    const match = matchSource.matches[i], intent = c.intent.matches[i], t = match.target, control = controls.find((x) => x.id === t.control.id), line = c.data.lines.find((x) => x.id === intent.lineId), bank = c.data.bankEvents.find((x) => x.id === line?.bank_event_id), valuation = c.data.valuations.find((x) => x.id === b.payload.paymentValuationSnapshotId);
    if (!control || control.current_basis_id !== t.currentBasisId || c.controls.find((x) => x.id === control.id).row_version !== t.control.expectedVersion || !line || line.payment_id !== p.id || line.employee_id !== t.employeeId || !valuation || valuation.payment_id !== p.id) throw Error("\u63D0\u4EA4\u539F\u6B3E/\u7A33\u5B9A\u884C/\u5F53\u524D\u8D23\u4EFB\u63A7\u5236\u7236\u4E0D\u7B26");
    if (p.method === "bank") {
      if (!bank || match.paymentEvidence.kind !== "bank_statement" || bank.id !== match.paymentEvidence.bankEvent.eventId) throw Error("\u94F6\u884C\u539F\u4E8B\u4EF6\u8BC1\u636E\u4E0D\u7B26");
    } else if (p.method === "cash") {
      const evidence2 = match.paymentEvidence, aggregate = sourceDocs.resolve(evidence2.cashReceipt), movement = c.data.cashMovements.find((m2) => m2.id === evidence2.cashMovementId);
      if (evidence2.kind !== "cash_receipt" || line.evidence_kind !== "cash_receipt" || line.bank_event_id !== null || p.bank_account_id !== null || !movement || movement.payment_id !== p.id || movement.cash_vault_id !== p.cash_vault_id || movement.legal_entity_id !== p.legal_entity_id || movement.currency_code !== p.currency_code || aggregate.paymentId !== p.id || aggregate.cashMovementId !== movement.id || aggregate.employeeId !== line.employee_id || aggregate.amount !== p.amount || canonical(aggregate.beneficiaryIdentityEvidence) !== canonical(evidence2.beneficiaryProof) || line.source_document_revision_id !== evidence2.cashReceipt.documentRevisionId) throw Error("\u73B0\u91D1\u539F\u6536\u636E/\u6D41\u91CF/\u5458\u5DE5\u6210\u529F\u884C\u4E0D\u7B26");
    } else throw Error("\u672C\u540E\u7EE7\u65E0\u8BE5method\u5B9E\u9645\u6E05\u507Fcodec");
    if (match.kind !== "allocate" && await hash(c.data.payrollAllocations.find((a) => a.id === match.originalAllocationId)) !== match.originalAllocationDigest) throw Error("\u539F\u5206\u914D\u6458\u8981\u5DF2\u53D8");
    if (nextData.payrollAllocations.some((a) => a.tenant_id === p.tenant_id && a.source_event_key === match.sourceEventKey)) throw Error("\u540C\u771F\u5B9E\u5339\u914D\u4E8B\u4EF6\u5DF2\u5904\u7406\uFF0C\u4E0D\u6362caller key\u91CD\u590D\u6E05\u507F");
    const evidence = await put("payment_evidence", match.paymentEvidence), conversion = sourceDocs.resolve(match.conversion.conversion);
    if (match.conversion.kind !== "same_currency" || conversion.kind !== "same_currency" || conversion.payrollCurrencyCode !== p.currency_code || conversion.paymentCurrencyCode !== p.currency_code || conversion.payrollAmount !== intent.amount || conversion.paymentAmount !== intent.amount) throw Error("\u5F53\u524D\u5177\u540D\u8F6C\u6362\u539F\u6587\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u8865\u9ED8\u8BA4\u6C47\u7387");
    const row = { id: uid5(), tenant_id: p.tenant_id, created_at: now, created_by: c.author.id, effective_at: now, command_revision_id: reconciliationCommandRevisionId2, receipt_id: receiptId, policy_revision_id: b.payload.policyRevisionId, approval_id: b.approvalRef, evidence_revision_id: evidence.documentRevisionId, statement_id: t.statementId, employee_id: t.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_valuation_id: valuation.id, payroll_currency_code: match.conversion.payrollCurrencyCode, payment_currency_code: match.conversion.paymentCurrencyCode, payroll_amount: match.conversion.payrollAmount, payment_amount: match.conversion.paymentAmount, valuation_mode: match.conversion.kind, fx_rate_revision_id: null, conversion_schema_revision_id: match.conversion.conversion.schemaRevisionId, conversion_document_revision_id: match.conversion.conversion.documentRevisionId, bank_statement_document_revision_id: p.method === "cash" ? null : match.paymentEvidence.bankStatement.documentRevisionId, bank_row_key_digest: p.method === "cash" ? null : match.paymentEvidence.bankRowKeyDigest, allocation_kind: match.kind, original_allocation_id: match.originalAllocationId ?? null, payment_evidence_kind: p.method === "cash" ? "cash_receipt" : "bank_statement", payment_evidence_schema_revision_id: evidence.schemaRevisionId, payment_evidence_document_revision_id: evidence.documentRevisionId, payment_evidence_digest: evidence.digest, bank_event_id: p.method === "cash" ? null : bank.id, source_event_key: match.sourceEventKey, liability_basis_id: t.currentBasisId, liability_root_id: t.liabilityRootId, liability_period_id: t.liabilityPeriodId, payment_counterparty_line_id: line.id };
    assertReconciliationLocalRow("payroll_payment_allocation", row);
    allocations.push(row);
    nextData.payrollAllocations.push(row);
    changedControls.add(control.id);
    abort("allocation");
  }
  for (const id2 of changedControls) {
    const control = controls.find((c2) => c2.id === id2);
    control.row_version = increment2(control.row_version);
    control.last_receipt_id = receiptId;
    assertReconciliationLocalRow("payroll_liability_control", control);
  }
  abort("control");
  const budget = collectReconciliationBudgetContent(nextData, p.id);
  if (budget.payment.remainingAmount === null || decimal(budget.payment.remainingAmount) < 0n || allocations.some((a) => {
    const line = budget.recipients.find((l) => l.lineId === a.payment_counterparty_line_id);
    return !line || line.remainingAmount === null || decimal(line.remainingAmount) < 0n;
  })) throw Error("\u5B9E\u9645\u8FFD\u52A0\u540E\u539F\u6B3E\u6216\u5458\u5DE5\u884C\u51C0\u7528\u9014\u4E0D\u8DB3");
  const matches = allocations.map((a) => {
    const control = controls.find((c2) => c2.liability_root_id === a.liability_root_id), basis = c.bases.find((b2) => b2.id === control.current_basis_id), paid = payrollLiabilityPaid({ tenant_id: control.tenant_id, employee_id: control.employee_id, legal_entity_id: control.legal_entity_id, liability_root_id: control.liability_root_id, liability_period_id: control.liability_period_id, currency_code: control.currency_code }, nextData.payrollAllocations);
    if (a.allocation_kind === "allocate" && decimal(paid.netPaid) > decimal(basis.liability_amount)) throw Error("\u5B9E\u9645\u5199\u540E\u5DE5\u8D44\u8D23\u4EFB\u8D85\u6E05\u507F");
    return { allocationId: a.id, kind: a.allocation_kind, statementId: a.statement_id, liabilityRootId: a.liability_root_id, controlId: control.id, controlVersion: control.row_version, currentBasisId: control.current_basis_id, payrollAmount: a.payroll_amount, paymentAmount: a.payment_amount, originalAllocationId: a.original_allocation_id, bankEventId: a.bank_event_id, netPaidAfter: paid.netPaid, liabilityRemainingAfter: amount(decimal(basis.liability_amount) - decimal(paid.netPaid)) };
  });
  const reserved = { actualObjects: uid5(), transactionEvidence: uid5(), uses: uid5(), budget: uid5(), trace: uid5() }, inputDocumentIds = c.documents.map((d) => d.reference.documentRevisionId), newDocumentIds = [...sourceDocs.documents.filter((d) => !inputDocumentIds.includes(d.reference.documentRevisionId)).map((d) => d.reference.documentRevisionId), ...Object.values(reserved)];
  const changed = [...newDocumentIds.map((id2) => ({ kind: "LOCAL_document_revision", id: id2, afterVersion: null })), ...allocations.map((a) => ({ kind: "payroll_payment_allocation", id: a.id, afterVersion: null })), ...controls.filter((x) => changedControls.has(x.id)).map((x) => ({ kind: "payroll_liability_control", id: x.id, afterVersion: x.row_version })), { kind: "command_receipt", id: receiptId, afterVersion: "1" }, { kind: "LOCAL_receipt_snapshot", id: snapshotId, afterVersion: null }, { kind: "outbox_event", id: outboxId, afterVersion: "1" }];
  const actualObjects = await put("actual_objects", { payroll_payment_allocation: allocations, payroll_liability_control: controls.filter((c2) => changedControls.has(c2.id)), command_receipt: receiptRow }, reserved.actualObjects), transactionEvidence = await put("transaction_evidence", { profileCode: reconciliationProfile2, caseId: c.caseId, transactionId, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, inputSourceFrame: c.validated.sourceFrame, sourceReadViewId: c.sourceViewId, inputBudgetVersion: c.budgetVersion, afterLocalBudgetVersion: increment2(c.budgetVersion), controlBefore: c.controls, controlAfter: controls, actualObjects, actualChangedObjects: changed, observedOnlyPaymentVersion: p.row_version, observedOnlyPublishedRunId: c.publishedRun.id, paymentMutated: false, publishedRunMutated: false, noSecondEndpoint: true, globalDatabaseCommitProven: false }, reserved.transactionEvidence), uses = await put("actual_uses", { profileCode: reconciliationProfile2, paymentId: p.id, allPayrollAllocations: nextData.payrollAllocations, otherConsumers: nextData.otherConsumers, purposeAttributions: nextData.purposeAttributions }, reserved.uses);
  const budgetBody = { schemaVersion: reconciliationProfile2 + ".budget-after.1", tenantId: p.tenant_id, actorId: c.author.id, actionVariantKey: reconciliationIdentity.actionVariantKey, commandCode: reconciliationIdentity.commandCode, selectedCommandRevisionId: reconciliationCommandRevisionId2, pureBusinessIntentDigest: requestDigest, modelSha256: reconciliationModelSHA, layoutDigest: await hash(reconciliationBudgetLayout2), sourceReadViewId: c.sourceViewId, originalLocalSource: c.validated.sourceFrame, preparedAt: now, nativeExecutionAuthorized: false, actualPaymentRow: copy8(p), actualSuccessfulLines: nextData.lines.filter((l) => l.payment_id === p.id), actualLineRevisions: nextData.revisions.filter((r) => nextData.lines.some((l) => l.payment_id === p.id && l.id === r.line_id)), allActualSettlements: nextData.settlementAllocations.filter((a) => a.payment_id === p.id), allActualReversals: nextData.settlementReversals.filter((a) => a.payment_id === p.id), allActualPurposeScopes: nextData.useScopes.filter((a) => a.payment_id === p.id), allActualPurposeEvents: nextData.useEvents.filter((a) => a.payment_id === p.id), allActualPayrollAndOtherUses: uses, afterBudgetSnapshot: budget, actualReceiptId: receiptId, actualChangedObjects: changed, transactionAfterReadSetEvidence: transactionEvidence, cutMeaning: "actual_after_writes_under_original_input_view_and_actual_write_overlay", newGlobalCommittedReadViewAsserted: false, futureAllowanceGranted: false, complete: true, missingReasons: [] }, budgetRef = await put("payment_budget_after", budgetBody, reserved.budget);
  abort("budget");
  const traceBody = { profileCode: reconciliationProfile2, ...reconciliationIdentity, caseId: c.caseId, transactionId, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, originalKey: b.idempotencyKey, requestDigest, inputSourceFrame: c.validated.sourceFrame, approvalBinding: c.approval.approvalBinding, paymentBudgetAfter: budgetRef, actualObjects, transactionEvidence, actualChangedObjects: changed, originReader: c.originReader, inputDocumentIds, modelSha256: reconciliationModelSHA, nativeSourceUsedGatesPassed: false, formalIssuerIssued: false }, traceRef = await put("local_source_trace", traceBody, reserved.trace);
  const result = { kind: "actual_payment_reconciled", paymentId: p.id, paymentVersion: p.row_version, paymentBudgetAfter: budgetRef, matches, sourceContextUsed: { schemaVersion: reconciliationProfile2 + ".source-used.1", capture: c.validated.sourceFrame, modelSha256: reconciliationModelSHA, capturedAt: now, sourceSetDigest: await hash(sourceDocs.resolve(c.validated.sourceFrame)), transactionEvidence, actualLocalExecutionOrigin: { caseId: c.caseId, transactionId, actualReceiptId: receiptId } } };
  const receipt = { receiptId, commandCode: reconciliationIdentity.commandCode, requestSchemaVersion: b.schemaVersion, idempotencyKey: b.idempotencyKey, requestDigest, completedAt: now, replayed: false }, recipientOutcome = { schemaVersion: "payment-recipient-outcome.1", registeredLineIds: [], lineRevisionIds: [], actualAllocationBindings: allocations.map((a) => ({ selector: { kind: "payroll_source_event", sourceEventKey: a.source_event_key }, recipientLineId: a.payment_counterparty_line_id, allocationId: a.id })), recipientCoverage: "complete", bankCommandSent: false, replayedAsNewEffect: false };
  const response = { schemaVersion: reconciliationProfile2 + ".response.1", profileCode: reconciliationProfile2, entryCode: reconciliationIdentity.commandCode, tenantId: p.tenant_id, actorId: c.author.id, nativeResult: { schemaVersion: reconciliationProfile2 + ".result.1", status: "completed", receipt, result, recipientOutcome }, sourceUsed: clearingContentReference(traceRef), effectReceipt: { kind: "local_transaction_committed", actualReceiptId: receiptId, actualResultSnapshotId: snapshotId }, localRoleBindings: { approvalBinding: c.approval.approvalBinding, inputSourceFrame: c.validated.sourceFrame, native137RoleBindingsQualified: false, bankCommandSent: false } }, responseDigest = await hash(response);
  abort("trace");
  const employeeIds = [...new Set(c.controls.map((c2) => c2.employee_id))], presentation = { schemaVersion: reconciliationProfile2 + ".presentation.1", syntheticNamesOnly: true, items: allocations.map((a) => ({ allocationId: a.id, employeeId: a.employee_id, employeeLabel: "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(a.employee_id)] ?? String(employeeIds.indexOf(a.employee_id) + 1)) })) };
  const snapshotBody = { presentation, schemaVersion: reconciliationProfile2 + ".receipt-snapshot.1", id: snapshotId, receiptId, commandCode: reconciliationIdentity.commandCode, originalKey: b.idempotencyKey, request: b, requestDigest, response, responseDigest, canonicalizationCode: "LOCAL.sorted-keys.1", modelSha256: reconciliationModelSHA, notPhysical641CanonicalizationClaim: true }, snapshotRef = await put("local_receipt_snapshot", snapshotBody, snapshotId);
  const outbox = { id: outboxId, tenant_id: p.tenant_id, created_at: now, updated_at: now, row_version: "1", event_key: outboxId, aggregate_type: "command_receipt", aggregate_id: receiptId, aggregate_version: "1", event_type: "payroll.reconcilePayment.completed", payload: { profileCode: reconciliationProfile2, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, responseDigest, responseSchemaRole: reconciliationProfile2 + ".response.1", privatePayrollResultRequiresPurpose: true }, occurred_at: now, status: "pending", published_at: null };
  assertReconciliationLocalRow("outbox_event", outbox);
  abort("receipt");
  return freeze({ profileCode: reconciliationProfile2, transactionId, business: b, requestDigest, result, recipientOutcome, receipt, receiptRow, response, responseDigest, presentation, snapshotRef, snapshotBody, objects: { payroll_payment_allocation: allocations, payroll_liability_control: controls.filter((x) => changedControls.has(x.id)), command_receipt: receiptRow, outbox_event: outbox, local_receipt_snapshot: snapshotBody }, actualChangedObjects: changed, controlsAfter: controls, dataAfter: nextData, budgetAfter: budgetBody, budgetRef, traceBody, traceRef, documents: copy8(sourceDocs.documents), nativeSourceUsedGatesPassed: false });
}
async function verifyReconciliationEffectContent2(input) {
  const e = freeze(copy8(input)), b = e.business, docs = /* @__PURE__ */ new Map();
  for (const d of e.documents) {
    if (docs.has(d.reference?.documentRevisionId) || await digest(d.body) !== d.reference.digest) throw Error("\u6E05\u507F\u7ED3\u679C\u6587\u6863\u8EAB\u4EFD/\u6458\u8981\u4E0D\u7B26");
    docs.set(d.reference.documentRevisionId, d);
  }
  const resolve = (ref) => {
    const d = docs.get(ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref)) throw Error("\u6E05\u507F\u7ED3\u679C\u5B8C\u6574\u4E09\u5F15\u7528\u65AD\u94FE");
    return d.body;
  }, source = resolve(e.traceBody.inputSourceFrame), before = source.actualCurrentData, p = before.payments.find((p2) => p2.id === e.result.paymentId), requestDigest = await digest(b);
  if (e.profileCode !== reconciliationProfile2 || e.traceBody.commandCode !== reconciliationIdentity.commandCode || e.traceBody.unitKey !== reconciliationIdentity.unitKey || e.traceBody.actionVariantKey !== reconciliationIdentity.actionVariantKey || e.requestDigest !== requestDigest || e.receipt.requestDigest !== requestDigest || e.receiptRow.payload_digest !== requestDigest || e.receipt.commandCode !== reconciliationIdentity.commandCode || e.receipt.requestSchemaVersion !== b.schemaVersion || e.receipt.idempotencyKey !== b.idempotencyKey || e.receipt.replayed !== false) throw Error("\u6E05\u507F\u8EAB\u4EFD\u6216\u5B8C\u6574\u539F\u8BF7\u6C42/\u56DE\u6267\u6458\u8981\u4E0D\u7B26");
  if (await digest(e.response) !== e.responseDigest || e.snapshotBody.responseDigest !== e.responseDigest || canonical(e.snapshotBody.request) !== canonical(b) || canonical(e.snapshotBody.response) !== canonical(e.response) || canonical(resolve(e.snapshotRef)) !== canonical(e.snapshotBody) || e.snapshotRef.documentRevisionId !== e.response.effectReceipt.actualResultSnapshotId || e.snapshotBody.receiptId !== e.receipt.receiptId || e.receiptRow.id !== e.receipt.receiptId) throw Error("\u6E05\u507F\u539FR\u4E0E\u5B9E\u9645\u5FEB\u7167/\u56DE\u6267\u4E0D\u7B26");
  if (!p || e.result.paymentVersion !== p.row_version || canonical(e.budgetAfter.actualPaymentRow) !== canonical(p) || canonical(resolve(e.budgetRef)) !== canonical(e.budgetAfter) || canonical(resolve(e.traceRef)) !== canonical(e.traceBody) || canonical(e.response.sourceUsed) !== canonical(clearingContentReference(e.traceRef)) || canonical(e.response.nativeResult.result) !== canonical(e.result) || canonical(e.response.nativeResult.receipt) !== canonical(e.receipt)) throw Error("\u89C2\u5BDF\u539F\u6B3E\u4E0D\u53D8\u6216\u7ED3\u679C\u6765\u6E90\u5F15\u7528\u4E0D\u7B26");
  if (e.budgetAfter.selectedCommandRevisionId !== reconciliationCommandRevisionId2 || e.budgetAfter.modelSha256 !== reconciliationModelSHA || e.budgetAfter.newGlobalCommittedReadViewAsserted !== false || e.budgetAfter.futureAllowanceGranted !== false || e.budgetAfter.cutMeaning !== "actual_after_writes_under_original_input_view_and_actual_write_overlay" || e.budgetAfter.actualReceiptId !== e.receiptRow.id || e.result.sourceContextUsed.capture.documentRevisionId !== b.dependencySnapshotId || canonical(e.result.sourceContextUsed.capture) !== canonical(e.traceBody.inputSourceFrame)) throw Error("\u5199\u540E\u9884\u7B97\u4E0D\u80FD\u6362\u4E8B\u524Dcapture\u6216\u6388\u672A\u6765\u989D\u5EA6");
  if (e.budgetAfter.layoutDigest !== await digest(reconciliationBudgetLayout2) || canonical(Object.keys(e.budgetAfter).sort()) !== canonical([...reconciliationBudgetLayout2.requiredFields].sort())) throw Error("\u5177\u540DLOCAL\u9884\u7B9730\u5B57\u6BB5\u5E03\u5C40\u4E0D\u7B26");
  const actualObjects = resolve(e.traceBody.actualObjects);
  if (canonical(actualObjects.payroll_payment_allocation) !== canonical(e.objects.payroll_payment_allocation) || canonical(actualObjects.payroll_liability_control) !== canonical(e.objects.payroll_liability_control) || canonical(actualObjects.command_receipt) !== canonical(e.receiptRow)) throw Error("\u5B9E\u9645\u5199\u5BF9\u8C61\u539F\u6863\u4E0E\u8FD4\u56DE\u5BF9\u8C61\u4E0D\u7B26");
  const approval = resolve(e.traceBody.approvalBinding);
  if (e.response.actorId !== e.receiptRow.actor_id || approval.approvalInstance.requester_id !== e.receiptRow.actor_id || approval.threeIndependentPeople[0].id !== e.receiptRow.actor_id || canonical(approval.business) !== canonical(b) || approval.requestDigest !== requestDigest) throw Error("\u672C\u6B21\u5B9E\u9645\u7ECF\u529E/\u6279\u51C6\u4E0E\u5B8C\u6574B\u4E0D\u7B26");
  const rows = e.objects.payroll_payment_allocation, sourceMatches = resolve(b.payload.reconciliationSource).matches;
  if (rows.length !== e.result.matches.length || rows.length !== sourceMatches.length || canonical(e.dataAfter.payrollAllocations) !== canonical([...before.payrollAllocations, ...rows])) throw Error("\u539F\u5206\u914D\u4E0D\u53EF\u6539\u5199\uFF0C\u65B0\u589E\u7ED3\u679C\u987B\u9010\u9879\u5B8C\u6574");
  for (const key of Object.keys(before)) if (key !== "payrollAllocations" && canonical(before[key]) !== canonical(e.dataAfter[key])) throw Error("\u6E05\u507F\u4E0D\u6539\u539F\u4ED8\u6B3E/\u53D7\u76CA\u6210\u529F/\u4F30\u503C\u6216\u5176\u5B83\u539F\u59CB\u6765\u6E90");
  if (canonical(e.presentation) !== canonical(e.snapshotBody.presentation) || e.presentation.items.length !== e.objects.payroll_payment_allocation.length || e.presentation.items.some((item) => !e.objects.payroll_payment_allocation.some((a) => a.id === item.allocationId && a.employee_id === item.employeeId))) throw Error("\u539F\u7ED3\u679C\u4E1A\u52A1\u5448\u73B0\u5FC5\u987B\u7ED1\u5B9A\u5B9E\u9645\u5206\u914D\uFF0C\u4E0D\u80FD\u6309\u4ECA\u5929\u76EE\u5F55\u91CD\u62FC");
  const expectedControls = /* @__PURE__ */ new Set(), paidByRoot = /* @__PURE__ */ new Map();
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i], m2 = sourceMatches[i], r = e.result.matches[i], c = e.controlsAfter.find((c2) => c2.id === m2.target.control.id), l = before.lines.find((l2) => l2.id === a.payment_counterparty_line_id), basis = source.bases.find((b2) => b2.id === c?.current_basis_id);
    assertReconciliationLocalRow("payroll_payment_allocation", a);
    const expected = { tenant_id: p.tenant_id, legal_entity_id: p.legal_entity_id, created_at: e.receiptRow.created_at, effective_at: e.receiptRow.created_at, created_by: e.receiptRow.actor_id, command_revision_id: reconciliationCommandRevisionId2, policy_revision_id: b.payload.policyRevisionId, payment_valuation_id: b.payload.paymentValuationSnapshotId, evidence_revision_id: a.payment_evidence_document_revision_id, fx_rate_revision_id: m2.conversion.kind === "same_currency" ? null : m2.conversion.fxRateRevisionId, kind: m2.kind, statement_id: m2.target.statementId, employee_id: m2.target.employeeId, liability_root_id: m2.target.liabilityRootId, liability_period_id: m2.target.liabilityPeriodId, liability_basis_id: m2.target.currentBasisId, payroll_amount: m2.conversion.payrollAmount, payment_amount: m2.conversion.paymentAmount, source_event_key: m2.sourceEventKey };
    if (Object.entries(expected).some(([k, v]) => a[k === "kind" ? "allocation_kind" : k] !== v) || a.receipt_id !== e.receiptRow.id || a.approval_id !== b.approvalRef || a.payment_id !== p.id || !l || l.payment_id !== p.id || l.employee_id !== a.employee_id || a.bank_event_id !== l.bank_event_id || canonical(resolve({ documentRevisionId: a.payment_evidence_document_revision_id, schemaRevisionId: a.payment_evidence_schema_revision_id, digest: a.payment_evidence_digest })) !== canonical(m2.paymentEvidence)) throw Error("\u65B0\u589E\u5206\u914D\u4E0D\u662F\u672C\u6B21\u771F\u5B9E\u539F\u5339\u914D/\u5458\u5DE5\u6210\u529F\u884C/\u6279\u51C6");
    if (m2.conversion.kind !== "same_currency" || a.payroll_currency_code !== p.currency_code || a.payment_currency_code !== p.currency_code || a.valuation_mode !== m2.conversion.kind || a.payroll_currency_code !== m2.conversion.payrollCurrencyCode || a.payment_currency_code !== m2.conversion.paymentCurrencyCode || a.conversion_document_revision_id !== m2.conversion.conversion.documentRevisionId || a.conversion_schema_revision_id !== m2.conversion.conversion.schemaRevisionId || a.original_allocation_id !== (m2.originalAllocationId ?? null)) throw Error("\u771F\u5B9E\u539F\u5E01/\u539F\u8F6C\u6362/\u539Fallocation\u5B57\u6BB5\u4E0D\u7B26");
    const plan = resolve({ documentRevisionId: b.recipientPlan.id, schemaRevisionId: b.recipientPlan.contentSchemaRevisionId, digest: b.recipientPlan.contentDigest }), planned = plan.entries.find((entry) => entry.sourceEventKey === a.source_event_key);
    if (!planned || planned.lineId !== a.payment_counterparty_line_id || planned.currentRevisionId !== l.current_revision_id) throw Error("\u672C\u6B21\u5206\u914D\u5FC5\u987B\u547D\u4E2D\u539F\u6279\u51C6\u7684\u7A33\u5B9A\u884C\u53CA\u786E\u8BA4\u7248");
    if (p.method === "cash") {
      const proof = m2.paymentEvidence, aggregate = resolve(proof.cashReceipt), movement = before.cashMovements.find((x) => x.id === proof.cashMovementId);
      if (a.payment_evidence_kind !== "cash_receipt" || proof.kind !== "cash_receipt" || a.bank_event_id !== null || a.bank_statement_document_revision_id !== null || a.bank_row_key_digest !== null || l.evidence_kind !== "cash_receipt" || !movement || movement.payment_id !== p.id || movement.cash_vault_id !== p.cash_vault_id || aggregate.paymentId !== p.id || aggregate.cashMovementId !== movement.id || aggregate.employeeId !== a.employee_id || canonical(aggregate.beneficiaryIdentityEvidence) !== canonical(proof.beneficiaryProof) || l.source_document_revision_id !== proof.cashReceipt.documentRevisionId) throw Error("\u73B0\u91D1\u6548\u679C\u4E0D\u80FD\u5957\u94F6\u884C\u6807\u7B7E\u6216\u501F\u539F\u73B0\u91D1\u6D41/\u7B7E\u6536");
    } else if (p.method === "bank") {
      const proof = m2.paymentEvidence;
      if (a.payment_evidence_kind !== "bank_statement" || proof.kind !== "bank_statement" || a.bank_event_id !== proof.bankEvent.eventId || a.bank_statement_document_revision_id !== proof.bankStatement.documentRevisionId || a.bank_row_key_digest !== proof.bankRowKeyDigest) throw Error("\u94F6\u884C\u6548\u679C\u4E0E\u5B9E\u9645\u94F6\u884C\u539F\u6863\u4E0D\u7B26");
    } else throw Error("\u65E0\u8BE5method\u7684\u5B8C\u6574\u6548\u679Cdecoder");
    expectedControls.add(c.id);
    const paid = payrollLiabilityPaid({ tenant_id: c.tenant_id, employee_id: c.employee_id, legal_entity_id: c.legal_entity_id, liability_root_id: c.liability_root_id, liability_period_id: c.liability_period_id, currency_code: c.currency_code }, e.dataAfter.payrollAllocations);
    paidByRoot.set(c.id, paid.netPaid);
    if (r.allocationId !== a.id || r.kind !== a.allocation_kind || r.statementId !== a.statement_id || r.liabilityRootId !== a.liability_root_id || r.controlId !== c.id || r.controlVersion !== c.row_version || r.currentBasisId !== c.current_basis_id || r.payrollAmount !== a.payroll_amount || r.paymentAmount !== a.payment_amount || r.originalAllocationId !== a.original_allocation_id || r.bankEventId !== a.bank_event_id || r.netPaidAfter !== paid.netPaid || r.liabilityRemainingAfter !== amount(decimal(basis.liability_amount) - decimal(paid.netPaid))) throw Error("\u6E05\u507F\u7ED3\u679C\u5B9E\u9645\u5F53\u524D\u8D23\u4EFB\u4F59\u989D\u4E0D\u7B26");
  }
  if (e.controlsAfter.length !== source.controls.length) throw Error("\u6E05\u507F\u4E0D\u5F97\u65B0\u751F\u8D23\u4EFB\u6839");
  for (const original of source.controls) {
    const current = e.controlsAfter.find((c) => c.id === original.id);
    assertReconciliationLocalRow("payroll_liability_control", current);
    const expected = expectedControls.has(original.id) ? { ...copy8(original), row_version: increment2(original.row_version), last_receipt_id: e.receiptRow.id } : original;
    if (canonical(current) !== canonical(expected)) throw Error("\u5B9E\u9645\u8D23\u4EFBCAS\u53EA\u80FD\u672C\u6B21\u540C\u6839\u4E00\u6B21\u63A8\u8FDB\uFF0Cbasis\u4E0D\u6362");
  }
  if (canonical(collectReconciliationBudgetContent(e.dataAfter, p.id)) !== canonical(e.budgetAfter.afterBudgetSnapshot) || canonical(e.actualChangedObjects) !== canonical(e.budgetAfter.actualChangedObjects) || e.actualChangedObjects.some((c) => ["payment", "payroll_run", "payroll_liability_basis", "payroll_employee_statement"].includes(c.kind))) throw Error("\u5B9E\u9645\u5199\u540E\u9884\u7B97/\u5199\u96C6\u5305\u542B\u672A\u6539\u5199\u5BF9\u8C61");
  const actualNewDocs = e.documents.filter((d) => !e.traceBody.inputDocumentIds.includes(d.reference.documentRevisionId)).map((d) => d.reference.documentRevisionId).sort(), listedNewDocs = e.actualChangedObjects.filter((x) => ["LOCAL_document_revision", "LOCAL_receipt_snapshot"].includes(x.kind)).map((x) => x.id).sort();
  if (canonical(actualNewDocs) !== canonical(listedNewDocs)) throw Error("\u5B9E\u9645\u8FFD\u52A0LOCAL\u6587\u6863\u4E0E\u5199\u96C6\u4E0D\u5B8C\u6574");
  assertReconciliationLocalRow("command_receipt", e.receiptRow);
  assertReconciliationLocalRow("outbox_event", e.objects.outbox_event);
  if (e.objects.outbox_event.aggregate_id !== e.receiptRow.id || e.objects.outbox_event.payload.responseDigest !== e.responseDigest || e.objects.outbox_event.payload.actualResultSnapshotId !== e.snapshotBody.id || e.objects.outbox_event.event_type !== "payroll.reconcilePayment.completed") throw Error("\u672C\u6B21\u5B8C\u6210\u4E8B\u4EF6\u4E0E\u539F\u56DE\u6267/\u7ED3\u679C\u4E0D\u7B26");
  return freeze({ contentOnly: true, profileCode: reconciliationProfile2, newAllocationCount: rows.length, changedControlCount: expectedControls.size, paymentVersionUnchanged: true, nativeSourceUsedGatesPassed: false, doesNotGrantExecution: true });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationExtendedCase.mjs
var version3 = "p1903-clearing.3";
var vault3 = /* @__PURE__ */ new Map();
var copy9 = (v) => structuredClone(v);
var uid6 = () => crypto.randomUUID();
var step2 = (n) => {
  const v = BigInt(n) + 1n;
  if (v > 9223372036854775807n) throw Error("BIGINT\u5F53\u524D\u7248\u672C\u5DF2\u5230\u4E0A\u754C");
  return String(v);
};
function frame3(input) {
  const s = freeze(copy9(input)), v = vault3.get(s?.caseId);
  if (!v || s.modelVersion !== version3 || v.head !== canonical(s)) throw Error("\u6E05\u507F\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u5F52\u6863\u91CD\u5EFA");
  return { s, v };
}
function access3(s, source = false) {
  if (!s.online || !s.permissions.read || s.purpose !== "payroll") throw Error("\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u804C\u8D23\u4E0D\u542B\u5185\u90E8\u6E05\u507F");
  if (source && !s.permissions.sourceRead) throw Error("\u7ED3\u679C\u8BFB\u53D6\u4E0D\u6388\u5F53\u524D\u6E05\u507F\u5B8C\u6574\u6765\u6E90");
}
function live2(s, v, write = true) {
  frame3(s);
  access3(s, true);
  if (write && !s.permissions.write) throw Error("\u6E05\u507F\u529E\u7406\u804C\u8D23\u672A\u6062\u590D");
  const publication2 = v.getPublication(), wage = v.getWage(), origin = checkReconciliationPublicationOrigin(v.token, publication2, wage);
  if (write && (wage.source.period.status !== "open" || canonical(wage.source.period) !== canonical(v.postingPeriod))) throw Error("\u5F53\u524D\u771F\u5B9E\u5165\u8D26\u671F\u95F4\u5173\u95ED\u6216\u89C2\u5BDF\u5DF2\u53D8");
  if (canonical(origin.reader) !== canonical(v.originReader)) throw Error("\u987B\u663E\u5F0F\u91CD\u8BFB\u6D3B\u8D77\u6E90\uFF0C\u4E0D\u91CD\u7F6E\u6E05\u507F\u5F53\u524D\u5934");
  frame3(s);
  if (!v.initialContentVerified) throw Error("\u521D\u59CB\u5177\u540D\u6765\u6E90\u672A\u901A\u8FC7\u79C1\u6709\u751F\u4EA7\u8005\u6838\u9A8C");
  return origin;
}
function save2(s, v) {
  const next4 = freeze(copy9(s));
  v.head = canonical(next4);
  return next4;
}
function actor2(s, v, role) {
  const a = v.source.accounts.find((a2) => a2.id === s.actorId);
  if (!a || role && a.role !== role) throw Error(role === "validator" ? "\u672C\u6B65\u987B\u72EC\u7ACB\u6E05\u507F\u6821\u9A8C\u4EBA" : role === "approver" ? "\u672C\u6B65\u987B\u72EC\u7ACB\u6E05\u507F\u6279\u51C6\u4EBA" : "\u672C\u6B65\u987B\u539F\u6E05\u507F\u7ECF\u529E");
  return a;
}
var next2 = (s, stage = s.stage) => ({ ...copy9(s), generation: step2(s.generation), stage });
function note2(value) {
  if (typeof value !== "string" || !value.trim() || [...value].length > 2e3) throw Error("\u672C\u5C97\u8BF4\u660E\u987B1\u81F32000\u4E2A\u5B57\u7B26");
  return value;
}
var dataStamp2 = (v) => canonical({ sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, originReader: v.originReader, postingPeriod: v.postingPeriod, data: v.data, controls: v.controls, bases: v.bases, statements: v.statements });
function assertDraft2(v) {
  if (!v.proposal || v.proposal.dataStamp !== dataStamp2(v)) throw Error("\u51C6\u5907\u6765\u6E90\u6216\u9884\u7B97\u5DF2\u53D8\uFF0C\u987B\u91CD\u65B0\u63D0\u8BF7");
}
async function createReconciliationCase2(getPublication, getWage) {
  if (typeof getPublication !== "function" || typeof getWage !== "function") throw Error("\u987B\u4E24\u4E2A\u5B9E\u9645\u53EA\u8BFB\u6D3Bowner getter");
  const token = reservePublicationReconciliation(getPublication(), getWage());
  let bound = false;
  try {
    const origin = reservedReconciliationOrigin(token), initialStore = localReconciliationDocumentStore(), source = await explicitLocalReconciliationSource(origin, initialStore);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    await verifyLocalReconciliationSourceContent(source, origin, initialStore.documents);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const cashStore = cashSourceDocumentStore(), cash = await explicitLocalCashSupplement(origin, source, initialStore.documents, cashStore);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    await verifyLocalCashSupplementContent(cash, origin, source, initialStore.documents, cashStore.documents);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const data = copy9(source);
    for (const key of ["payments", "valuations", "lines", "revisions", "initialReceipts", "subjects"]) data[key].push(...copy9(cash[key]));
    for (const key of ["cashVaults", "cashCustodies", "cashMovements", "cashReceipts"]) data[key] = copy9(cash[key]);
    data.cashInitialSourceScope = copy9(cash.scope);
    data.cashInitialPolicy = copy9(cash.policy);
    data.cashSourceProfile = cash.profileCode;
    const caseId = uid6(), subjectTime = (/* @__PURE__ */ new Date()).toISOString(), paymentSubjects = data.payments.map((p) => ({ id: uid6(), tenant_id: p.tenant_id, created_at: subjectTime, row_version: "1", subject_kind: "payment", object_id: p.id }));
    for (const row of paymentSubjects) assertReconciliationLocalRow("business_subject", row);
    const v = { token, getPublication, getWage, origin, originReader: copy9(origin.reader), source, data, controls: copy9(origin.initialLedgerAtPublication.controls), bases: copy9(origin.initialLedgerAtPublication.bases), statements: copy9(origin.initialLedgerAtPublication.statements), paymentSubjects, postingPeriod: null, sourceViewId: uid6(), budgetVersion: "1", initialContentVerified: true, originals: /* @__PURE__ */ new Map(), completedReceipts: [], completedSnapshots: [], outbox: [], handoffs: [], documents: reconciliationCaseDocumentStore2([...initialStore.documents, ...cashStore.documents]), proposal: null, validated: null, approval: null, history: [], inFlight: false, head: null };
    const s = { modelVersion: version3, caseId, generation: "1", actorId: source.accounts[0].id, purpose: "payroll", online: true, permissions: { read: true, sourceRead: true, write: true }, stage: "idle", attempts: [] };
    const finalPublication = getPublication(), finalWage = getWage(), current = checkReconciliationPublicationOrigin(token, finalPublication, finalWage);
    v.postingPeriod = copy9(finalWage.source.period);
    if (canonical(current.reader) !== canonical(origin.reader)) throw Error("\u6765\u6E90\u521D\u59CB\u5316\u671F\u95F4\u89C2\u5BDF\u5DF2\u53D8");
    bindPublicationReconciliation(token, caseId);
    bound = true;
    vault3.set(caseId, v);
    return save2(s, v);
  } catch (e) {
    if (!bound) abandonReconciliationReservation(token);
    throw e;
  }
}
function transitionReconciliationCase2(input, action, value) {
  const { s, v } = frame3(input), n = next2(s);
  if (!["restore_read", "online", "purpose"].includes(action)) access3(s);
  if (action === "actor") {
    if (!v.source.accounts.some((a) => a.id === value)) throw Error("\u4E0D\u5728\u5177\u540D\u672C\u5730\u5C97\u4F4D\u76EE\u5F55");
    n.actorId = value;
  } else if (["revoke_read", "restore_read", "revoke_write", "restore_write", "revoke_source", "restore_source"].includes(action)) {
    const kind = action.endsWith("read") ? "read" : action.endsWith("write") ? "write" : "sourceRead";
    n.permissions[kind] = action.startsWith("restore");
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "online") {
    if (typeof value !== "boolean") throw Error("\u8FDE\u63A5\u72B6\u6001\u987B\u660E\u786E");
    n.online = value;
  } else if (action === "purpose") {
    if (!["payroll", "self", "shared", "management"].includes(value)) throw Error("\u672A\u77E5\u672C\u5730\u76EE\u7684");
    n.purpose = value;
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "new_review") {
    if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u529E\u7406\u4E2D\u6216\u539F\u952E\u672A\u77E5\uFF0C\u4E0D\u80FD\u91CD\u5F00\u8BF7\u6C42");
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else throw Error("\u672A\u77E5\u6E05\u507F\u5448\u73B0\u52A8\u4F5C");
  return save2(n, v);
}
function reobserveReconciliationCase2(input) {
  const { s, v } = frame3(input);
  access3(s, true);
  if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u5148\u67E5\u539F\u672A\u77E5\u56DE\u6267\uFF0C\u4E0D\u4EE5\u91CD\u8BFB\u66FF\u4EE3\u6062\u590D");
  const sourceViewId = uid6(), publication2 = v.getPublication(), wage = v.getWage(), result = reobserveReconciliationPublicationOrigin(v.token, publication2, wage);
  frame3(s);
  v.postingPeriod = copy9(wage.source.period);
  v.originReader = copy9(result.reader);
  v.sourceViewId = sourceViewId;
  v.proposal = null;
  v.validated = null;
  v.approval = null;
  return save2(next2(s, "idle"), v);
}
function normalizeIntent2(v, input) {
  if (!input || typeof input !== "object" || Object.keys(input).sort().join("|") !== "businessDate|matches|paymentId|reason") throw Error("\u987B\u5B8C\u6574\u539F\u6B3E\u3001\u4E1A\u52A1\u65E5\u3001\u8BF4\u660E\u4E0E\u9010\u9879\u5339\u914D\uFF0C\u4E0D\u63A5\u53D7\u989D\u5916\u540E\u53F0\u5B57\u6BB5");
  note2(input.reason);
  if (!dateOnly(input.businessDate) || input.businessDate < v.postingPeriod.startsOn || input.businessDate > v.postingPeriod.endsOn || !Array.isArray(input.matches) || input.matches.length < 1 || input.matches.length > 500) throw Error("\u987B\u771F\u5B9E\u4E1A\u52A1\u65E5\u548C1\u81F3500\u9879\u5339\u914D");
  const p = v.data.payments.find((p2) => p2.id === input.paymentId);
  if (!p) throw Error("\u987B\u5177\u540D\u5B9E\u9645\u539F\u6B3E");
  const duplicate = /* @__PURE__ */ new Set();
  const matches = input.matches.map((m2) => {
    const allowed = m2?.kind === "allocate" ? ["amount", "kind", "lineId", "statementId"] : ["amount", "kind", "lineId", "originalAllocationId", "statementId"];
    if (!m2 || Object.keys(m2).sort().join("|") !== allowed.sort().join("|") || !["allocate", "reverse", "refund"].includes(m2.kind) || decimal(m2.amount) <= 0n) throw Error("\u5339\u914D\u79CD\u7C7B\u3001\u539F\u7236\u548C\u6B63\u91CF\u7F3A\u5931");
    const statement = v.statements.find((s) => s.id === m2.statementId), line = v.data.lines.find((l) => l.id === m2.lineId), control = statement && v.controls.find((c) => c.liability_root_id === statement.liability_root_id), basis = control && v.bases.find((b) => b.id === control.current_basis_id), original = m2.kind === "allocate" ? null : v.data.payrollAllocations.find((a) => a.id === m2.originalAllocationId);
    if (!statement || !line || !control || !basis || statement.tenant_id !== p.tenant_id || statement.legal_entity_id !== p.legal_entity_id || line.payment_id !== p.id || line.employee_id !== statement.employee_id || statement.currency_code !== p.currency_code) throw Error("\u5F53\u524D\u5177\u540D\u540C\u5E01\u6765\u6E90/\u5458\u5DE5/\u6CD5\u4EBA/\u7A33\u5B9A\u884C\u4E0D\u7B26\uFF1B\u5176\u5B83\u8F6C\u6362\u987B\u5B9E\u9645\u5177\u540D\u6765\u6E90");
    if (m2.kind === "allocate" ? p.direction !== "outgoing" || basis.primary_statement_id !== statement.id : !original || original.allocation_kind !== "allocate" || original.statement_id !== statement.id || original.liability_root_id !== control.liability_root_id || original.employee_id !== line.employee_id || m2.kind === "reverse" && (p.id !== original.payment_id || line.id !== original.payment_counterparty_line_id) || m2.kind === "refund" && (p.direction !== "incoming" || p.id === original.payment_id)) throw Error("\u539F\u6B3E\u65B9\u5411/\u539F\u5206\u914D/\u539Fstatement\u5F3A\u7236\u4E0D\u7B26");
    const unique = canonical([m2.kind, line.id, statement.id, original?.id ?? null]);
    if (duplicate.has(unique)) throw Error("\u672C\u6B21\u539F\u5339\u914D\u91CD\u590D");
    duplicate.add(unique);
    return { ...copy9(m2), amount: amount(decimal(m2.amount)), employeeId: statement.employee_id, liabilityRootId: control.liability_root_id, liabilityPeriodId: statement.liability_period_id, controlId: control.id, controlVersion: control.row_version, currentBasisId: basis.id };
  });
  return freeze({ paymentId: p.id, businessDate: input.businessDate, reason: input.reason, matches });
}
function preview2(v, intent) {
  const p = v.data.payments.find((p2) => p2.id === intent.paymentId), rows = intent.matches.map((m2, i) => ({ ...copy9(v.data.payrollAllocations[0]), id: "19500000-0000-4000-8000-" + String(5e3 + i).padStart(12, "0"), statement_id: m2.statementId, employee_id: m2.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_counterparty_line_id: m2.lineId, payroll_currency_code: p.currency_code, payment_currency_code: p.currency_code, payroll_amount: m2.amount, payment_amount: m2.amount, allocation_kind: m2.kind, original_allocation_id: m2.originalAllocationId ?? null, liability_basis_id: m2.currentBasisId, liability_root_id: m2.liabilityRootId, liability_period_id: m2.liabilityPeriodId })), prospective = { ...copy9(v.data), payrollAllocations: [...copy9(v.data.payrollAllocations), ...rows] }, before = collectReconciliationBudgetContent(v.data, p.id), after = collectReconciliationBudgetContent(prospective, p.id);
  if (after.payment.remainingAmount === null || decimal(after.payment.remainingAmount) < 0n) throw Error("\u540C\u539F\u6B3E\u5B8C\u6574\u7528\u9014\u9884\u7B97\u4E0D\u8DB3\u6216\u672A\u77E5");
  for (const m2 of intent.matches) {
    const line = before.recipients.find((l) => l.lineId === m2.lineId), lineAfter = after.recipients.find((l) => l.lineId === m2.lineId);
    if (!line || line.state !== "confirmed" || line.remainingAmount === null || !lineAfter || lineAfter.remainingAmount === null || decimal(lineAfter.remainingAmount) < 0n) throw Error("\u7A33\u5B9A\u5458\u5DE5\u884C\u987B\u5DF2\u8BC1\u3001\u5F53\u524D\u660E\u786E\u4E14\u4E0D\u80FD\u8D85\u914D");
    const control = v.controls.find((c) => c.id === m2.controlId), basis = v.bases.find((b) => b.id === control.current_basis_id), scope = { tenant_id: control.tenant_id, employee_id: control.employee_id, legal_entity_id: control.legal_entity_id, liability_root_id: control.liability_root_id, liability_period_id: control.liability_period_id, currency_code: control.currency_code }, paid = payrollLiabilityPaid(scope, prospective.payrollAllocations);
    if (m2.kind === "allocate" && decimal(paid.netPaid) > decimal(basis.liability_amount)) throw Error("\u5B9E\u9645\u5DE5\u8D44\u8D23\u4EFB\u5269\u4F59\u4E0D\u8DB3\uFF0C\u4E0D\u6309\u94F6\u884C\u6B3E\u989D\u591A\u6E05\u507F");
  }
  return freeze({ paymentBefore: before, projectedPaymentAfter: after, simulationOnly: true });
}
async function submitReconciliationReview2(input, intentInput) {
  const captured = freeze(copy9({ input, intentInput })), { s, v } = frame3(captured.input);
  live2(s, v);
  const author = actor2(s, v, "author");
  if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u6E05\u507F\u5C01\u5B58\u4E2D\u6216\u539F\u952E\u672A\u77E5");
  v.inFlight = true;
  try {
    const intent = normalizeIntent2(v, captured.intentInput), calculation = preview2(v, intent), stamp = dataStamp2(v), docs = reconciliationCaseDocumentStore2(v.documents.documents), intentRef = await docs.add("intent", { profileCode: reconciliationProfile2, ...reconciliationIdentity, author: copy9(author), intent, calculation, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion });
    live2(s, v);
    v.proposal = { author: copy9(author), intent, calculation, intentRef, dataStamp: stamp };
    v.validated = null;
    v.approval = null;
    v.documents = docs;
    v.history.push({ kind: "proposed", intentRef });
    return save2(next2(s, "proposed"), v);
  } finally {
    v.inFlight = false;
  }
}
async function validateReconciliationReview2(input, reason) {
  const { s, v } = frame3(input);
  live2(s, v);
  const reviewer = actor2(s, v, "validator");
  note2(reason);
  assertDraft2(v);
  if (s.stage !== "proposed" || v.inFlight || reviewer.naturalPersonId === v.proposal.author.naturalPersonId) throw Error("\u987B\u53E6\u4E00\u81EA\u7136\u4EBA\u9010\u9879\u6838\u6E90\uFF0C\u4E0D\u80FD\u81EA\u6821");
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore2(v.documents.documents), proposal = copy9(v.proposal), stamp = proposal.dataStamp, calculation = preview2(v, proposal.intent), key = uid6().replaceAll("-", ""), approvalId = uid6(), now = (/* @__PURE__ */ new Date()).toISOString(), p = v.data.payments.find((p2) => p2.id === proposal.intent.paymentId), subject = v.paymentSubjects.find((s2) => s2.object_id === p.id), valuation = v.data.valuations.find((x) => x.payment_id === p.id), put = async (role, body) => {
      const ref = await docs.add(role, body);
      live2(s, v);
      if (dataStamp2(v) !== stamp) throw Error("\u6838\u9A8C\u671F\u95F4\u5B8C\u6574\u9884\u7B97\u6765\u6E90\u5DF2\u53D8");
      return ref;
    };
    const sourceFrame = await put("source_frame", { profileCode: reconciliationProfile2, ...reconciliationIdentity, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, originReader: v.originReader, origin: v.origin, initialSourceScope: v.source.scope, initialCashSourceScope: v.data.cashInitialSourceScope, initialSourceMeaning: "separate_bank_and_cash_declared_initial_sets", actualCurrentData: v.data, actualCompletedReceipts: v.completedReceipts, actualCompletedSnapshotRefs: v.completedSnapshots, postingPeriod: v.postingPeriod, controls: v.controls, bases: v.bases, statements: v.statements, formalProducerIssued: false }), budgetRef = await put("payment_budget", { profileCode: reconciliationProfile2, sourceFrame, actualSharedBudget: calculation.paymentBefore, sourceCompletenessForNative139Established: false });
    const scopeReview = await put("scope_review", { profileCode: reconciliationProfile2, intentRef: proposal.intentRef, sourceFrame, budgetRef, reviewer: copy9(reviewer), reason, matchedEmployeeIds: proposal.intent.matches.map((m2) => m2.employeeId), matchedStableLineIds: proposal.intent.matches.map((m2) => m2.lineId), sourceScopeReviewOnly: true, newCommandApproved: false });
    const states = [], matches = [];
    for (const m2 of proposal.intent.matches) {
      const control = v.controls.find((c) => c.id === m2.controlId), basis = v.bases.find((b) => b.id === m2.currentBasisId), line = v.data.lines.find((l) => l.id === m2.lineId);
      let paymentEvidence;
      states.push(await put("liability_state", { profileCode: reconciliationProfile2, sourceFrame, control, basis, allOriginalAllocations: v.data.payrollAllocations.filter((a) => a.liability_root_id === m2.liabilityRootId) }));
      const conversion = await put("conversion", { profileCode: reconciliationProfile2, paymentId: p.id, statementId: m2.statementId, payrollCurrencyCode: p.currency_code, paymentCurrencyCode: p.currency_code, payrollAmount: m2.amount, paymentAmount: m2.amount, kind: "same_currency", scopeReview, bookFxAsserted: false });
      if (p.method === "cash") {
        const entry = v.data.cashReceipts.find((e) => e.paymentId === p.id);
        if (!entry || line.evidence_kind !== "cash_receipt" || line.bank_event_id !== null || line.source_document_revision_id !== entry.source.documentRevisionId) throw Error("\u73B0\u91D1\u5339\u914D\u987B\u5B9E\u9645\u539F\u6536\u636E\u53CA\u7A33\u5B9A\u5458\u5DE5\u884C");
        paymentEvidence = copy9(entry.paymentEvidence);
      } else if (p.method === "bank") {
        const bank = v.data.bankEvents.find((e) => e.id === line.bank_event_id);
        if (!bank) throw Error("\u94F6\u884C\u5339\u914D\u7F3A\u771F\u5B9E\u4E8B\u4EF6");
        const bankStatement = { documentRevisionId: bank.source_document_revision_id, schemaRevisionId: bank.source_schema_revision_id, digest: bank.source_digest }, beneficiary = { documentRevisionId: line.source_document_revision_id, schemaRevisionId: line.source_schema_revision_id, digest: line.source_digest }, bankRowKeyDigest = await digest({ eventKey: p.source_event_key, lineKey: line.source_line_key });
        live2(s, v);
        paymentEvidence = { kind: "bank_statement", bankEvent: { kind: "existing_event", eventId: bank.id, evidence: bankStatement }, bankStatement, bankRowKeyDigest, beneficiaryProof: beneficiary };
      } else throw Error("\u672C\u5177\u540D\u540E\u7EE7\u5C1A\u672A\u6709\u7968\u636E\u6216\u5176\u4ED6method\u6E05\u507Fcodec");
      const sourceEventKey = "local-match1:" + await digest({ namespace: p.source_namespace, event: p.source_event_key, line: line.source_line_key, root: m2.liabilityRootId, controlVersion: m2.controlVersion, kind: m2.kind, originalAllocationId: m2.originalAllocationId ?? null });
      live2(s, v);
      const match = { kind: m2.kind, target: { statementId: m2.statementId, employeeId: m2.employeeId, liabilityRootId: m2.liabilityRootId, liabilityPeriodId: m2.liabilityPeriodId, control: { id: m2.controlId, expectedVersion: m2.controlVersion }, currentBasisId: m2.currentBasisId }, conversion: { kind: "same_currency", payrollCurrencyCode: p.currency_code, paymentCurrencyCode: p.currency_code, payrollAmount: m2.amount, paymentAmount: m2.amount, conversion }, paymentEvidence, sourceEventKey };
      if (m2.originalAllocationId) {
        match.originalAllocationId = m2.originalAllocationId;
        match.originalAllocationDigest = await digest(v.data.payrollAllocations.find((a) => a.id === m2.originalAllocationId));
        live2(s, v);
      }
      matches.push(match);
    }
    const reconciliationSource = await put("reconciliation_source", { paymentId: p.id, paymentBudget: budgetRef, liabilityStates: states, liabilityStateChunks: [], matches, bankOrCashSource: p.method === "cash" ? v.data.cashReceipts.find((e) => e.paymentId === p.id).source : sourceFrame, scopeApproval: scopeReview, completeness: "complete" }), partySource = await put("party_source", { profileCode: reconciliationProfile2, sourceFrame, payment: p, valuation, actualSelectedLines: v.data.lines.filter((l) => proposal.intent.matches.some((m2) => m2.lineId === l.id)), sourceUsedIsNative139: false }), partyAdmission = await put("party_admission", { profileCode: reconciliationProfile2, partySource, sourceFrame, scopeReview, actualSharedBudget: calculation.paymentBefore, initializerCodecVerifiedByPrivateOwner: true, nativeExecutionAuthorized: false, localAdmissionPolicy: "qualified_private_source_then_current_independent_approval", formalIssuerIssued: false }), recipientPlan = await put("recipient_plan", { profileCode: reconciliationProfile2, commandCode: reconciliationIdentity.commandCode, decision: "use_existing_lines", entries: matches.map((m2, i) => ({ sourceEventKey: m2.sourceEventKey, lineId: proposal.intent.matches[i].lineId, currentRevisionId: v.data.lines.find((l) => l.id === proposal.intent.matches[i].lineId).current_revision_id })), scopeReview, bankCommandIssued: false, nativeExecutionAuthorized: false, localAdmissionPolicy: "existing_confirmed_lines_under_private_owner" }), cohortGuard = await put("cohort_guard", { profileCode: reconciliationProfile2, sourceFrame, partySource, partyAdmission, recipientPlan, actualPaymentId: p.id, actualEmployeeIds: proposal.intent.matches.map((m2) => m2.employeeId), sourceScopeReview: scopeReview, formalIssuerIssued: false });
    const sourceWatermarkDigest = await digest({ sourceFrame, partySource, partyAdmission, recipientPlan, cohortGuard, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion });
    live2(s, v);
    const business = { schemaVersion: "u21-payment-identity.design.2.native464", idempotencyKey: key, businessDate: proposal.intent.businessDate, reason: proposal.intent.reason, approvalRef: approvalId, dependencySnapshotId: sourceFrame.documentRevisionId, subjectId: subject.id, payload: { payment: { id: p.id, expectedVersion: p.row_version }, paymentValuationSnapshotId: valuation.id, legalEntityId: p.legal_entity_id, policyRevisionId: v.source.policyRevisionId, reconciliationSource, sourceWatermarkDigest }, partySource: clearingContentReference(partySource), partyAdmission: clearingContentReference(partyAdmission), recipientPlan: clearingContentReference(recipientPlan), cohortGuard: clearingContentReference(cohortGuard) }, requestDigest = await digest(business);
    live2(s, v);
    const approvalInstance = { id: approvalId, tenant_id: p.tenant_id, created_at: now, updated_at: now, row_version: "1", requester_id: proposal.author.id, workflow_code: "LOCAL-PAYROLL-CLEARING-THREE", workflow_version: 1, status: "pending", route_rule_revision_id: null, command_code: reconciliationIdentity.commandCode, payload_digest: requestDigest, dependency_digest: sourceWatermarkDigest, subject_id: subject.id };
    assertReconciliationLocalRow("approval_instance", approvalInstance);
    const validated = { business, requestDigest, approvalInstance, sourceFrame, scopeReview, reviewer: copy9(reviewer), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, dataStamp: stamp };
    live2(s, v);
    assertDraft2(v);
    v.validated = freeze(copy9(validated));
    v.approval = null;
    v.documents = docs;
    v.history.push({ kind: "source_validated", scopeReview });
    return save2(next2(s, "validated"), v);
  } finally {
    v.inFlight = false;
  }
}
async function approveReconciliationReview2(input, reason) {
  const { s, v } = frame3(input);
  live2(s, v);
  const approver = actor2(s, v, "approver");
  note2(reason);
  assertDraft2(v);
  if (s.stage !== "validated" || !v.validated || v.inFlight || (/* @__PURE__ */ new Set([v.proposal.author.naturalPersonId, v.validated.reviewer.naturalPersonId, approver.naturalPersonId])).size !== 3) throw Error("\u672C\u6B21\u987B\u7B2C\u4E09\u81EA\u7136\u4EBA\u6279\u51C6\uFF0C\u4E0D\u501F\u539F\u5DE5\u8D44\u53D1\u5E03\u6279\u51C6");
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore2(v.documents.documents), validated = copy9(v.validated), requestDigest = await digest(validated.business);
    live2(s, v);
    if (requestDigest !== validated.requestDigest || validated.dataStamp !== dataStamp2(v)) throw Error("\u5B8C\u6574\u8BF7\u6C42\u6216\u9884\u7B97\u4E0E\u72EC\u7ACB\u6838\u9A8C\u4E0D\u7B26");
    const approvalInstance = { ...copy9(validated.approvalInstance), status: "approved", row_version: "2", updated_at: (/* @__PURE__ */ new Date()).toISOString() }, approvalBinding = await docs.add("approval_binding", { profileCode: reconciliationProfile2, ...reconciliationIdentity, approvalInstance, requestDigest, business: validated.business, intentRef: v.proposal.intentRef, scopeReview: validated.scopeReview, sourceFrame: validated.sourceFrame, threeIndependentPeople: [v.proposal.author, v.validated.reviewer, copy9(approver)], reason, newClearingEffectIssued: false });
    live2(s, v);
    assertDraft2(v);
    v.approval = freeze({ approvalInstance, approvalBinding, approver: copy9(approver) });
    v.documents = docs;
    v.history.push({ kind: "command_approved", approvalBinding });
    return save2(next2(s, "approved"), v);
  } finally {
    v.inFlight = false;
  }
}
function reconciliationView2(input) {
  const { s, v } = frame3(input);
  try {
    access3(s);
  } catch {
    return freeze({ kind: "restricted", notice: "\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u804C\u8D23\u4E0D\u542B\u5185\u90E8\u6E05\u507F", caseId: s.caseId });
  }
  let observation = "unread";
  if (s.permissions.sourceRead) try {
    const current = checkReconciliationPublicationOrigin(v.token, v.getPublication(), v.getWage());
    frame3(s);
    observation = canonical(current.reader) === canonical(v.originReader) ? "current" : "stale";
  } catch {
    observation = "stale";
  }
  frame3(s);
  access3(s);
  if (!s.permissions.sourceRead || observation !== "current" || s.attempts.some((a) => a.status === "unknown")) return freeze({ kind: "readable", stage: s.stage, actorId: s.actorId, accounts: copy9(v.source.accounts), sourceObservation: observation, write: s.permissions.write, sourceRead: s.permissions.sourceRead, sourceReadable: false, payments: [], allocations: [], lineRevisions: [], budgets: [], handoffs: [], controls: [], statements: [], bases: [], recipientLines: [], proposal: null, validated: null, approval: null, history: [], attempts: copy9(s.attempts), documentCount: s.attempts.some((a) => a.status === "unknown") ? null : v.documents.documents.length, clearingEffectIssued: s.attempts.some((a) => a.status === "recorded"), nativeSourceUsedGatesPassed: false });
  return freeze({ kind: "readable", profileCode: reconciliationProfile2, stage: s.stage, actorId: s.actorId, accounts: copy9(v.source.accounts), sourceObservation: observation, write: s.permissions.write, sourceRead: s.permissions.sourceRead, sourceReadable: true, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, activeIntentRef: copy9(v.proposal?.intentRef ?? null), payments: copy9(v.data.payments), allocations: copy9(v.data.payrollAllocations), lineRevisions: copy9(v.data.revisions), budgets: v.data.payments.map((p) => collectReconciliationBudgetContent(v.data, p.id)), handoffs: copy9(v.handoffs), controls: copy9(v.controls), statements: copy9(v.statements), bases: copy9(v.bases), recipientLines: copy9(v.data.lines), proposal: v.proposal ? { intent: copy9(v.proposal.intent), calculation: copy9(v.proposal.calculation) } : null, validated: v.validated ? { business: copy9(v.validated.business), requestDigest: v.validated.requestDigest, approvalStatus: v.approval ? "approved" : "pending" } : null, approval: v.approval ? copy9(v.approval) : null, history: copy9(v.history), attempts: copy9(s.attempts), documentCount: v.documents.documents.length, clearingEffectIssued: s.attempts.some((a) => a.status === "recorded"), nativeSourceUsedGatesPassed: false });
}
function reconciliationSourceOriginal2(input) {
  const { s, v } = frame3(input);
  live2(s, v, false);
  if (s.attempts.some((a) => a.status === "unknown")) throw Error("\u539F\u952E\u672A\u77E5\uFF0C\u5148\u67E5\u56DE\u6267\uFF0C\u4E0D\u4ECE\u5F53\u524D\u660E\u7EC6\u731C\u7ED3\u679C");
  return freeze({ currentOriginReader: copy9(v.originReader), currentPostingPeriod: copy9(v.postingPeriod), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, origin: copy9(v.origin), source: copy9(v.source), currentData: copy9(v.data), controls: copy9(v.controls), paymentSubjects: copy9(v.paymentSubjects), proposal: copy9(v.proposal), validated: copy9(v.validated), approval: copy9(v.approval), documents: copy9(v.documents.documents), handoffs: copy9(v.handoffs), completedReceiptRows: copy9(v.completedReceipts), completedSnapshotRefs: copy9(v.completedSnapshots), outbox: copy9(v.outbox), clearingEffectIssued: s.attempts.some((a) => a.status === "recorded") });
}
async function executeReconciliation2(input, options = {}) {
  const captured = freeze(copy9({ input, options })), { s, v } = frame3(captured.input), o = captured.options;
  access3(s);
  if (Object.keys(o).some((k) => !["loseResponse", "commit", "failAt"].includes(k)) || o.loseResponse !== void 0 && typeof o.loseResponse !== "boolean" || o.commit !== void 0 && typeof o.commit !== "boolean" || o.failAt !== void 0 && !["allocation", "control", "budget", "trace", "receipt", null].includes(o.failAt)) throw Error("\u672A\u77E5\u672C\u5730\u4E8B\u52A1\u9009\u9879");
  if (v.validated && s.attempts.some((a) => a.key === v.validated.business.idempotencyKey && a.status === "recorded")) return save2(s, v);
  live2(s, v);
  const author = actor2(s, v, "author");
  assertDraft2(v);
  if (v.inFlight || s.stage !== "approved" || !v.validated || !v.approval || author.id !== v.proposal.author.id || s.attempts.some((a) => a.status === "unknown")) throw Error("\u987B\u672C\u6B21\u5DF2\u6279\u51C6\u8BF7\u6C42\u7531\u539F\u7ECF\u529E\u767B\u8BB0\uFF1B\u672A\u77E5\u53EA\u67E5\u539F\u952E");
  v.inFlight = true;
  try {
    const context = { caseId: s.caseId, author: copy9(author), validated: copy9(v.validated), approval: copy9(v.approval), intent: copy9(v.proposal.intent), source: copy9(v.source), data: copy9(v.data), controls: copy9(v.controls), bases: copy9(v.bases), statements: copy9(v.statements), originReader: copy9(v.originReader), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, publishedRun: copy9(v.origin.initialLedgerAtPublication.run), documents: copy9(v.documents.documents) }, key = context.validated.business.idempotencyKey, nextViewId = uid6(), guard = () => {
      live2(s, v);
      assertDraft2(v);
      if (v.validated.requestDigest !== context.validated.requestDigest || v.approval.approvalBinding.digest !== context.approval.approvalBinding.digest) throw Error("\u672C\u6B21\u72EC\u7ACB\u6279\u51C6\u5DF2\u53D8");
    };
    preview2(v, v.proposal.intent);
    const staged = await constructReconciliationEffect2(context, guard, { failAt: o.failAt ?? null });
    guard();
    await verifyReconciliationEffectContent2(staged);
    guard();
    const committed = o.commit !== false, status = o.loseResponse || !committed ? "unknown" : "recorded", effect = committed ? staged : null, attempt = { key, requestDigest: staged.requestDigest, status, receiptId: status === "recorded" ? staged.receipt.receiptId : null, result: status === "recorded" ? copy9(staged.response) : null, responseDigest: status === "recorded" ? staged.responseDigest : null, presentation: status === "recorded" ? copy9(staged.presentation) : null };
    const originals = new Map(v.originals);
    originals.set(key, freeze({ business: copy9(staged.business), requestDigest: staged.requestDigest, approvalBinding: copy9(context.approval.approvalBinding), effect, journalOutcome: committed ? "committed" : "not_committed" }));
    const nextLedger = effect ? { data: copy9(effect.dataAfter), controls: copy9(effect.controlsAfter), documents: reconciliationCaseDocumentStore2(effect.documents), receipts: [...v.completedReceipts, copy9(effect.receiptRow)], snapshots: [...v.completedSnapshots, copy9(effect.snapshotRef)], outbox: [...v.outbox, copy9(effect.objects.outbox_event)], budgetVersion: step2(v.budgetVersion) } : null;
    const out = next2(s, status);
    out.attempts.push(attempt);
    const publicState = freeze(copy9(out)), head = canonical(publicState), history = [...v.history, { kind: status, key }];
    guard();
    v.originals = originals;
    if (nextLedger) {
      v.data = nextLedger.data;
      v.controls = nextLedger.controls;
      v.documents = nextLedger.documents;
      v.completedReceipts = nextLedger.receipts;
      v.completedSnapshots = nextLedger.snapshots;
      v.outbox = nextLedger.outbox;
      v.budgetVersion = nextLedger.budgetVersion;
      v.sourceViewId = nextViewId;
    }
    v.history = history;
    v.head = head;
    return publicState;
  } finally {
    v.inFlight = false;
  }
}
function lookupReconciliation2(input, key) {
  const { s, v } = frame3(input);
  access3(s);
  if (v.inFlight) throw Error("\u6E05\u507F\u4E8B\u52A1\u5C01\u5B58\u4E2D");
  const original = v.originals.get(key), index = s.attempts.findIndex((a2) => a2.key === key);
  if (!original || index < 0 || s.attempts[index].requestDigest !== original.requestDigest) throw Error("\u987B\u540C\u6E05\u507F\u8EAB\u4EFD\u4E0E\u539F\u952E\uFF0C\u4E0D\u731C\u5176\u5B83\u4EFB\u52A1");
  if (s.attempts[index].status !== "unknown") return save2(s, v);
  const out = next2(s, original.journalOutcome === "committed" ? "recorded" : "not_found"), a = out.attempts[index];
  if (original.effect) {
    a.status = "recorded";
    a.receiptId = original.effect.receipt.receiptId;
    a.result = copy9(original.effect.response);
    a.responseDigest = original.effect.responseDigest;
    a.presentation = copy9(original.effect.presentation);
  } else {
    a.status = "not_found";
    a.confirmation = "LOCAL_journal_definitively_not_committed";
  }
  v.history.push({ kind: "original_key_checked", key, status: a.status });
  return save2(out, v);
}
function reconciliationOriginal2(input, key, includeSources = false) {
  const { s, v } = frame3(input);
  access3(s);
  if (includeSources) live2(s, v, false);
  const a = s.attempts.find((a2) => a2.key === key), o = v.originals.get(key);
  if (!a || !o) throw Error("\u65E0\u6B64\u6E05\u507F\u539F\u952E");
  const effect = a.status === "recorded" && o.effect ? includeSources ? copy9(o.effect) : { response: copy9(o.effect.response), responseDigest: o.effect.responseDigest, presentation: copy9(o.effect.presentation), receiptRow: copy9(o.effect.receiptRow), snapshotId: o.effect.snapshotBody.id, actualChangedObjects: copy9(o.effect.actualChangedObjects) } : null;
  return freeze({ attempt: copy9(a), business: copy9(o.business), requestDigest: o.requestDigest, approvalBinding: copy9(o.approvalBinding), effect });
}
async function takeReconciliationHandoff2(input) {
  const { s, v } = frame3(input);
  live2(s, v);
  assertDraft2(v);
  const expected = { proposed: "validator", validated: "approver", approved: "author" }[s.stage];
  if (!expected || v.inFlight) throw Error("\u5F53\u524D\u6CA1\u6709\u53EF\u63A5\u6536\u7684\u672C\u6B21\u529E\u7406\u8D44\u6599");
  const receiver = actor2(s, v, expected), scopeKey = canonical([s.stage, v.proposal.intentRef, v.sourceViewId, v.budgetVersion, receiver.id]);
  if (v.handoffs.some((h) => h.scopeKey === scopeKey)) return save2(s, v);
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore2(v.documents.documents), body = { profileCode: reconciliationProfile2, caseId: s.caseId, kind: "local_task_material_received", stage: s.stage, scopeKey, intentRef: v.proposal.intentRef, requestDigest: v.validated?.requestDigest ?? null, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, receiver: copy9(receiver), receivedAt: (/* @__PURE__ */ new Date()).toISOString(), doesNotApproveOrExecute: true, formalTaskIssuerIssued: false }, ref = await docs.add("task_handoff", body);
    live2(s, v);
    assertDraft2(v);
    v.documents = docs;
    v.handoffs.push(freeze({ ...body, reference: ref }));
    v.history.push({ kind: "materials_received", reference: ref, receiverId: receiver.id });
    return save2(next2(s), v);
  } finally {
    v.inFlight = false;
  }
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/ReconciliationExtendedPanel.jsx
var stageNames2 = { idle: "\u786E\u8BA4\u6765\u6E90\u5E76\u586B\u5199\u672C\u6B21\u6838\u5B9E", proposed: "\u5F85\u72EC\u7ACB\u6821\u9A8C\u4EBA\u63A5\u624B", validated: "\u72EC\u7ACB\u6821\u9A8C\u5B8C\u6210\uFF0C\u5F85\u7B2C\u4E09\u4EBA\u6279\u51C6", approved: "\u672C\u6B21\u5DF2\u6279\u51C6\uFF0C\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0", unknown: "\u7ED3\u679C\u5F85\u6838\u5B9E\uFF1A\u5148\u67E5\u539F\u952E", recorded: "\u672C\u5730\u6838\u5B9E\u5DF2\u4FDD\u5B58", not_found: "\u539F\u952E\u660E\u786E\u672A\u767B\u8BB0\uFF1A\u91CD\u65B0\u6838\u5BF9\u540E\u63D0\u8BF7" };
var modes2 = [["web", "Web\u534F\u540C"], ["desktop", "\u4E13\u4E1A\u684C\u9762"], ["mobile", "\u79FB\u52A8\u63A5\u8D23\u4E0E\u5BA1\u6838"], ["touch", "\u5171\u4EAB\u89E6\u6478\u63A5\u7EED"], ["management", "\u7ECF\u8425\u7BA1\u7406\u8303\u56F4"], ["device", "\u8BBE\u5907\u4E0E\u540C\u6B65\u8FB9\u754C"]];
var zero2 = 0n;
function ReconciliationExtendedPanel({ getWage, getPublication, onReturnPublication, onBusyChange, getCurrent }) {
  const [s, setNative] = useWorkspaceState("hr03-reconciliation-extended-native.1", () => null), [form, setForm] = useWorkspaceState("hr03-reconciliation-extended-form.1." + (s?.caseId ?? "unclaimed"), () => ({ kind: "allocate", paymentId: "", originalId: "", businessDate: "2026-10-28", reason: "", selected: [], amounts: {}, unwindAmount: "" })), [notes, setNotes] = useWorkspaceState("hr03-reconciliation-extended-role-notes.1." + (s?.caseId ?? "unclaimed"), () => ({})), [mode, setMode] = useWorkspaceState("hr03-reconciliation-extended-mode.1." + (s?.caseId ?? "unclaimed"), () => "web");
  const { commit, late, setLate } = usePresentationCommit("hr03-reconciliation-extended-native.1", s, setNative, getCurrent);
  const [busy, setBusy] = useState(false), [notice, setNotice] = useState(""), [full, setFull] = useState(null), [record, setRecord] = useState(null), [lose, setLose] = useState(true), [reviewed, setReviewed] = useState(false), status = useRef(null);
  let view = null, unavailable = "";
  if (s) try {
    view = reconciliationView2(s);
  } catch (e) {
    unavailable = e.message;
  }
  const readable = view?.kind === "readable", source = readable && view.sourceReadable, actor4 = view?.accounts?.find((a) => a.id === s?.actorId), unknown = s?.attempts.some((a) => a.status === "unknown"), stage = unknown ? "unknown" : view?.stage, compact = mode === "mobile", restrictedMode = ["touch", "management", "device"].includes(mode);
  useLayoutEffect(() => {
    if (notice) status.current?.focus();
  }, [notice]);
  async function act(fn, message) {
    if (typeof getCurrent !== "function") {
      setNotice("\u5F53\u524D\u4F1A\u8BDD\u4FDD\u5B58\u63A5\u53E3\u672A\u63A5\u9F50\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\uFF0C\u6682\u4E0D\u529E\u7406\u3002");
      return;
    }
    if (getCurrent() !== s) {
      setNotice("\u5F53\u524D\u4EFB\u52A1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u4EFB\u52A1\u540E\u518D\u529E\u7406\u3002");
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setNotice("");
    setFull(null);
    setRecord(null);
    try {
      const next4 = await fn();
      const adopted = commit(next4);
      setReviewed(false);
      setNotice(adopted ? message : "\u539F\u4EFB\u52A1\u72B6\u6001\u5DF2\u4FDD\u7559\uFF0C\u5F53\u524D\u65B0\u4EFB\u52A1\u672A\u56DE\u9000\uFF1B\u6309\u539F\u952E\u6838\u5BF9\uFF0C\u4E0D\u91CD\u590D\u767B\u8BB0\u3002");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  const change = (action, value) => act(() => transitionReconciliationCase2(s, action, value), "\u5DF2\u66F4\u65B0\u5F53\u524D\u4F1A\u8BDD\u6761\u4EF6\u3002\u5DF2\u6210\u7ACB\u7684\u6E05\u507F\u8BB0\u5F55\u4FDD\u6301\u539F\u4EF6\uFF0C\u672C\u6B21\u51C6\u5907\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u6838\u5BF9\u3002");
  const employeeIds = source ? [...new Set(view.controls.map((c) => c.employee_id))] : [], employee = (id2) => "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(id2)] ?? String(employeeIds.indexOf(id2) + 1));
  const budget = (id2) => view?.budgets?.find((b) => b.payment.paymentId === id2), paymentLabel = (p2) => `${p2.counterparty_kind === "payroll_batch" ? "\u6574\u6279" : employee(p2.employee_id)}${p2.method === "cash" ? "\u73B0\u91D1" : "\u94F6\u884C"}${p2.direction === "incoming" ? "\u6536\u5165" : "\u652F\u51FA"} ${p2.amount} ${p2.currency_code}`;
  const originalLabel = (a) => `\u5F52\u5C5E\u8BB0\u5F55${view.allocations.filter((r) => r.allocation_kind === "allocate").findIndex((r) => r.id === a.id) + 1} \xB7 ${paymentLabel(view.payments.find((p2) => p2.id === a.payment_id))} \xB7 \u539F\u5339\u914D ${a.payment_amount} ${a.payment_currency_code} \u2192 \u5DE5\u8D44 ${a.payroll_amount} ${a.payroll_currency_code}`;
  const originals = source ? view.allocations.filter((a) => a.allocation_kind === "allocate") : [], original = originals.find((a) => a.id === form.originalId) ?? originals[0], candidates = source ? view.payments.filter((p2) => form.kind === "refund" ? p2.direction === "incoming" && p2.employee_id === original?.employee_id : form.kind === "reverse" ? p2.id === original?.payment_id : p2.direction === "outgoing") : [], p = candidates.find((p2) => p2.id === form.paymentId) ?? candidates.find((p2) => decimal(budget(p2.id)?.payment.remainingAmount ?? "0") > zero2) ?? candidates[0];
  const selectedLines = source && p ? view.recipientLines.filter((l) => l.payment_id === p.id && (form.kind === "allocate" || l.employee_id === original?.employee_id)) : [];
  const controlFor = (id2) => view.controls.find((c) => c.employee_id === id2), basisFor = (id2) => view.bases.find((b) => b.id === controlFor(id2)?.current_basis_id);
  function remaining(id2) {
    const c = controlFor(id2), basis = basisFor(id2);
    if (!c || !basis) return null;
    const paid = payrollLiabilityPaid({ tenant_id: c.tenant_id, employee_id: c.employee_id, legal_entity_id: c.legal_entity_id, liability_root_id: c.liability_root_id, liability_period_id: c.liability_period_id, currency_code: c.currency_code }, view.allocations);
    return amount(decimal(basis.liability_amount) - decimal(paid.netPaid));
  }
  function buildIntent() {
    if (!p) throw Error("\u7F3A\u672C\u6B21\u771F\u5B9E\u539F\u6B3E\u8D44\u6599\uFF0C\u5148\u6838\u8D44\u91D1\u6765\u6E90\u3002");
    const matches = form.kind === "allocate" ? selectedLines.filter((l) => form.selected.includes(l.employee_id)).map((l) => ({ kind: "allocate", statementId: basisFor(l.employee_id).primary_statement_id, lineId: l.id, amount: form.amounts[l.employee_id] ?? "" })) : [{ kind: form.kind, statementId: original.statement_id, lineId: form.kind === "reverse" ? original.payment_counterparty_line_id : selectedLines[0]?.id, amount: form.unwindAmount, originalAllocationId: original.id }];
    return { paymentId: p.id, businessDate: form.businessDate, reason: form.reason, matches };
  }
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  function chooseMode(value) {
    setFull(null);
    setRecord(null);
    setMode(value);
    if (value === "touch" && s && s.purpose === "payroll") change("purpose", "shared");
  }
  const canReadResult = readable && !restrictedMode, canWork = source && view.write && s?.online && !unknown && !restrictedMode;
  const expected = { proposed: "validator", validated: "approver", approved: "author" }[stage];
  const receivedHere = source && view.handoffs.some((h) => h.stage === stage && h.receiver.id === s.actorId && h.intentRef.digest === view.activeIntentRef?.digest && h.sourceViewId === view.sourceViewId);
  const resultItems = readable ? view.attempts ?? [] : [];
  function inspect(key, withSources) {
    try {
      setRecord({ ownerDTO: s, withSources, body: reconciliationOriginal2(s, key, withSources) });
      setFull(null);
    } catch (e) {
      setNotice(e.message);
    }
  }
  function download(key) {
    try {
      const item = reconciliationOriginal2(s, key, false);
      if (!item.effect) throw Error("\u539F\u56DE\u6267\u5C1A\u672A\u786E\u8BA4\uFF0C\u4E0D\u4E0B\u8F7D\u5047\u6210\u529F\u7ED3\u679C\u3002");
      const url = URL.createObjectURL(new Blob([JSON.stringify(item, null, 2)], { type: "application/json" })), a = document.createElement("a");
      a.href = url;
      a.download = "\u5DE5\u8D44\u539F\u6B3E\u6838\u5B9E-" + key + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (e) {
      setNotice(e.message);
    }
  }
  return /* @__PURE__ */ fake_default.createElement("section", { className: "reconciliation-case mode-" + mode, "aria-label": "\u539F\u6B3E\u4E0E\u5DE5\u8D44\u6E05\u507F\u6838\u5B9E" }, /* @__PURE__ */ fake_default.createElement("header", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("p", null, "HR-03 \xB7 \u539F\u6B3E\u4E0E\u73B0\u91D1\u7B7E\u6536\u7684\u5177\u540D\u540E\u7EE7"), /* @__PURE__ */ fake_default.createElement("h1", null, "\u6838\u5BF9\u539F\u6B3E\uFF0C\u518D\u767B\u8BB0\u672C\u6B21\u6E05\u507F"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6838\u8D23\u4EFB\u4E0E\u6210\u529F\u8D44\u6599 \u2192 \u7ECF\u529E\u63D0\u8BF7 \u2192 \u72EC\u7ACB\u6821\u9A8C \u2192 \u7B2C\u4E09\u4EBA\u6279\u51C6 \u2192 \u767B\u8BB0\u5E76\u67E5\u539F\u56DE\u6267\u3002\u4F7F\u7528\u5177\u540D\u94F6\u884C\u53CA\u73B0\u91D1\u7B7E\u6536\u5408\u6210\u8D44\u6599\uFF0C\u4E0D\u53D1\u8D77\u771F\u5B9E\u4ED8\u6B3E\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u4EFB\u52A1\u5DE5\u4F5C\u65B9\u5F0F", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u4EFB\u52A1\u5DE5\u4F5C\u65B9\u5F0F", value: mode, disabled: busy, onChange: (e) => chooseMode(e.target.value) }, modes2.map(([id2, name]) => /* @__PURE__ */ fake_default.createElement("option", { key: id2, value: id2 }, name)))), /* @__PURE__ */ fake_default.createElement("ol", { className: "clearing-route" }, /* @__PURE__ */ fake_default.createElement("li", null, "\u786E\u8BA4\u539F\u6B3E\u4E0E\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("li", null, "\u63D0\u8BF7\u4E0E\u72EC\u7ACB\u6821\u9A8C"), /* @__PURE__ */ fake_default.createElement("li", null, "\u672C\u6B21\u72EC\u7ACB\u6279\u51C6"), /* @__PURE__ */ fake_default.createElement("li", null, "\u767B\u8BB0\u4E0E\u539F\u952E\u6838\u5B9E")), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: onReturnPublication, disabled: busy }, "\u8FD4\u56DE\u5DE5\u8D44\u8D23\u4EFB\u4E0E\u53D1\u5E03")), notice && /* @__PURE__ */ fake_default.createElement("div", { className: "surface clearing-notice", role: "status", tabIndex: -1, ref: status }, notice), mode === "touch" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u5171\u4EAB\u89E6\u6478\uFF1A\u5148\u4FDD\u62A4\u5F53\u524D\u4EBA\u7684\u79C1\u5BC6\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u5171\u4EAB\u4F1A\u8BDD\u6CA1\u6709\u672C\u4EFB\u52A1\u7684\u85AA\u8D44\u79C1\u5BC6\u8303\u56F4\u3002\u5DE5\u8D44\u3001\u539F\u6B3E\u3001\u524D\u4EBA\u8BF4\u660E\u53CA\u5B8C\u6574\u539F\u4EF6\u5747\u4E0D\u5728\u6B64\u5448\u73B0\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8D44\u6599\u4EA4\u63A5\u5E94\u56DE\u5230\u672C\u4EBA\u83B7\u6743\u4F1A\u8BDD\uFF1B\u5F53\u524D\u672A\u63A5\u5165\u7EC8\u7AEF\u6362\u4EBA\u8BA4\u8BC1\uFF0C\u9690\u85CF\u6B64\u4EFB\u52A1\u4E0D\u4EE3\u8868\u5B8C\u6210\u7EC8\u7AEF\u767B\u51FA\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u56DE\u5230\u672C\u4EBA\u83B7\u6743\u63A5\u7EED\u5165\u53E3")) : mode === "management" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u8425\u6C47\u603B\u8303\u56F4\u5C1A\u672A\u5F00\u653E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5408\u6210\u76EE\u5F55\u53EA\u6709\u7ECF\u529E\u3001\u72EC\u7ACB\u6821\u9A8C\u548C\u6279\u51C6\u5C97\u4F4D\uFF0C\u6CA1\u6709\u7ECF\u8425\u6C47\u603B\u6388\u6743\u53CA\u5176\u622A\u81F3\u53E3\u5F84\u3002\u6B64\u5904\u4E0D\u663E\u793A\u4E2A\u4EBA\u5DE5\u8D44\u3001\u94F6\u884C\u884C\u6216\u63A8\u7B97\u4E3A0\u7684\u6307\u6807\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u56DE\u539F\u6838\u5B9E\u4EFB\u52A1")) : mode === "device" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u52A8\u4F5C\u7531\u83B7\u6743\u4EBA\u5458\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5165\u53E3\u4E0D\u5411\u94F6\u884C\u6216\u673A\u5668\u53D1\u9001\u4ED8\u6B3E\u6307\u4EE4\u3002\u8BBE\u5907\u91C7\u96C6\u3001\u7A33\u5B9A\u4E8B\u4EF6\u4E0E\u540C\u6B65\u56DE\u6267\u9700\u6CBF\u5404\u81EA\u6765\u6E90\u804C\u8D23\u529E\u7406\uFF1B\u5F53\u524D\u6CA1\u6709\u8FDE\u63A5\u5916\u90E8\u8BBE\u5907\u961F\u5217\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u6B21\u767B\u8BB0\u82E5\u7ED3\u679C\u672A\u77E5\uFF0C\u8FD4\u56DE\u539F\u4EFB\u52A1\u6309\u539F\u952E\u67E5\u8BE2\uFF1B\u4E0D\u4EE5\u6362\u8BBE\u5907\u6216\u65B0\u952E\u8865\u529E\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u8FD4\u56DE\u539F\u4EFB\u52A1\u6838\u5BF9\u56DE\u6267")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, !s ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u63A5\u8FC7\u672C\u7A97\u53E3\u5DF2\u6210\u7ACB\u7684\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u5728\u672C\u7A97\u53E3\u5B8C\u6210\u5DE5\u8D44\u53D1\u5E03\u5E76\u6838\u5B9E\u539F\u56DE\u6267\u3002\u6765\u6E90\u672A\u9F50\u3001\u7ED3\u679C\u672A\u77E5\u6216\u65E0\u8BFB\u53D6\u8303\u56F4\u65F6\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\u5904\u7406\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !getPublication || !getWage, onClick: () => act(() => createReconciliationCase2(getPublication, getWage), "\u5DF2\u63A5\u8FC7\u5DF2\u6210\u7ACB\u8D23\u4EFB\u3002\u5148\u6838\u672C\u6B21\u539F\u6B3E\u4E0E\u5458\u5DE5\u6210\u529F\u8D44\u6599\u3002") }, "\u63A5\u8FC7\u5F53\u524D\u5DF2\u53D1\u5E03\u8D23\u4EFB")) : unavailable ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface", role: "alert" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u5F53\u524D\u8FD0\u884C\u4E0A\u4E0B\u6587\u5DF2\u53D8\u5316"), /* @__PURE__ */ fake_default.createElement("p", null, unavailable), /* @__PURE__ */ fake_default.createElement("p", null, "\u4FDD\u7559\u6B64\u7A97\u53E3\u548C\u539F\u56DE\u6267\uFF0C\u8FD4\u56DE\u5F53\u524D\u8D44\u6599\u63A5\u7EED\uFF1B\u4E0D\u4ECE\u5F52\u6863\u53E6\u5EFA\u76F8\u540C\u4EFB\u52A1\u3002")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, readable ? stageNames2[stage] : "\u5F53\u524D\u4E0D\u80FD\u8BFB\u53D6\u672C\u4EFB\u52A1"), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u672C\u5730\u5C97\u4F4D\u3001\u76EE\u7684\u4E0E\u8FDE\u63A5\u6F14\u793A"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5207\u6362\u5DE5\u4F5C\u65B9\u5F0F\u4E0D\u6388\u65B0\u6743\u9650\u3002\u4E09\u4F4D\u529E\u7406\u4EBA\u5FC5\u987B\u662F\u4E0D\u540C\u81EA\u7136\u4EBA\uFF1B\u4E0B\u5217\u5F00\u5173\u53EA\u6F14\u793A\u672C\u4EFB\u52A1\u7684\u8BFB\u53D6\u4E0E\u529E\u7406\u6761\u4EF6\u3002"), readable && /* @__PURE__ */ fake_default.createElement("label", null, "\u5F53\u524D\u6E05\u507F\u529E\u7406\u4EBA", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u5F53\u524D\u6E05\u507F\u529E\u7406\u4EBA", value: s.actorId, disabled: busy, onChange: (e) => change("actor", e.target.value) }, view.accounts.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, a.name)))), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change(s.permissions.read ? "revoke_read" : "restore_read") }, s.permissions.read ? "\u64A4\u56DE\u6E05\u507F\u8BFB\u53D6" : "\u4EC5\u6062\u590D\u6E05\u507F\u8BFB\u53D6"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.read || !s.online || s.purpose !== "payroll", onClick: () => change(s.permissions.sourceRead ? "revoke_source" : "restore_source") }, s.permissions.sourceRead ? "\u64A4\u56DE\u6765\u6E90\u539F\u6587" : "\u6062\u590D\u6765\u6E90\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.read || !s.online || s.purpose !== "payroll", onClick: () => change(s.permissions.write ? "revoke_write" : "restore_write") }, s.permissions.write ? "\u64A4\u56DE\u529E\u7406\u804C\u8D23" : "\u53E6\u884C\u6062\u590D\u529E\u7406\u804C\u8D23"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change("online", !s.online) }, s.online ? "\u6A21\u62DF\u65AD\u5F00\u8FDE\u63A5" : "\u6062\u590D\u8FDE\u63A5"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change("purpose", s.purpose === "payroll" ? "self" : "payroll") }, s.purpose === "payroll" ? "\u5207\u5230\u672C\u4EBA\u9605\u89C8\u76EE\u7684" : "\u56DE\u5230\u85AA\u8D44\u529E\u7406\u76EE\u7684"))), !readable && /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4EFB\u52A1\u5185\u5BB9\u5DF2\u9690\u85CF\u3002\u6062\u590D\u8FDE\u63A5\u6216\u672C\u4EBA\u83B7\u6743\u76EE\u7684\u540E\u518D\u8BFB\uFF1B\u6062\u590D\u8BFB\u53D6\u4E0D\u6062\u590D\u529E\u7406\u804C\u8D23\u3002"), readable && !source && !unknown && /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u6765\u6E90\u8BFB\u53D6\u6216\u89C2\u5BDF\u5DF2\u5931\u6548\uFF0C\u5B8C\u6574\u6765\u6E90\u4E0E\u5F85\u6279\u8BF7\u6C42\u5DF2\u9690\u85CF\uFF1B\u5DF2\u6210\u7ACB\u7684\u539F\u7ED3\u679C\u4FDD\u7559\u3002\u5148\u6062\u590D\u76F8\u5E94\u6765\u6E90\u804C\u8D23\uFF0C\u518D\u663E\u5F0F\u91CD\u8BFB\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.sourceRead, onClick: () => act(() => reobserveReconciliationCase2(s), "\u5DF2\u91CD\u8BFB\u5F53\u524D\u6765\u6E90\uFF0C\u672C\u6B21\u51C6\u5907\u4E0E\u6279\u51C6\u5DF2\u6E05\u9664\u3002\u5F53\u524D\u6E05\u507F\u6570\u636E\u548C\u5386\u53F2\u8BB0\u5F55\u4FDD\u6301\u3002") }, "\u91CD\u8BFB\u5F53\u524D\u6765\u6E90"))), !s.online && s.permissions.read && s.purpose === "payroll" && s.attempts.some((a) => a.status === "unknown") && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u79BB\u7EBF\u4FDD\u7559\u539F\u4EFB\u52A1"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8FDE\u63A5\u6062\u590D\u540E\u53EA\u67E5\u8FD9\u6B21\u539F\u952E\u3002\u5F53\u524D\u4E0D\u65B0\u5EFA\u8BF7\u6C42\uFF0C\u4E5F\u4E0D\u5224\u65AD\u767B\u8BB0\u6210\u529F\u6216\u5931\u8D25\u3002"), s.attempts.filter((a) => a.status === "unknown").map((a) => /* @__PURE__ */ fake_default.createElement("p", { className: "clearing-key", key: a.key }, "\u672C\u6B21\u539F\u952E\uFF1A", a.key))), source && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u6B21\u529E\u7406\u8DEF\u7EBF\u4E0E\u6765\u6E90"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4E3A", actor4?.name, "\u3002", stage === "proposed" ? "\u4E0B\u4E00\u6B65\u4EA4\u72EC\u7ACB\u6821\u9A8C\u4EBA\u6838\u5168\u90E8\u5206\u9879\u3002" : stage === "validated" ? "\u4E0B\u4E00\u6B65\u4EA4\u7B2C\u4E09\u4EBA\u6279\u51C6\u56FA\u5B9A\u8BF7\u6C42\u3002" : stage === "approved" ? "\u4E0B\u4E00\u6B65\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0\uFF1B\u767B\u8BB0\u65F6\u4ECD\u6838\u5F53\u524D\u6765\u6E90\u548C\u9884\u7B97\u3002" : "\u6838\u5BF9\u539F\u6B3E\u3001\u5458\u5DE5\u6210\u529F\u884C\u4E0E\u5F53\u524D\u8D23\u4EFB\u540E\u7EE7\u7EED\u3002"), compact && expected && /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-receive" }, /* @__PURE__ */ fake_default.createElement("h3", null, "\u79FB\u52A8\u63A5\u8D23\uFF1A\u63A5\u6536\u8FD9\u4EFD\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5BF9\u8C61\u3001\u8303\u56F4\u4E0E\u7248\u672C\u968F\u540C\u4E00\u4E2A\u4EFB\u52A1\u63A5\u7EED\u3002\u63A5\u6536\u8D44\u6599\u4E0D\u4EE3\u66FF\u72EC\u7ACB\u5224\u65AD\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || actor4?.role !== expected || !view.write, onClick: () => act(() => takeReconciliationHandoff2(s), "\u672C\u5730\u4EFB\u52A1\u8D44\u6599\u5DF2\u7531\u5F53\u524D\u4EBA\u63A5\u6536\uFF1B\u7EE7\u7EED\u672C\u5C97\u6838\u5BF9\uFF0C\u5C1A\u672A\u4EE3\u6279\u51C6\u6216\u767B\u8BB0\u3002") }, receivedHere ? "\u672C\u5C97\u5DF2\u63A5\u6536\uFF0C\u53EF\u7EE7\u7EED\u6838\u5BF9" : "\u63A5\u6536\u672C\u6B21\u529E\u7406\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("desktop") }, "\u4FDD\u7559\u5F53\u524D\u8F93\u5165\uFF0C\u8F6C\u4E13\u4E1A\u65B9\u5F0F\u7EED\u529E")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u5DF2\u53D1\u751F\u539F\u6B3E\u4E0E\u6210\u529F\u8D44\u6599"), view.payments.map((p2) => /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-source", key: p2.id }, /* @__PURE__ */ fake_default.createElement("h3", null, paymentLabel(p2)), /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u767B\u8BB0\u65E5 ", p2.paid_on, "\uFF1B\u672C\u6B3E\u5F85\u5F52\u5C5E ", budget(p2.id)?.payment.remainingAmount ?? "\u672A\u77E5", " ", p2.currency_code, "\u3002\u8FD9\u662F\u539F\u6B3E\u7528\u9014\u8303\u56F4\uFF0C\u4E0D\u662F\u94F6\u884C\u6216\u73B0\u91D1\u8D26\u6237\u7684\u53EF\u4ED8\u6B3E\u4F59\u989D\u3002"), /* @__PURE__ */ fake_default.createElement("ul", null, view.recipientLines.filter((l) => l.payment_id === p2.id).map((l) => {
    const r = view.lineRevisions.find((r2) => r2.id === l.current_revision_id);
    return /* @__PURE__ */ fake_default.createElement("li", { key: l.id }, employee(l.employee_id), "\uFF1A\u6210\u529F\u8D44\u6599 ", r?.state === "confirmed" ? "\u5DF2\u786E\u8BA4" : "\u53D7\u9650\u6216\u672A\u77E5", "\uFF0C\u5DF2\u8BC1\u91D1\u989D ", r?.actual_amount ?? "\u672A\u77E5", " ", l.currency_code, "\uFF0C\u4EF7\u503C\u65E5 ", r?.value_date ?? "\u672A\u77E5", "\u3002");
  })))))), source && stage === "idle" && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u529E\uFF1A\u586B\u5199\u672C\u6B21\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-fields" }, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u529E\u7406\u65B9\u5F0F", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u6B21\u529E\u7406\u65B9\u5F0F", value: form.kind, disabled: busy, onChange: (e) => update({ kind: e.target.value, paymentId: "", selected: [], amounts: {}, unwindAmount: "" }) }, /* @__PURE__ */ fake_default.createElement("option", { value: "allocate" }, "\u5F52\u5C5E\u672C\u6B21\u5B9E\u9645\u6E05\u507F"), /* @__PURE__ */ fake_default.createElement("option", { value: "reverse" }, "\u7EA0\u6B63\u539F\u9519\u8BEF\u5339\u914D"), /* @__PURE__ */ fake_default.createElement("option", { value: "refund" }, "\u6838\u5B9E\u771F\u5B9E\u65B0\u6536\u5165\u9000\u6B3E"))), form.kind !== "allocate" && /* @__PURE__ */ fake_default.createElement("label", null, "\u539F\u6E05\u507F\u8BB0\u5F55", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u539F\u6E05\u507F\u8BB0\u5F55", value: original?.id ?? "", disabled: busy, onChange: (e) => update({ originalId: e.target.value, paymentId: "", unwindAmount: "" }) }, originals.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, originalLabel(a))))), /* @__PURE__ */ fake_default.createElement("label", null, "\u539F\u6B3E\u6765\u6E90", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u539F\u6B3E\u6765\u6E90", value: p?.id ?? "", disabled: busy || form.kind === "reverse", onChange: (e) => update({ paymentId: e.target.value, selected: [], amounts: {} }) }, candidates.map((p2) => /* @__PURE__ */ fake_default.createElement("option", { key: p2.id, value: p2.id }, paymentLabel(p2))))), /* @__PURE__ */ fake_default.createElement("label", null, "\u4E1A\u52A1\u65E5\u671F", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u6E05\u507F\u4E1A\u52A1\u65E5\u671F", type: "date", value: form.businessDate, disabled: busy, onChange: (e) => update({ businessDate: e.target.value }) }))), !p ? /* @__PURE__ */ fake_default.createElement("p", { role: "alert" }, "\u6CA1\u6709\u5339\u914D\u8BE5\u5458\u5DE5\u548C\u65B9\u5411\u7684\u5B9E\u9645\u539F\u6B3E\u8D44\u6599\u3002\u5148\u6838\u8D44\u91D1\u6765\u6E90\uFF0C\u4E0D\u501F\u7528\u53E6\u4E00\u5458\u5DE5\u6216\u5047\u9020\u6536\u5165\u3002") : form.kind === "allocate" ? /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-employees" }, selectedLines.map((l) => {
    const due = remaining(l.employee_id), lb = budget(p.id)?.recipients.find((r) => r.lineId === l.id);
    return /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-employee", key: l.id }, /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: form.selected.includes(l.employee_id), disabled: busy, onChange: (e) => update({ selected: e.target.checked ? [...form.selected, l.employee_id] : form.selected.filter((id2) => id2 !== l.employee_id) }) }), "\u672C\u6B21\u5305\u542B", employee(l.employee_id)), /* @__PURE__ */ fake_default.createElement("dl", null, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u8D23\u4EFB\u5C1A\u672A\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("dd", null, due ?? "\u672A\u77E5", " ", l.currency_code)), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u6210\u529F\u884C\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lb?.remainingAmount ?? "\u672A\u77E5", " ", l.currency_code))), /* @__PURE__ */ fake_default.createElement("label", null, employee(l.employee_id), "\u672C\u6B21\u91D1\u989D", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": employee(l.employee_id) + "\u672C\u6B21\u6838\u5B9E\u91D1\u989D", inputMode: "decimal", value: form.amounts[l.employee_id] ?? "", disabled: busy || !form.selected.includes(l.employee_id), onChange: (e) => setForm((f) => ({ ...f, amounts: { ...f.amounts, [l.employee_id]: e.target.value } })) })), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !form.selected.includes(l.employee_id) || due === null || decimal(due) <= zero2, onClick: () => setForm((f) => ({ ...f, amounts: { ...f.amounts, [l.employee_id]: due } })) }, "\u6309\u5F53\u524D\u8D23\u4EFB\u586B\u5199\u91D1\u989D"));
  })) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, form.kind === "reverse" ? "\u53EA\u6062\u590D\u539F\u6B3E\u539F\u884C\u7684\u539F\u5339\u914D\u8303\u56F4\uFF0C\u4E0D\u751F\u6210\u9000\u6B3E\u3002" : "\u987B\u6D88\u8D39\u53E6\u4E00\u7B14\u771F\u5B9Eincoming\uFF1B\u539Foutgoing\u5DF2\u7528\u989D\u5EA6\u4FDD\u6301\u3002", "\u539Fstatement\u4FDD\u539F\u7236\uFF0C\u5269\u4F59\u8D23\u4EFB\u6309\u5F53\u524Dbasis\u6838\u5BF9\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u91D1\u989D", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u672C\u6B21\u53CD\u5411\u6216\u9000\u6B3E\u91D1\u989D", inputMode: "decimal", value: form.unwindAmount, disabled: busy, onChange: (e) => update({ unwindAmount: e.target.value }) }))), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u6838\u5B9E\u539F\u56E0", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u6B21\u6838\u5B9E\u539F\u56E0", value: form.reason, disabled: busy, onChange: (e) => update({ reason: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("p", null, [...form.reason].length, "/2000\u4E2A\u5B57\u7B26\u3002\u5206\u91CF\u4FDD\u7559\u539F\u5E01\u56DB\u4F4D\u7CBE\u5EA6\uFF1B\u63D0\u8BF7\u4F1A\u91CD\u65B0\u6821\u9A8C\u5B8C\u6574\u6765\u6E90\u4E0E\u4E0A\u754C\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || actor4?.role !== "author" || !p, onClick: () => act(() => submitReconciliationReview2(s, buildIntent()), "\u672C\u6B21\u8D44\u6599\u5DF2\u63D0\u8BF7\uFF0C\u4E0B\u4E00\u6B65\u4EA4\u53E6\u4E00\u81EA\u7136\u4EBA\u72EC\u7ACB\u6821\u9A8C\u3002") }, "\u63D0\u8BF7\u672C\u6B21\u6E05\u507F\u590D\u6838"), actor4?.role !== "author" && /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u4EA4\u539F\u7ECF\u529E\u586B\u5199\uFF1B\u672C\u5C97\u4E0D\u80FD\u4EE3\u63D0\u8BF7\u3002")), source && ["proposed", "validated", "approved"].includes(stage) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, stage === "proposed" ? "\u72EC\u7ACB\u6821\u9A8C\u672C\u6B21\u5168\u90E8\u5206\u9879" : stage === "validated" ? "\u7B2C\u4E09\u4EBA\u6279\u51C6\u672C\u6B21\u56FA\u5B9A\u8BF7\u6C42" : "\u539F\u7ECF\u529E\u767B\u8BB0\u672C\u5730\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u7ECF\u529E\u539F\u56E0\uFF1A", view.proposal.intent.reason), /* @__PURE__ */ fake_default.createElement("p", null, "\u4E1A\u52A1\u65E5\u671F\uFF1A", view.proposal.intent.businessDate, "\uFF1B\u539F\u6B3E\uFF1A", paymentLabel(view.payments.find((p2) => p2.id === view.proposal.intent.paymentId))), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u6B21\u767B\u8BB0\u524D\u539F\u6B3E\u5F85\u5F52\u5C5E ", view.proposal.calculation.paymentBefore.payment.remainingAmount ?? "\u672A\u77E5", " CNY\uFF1B\u6309\u672C\u6B21\u5206\u9879\u8BD5\u7B97\u540E ", view.proposal.calculation.projectedPaymentAfter.payment.remainingAmount ?? "\u672A\u77E5", " CNY\u3002\u8BD5\u7B97\u5C1A\u672A\u5199\u5165\u3002"), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-employees" }, view.proposal.intent.matches.map((m2, i) => {
    const lineBefore = view.proposal.calculation.paymentBefore.recipients.find((l) => l.lineId === m2.lineId), lineAfter = view.proposal.calculation.projectedPaymentAfter.recipients.find((l) => l.lineId === m2.lineId);
    return /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-employee", key: m2.lineId + ":" + i }, /* @__PURE__ */ fake_default.createElement("h3", null, employee(m2.employeeId)), /* @__PURE__ */ fake_default.createElement("p", null, { allocate: "\u5B9E\u9645\u6E05\u507F\u5F52\u5C5E", reverse: "\u539F\u9519\u8BEF\u5339\u914D\u53CD\u5411", refund: "\u65B0\u6536\u5165\u9000\u6B3E\u6838\u5B9E" }[m2.kind], "\uFF1A", m2.amount, " CNY"), m2.originalAllocationId && /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u5339\u914D\uFF1A", originalLabel(view.allocations.find((a) => a.id === m2.originalAllocationId))), /* @__PURE__ */ fake_default.createElement("dl", null, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u5DE5\u8D44\u8D23\u4EFB\u603B\u989D"), /* @__PURE__ */ fake_default.createElement("dd", null, basisFor(m2.employeeId)?.liability_amount ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u8D23\u4EFB\u5C1A\u672A\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("dd", null, remaining(m2.employeeId) ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u8BE5\u6210\u529F\u884C\u767B\u8BB0\u524D\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lineBefore?.remainingAmount ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u8BE5\u6210\u529F\u884C\u672C\u6B21\u8BD5\u7B97\u540E\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lineAfter?.remainingAmount ?? "\u672A\u77E5", " CNY"))), /* @__PURE__ */ fake_default.createElement("p", null, m2.kind === "allocate" ? "\u5BF9\u5E94\u5F53\u524D\u8D23\u4EFB\u7684\u539F\u5DE5\u8D44\u660E\u7EC6\u3002" : "\u4FDD\u7559\u8BE5\u539F\u5339\u914D\u7684\u539F\u5DE5\u8D44\u660E\u7EC6\uFF1B\u5F53\u524D\u5269\u4F59\u8D23\u4EFB\u6309\u73B0\u884C\u8D23\u4EFB\u4F9D\u636E\u6838\u5B9E\u3002", "\u672C\u6B21\u539F\u4EF6\u53EF\u5728\u4E0B\u65B9\u83B7\u6743\u4F9D\u636E\u4E2D\u5C55\u5F00\u3002"));
  })), stage !== "approved" ? /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u5C97\u72EC\u7ACB\u6838\u5BF9\u8BF4\u660E", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u5C97\u72EC\u7ACB\u6838\u5BF9\u8BF4\u660E", value: notes[s.actorId] ?? "", disabled: busy, onChange: (e) => setNotes((n) => ({ ...n, [s.actorId]: e.target.value })) })), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: reviewed === s, disabled: busy, onChange: (e) => setReviewed(e.target.checked ? s : null) }), "\u6211\u5DF2\u6838\u672C\u6B21\u663E\u793A\u7684\u5206\u9879\u4E0E\u6765\u6E90\uFF0C\u6309\u672C\u5C97\u7ED9\u51FA\u72EC\u7ACB\u5224\u65AD"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || reviewed !== s || actor4?.role !== expected || compact && !receivedHere, onClick: () => act(() => stage === "proposed" ? validateReconciliationReview2(s, notes[s.actorId] ?? "") : approveReconciliationReview2(s, notes[s.actorId] ?? ""), stage === "proposed" ? "\u672C\u6B21\u72EC\u7ACB\u6E90\u590D\u6838\u5DF2\u5C01\u5B58\uFF0C\u4EA4\u7B2C\u4E09\u81EA\u7136\u4EBA\u6279\u51C6\u56FA\u5B9A\u8BF7\u6C42\u3002" : "\u672C\u6B21\u72EC\u7ACB\u6279\u51C6\u5DF2\u5C01\u5B58\uFF0C\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0\u3002") }, stage === "proposed" ? "\u4FDD\u5B58\u672C\u6B21\u72EC\u7ACB\u6821\u9A8C" : "\u6279\u51C6\u672C\u6B21\u56FA\u5B9A\u6E05\u507F")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, "\u767B\u8BB0\u5C06\u4E00\u6B21\u4FDD\u5B58\u5206\u914D\u3001\u63A8\u8FDB\u5B9E\u9645\u8D23\u4EFB\u63A7\u5236\u5E76\u5C01\u5B58\u5199\u540E\u9884\u7B97\u548C\u539F\u56DE\u6267\u3002\u5B9E\u9645\u539F\u6B3E\u3001\u539F\u8D23\u4EFB\u4E0E\u94F6\u884C\u8D44\u6599\u4FDD\u6301\u5404\u81EA\u539F\u4EF6\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: lose, disabled: busy, onChange: (e) => setLose(e.target.checked) }), "\u6A21\u62DF\u54CD\u5E94\u4E22\u5931\uFF0C\u767B\u8BB0\u540E\u6309\u539F\u952E\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || actor4?.role !== "author" || compact && !receivedHere, onClick: () => act(() => executeReconciliation2(s, { loseResponse: lose }), lose ? "\u54CD\u5E94\u5F85\u6838\u5B9E\u3002\u4FDD\u7559\u8FD9\u6B21\u539F\u952E\uFF0C\u4E0B\u4E00\u6B65\u53EA\u67E5\u539F\u56DE\u6267\u3002" : "\u672C\u5730\u6838\u5B9E\u5DF2\u4FDD\u5B58\uFF1B\u67E5\u770B\u5206\u9879\u3001\u539F\u56DE\u6267\u53CA\u540E\u7EE7\u3002") }, "\u767B\u8BB0\u672C\u5730\u6E05\u507F\u6838\u5B9E"))), canReadResult && resultItems.length > 0 && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u539F\u56DE\u6267\u4E0E\u6E05\u507F\u5386\u53F2"), resultItems.map((a) => /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-result", key: a.key }, /* @__PURE__ */ fake_default.createElement("h3", null, a.status === "unknown" ? "\u672C\u6B21\u7ED3\u679C\u672A\u77E5" : a.status === "not_found" ? "\u672C\u6B21\u660E\u786E\u672A\u767B\u8BB0" : "\u5DF2\u4FDD\u5B58\u7684\u672C\u5730\u6838\u5B9E"), a.status === "unknown" ? /* @__PURE__ */ fake_default.createElement("p", null, "\u4E0D\u6362\u952E\u8865\u529E\u3002\u6062\u590D\u8FDE\u63A5\u540E\u67E5\u539F\u56DE\u6267\uFF1B\u6765\u6E90\u6216\u529E\u7406\u804C\u8D23\u64A4\u56DE\u4E5F\u4E0D\u81EA\u52A8\u91CD\u7B7E\u6216\u91CD\u6267\u3002") : a.status === "not_found" ? /* @__PURE__ */ fake_default.createElement("p", null, "LOCAL\u4E8B\u52A1\u65E5\u5FD7\u5DF2\u660E\u786E\u6CA1\u6709\u63D0\u4EA4\uFF0C\u6CA1\u6709\u751F\u6210\u6210\u529F\u7ED3\u679C\u3002\u4FDD\u7559\u8BE5\u539F\u952E\u8BB0\u5F55\uFF0C\u91CD\u65B0\u6838\u5BF9\u5E76\u72EC\u7ACB\u63D0\u8BF7\u4E0B\u4E00\u6B21\u4EFB\u52A1\u3002") : /* @__PURE__ */ fake_default.createElement("ul", null, a.result.nativeResult.result.matches.map((r) => /* @__PURE__ */ fake_default.createElement("li", { key: r.allocationId }, a.presentation?.items.find((item) => item.allocationId === r.allocationId)?.employeeLabel ?? "\u672C\u6B21\u5206\u9879", "\uFF1A", { allocate: "\u6E05\u507F\u5F52\u5C5E", reverse: "\u539F\u5339\u914D\u53CD\u5411", refund: "\u65B0\u6536\u5165\u9000\u6B3E" }[r.kind], " ", r.payrollAmount, " CNY\uFF1B\u8BE5\u539F\u8D23\u4EFB\u51C0\u5DF2\u4ED8 ", r.netPaidAfter, "\uFF0C\u5F53\u524D\u5C1A\u4F59 ", r.liabilityRemainingAfter, " CNY\u3002"))), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => act(() => lookupReconciliation2(s, a.key), "\u5DF2\u6309\u8FD9\u6B21\u539F\u952E\u6838\u5B9E\uFF1B\u539F\u7ED3\u679C\u6309\u539F\u4EF6\u8FD4\u56DE\uFF0C\u672A\u63D0\u4EA4\u4E0D\u5192\u6210\u529F\u3002") }, "\u67E5\u8BE2\u8FD9\u6B21\u539F\u56DE\u6267"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => inspect(a.key, false) }, "\u67E5\u770B\u8FD9\u6B21\u539F\u8F93\u5165\u4E0E\u7ED3\u679C"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded" || !source, onClick: () => inspect(a.key, true) }, "\u67E5\u770B\u8FD9\u6B21\u5B8C\u6574\u6765\u6E90\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => download(a.key) }, "\u4E0B\u8F7D\u8FD9\u6B21\u6838\u5B9E\u539F\u4EF6")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u539F\u4EFB\u52A1\u8EAB\u4EFD\u4E0E\u6280\u672F\u5BF9\u7167"), /* @__PURE__ */ fake_default.createElement("p", { className: "clearing-key" }, "\u539F\u952E\uFF1A", a.key), /* @__PURE__ */ fake_default.createElement("p", null, "\u5177\u540DLOCAL\u7ED3\u679C\u53CA\u5FEB\u7167\u5355\u72EC\u7559\u5B58\u3002\u539F\u751F\u6765\u6E90\u3001\u6B63\u5F0FIAM/SQL\u4E0E\u5168\u7AEF\u9A8C\u6536\u4ECD\u6309\u5404\u81EA\u8BC1\u636E\u5904\u7406\u3002")))), !unknown && /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !source || !view.write, onClick: () => act(() => transitionReconciliationCase2(s, "new_review"), "\u5DF2\u5F00\u59CB\u4E0B\u4E00\u6B21\u72EC\u7ACB\u6838\u5BF9\u3002\u539F\u8BB0\u5F55\u4FDD\u7559\uFF0C\u8BF7\u91CD\u6838\u672C\u6B21\u5BF9\u8C61\u548C\u91D1\u989D\u3002") }, "\u5F00\u59CB\u4E0B\u4E00\u6B21\u72EC\u7ACB\u6838\u5BF9")), source && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u6765\u6E90\u3001\u590D\u6838\u4E0E\u6280\u672F\u4F9D\u636E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6B64\u5904\u7684\u5B8C\u6574\u8D44\u6599\u4EC5\u5728\u5F53\u524D\u6765\u6E90\u804C\u8D23\u5F00\u653E\u65F6\u53EF\u8BFB\uFF0C\u5386\u53F2\u7ED3\u679C\u6309\u539F\u56DE\u6267\u53E6\u884C\u8BFB\u53D6\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || unknown, onClick: () => {
    try {
      setFull({ ownerDTO: s, body: reconciliationSourceOriginal2(s) });
      setRecord(null);
    } catch (e) {
      setNotice(e.message);
    }
  } }, "\u67E5\u770B\u5F53\u524D\u5B8C\u6574\u4F9D\u636E"), full && full.ownerDTO === s && /* @__PURE__ */ fake_default.createElement("details", { open: true }, /* @__PURE__ */ fake_default.createElement("summary", null, "\u83B7\u6743\u5B8C\u6574\u6765\u6E90\u4E0E\u4E09\u5C97\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u6E05\u507F\u5B8C\u6574\u6765\u6E90\u4E0E\u4E09\u5C97\u539F\u6587" }, JSON.stringify(full.body, null, 2)))), record && record.ownerDTO === s && readable && (!record.withSources || source) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u8FD9\u6B21\u4FDD\u5B58\u7684\u539F\u4EF6"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u6E05\u507F\u539F\u8F93\u5165\u4E0E\u7ED3\u679C" }, JSON.stringify(record.body, null, 2))))), !restrictedMode && /* @__PURE__ */ fake_default.createElement(LatePresentationResults, { current: s, getCurrent, setNative, late, setLate, view: reconciliationView2, lookup: lookupReconciliation2, original: reconciliationOriginal2, busy }));
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxIdentity.mjs
var reconciliationProfile3 = "PAYROLL-RECONCILE-LOCAL161.3";
var reconciliationCommandRevisionId3 = "20200000-0000-4000-8000-000000000023";

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxDocuments.mjs
var roles5 = ["published_origin", "intent", "source_frame", "payment_budget", "liability_state", "scope_review", "conversion", "payment_evidence", "reconciliation_source", "party_source", "party_admission", "recipient_plan", "cohort_guard", "approval_binding", "transaction_evidence", "actual_objects", "actual_uses", "payment_budget_after", "local_source_trace", "local_receipt_snapshot", "task_handoff", "clearing_policy"];
function reconciliationCaseDocumentStore3(originals = []) {
  const documents = structuredClone(originals), ids = new Set(documents.map((d) => d.reference.documentRevisionId));
  if (ids.size !== documents.length) throw Error("\u6E05\u507F\u539F\u6587\u8EAB\u4EFD\u91CD\u590D");
  return { documents, async add(role, body, reservedId) {
    if (!roles5.includes(role)) throw Error("\u672A\u77E5\u6E05\u507F\u529E\u7406\u6587\u6863\u89D2\u8272");
    const id2 = reservedId ?? crypto.randomUUID();
    if (ids.has(id2)) throw Error("\u6E05\u507F\u6587\u6863ID\u91CD\u590D");
    const ref = { documentRevisionId: id2, schemaRevisionId: "20200000-0000-4000-8000-" + String(1e3 + roles5.indexOf(role)).padStart(12, "0"), digest: await digest(body) };
    ids.add(ref.documentRevisionId);
    documents.push({ reference: ref, codec: reconciliationProfile3 + ".case." + role, localSchemaRole: role, formalIssuerIssued: false, body: structuredClone(body) });
    return freeze(structuredClone(ref));
  }, resolve(ref) {
    const d = documents.find((d2) => d2.reference.documentRevisionId === ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref)) throw Error("\u6E05\u507F\u539F\u6587\u5B8C\u6574\u5F15\u7528\u4E0D\u7B26");
    return freeze(structuredClone(d.body));
  } };
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationConversion.mjs
var conversionRoundingCode = "LOCAL.payroll-conversion.half-up.1";
var originalPartitionCode = "LOCAL.payroll-original-partition.cumulative-half-up-zero-reported.1";
var originalPartitionPolicy = Object.freeze({ code: originalPartitionCode, amountScale: 4, rounding: "cumulative_half_up", zeroVirtualRefundShareAllowed: true, zeroVirtualRefundShareReleasesOriginalPayment: false, formalPolicyAdopted: false });
var copy10 = (v) => structuredClone(v);
var currency = (v) => typeof v === "string" && /^[A-Z]{3}$/.test(v);
var positive3 = (v, scale = 4) => {
  const n = decimal(v, scale);
  if (n <= 0n) throw Error("\u539F\u5E01\u5206\u91CF\u4E0E\u7387\u987B\u5DF2\u77E5\u6B63\u6570");
  return n;
};
var identity = (v, label) => {
  if (typeof v !== "string" || !v) throw Error(label + "\u8EAB\u4EFD\u672A\u9F50");
  return v;
};
function instant2(value) {
  if (typeof value !== "string") throw Error("\u987B\u6709\u65F6\u533A\u7684\u771F\u5B9E\u89C2\u5BDF\u65F6\u523B");
  const m2 = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!m2 || !dateOnly(m2[1]) || +m2[2] > 23 || +m2[3] > 59 || +m2[4] > 59 || m2[6] !== "Z" && (+m2[6].slice(1, 3) > 23 || +m2[6].slice(4) > 59)) throw Error("\u771F\u5B9E\u7387\u65F6\u523B\u975E\u6CD5\uFF0C\u4E0D\u80FD\u5F52\u4E00\u975E\u6CD5\u65E5\u671F");
  const ms = Date.parse(`${m2[1]}T${m2[2]}:${m2[3]}:${m2[4]}${m2[6]}`);
  if (!Number.isSafeInteger(ms)) throw Error("\u771F\u5B9E\u7387\u65F6\u523B\u8D85\u754C");
  return BigInt(ms) * 1000n + BigInt((m2[5] ?? "").padEnd(6, "0"));
}
function evaluatePayrollConversionContent(input) {
  const x = freeze(copy10(input));
  if (x.roundingPolicyCode !== conversionRoundingCode || !currency(x.payrollCurrencyCode) || !currency(x.paymentCurrencyCode)) throw Error("\u987B\u660E\u786E\u5177\u540DLOCAL\u820D\u5165\u4E0E\u539F\u4E24\u5E01");
  const payroll = positive3(x.payrollAmount), payment = positive3(x.paymentAmount);
  if (x.payrollCurrencyCode === x.paymentCurrencyCode) {
    if (x.rate !== null || payroll !== payment) throw Error("\u540C\u5E01\u987B\u7B49\u91CF\u4E14\u65E0\u865A\u6784\u6C47\u7387");
    return freeze({ contentOnly: true, kind: "same_currency", payrollAmount: amount(payroll), paymentAmount: amount(payment), rateRevisionId: null, doesNotGrantExecution: true, formalBookFxAsserted: false });
  }
  const r = x.rate;
  if (!r) throw Error("\u5F02\u5E01\u7F3A\u771F\u5B9E\u7387\u6B63\u6587\uFF0C\u4E0D\u4EE51\u4EE3\u66FF");
  identity(r.id, "\u7387");
  identity(r.tenant_id, "\u7387\u79DF\u6237");
  identity(x.tenantId, "\u672C\u6B21\u79DF\u6237");
  identity(r.policy_revision_id, "\u7387\u653F\u7B56");
  identity(r.approval_id, "\u7387\u6279\u51C6");
  if (r.tenant_id !== x.tenantId || !["market", "bank", "contract", "manual_approved"].includes(r.source_kind) || typeof r.source_key !== "string" || !r.source_key || typeof r.source_digest !== "string" || !/^[0-9a-f]{64}$/.test(r.source_digest)) throw Error("\u7387\u79DF\u6237/\u6765\u6E90\u6B63\u6587\u8EAB\u4EFD\u4E0D\u7B26");
  const n = positive3(r.rate, 6), start = instant2(r.effective_at), end = instant2(r.valid_until), at = instant2(x.observedAt);
  if (end <= start || at < start || at >= end) throw Error("\u4E0D\u5728\u5177\u540DLOCAL\u534A\u5F00\u7387\u7A97\u53E3\u5185");
  let expected, orientation;
  if (r.from_currency_code === x.paymentCurrencyCode && r.to_currency_code === x.payrollCurrencyCode) {
    expected = halfUp(payment * n, 1000000n);
    orientation = "payment_to_payroll";
  } else if (r.from_currency_code === x.payrollCurrencyCode && r.to_currency_code === x.paymentCurrencyCode) {
    expected = halfUp(payment * 1000000n, n);
    orientation = "payroll_to_payment";
  } else throw Error("\u7387\u65B9\u5411\u4E0D\u662F\u8BE5\u539F\u4E24\u5E01\uFF0C\u4E0D\u80FD\u501F\u7B2C\u4E09\u5E01\u731C\u8F6C\u6362");
  amount(expected);
  if (expected <= 0n || expected !== payroll) throw Error("\u539F\u4E24\u5E01\u5206\u91CF\u672A\u6309\u6240\u7ED9\u5177\u540D\u7387\u4E0E\u820D\u5165\u76F8\u7B49");
  return freeze({ contentOnly: true, kind: "converted", payrollAmount: amount(payroll), paymentAmount: amount(payment), rateRevisionId: r.id, orientation, roundingPolicyCode: x.roundingPolicyCode, rateWindowMeaning: "LOCAL_half_open_effective_until", doesNotGrantExecution: true, sourceAuthorityEstablished: false, formalBookFxAsserted: false });
}
function projectOriginalCurrencyPartition(input) {
  const x = freeze(copy10(input)), o = x.original, rows = x.history;
  if (x.roundingPolicyCode !== originalPartitionCode || !o || !Array.isArray(rows)) throw Error("\u987B\u539F\u5206\u914D\u3001\u660E\u786E\u6709\u5E8F\u5386\u53F2\u6570\u7EC4\u548C\u5177\u540D\u539F\u5E01\u5206\u644A\u653F\u7B56");
  identity(o.id, "\u539F\u5206\u914D");
  identity(o.payment_id, "\u539F\u4ED8\u6B3E");
  identity(o.payment_counterparty_line_id, "\u539F\u7A33\u5B9A\u6210\u529F\u884C");
  const parents = ["tenant_id", "statement_id", "employee_id", "legal_entity_id", "liability_root_id", "liability_period_id", "payroll_currency_code"];
  for (const k of parents) identity(o[k], k);
  if (!currency(o.payroll_currency_code) || !currency(o.payment_currency_code) || o.allocation_kind !== "allocate" || o.original_allocation_id !== null) throw Error("\u987B\u771F\u5B9E\u539Fallocate\u53CA\u4E24\u5E01");
  const payroll = positive3(o.payroll_amount), payment = positive3(o.payment_amount);
  if (o.valuation_mode === "same_currency") {
    if (o.payroll_currency_code !== o.payment_currency_code || payroll !== payment || o.fx_rate_revision_id !== null) throw Error("\u539F\u540C\u5E01\u5173\u7CFB\u975E\u6CD5");
  } else if (o.valuation_mode === "converted") {
    if (o.payroll_currency_code === o.payment_currency_code) throw Error("\u539Fconverted\u5FC5\u987B\u5F02\u5E01");
    identity(o.fx_rate_revision_id, "\u539F\u7387");
  } else throw Error("\u672A\u77E5\u539F\u8F6C\u6362\u7C7B\u578B");
  let consumedPayroll = 0n, partitionedPayment = 0n, releasedPayment = 0n, refundRetainedShare = 0n;
  const ids = /* @__PURE__ */ new Set([o.id]), parts = [], roundedZeroRefundOriginalShareIds = [];
  for (const r of rows) {
    if (!r || !["reverse", "refund"].includes(r.allocation_kind) || !r.id || ids.has(r.id) || r.original_allocation_id !== o.id || parents.some((k) => typeof r[k] !== "string" || r[k] !== o[k])) throw Error("\u5386\u53F2\u987A\u5E8F\u9879\u91CD\u590D\u6216\u4E0D\u5C5E\u540C\u539F\u5206\u914D/\u8D23\u4EFB\u7236");
    ids.add(r.id);
    const q = positive3(r.payroll_amount), actual = positive3(r.payment_amount);
    if (consumedPayroll + q > payroll) throw Error("\u7D2F\u8BA1\u53CD\u5411/\u9000\u6B3E\u8D85\u8FC7\u539F\u5DE5\u8D44\u5E01\u5206\u91CF");
    const after = consumedPayroll + q, cumulative = after === payroll ? payment : halfUp(payment * after, payroll), share = cumulative - partitionedPayment;
    if (share < 0n) throw Error("\u539F\u4ED8\u6B3E\u5E01\u5206\u533A\u5012\u9000");
    if (r.allocation_kind === "reverse") {
      if (r.payment_id !== o.payment_id || r.payment_currency_code !== o.payment_currency_code || r.payment_counterparty_line_id !== o.payment_counterparty_line_id || r.valuation_mode !== o.valuation_mode || r.fx_rate_revision_id !== o.fx_rate_revision_id) throw Error("\u53CD\u5411\u987B\u539F\u6B3E\u539F\u7A33\u5B9A\u884C\u539F\u7387\uFF0C\u4E0D\u7528\u4ECA\u5929\u7387");
      if (share <= 0n || actual !== share) throw Error("\u53CD\u5411\u539F\u4ED8\u6B3E\u5E01\u5206\u91CF\u4E0D\u7B26\u5177\u540D\u539F\u6BD4\u4F8B/\u5C3E\u5DEE\uFF0C\u4E0D\u80FD\u91CA\u653E\u9000\u6B3E\u4EFD\u989D");
      releasedPayment += actual;
    } else {
      if (typeof r.payment_id !== "string" || !r.payment_id || r.payment_id === o.payment_id || !currency(r.payment_currency_code)) throw Error("\u9000\u6B3E\u987B\u53E6\u7B14\u65B0incoming\u7684\u539F\u5E01\uFF0C\u4E0D\u80FD\u91CA\u653E\u65E7\u6B3E");
      if (share === 0n) roundedZeroRefundOriginalShareIds.push(r.id);
      refundRetainedShare += share;
    }
    consumedPayroll = after;
    partitionedPayment = cumulative;
    parts.push({ id: r.id, kind: r.allocation_kind, payrollAmount: amount(q), originalPaymentPartition: amount(share), actualPaymentAmount: amount(actual), actualPaymentCurrencyCode: r.payment_currency_code, releasedOriginalPayment: r.allocation_kind === "reverse" ? amount(share) : "0.0000" });
  }
  if (releasedPayment + refundRetainedShare + payment - partitionedPayment !== payment) throw Error("\u539F\u4ED8\u6B3E\u5E01\u4EFD\u989D\u4E0D\u5B88\u6052");
  return freeze({ contentOnly: true, roundingPolicyCode: x.roundingPolicyCode, originalPartitionPolicy, roundedZeroRefundOriginalShareIds, originalAllocationId: o.id, payrollCurrencyCode: o.payroll_currency_code, originalPaymentCurrencyCode: o.payment_currency_code, remainingPayrollAmount: amount(payroll - consumedPayroll), releasedOriginalPayment: amount(releasedPayment), refundRetainedOriginalShare: amount(refundRetainedShare), notYetPartitionedOriginalPayment: amount(payment - partitionedPayment), originalPaymentStillConsumed: amount(payment - releasedPayment), parts, completeHistoryEstablished: false, sealedOrderEstablished: false, newIncomingConversionEstablished: false, doesNotGrantExecution: true, formalBookFxAsserted: false });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxSource.mjs
var fxSourceProfile = "PAYROLL-FX-SOURCE-LOCAL161.1";
var uuid = (v) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
var uid7 = () => crypto.randomUUID();
var copy11 = (x) => structuredClone(x);
var sid3 = (n) => "20100000-0000-4000-8000-" + String(n).padStart(12, "0");
var roles6 = ["policy", "rate_source", "rate_approval", "rate_snapshot", "initial_fact", "bank_statement", "beneficiary", "line_resolution", "conversion", "scope"];
var flags = { sourceOnlyNotCurrentHeads: true, sourceAuthorityEstablished: false, newClearingApprovalGranted: false, formalBankOrRateIssuerIssued: false, accountSecurityVerificationEstablished: false, fullPhysicalFKClosureEstablished: false, formalBookFxAsserted: false };
var collections = { payments: "payment", valuations: "payment_valuation_snapshot", bankEvents: "payment_bank_event", lines: "payment_counterparty_line", revisions: "payment_counterparty_line_revision", fxRates: "fx_rate_revision", initialReceipts: "command_receipt", initialApprovals: "approval_instance", subjects: "business_subject" };
var emptySets2 = ["payrollAllocations", "financialDocuments", "allocationValuations", "purposeAttributions", "settlementAllocations", "settlementReversals", "useScopes", "useEvents", "otherConsumers"];
var facts2 = [{ currency: "USD", direction: "outgoing", paymentAmount: "3.0000", payrollAmount: "21.0000", rate: "7.000000", label: "USD-OUT3" }, { currency: "GBP", direction: "incoming", paymentAmount: "1.0000", payrollAmount: "9.0000", rate: "9.000000", label: "GBP-IN1" }];
var times = { quote: "2026-10-28T12:48:00.000000+08:00", approved: "2026-10-28T12:49:00.000000+08:00", registered: "2026-10-28T12:50:00.000000+08:00", occurred: "2026-10-28T13:05:00.000000+08:00", observed: "2026-10-28T13:12:00.123456+08:00", start: "2026-10-28T12:00:00.000000+08:00", end: "2026-10-28T14:00:00.000000+08:00" };
var columns2 = (ref, prefix = "source") => ({ [prefix + "_schema_revision_id"]: ref.schemaRevisionId, [prefix + "_document_revision_id"]: ref.documentRevisionId, [prefix + "_digest"]: ref.digest });
var refFrom = (row, prefix = "source") => ({ documentRevisionId: row[prefix + "_document_revision_id"], schemaRevisionId: row[prefix + "_schema_revision_id"], digest: row[prefix + "_digest"] });
function fxSourceDocumentStore(input = []) {
  const documents = copy11(input), ids = new Set(documents.map((d) => d.reference.documentRevisionId));
  if (ids.size !== documents.length) throw Error("\u5F02\u5E01\u6765\u6E90\u6587\u6863\u8EAB\u4EFD\u91CD\u590D");
  return { documents, async add(role, body, id2 = uid7()) {
    if (!roles6.includes(role) || ids.has(id2)) throw Error("\u5F02\u5E01\u6587\u6863\u89D2\u8272\u6216\u91CD\u590D\u8EAB\u4EFD");
    ids.add(id2);
    const reference = { documentRevisionId: id2, schemaRevisionId: sid3(1e3 + roles6.indexOf(role)), digest: await digest(body) };
    documents.push({ reference, codec: fxSourceProfile + "." + role, localSchemaRole: role, formalIssuerIssued: false, body: copy11(body) });
    return freeze(copy11(reference));
  } };
}
async function explicitLocalFxSupplement(originInput, baseInput, baseDocuments, store) {
  const origin = freeze(copy11(originInput)), base = freeze(copy11(baseInput));
  await verifyLocalReconciliationSourceContent(base, origin, baseDocuments);
  const tenant2 = origin.initialLedgerAtPublication.run.tenant_id, employee = origin.initialPaidProjection.statements[0].employeeId, statement = origin.original.effect.objects.payroll_employee_statement.find((s2) => s2.employee_id === employee), legal = statement.legal_entity_id, actor4 = base.accounts.find((a) => a.role === "author").id, approver = base.accounts.find((a) => a.role === "approver").id, fixtureKey = "LOCAL-FX-SUPPLEMENT:" + origin.reader.publicationCaseId;
  if (statement.currency_code !== "CNY") throw Error("\u672C\u5177\u540D\u5F02\u5E01\u521D\u59CB\u6E90\u5DE5\u8D44\u5E01\u4E3ACNY\uFF0C\u4E0D\u80FD\u731C\u6CD5\u4EBA\u672C\u4F4D\u5E01");
  const legalEntityProjection = { id: legal, tenantId: tenant2, functionalCurrencyCode: "CNY", meaning: "declared_LOCAL_legal_entity_functional_currency", formalLegalEntitySourceIssued: false };
  const s = { profileCode: fxSourceProfile, fixtureKey, modelSha256: cashSourceModelSHA, parentBaseScope: copy11(base.scope), parentPublishedReader: copy11(origin.reader), legalEntityProjection, times: copy11(times), policyRevisionId: sid3(20), bankAccountProjections: [], initialReceiptEvidence: [], initialApprovalBindings: [], conversions: [], ...flags };
  for (const k of [...Object.keys(collections), ...emptySets2]) s[k] = [];
  s.policy = await store.add("policy", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, payrollCurrencyCode: "CNY", functionalCurrencyCode: legalEntityProjection.functionalCurrencyCode, policyRevisionId: s.policyRevisionId, conversionRoundingCode, recognizeAlreadyOccurredOnly: true, bankAccountProjectionIsNotRegistration: true, policyPhysicalRowProvided: false, formalPolicyIssued: false });
  async function initialFact(label, target) {
    const source = await store.add("initial_fact", { profileCode: fxSourceProfile, fixtureKey, label, target, meaning: "declared_synthetic_initial_fact_not_new_command_effect", formalReceiptIssued: false }), id2 = uid7();
    s.initialReceipts.push({ id: id2, tenant_id: tenant2, created_at: times.occurred, row_version: "1", command_code: "LOCAL.fxSupplementInitialFact", idempotency_key: id2, payload_digest: source.digest, actor_id: actor4, outcome: "local_fixture_initial", completed_at: null });
    s.initialReceiptEvidence.push({ receiptId: id2, source });
    return id2;
  }
  for (const f of facts2) {
    const paymentId = uid7(), bankAccountId = uid7(), lineId = uid7(), revisionId = uid7(), rootId = uid7(), componentId = uid7(), rateId = uid7(), approvalId = uid7(), subjectId = uid7();
    const account = { id: bankAccountId, tenantId: tenant2, legalEntityId: legal, currencyCode: f.currency, meaning: "declared_LOCAL_already_used_bank_account_identity_dimension", formalAccountRegistrationIssued: false, securityChainResolved: false };
    s.bankAccountProjections.push(account);
    const quote = await store.add("rate_source", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, sourceKind: "manual_approved", sourceKey: fixtureKey + ":RATE:" + f.currency + "-CNY", fromCurrencyCode: f.currency, toCurrencyCode: "CNY", rate: f.rate, effectiveAt: times.start, validUntil: times.end, quoteObservedAt: times.quote, meaning: "declared_synthetic_quote_not_external_issuer", formalIssuerIssued: false });
    const approval = await store.add("rate_approval", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, rateId, approvalId, subjectId, requesterId: actor4, approverId: approver, approvedAt: times.approved, policyRevisionId: s.policyRevisionId, policy: s.policy, rateSource: quote, formalApprovalIssued: false });
    s.subjects.push({ id: subjectId, tenant_id: tenant2, created_at: times.quote, row_version: "1", subject_kind: "fx_rate_revision", object_id: rateId });
    s.initialApprovals.push({ id: approvalId, tenant_id: tenant2, created_at: times.approved, updated_at: times.approved, row_version: "1", requester_id: actor4, workflow_code: "LOCAL-FX-INITIAL-RATE", workflow_version: 1, status: "approved", route_rule_revision_id: null, command_code: null, payload_digest: null, dependency_digest: quote.digest, subject_id: subjectId });
    s.initialApprovalBindings.push({ approvalId, source: approval });
    const rate = { id: rateId, tenant_id: tenant2, created_at: times.registered, created_by: actor4, from_currency_code: f.currency, to_currency_code: "CNY", rate: f.rate, effective_at: times.start, valid_until: times.end, source_kind: "manual_approved", source_key: fixtureKey + ":RATE:" + f.currency + "-CNY", source_digest: quote.digest, policy_revision_id: s.policyRevisionId, approval_id: approvalId };
    s.fxRates.push(rate);
    const rateRef = await store.add("rate_snapshot", { profileCode: fxSourceProfile, fixtureKey, table: "fx_rate_revision", row: rate, source: quote, approval, policy: s.policy, registeredAtMeaning: "declared_LOCAL_first_registration_sample_not_real_server_clock" });
    const sourceEventKey = fixtureKey + ":" + f.label, bank = await store.add("bank_statement", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, currencyCode: f.currency, bankAccount: account, paymentId, direction: f.direction, amount: f.paymentAmount, eventNamespace: "LOCAL-FX-BANK-SYNTHETIC", eventKey: sourceEventKey, valueDate: "2026-10-28", occurredAt: times.occurred, rootEventId: rootId, beneficiaries: [{ employeeId: employee, amount: f.paymentAmount, lineKey: f.label + ":employee", componentEventId: componentId }], actualExternalBankEvidence: false });
    const paymentReceipt = await initialFact(f.label, { kind: "payment", paymentId, bankAccountId, rootEventId: rootId });
    const payment = { id: paymentId, tenant_id: tenant2, created_at: times.occurred, updated_at: times.occurred, row_version: "9007199254742293", payment_no: "LOCAL-FX-" + f.label, direction: f.direction, partner_id: null, bank_account_id: bankAccountId, paid_on: "2026-10-28", amount: f.paymentAmount, currency_code: f.currency, method: "bank", status: "posted", journal_entry_id: null, legal_entity_id: legal, cash_vault_id: null, counterparty_kind: "employee", employee_id: employee, payroll_run_id: null, source_namespace: "LOCAL-FX-BANK-SYNTHETIC", source_event_key: sourceEventKey };
    s.payments.push(payment);
    const common = { tenant_id: tenant2, created_at: times.occurred, created_by: actor4, bank_account_id: bankAccountId, legal_entity_id: legal, payment_id: paymentId, currency_code: f.currency, event_namespace: payment.source_namespace, direction: f.direction, occurred_at: times.occurred, ...columns2(bank), command_revision_id: sid3(23), receipt_id: paymentReceipt };
    s.bankEvents.push({ ...common, id: rootId, event_key: sourceEventKey, event_kind: "payment_root", parent_event_id: null, amount: f.paymentAmount }, { ...common, id: componentId, event_key: sourceEventKey + ":" + f.label + ":employee", event_kind: "beneficiary_component", parent_event_id: rootId, amount: f.paymentAmount });
    const beneficiary = await store.add("beneficiary", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, paymentId, bankStatement: bank, bankRootId: rootId, bankComponentId: componentId, employeeId: employee, sourceLineKey: f.label + ":employee", confirmedAmount: f.paymentAmount, currencyCode: f.currency, valueDate: "2026-10-28", formalBeneficiaryIssuerIssued: false });
    const resolution = await store.add("line_resolution", { profileCode: fxSourceProfile, fixtureKey, lineId, revisionNo: "1", state: "confirmed", actualAmount: f.paymentAmount, valueDate: "2026-10-28", beneficiaryProof: beneficiary, sourceStatement: bank, formalSuccessIssuerIssued: false });
    const lineReceipt = await initialFact(f.label + ":line", { kind: "payment_counterparty_line", paymentId, lineId, revisionId });
    s.lines.push({ id: lineId, tenant_id: tenant2, created_at: times.occurred, created_by: actor4, payment_id: paymentId, payment_kind: "employee", employee_id: employee, single_employee_id: employee, payroll_run_id: null, legal_entity_id: legal, currency_code: f.currency, source_namespace: payment.source_namespace, source_event_key: sourceEventKey, source_line_key: f.label + ":employee", evidence_kind: "bank_line", bank_event_id: componentId, ...columns2(beneficiary), intended_use_revision_id: s.policyRevisionId, receipt_id: lineReceipt, version: "1", state: "confirmed", current_revision_id: revisionId });
    s.revisions.push({ id: revisionId, tenant_id: tenant2, created_at: times.occurred, created_by: actor4, line_id: lineId, revision_no: "1", previous_revision_id: null, state: "confirmed", actual_amount: f.paymentAmount, value_date: "2026-10-28", ...columns2(resolution, "resolution"), approval_binding_id: null, receipt_id: lineReceipt });
    const valuationId = uid7(), valuationReceipt = await initialFact(f.label + ":valuation", { kind: "payment_valuation_snapshot", paymentId, valuationId, rateId });
    s.valuations.push({ id: valuationId, tenant_id: tenant2, created_at: times.occurred, created_by: actor4, payment_id: paymentId, legal_entity_id: legal, revision_no: 1, original_currency_code: f.currency, functional_currency_code: "CNY", original_amount: f.paymentAmount, base_amount: f.payrollAmount, valuation_mode: "converted", rate: f.rate, rate_revision_id: rateId, policy_revision_id: s.policyRevisionId, rounding_policy_revision_id: s.policyRevisionId, algorithm_revision_id: sid3(22), valued_at: times.occurred, receipt_id: valuationReceipt });
    const calculation = evaluatePayrollConversionContent({ tenantId: tenant2, observedAt: times.observed, payrollCurrencyCode: "CNY", paymentCurrencyCode: f.currency, payrollAmount: f.payrollAmount, paymentAmount: f.paymentAmount, rate, roundingPolicyCode: conversionRoundingCode });
    const conversion = await store.add("conversion", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, paymentId, lineId, statementId: statement.id, paymentSource: bank, rateSnapshot: rateRef, observedAt: times.observed, calculation, paymentBindingScope: "actual_rows_within_this_declared_LOCAL_initial_universe", formalConversionIssuerIssued: false, formalBookFxAsserted: false });
    s.conversions.push({ paymentId, lineId, statementId: statement.id, conversion: { kind: "converted", payrollCurrencyCode: "CNY", paymentCurrencyCode: f.currency, payrollAmount: f.payrollAmount, paymentAmount: f.paymentAmount, fxRateRevisionId: rateId, conversion } });
  }
  const scopeId = uid7();
  s.scope = await store.add("scope", { profileCode: fxSourceProfile, fixtureKey, tenantId: tenant2, legalEntityId: legal, employeeId: employee, parentBaseScope: s.parentBaseScope, parentPublishedReader: s.parentPublishedReader, legalEntityProjection, bankAccountProjections: s.bankAccountProjections, times: copy11(times), collectionIds: Object.fromEntries(Object.keys(collections).map((k) => [k, s[k].map((r) => r.id)])), emptySets: emptySets2, documentIds: [...store.documents.map((d) => d.reference.documentRevisionId), scopeId], ...flags }, scopeId);
  return freeze(copy11(s));
}
async function verifyLocalFxSupplementContent(input, originInput, baseInput, baseDocumentsInput, documentsInput) {
  const s = freeze(copy11(input)), origin = freeze(copy11(originInput)), base = freeze(copy11(baseInput)), documents = freeze(copy11(documentsInput));
  await verifyLocalReconciliationSourceContent(base, origin, baseDocumentsInput);
  const tenant2 = origin.initialLedgerAtPublication.run.tenant_id, employee = origin.initialPaidProjection.statements[0].employeeId, statement = origin.original.effect.objects.payroll_employee_statement.find((r) => r.employee_id === employee), legal = statement.legal_entity_id, actor4 = base.accounts.find((a) => a.role === "author").id, approver = base.accounts.find((a) => a.role === "approver").id;
  const same5 = (a, b) => canonical(a) === canonical(b), equalIds = (a, b) => Array.isArray(a) && same5([...a].sort(), [...b].sort());
  if (s.profileCode !== fxSourceProfile || s.fixtureKey !== "LOCAL-FX-SUPPLEMENT:" + origin.reader.publicationCaseId || s.modelSha256 !== cashSourceModelSHA || !same5(s.parentBaseScope, base.scope) || !same5(s.parentPublishedReader, origin.reader) || !same5(s.times, times) || Object.keys(flags).some((k) => s[k] !== flags[k])) throw Error("\u5F02\u5E01\u521D\u59CB\u6765\u6E90\u7236/\u65F6\u523B/\u975E\u6388\u6743\u8FB9\u754C\u4E0D\u7B26");
  const expectedTop = ["profileCode", "fixtureKey", "modelSha256", "parentBaseScope", "parentPublishedReader", "legalEntityProjection", "times", "policyRevisionId", "bankAccountProjections", "initialReceiptEvidence", "initialApprovalBindings", "conversions", "policy", "scope", ...Object.keys(flags), ...Object.keys(collections), ...emptySets2];
  if (!equalIds(Object.keys(s), expectedTop)) throw Error("\u5F02\u5E01\u6765\u6E90\u9876\u5C42\u96C6\u5408\u7F3A\u5931\u6216\u591A\u4F59");
  const maps = {};
  for (const [k, table] of Object.entries(collections)) {
    if (!Array.isArray(s[k])) throw Error("\u5F02\u5E01\u5B9E\u9645\u96C6\u5408\u7F3A\u5931 " + k);
    const map = /* @__PURE__ */ new Map();
    for (const row of s[k]) {
      assertCashSourceRow(table, row);
      if (row.tenant_id !== tenant2 || map.has(row.id)) throw Error("\u5F02\u5E01\u884C\u91CD\u590D\u6216\u79DF\u6237\u4E0D\u7B26 " + k);
      map.set(row.id, row);
    }
    maps[k] = map;
  }
  for (const k of emptySets2) if (!Array.isArray(s[k]) || s[k].length) throw Error("\u5F02\u5E01\u521D\u59CB\u7A7A\u96C6\u4E0D\u662F\u5177\u540D\u7A7A\u96C6 " + k);
  for (const [k, map] of Object.entries(maps)) if (base[k]?.some((r) => map.has(r.id))) throw Error("\u5F02\u5E01\u6E90\u4E0D\u5F97\u8986\u76D6\u539F\u94F6\u884C\u8EAB\u4EFD " + k);
  const unique = (rows, keys) => {
    const seen = /* @__PURE__ */ new Set();
    for (const row of rows) {
      const value = canonical(keys.map((k) => row[k]));
      if (seen.has(value)) throw Error("\u5F02\u5E01/\u539F\u94F6\u884C\u8054\u5408\u81EA\u7136\u952E\u51B2\u7A81 " + keys.join(","));
      seen.add(value);
    }
  };
  for (const [k, keys] of [["payments", ["tenant_id", "source_namespace", "source_event_key"]], ["payments", ["tenant_id", "direction", "payment_no"]], ["valuations", ["tenant_id", "payment_id", "revision_no"]], ["lines", ["tenant_id", "source_namespace", "source_event_key", "source_line_key"]], ["revisions", ["tenant_id", "line_id", "revision_no"]], ["fxRates", ["tenant_id", "source_digest"]], ["fxRates", ["tenant_id", "source_kind", "source_key"]]]) unique([...base[k] ?? [], ...s[k]], keys);
  const docs = /* @__PURE__ */ new Map();
  for (const d of documents) {
    if (!equalIds(Object.keys(d), ["reference", "codec", "localSchemaRole", "formalIssuerIssued", "body"]) || !d.reference || !uuid(d.reference.documentRevisionId) || !equalIds(Object.keys(d.reference), ["documentRevisionId", "schemaRevisionId", "digest"]) || !roles6.includes(d.localSchemaRole) || docs.has(d.reference.documentRevisionId) || d.codec !== fxSourceProfile + "." + d.localSchemaRole || d.reference.schemaRevisionId !== sid3(1e3 + roles6.indexOf(d.localSchemaRole)) || d.formalIssuerIssued !== false || d.body.profileCode !== fxSourceProfile || d.body.fixtureKey !== s.fixtureKey || await digest(d.body) !== d.reference.digest) throw Error("\u5F02\u5E01\u6587\u6863\u89D2\u8272/\u6B63\u6587\u6458\u8981\u4E0D\u7B26");
    docs.set(d.reference.documentRevisionId, d);
  }
  const resolve = (ref, role) => {
    const d = docs.get(ref?.documentRevisionId);
    if (!d || d.localSchemaRole !== role || !same5(d.reference, ref)) throw Error("\u5F02\u5E01\u5B8C\u6574DocRef/\u89D2\u8272\u672A\u547D\u4E2D " + role);
    return d.body;
  };
  const scope = resolve(s.scope, "scope"), policy = resolve(s.policy, "policy"), expectedLegal = { id: legal, tenantId: tenant2, functionalCurrencyCode: "CNY", meaning: "declared_LOCAL_legal_entity_functional_currency", formalLegalEntitySourceIssued: false };
  if (!same5(s.legalEntityProjection, expectedLegal) || !same5(scope, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, legalEntityId: legal, employeeId: employee, parentBaseScope: s.parentBaseScope, parentPublishedReader: s.parentPublishedReader, legalEntityProjection: expectedLegal, bankAccountProjections: s.bankAccountProjections, times, collectionIds: scope.collectionIds, emptySets: emptySets2, documentIds: scope.documentIds, ...flags })) throw Error("\u5F02\u5E01scope\u6CD5\u4EBA\u672C\u4F4D/\u539F\u7236\u4E0D\u7B26");
  if (!equalIds(scope.documentIds, docs.keys()) || !equalIds(Object.keys(scope.collectionIds), Object.keys(collections))) throw Error("\u5F02\u5E01\u6587\u6863\u6216\u96C6\u5408\u5168\u96C6\u4E0D\u95ED\u5408");
  for (const k of Object.keys(collections)) if (!equalIds(scope.collectionIds[k], maps[k].keys())) throw Error("\u5F02\u5E01scope\u5B9E\u9645\u96C6\u5408\u672A\u9F50 " + k);
  if (s.policyRevisionId !== sid3(20) || !same5(policy, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, legalEntityId: legal, payrollCurrencyCode: "CNY", functionalCurrencyCode: "CNY", policyRevisionId: s.policyRevisionId, conversionRoundingCode, recognizeAlreadyOccurredOnly: true, bankAccountProjectionIsNotRegistration: true, policyPhysicalRowProvided: false, formalPolicyIssued: false })) throw Error("\u5F02\u5E01\u5177\u540D\u653F\u7B56\u4E0D\u7B26");
  const counts = { payments: 2, valuations: 2, bankEvents: 4, lines: 2, revisions: 2, fxRates: 2, initialReceipts: 6, initialApprovals: 2, subjects: 2 };
  for (const [k, count] of Object.entries(counts)) if (s[k].length !== count) throw Error("\u5F02\u5E01\u672C\u5177\u540D\u521D\u59CB\u5168\u96C6\u8BA1\u6570\u4E0D\u7B26 " + k);
  if (documents.length !== 22 || s.bankAccountProjections.length !== 2 || s.initialReceiptEvidence.length !== 6 || s.initialApprovalBindings.length !== 2 || s.conversions.length !== 2) throw Error("\u5F02\u5E01\u8BC1\u636E/\u7EF4\u5EA6/\u8F6C\u6362\u5168\u96C6\u4E0D\u7B26");
  const accounts = /* @__PURE__ */ new Map();
  for (const a of s.bankAccountProjections) {
    if (accounts.has(a.id) || a.id === base.bankAccountProjection.id || a.tenantId !== tenant2 || a.legalEntityId !== legal || !["USD", "GBP"].includes(a.currencyCode) || a.meaning !== "declared_LOCAL_already_used_bank_account_identity_dimension" || a.formalAccountRegistrationIssued !== false || a.securityChainResolved !== false || Object.keys(a).length !== 7) throw Error("\u5F02\u5E01\u8D26\u6237\u987B\u72EC\u7ACB\u5177\u540D\u540C\u6CD5\u4EBA\u5E01\u7EF4\u5EA6\uFF0C\u4E0D\u5192\u5B89\u5168\u767B\u8BB0");
    accounts.set(a.id, a);
  }
  const receiptEvidence = /* @__PURE__ */ new Map();
  for (const binding of s.initialReceiptEvidence) {
    if (!equalIds(Object.keys(binding), ["receiptId", "source"]) || receiptEvidence.has(binding.receiptId)) throw Error("\u5F02\u5E01\u521D\u59CB\u56DE\u6267\u7ED1\u5B9A\u91CD\u590D");
    const row = maps.initialReceipts.get(binding.receiptId), body = resolve(binding.source, "initial_fact");
    if (!row || row.created_at !== times.occurred || row.row_version !== "1" || row.command_code !== "LOCAL.fxSupplementInitialFact" || row.idempotency_key !== row.id || row.payload_digest !== binding.source.digest || row.actor_id !== actor4 || row.outcome !== "local_fixture_initial" || row.completed_at !== null || body.meaning !== "declared_synthetic_initial_fact_not_new_command_effect" || body.formalReceiptIssued !== false) throw Error("\u5F02\u5E01\u521D\u59CB\u56DE\u6267\u4E0D\u662F\u56FA\u5B9ALOCAL\u4E8B\u5B9E");
    receiptEvidence.set(row.id, body);
  }
  const checkReceipt = (id2, label, target) => {
    const body = receiptEvidence.get(id2);
    if (!body || !same5(body, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, label, target, meaning: "declared_synthetic_initial_fact_not_new_command_effect", formalReceiptIssued: false })) throw Error("\u5F02\u5E01\u56DE\u6267\u89D2\u8272/\u5B9E\u9645\u76EE\u6807\u4E0D\u7B26");
  };
  const usedDocIds = /* @__PURE__ */ new Set([s.policy.documentRevisionId, s.scope.documentRevisionId, ...s.initialReceiptEvidence.map((r) => r.source.documentRevisionId)]), usedReceipts = /* @__PURE__ */ new Set(), usedAccounts = /* @__PURE__ */ new Set(), usedRates = /* @__PURE__ */ new Set(), usedApprovals = /* @__PURE__ */ new Set(), usedSubjects = /* @__PURE__ */ new Set();
  const use = (ref, role) => {
    usedDocIds.add(ref.documentRevisionId);
    return resolve(ref, role);
  };
  for (const f of facts2) {
    const p = s.payments.find((p2) => p2.currency_code === f.currency), account = p && accounts.get(p.bank_account_id), line = p && s.lines.find((l) => l.payment_id === p.id), v = p && s.valuations.find((v2) => v2.payment_id === p.id), rate = s.fxRates.find((r) => r.from_currency_code === f.currency), revision = line && maps.revisions.get(line.current_revision_id), entry = p && s.conversions.find((c2) => c2.paymentId === p.id);
    if (!p || !account || !line || !v || !rate || !revision || !entry || p.amount !== f.paymentAmount || p.direction !== f.direction || p.currency_code !== account.currencyCode || p.counterparty_kind !== "employee" || p.employee_id !== employee || p.partner_id !== null || p.payroll_run_id !== null || p.cash_vault_id !== null || p.method !== "bank" || p.status !== "posted" || p.legal_entity_id !== legal || p.paid_on !== "2026-10-28" || p.payment_no !== "LOCAL-FX-" + f.label || p.created_at !== times.occurred || p.updated_at !== times.occurred || p.row_version !== "9007199254742293" || p.journal_entry_id !== null || p.source_namespace !== "LOCAL-FX-BANK-SYNTHETIC" || p.source_event_key !== s.fixtureKey + ":" + f.label) throw Error("\u5F02\u5E01\u539F\u6B3E/\u8D26\u6237/\u5458\u5DE5/\u4E8B\u5B9E\u91CF\u4E0D\u7B26");
    usedAccounts.add(account.id);
    usedRates.add(rate.id);
    usedReceipts.add(v.receipt_id);
    usedReceipts.add(line.receipt_id);
    const root = s.bankEvents.find((e) => e.payment_id === p.id && e.event_kind === "payment_root"), component = s.bankEvents.find((e) => e.payment_id === p.id && e.event_kind === "beneficiary_component");
    if (!root || !component || root.parent_event_id !== null || component.parent_event_id !== root.id || root.event_key !== p.source_event_key || component.event_key !== p.source_event_key + ":" + f.label + ":employee") throw Error("\u5F02\u5E01\u94F6\u884C\u6839\u5B50\u5B9E\u9645\u7236\u4E0D\u7B26");
    const bankRef = refFrom(root), bank = use(bankRef, "bank_statement");
    usedReceipts.add(root.receipt_id);
    checkReceipt(root.receipt_id, f.label, { kind: "payment", paymentId: p.id, bankAccountId: account.id, rootEventId: root.id });
    if (!same5(bank, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, legalEntityId: legal, currencyCode: f.currency, bankAccount: account, paymentId: p.id, direction: f.direction, amount: f.paymentAmount, eventNamespace: p.source_namespace, eventKey: p.source_event_key, valueDate: "2026-10-28", occurredAt: times.occurred, rootEventId: root.id, beneficiaries: [{ employeeId: employee, amount: f.paymentAmount, lineKey: f.label + ":employee", componentEventId: component.id }], actualExternalBankEvidence: false })) throw Error("\u5F02\u5E01\u94F6\u884C\u539F\u6587/\u53D7\u76CA\u5206\u91CF\u4E0D\u7B26");
    for (const e of [root, component]) if (e.created_at !== times.occurred || e.created_by !== actor4 || e.bank_account_id !== account.id || e.legal_entity_id !== legal || e.payment_id !== p.id || e.currency_code !== f.currency || e.event_namespace !== p.source_namespace || e.direction !== f.direction || e.occurred_at !== times.occurred || e.amount !== p.amount || e.command_revision_id !== sid3(23) || e.receipt_id !== root.receipt_id || !same5(refFrom(e), bankRef)) throw Error("\u5F02\u5E01\u94F6\u884C\u4E8B\u4EF6\u590D\u5408\u6B3E/\u8D26\u6237/\u6CD5\u4EBA/\u5E01/\u65B9\u5411\u7236\u4E0D\u7B26");
    const beneficiary = use(refFrom(line), "beneficiary"), resolutionRef = refFrom(revision, "resolution"), resolution = use(resolutionRef, "line_resolution");
    if (line.created_at !== times.occurred || line.created_by !== actor4 || line.payment_kind !== "employee" || line.employee_id !== employee || line.single_employee_id !== employee || line.payroll_run_id !== null || line.legal_entity_id !== legal || line.currency_code !== f.currency || line.source_namespace !== p.source_namespace || line.source_event_key !== p.source_event_key || line.source_line_key !== f.label + ":employee" || line.evidence_kind !== "bank_line" || line.bank_event_id !== component.id || line.intended_use_revision_id !== s.policyRevisionId || line.version !== "1" || line.state !== "confirmed" || revision.created_at !== times.occurred || revision.created_by !== actor4 || revision.line_id !== line.id || revision.revision_no !== "1" || revision.previous_revision_id !== null || revision.state !== "confirmed" || revision.actual_amount !== f.paymentAmount || revision.value_date !== "2026-10-28" || revision.approval_binding_id !== null || revision.receipt_id !== line.receipt_id) throw Error("\u5F02\u5E01\u7A33\u5B9A\u6210\u529F\u884C/\u5F53\u524D\u786E\u8BA4\u7248\u4E0D\u7B26");
    if (!same5(beneficiary, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, paymentId: p.id, bankStatement: bankRef, bankRootId: root.id, bankComponentId: component.id, employeeId: employee, sourceLineKey: line.source_line_key, confirmedAmount: f.paymentAmount, currencyCode: f.currency, valueDate: "2026-10-28", formalBeneficiaryIssuerIssued: false }) || !same5(resolution, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, lineId: line.id, revisionNo: "1", state: "confirmed", actualAmount: f.paymentAmount, valueDate: "2026-10-28", beneficiaryProof: refFrom(line), sourceStatement: bankRef, formalSuccessIssuerIssued: false })) throw Error("\u5F02\u5E01\u5458\u5DE5\u53D7\u76CA/\u6210\u529F\u884C\u6B63\u6587\u4E0D\u7B26");
    checkReceipt(line.receipt_id, f.label + ":line", { kind: "payment_counterparty_line", paymentId: p.id, lineId: line.id, revisionId: revision.id });
    checkReceipt(v.receipt_id, f.label + ":valuation", { kind: "payment_valuation_snapshot", paymentId: p.id, valuationId: v.id, rateId: rate.id });
    if (!equalIds(Object.keys(entry), ["paymentId", "lineId", "statementId", "conversion"]) || entry.lineId !== line.id || entry.statementId !== statement.id) throw Error("\u5F02\u5E01\u8F6C\u6362\u7ED1\u5B9A\u5B9E\u9645\u6210\u529F\u884C\u6216\u8D23\u4EFB\u4E0D\u7B26");
    const c = entry.conversion, conversion = use(c.conversion, "conversion"), rateRef = conversion.rateSnapshot, rateBody = use(rateRef, "rate_snapshot"), quote = use(rateBody.source, "rate_source"), approval = use(rateBody.approval, "rate_approval"), approvalRow = maps.initialApprovals.get(rate.approval_id), subject = approvalRow && maps.subjects.get(approvalRow.subject_id), binding = s.initialApprovalBindings.find((b) => b.approvalId === rate.approval_id);
    if (!approvalRow || !subject || !binding || !same5(binding, { approvalId: approvalRow.id, source: rateBody.approval }) || !same5(rateBody, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, table: "fx_rate_revision", row: rate, source: rateBody.source, approval: rateBody.approval, policy: s.policy, registeredAtMeaning: "declared_LOCAL_first_registration_sample_not_real_server_clock" })) throw Error("\u5F02\u5E01\u7387/\u521D\u59CB\u6279\u51C6\u5B8C\u6574\u7236\u4E0D\u7B26");
    usedApprovals.add(approvalRow.id);
    usedSubjects.add(subject.id);
    if (!same5(rate, { id: rate.id, tenant_id: tenant2, created_at: times.registered, created_by: actor4, from_currency_code: f.currency, to_currency_code: "CNY", rate: f.rate, effective_at: times.start, valid_until: times.end, source_kind: "manual_approved", source_key: s.fixtureKey + ":RATE:" + f.currency + "-CNY", source_digest: rateBody.source.digest, policy_revision_id: s.policyRevisionId, approval_id: approvalRow.id }) || !same5(quote, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, sourceKind: "manual_approved", sourceKey: rate.source_key, fromCurrencyCode: f.currency, toCurrencyCode: "CNY", rate: f.rate, effectiveAt: times.start, validUntil: times.end, quoteObservedAt: times.quote, meaning: "declared_synthetic_quote_not_external_issuer", formalIssuerIssued: false })) throw Error("\u5F02\u5E01\u7387\u5B9E\u9645\u539F\u5E01\u65B9\u5411/\u539F\u503C/\u6765\u6E90/\u767B\u8BB0\u65F6\u523B\u4E0D\u7B26");
    if (!same5(approval, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, legalEntityId: legal, rateId: rate.id, approvalId: approvalRow.id, subjectId: subject.id, requesterId: actor4, approverId: approver, approvedAt: times.approved, policyRevisionId: s.policyRevisionId, policy: s.policy, rateSource: rateBody.source, formalApprovalIssued: false }) || !same5(approvalRow, { id: approvalRow.id, tenant_id: tenant2, created_at: times.approved, updated_at: times.approved, row_version: "1", requester_id: actor4, workflow_code: "LOCAL-FX-INITIAL-RATE", workflow_version: 1, status: "approved", route_rule_revision_id: null, command_code: null, payload_digest: null, dependency_digest: rateBody.source.digest, subject_id: subject.id }) || !same5(subject, { id: subject.id, tenant_id: tenant2, created_at: times.quote, row_version: "1", subject_kind: "fx_rate_revision", object_id: rate.id })) throw Error("\u5F02\u5E01\u7387\u5408\u6210\u6279\u51C6/\u76EE\u5F55\u8EAB\u4EFD\u4E0D\u7B26\uFF0C\u4E0D\u5192\u65B0\u6E05\u507F\u6279\u51C6");
    const calculation = evaluatePayrollConversionContent({ tenantId: tenant2, observedAt: times.observed, payrollCurrencyCode: "CNY", paymentCurrencyCode: f.currency, payrollAmount: f.payrollAmount, paymentAmount: f.paymentAmount, rate, roundingPolicyCode: conversionRoundingCode });
    if (!same5(c, { kind: "converted", payrollCurrencyCode: "CNY", paymentCurrencyCode: f.currency, payrollAmount: f.payrollAmount, paymentAmount: f.paymentAmount, fxRateRevisionId: rate.id, conversion: c.conversion }) || !same5(conversion, { profileCode: fxSourceProfile, fixtureKey: s.fixtureKey, tenantId: tenant2, legalEntityId: legal, paymentId: p.id, lineId: line.id, statementId: statement.id, paymentSource: bankRef, rateSnapshot: rateRef, observedAt: times.observed, calculation, paymentBindingScope: "actual_rows_within_this_declared_LOCAL_initial_universe", formalConversionIssuerIssued: false, formalBookFxAsserted: false })) throw Error("\u5F02\u5E01\u8F6C\u6362\u672A\u7ED1\u5B9A\u5B9E\u9645\u540C\u6B3E\u884C\u8D23\u4EFB\u4E0E\u4E24\u5E01\u5206\u91CF");
    if (v.created_at !== times.occurred || v.created_by !== actor4 || v.legal_entity_id !== legal || v.revision_no !== 1 || v.original_currency_code !== f.currency || v.functional_currency_code !== s.legalEntityProjection.functionalCurrencyCode || v.original_amount !== f.paymentAmount || v.base_amount !== amount(halfUp(decimal(f.paymentAmount) * decimal(rate.rate, 6), 1000000n)) || v.valuation_mode !== "converted" || v.rate !== f.rate || v.rate_revision_id !== rate.id || v.policy_revision_id !== s.policyRevisionId || v.rounding_policy_revision_id !== s.policyRevisionId || v.algorithm_revision_id !== sid3(22) || v.valued_at !== times.occurred) throw Error("\u5F02\u5E01\u539F\u4ED8\u6B3E\u4F30\u503C\u672A\u4FDD\u539F\u5E01/\u771F\u5B9E\u58F0\u660E\u672C\u4F4D/\u539F\u7387/\u521D\u6B21\u65F6\u523B");
  }
  if (usedDocIds.size !== docs.size || usedReceipts.size !== 6 || usedAccounts.size !== 2 || usedRates.size !== 2 || usedApprovals.size !== 2 || usedSubjects.size !== 2) throw Error("\u5F02\u5E01\u5168\u96C6\u6709\u672A\u6D88\u8D39/\u91CD\u590D\u8EAB\u4EFD\u6216\u6E38\u79BB\u8BC1\u636E");
  return freeze({ contentOnly: true, profileCode: fxSourceProfile, paymentCount: 2, rateCount: 2, documentCount: docs.size, registeredAt: times.registered, observedAt: times.observed, paymentBindingVerifiedWithinDeclaredFixture: true, ...flags });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationInitialComposition.mjs
var uuid2 = (v) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
var copy12 = (x) => structuredClone(x);
var same3 = (a, b) => canonical(a) === canonical(b);
var typed = { payments: "payment", valuations: "payment_valuation_snapshot", bankEvents: "payment_bank_event", lines: "payment_counterparty_line", revisions: "payment_counterparty_line_revision", initialReceipts: "command_receipt", initialApprovals: "approval_instance", subjects: "business_subject", cashVaults: "cash_vault", cashCustodies: "cash_vault_custody_event", cashMovements: "cash_account_movement", fxRates: "fx_rate_revision" };
async function composeLocalPayrollInitialContent(input) {
  const x = freeze(copy12(input));
  if (!same3(Object.keys(x).sort(), ["origin", "base", "baseDocuments", "cash", "cashDocuments", "fx", "fxDocuments"].sort())) throw Error("\u8054\u5408\u521D\u59CB\u6765\u6E90\u5FC5\u987B\u663E\u5F0F\u539F\u7236\u53CA\u4E09\u5957\u5B8C\u6574\u6765\u6E90/\u539F\u4EF6");
  const exact = (value, keys) => value && same3(Object.keys(value).sort(), keys.slice().sort());
  const baseKeys = ["profileCode", "fixtureKey", "sourceOnlyNotCurrentHeads", "scope", "policy", "policyRevisionId", "accounts", "bankAccountProjection", "payments", "valuations", "bankEvents", "lines", "revisions", "initialReceipts", "initialReceiptEvidence", "initialApprovals", "initialApprovalBindings", "subjects", "payrollAllocations", "financialDocuments", "allocationValuations", "purposeAttributions", "settlementAllocations", "settlementReversals", "useScopes", "useEvents", "otherConsumers", "selections", "newClearingApprovalGranted", "nativeSourceUsedGatesPassed", "formalBankOrIssuerIssued"];
  const cashKeys = ["profileCode", "fixtureKey", "modelSha256", "parentBaseScope", "parentPublishedReader", "siteProjection", "policyRevisionId", "sourceOnlyNotCurrentHeads", "sourceAuthorityEstablished", "newClearingApprovalGranted", "formalSignatureVerified", "formalIssuerIssued", "balanceStatus", "paymentEvidenceCashReceiptMapping", "payments", "valuations", "cashVaults", "cashCustodies", "cashMovements", "lines", "revisions", "initialReceipts", "initialReceiptEvidence", "subjects", "cashReceipts", "payrollAllocations", "financialDocuments", "allocationValuations", "settlementAllocations", "settlementReversals", "useScopes", "useEvents", "otherConsumers", "purposeAttributions", "approvedOpenings", "approvedBalanceCuts", "policy", "scope"];
  if (!exact(x.base, baseKeys) || !exact(x.cash, cashKeys)) throw Error("\u8054\u5408\u6765\u6E90\u53EA\u63A5\u53D7\u5177\u540Dprofile\u51C6\u786E\u9876\u5C42\uFF0C\u672A\u77E5\u5143\u6570\u636E\u4E0D\u4F5C\u8BED\u4E49\u6839");
  await verifyLocalReconciliationSourceContent(x.base, x.origin, x.baseDocuments);
  await verifyLocalCashSupplementContent(x.cash, x.origin, x.base, x.baseDocuments, x.cashDocuments);
  await verifyLocalFxSupplementContent(x.fx, x.origin, x.base, x.baseDocuments, x.fxDocuments);
  const data = copy12(x.base);
  for (const k of ["payments", "valuations", "lines", "revisions", "initialReceipts", "subjects", "initialReceiptEvidence"]) data[k].push(...copy12(x.cash[k]));
  for (const k of ["cashVaults", "cashCustodies", "cashMovements", "cashReceipts"]) data[k] = copy12(x.cash[k]);
  for (const k of ["payments", "valuations", "bankEvents", "lines", "revisions", "initialReceipts", "initialApprovals", "subjects", "initialReceiptEvidence", "initialApprovalBindings"]) data[k].push(...copy12(x.fx[k]));
  data.fxRates = copy12(x.fx.fxRates);
  data.fxBankAccountProjections = copy12(x.fx.bankAccountProjections);
  data.cashInitialSourceScope = copy12(x.cash.scope);
  data.cashInitialPolicy = copy12(x.cash.policy);
  data.cashSourceProfile = x.cash.profileCode;
  data.fxInitialSourceScope = copy12(x.fx.scope);
  data.fxInitialPolicy = copy12(x.fx.policy);
  data.fxSourceProfile = x.fx.profileCode;
  data.legalEntityProjection = copy12(x.fx.legalEntityProjection);
  const maps = {};
  for (const [k, table] of Object.entries(typed)) {
    if (!Array.isArray(data[k])) throw Error("\u8054\u5408\u6765\u6E90\u7F3A\u5177\u540D\u5B9E\u4F53\u96C6\u5408 " + k);
    const ids = /* @__PURE__ */ new Set();
    for (const row of data[k]) {
      assertCashSourceRow(table, row);
      if (ids.has(row.id)) throw Error("\u8054\u5408\u6765\u6E90\u540C\u8868PK\u78B0\u649E " + k);
      ids.add(row.id);
    }
    maps[k] = ids;
  }
  const unique = (rows2, keys, label) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of rows2) {
      const key = canonical(keys.map((k) => r[k]));
      if (seen.has(key)) throw Error("\u8054\u5408\u6765\u6E90\u81EA\u7136\u952E\u78B0\u649E " + label);
      seen.add(key);
    }
  };
  for (const [k, keys] of [["payments", ["tenant_id", "source_namespace", "source_event_key"]], ["payments", ["tenant_id", "direction", "payment_no"]], ["valuations", ["tenant_id", "payment_id", "revision_no"]], ["bankEvents", ["tenant_id", "event_namespace", "event_key"]], ["lines", ["tenant_id", "source_namespace", "source_event_key", "source_line_key"]], ["revisions", ["tenant_id", "line_id", "revision_no"]], ["cashMovements", ["tenant_id", "cash_vault_id", "source_event_key"]], ["fxRates", ["tenant_id", "source_digest"]], ["fxRates", ["tenant_id", "source_kind", "source_key"]]]) unique(data[k], keys, k);
  const accounts = [{ id: x.base.bankAccountProjection.id, tenantId: x.base.bankAccountProjection.tenant_id, legalEntityId: x.base.bankAccountProjection.legal_entity_id, currencyCode: x.base.bankAccountProjection.currency_code }, ...copy12(x.fx.bankAccountProjections)];
  unique(accounts, ["id"], "bank account identity projection");
  for (const p of data.payments.filter((p2) => p2.method === "bank")) {
    const a = accounts.find((a2) => a2.id === p.bank_account_id);
    if (!a || a.tenantId !== p.tenant_id || a.legalEntityId !== p.legal_entity_id || a.currencyCode !== p.currency_code) throw Error("\u8054\u5408\u6765\u6E90\u94F6\u884C\u6B3E\u672A\u6838\u540C\u8D26\u6237\u6CD5\u4EBA\u5E01\u6295\u5F71");
  }
  const documents = [...copy12(x.baseDocuments), ...copy12(x.cashDocuments), ...copy12(x.fxDocuments)], documentIds = /* @__PURE__ */ new Set();
  for (const d of documents) {
    if (!same3(Object.keys(d).sort(), ["reference", "codec", "localSchemaRole", "formalIssuerIssued", "body"].sort()) || !exact(d.reference, ["documentRevisionId", "schemaRevisionId", "digest"]) || !uuid2(d.reference.documentRevisionId) || !uuid2(d.reference.schemaRevisionId) || documentIds.has(d.reference.documentRevisionId)) throw Error("\u8054\u5408\u6765\u6E90\u6587\u6863\u5C01\u5957/\u8DE8\u6E90\u8EAB\u4EFD\u78B0\u649E");
    documentIds.add(d.reference.documentRevisionId);
  }
  for (const row of [...data.initialReceipts, ...data.initialApprovals]) if (documentIds.has(row.id)) throw Error("\u6587\u6863ID\u4E0D\u80FD\u5192\u8054\u5408\u521D\u59CB\u56DE\u6267/\u6279\u51C6\u5B9E\u4F53");
  const paidRef = x.origin.initialPaidExplanation, paidDocument = x.origin.original.effect.documents.find((d) => same3(d.reference, paidRef));
  if (!paidDocument || await digest(paidDocument.body) !== paidRef.digest) throw Error("\u8054\u5408\u5916\u90E8\u539F\u5DF2\u4ED8\u89E3\u91CA\u4E0D\u662F\u5B9E\u9645\u539F\u4EF6");
  const own = new Map(documents.map((d) => [d.reference.documentRevisionId, d])), external = /* @__PURE__ */ new Map([[paidRef.documentRevisionId, paidDocument]]), reached = /* @__PURE__ */ new Set(), pending = [];
  const visit = (id2, ref = null, schemaId = null, bodyDigest = null, allowExternal = false) => {
    if (id2 === null || id2 === void 0) return;
    const d = own.get(id2) ?? (allowExternal ? external.get(id2) : null);
    if (!d || ref && (!exact(ref, ["documentRevisionId", "schemaRevisionId", "digest"]) || !same3(ref, d.reference)) || schemaId && schemaId !== d.reference.schemaRevisionId || bodyDigest && bodyDigest !== d.reference.digest) throw Error("\u8054\u5408\u5F15\u7528\u5B8C\u6574\u8EAB\u4EFD\u672A\u89E3\u6790");
    if (own.has(id2) && !reached.has(id2)) {
      reached.add(id2);
      pending.push(id2);
    }
  };
  const full = (ref, allowExternal = false) => {
    if (!exact(ref, ["documentRevisionId", "schemaRevisionId", "digest"]) || !uuid2(ref.documentRevisionId) || !uuid2(ref.schemaRevisionId) || typeof ref.digest !== "string" || !/^[0-9a-f]{64}$/.test(ref.digest)) throw Error("\u8054\u5408\u5FC5\u9700\u5B8C\u6574DocRef\u7F3A\u5931\u6216\u5F62\u72B6\u4E0D\u7B26");
    if (allowExternal && !same3(ref, paidRef)) throw Error("\u8054\u5408\u5916\u90E8\u539F\u5DF2\u4ED8\u89E3\u91CA\u89D2\u8272\u6216\u539F\u4EF6\u8EAB\u4EFD\u4E0D\u7B26");
    visit(ref.documentRevisionId, ref, null, null, allowExternal);
  };
  const rows = (source) => {
    for (const key of ["bankEvents", "lines", "revisions", "payrollAllocations", "cashVaults", "cashCustodies", "cashMovements"]) {
      if (!source[key]) continue;
      for (const row of source[key]) {
        for (const prefix of ["source", "resolution", "payment_evidence", "conversion"]) if (row[prefix + "_document_revision_id"]) visit(row[prefix + "_document_revision_id"], null, row[prefix + "_schema_revision_id"], row[prefix + "_digest"]);
        for (const key2 of ["bank_statement_document_revision_id", "evidence_revision_id", "creation_evidence_revision_id", "count_evidence_revision_id", "old_confirmation_revision_id", "new_confirmation_revision_id", "watermark_document_revision_id"]) if (row[key2]) visit(row[key2]);
      }
    }
  };
  for (const source of [x.base, x.cash, x.fx]) {
    full(source.scope);
    full(source.policy);
    for (const r of source.initialReceiptEvidence) full(r.source);
    for (const r of source.initialApprovalBindings ?? []) full(r.source);
    rows(source);
  }
  for (const r of x.cash.cashReceipts) {
    full(r.source);
    full(r.paymentEvidence.cashReceipt);
    full(r.paymentEvidence.beneficiaryProof);
  }
  for (const r of x.fx.conversions) full(r.conversion.conversion);
  const roleEdges = {
    "PAYROLL-RECONCILE-LOCAL161.1": { initial_scope: [], policy: [], bank_statement: [], beneficiary: ["bankStatement"], line_resolution: ["beneficiaryProof", "sourceStatement"], conversion: [], initial_receipt: [], prior_allocation_authority: ["originalPublicationPaidExplanation"], payment_evidence: ["bankEvent.evidence", "bankStatement", "beneficiaryProof"] },
    "PAYROLL-CASH-SOURCE-LOCAL161.1": { policy: [], fixture_fact: [], vault_creation: [], custody_confirmation: [], custody_watermark: [], employee_receipt: [], movement_evidence: [], beneficiary_identity: [], cash_receipt_aggregate: ["signedReceipt", "actualCashMovementEvidence", "beneficiaryIdentityEvidence"], line_resolution: ["sourceReceipt", "beneficiaryProof"], scope: ["parentBaseScope"] },
    "PAYROLL-FX-SOURCE-LOCAL161.1": { policy: [], rate_source: [], rate_approval: ["policy", "rateSource"], rate_snapshot: ["source", "approval", "policy"], initial_fact: [], bank_statement: [], beneficiary: ["bankStatement"], line_resolution: ["beneficiaryProof", "sourceStatement"], conversion: ["paymentSource", "rateSnapshot"], scope: ["parentBaseScope"] }
  };
  while (pending.length) {
    const d = own.get(pending.pop()), profile = d.codec.slice(0, -(d.localSchemaRole.length + 1)), paths = roleEdges[profile]?.[d.localSchemaRole];
    if (!paths) throw Error("\u8054\u5408\u5F15\u7528\u89D2\u8272\u7F3A\u5177\u540D\u8BED\u4E49\u8FB9");
    for (const path of paths) full(path.split(".").reduce((v, k) => v?.[k], d.body), profile === "PAYROLL-RECONCILE-LOCAL161.1" && d.localSchemaRole === "prior_allocation_authority" && path === "originalPublicationPaidExplanation");
  }
  if (reached.size !== documents.length) throw Error("\u8054\u5408\u6765\u6E90\u5B58\u5728\u672A\u88AB\u5B9E\u9645\u8BED\u4E49\u5F15\u7528\u7684\u5B64\u7ACB\u6587\u6863");
  const initialBudgets = data.payments.map((p) => collectReconciliationBudgetContent(data, p.id));
  const composition = { profileCode: "PAYROLL-INITIAL-COMPOSITION-LOCAL161.1", parentPublishedReader: copy12(x.origin.reader), baseScope: copy12(x.base.scope), cashScope: copy12(x.cash.scope), fxScope: copy12(x.fx.scope), collectionIds: Object.fromEntries(Object.keys(typed).map((k) => [k, data[k].map((r) => r.id)])), documentIds: [...documentIds], declaredInitialCompositionVerified: true, semanticReferenceClosureVerified: true, liveSourceCompletenessEstablished: false, sourceAuthorityEstablished: false, currentWriterAuthorized: false, fullPhysicalFKClosureEstablished: false };
  return freeze({ composition, compositionDigest: await digest(composition), data, documents, initialBudgets, contentOnly: true, doesNotGrantExecution: true });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxOperations.mjs
var copy13 = (x) => structuredClone(x);
var same4 = (a, b) => canonical(a) === canonical(b);
function assertLocalRateObservation(value) {
  const m2 = typeof value === "string" && /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!m2 || !dateOnly(m2[1]) || +m2[2] > 23 || +m2[3] > 59 || +m2[4] > 59 || !Number.isFinite(Date.parse(value))) throw Error("\u5408\u6210\u8D44\u6599\u89C2\u5BDF\u65F6\u523B\u987B\u771F\u5B9E\u5E26\u65F6\u533A\u65E5\u671F");
  return value;
}
function assertPrivateAppendHistory(data, initialRows, snapshotRefs, resolve, controls = null, initialControls = null) {
  const ordered = initialRows.map((a) => a.id), known = new Set(ordered), expectedRows = copy13(initialRows);
  let expectedControls = initialControls && copy13(initialControls);
  for (let i = 0; i < snapshotRefs.length; i++) {
    const snapshot = resolve(snapshotRefs[i]), response = snapshot.response, trace = resolve({ documentRevisionId: response.sourceUsed.id, schemaRevisionId: response.sourceUsed.contentSchemaRevisionId, digest: response.sourceUsed.contentDigest }), frame5 = resolve(trace.inputSourceFrame), objects = resolve(trace.actualObjects);
    if (!same4(frame5.actualCompletedSnapshotRefs, snapshotRefs.slice(0, i)) || !same4(frame5.actualCurrentData.payrollAllocations, expectedRows)) throw Error("\u79C1\u6709\u63D0\u4EA4\u5FEB\u7167\u524D\u5E8F\u4E0D\u5B8C\u6574\u6216\u7ECF\u6D4E\u987A\u5E8F\u88AB\u91CD\u6392");
    if (expectedControls && !same4(frame5.controls, expectedControls)) throw Error("\u79C1\u6709\u8D23\u4EFB\u63A7\u5236\u524D\u5E8F\u4E0E\u539F\u63D0\u4EA4\u94FE\u4E0D\u7B26");
    for (const key of Object.keys(data)) if (key !== "payrollAllocations" && !same4(frame5.actualCurrentData[key], data[key])) throw Error("\u5386\u53F2\u63D0\u4EA4\u4E0D\u53EF\u53D8\u539F\u6B3E\u4E0E\u539F\u7387\u4E0D\u80FD\u6539\u5199");
    assertHistoricalMatchBindings(snapshot, frame5, objects, resolve);
    if (snapshot.receiptId !== response.nativeResult.receipt.receiptId || !same4(objects.payroll_payment_allocation.map((a) => a.id), response.nativeResult.result.matches.map((m2) => m2.allocationId))) throw Error("\u79C1\u6709\u539F\u56DE\u6267\u4E0D\u5BF9\u5E94\u540C\u6B21\u5206\u914D\u987A\u5E8F");
    for (const row of objects.payroll_payment_allocation) {
      const actual = data.payrollAllocations.find((a) => a.id === row.id);
      if (known.has(row.id) || !actual || !same4(actual, row) || row.receipt_id !== snapshot.receiptId) throw Error("\u79C1\u6709\u65E2\u6210\u539F\u5206\u914D\u7F3A\u5931\u3001\u91CD\u590D\u6216\u6539\u5199");
      known.add(row.id);
      ordered.push(row.id);
      expectedRows.push(copy13(row));
    }
    if (expectedControls) {
      const touched = new Set(objects.payroll_payment_allocation.map((a) => {
        const c = expectedControls.find((c2) => c2.liability_root_id === a.liability_root_id);
        if (!c) throw Error("\u63D0\u4EA4\u94FE\u501F\u53E6\u4E00\u8D23\u4EFB\u6839");
        return c.id;
      }));
      expectedControls = expectedControls.map((c) => touched.has(c.id) ? { ...c, row_version: String(BigInt(c.row_version) + 1n), last_receipt_id: snapshot.receiptId } : c);
      if (!same4(objects.payroll_liability_control, expectedControls.filter((c) => touched.has(c.id)))) throw Error("\u79C1\u6709\u8D23\u4EFB\u63A7\u5236\u987B\u539F\u6839\u4E00\u6B21CAS\u63A8\u8FDB\uFF0C\u4E0D\u6362\u5F53\u524Dbasis");
    }
  }
  if (!same4(expectedRows, data.payrollAllocations)) throw Error("\u5168\u90E8\u539F\u5206\u914D\u987B\u7531\u521D\u59CB\u6E90\u53CA\u5B8C\u6574\u79C1\u6709\u63D0\u4EA4\u94FE\u5C01\u5B58\uFF0C\u4E0D\u80FD\u53EA\u4FE1caller\u6570\u7EC4");
  if (expectedControls && !same4(expectedControls, controls)) throw Error("\u5F53\u524D\u8D23\u4EFB\u63A7\u5236\u672A\u5BF9\u5E94\u5B8C\u6574\u79C1\u6709\u63D0\u4EA4\u94FE");
  return freeze({ controlLedgerVerified: !!expectedControls, policyCode: "LOCAL.private-payroll-append-commit-order.1", orderedAllocationIds: ordered, completedSnapshotRefs: copy13(snapshotRefs), completeWithinPrivateHistory: true, externalDatabaseCompletenessEstablished: false });
}
function assertHistoricalMatchBindings(snapshot, frame5, objects, resolve) {
  const b = snapshot.request, source = resolve(b.payload.reconciliationSource), p = frame5.actualCurrentData.payments.find((p2) => p2.id === b.payload.payment.id), valuation = frame5.actualCurrentData.valuations.find((v) => v.id === b.payload.paymentValuationSnapshotId), receipt = objects.command_receipt;
  if (!p || !valuation || valuation.payment_id !== p.id || valuation.tenant_id !== p.tenant_id || valuation.legal_entity_id !== p.legal_entity_id || source.matches.length !== objects.payroll_payment_allocation.length || b.payload.policyRevisionId !== frame5.clearingPolicyRevisionId) throw Error("\u5386\u53F2\u63D0\u4EA4\u539F\u6B3E/\u4F30\u503C/\u653F\u7B56\u6216\u5339\u914D\u6570\u4E0D\u7B26");
  for (let i = 0; i < source.matches.length; i++) {
    const m2 = source.matches[i], row = objects.payroll_payment_allocation[i], t = m2.target, plan = resolve({ documentRevisionId: b.recipientPlan.id, schemaRevisionId: b.recipientPlan.contentSchemaRevisionId, digest: b.recipientPlan.contentDigest }), entry = plan.entries.find((e) => e.sourceEventKey === m2.sourceEventKey), line = frame5.actualCurrentData.lines.find((l) => l.id === entry?.lineId), statement = frame5.statements.find((s) => s.id === t.statementId), original = m2.kind === "allocate" ? null : frame5.actualCurrentData.payrollAllocations.find((a) => a.id === m2.originalAllocationId);
    if (!line || line.payment_id !== p.id || line.employee_id !== t.employeeId || entry.currentRevisionId !== line.current_revision_id || !statement) throw Error("\u5386\u53F2\u63D0\u4EA4\u987B\u539F\u6279\u51C6\u7A33\u5B9A\u884C\u4E0E\u8D23\u4EFB");
    const proof = evaluateFxMatchContent({ data: frame5.actualCurrentData, payment: p, statement, match: { kind: m2.kind, lineId: line.id, payrollAmount: m2.conversion.payrollAmount, paymentAmount: m2.conversion.paymentAmount, fxRateRevisionId: m2.conversion.kind === "converted" ? m2.conversion.fxRateRevisionId : null }, original, observedAt: frame5.rateObservationAt }), evidenceRef = { documentRevisionId: row.payment_evidence_document_revision_id, schemaRevisionId: row.payment_evidence_schema_revision_id, digest: row.payment_evidence_digest };
    if (!same4(resolve(evidenceRef), m2.paymentEvidence) || !same4(resolve(m2.conversion.conversion), { profileCode: reconciliationProfile3, paymentId: p.id, statementId: statement.id, observedAt: frame5.rateObservationAt, ...proof, scopeReview: source.scopeApproval, bookFxAsserted: false })) throw Error("\u5386\u53F2\u63D0\u4EA4\u987B\u539F\u53CC\u5E01\u8F6C\u6362\u53CA\u4ED8\u6B3E\u51ED\u636E");
    const expected = { id: row.id, tenant_id: p.tenant_id, created_at: receipt.created_at, created_by: receipt.actor_id, effective_at: receipt.created_at, command_revision_id: reconciliationCommandRevisionId3, receipt_id: receipt.id, policy_revision_id: b.payload.policyRevisionId, approval_id: b.approvalRef, evidence_revision_id: evidenceRef.documentRevisionId, statement_id: t.statementId, employee_id: t.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_valuation_id: valuation.id, payroll_currency_code: proof.payrollCurrencyCode, payment_currency_code: proof.paymentCurrencyCode, payroll_amount: proof.payrollAmount, payment_amount: proof.paymentAmount, valuation_mode: proof.kind, fx_rate_revision_id: proof.fxRateRevisionId, conversion_schema_revision_id: m2.conversion.conversion.schemaRevisionId, conversion_document_revision_id: m2.conversion.conversion.documentRevisionId, bank_statement_document_revision_id: p.method === "cash" ? null : m2.paymentEvidence.bankStatement.documentRevisionId, bank_row_key_digest: p.method === "cash" ? null : m2.paymentEvidence.bankRowKeyDigest, allocation_kind: m2.kind, original_allocation_id: m2.originalAllocationId ?? null, payment_evidence_kind: p.method === "cash" ? "cash_receipt" : "bank_statement", payment_evidence_schema_revision_id: evidenceRef.schemaRevisionId, payment_evidence_document_revision_id: evidenceRef.documentRevisionId, payment_evidence_digest: evidenceRef.digest, bank_event_id: line.bank_event_id, source_event_key: m2.sourceEventKey, liability_basis_id: t.currentBasisId, liability_root_id: t.liabilityRootId, liability_period_id: t.liabilityPeriodId, payment_counterparty_line_id: line.id };
    assertReconciliationLocalRow("payroll_payment_allocation", row);
    if (!same4(row, expected)) throw Error("\u5386\u53F2\u5206\u914D37\u5B57\u6BB5\u5FC5\u987B\u7ED1\u5B9A\u539F\u8BF7\u6C42\u3001\u539F\u8F6C\u6362\u53CA\u539F\u56DE\u6267");
  }
}
function evaluateFxMatchContent({ data, payment: p, statement, match: m2, original = null, observedAt }) {
  assertLocalRateObservation(observedAt);
  if (!p || !statement || decimal(m2.payrollAmount) <= 0n || decimal(m2.paymentAmount) <= 0n) throw Error("\u987B\u5B9E\u9645\u539F\u6B3E\u3001\u539F\u5DE5\u8D44\u8D23\u4EFB\u53CA\u4E24\u5E01\u6B63\u5206\u91CF");
  const payrollAmount = amount(decimal(m2.payrollAmount)), paymentAmount = amount(decimal(m2.paymentAmount)), kind = statement.currency_code === p.currency_code ? "same_currency" : "converted";
  let fresh = null, partition = null;
  if (kind === "same_currency" ? m2.fxRateRevisionId !== null : typeof m2.fxRateRevisionId !== "string") throw Error("\u540C\u5E01\u65E0\u7387\uFF0C\u5F02\u5E01\u987B\u660E\u786E\u5DF2\u89C2\u5BDF\u539F\u7387ID");
  if (m2.kind === "reverse") {
    if (!original || m2.fxRateRevisionId !== original.fx_rate_revision_id || kind !== original.valuation_mode || p.id !== original.payment_id || m2.lineId !== original.payment_counterparty_line_id || p.currency_code !== original.payment_currency_code || statement.currency_code !== original.payroll_currency_code) throw Error("\u53CD\u5411\u987B\u539F\u6B3E\u539F\u884C\u539F\u4E24\u5E01\u53CA\u539F\u7387\uFF0C\u4E0D\u80FD\u6309\u4ECA\u65E5\u7387\u91CD\u4EF7");
  } else {
    const rate = kind === "converted" ? data.fxRates.find((r) => r.id === m2.fxRateRevisionId) : null;
    if (kind === "converted" && !rate) throw Error("\u5F02\u5E01\u7F3A\u672C\u79C1\u6709\u6E90\u5B9E\u9645\u7387\u6B63\u6587");
    fresh = evaluatePayrollConversionContent({ tenantId: p.tenant_id, payrollCurrencyCode: statement.currency_code, paymentCurrencyCode: p.currency_code, payrollAmount, paymentAmount, rate, observedAt, roundingPolicyCode: conversionRoundingCode });
  }
  if (m2.kind !== "allocate") {
    if (!original) throw Error("\u53CD\u5411/\u9000\u6B3E\u7F3A\u5B9E\u9645\u539F\u5206\u914D");
    const history = data.payrollAllocations.filter((a) => a.original_allocation_id === original.id), candidate = { ...copy13(original), id: "$current-virtual-component", allocation_kind: m2.kind, original_allocation_id: original.id, payment_id: p.id, payment_counterparty_line_id: m2.lineId, payroll_currency_code: statement.currency_code, payment_currency_code: p.currency_code, payroll_amount: payrollAmount, payment_amount: paymentAmount, valuation_mode: kind, fx_rate_revision_id: m2.fxRateRevisionId };
    partition = projectOriginalCurrencyPartition({ original, history: [...history, candidate], roundingPolicyCode: originalPartitionCode });
  }
  return freeze({ kind, payrollCurrencyCode: statement.currency_code, paymentCurrencyCode: p.currency_code, payrollAmount, paymentAmount, fxRateRevisionId: m2.fxRateRevisionId, validationMode: m2.kind === "reverse" ? "original_currency_partition" : "fresh_conversion", freshCalculation: fresh, originalPartition: partition, orderedOriginalHistoryIds: original ? data.payrollAllocations.filter((a) => a.original_allocation_id === original.id).map((a) => a.id) : [], candidateIdentityMeaning: "virtual_component_not_future_allocation_identity", sourceAuthorityEstablished: false, doesNotGrantExecution: true, formalBookFxAsserted: false });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxEffect.mjs
var copy14 = (v) => structuredClone(v);
var uid8 = () => crypto.randomUUID();
var reconciliationBudgetLayout3 = Object.freeze({ schemaVersion: reconciliationProfile3 + ".budget-after.1", modelSha256: reconciliationModelSHA, rowCodec: "LOCAL161.exact_table_columns", requiredFields: ["schemaVersion", "tenantId", "actorId", "actionVariantKey", "commandCode", "selectedCommandRevisionId", "pureBusinessIntentDigest", "modelSha256", "layoutDigest", "sourceReadViewId", "originalLocalSource", "preparedAt", "nativeExecutionAuthorized", "actualPaymentRow", "actualSuccessfulLines", "actualLineRevisions", "allActualSettlements", "allActualReversals", "allActualPurposeScopes", "allActualPurposeEvents", "allActualPayrollAndOtherUses", "afterBudgetSnapshot", "actualReceiptId", "actualChangedObjects", "transactionAfterReadSetEvidence", "cutMeaning", "newGlobalCommittedReadViewAsserted", "futureAllowanceGranted", "complete", "missingReasons"], native139Compatible: false });
var increment3 = (n) => {
  const v = BigInt(n) + 1n;
  if (v > 9223372036854775807n) throw Error("\u8D23\u4EFB\u7248\u672C\u5230\u8FBEBIGINT\u4E0A\u754C");
  return String(v);
};
async function constructReconciliationEffect3(context, guard, { failAt = null } = {}) {
  const c = freeze(copy14(context)), b = c.validated.business, p = c.data.payments.find((p2) => p2.id === b.payload.payment.id), sourceDocs = reconciliationCaseDocumentStore3(c.documents), matchSource = sourceDocs.resolve(b.payload.reconciliationSource), approval = sourceDocs.resolve(c.approval.approvalBinding), admission = sourceDocs.resolve({ documentRevisionId: b.partyAdmission.id, schemaRevisionId: b.partyAdmission.contentSchemaRevisionId, digest: b.partyAdmission.contentDigest });
  if (admission.profileCode !== reconciliationProfile3 || admission.nativeExecutionAuthorized !== false || admission.localAdmissionPolicy !== "qualified_private_source_then_current_independent_approval" || "executionAuthorized" in admission) throw Error("\u987B\u65B0\u5177\u540DLOCAL\u51C6\u5165\uFF0C\u4E0D\u80FD\u5FFD\u7565\u4E8B\u524DexecutionAuthorized=false");
  const check = () => guard(), abort = (step4) => {
    if (failAt === step4) throw Error("\u6E05\u507F\u672C\u5730\u539F\u5B50\u6545\u969C\u6CE8\u5165\uFF1A" + step4 + "\uFF0C\u5168\u90E8\u56DE\u6EDA");
  }, hash = async (value) => {
    const d = await digest(value);
    check();
    return d;
  }, put = async (role, body, id2) => {
    const ref = await sourceDocs.add(role, body, id2);
    check();
    return ref;
  };
  const requestDigest = await hash(b);
  if (requestDigest !== c.validated.requestDigest || approval.requestDigest !== requestDigest || canonical(approval.business) !== canonical(b) || c.approval.approvalInstance.status !== "approved" || new Set(approval.threeIndependentPeople.map((a) => a.naturalPersonId)).size !== 3 || b.approvalRef !== c.approval.approvalInstance.id) throw Error("\u672C\u6B21\u5B8C\u6574\u8BF7\u6C42\u6216\u4E09\u5C97\u6279\u51C6\u5931\u6548");
  const transactionId = uid8(), receiptId = uid8(), snapshotId = uid8(), outboxId = uid8(), now = (/* @__PURE__ */ new Date()).toISOString().replace(/(\.\d{3})Z$/, "$1000Z"), nextData = copy14(c.data), controls = copy14(c.controls), allocations = [], changedControls = /* @__PURE__ */ new Set();
  const receiptRow = { id: receiptId, tenant_id: p.tenant_id, created_at: now, row_version: "1", command_code: reconciliationIdentity.commandCode, idempotency_key: b.idempotencyKey, payload_digest: requestDigest, actor_id: c.author.id, outcome: "posted", completed_at: now };
  assertReconciliationLocalRow("command_receipt", receiptRow);
  for (let i = 0; i < matchSource.matches.length; i++) {
    const match = matchSource.matches[i], intent = c.intent.matches[i], t = match.target, control = controls.find((x) => x.id === t.control.id), line = c.data.lines.find((x) => x.id === intent.lineId), bank = c.data.bankEvents.find((x) => x.id === line?.bank_event_id), valuation = c.data.valuations.find((x) => x.id === b.payload.paymentValuationSnapshotId);
    if (!control || control.current_basis_id !== t.currentBasisId || c.controls.find((x) => x.id === control.id).row_version !== t.control.expectedVersion || !line || line.payment_id !== p.id || line.employee_id !== t.employeeId || !valuation || valuation.payment_id !== p.id) throw Error("\u63D0\u4EA4\u539F\u6B3E/\u7A33\u5B9A\u884C/\u5F53\u524D\u8D23\u4EFB\u63A7\u5236\u7236\u4E0D\u7B26");
    if (p.method === "bank") {
      if (!bank || match.paymentEvidence.kind !== "bank_statement" || bank.id !== match.paymentEvidence.bankEvent.eventId) throw Error("\u94F6\u884C\u539F\u4E8B\u4EF6\u8BC1\u636E\u4E0D\u7B26");
    } else if (p.method === "cash") {
      const evidence2 = match.paymentEvidence, aggregate = sourceDocs.resolve(evidence2.cashReceipt), movement = c.data.cashMovements.find((m2) => m2.id === evidence2.cashMovementId);
      if (evidence2.kind !== "cash_receipt" || line.evidence_kind !== "cash_receipt" || line.bank_event_id !== null || p.bank_account_id !== null || !movement || movement.payment_id !== p.id || movement.cash_vault_id !== p.cash_vault_id || movement.legal_entity_id !== p.legal_entity_id || movement.currency_code !== p.currency_code || aggregate.paymentId !== p.id || aggregate.cashMovementId !== movement.id || aggregate.employeeId !== line.employee_id || aggregate.amount !== p.amount || canonical(aggregate.beneficiaryIdentityEvidence) !== canonical(evidence2.beneficiaryProof) || line.source_document_revision_id !== evidence2.cashReceipt.documentRevisionId) throw Error("\u73B0\u91D1\u539F\u6536\u636E/\u6D41\u91CF/\u5458\u5DE5\u6210\u529F\u884C\u4E0D\u7B26");
    } else throw Error("\u672C\u540E\u7EE7\u65E0\u8BE5method\u5B9E\u9645\u6E05\u507Fcodec");
    if (match.kind !== "allocate" && await hash(c.data.payrollAllocations.find((a) => a.id === match.originalAllocationId)) !== match.originalAllocationDigest) throw Error("\u539F\u5206\u914D\u6458\u8981\u5DF2\u53D8");
    if (nextData.payrollAllocations.some((a) => a.tenant_id === p.tenant_id && a.source_event_key === match.sourceEventKey)) throw Error("\u540C\u771F\u5B9E\u5339\u914D\u4E8B\u4EF6\u5DF2\u5904\u7406\uFF0C\u4E0D\u6362caller key\u91CD\u590D\u6E05\u507F");
    const evidence = await put("payment_evidence", match.paymentEvidence), conversion = sourceDocs.resolve(match.conversion.conversion), inputFrame = sourceDocs.resolve(c.validated.sourceFrame), statement = c.statements.find((s) => s.id === t.statementId), original = match.kind === "allocate" ? null : c.data.payrollAllocations.find((a) => a.id === match.originalAllocationId), proof = evaluateFxMatchContent({ data: c.data, payment: p, statement, match: intent, original, observedAt: inputFrame.rateObservationAt });
    if (canonical(conversion) !== canonical({ profileCode: reconciliationProfile3, paymentId: p.id, statementId: t.statementId, observedAt: inputFrame.rateObservationAt, ...proof, scopeReview: c.validated.scopeReview, bookFxAsserted: false }) || match.conversion.kind !== proof.kind || match.conversion.payrollAmount !== proof.payrollAmount || match.conversion.paymentAmount !== proof.paymentAmount) throw Error("\u5F53\u524D\u53CC\u5E01\u539F\u6587\u3001\u56FA\u5B9A\u7387\u6216\u539F\u5206\u533A\u4E0E\u6279\u51C6\u4E0D\u7B26");
    const row = { id: uid8(), tenant_id: p.tenant_id, created_at: now, created_by: c.author.id, effective_at: now, command_revision_id: reconciliationCommandRevisionId3, receipt_id: receiptId, policy_revision_id: b.payload.policyRevisionId, approval_id: b.approvalRef, evidence_revision_id: evidence.documentRevisionId, statement_id: t.statementId, employee_id: t.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_valuation_id: valuation.id, payroll_currency_code: match.conversion.payrollCurrencyCode, payment_currency_code: match.conversion.paymentCurrencyCode, payroll_amount: match.conversion.payrollAmount, payment_amount: match.conversion.paymentAmount, valuation_mode: match.conversion.kind, fx_rate_revision_id: proof.fxRateRevisionId, conversion_schema_revision_id: match.conversion.conversion.schemaRevisionId, conversion_document_revision_id: match.conversion.conversion.documentRevisionId, bank_statement_document_revision_id: p.method === "cash" ? null : match.paymentEvidence.bankStatement.documentRevisionId, bank_row_key_digest: p.method === "cash" ? null : match.paymentEvidence.bankRowKeyDigest, allocation_kind: match.kind, original_allocation_id: match.originalAllocationId ?? null, payment_evidence_kind: p.method === "cash" ? "cash_receipt" : "bank_statement", payment_evidence_schema_revision_id: evidence.schemaRevisionId, payment_evidence_document_revision_id: evidence.documentRevisionId, payment_evidence_digest: evidence.digest, bank_event_id: p.method === "cash" ? null : bank.id, source_event_key: match.sourceEventKey, liability_basis_id: t.currentBasisId, liability_root_id: t.liabilityRootId, liability_period_id: t.liabilityPeriodId, payment_counterparty_line_id: line.id };
    assertReconciliationLocalRow("payroll_payment_allocation", row);
    allocations.push(row);
    nextData.payrollAllocations.push(row);
    changedControls.add(control.id);
    abort("allocation");
  }
  for (const id2 of changedControls) {
    const control = controls.find((c2) => c2.id === id2);
    control.row_version = increment3(control.row_version);
    control.last_receipt_id = receiptId;
    assertReconciliationLocalRow("payroll_liability_control", control);
  }
  abort("control");
  const budget = collectReconciliationBudgetContent(nextData, p.id);
  if (budget.payment.remainingAmount === null || decimal(budget.payment.remainingAmount) < 0n || allocations.some((a) => {
    const line = budget.recipients.find((l) => l.lineId === a.payment_counterparty_line_id);
    return !line || line.remainingAmount === null || decimal(line.remainingAmount) < 0n;
  })) throw Error("\u5B9E\u9645\u8FFD\u52A0\u540E\u539F\u6B3E\u6216\u5458\u5DE5\u884C\u51C0\u7528\u9014\u4E0D\u8DB3");
  const matches = allocations.map((a) => {
    const control = controls.find((c2) => c2.liability_root_id === a.liability_root_id), basis = c.bases.find((b2) => b2.id === control.current_basis_id), paid = payrollLiabilityPaid({ tenant_id: control.tenant_id, employee_id: control.employee_id, legal_entity_id: control.legal_entity_id, liability_root_id: control.liability_root_id, liability_period_id: control.liability_period_id, currency_code: control.currency_code }, nextData.payrollAllocations);
    if (a.allocation_kind === "allocate" && decimal(paid.netPaid) > decimal(basis.liability_amount)) throw Error("\u5B9E\u9645\u5199\u540E\u5DE5\u8D44\u8D23\u4EFB\u8D85\u6E05\u507F");
    return { allocationId: a.id, kind: a.allocation_kind, statementId: a.statement_id, liabilityRootId: a.liability_root_id, controlId: control.id, controlVersion: control.row_version, currentBasisId: control.current_basis_id, payrollAmount: a.payroll_amount, paymentAmount: a.payment_amount, originalAllocationId: a.original_allocation_id, bankEventId: a.bank_event_id, netPaidAfter: paid.netPaid, liabilityRemainingAfter: amount(decimal(basis.liability_amount) - decimal(paid.netPaid)) };
  });
  const reserved = { actualObjects: uid8(), transactionEvidence: uid8(), uses: uid8(), budget: uid8(), trace: uid8() }, inputDocumentIds = c.documents.map((d) => d.reference.documentRevisionId), newDocumentIds = [...sourceDocs.documents.filter((d) => !inputDocumentIds.includes(d.reference.documentRevisionId)).map((d) => d.reference.documentRevisionId), ...Object.values(reserved)];
  const changed = [...newDocumentIds.map((id2) => ({ kind: "LOCAL_document_revision", id: id2, afterVersion: null })), ...allocations.map((a) => ({ kind: "payroll_payment_allocation", id: a.id, afterVersion: null })), ...controls.filter((x) => changedControls.has(x.id)).map((x) => ({ kind: "payroll_liability_control", id: x.id, afterVersion: x.row_version })), { kind: "command_receipt", id: receiptId, afterVersion: "1" }, { kind: "LOCAL_receipt_snapshot", id: snapshotId, afterVersion: null }, { kind: "outbox_event", id: outboxId, afterVersion: "1" }];
  const actualObjects = await put("actual_objects", { payroll_payment_allocation: allocations, payroll_liability_control: controls.filter((c2) => changedControls.has(c2.id)), command_receipt: receiptRow }, reserved.actualObjects), transactionEvidence = await put("transaction_evidence", { profileCode: reconciliationProfile3, caseId: c.caseId, transactionId, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, inputSourceFrame: c.validated.sourceFrame, sourceReadViewId: c.sourceViewId, inputBudgetVersion: c.budgetVersion, afterLocalBudgetVersion: increment3(c.budgetVersion), controlBefore: c.controls, controlAfter: controls, actualObjects, actualChangedObjects: changed, observedOnlyPaymentVersion: p.row_version, observedOnlyPublishedRunId: c.publishedRun.id, paymentMutated: false, publishedRunMutated: false, noSecondEndpoint: true, globalDatabaseCommitProven: false }, reserved.transactionEvidence), uses = await put("actual_uses", { profileCode: reconciliationProfile3, paymentId: p.id, allPayrollAllocations: nextData.payrollAllocations, otherConsumers: nextData.otherConsumers, purposeAttributions: nextData.purposeAttributions }, reserved.uses);
  const budgetBody = { schemaVersion: reconciliationProfile3 + ".budget-after.1", tenantId: p.tenant_id, actorId: c.author.id, actionVariantKey: reconciliationIdentity.actionVariantKey, commandCode: reconciliationIdentity.commandCode, selectedCommandRevisionId: reconciliationCommandRevisionId3, pureBusinessIntentDigest: requestDigest, modelSha256: reconciliationModelSHA, layoutDigest: await hash(reconciliationBudgetLayout3), sourceReadViewId: c.sourceViewId, originalLocalSource: c.validated.sourceFrame, preparedAt: now, nativeExecutionAuthorized: false, actualPaymentRow: copy14(p), actualSuccessfulLines: nextData.lines.filter((l) => l.payment_id === p.id), actualLineRevisions: nextData.revisions.filter((r) => nextData.lines.some((l) => l.payment_id === p.id && l.id === r.line_id)), allActualSettlements: nextData.settlementAllocations.filter((a) => a.payment_id === p.id), allActualReversals: nextData.settlementReversals.filter((a) => a.payment_id === p.id), allActualPurposeScopes: nextData.useScopes.filter((a) => a.payment_id === p.id), allActualPurposeEvents: nextData.useEvents.filter((a) => a.payment_id === p.id), allActualPayrollAndOtherUses: uses, afterBudgetSnapshot: budget, actualReceiptId: receiptId, actualChangedObjects: changed, transactionAfterReadSetEvidence: transactionEvidence, cutMeaning: "actual_after_writes_under_original_input_view_and_actual_write_overlay", newGlobalCommittedReadViewAsserted: false, futureAllowanceGranted: false, complete: true, missingReasons: [] }, budgetRef = await put("payment_budget_after", budgetBody, reserved.budget);
  abort("budget");
  const traceBody = { profileCode: reconciliationProfile3, ...reconciliationIdentity, caseId: c.caseId, transactionId, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, originalKey: b.idempotencyKey, requestDigest, inputSourceFrame: c.validated.sourceFrame, approvalBinding: c.approval.approvalBinding, paymentBudgetAfter: budgetRef, actualObjects, transactionEvidence, actualChangedObjects: changed, originReader: c.originReader, inputDocumentIds, modelSha256: reconciliationModelSHA, nativeSourceUsedGatesPassed: false, formalIssuerIssued: false }, traceRef = await put("local_source_trace", traceBody, reserved.trace);
  const result = { kind: "actual_payment_reconciled", paymentId: p.id, paymentVersion: p.row_version, paymentBudgetAfter: budgetRef, matches, sourceContextUsed: { schemaVersion: reconciliationProfile3 + ".source-used.1", capture: c.validated.sourceFrame, modelSha256: reconciliationModelSHA, capturedAt: now, sourceSetDigest: await hash(sourceDocs.resolve(c.validated.sourceFrame)), transactionEvidence, actualLocalExecutionOrigin: { caseId: c.caseId, transactionId, actualReceiptId: receiptId } } };
  const receipt = { receiptId, commandCode: reconciliationIdentity.commandCode, requestSchemaVersion: b.schemaVersion, idempotencyKey: b.idempotencyKey, requestDigest, completedAt: now, replayed: false }, recipientOutcome = { schemaVersion: "payment-recipient-outcome.1", registeredLineIds: [], lineRevisionIds: [], actualAllocationBindings: allocations.map((a) => ({ selector: { kind: "payroll_source_event", sourceEventKey: a.source_event_key }, recipientLineId: a.payment_counterparty_line_id, allocationId: a.id })), recipientCoverage: "complete", bankCommandSent: false, replayedAsNewEffect: false };
  const response = { schemaVersion: reconciliationProfile3 + ".response.1", profileCode: reconciliationProfile3, entryCode: reconciliationIdentity.commandCode, tenantId: p.tenant_id, actorId: c.author.id, nativeResult: { schemaVersion: reconciliationProfile3 + ".result.1", status: "completed", receipt, result, recipientOutcome }, sourceUsed: clearingContentReference(traceRef), effectReceipt: { kind: "local_transaction_committed", actualReceiptId: receiptId, actualResultSnapshotId: snapshotId }, localRoleBindings: { approvalBinding: c.approval.approvalBinding, inputSourceFrame: c.validated.sourceFrame, native137RoleBindingsQualified: false, bankCommandSent: false } }, responseDigest = await hash(response);
  abort("trace");
  const employeeIds = [...new Set(c.controls.map((c2) => c2.employee_id))], presentation = { schemaVersion: reconciliationProfile3 + ".presentation.1", syntheticNamesOnly: true, items: allocations.map((a) => ({ allocationId: a.id, employeeId: a.employee_id, payrollCurrencyCode: a.payroll_currency_code, paymentCurrencyCode: a.payment_currency_code, payrollAmount: a.payroll_amount, paymentAmount: a.payment_amount, employeeLabel: "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(a.employee_id)] ?? String(employeeIds.indexOf(a.employee_id) + 1)) })) };
  const snapshotBody = { presentation, schemaVersion: reconciliationProfile3 + ".receipt-snapshot.1", id: snapshotId, receiptId, commandCode: reconciliationIdentity.commandCode, originalKey: b.idempotencyKey, request: b, requestDigest, response, responseDigest, canonicalizationCode: "LOCAL.sorted-keys.1", modelSha256: reconciliationModelSHA, notPhysical641CanonicalizationClaim: true }, snapshotRef = await put("local_receipt_snapshot", snapshotBody, snapshotId);
  const outbox = { id: outboxId, tenant_id: p.tenant_id, created_at: now, updated_at: now, row_version: "1", event_key: outboxId, aggregate_type: "command_receipt", aggregate_id: receiptId, aggregate_version: "1", event_type: "payroll.reconcilePayment.completed", payload: { profileCode: reconciliationProfile3, actualReceiptId: receiptId, actualResultSnapshotId: snapshotId, responseDigest, responseSchemaRole: reconciliationProfile3 + ".response.1", privatePayrollResultRequiresPurpose: true }, occurred_at: now, status: "pending", published_at: null };
  assertReconciliationLocalRow("outbox_event", outbox);
  abort("receipt");
  return freeze({ profileCode: reconciliationProfile3, transactionId, business: b, requestDigest, result, recipientOutcome, receipt, receiptRow, response, responseDigest, presentation, snapshotRef, snapshotBody, objects: { payroll_payment_allocation: allocations, payroll_liability_control: controls.filter((x) => changedControls.has(x.id)), command_receipt: receiptRow, outbox_event: outbox, local_receipt_snapshot: snapshotBody }, actualChangedObjects: changed, controlsAfter: controls, dataAfter: nextData, budgetAfter: budgetBody, budgetRef, traceBody, traceRef, documents: copy14(sourceDocs.documents), nativeSourceUsedGatesPassed: false });
}
async function verifyReconciliationEffectContent3(input) {
  const e = freeze(copy14(input)), b = e.business, docs = /* @__PURE__ */ new Map();
  for (const d of e.documents) {
    if (docs.has(d.reference?.documentRevisionId) || await digest(d.body) !== d.reference.digest) throw Error("\u6E05\u507F\u7ED3\u679C\u6587\u6863\u8EAB\u4EFD/\u6458\u8981\u4E0D\u7B26");
    docs.set(d.reference.documentRevisionId, d);
  }
  const resolve = (ref) => {
    const d = docs.get(ref?.documentRevisionId);
    if (!d || canonical(d.reference) !== canonical(ref)) throw Error("\u6E05\u507F\u7ED3\u679C\u5B8C\u6574\u4E09\u5F15\u7528\u65AD\u94FE");
    return d.body;
  }, source = resolve(e.traceBody.inputSourceFrame), before = source.actualCurrentData, p = before.payments.find((p2) => p2.id === e.result.paymentId), requestDigest = await digest(b);
  if (!source.initialSources || canonical(Object.keys(source.initialSources).sort()) !== canonical(["base", "cash", "fx"])) throw Error("\u53CC\u5E01\u6765\u6E90\u7F3A\u4E09\u5957\u521D\u59CB\u5B9E\u9645\u5185\u5BB9");
  const initial = await composeLocalPayrollInitialContent({ origin: source.origin, base: source.initialSources.base, baseDocuments: e.documents.filter((d) => d.codec.startsWith(source.initialSources.base.profileCode + ".")), cash: source.initialSources.cash, cashDocuments: e.documents.filter((d) => d.codec.startsWith(source.initialSources.cash.profileCode + ".")), fx: source.initialSources.fx, fxDocuments: e.documents.filter((d) => d.codec.startsWith(source.initialSources.fx.profileCode + ".")) });
  if (initial.compositionDigest !== source.initialCompositionDigest || canonical(source.initialSourceScope) !== canonical(initial.composition.baseScope) || canonical(source.initialCashSourceScope) !== canonical(initial.composition.cashScope) || canonical(source.initialFxSourceScope) !== canonical(initial.composition.fxScope) || source.rateObservationMeaning !== "declared_LOCAL_fixture_clock_not_current_market") throw Error("\u521D\u59CB\u4E09\u6E90\u6216\u8D44\u6599\u65F6\u523B\u8BED\u4E49\u4E0D\u7B26");
  if (canonical(Object.keys(before).sort()) !== canonical(Object.keys(initial.data).sort()) || canonical(Object.keys(e.dataAfter).sort()) !== canonical(Object.keys(before).sort())) throw Error("\u5F53\u524D\u8D44\u91D1\u6765\u6E90\u96C6\u5408\u4E0D\u5F97\u8865\u672A\u77E5\u5143\u6570\u636E\u6216\u9690\u542B\u9ED8\u8BA4");
  for (const key of Object.keys(initial.data)) if (key !== "payrollAllocations" && canonical(initial.data[key]) !== canonical(before[key])) throw Error("\u5F53\u524D\u4E0D\u53EF\u53D8\u8D44\u91D1\u6765\u6E90\u6216\u539F\u7387\u4E0D\u80FD\u504F\u79BB\u72EC\u7ACB\u6838\u8FC7\u521D\u59CB\u6E90");
  if (canonical(source.bases) !== canonical(source.origin.initialLedgerAtPublication.bases) || canonical(source.statements) !== canonical(source.origin.initialLedgerAtPublication.statements)) throw Error("\u539F\u8D23\u4EFB\u4F9D\u636E\u6216\u660E\u7EC6\u88AB\u6539\u5199");
  const policy = resolve(source.clearingPolicy);
  if (canonical(policy) !== canonical({ profileCode: reconciliationProfile3, policyRevisionId: "20200000-0000-4000-8000-000000000020", tenantId: p.tenant_id, legalEntityId: p.legal_entity_id, payrollCurrencyCode: "CNY", paymentCurrencies: ["CNY", "USD", "GBP"], methods: ["bank", "cash"], operations: ["allocate", "reverse", "refund"], threeIndependentNaturalPersonsRequired: true, originalPartitionPolicyCode: "LOCAL.payroll-original-partition.cumulative-half-up-zero-reported.1", rateObservationMeaning: "declared_LOCAL_fixture_clock_not_current_market", formalPolicyIssued: false, physicalBusinessRuleRowProvided: false }) || source.clearingPolicyRevisionId !== policy.policyRevisionId || b.payload.policyRevisionId !== policy.policyRevisionId) throw Error("\u672C\u6B21\u53CC\u5E01\u6E05\u507F\u987B\u72EC\u7ACB\u5177\u540D\u653F\u7B56\uFF0C\u4E0D\u501F\u539FCNY\u653F\u7B56\u6539\u4E49");
  const history = assertPrivateAppendHistory(before, initial.data.payrollAllocations, source.actualCompletedSnapshotRefs, resolve, source.controls, source.origin.initialLedgerAtPublication.controls);
  if (canonical(history) !== canonical(source.allocationHistory)) throw Error("\u539F\u5206\u914D\u5B8C\u6574\u987A\u5E8F\u8BC1\u636E\u4E0D\u7B26");
  const selectedValuation = before.valuations.find((v) => v.id === b.payload.paymentValuationSnapshotId);
  if (!p || !selectedValuation || selectedValuation.payment_id !== p.id || selectedValuation.tenant_id !== p.tenant_id || selectedValuation.legal_entity_id !== p.legal_entity_id) throw Error("\u672C\u6B21\u4F30\u503C\u987B\u5B9E\u9645\u539F\u6B3E\u540C\u79DF\u6237\u6CD5\u4EBA\u7236\uFF0C\u4E0D\u80FD\u501F\u53E6\u4E00\u6B3E\u7684\u771F\u5B9E\u4F30\u503C");
  if (e.profileCode !== reconciliationProfile3 || e.traceBody.commandCode !== reconciliationIdentity.commandCode || e.traceBody.unitKey !== reconciliationIdentity.unitKey || e.traceBody.actionVariantKey !== reconciliationIdentity.actionVariantKey || e.requestDigest !== requestDigest || e.receipt.requestDigest !== requestDigest || e.receiptRow.payload_digest !== requestDigest || e.receipt.commandCode !== reconciliationIdentity.commandCode || e.receipt.requestSchemaVersion !== b.schemaVersion || e.receipt.idempotencyKey !== b.idempotencyKey || e.receipt.replayed !== false) throw Error("\u6E05\u507F\u8EAB\u4EFD\u6216\u5B8C\u6574\u539F\u8BF7\u6C42/\u56DE\u6267\u6458\u8981\u4E0D\u7B26");
  if (await digest(e.response) !== e.responseDigest || e.snapshotBody.responseDigest !== e.responseDigest || canonical(e.snapshotBody.request) !== canonical(b) || canonical(e.snapshotBody.response) !== canonical(e.response) || canonical(resolve(e.snapshotRef)) !== canonical(e.snapshotBody) || e.snapshotRef.documentRevisionId !== e.response.effectReceipt.actualResultSnapshotId || e.snapshotBody.receiptId !== e.receipt.receiptId || e.receiptRow.id !== e.receipt.receiptId) throw Error("\u6E05\u507F\u539FR\u4E0E\u5B9E\u9645\u5FEB\u7167/\u56DE\u6267\u4E0D\u7B26");
  if (!p || e.result.paymentVersion !== p.row_version || canonical(e.budgetAfter.actualPaymentRow) !== canonical(p) || canonical(resolve(e.budgetRef)) !== canonical(e.budgetAfter) || canonical(resolve(e.traceRef)) !== canonical(e.traceBody) || canonical(e.response.sourceUsed) !== canonical(clearingContentReference(e.traceRef)) || canonical(e.response.nativeResult.result) !== canonical(e.result) || canonical(e.response.nativeResult.receipt) !== canonical(e.receipt)) throw Error("\u89C2\u5BDF\u539F\u6B3E\u4E0D\u53D8\u6216\u7ED3\u679C\u6765\u6E90\u5F15\u7528\u4E0D\u7B26");
  if (e.budgetAfter.selectedCommandRevisionId !== reconciliationCommandRevisionId3 || e.budgetAfter.modelSha256 !== reconciliationModelSHA || e.budgetAfter.newGlobalCommittedReadViewAsserted !== false || e.budgetAfter.futureAllowanceGranted !== false || e.budgetAfter.cutMeaning !== "actual_after_writes_under_original_input_view_and_actual_write_overlay" || e.budgetAfter.actualReceiptId !== e.receiptRow.id || e.result.sourceContextUsed.capture.documentRevisionId !== b.dependencySnapshotId || canonical(e.result.sourceContextUsed.capture) !== canonical(e.traceBody.inputSourceFrame)) throw Error("\u5199\u540E\u9884\u7B97\u4E0D\u80FD\u6362\u4E8B\u524Dcapture\u6216\u6388\u672A\u6765\u989D\u5EA6");
  if (e.budgetAfter.layoutDigest !== await digest(reconciliationBudgetLayout3) || canonical(Object.keys(e.budgetAfter).sort()) !== canonical([...reconciliationBudgetLayout3.requiredFields].sort())) throw Error("\u5177\u540DLOCAL\u9884\u7B9730\u5B57\u6BB5\u5E03\u5C40\u4E0D\u7B26");
  const actualObjects = resolve(e.traceBody.actualObjects);
  if (canonical(actualObjects.payroll_payment_allocation) !== canonical(e.objects.payroll_payment_allocation) || canonical(actualObjects.payroll_liability_control) !== canonical(e.objects.payroll_liability_control) || canonical(actualObjects.command_receipt) !== canonical(e.receiptRow)) throw Error("\u5B9E\u9645\u5199\u5BF9\u8C61\u539F\u6863\u4E0E\u8FD4\u56DE\u5BF9\u8C61\u4E0D\u7B26");
  const approval = resolve(e.traceBody.approvalBinding);
  if (e.response.actorId !== e.receiptRow.actor_id || approval.approvalInstance.requester_id !== e.receiptRow.actor_id || approval.threeIndependentPeople[0].id !== e.receiptRow.actor_id || canonical(approval.business) !== canonical(b) || approval.requestDigest !== requestDigest) throw Error("\u672C\u6B21\u5B9E\u9645\u7ECF\u529E/\u6279\u51C6\u4E0E\u5B8C\u6574B\u4E0D\u7B26");
  const rows = e.objects.payroll_payment_allocation, sourceMatches = resolve(b.payload.reconciliationSource).matches;
  if (rows.length !== e.result.matches.length || rows.length !== sourceMatches.length || canonical(e.dataAfter.payrollAllocations) !== canonical([...before.payrollAllocations, ...rows])) throw Error("\u539F\u5206\u914D\u4E0D\u53EF\u6539\u5199\uFF0C\u65B0\u589E\u7ED3\u679C\u987B\u9010\u9879\u5B8C\u6574");
  for (const key of Object.keys(before)) if (key !== "payrollAllocations" && canonical(before[key]) !== canonical(e.dataAfter[key])) throw Error("\u6E05\u507F\u4E0D\u6539\u539F\u4ED8\u6B3E/\u53D7\u76CA\u6210\u529F/\u4F30\u503C\u6216\u5176\u5B83\u539F\u59CB\u6765\u6E90");
  const employeeIds = [...new Set(source.controls.map((c) => c.employee_id))], expectedPresentation = { schemaVersion: reconciliationProfile3 + ".presentation.1", syntheticNamesOnly: true, items: e.objects.payroll_payment_allocation.map((a) => ({ allocationId: a.id, employeeId: a.employee_id, payrollCurrencyCode: a.payroll_currency_code, paymentCurrencyCode: a.payment_currency_code, payrollAmount: a.payroll_amount, paymentAmount: a.payment_amount, employeeLabel: "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(a.employee_id)] ?? String(employeeIds.indexOf(a.employee_id) + 1)) })) };
  if (canonical(e.presentation) !== canonical(expectedPresentation) || canonical(e.presentation) !== canonical(e.snapshotBody.presentation)) throw Error("\u539F\u7ED3\u679C\u5448\u73B0\u987B\u5C01\u95ED\u7ED1\u5B9A\u5B9E\u9645\u4E24\u5E01\u5206\u91CF\uFF0C\u4E0D\u6309\u4ECA\u5929\u76EE\u5F55\u91CD\u62FC");
  const expectedControls = /* @__PURE__ */ new Set(), paidByRoot = /* @__PURE__ */ new Map();
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i], m2 = sourceMatches[i], r = e.result.matches[i], c = e.controlsAfter.find((c2) => c2.id === m2.target.control.id), l = before.lines.find((l2) => l2.id === a.payment_counterparty_line_id), basis = source.bases.find((b2) => b2.id === c?.current_basis_id);
    assertReconciliationLocalRow("payroll_payment_allocation", a);
    const expected = { tenant_id: p.tenant_id, legal_entity_id: p.legal_entity_id, created_at: e.receiptRow.created_at, effective_at: e.receiptRow.created_at, created_by: e.receiptRow.actor_id, command_revision_id: reconciliationCommandRevisionId3, policy_revision_id: b.payload.policyRevisionId, payment_valuation_id: b.payload.paymentValuationSnapshotId, evidence_revision_id: a.payment_evidence_document_revision_id, fx_rate_revision_id: m2.conversion.kind === "same_currency" ? null : m2.conversion.fxRateRevisionId, kind: m2.kind, statement_id: m2.target.statementId, employee_id: m2.target.employeeId, liability_root_id: m2.target.liabilityRootId, liability_period_id: m2.target.liabilityPeriodId, liability_basis_id: m2.target.currentBasisId, payroll_amount: m2.conversion.payrollAmount, payment_amount: m2.conversion.paymentAmount, source_event_key: m2.sourceEventKey };
    if (Object.entries(expected).some(([k, v]) => a[k === "kind" ? "allocation_kind" : k] !== v) || a.receipt_id !== e.receiptRow.id || a.approval_id !== b.approvalRef || a.payment_id !== p.id || !l || l.payment_id !== p.id || l.employee_id !== a.employee_id || a.bank_event_id !== l.bank_event_id || canonical(resolve({ documentRevisionId: a.payment_evidence_document_revision_id, schemaRevisionId: a.payment_evidence_schema_revision_id, digest: a.payment_evidence_digest })) !== canonical(m2.paymentEvidence)) throw Error("\u65B0\u589E\u5206\u914D\u4E0D\u662F\u672C\u6B21\u771F\u5B9E\u539F\u5339\u914D/\u5458\u5DE5\u6210\u529F\u884C/\u6279\u51C6");
    if (a.payment_currency_code !== p.currency_code || a.valuation_mode !== m2.conversion.kind || a.payroll_currency_code !== m2.conversion.payrollCurrencyCode || a.payment_currency_code !== m2.conversion.paymentCurrencyCode || a.conversion_document_revision_id !== m2.conversion.conversion.documentRevisionId || a.conversion_schema_revision_id !== m2.conversion.conversion.schemaRevisionId || a.original_allocation_id !== (m2.originalAllocationId ?? null)) throw Error("\u771F\u5B9E\u539F\u5E01/\u539F\u8F6C\u6362/\u539Fallocation\u5B57\u6BB5\u4E0D\u7B26");
    const statement = source.statements.find((s) => s.id === m2.target.statementId), original = m2.kind === "allocate" ? null : before.payrollAllocations.find((a2) => a2.id === m2.originalAllocationId);
    if (!statement || statement.tenant_id !== p.tenant_id || statement.legal_entity_id !== p.legal_entity_id || statement.employee_id !== a.employee_id || statement.liability_root_id !== a.liability_root_id || statement.liability_period_id !== a.liability_period_id || statement.currency_code !== a.payroll_currency_code || c.employee_id !== a.employee_id || c.liability_root_id !== a.liability_root_id || c.current_basis_id !== m2.target.currentBasisId || m2.kind === "allocate" && basis.primary_statement_id !== statement.id || m2.kind !== "allocate" && (!original || original.statement_id !== statement.id || original.employee_id !== a.employee_id || original.liability_root_id !== a.liability_root_id || await digest(original) !== m2.originalAllocationDigest)) throw Error("\u53CC\u5E01\u76EE\u6807\u5FC5\u987B\u771F\u5B9E\u539Fstatement/\u5458\u5DE5/\u8D23\u4EFB/\u539F\u5206\u914D\u6458\u8981");
    const proof = evaluateFxMatchContent({ data: before, payment: p, statement, match: { kind: m2.kind, lineId: l.id, payrollAmount: m2.conversion.payrollAmount, paymentAmount: m2.conversion.paymentAmount, fxRateRevisionId: m2.conversion.kind === "converted" ? m2.conversion.fxRateRevisionId : null }, original, observedAt: source.rateObservationAt }), conversion = resolve(m2.conversion.conversion), scopeReview = resolve(b.payload.reconciliationSource).scopeApproval;
    if (canonical(conversion) !== canonical({ profileCode: reconciliationProfile3, paymentId: p.id, statementId: statement.id, observedAt: source.rateObservationAt, ...proof, scopeReview, bookFxAsserted: false }) || m2.conversion.kind !== proof.kind || a.fx_rate_revision_id !== proof.fxRateRevisionId) throw Error("\u5B9E\u9645\u53CC\u5E01\u5206\u91CF/\u539F\u7387\u6216\u5B8C\u6574\u539F\u5E01\u5206\u533A\u4E0D\u7B26");
    const plan = resolve({ documentRevisionId: b.recipientPlan.id, schemaRevisionId: b.recipientPlan.contentSchemaRevisionId, digest: b.recipientPlan.contentDigest }), planned = plan.entries.find((entry) => entry.sourceEventKey === a.source_event_key);
    if (!planned || planned.lineId !== a.payment_counterparty_line_id || planned.currentRevisionId !== l.current_revision_id) throw Error("\u672C\u6B21\u5206\u914D\u5FC5\u987B\u547D\u4E2D\u539F\u6279\u51C6\u7684\u7A33\u5B9A\u884C\u53CA\u786E\u8BA4\u7248");
    if (p.method === "cash") {
      const proof2 = m2.paymentEvidence, aggregate = resolve(proof2.cashReceipt), movement = before.cashMovements.find((x) => x.id === proof2.cashMovementId);
      if (a.payment_evidence_kind !== "cash_receipt" || proof2.kind !== "cash_receipt" || a.bank_event_id !== null || a.bank_statement_document_revision_id !== null || a.bank_row_key_digest !== null || l.evidence_kind !== "cash_receipt" || !movement || movement.payment_id !== p.id || movement.cash_vault_id !== p.cash_vault_id || aggregate.paymentId !== p.id || aggregate.cashMovementId !== movement.id || aggregate.employeeId !== a.employee_id || canonical(aggregate.beneficiaryIdentityEvidence) !== canonical(proof2.beneficiaryProof) || l.source_document_revision_id !== proof2.cashReceipt.documentRevisionId) throw Error("\u73B0\u91D1\u6548\u679C\u4E0D\u80FD\u5957\u94F6\u884C\u6807\u7B7E\u6216\u501F\u539F\u73B0\u91D1\u6D41/\u7B7E\u6536");
    } else if (p.method === "bank") {
      const proof2 = m2.paymentEvidence;
      if (a.payment_evidence_kind !== "bank_statement" || proof2.kind !== "bank_statement" || a.bank_event_id !== proof2.bankEvent.eventId || a.bank_statement_document_revision_id !== proof2.bankStatement.documentRevisionId || a.bank_row_key_digest !== proof2.bankRowKeyDigest) throw Error("\u94F6\u884C\u6548\u679C\u4E0E\u5B9E\u9645\u94F6\u884C\u539F\u6863\u4E0D\u7B26");
    } else throw Error("\u65E0\u8BE5method\u7684\u5B8C\u6574\u6548\u679Cdecoder");
    expectedControls.add(c.id);
    const paid = payrollLiabilityPaid({ tenant_id: c.tenant_id, employee_id: c.employee_id, legal_entity_id: c.legal_entity_id, liability_root_id: c.liability_root_id, liability_period_id: c.liability_period_id, currency_code: c.currency_code }, e.dataAfter.payrollAllocations);
    paidByRoot.set(c.id, paid.netPaid);
    if (r.allocationId !== a.id || r.kind !== a.allocation_kind || r.statementId !== a.statement_id || r.liabilityRootId !== a.liability_root_id || r.controlId !== c.id || r.controlVersion !== c.row_version || r.currentBasisId !== c.current_basis_id || r.payrollAmount !== a.payroll_amount || r.paymentAmount !== a.payment_amount || r.originalAllocationId !== a.original_allocation_id || r.bankEventId !== a.bank_event_id || r.netPaidAfter !== paid.netPaid || r.liabilityRemainingAfter !== amount(decimal(basis.liability_amount) - decimal(paid.netPaid))) throw Error("\u6E05\u507F\u7ED3\u679C\u5B9E\u9645\u5F53\u524D\u8D23\u4EFB\u4F59\u989D\u4E0D\u7B26");
  }
  if (e.controlsAfter.length !== source.controls.length) throw Error("\u6E05\u507F\u4E0D\u5F97\u65B0\u751F\u8D23\u4EFB\u6839");
  for (const original of source.controls) {
    const current = e.controlsAfter.find((c) => c.id === original.id);
    assertReconciliationLocalRow("payroll_liability_control", current);
    const expected = expectedControls.has(original.id) ? { ...copy14(original), row_version: increment3(original.row_version), last_receipt_id: e.receiptRow.id } : original;
    if (canonical(current) !== canonical(expected)) throw Error("\u5B9E\u9645\u8D23\u4EFBCAS\u53EA\u80FD\u672C\u6B21\u540C\u6839\u4E00\u6B21\u63A8\u8FDB\uFF0Cbasis\u4E0D\u6362");
  }
  if (canonical(collectReconciliationBudgetContent(e.dataAfter, p.id)) !== canonical(e.budgetAfter.afterBudgetSnapshot) || canonical(e.actualChangedObjects) !== canonical(e.budgetAfter.actualChangedObjects) || e.actualChangedObjects.some((c) => ["payment", "payroll_run", "payroll_liability_basis", "payroll_employee_statement"].includes(c.kind))) throw Error("\u5B9E\u9645\u5199\u540E\u9884\u7B97/\u5199\u96C6\u5305\u542B\u672A\u6539\u5199\u5BF9\u8C61");
  const actualNewDocs = e.documents.filter((d) => !e.traceBody.inputDocumentIds.includes(d.reference.documentRevisionId)).map((d) => d.reference.documentRevisionId).sort(), listedNewDocs = e.actualChangedObjects.filter((x) => ["LOCAL_document_revision", "LOCAL_receipt_snapshot"].includes(x.kind)).map((x) => x.id).sort();
  if (canonical(actualNewDocs) !== canonical(listedNewDocs)) throw Error("\u5B9E\u9645\u8FFD\u52A0LOCAL\u6587\u6863\u4E0E\u5199\u96C6\u4E0D\u5B8C\u6574");
  assertReconciliationLocalRow("command_receipt", e.receiptRow);
  assertReconciliationLocalRow("outbox_event", e.objects.outbox_event);
  if (e.objects.outbox_event.aggregate_id !== e.receiptRow.id || e.objects.outbox_event.payload.responseDigest !== e.responseDigest || e.objects.outbox_event.payload.actualResultSnapshotId !== e.snapshotBody.id || e.objects.outbox_event.event_type !== "payroll.reconcilePayment.completed") throw Error("\u672C\u6B21\u5B8C\u6210\u4E8B\u4EF6\u4E0E\u539F\u56DE\u6267/\u7ED3\u679C\u4E0D\u7B26");
  return freeze({ contentOnly: true, profileCode: reconciliationProfile3, newAllocationCount: rows.length, changedControlCount: expectedControls.size, paymentVersionUnchanged: true, nativeSourceUsedGatesPassed: false, doesNotGrantExecution: true });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxCase.mjs
var version4 = "p1903-clearing.4";
var vault4 = /* @__PURE__ */ new Map();
var copy15 = (v) => structuredClone(v);
var uid9 = () => crypto.randomUUID();
var step3 = (n) => {
  const v = BigInt(n) + 1n;
  if (v > 9223372036854775807n) throw Error("BIGINT\u5F53\u524D\u7248\u672C\u5DF2\u5230\u4E0A\u754C");
  return String(v);
};
function frame4(input) {
  const s = freeze(copy15(input)), v = vault4.get(s?.caseId);
  if (!v || s.modelVersion !== version4 || v.head !== canonical(s)) throw Error("\u6E05\u507F\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u5F52\u6863\u91CD\u5EFA");
  return { s, v };
}
function access4(s, source = false) {
  if (!s.online || !s.permissions.read || s.purpose !== "payroll") throw Error("\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u804C\u8D23\u4E0D\u542B\u5185\u90E8\u6E05\u507F");
  if (source && !s.permissions.sourceRead) throw Error("\u7ED3\u679C\u8BFB\u53D6\u4E0D\u6388\u5F53\u524D\u6E05\u507F\u5B8C\u6574\u6765\u6E90");
}
function live3(s, v, write = true) {
  frame4(s);
  access4(s, true);
  if (write && !s.permissions.write) throw Error("\u6E05\u507F\u529E\u7406\u804C\u8D23\u672A\u6062\u590D");
  const publication2 = v.getPublication(), wage = v.getWage(), origin = checkReconciliationPublicationOrigin(v.token, publication2, wage);
  if (write && (wage.source.period.status !== "open" || canonical(wage.source.period) !== canonical(v.postingPeriod))) throw Error("\u5F53\u524D\u771F\u5B9E\u5165\u8D26\u671F\u95F4\u5173\u95ED\u6216\u89C2\u5BDF\u5DF2\u53D8");
  if (canonical(origin.reader) !== canonical(v.originReader)) throw Error("\u987B\u663E\u5F0F\u91CD\u8BFB\u6D3B\u8D77\u6E90\uFF0C\u4E0D\u91CD\u7F6E\u6E05\u507F\u5F53\u524D\u5934");
  frame4(s);
  if (!v.initialContentVerified) throw Error("\u521D\u59CB\u5177\u540D\u6765\u6E90\u672A\u901A\u8FC7\u79C1\u6709\u751F\u4EA7\u8005\u6838\u9A8C");
  return origin;
}
function save3(s, v) {
  const next4 = freeze(copy15(s));
  v.head = canonical(next4);
  return next4;
}
function actor3(s, v, role) {
  const a = v.source.accounts.find((a2) => a2.id === s.actorId);
  if (!a || role && a.role !== role) throw Error(role === "validator" ? "\u672C\u6B65\u987B\u72EC\u7ACB\u6E05\u507F\u6821\u9A8C\u4EBA" : role === "approver" ? "\u672C\u6B65\u987B\u72EC\u7ACB\u6E05\u507F\u6279\u51C6\u4EBA" : "\u672C\u6B65\u987B\u539F\u6E05\u507F\u7ECF\u529E");
  return a;
}
var next3 = (s, stage = s.stage) => ({ ...copy15(s), generation: step3(s.generation), stage });
function note3(value) {
  if (typeof value !== "string" || !value.trim() || [...value].length > 2e3) throw Error("\u672C\u5C97\u8BF4\u660E\u987B1\u81F32000\u4E2A\u5B57\u7B26");
  return value;
}
var dataStamp3 = (v) => canonical({ sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, originReader: v.originReader, postingPeriod: v.postingPeriod, rateObservationAt: v.rateObservationAt, clearingPolicy: v.clearingPolicy, data: v.data, controls: v.controls, bases: v.bases, statements: v.statements });
function assertDraft3(v) {
  if (!v.proposal || v.proposal.dataStamp !== dataStamp3(v)) throw Error("\u51C6\u5907\u6765\u6E90\u6216\u9884\u7B97\u5DF2\u53D8\uFF0C\u987B\u91CD\u65B0\u63D0\u8BF7");
}
async function createReconciliationCase3(getPublication, getWage) {
  if (typeof getPublication !== "function" || typeof getWage !== "function") throw Error("\u987B\u4E24\u4E2A\u5B9E\u9645\u53EA\u8BFB\u6D3Bowner getter");
  const token = reservePublicationReconciliation(getPublication(), getWage());
  let bound = false;
  try {
    const origin = reservedReconciliationOrigin(token), initialStore = localReconciliationDocumentStore(), source = await explicitLocalReconciliationSource(origin, initialStore);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    await verifyLocalReconciliationSourceContent(source, origin, initialStore.documents);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const cashStore = cashSourceDocumentStore(), cash = await explicitLocalCashSupplement(origin, source, initialStore.documents, cashStore);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    await verifyLocalCashSupplementContent(cash, origin, source, initialStore.documents, cashStore.documents);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const fxStore = fxSourceDocumentStore(), fx = await explicitLocalFxSupplement(origin, source, initialStore.documents, fxStore);
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const composition = await composeLocalPayrollInitialContent({ origin, base: source, baseDocuments: initialStore.documents, cash, cashDocuments: cashStore.documents, fx, fxDocuments: fxStore.documents });
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const data = copy15(composition.data), documents = reconciliationCaseDocumentStore3(composition.documents), clearingPolicyRevisionId = "20200000-0000-4000-8000-000000000020", clearingPolicy = await documents.add("clearing_policy", { profileCode: reconciliationProfile3, policyRevisionId: clearingPolicyRevisionId, tenantId: source.payments[0].tenant_id, legalEntityId: source.payments[0].legal_entity_id, payrollCurrencyCode: "CNY", paymentCurrencies: ["CNY", "USD", "GBP"], methods: ["bank", "cash"], operations: ["allocate", "reverse", "refund"], threeIndependentNaturalPersonsRequired: true, originalPartitionPolicyCode: "LOCAL.payroll-original-partition.cumulative-half-up-zero-reported.1", rateObservationMeaning: "declared_LOCAL_fixture_clock_not_current_market", formalPolicyIssued: false, physicalBusinessRuleRowProvided: false });
    checkReconciliationPublicationOrigin(token, getPublication(), getWage());
    const caseId = uid9(), subjectTime = (/* @__PURE__ */ new Date()).toISOString(), paymentSubjects = data.payments.map((p) => ({ id: uid9(), tenant_id: p.tenant_id, created_at: subjectTime, row_version: "1", subject_kind: "payment", object_id: p.id }));
    for (const row of paymentSubjects) assertReconciliationLocalRow("business_subject", row);
    const v = { token, getPublication, getWage, origin, originReader: copy15(origin.reader), source, data, clearingPolicy, clearingPolicyRevisionId, initialSources: { base: copy15(source), cash: copy15(cash), fx: copy15(fx) }, initialData: copy15(data), initialCompositionDigest: composition.compositionDigest, rateObservationAt: fx.times.observed, controls: copy15(origin.initialLedgerAtPublication.controls), bases: copy15(origin.initialLedgerAtPublication.bases), statements: copy15(origin.initialLedgerAtPublication.statements), paymentSubjects, postingPeriod: null, sourceViewId: uid9(), budgetVersion: "1", initialContentVerified: true, originals: /* @__PURE__ */ new Map(), completedReceipts: [], completedSnapshots: [], outbox: [], handoffs: [], documents, proposal: null, validated: null, approval: null, history: [], inFlight: false, head: null };
    const s = { modelVersion: version4, caseId, generation: "1", actorId: source.accounts[0].id, purpose: "payroll", online: true, permissions: { read: true, sourceRead: true, write: true }, stage: "idle", attempts: [] };
    const finalPublication = getPublication(), finalWage = getWage(), current = checkReconciliationPublicationOrigin(token, finalPublication, finalWage);
    v.postingPeriod = copy15(finalWage.source.period);
    if (canonical(current.reader) !== canonical(origin.reader)) throw Error("\u6765\u6E90\u521D\u59CB\u5316\u671F\u95F4\u89C2\u5BDF\u5DF2\u53D8");
    bindPublicationReconciliation(token, caseId);
    bound = true;
    vault4.set(caseId, v);
    return save3(s, v);
  } catch (e) {
    if (!bound) abandonReconciliationReservation(token);
    throw e;
  }
}
function transitionReconciliationCase3(input, action, value) {
  const { s, v } = frame4(input), n = next3(s);
  if (!["restore_read", "online", "purpose"].includes(action)) access4(s);
  if (action === "actor") {
    if (!v.source.accounts.some((a) => a.id === value)) throw Error("\u4E0D\u5728\u5177\u540D\u672C\u5730\u5C97\u4F4D\u76EE\u5F55");
    n.actorId = value;
  } else if (["revoke_read", "restore_read", "revoke_write", "restore_write", "revoke_source", "restore_source"].includes(action)) {
    const kind = action.endsWith("read") ? "read" : action.endsWith("write") ? "write" : "sourceRead";
    n.permissions[kind] = action.startsWith("restore");
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "online") {
    if (typeof value !== "boolean") throw Error("\u8FDE\u63A5\u72B6\u6001\u987B\u660E\u786E");
    n.online = value;
  } else if (action === "purpose") {
    if (!["payroll", "self", "shared", "management"].includes(value)) throw Error("\u672A\u77E5\u672C\u5730\u76EE\u7684");
    n.purpose = value;
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "new_review") {
    if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u529E\u7406\u4E2D\u6216\u539F\u952E\u672A\u77E5\uFF0C\u4E0D\u80FD\u91CD\u5F00\u8BF7\u6C42");
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else if (action === "rate_observation") {
    live3(s, v);
    if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u5148\u6838\u539F\u672A\u77E5\u56DE\u6267\uFF0C\u4E0D\u6539\u8D44\u6599\u949F");
    v.rateObservationAt = assertLocalRateObservation(value);
    v.sourceViewId = uid9();
    v.budgetVersion = step3(v.budgetVersion);
    v.proposal = null;
    v.validated = null;
    v.approval = null;
    n.stage = "idle";
  } else throw Error("\u672A\u77E5\u6E05\u507F\u5448\u73B0\u52A8\u4F5C");
  return save3(n, v);
}
function reobserveReconciliationCase3(input) {
  const { s, v } = frame4(input);
  access4(s, true);
  if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u5148\u67E5\u539F\u672A\u77E5\u56DE\u6267\uFF0C\u4E0D\u4EE5\u91CD\u8BFB\u66FF\u4EE3\u6062\u590D");
  const sourceViewId = uid9(), publication2 = v.getPublication(), wage = v.getWage(), result = reobserveReconciliationPublicationOrigin(v.token, publication2, wage);
  frame4(s);
  v.postingPeriod = copy15(wage.source.period);
  v.originReader = copy15(result.reader);
  v.sourceViewId = sourceViewId;
  v.proposal = null;
  v.validated = null;
  v.approval = null;
  return save3(next3(s, "idle"), v);
}
function normalizeIntent3(v, input) {
  if (!input || typeof input !== "object" || Object.keys(input).sort().join("|") !== "businessDate|matches|paymentId|reason") throw Error("\u987B\u5B8C\u6574\u539F\u6B3E\u3001\u4E1A\u52A1\u65E5\u3001\u8BF4\u660E\u4E0E\u53CC\u5E01\u5206\u9879\uFF0C\u4E0D\u63A5\u53D7\u540E\u53F0\u5B57\u6BB5");
  note3(input.reason);
  if (!dateOnly(input.businessDate) || input.businessDate < v.postingPeriod.startsOn || input.businessDate > v.postingPeriod.endsOn || !Array.isArray(input.matches) || input.matches.length < 1 || input.matches.length > 500) throw Error("\u987B\u771F\u5B9E\u4E1A\u52A1\u65E5\u53CA1\u81F3500\u4E2A\u53CC\u5E01\u5206\u9879");
  assertPrivateAppendHistory(v.data, v.initialData.payrollAllocations, v.completedSnapshots, (ref) => v.documents.resolve(ref), v.controls, v.origin.initialLedgerAtPublication.controls);
  const p = v.data.payments.find((p2) => p2.id === input.paymentId);
  if (!p) throw Error("\u987B\u5B9E\u9645\u5177\u540D\u539F\u6B3E");
  const duplicate = /* @__PURE__ */ new Set();
  const matches = input.matches.map((m2) => {
    const allowed = ["kind", "lineId", "statementId", "payrollAmount", "paymentAmount", "fxRateRevisionId", ...m2?.kind === "allocate" ? [] : ["originalAllocationId"]];
    if (!m2 || Object.keys(m2).sort().join("|") !== allowed.sort().join("|") || !["allocate", "reverse", "refund"].includes(m2.kind) || decimal(m2.payrollAmount) <= 0n || decimal(m2.paymentAmount) <= 0n) throw Error("\u53CC\u5E01\u6B63\u5206\u91CF\u3001\u7387\u548C\u539F\u7236\u5FC5\u987B\u5B8C\u6574\uFF0C\u4E0D\u63A5\u53D7\u5355amount\u522B\u540D");
    const statement = v.statements.find((s) => s.id === m2.statementId), line = v.data.lines.find((l) => l.id === m2.lineId), control = statement && v.controls.find((c) => c.liability_root_id === statement.liability_root_id), basis = control && v.bases.find((b) => b.id === control.current_basis_id), original = m2.kind === "allocate" ? null : v.data.payrollAllocations.find((a) => a.id === m2.originalAllocationId);
    if (!statement || !line || !control || !basis || statement.tenant_id !== p.tenant_id || statement.legal_entity_id !== p.legal_entity_id || line.payment_id !== p.id || line.employee_id !== statement.employee_id || line.currency_code !== p.currency_code) throw Error("\u5B9E\u9645\u539F\u6B3E/\u7A33\u5B9A\u5458\u5DE5\u884C/\u6CD5\u4EBA/\u8D23\u4EFB\u4E0D\u7B26");
    if (m2.kind === "allocate" ? p.direction !== "outgoing" || basis.primary_statement_id !== statement.id : !original || original.allocation_kind !== "allocate" || original.statement_id !== statement.id || original.liability_root_id !== control.liability_root_id || original.employee_id !== line.employee_id || m2.kind === "reverse" && (p.id !== original.payment_id || line.id !== original.payment_counterparty_line_id) || m2.kind === "refund" && (p.direction !== "incoming" || p.id === original.payment_id)) throw Error("\u539F\u6B3E\u65B9\u5411/\u539F\u5206\u914D/\u539Fstatement\u5F3A\u7236\u4E0D\u7B26");
    const key = canonical([m2.kind, line.id, statement.id, original?.id ?? null]);
    if (duplicate.has(key)) throw Error("\u672C\u6B21\u539F\u5339\u914D\u91CD\u590D");
    duplicate.add(key);
    const conversionProof = evaluateFxMatchContent({ data: v.data, payment: p, statement, match: m2, original, observedAt: v.rateObservationAt });
    return { ...copy15(m2), payrollAmount: conversionProof.payrollAmount, paymentAmount: conversionProof.paymentAmount, conversionProof, employeeId: statement.employee_id, liabilityRootId: control.liability_root_id, liabilityPeriodId: statement.liability_period_id, controlId: control.id, controlVersion: control.row_version, currentBasisId: basis.id };
  });
  return freeze({ paymentId: p.id, businessDate: input.businessDate, reason: input.reason, matches });
}
function preview3(v, intent) {
  assertPrivateAppendHistory(v.data, v.initialData.payrollAllocations, v.completedSnapshots, (ref) => v.documents.resolve(ref), v.controls, v.origin.initialLedgerAtPublication.controls);
  const p = v.data.payments.find((p2) => p2.id === intent.paymentId), rows = intent.matches.map((m2, i) => ({ ...copy15(v.data.payrollAllocations[0]), id: "19500000-0000-4000-8000-" + String(5e3 + i).padStart(12, "0"), statement_id: m2.statementId, employee_id: m2.employeeId, legal_entity_id: p.legal_entity_id, payment_id: p.id, payment_counterparty_line_id: m2.lineId, payroll_currency_code: m2.conversionProof.payrollCurrencyCode, payment_currency_code: p.currency_code, payroll_amount: m2.payrollAmount, payment_amount: m2.paymentAmount, valuation_mode: m2.conversionProof.kind, fx_rate_revision_id: m2.fxRateRevisionId, allocation_kind: m2.kind, original_allocation_id: m2.originalAllocationId ?? null, liability_basis_id: m2.currentBasisId, liability_root_id: m2.liabilityRootId, liability_period_id: m2.liabilityPeriodId })), prospective = { ...copy15(v.data), payrollAllocations: [...copy15(v.data.payrollAllocations), ...rows] }, before = collectReconciliationBudgetContent(v.data, p.id), after = collectReconciliationBudgetContent(prospective, p.id);
  if (after.payment.remainingAmount === null || decimal(after.payment.remainingAmount) < 0n) throw Error("\u540C\u539F\u6B3E\u5B8C\u6574\u7528\u9014\u9884\u7B97\u4E0D\u8DB3\u6216\u672A\u77E5");
  for (const m2 of intent.matches) {
    const line = before.recipients.find((l) => l.lineId === m2.lineId), lineAfter = after.recipients.find((l) => l.lineId === m2.lineId);
    if (!line || line.state !== "confirmed" || line.remainingAmount === null || !lineAfter || lineAfter.remainingAmount === null || decimal(lineAfter.remainingAmount) < 0n) throw Error("\u7A33\u5B9A\u5458\u5DE5\u884C\u987B\u5DF2\u8BC1\u3001\u5F53\u524D\u660E\u786E\u4E14\u4E0D\u80FD\u8D85\u914D");
    const control = v.controls.find((c) => c.id === m2.controlId), basis = v.bases.find((b) => b.id === control.current_basis_id), scope = { tenant_id: control.tenant_id, employee_id: control.employee_id, legal_entity_id: control.legal_entity_id, liability_root_id: control.liability_root_id, liability_period_id: control.liability_period_id, currency_code: control.currency_code }, paid = payrollLiabilityPaid(scope, prospective.payrollAllocations);
    if (m2.kind === "allocate" && decimal(paid.netPaid) > decimal(basis.liability_amount)) throw Error("\u5B9E\u9645\u5DE5\u8D44\u8D23\u4EFB\u5269\u4F59\u4E0D\u8DB3\uFF0C\u4E0D\u6309\u94F6\u884C\u6B3E\u989D\u591A\u6E05\u507F");
  }
  return freeze({ paymentBefore: before, projectedPaymentAfter: after, simulationOnly: true });
}
async function submitReconciliationReview3(input, intentInput) {
  const captured = freeze(copy15({ input, intentInput })), { s, v } = frame4(captured.input);
  live3(s, v);
  const author = actor3(s, v, "author");
  if (v.inFlight || s.attempts.some((a) => a.status === "unknown")) throw Error("\u6E05\u507F\u5C01\u5B58\u4E2D\u6216\u539F\u952E\u672A\u77E5");
  v.inFlight = true;
  try {
    const intent = normalizeIntent3(v, captured.intentInput), calculation = preview3(v, intent), stamp = dataStamp3(v), docs = reconciliationCaseDocumentStore3(v.documents.documents), intentRef = await docs.add("intent", { profileCode: reconciliationProfile3, ...reconciliationIdentity, author: copy15(author), intent, calculation, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion });
    live3(s, v);
    v.proposal = { author: copy15(author), intent, calculation, intentRef, dataStamp: stamp };
    v.validated = null;
    v.approval = null;
    v.documents = docs;
    v.history.push({ kind: "proposed", intentRef });
    return save3(next3(s, "proposed"), v);
  } finally {
    v.inFlight = false;
  }
}
async function validateReconciliationReview3(input, reason) {
  const { s, v } = frame4(input);
  live3(s, v);
  const reviewer = actor3(s, v, "validator");
  note3(reason);
  assertDraft3(v);
  if (s.stage !== "proposed" || v.inFlight || reviewer.naturalPersonId === v.proposal.author.naturalPersonId) throw Error("\u987B\u53E6\u4E00\u81EA\u7136\u4EBA\u9010\u9879\u6838\u6E90\uFF0C\u4E0D\u80FD\u81EA\u6821");
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore3(v.documents.documents), proposal = copy15(v.proposal), stamp = proposal.dataStamp, calculation = preview3(v, proposal.intent), key = uid9().replaceAll("-", ""), approvalId = uid9(), now = (/* @__PURE__ */ new Date()).toISOString(), p = v.data.payments.find((p2) => p2.id === proposal.intent.paymentId), subject = v.paymentSubjects.find((s2) => s2.object_id === p.id), valuation = v.data.valuations.find((x) => x.payment_id === p.id), put = async (role, body) => {
      const ref = await docs.add(role, body);
      live3(s, v);
      if (dataStamp3(v) !== stamp) throw Error("\u6838\u9A8C\u671F\u95F4\u5B8C\u6574\u9884\u7B97\u6765\u6E90\u5DF2\u53D8");
      return ref;
    };
    const sourceFrame = await put("source_frame", { profileCode: reconciliationProfile3, ...reconciliationIdentity, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, originReader: v.originReader, origin: v.origin, initialSourceScope: v.source.scope, initialCashSourceScope: v.data.cashInitialSourceScope, initialFxSourceScope: v.data.fxInitialSourceScope, initialSourceMeaning: "separate_bank_cash_fx_declared_initial_sets", initialSources: v.initialSources, clearingPolicy: v.clearingPolicy, clearingPolicyRevisionId: v.clearingPolicyRevisionId, initialCompositionDigest: v.initialCompositionDigest, rateObservationAt: v.rateObservationAt, rateObservationMeaning: "declared_LOCAL_fixture_clock_not_current_market", allocationHistory: assertPrivateAppendHistory(v.data, v.initialData.payrollAllocations, v.completedSnapshots, (ref) => v.documents.resolve(ref), v.controls, v.origin.initialLedgerAtPublication.controls), actualCurrentData: v.data, actualCompletedReceipts: v.completedReceipts, actualCompletedSnapshotRefs: v.completedSnapshots, postingPeriod: v.postingPeriod, controls: v.controls, bases: v.bases, statements: v.statements, formalProducerIssued: false }), budgetRef = await put("payment_budget", { profileCode: reconciliationProfile3, sourceFrame, actualSharedBudget: calculation.paymentBefore, sourceCompletenessForNative139Established: false });
    const scopeReview = await put("scope_review", { profileCode: reconciliationProfile3, intentRef: proposal.intentRef, sourceFrame, budgetRef, reviewer: copy15(reviewer), reason, matchedEmployeeIds: proposal.intent.matches.map((m2) => m2.employeeId), matchedStableLineIds: proposal.intent.matches.map((m2) => m2.lineId), sourceScopeReviewOnly: true, newCommandApproved: false });
    const states = [], matches = [];
    for (const m2 of proposal.intent.matches) {
      const control = v.controls.find((c) => c.id === m2.controlId), basis = v.bases.find((b) => b.id === m2.currentBasisId), line = v.data.lines.find((l) => l.id === m2.lineId);
      let paymentEvidence;
      states.push(await put("liability_state", { profileCode: reconciliationProfile3, sourceFrame, control, basis, allOriginalAllocations: v.data.payrollAllocations.filter((a) => a.liability_root_id === m2.liabilityRootId) }));
      const conversion = await put("conversion", { profileCode: reconciliationProfile3, paymentId: p.id, statementId: m2.statementId, observedAt: v.rateObservationAt, ...m2.conversionProof, scopeReview, bookFxAsserted: false });
      if (p.method === "cash") {
        const entry = v.data.cashReceipts.find((e) => e.paymentId === p.id);
        if (!entry || line.evidence_kind !== "cash_receipt" || line.bank_event_id !== null || line.source_document_revision_id !== entry.source.documentRevisionId) throw Error("\u73B0\u91D1\u5339\u914D\u987B\u5B9E\u9645\u539F\u6536\u636E\u53CA\u7A33\u5B9A\u5458\u5DE5\u884C");
        paymentEvidence = copy15(entry.paymentEvidence);
      } else if (p.method === "bank") {
        const bank = v.data.bankEvents.find((e) => e.id === line.bank_event_id);
        if (!bank) throw Error("\u94F6\u884C\u5339\u914D\u7F3A\u771F\u5B9E\u4E8B\u4EF6");
        const bankStatement = { documentRevisionId: bank.source_document_revision_id, schemaRevisionId: bank.source_schema_revision_id, digest: bank.source_digest }, beneficiary = { documentRevisionId: line.source_document_revision_id, schemaRevisionId: line.source_schema_revision_id, digest: line.source_digest }, bankRowKeyDigest = await digest({ eventKey: p.source_event_key, lineKey: line.source_line_key });
        live3(s, v);
        paymentEvidence = { kind: "bank_statement", bankEvent: { kind: "existing_event", eventId: bank.id, evidence: bankStatement }, bankStatement, bankRowKeyDigest, beneficiaryProof: beneficiary };
      } else throw Error("\u672C\u5177\u540D\u540E\u7EE7\u5C1A\u672A\u6709\u7968\u636E\u6216\u5176\u4ED6method\u6E05\u507Fcodec");
      const sourceEventKey = "local-match1:" + await digest({ namespace: p.source_namespace, event: p.source_event_key, line: line.source_line_key, root: m2.liabilityRootId, controlVersion: m2.controlVersion, kind: m2.kind, originalAllocationId: m2.originalAllocationId ?? null });
      live3(s, v);
      const match = { kind: m2.kind, target: { statementId: m2.statementId, employeeId: m2.employeeId, liabilityRootId: m2.liabilityRootId, liabilityPeriodId: m2.liabilityPeriodId, control: { id: m2.controlId, expectedVersion: m2.controlVersion }, currentBasisId: m2.currentBasisId }, conversion: { kind: m2.conversionProof.kind, payrollCurrencyCode: m2.conversionProof.payrollCurrencyCode, paymentCurrencyCode: p.currency_code, payrollAmount: m2.payrollAmount, paymentAmount: m2.paymentAmount, ...m2.conversionProof.kind === "converted" ? { fxRateRevisionId: m2.fxRateRevisionId } : {}, conversion }, paymentEvidence, sourceEventKey };
      if (m2.originalAllocationId) {
        match.originalAllocationId = m2.originalAllocationId;
        match.originalAllocationDigest = await digest(v.data.payrollAllocations.find((a) => a.id === m2.originalAllocationId));
        live3(s, v);
      }
      matches.push(match);
    }
    const reconciliationSource = await put("reconciliation_source", { paymentId: p.id, paymentBudget: budgetRef, liabilityStates: states, liabilityStateChunks: [], matches, bankOrCashSource: p.method === "cash" ? v.data.cashReceipts.find((e) => e.paymentId === p.id).source : sourceFrame, scopeApproval: scopeReview, completeness: "complete" }), partySource = await put("party_source", { profileCode: reconciliationProfile3, sourceFrame, payment: p, valuation, actualSelectedLines: v.data.lines.filter((l) => proposal.intent.matches.some((m2) => m2.lineId === l.id)), sourceUsedIsNative139: false }), partyAdmission = await put("party_admission", { profileCode: reconciliationProfile3, partySource, sourceFrame, scopeReview, actualSharedBudget: calculation.paymentBefore, initializerCodecVerifiedByPrivateOwner: true, nativeExecutionAuthorized: false, localAdmissionPolicy: "qualified_private_source_then_current_independent_approval", formalIssuerIssued: false }), recipientPlan = await put("recipient_plan", { profileCode: reconciliationProfile3, commandCode: reconciliationIdentity.commandCode, decision: "use_existing_lines", entries: matches.map((m2, i) => ({ sourceEventKey: m2.sourceEventKey, lineId: proposal.intent.matches[i].lineId, currentRevisionId: v.data.lines.find((l) => l.id === proposal.intent.matches[i].lineId).current_revision_id })), scopeReview, bankCommandIssued: false, nativeExecutionAuthorized: false, localAdmissionPolicy: "existing_confirmed_lines_under_private_owner" }), cohortGuard = await put("cohort_guard", { profileCode: reconciliationProfile3, sourceFrame, partySource, partyAdmission, recipientPlan, actualPaymentId: p.id, actualEmployeeIds: proposal.intent.matches.map((m2) => m2.employeeId), sourceScopeReview: scopeReview, formalIssuerIssued: false });
    const sourceWatermarkDigest = await digest({ sourceFrame, partySource, partyAdmission, recipientPlan, cohortGuard, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion });
    live3(s, v);
    const business = { schemaVersion: "u21-payment-identity.design.2.native464", idempotencyKey: key, businessDate: proposal.intent.businessDate, reason: proposal.intent.reason, approvalRef: approvalId, dependencySnapshotId: sourceFrame.documentRevisionId, subjectId: subject.id, payload: { payment: { id: p.id, expectedVersion: p.row_version }, paymentValuationSnapshotId: valuation.id, legalEntityId: p.legal_entity_id, policyRevisionId: v.clearingPolicyRevisionId, reconciliationSource, sourceWatermarkDigest }, partySource: clearingContentReference(partySource), partyAdmission: clearingContentReference(partyAdmission), recipientPlan: clearingContentReference(recipientPlan), cohortGuard: clearingContentReference(cohortGuard) }, requestDigest = await digest(business);
    live3(s, v);
    const approvalInstance = { id: approvalId, tenant_id: p.tenant_id, created_at: now, updated_at: now, row_version: "1", requester_id: proposal.author.id, workflow_code: "LOCAL-PAYROLL-CLEARING-THREE", workflow_version: 1, status: "pending", route_rule_revision_id: null, command_code: reconciliationIdentity.commandCode, payload_digest: requestDigest, dependency_digest: sourceWatermarkDigest, subject_id: subject.id };
    assertReconciliationLocalRow("approval_instance", approvalInstance);
    const validated = { business, requestDigest, approvalInstance, sourceFrame, scopeReview, reviewer: copy15(reviewer), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, dataStamp: stamp };
    live3(s, v);
    assertDraft3(v);
    v.validated = freeze(copy15(validated));
    v.approval = null;
    v.documents = docs;
    v.history.push({ kind: "source_validated", scopeReview });
    return save3(next3(s, "validated"), v);
  } finally {
    v.inFlight = false;
  }
}
async function approveReconciliationReview3(input, reason) {
  const { s, v } = frame4(input);
  live3(s, v);
  const approver = actor3(s, v, "approver");
  note3(reason);
  assertDraft3(v);
  if (s.stage !== "validated" || !v.validated || v.inFlight || (/* @__PURE__ */ new Set([v.proposal.author.naturalPersonId, v.validated.reviewer.naturalPersonId, approver.naturalPersonId])).size !== 3) throw Error("\u672C\u6B21\u987B\u7B2C\u4E09\u81EA\u7136\u4EBA\u6279\u51C6\uFF0C\u4E0D\u501F\u539F\u5DE5\u8D44\u53D1\u5E03\u6279\u51C6");
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore3(v.documents.documents), validated = copy15(v.validated), requestDigest = await digest(validated.business);
    live3(s, v);
    if (requestDigest !== validated.requestDigest || validated.dataStamp !== dataStamp3(v)) throw Error("\u5B8C\u6574\u8BF7\u6C42\u6216\u9884\u7B97\u4E0E\u72EC\u7ACB\u6838\u9A8C\u4E0D\u7B26");
    const approvalInstance = { ...copy15(validated.approvalInstance), status: "approved", row_version: "2", updated_at: (/* @__PURE__ */ new Date()).toISOString() }, approvalBinding = await docs.add("approval_binding", { profileCode: reconciliationProfile3, ...reconciliationIdentity, approvalInstance, requestDigest, business: validated.business, intentRef: v.proposal.intentRef, scopeReview: validated.scopeReview, sourceFrame: validated.sourceFrame, threeIndependentPeople: [v.proposal.author, v.validated.reviewer, copy15(approver)], reason, newClearingEffectIssued: false });
    live3(s, v);
    assertDraft3(v);
    v.approval = freeze({ approvalInstance, approvalBinding, approver: copy15(approver) });
    v.documents = docs;
    v.history.push({ kind: "command_approved", approvalBinding });
    return save3(next3(s, "approved"), v);
  } finally {
    v.inFlight = false;
  }
}
function reconciliationView3(input) {
  const { s, v } = frame4(input);
  try {
    access4(s);
  } catch {
    return freeze({ kind: "restricted", notice: "\u5F53\u524D\u76EE\u7684\u6216\u8BFB\u53D6\u804C\u8D23\u4E0D\u542B\u5185\u90E8\u6E05\u507F", caseId: s.caseId });
  }
  let observation = "unread";
  if (s.permissions.sourceRead) try {
    const current = checkReconciliationPublicationOrigin(v.token, v.getPublication(), v.getWage());
    frame4(s);
    observation = canonical(current.reader) === canonical(v.originReader) ? "current" : "stale";
  } catch {
    observation = "stale";
  }
  frame4(s);
  access4(s);
  if (!s.permissions.sourceRead || observation !== "current" || s.attempts.some((a) => a.status === "unknown")) return freeze({ kind: "readable", stage: s.stage, actorId: s.actorId, accounts: copy15(v.source.accounts), sourceObservation: observation, write: s.permissions.write, sourceRead: s.permissions.sourceRead, sourceReadable: false, payments: [], allocations: [], lineRevisions: [], budgets: [], handoffs: [], controls: [], statements: [], bases: [], recipientLines: [], proposal: null, validated: null, approval: null, history: [], attempts: copy15(s.attempts), documentCount: s.attempts.some((a) => a.status === "unknown") ? null : v.documents.documents.length, clearingEffectIssued: s.attempts.some((a) => a.status === "recorded"), nativeSourceUsedGatesPassed: false });
  return freeze({ kind: "readable", profileCode: reconciliationProfile3, stage: s.stage, actorId: s.actorId, accounts: copy15(v.source.accounts), sourceObservation: observation, write: s.permissions.write, sourceRead: s.permissions.sourceRead, sourceReadable: true, fxRates: copy15(v.data.fxRates), rateObservationAt: v.rateObservationAt, rateObservationMeaning: "declared_LOCAL_fixture_clock_not_current_market", sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, activeIntentRef: copy15(v.proposal?.intentRef ?? null), payments: copy15(v.data.payments), allocations: copy15(v.data.payrollAllocations), lineRevisions: copy15(v.data.revisions), budgets: v.data.payments.map((p) => collectReconciliationBudgetContent(v.data, p.id)), handoffs: copy15(v.handoffs), controls: copy15(v.controls), statements: copy15(v.statements), bases: copy15(v.bases), recipientLines: copy15(v.data.lines), proposal: v.proposal ? { intent: copy15(v.proposal.intent), calculation: copy15(v.proposal.calculation) } : null, validated: v.validated ? { business: copy15(v.validated.business), requestDigest: v.validated.requestDigest, approvalStatus: v.approval ? "approved" : "pending" } : null, approval: v.approval ? copy15(v.approval) : null, history: copy15(v.history), attempts: copy15(s.attempts), documentCount: v.documents.documents.length, clearingEffectIssued: s.attempts.some((a) => a.status === "recorded"), nativeSourceUsedGatesPassed: false });
}
function reconciliationSourceOriginal3(input) {
  const { s, v } = frame4(input);
  live3(s, v, false);
  if (s.attempts.some((a) => a.status === "unknown")) throw Error("\u539F\u952E\u672A\u77E5\uFF0C\u5148\u67E5\u56DE\u6267\uFF0C\u4E0D\u4ECE\u5F53\u524D\u660E\u7EC6\u731C\u7ED3\u679C");
  return freeze({ currentOriginReader: copy15(v.originReader), currentPostingPeriod: copy15(v.postingPeriod), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, origin: copy15(v.origin), source: copy15(v.source), currentData: copy15(v.data), controls: copy15(v.controls), paymentSubjects: copy15(v.paymentSubjects), proposal: copy15(v.proposal), validated: copy15(v.validated), approval: copy15(v.approval), documents: copy15(v.documents.documents), handoffs: copy15(v.handoffs), completedReceiptRows: copy15(v.completedReceipts), completedSnapshotRefs: copy15(v.completedSnapshots), outbox: copy15(v.outbox), clearingEffectIssued: s.attempts.some((a) => a.status === "recorded") });
}
async function executeReconciliation3(input, options = {}) {
  const captured = freeze(copy15({ input, options })), { s, v } = frame4(captured.input), o = captured.options;
  access4(s);
  if (Object.keys(o).some((k) => !["loseResponse", "commit", "failAt"].includes(k)) || o.loseResponse !== void 0 && typeof o.loseResponse !== "boolean" || o.commit !== void 0 && typeof o.commit !== "boolean" || o.failAt !== void 0 && !["allocation", "control", "budget", "trace", "receipt", null].includes(o.failAt)) throw Error("\u672A\u77E5\u672C\u5730\u4E8B\u52A1\u9009\u9879");
  if (v.validated && s.attempts.some((a) => a.key === v.validated.business.idempotencyKey && a.status === "recorded")) return save3(s, v);
  live3(s, v);
  const author = actor3(s, v, "author");
  assertDraft3(v);
  if (v.inFlight || s.stage !== "approved" || !v.validated || !v.approval || author.id !== v.proposal.author.id || s.attempts.some((a) => a.status === "unknown")) throw Error("\u987B\u672C\u6B21\u5DF2\u6279\u51C6\u8BF7\u6C42\u7531\u539F\u7ECF\u529E\u767B\u8BB0\uFF1B\u672A\u77E5\u53EA\u67E5\u539F\u952E");
  v.inFlight = true;
  try {
    const context = { caseId: s.caseId, author: copy15(author), validated: copy15(v.validated), approval: copy15(v.approval), intent: copy15(v.proposal.intent), source: copy15(v.source), data: copy15(v.data), controls: copy15(v.controls), bases: copy15(v.bases), statements: copy15(v.statements), originReader: copy15(v.originReader), sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, publishedRun: copy15(v.origin.initialLedgerAtPublication.run), documents: copy15(v.documents.documents) }, key = context.validated.business.idempotencyKey, nextViewId = uid9(), guard = () => {
      live3(s, v);
      assertDraft3(v);
      if (v.validated.requestDigest !== context.validated.requestDigest || v.approval.approvalBinding.digest !== context.approval.approvalBinding.digest) throw Error("\u672C\u6B21\u72EC\u7ACB\u6279\u51C6\u5DF2\u53D8");
    };
    preview3(v, v.proposal.intent);
    const staged = await constructReconciliationEffect3(context, guard, { failAt: o.failAt ?? null });
    guard();
    await verifyReconciliationEffectContent3(staged);
    guard();
    const committed = o.commit !== false, status = o.loseResponse || !committed ? "unknown" : "recorded", effect = committed ? staged : null, attempt = { key, requestDigest: staged.requestDigest, status, receiptId: status === "recorded" ? staged.receipt.receiptId : null, result: status === "recorded" ? copy15(staged.response) : null, responseDigest: status === "recorded" ? staged.responseDigest : null, presentation: status === "recorded" ? copy15(staged.presentation) : null };
    const originals = new Map(v.originals);
    originals.set(key, freeze({ business: copy15(staged.business), requestDigest: staged.requestDigest, approvalBinding: copy15(context.approval.approvalBinding), effect, journalOutcome: committed ? "committed" : "not_committed" }));
    const nextLedger = effect ? { data: copy15(effect.dataAfter), controls: copy15(effect.controlsAfter), documents: reconciliationCaseDocumentStore3(effect.documents), receipts: [...v.completedReceipts, copy15(effect.receiptRow)], snapshots: [...v.completedSnapshots, copy15(effect.snapshotRef)], outbox: [...v.outbox, copy15(effect.objects.outbox_event)], budgetVersion: step3(v.budgetVersion) } : null;
    const out = next3(s, status);
    out.attempts.push(attempt);
    const publicState = freeze(copy15(out)), head = canonical(publicState), history = [...v.history, { kind: status, key }];
    guard();
    v.originals = originals;
    if (nextLedger) {
      v.data = nextLedger.data;
      v.controls = nextLedger.controls;
      v.documents = nextLedger.documents;
      v.completedReceipts = nextLedger.receipts;
      v.completedSnapshots = nextLedger.snapshots;
      v.outbox = nextLedger.outbox;
      v.budgetVersion = nextLedger.budgetVersion;
      v.sourceViewId = nextViewId;
    }
    v.history = history;
    v.head = head;
    return publicState;
  } finally {
    v.inFlight = false;
  }
}
function lookupReconciliation3(input, key) {
  const { s, v } = frame4(input);
  access4(s);
  if (v.inFlight) throw Error("\u6E05\u507F\u4E8B\u52A1\u5C01\u5B58\u4E2D");
  const original = v.originals.get(key), index = s.attempts.findIndex((a2) => a2.key === key);
  if (!original || index < 0 || s.attempts[index].requestDigest !== original.requestDigest) throw Error("\u987B\u540C\u6E05\u507F\u8EAB\u4EFD\u4E0E\u539F\u952E\uFF0C\u4E0D\u731C\u5176\u5B83\u4EFB\u52A1");
  if (s.attempts[index].status !== "unknown") return save3(s, v);
  const out = next3(s, original.journalOutcome === "committed" ? "recorded" : "not_found"), a = out.attempts[index];
  if (original.effect) {
    a.status = "recorded";
    a.receiptId = original.effect.receipt.receiptId;
    a.result = copy15(original.effect.response);
    a.responseDigest = original.effect.responseDigest;
    a.presentation = copy15(original.effect.presentation);
  } else {
    a.status = "not_found";
    a.confirmation = "LOCAL_journal_definitively_not_committed";
  }
  v.history.push({ kind: "original_key_checked", key, status: a.status });
  return save3(out, v);
}
function reconciliationOriginal3(input, key, includeSources = false) {
  const { s, v } = frame4(input);
  access4(s);
  if (includeSources) live3(s, v, false);
  const a = s.attempts.find((a2) => a2.key === key), o = v.originals.get(key);
  if (!a || !o) throw Error("\u65E0\u6B64\u6E05\u507F\u539F\u952E");
  const effect = a.status === "recorded" && o.effect ? includeSources ? copy15(o.effect) : { response: copy15(o.effect.response), responseDigest: o.effect.responseDigest, presentation: copy15(o.effect.presentation), receiptRow: copy15(o.effect.receiptRow), snapshotId: o.effect.snapshotBody.id, actualChangedObjects: copy15(o.effect.actualChangedObjects) } : null;
  return freeze({ attempt: copy15(a), business: copy15(o.business), requestDigest: o.requestDigest, approvalBinding: copy15(o.approvalBinding), effect });
}
async function takeReconciliationHandoff3(input) {
  const { s, v } = frame4(input);
  live3(s, v);
  assertDraft3(v);
  const expected = { proposed: "validator", validated: "approver", approved: "author" }[s.stage];
  if (!expected || v.inFlight) throw Error("\u5F53\u524D\u6CA1\u6709\u53EF\u63A5\u6536\u7684\u672C\u6B21\u529E\u7406\u8D44\u6599");
  const receiver = actor3(s, v, expected), scopeKey = canonical([s.stage, v.proposal.intentRef, v.sourceViewId, v.budgetVersion, receiver.id]);
  if (v.handoffs.some((h) => h.scopeKey === scopeKey)) return save3(s, v);
  v.inFlight = true;
  try {
    const docs = reconciliationCaseDocumentStore3(v.documents.documents), body = { profileCode: reconciliationProfile3, caseId: s.caseId, kind: "local_task_material_received", stage: s.stage, scopeKey, intentRef: v.proposal.intentRef, requestDigest: v.validated?.requestDigest ?? null, sourceViewId: v.sourceViewId, budgetVersion: v.budgetVersion, receiver: copy15(receiver), receivedAt: (/* @__PURE__ */ new Date()).toISOString(), doesNotApproveOrExecute: true, formalTaskIssuerIssued: false }, ref = await docs.add("task_handoff", body);
    live3(s, v);
    assertDraft3(v);
    v.documents = docs;
    v.handoffs.push(freeze({ ...body, reference: ref }));
    v.history.push({ kind: "materials_received", reference: ref, receiverId: receiver.id });
    return save3(next3(s), v);
  } finally {
    v.inFlight = false;
  }
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/ReconciliationFxPanel.jsx
var stageNames3 = { idle: "\u786E\u8BA4\u6765\u6E90\u5E76\u586B\u5199\u672C\u6B21\u6838\u5B9E", proposed: "\u5F85\u72EC\u7ACB\u6821\u9A8C\u4EBA\u63A5\u624B", validated: "\u72EC\u7ACB\u6821\u9A8C\u5B8C\u6210\uFF0C\u5F85\u7B2C\u4E09\u4EBA\u6279\u51C6", approved: "\u672C\u6B21\u5DF2\u6279\u51C6\uFF0C\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0", unknown: "\u7ED3\u679C\u5F85\u6838\u5B9E\uFF1A\u5148\u67E5\u539F\u952E", recorded: "\u672C\u5730\u6838\u5B9E\u5DF2\u4FDD\u5B58", not_found: "\u539F\u952E\u660E\u786E\u672A\u767B\u8BB0\uFF1A\u91CD\u65B0\u6838\u5BF9\u540E\u63D0\u8BF7" };
var modes3 = [["web", "Web\u534F\u540C"], ["desktop", "\u4E13\u4E1A\u684C\u9762"], ["mobile", "\u79FB\u52A8\u63A5\u8D23\u4E0E\u5BA1\u6838"], ["touch", "\u5171\u4EAB\u89E6\u6478\u63A5\u7EED"], ["management", "\u7ECF\u8425\u7BA1\u7406\u8303\u56F4"], ["device", "\u8BBE\u5907\u4E0E\u540C\u6B65\u8FB9\u754C"]];
var zero3 = 0n;
function ReconciliationFxPanel({ getWage, getPublication, onReturnPublication, onBusyChange, getCurrent }) {
  const [s, setNative] = useWorkspaceState("hr03-reconciliation-fx-native.1", () => null), [form, setForm] = useWorkspaceState("hr03-reconciliation-fx-form.1." + (s?.caseId ?? "unclaimed"), () => ({ kind: "allocate", paymentId: "", originalId: "", businessDate: "2026-10-28", reason: "", selected: [], payrollAmounts: {}, paymentAmounts: {}, unwindPayrollAmount: "", unwindPaymentAmount: "", rateId: "", observationInput: "" })), [notes, setNotes] = useWorkspaceState("hr03-reconciliation-fx-role-notes.1." + (s?.caseId ?? "unclaimed"), () => ({})), [mode, setMode] = useWorkspaceState("hr03-reconciliation-fx-mode.1." + (s?.caseId ?? "unclaimed"), () => "web");
  const { commit, late, setLate } = usePresentationCommit("hr03-reconciliation-fx-native.1", s, setNative, getCurrent);
  const [busy, setBusy] = useState(false), [notice, setNotice] = useState(""), [full, setFull] = useState(null), [record, setRecord] = useState(null), [lose, setLose] = useState(true), [reviewed, setReviewed] = useState(false), status = useRef(null);
  let view = null, unavailable = "";
  if (s) try {
    view = reconciliationView3(s);
  } catch (e) {
    unavailable = e.message;
  }
  const readable = view?.kind === "readable", source = readable && view.sourceReadable, actor4 = view?.accounts?.find((a) => a.id === s?.actorId), unknown = s?.attempts.some((a) => a.status === "unknown"), stage = unknown ? "unknown" : view?.stage, compact = mode === "mobile", restrictedMode = ["touch", "management", "device"].includes(mode);
  useLayoutEffect(() => {
    if (notice) status.current?.focus();
  }, [notice]);
  async function act(fn, message) {
    if (typeof getCurrent !== "function") {
      setNotice("\u5F53\u524D\u4F1A\u8BDD\u4FDD\u5B58\u63A5\u53E3\u672A\u63A5\u9F50\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\uFF0C\u6682\u4E0D\u529E\u7406\u3002");
      return;
    }
    if (getCurrent() !== s) {
      setNotice("\u5F53\u524D\u4EFB\u52A1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u4EFB\u52A1\u540E\u518D\u529E\u7406\u3002");
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setNotice("");
    setFull(null);
    setRecord(null);
    try {
      const next4 = await fn();
      const adopted = commit(next4);
      setReviewed(false);
      setNotice(adopted ? message : "\u539F\u4EFB\u52A1\u72B6\u6001\u5DF2\u4FDD\u7559\uFF0C\u5F53\u524D\u65B0\u4EFB\u52A1\u672A\u56DE\u9000\uFF1B\u6309\u539F\u952E\u6838\u5BF9\uFF0C\u4E0D\u91CD\u590D\u767B\u8BB0\u3002");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  const change = (action, value) => act(() => transitionReconciliationCase3(s, action, value), "\u5DF2\u66F4\u65B0\u5F53\u524D\u4F1A\u8BDD\u6761\u4EF6\u3002\u5DF2\u6210\u7ACB\u7684\u6E05\u507F\u8BB0\u5F55\u4FDD\u6301\u539F\u4EF6\uFF0C\u672C\u6B21\u51C6\u5907\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u6838\u5BF9\u3002");
  const employeeIds = source ? [...new Set(view.controls.map((c) => c.employee_id))] : [], employee = (id2) => "\u6F14\u793A\u5458\u5DE5" + (["\u7532", "\u4E59"][employeeIds.indexOf(id2)] ?? String(employeeIds.indexOf(id2) + 1));
  const budget = (id2) => view?.budgets?.find((b) => b.payment.paymentId === id2), paymentLabel = (p2) => `${p2.counterparty_kind === "payroll_batch" ? "\u6574\u6279" : employee(p2.employee_id)}${p2.method === "cash" ? "\u73B0\u91D1" : "\u94F6\u884C"}${p2.direction === "incoming" ? "\u6536\u5165" : "\u652F\u51FA"} ${p2.amount} ${p2.currency_code}`;
  const originalLabel = (a) => `\u5F52\u5C5E\u8BB0\u5F55${view.allocations.filter((r) => r.allocation_kind === "allocate").findIndex((r) => r.id === a.id) + 1} \xB7 ${paymentLabel(view.payments.find((p2) => p2.id === a.payment_id))} \xB7 \u539F\u5339\u914D ${a.payment_amount} ${a.payment_currency_code} \u2192 \u5DE5\u8D44 ${a.payroll_amount} ${a.payroll_currency_code}`;
  const originals = source ? view.allocations.filter((a) => a.allocation_kind === "allocate") : [], original = originals.find((a) => a.id === form.originalId) ?? originals[0], candidates = source ? view.payments.filter((p2) => form.kind === "refund" ? p2.direction === "incoming" && p2.employee_id === original?.employee_id : form.kind === "reverse" ? p2.id === original?.payment_id : p2.direction === "outgoing") : [], p = candidates.find((p2) => p2.id === form.paymentId) ?? candidates.find((p2) => decimal(budget(p2.id)?.payment.remainingAmount ?? "0") > zero3) ?? candidates[0];
  const selectedLines = source && p ? view.recipientLines.filter((l) => l.payment_id === p.id && (form.kind === "allocate" || l.employee_id === original?.employee_id)) : [];
  const controlFor = (id2) => view.controls.find((c) => c.employee_id === id2), basisFor = (id2) => view.bases.find((b) => b.id === controlFor(id2)?.current_basis_id);
  function remaining(id2) {
    const c = controlFor(id2), basis = basisFor(id2);
    if (!c || !basis) return null;
    const paid = payrollLiabilityPaid({ tenant_id: c.tenant_id, employee_id: c.employee_id, legal_entity_id: c.legal_entity_id, liability_root_id: c.liability_root_id, liability_period_id: c.liability_period_id, currency_code: c.currency_code }, view.allocations);
    return amount(decimal(basis.liability_amount) - decimal(paid.netPaid));
  }
  const currentRateCandidates = source && p ? (view.fxRates ?? []).filter((r) => r.from_currency_code === p.currency_code && r.to_currency_code === "CNY") : [], selectedRate = currentRateCandidates.find((r) => r.id === form.rateId) ?? currentRateCandidates[0], isConverted = p?.currency_code !== "CNY";
  const rateId = form.kind === "reverse" ? original?.fx_rate_revision_id ?? null : isConverted ? selectedRate?.id ?? null : null;
  function buildIntent() {
    if (!p) throw Error("\u7F3A\u672C\u6B21\u771F\u5B9E\u539F\u6B3E\u8D44\u6599\uFF0C\u5148\u6838\u8D44\u91D1\u6765\u6E90\u3002");
    const matches = form.kind === "allocate" ? selectedLines.filter((l) => form.selected.includes(l.employee_id)).map((l) => ({ kind: "allocate", statementId: basisFor(l.employee_id).primary_statement_id, lineId: l.id, payrollAmount: form.payrollAmounts[l.employee_id] ?? "", paymentAmount: form.paymentAmounts[l.employee_id] ?? "", fxRateRevisionId: rateId })) : [{ kind: form.kind, statementId: original.statement_id, lineId: form.kind === "reverse" ? original.payment_counterparty_line_id : selectedLines[0]?.id, payrollAmount: form.unwindPayrollAmount, paymentAmount: form.unwindPaymentAmount, fxRateRevisionId: rateId, originalAllocationId: original.id }];
    return { paymentId: p.id, businessDate: form.businessDate, reason: form.reason, matches };
  }
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  function chooseMode(value) {
    setFull(null);
    setRecord(null);
    setMode(value);
    if (value === "touch" && s && s.purpose === "payroll") change("purpose", "shared");
  }
  const canReadResult = readable && !restrictedMode, canWork = source && view.write && s?.online && !unknown && !restrictedMode;
  const expected = { proposed: "validator", validated: "approver", approved: "author" }[stage];
  const receivedHere = source && view.handoffs.some((h) => h.stage === stage && h.receiver.id === s.actorId && h.intentRef.digest === view.activeIntentRef?.digest && h.sourceViewId === view.sourceViewId);
  const resultItems = readable ? view.attempts ?? [] : [];
  function inspect(key, withSources) {
    try {
      setRecord({ ownerDTO: s, withSources, body: reconciliationOriginal3(s, key, withSources) });
      setFull(null);
    } catch (e) {
      setNotice(e.message);
    }
  }
  function download(key) {
    try {
      const item = reconciliationOriginal3(s, key, false);
      if (!item.effect) throw Error("\u539F\u56DE\u6267\u5C1A\u672A\u786E\u8BA4\uFF0C\u4E0D\u4E0B\u8F7D\u5047\u6210\u529F\u7ED3\u679C\u3002");
      const url = URL.createObjectURL(new Blob([JSON.stringify(item, null, 2)], { type: "application/json" })), a = document.createElement("a");
      a.href = url;
      a.download = "\u5DE5\u8D44\u539F\u6B3E\u6838\u5B9E-" + key + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (e) {
      setNotice(e.message);
    }
  }
  return /* @__PURE__ */ fake_default.createElement("section", { className: "reconciliation-case mode-" + mode, "aria-label": "\u539F\u6B3E\u4E0E\u5DE5\u8D44\u6E05\u507F\u6838\u5B9E" }, /* @__PURE__ */ fake_default.createElement("header", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("p", null, "HR-03 \xB7 \u539F\u6B3E\u53CC\u5E01\u6E05\u507F\u7684\u5177\u540D\u540E\u7EE7"), /* @__PURE__ */ fake_default.createElement("h1", null, "\u6838\u5BF9\u539F\u6B3E\uFF0C\u518D\u767B\u8BB0\u672C\u6B21\u6E05\u507F"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6838\u8D23\u4EFB\u4E0E\u6210\u529F\u8D44\u6599 \u2192 \u7ECF\u529E\u63D0\u8BF7 \u2192 \u72EC\u7ACB\u6821\u9A8C \u2192 \u7B2C\u4E09\u4EBA\u6279\u51C6 \u2192 \u767B\u8BB0\u5E76\u67E5\u539F\u56DE\u6267\u3002\u6838\u5BF9\u5DE5\u8D44\u5E01\u4E0E\u539F\u6B3E\u5E01\u4E24\u4EFD\u91D1\u989D\uFF1B\u8D44\u6599\u4E3A\u5177\u540D\u672C\u5730\u5408\u6210\u539F\u4EF6\uFF0C\u4E0D\u53D1\u8D77\u771F\u5B9E\u4ED8\u6B3E\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u4EFB\u52A1\u5DE5\u4F5C\u65B9\u5F0F", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u4EFB\u52A1\u5DE5\u4F5C\u65B9\u5F0F", value: mode, disabled: busy, onChange: (e) => chooseMode(e.target.value) }, modes3.map(([id2, name]) => /* @__PURE__ */ fake_default.createElement("option", { key: id2, value: id2 }, name)))), /* @__PURE__ */ fake_default.createElement("ol", { className: "clearing-route" }, /* @__PURE__ */ fake_default.createElement("li", null, "\u786E\u8BA4\u539F\u6B3E\u4E0E\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("li", null, "\u63D0\u8BF7\u4E0E\u72EC\u7ACB\u6821\u9A8C"), /* @__PURE__ */ fake_default.createElement("li", null, "\u672C\u6B21\u72EC\u7ACB\u6279\u51C6"), /* @__PURE__ */ fake_default.createElement("li", null, "\u767B\u8BB0\u4E0E\u539F\u952E\u6838\u5B9E")), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: onReturnPublication, disabled: busy }, "\u8FD4\u56DE\u5DE5\u8D44\u8D23\u4EFB\u4E0E\u53D1\u5E03")), notice && /* @__PURE__ */ fake_default.createElement("div", { className: "surface clearing-notice", role: "status", tabIndex: -1, ref: status }, notice), mode === "touch" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u5171\u4EAB\u89E6\u6478\uFF1A\u5148\u4FDD\u62A4\u5F53\u524D\u4EBA\u7684\u79C1\u5BC6\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u5171\u4EAB\u4F1A\u8BDD\u6CA1\u6709\u672C\u4EFB\u52A1\u7684\u85AA\u8D44\u79C1\u5BC6\u8303\u56F4\u3002\u5DE5\u8D44\u3001\u539F\u6B3E\u3001\u524D\u4EBA\u8BF4\u660E\u53CA\u5B8C\u6574\u539F\u4EF6\u5747\u4E0D\u5728\u6B64\u5448\u73B0\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8D44\u6599\u4EA4\u63A5\u5E94\u56DE\u5230\u672C\u4EBA\u83B7\u6743\u4F1A\u8BDD\uFF1B\u5F53\u524D\u672A\u63A5\u5165\u7EC8\u7AEF\u6362\u4EBA\u8BA4\u8BC1\uFF0C\u9690\u85CF\u6B64\u4EFB\u52A1\u4E0D\u4EE3\u8868\u5B8C\u6210\u7EC8\u7AEF\u767B\u51FA\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u56DE\u5230\u672C\u4EBA\u83B7\u6743\u63A5\u7EED\u5165\u53E3")) : mode === "management" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u8425\u6C47\u603B\u8303\u56F4\u5C1A\u672A\u5F00\u653E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5408\u6210\u76EE\u5F55\u53EA\u6709\u7ECF\u529E\u3001\u72EC\u7ACB\u6821\u9A8C\u548C\u6279\u51C6\u5C97\u4F4D\uFF0C\u6CA1\u6709\u7ECF\u8425\u6C47\u603B\u6388\u6743\u53CA\u5176\u622A\u81F3\u53E3\u5F84\u3002\u6B64\u5904\u4E0D\u663E\u793A\u4E2A\u4EBA\u5DE5\u8D44\u3001\u94F6\u884C\u884C\u6216\u63A8\u7B97\u4E3A0\u7684\u6307\u6807\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u56DE\u539F\u6838\u5B9E\u4EFB\u52A1")) : mode === "device" ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u52A8\u4F5C\u7531\u83B7\u6743\u4EBA\u5458\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u5165\u53E3\u4E0D\u5411\u94F6\u884C\u6216\u673A\u5668\u53D1\u9001\u4ED8\u6B3E\u6307\u4EE4\u3002\u8BBE\u5907\u91C7\u96C6\u3001\u7A33\u5B9A\u4E8B\u4EF6\u4E0E\u540C\u6B65\u56DE\u6267\u9700\u6CBF\u5404\u81EA\u6765\u6E90\u804C\u8D23\u529E\u7406\uFF1B\u5F53\u524D\u6CA1\u6709\u8FDE\u63A5\u5916\u90E8\u8BBE\u5907\u961F\u5217\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u6B21\u767B\u8BB0\u82E5\u7ED3\u679C\u672A\u77E5\uFF0C\u8FD4\u56DE\u539F\u4EFB\u52A1\u6309\u539F\u952E\u67E5\u8BE2\uFF1B\u4E0D\u4EE5\u6362\u8BBE\u5907\u6216\u65B0\u952E\u8865\u529E\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("web") }, "\u8FD4\u56DE\u539F\u4EFB\u52A1\u6838\u5BF9\u56DE\u6267")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, !s ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u63A5\u8FC7\u672C\u7A97\u53E3\u5DF2\u6210\u7ACB\u7684\u8D23\u4EFB"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u5728\u672C\u7A97\u53E3\u5B8C\u6210\u5DE5\u8D44\u53D1\u5E03\u5E76\u6838\u5B9E\u539F\u56DE\u6267\u3002\u6765\u6E90\u672A\u9F50\u3001\u7ED3\u679C\u672A\u77E5\u6216\u65E0\u8BFB\u53D6\u8303\u56F4\u65F6\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\u5904\u7406\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !getPublication || !getWage, onClick: () => act(() => createReconciliationCase3(getPublication, getWage), "\u5DF2\u63A5\u8FC7\u5DF2\u6210\u7ACB\u8D23\u4EFB\u3002\u5148\u6838\u672C\u6B21\u539F\u6B3E\u4E0E\u5458\u5DE5\u6210\u529F\u8D44\u6599\u3002") }, "\u63A5\u8FC7\u5F53\u524D\u5DF2\u53D1\u5E03\u8D23\u4EFB")) : unavailable ? /* @__PURE__ */ fake_default.createElement("section", { className: "surface", role: "alert" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u5F53\u524D\u8FD0\u884C\u4E0A\u4E0B\u6587\u5DF2\u53D8\u5316"), /* @__PURE__ */ fake_default.createElement("p", null, unavailable), /* @__PURE__ */ fake_default.createElement("p", null, "\u4FDD\u7559\u6B64\u7A97\u53E3\u548C\u539F\u56DE\u6267\uFF0C\u8FD4\u56DE\u5F53\u524D\u8D44\u6599\u63A5\u7EED\uFF1B\u4E0D\u4ECE\u5F52\u6863\u53E6\u5EFA\u76F8\u540C\u4EFB\u52A1\u3002")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, readable ? stageNames3[stage] : "\u5F53\u524D\u4E0D\u80FD\u8BFB\u53D6\u672C\u4EFB\u52A1"), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u672C\u5730\u5C97\u4F4D\u3001\u76EE\u7684\u4E0E\u8FDE\u63A5\u6F14\u793A"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5207\u6362\u5DE5\u4F5C\u65B9\u5F0F\u4E0D\u6388\u65B0\u6743\u9650\u3002\u4E09\u4F4D\u529E\u7406\u4EBA\u5FC5\u987B\u662F\u4E0D\u540C\u81EA\u7136\u4EBA\uFF1B\u4E0B\u5217\u5F00\u5173\u53EA\u6F14\u793A\u672C\u4EFB\u52A1\u7684\u8BFB\u53D6\u4E0E\u529E\u7406\u6761\u4EF6\u3002"), readable && /* @__PURE__ */ fake_default.createElement("label", null, "\u5F53\u524D\u6E05\u507F\u529E\u7406\u4EBA", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u5F53\u524D\u6E05\u507F\u529E\u7406\u4EBA", value: s.actorId, disabled: busy, onChange: (e) => change("actor", e.target.value) }, view.accounts.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, a.name)))), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change(s.permissions.read ? "revoke_read" : "restore_read") }, s.permissions.read ? "\u64A4\u56DE\u6E05\u507F\u8BFB\u53D6" : "\u4EC5\u6062\u590D\u6E05\u507F\u8BFB\u53D6"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.read || !s.online || s.purpose !== "payroll", onClick: () => change(s.permissions.sourceRead ? "revoke_source" : "restore_source") }, s.permissions.sourceRead ? "\u64A4\u56DE\u6765\u6E90\u539F\u6587" : "\u6062\u590D\u6765\u6E90\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.read || !s.online || s.purpose !== "payroll", onClick: () => change(s.permissions.write ? "revoke_write" : "restore_write") }, s.permissions.write ? "\u64A4\u56DE\u529E\u7406\u804C\u8D23" : "\u53E6\u884C\u6062\u590D\u529E\u7406\u804C\u8D23"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change("online", !s.online) }, s.online ? "\u6A21\u62DF\u65AD\u5F00\u8FDE\u63A5" : "\u6062\u590D\u8FDE\u63A5"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => change("purpose", s.purpose === "payroll" ? "self" : "payroll") }, s.purpose === "payroll" ? "\u5207\u5230\u672C\u4EBA\u9605\u89C8\u76EE\u7684" : "\u56DE\u5230\u85AA\u8D44\u529E\u7406\u76EE\u7684"))), !readable && /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4EFB\u52A1\u5185\u5BB9\u5DF2\u9690\u85CF\u3002\u6062\u590D\u8FDE\u63A5\u6216\u672C\u4EBA\u83B7\u6743\u76EE\u7684\u540E\u518D\u8BFB\uFF1B\u6062\u590D\u8BFB\u53D6\u4E0D\u6062\u590D\u529E\u7406\u804C\u8D23\u3002"), readable && !source && !unknown && /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u6765\u6E90\u8BFB\u53D6\u6216\u89C2\u5BDF\u5DF2\u5931\u6548\uFF0C\u5B8C\u6574\u6765\u6E90\u4E0E\u5F85\u6279\u8BF7\u6C42\u5DF2\u9690\u85CF\uFF1B\u5DF2\u6210\u7ACB\u7684\u539F\u7ED3\u679C\u4FDD\u7559\u3002\u5148\u6062\u590D\u76F8\u5E94\u6765\u6E90\u804C\u8D23\uFF0C\u518D\u663E\u5F0F\u91CD\u8BFB\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !s.permissions.sourceRead, onClick: () => act(() => reobserveReconciliationCase3(s), "\u5DF2\u91CD\u8BFB\u5F53\u524D\u6765\u6E90\uFF0C\u672C\u6B21\u51C6\u5907\u4E0E\u6279\u51C6\u5DF2\u6E05\u9664\u3002\u5F53\u524D\u6E05\u507F\u6570\u636E\u548C\u5386\u53F2\u8BB0\u5F55\u4FDD\u6301\u3002") }, "\u91CD\u8BFB\u5F53\u524D\u6765\u6E90"))), !s.online && s.permissions.read && s.purpose === "payroll" && s.attempts.some((a) => a.status === "unknown") && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u79BB\u7EBF\u4FDD\u7559\u539F\u4EFB\u52A1"), /* @__PURE__ */ fake_default.createElement("p", null, "\u8FDE\u63A5\u6062\u590D\u540E\u53EA\u67E5\u8FD9\u6B21\u539F\u952E\u3002\u5F53\u524D\u4E0D\u65B0\u5EFA\u8BF7\u6C42\uFF0C\u4E5F\u4E0D\u5224\u65AD\u767B\u8BB0\u6210\u529F\u6216\u5931\u8D25\u3002"), s.attempts.filter((a) => a.status === "unknown").map((a) => /* @__PURE__ */ fake_default.createElement("p", { className: "clearing-key", key: a.key }, "\u672C\u6B21\u539F\u952E\uFF1A", a.key))), source && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u672C\u6B21\u529E\u7406\u8DEF\u7EBF\u4E0E\u6765\u6E90"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5F53\u524D\u4E3A", actor4?.name, "\u3002", stage === "proposed" ? "\u4E0B\u4E00\u6B65\u4EA4\u72EC\u7ACB\u6821\u9A8C\u4EBA\u6838\u5168\u90E8\u5206\u9879\u3002" : stage === "validated" ? "\u4E0B\u4E00\u6B65\u4EA4\u7B2C\u4E09\u4EBA\u6279\u51C6\u56FA\u5B9A\u8BF7\u6C42\u3002" : stage === "approved" ? "\u4E0B\u4E00\u6B65\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0\uFF1B\u767B\u8BB0\u65F6\u4ECD\u6838\u5F53\u524D\u6765\u6E90\u548C\u9884\u7B97\u3002" : "\u6838\u5BF9\u539F\u6B3E\u3001\u5458\u5DE5\u6210\u529F\u884C\u4E0E\u5F53\u524D\u8D23\u4EFB\u540E\u7EE7\u7EED\u3002"), compact && expected && /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-receive" }, /* @__PURE__ */ fake_default.createElement("h3", null, "\u79FB\u52A8\u63A5\u8D23\uFF1A\u63A5\u6536\u8FD9\u4EFD\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("p", null, "\u5BF9\u8C61\u3001\u8303\u56F4\u4E0E\u7248\u672C\u968F\u540C\u4E00\u4E2A\u4EFB\u52A1\u63A5\u7EED\u3002\u63A5\u6536\u8D44\u6599\u4E0D\u4EE3\u66FF\u72EC\u7ACB\u5224\u65AD\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || actor4?.role !== expected || !view.write, onClick: () => act(() => takeReconciliationHandoff3(s), "\u672C\u5730\u4EFB\u52A1\u8D44\u6599\u5DF2\u7531\u5F53\u524D\u4EBA\u63A5\u6536\uFF1B\u7EE7\u7EED\u672C\u5C97\u6838\u5BF9\uFF0C\u5C1A\u672A\u4EE3\u6279\u51C6\u6216\u767B\u8BB0\u3002") }, receivedHere ? "\u672C\u5C97\u5DF2\u63A5\u6536\uFF0C\u53EF\u7EE7\u7EED\u6838\u5BF9" : "\u63A5\u6536\u672C\u6B21\u529E\u7406\u8D44\u6599"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => setMode("desktop") }, "\u4FDD\u7559\u5F53\u524D\u8F93\u5165\uFF0C\u8F6C\u4E13\u4E1A\u65B9\u5F0F\u7EED\u529E")), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u4EFB\u52A1\u8D44\u6599\u89C2\u5BDF\u65F6\u523B\uFF1A", view.rateObservationAt, "\u3002\u8FD9\u662F\u56FA\u5B9A\u672C\u5730\u6837\u672C\u8D44\u6599\u949F\uFF0C\u4E0D\u662F\u5F53\u524D\u5E02\u573A\u884C\u60C5\u6216\u670D\u52A1\u5668\u65F6\u95F4\u3002"), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u66F4\u65B0\u672C\u5730\u8D44\u6599\u89C2\u5BDF\u65F6\u523B"), /* @__PURE__ */ fake_default.createElement("p", null, "\u53EA\u7528\u4E8E\u9A8C\u8BC1\u6837\u672C\u7387\u7A97\u53E3\uFF1B\u66F4\u65B0\u4F1A\u6E05\u9664\u672C\u6B21\u51C6\u5907\u548C\u6279\u51C6\uFF0C\u539F\u56DE\u6267\u4FDD\u6301\u3002\u5148\u6838\u5B9E\u7ED3\u679C\u672A\u77E5\u7684\u539F\u56DE\u6267\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u5E26\u65F6\u533A\u7684\u8D44\u6599\u89C2\u5BDF\u65F6\u523B", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u8D44\u6599\u89C2\u5BDF\u65F6\u523B", value: form.observationInput || view.rateObservationAt, disabled: busy || unknown, onChange: (e) => update({ observationInput: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || unknown || !canWork, onClick: () => change("rate_observation", form.observationInput || view.rateObservationAt) }, "\u66F4\u65B0\u8D44\u6599\u65F6\u523B\u5E76\u91CD\u65B0\u6838\u5BF9")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u5DF2\u53D1\u751F\u539F\u6B3E\u4E0E\u6210\u529F\u8D44\u6599"), view.payments.map((p2) => /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-source", key: p2.id }, /* @__PURE__ */ fake_default.createElement("h3", null, paymentLabel(p2)), /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u767B\u8BB0\u65E5 ", p2.paid_on, "\uFF1B\u672C\u6B3E\u5F85\u5F52\u5C5E ", budget(p2.id)?.payment.remainingAmount ?? "\u672A\u77E5", " ", p2.currency_code, "\u3002\u8FD9\u662F\u539F\u6B3E\u7528\u9014\u8303\u56F4\uFF0C\u4E0D\u662F\u94F6\u884C\u6216\u73B0\u91D1\u8D26\u6237\u7684\u53EF\u4ED8\u6B3E\u4F59\u989D\u3002"), /* @__PURE__ */ fake_default.createElement("ul", null, view.recipientLines.filter((l) => l.payment_id === p2.id).map((l) => {
    const r = view.lineRevisions.find((r2) => r2.id === l.current_revision_id);
    return /* @__PURE__ */ fake_default.createElement("li", { key: l.id }, employee(l.employee_id), "\uFF1A\u6210\u529F\u8D44\u6599 ", r?.state === "confirmed" ? "\u5DF2\u786E\u8BA4" : "\u53D7\u9650\u6216\u672A\u77E5", "\uFF0C\u5DF2\u8BC1\u91D1\u989D ", r?.actual_amount ?? "\u672A\u77E5", " ", l.currency_code, "\uFF0C\u4EF7\u503C\u65E5 ", r?.value_date ?? "\u672A\u77E5", "\u3002");
  })))))), source && stage === "idle" && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u7ECF\u529E\uFF1A\u586B\u5199\u672C\u6B21\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-fields" }, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u529E\u7406\u65B9\u5F0F", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u6B21\u529E\u7406\u65B9\u5F0F", value: form.kind, disabled: busy, onChange: (e) => update({ kind: e.target.value, paymentId: "", selected: [], payrollAmounts: {}, paymentAmounts: {}, unwindPayrollAmount: "", unwindPaymentAmount: "", rateId: "", observationInput: "" }) }, /* @__PURE__ */ fake_default.createElement("option", { value: "allocate" }, "\u5F52\u5C5E\u672C\u6B21\u5B9E\u9645\u6E05\u507F"), /* @__PURE__ */ fake_default.createElement("option", { value: "reverse" }, "\u7EA0\u6B63\u539F\u9519\u8BEF\u5339\u914D"), /* @__PURE__ */ fake_default.createElement("option", { value: "refund" }, "\u6838\u5B9E\u771F\u5B9E\u65B0\u6536\u5165\u9000\u6B3E"))), form.kind !== "allocate" && /* @__PURE__ */ fake_default.createElement("label", null, "\u539F\u6E05\u507F\u8BB0\u5F55", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u539F\u6E05\u507F\u8BB0\u5F55", value: original?.id ?? "", disabled: busy, onChange: (e) => update({ originalId: e.target.value, paymentId: "", unwindPayrollAmount: "", unwindPaymentAmount: "", rateId: "" }) }, originals.map((a) => /* @__PURE__ */ fake_default.createElement("option", { key: a.id, value: a.id }, originalLabel(a))))), /* @__PURE__ */ fake_default.createElement("label", null, "\u539F\u6B3E\u6765\u6E90", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u539F\u6B3E\u6765\u6E90", value: p?.id ?? "", disabled: busy || form.kind === "reverse", onChange: (e) => update({ paymentId: e.target.value, selected: [], payrollAmounts: {}, paymentAmounts: {}, rateId: "" }) }, candidates.map((p2) => /* @__PURE__ */ fake_default.createElement("option", { key: p2.id, value: p2.id }, paymentLabel(p2))))), /* @__PURE__ */ fake_default.createElement("label", null, "\u4E1A\u52A1\u65E5\u671F", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u6E05\u507F\u4E1A\u52A1\u65E5\u671F", type: "date", value: form.businessDate, disabled: busy, onChange: (e) => update({ businessDate: e.target.value }) }))), !p ? /* @__PURE__ */ fake_default.createElement("p", { role: "alert" }, "\u6CA1\u6709\u5339\u914D\u8BE5\u5458\u5DE5\u548C\u65B9\u5411\u7684\u5B9E\u9645\u539F\u6B3E\u8D44\u6599\u3002\u5148\u6838\u8D44\u91D1\u6765\u6E90\uFF0C\u4E0D\u501F\u7528\u53E6\u4E00\u5458\u5DE5\u6216\u5047\u9020\u6536\u5165\u3002") : form.kind === "allocate" ? /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-employees" }, selectedLines.map((l) => {
    const due = remaining(l.employee_id), lb = budget(p.id)?.recipients.find((r) => r.lineId === l.id);
    return /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-employee", key: l.id }, /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: form.selected.includes(l.employee_id), disabled: busy, onChange: (e) => update({ selected: e.target.checked ? [...form.selected, l.employee_id] : form.selected.filter((id2) => id2 !== l.employee_id) }) }), "\u672C\u6B21\u5305\u542B", employee(l.employee_id)), /* @__PURE__ */ fake_default.createElement("dl", null, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u8D23\u4EFB\u5C1A\u672A\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("dd", null, due ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u6210\u529F\u884C\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lb?.remainingAmount ?? "\u672A\u77E5", " ", l.currency_code))), /* @__PURE__ */ fake_default.createElement("label", null, employee(l.employee_id), "\u672C\u6B21\u5DE5\u8D44\u8D23\u4EFB\u91D1\u989D CNY", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": employee(l.employee_id) + "\u672C\u6B21\u5DE5\u8D44\u8D23\u4EFB\u91D1\u989D CNY", inputMode: "decimal", value: form.payrollAmounts[l.employee_id] ?? "", disabled: busy || !form.selected.includes(l.employee_id), onChange: (e) => setForm((f) => ({ ...f, payrollAmounts: { ...f.payrollAmounts, [l.employee_id]: e.target.value } })) })), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !form.selected.includes(l.employee_id) || due === null || decimal(due) <= zero3, onClick: () => setForm((f) => ({ ...f, payrollAmounts: { ...f.payrollAmounts, [l.employee_id]: due } })) }, "\u53EA\u586B\u5F53\u524D\u5DE5\u8D44\u8D23\u4EFB\u91D1\u989D"), /* @__PURE__ */ fake_default.createElement("label", null, employee(l.employee_id), "\u672C\u6B21\u539F\u6B3E\u91D1\u989D ", p.currency_code, /* @__PURE__ */ fake_default.createElement("input", { "aria-label": employee(l.employee_id) + "\u672C\u6B21\u539F\u6B3E\u91D1\u989D " + p.currency_code, inputMode: "decimal", value: form.paymentAmounts[l.employee_id] ?? "", disabled: busy || !form.selected.includes(l.employee_id), onChange: (e) => setForm((f) => ({ ...f, paymentAmounts: { ...f.paymentAmounts, [l.employee_id]: e.target.value } })) })));
  })) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, form.kind === "reverse" ? "\u53EA\u6062\u590D\u539F\u6B3E\u539F\u884C\u7684\u539F\u5339\u914D\u8303\u56F4\uFF0C\u4E0D\u751F\u6210\u9000\u6B3E\u3002" : "\u987B\u6D88\u8D39\u53E6\u4E00\u7B14\u771F\u5B9Eincoming\uFF1B\u539Foutgoing\u5DF2\u7528\u989D\u5EA6\u4FDD\u6301\u3002", "\u539Fstatement\u4FDD\u539F\u7236\uFF0C\u5269\u4F59\u8D23\u4EFB\u6309\u5F53\u524Dbasis\u6838\u5BF9\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u5DE5\u8D44\u8D23\u4EFB\u91D1\u989D CNY", /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u672C\u6B21\u53CD\u5411\u6216\u9000\u6B3E\u5DE5\u8D44\u91D1\u989D CNY", inputMode: "decimal", value: form.unwindPayrollAmount, disabled: busy, onChange: (e) => update({ unwindPayrollAmount: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u539F\u6B3E\u91D1\u989D ", p.currency_code, /* @__PURE__ */ fake_default.createElement("input", { "aria-label": "\u672C\u6B21\u53CD\u5411\u6216\u9000\u6B3E\u539F\u6B3E\u91D1\u989D " + p.currency_code, inputMode: "decimal", value: form.unwindPaymentAmount, disabled: busy, onChange: (e) => update({ unwindPaymentAmount: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("p", null, form.kind === "reverse" ? "\u672C\u6B21\u539F\u5E01\u5206\u91CF\u6309\u539F\u5339\u914D\u53CA\u5DF2\u6709\u9000\u6B3E\u3001\u53CD\u5411\u987A\u5E8F\u6838\u5206\u533A\u548C\u672B\u6B21\u5C3E\u5DEE\uFF0C\u4E0D\u6309\u65B0\u7684\u6C47\u7387\u91CD\u65B0\u8BA1\u4EF7\u3002" : "\u9000\u6B3E\u4F7F\u7528\u8FD9\u7B14\u65B0\u6536\u5165\u81EA\u5DF1\u7684\u5E01\u79CD\u4E0E\u8D44\u6599\u7387\uFF1B\u4E0D\u4F1A\u91CA\u653E\u539F\u652F\u51FA\u5DF2\u7ECF\u5360\u7528\u7684\u539F\u5E01\u989D\u5EA6\u3002")), p && /* @__PURE__ */ fake_default.createElement("section", { className: "clearing-source" }, /* @__PURE__ */ fake_default.createElement("h3", null, "\u672C\u6B21\u4E24\u5E01\u4E0E\u539F\u7387"), form.kind === "reverse" ? /* @__PURE__ */ fake_default.createElement("p", null, "\u6CBF\u539F\u5339\u914D\u56FA\u5B9A\u7387ID\uFF1A", rateId ?? "\u540C\u5E01\u65E0\u7387", "\u3002\u53CD\u5411\u4E0D\u53D7\u65B0\u6362\u6C47\u7A97\u53E3\u5230\u671F\u5F71\u54CD\uFF0C\u4ECD\u6838\u539F\u4E24\u5E01\u5B8C\u6574\u5206\u533A\u3002") : isConverted ? /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u8D44\u6599\u7387", /* @__PURE__ */ fake_default.createElement("select", { "aria-label": "\u672C\u6B21\u8D44\u6599\u7387", value: selectedRate?.id ?? "", disabled: busy, onChange: (e) => update({ rateId: e.target.value }) }, currentRateCandidates.map((r) => /* @__PURE__ */ fake_default.createElement("option", { key: r.id, value: r.id }, r.from_currency_code, " \u2192 ", r.to_currency_code, "\uFF0C", r.rate, "\uFF0C\u539F\u7387ID ", r.id)))), selectedRate ? /* @__PURE__ */ fake_default.createElement("p", null, "\u9002\u7528\u7A97\u53E3\u4ECE ", selectedRate.effective_at, " \u8D77\uFF0C\u5230 ", selectedRate.valid_until, " \u524D\uFF1B\u5728\u622A\u6B62\u65F6\u523B\u4E0D\u80FD\u65B0\u5F52\u5C5E\u6216\u6838\u65B0\u6536\u5165\u9000\u6B3E\u3002\u4E24\u91D1\u989D\u987B\u5206\u522B\u6838\u539F\u4EF6\uFF0C\u4E0D\u81EA\u52A8\u8865\u7B97\u3002") : /* @__PURE__ */ fake_default.createElement("p", { role: "alert" }, "\u7F3A\u8FD9\u4E24\u5E01\u7684\u5B9E\u9645\u8D44\u6599\u7387\uFF0C\u4E0D\u80FD\u501F\u7B2C\u4E09\u5E01\u6216\u5047\u5B9A\u540C\u5E01\u3002")) : /* @__PURE__ */ fake_default.createElement("p", null, "\u540C\u5E01 CNY\uFF0C\u4E24\u4EFD\u91D1\u989D\u987B\u76F8\u7B49\uFF0C\u7387\u4E3A\u7A7A\uFF1B\u4ECD\u6838\u539F\u6B3E\u3001\u6210\u529F\u884C\u548C\u8D23\u4EFB\u5404\u81EA\u4E0A\u754C\u3002")), /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u6B21\u6838\u5B9E\u539F\u56E0", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u6B21\u6838\u5B9E\u539F\u56E0", value: form.reason, disabled: busy, onChange: (e) => update({ reason: e.target.value }) })), /* @__PURE__ */ fake_default.createElement("p", null, [...form.reason].length, "/2000\u4E2A\u5B57\u7B26\u3002\u5206\u91CF\u4FDD\u7559\u539F\u5E01\u56DB\u4F4D\u7CBE\u5EA6\uFF1B\u63D0\u8BF7\u4F1A\u91CD\u65B0\u6821\u9A8C\u5B8C\u6574\u6765\u6E90\u4E0E\u4E0A\u754C\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || actor4?.role !== "author" || !p, onClick: () => act(() => submitReconciliationReview3(s, buildIntent()), "\u672C\u6B21\u8D44\u6599\u5DF2\u63D0\u8BF7\uFF0C\u4E0B\u4E00\u6B65\u4EA4\u53E6\u4E00\u81EA\u7136\u4EBA\u72EC\u7ACB\u6821\u9A8C\u3002") }, "\u63D0\u8BF7\u672C\u6B21\u6E05\u507F\u590D\u6838"), actor4?.role !== "author" && /* @__PURE__ */ fake_default.createElement("p", null, "\u5148\u4EA4\u539F\u7ECF\u529E\u586B\u5199\uFF1B\u672C\u5C97\u4E0D\u80FD\u4EE3\u63D0\u8BF7\u3002")), source && ["proposed", "validated", "approved"].includes(stage) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, stage === "proposed" ? "\u72EC\u7ACB\u6821\u9A8C\u672C\u6B21\u5168\u90E8\u5206\u9879" : stage === "validated" ? "\u7B2C\u4E09\u4EBA\u6279\u51C6\u672C\u6B21\u56FA\u5B9A\u8BF7\u6C42" : "\u539F\u7ECF\u529E\u767B\u8BB0\u672C\u5730\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u7ECF\u529E\u539F\u56E0\uFF1A", view.proposal.intent.reason), /* @__PURE__ */ fake_default.createElement("p", null, "\u4E1A\u52A1\u65E5\u671F\uFF1A", view.proposal.intent.businessDate, "\uFF1B\u539F\u6B3E\uFF1A", paymentLabel(view.payments.find((p2) => p2.id === view.proposal.intent.paymentId))), /* @__PURE__ */ fake_default.createElement("p", null, "\u672C\u6B21\u767B\u8BB0\u524D\u539F\u6B3E\u5F85\u5F52\u5C5E ", view.proposal.calculation.paymentBefore.payment.remainingAmount ?? "\u672A\u77E5", " ", view.proposal.intent.matches[0]?.conversionProof.paymentCurrencyCode, "\uFF1B\u6309\u672C\u6B21\u5206\u9879\u8BD5\u7B97\u540E ", view.proposal.calculation.projectedPaymentAfter.payment.remainingAmount ?? "\u672A\u77E5", " ", view.proposal.intent.matches[0]?.conversionProof.paymentCurrencyCode, "\u3002\u8BD5\u7B97\u5C1A\u672A\u5199\u5165\u3002"), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-employees" }, view.proposal.intent.matches.map((m2, i) => {
    const lineBefore = view.proposal.calculation.paymentBefore.recipients.find((l) => l.lineId === m2.lineId), lineAfter = view.proposal.calculation.projectedPaymentAfter.recipients.find((l) => l.lineId === m2.lineId);
    return /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-employee", key: m2.lineId + ":" + i }, /* @__PURE__ */ fake_default.createElement("h3", null, employee(m2.employeeId)), /* @__PURE__ */ fake_default.createElement("p", null, { allocate: "\u5B9E\u9645\u6E05\u507F\u5F52\u5C5E", reverse: "\u539F\u9519\u8BEF\u5339\u914D\u53CD\u5411", refund: "\u65B0\u6536\u5165\u9000\u6B3E\u6838\u5B9E" }[m2.kind], "\uFF1A\u5DE5\u8D44 ", m2.payrollAmount, " ", m2.conversionProof.payrollCurrencyCode, "\uFF1B\u539F\u6B3E ", m2.paymentAmount, " ", m2.conversionProof.paymentCurrencyCode), m2.originalAllocationId && /* @__PURE__ */ fake_default.createElement("p", null, "\u539F\u5339\u914D\uFF1A", originalLabel(view.allocations.find((a) => a.id === m2.originalAllocationId))), /* @__PURE__ */ fake_default.createElement("dl", null, /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u5DE5\u8D44\u8D23\u4EFB\u603B\u989D"), /* @__PURE__ */ fake_default.createElement("dd", null, basisFor(m2.employeeId)?.liability_amount ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u5F53\u524D\u8D23\u4EFB\u5C1A\u672A\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("dd", null, remaining(m2.employeeId) ?? "\u672A\u77E5", " CNY")), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u8BE5\u6210\u529F\u884C\u767B\u8BB0\u524D\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lineBefore?.remainingAmount ?? "\u672A\u77E5", " ", m2.conversionProof.paymentCurrencyCode)), /* @__PURE__ */ fake_default.createElement("div", null, /* @__PURE__ */ fake_default.createElement("dt", null, "\u8BE5\u6210\u529F\u884C\u672C\u6B21\u8BD5\u7B97\u540E\u5F85\u5F52\u5C5E"), /* @__PURE__ */ fake_default.createElement("dd", null, lineAfter?.remainingAmount ?? "\u672A\u77E5", " ", m2.conversionProof.paymentCurrencyCode))), /* @__PURE__ */ fake_default.createElement("p", null, m2.kind === "allocate" ? "\u5BF9\u5E94\u5F53\u524D\u8D23\u4EFB\u7684\u539F\u5DE5\u8D44\u660E\u7EC6\u3002" : "\u4FDD\u7559\u8BE5\u539F\u5339\u914D\u7684\u539F\u5DE5\u8D44\u660E\u7EC6\uFF1B\u5F53\u524D\u5269\u4F59\u8D23\u4EFB\u6309\u73B0\u884C\u8D23\u4EFB\u4F9D\u636E\u6838\u5B9E\u3002", "\u672C\u6B21\u539F\u4EF6\u53EF\u5728\u4E0B\u65B9\u83B7\u6743\u4F9D\u636E\u4E2D\u5C55\u5F00\u3002"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6838\u7B97\u65B9\u5F0F\uFF1A", m2.conversionProof.validationMode === "original_currency_partition" ? "\u6CBF\u539F\u5339\u914D\u7D2F\u8BA1\u5206\u533A" : "\u6309\u672C\u6B21\u8D44\u6599\u7387\u6838\u4E24\u5E01", "\uFF1B\u7387ID ", m2.fxRateRevisionId ?? "\u540C\u5E01\u65E0\u7387", "\u3002", m2.conversionProof.originalPartition && "\u9000\u6B3E\u865A\u62DF\u4EFD\u989D\u548C\u672B\u6B21\u539F\u5E01\u5C3E\u5DEE\u968F\u672C\u6B21\u5B8C\u6574\u539F\u6587\u5C01\u5B58\u3002"));
  })), stage !== "approved" ? /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("label", null, "\u672C\u5C97\u72EC\u7ACB\u6838\u5BF9\u8BF4\u660E", /* @__PURE__ */ fake_default.createElement("textarea", { "aria-label": "\u672C\u5C97\u72EC\u7ACB\u6838\u5BF9\u8BF4\u660E", value: notes[s.actorId] ?? "", disabled: busy, onChange: (e) => setNotes((n) => ({ ...n, [s.actorId]: e.target.value })) })), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: reviewed === s, disabled: busy, onChange: (e) => setReviewed(e.target.checked ? s : null) }), "\u6211\u5DF2\u6838\u672C\u6B21\u663E\u793A\u7684\u5206\u9879\u4E0E\u6765\u6E90\uFF0C\u6309\u672C\u5C97\u7ED9\u51FA\u72EC\u7ACB\u5224\u65AD"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || reviewed !== s || actor4?.role !== expected || compact && !receivedHere, onClick: () => act(() => stage === "proposed" ? validateReconciliationReview3(s, notes[s.actorId] ?? "") : approveReconciliationReview3(s, notes[s.actorId] ?? ""), stage === "proposed" ? "\u672C\u6B21\u72EC\u7ACB\u6E90\u590D\u6838\u5DF2\u5C01\u5B58\uFF0C\u4EA4\u7B2C\u4E09\u81EA\u7136\u4EBA\u6279\u51C6\u56FA\u5B9A\u8BF7\u6C42\u3002" : "\u672C\u6B21\u72EC\u7ACB\u6279\u51C6\u5DF2\u5C01\u5B58\uFF0C\u4EA4\u539F\u7ECF\u529E\u767B\u8BB0\u3002") }, stage === "proposed" ? "\u4FDD\u5B58\u672C\u6B21\u72EC\u7ACB\u6821\u9A8C" : "\u6279\u51C6\u672C\u6B21\u56FA\u5B9A\u6E05\u507F")) : /* @__PURE__ */ fake_default.createElement(fake_default.Fragment, null, /* @__PURE__ */ fake_default.createElement("p", null, "\u767B\u8BB0\u5C06\u4E00\u6B21\u4FDD\u5B58\u5206\u914D\u3001\u63A8\u8FDB\u5B9E\u9645\u8D23\u4EFB\u63A7\u5236\u5E76\u5C01\u5B58\u5199\u540E\u9884\u7B97\u548C\u539F\u56DE\u6267\u3002\u5B9E\u9645\u539F\u6B3E\u3001\u539F\u8D23\u4EFB\u4E0E\u94F6\u884C\u8D44\u6599\u4FDD\u6301\u5404\u81EA\u539F\u4EF6\u3002"), /* @__PURE__ */ fake_default.createElement("label", null, /* @__PURE__ */ fake_default.createElement("input", { type: "checkbox", checked: lose, disabled: busy, onChange: (e) => setLose(e.target.checked) }), "\u6A21\u62DF\u54CD\u5E94\u4E22\u5931\uFF0C\u767B\u8BB0\u540E\u6309\u539F\u952E\u6838\u5B9E"), /* @__PURE__ */ fake_default.createElement("button", { className: "button button-primary", disabled: busy || !canWork || actor4?.role !== "author" || compact && !receivedHere, onClick: () => act(() => executeReconciliation3(s, { loseResponse: lose }), lose ? "\u54CD\u5E94\u5F85\u6838\u5B9E\u3002\u4FDD\u7559\u8FD9\u6B21\u539F\u952E\uFF0C\u4E0B\u4E00\u6B65\u53EA\u67E5\u539F\u56DE\u6267\u3002" : "\u672C\u5730\u6838\u5B9E\u5DF2\u4FDD\u5B58\uFF1B\u67E5\u770B\u5206\u9879\u3001\u539F\u56DE\u6267\u53CA\u540E\u7EE7\u3002") }, "\u767B\u8BB0\u672C\u5730\u6E05\u507F\u6838\u5B9E"))), canReadResult && resultItems.length > 0 && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u539F\u56DE\u6267\u4E0E\u6E05\u507F\u5386\u53F2"), resultItems.map((a) => /* @__PURE__ */ fake_default.createElement("article", { className: "clearing-result", key: a.key }, /* @__PURE__ */ fake_default.createElement("h3", null, a.status === "unknown" ? "\u672C\u6B21\u7ED3\u679C\u672A\u77E5" : a.status === "not_found" ? "\u672C\u6B21\u660E\u786E\u672A\u767B\u8BB0" : "\u5DF2\u4FDD\u5B58\u7684\u672C\u5730\u6838\u5B9E"), a.status === "unknown" ? /* @__PURE__ */ fake_default.createElement("p", null, "\u4E0D\u6362\u952E\u8865\u529E\u3002\u6062\u590D\u8FDE\u63A5\u540E\u67E5\u539F\u56DE\u6267\uFF1B\u6765\u6E90\u6216\u529E\u7406\u804C\u8D23\u64A4\u56DE\u4E5F\u4E0D\u81EA\u52A8\u91CD\u7B7E\u6216\u91CD\u6267\u3002") : a.status === "not_found" ? /* @__PURE__ */ fake_default.createElement("p", null, "LOCAL\u4E8B\u52A1\u65E5\u5FD7\u5DF2\u660E\u786E\u6CA1\u6709\u63D0\u4EA4\uFF0C\u6CA1\u6709\u751F\u6210\u6210\u529F\u7ED3\u679C\u3002\u4FDD\u7559\u8BE5\u539F\u952E\u8BB0\u5F55\uFF0C\u91CD\u65B0\u6838\u5BF9\u5E76\u72EC\u7ACB\u63D0\u8BF7\u4E0B\u4E00\u6B21\u4EFB\u52A1\u3002") : /* @__PURE__ */ fake_default.createElement("ul", null, a.result.nativeResult.result.matches.map((r) => /* @__PURE__ */ fake_default.createElement("li", { key: r.allocationId }, a.presentation?.items.find((item) => item.allocationId === r.allocationId)?.employeeLabel ?? "\u672C\u6B21\u5206\u9879", "\uFF1A", { allocate: "\u6E05\u507F\u5F52\u5C5E", reverse: "\u539F\u5339\u914D\u53CD\u5411", refund: "\u65B0\u6536\u5165\u9000\u6B3E" }[r.kind], " \u5DE5\u8D44 ", r.payrollAmount, " ", a.presentation?.items.find((item) => item.allocationId === r.allocationId)?.payrollCurrencyCode ?? "\u5E01\u79CD\u672A\u8BB0\u5F55", "\uFF1B\u539F\u6B3E ", r.paymentAmount, " ", a.presentation?.items.find((item) => item.allocationId === r.allocationId)?.paymentCurrencyCode ?? "\u5E01\u79CD\u672A\u8BB0\u5F55", "\uFF1B\u8BE5\u539F\u8D23\u4EFB\u5F53\u65F6\u51C0\u5DF2\u4ED8 ", r.netPaidAfter, "\uFF0C\u5F53\u65F6\u5C1A\u4F59 ", r.liabilityRemainingAfter, " ", a.presentation?.items.find((item) => item.allocationId === r.allocationId)?.payrollCurrencyCode ?? "", "\u3002"))), /* @__PURE__ */ fake_default.createElement("div", { className: "clearing-actions" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, onClick: () => act(() => lookupReconciliation3(s, a.key), "\u5DF2\u6309\u8FD9\u6B21\u539F\u952E\u6838\u5B9E\uFF1B\u539F\u7ED3\u679C\u6309\u539F\u4EF6\u8FD4\u56DE\uFF0C\u672A\u63D0\u4EA4\u4E0D\u5192\u6210\u529F\u3002") }, "\u67E5\u8BE2\u8FD9\u6B21\u539F\u56DE\u6267"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => inspect(a.key, false) }, "\u67E5\u770B\u8FD9\u6B21\u539F\u8F93\u5165\u4E0E\u7ED3\u679C"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded" || !source, onClick: () => inspect(a.key, true) }, "\u67E5\u770B\u8FD9\u6B21\u5B8C\u6574\u6765\u6E90\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || a.status !== "recorded", onClick: () => download(a.key) }, "\u4E0B\u8F7D\u8FD9\u6B21\u6838\u5B9E\u539F\u4EF6")), /* @__PURE__ */ fake_default.createElement("details", null, /* @__PURE__ */ fake_default.createElement("summary", null, "\u539F\u4EFB\u52A1\u8EAB\u4EFD\u4E0E\u6280\u672F\u5BF9\u7167"), /* @__PURE__ */ fake_default.createElement("p", { className: "clearing-key" }, "\u539F\u952E\uFF1A", a.key), /* @__PURE__ */ fake_default.createElement("p", null, "\u5177\u540DLOCAL\u7ED3\u679C\u53CA\u5FEB\u7167\u5355\u72EC\u7559\u5B58\u3002\u539F\u751F\u6765\u6E90\u3001\u6B63\u5F0FIAM/SQL\u4E0E\u5168\u7AEF\u9A8C\u6536\u4ECD\u6309\u5404\u81EA\u8BC1\u636E\u5904\u7406\u3002")))), !unknown && /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || !source || !view.write, onClick: () => act(() => transitionReconciliationCase3(s, "new_review"), "\u5DF2\u5F00\u59CB\u4E0B\u4E00\u6B21\u72EC\u7ACB\u6838\u5BF9\u3002\u539F\u8BB0\u5F55\u4FDD\u7559\uFF0C\u8BF7\u91CD\u6838\u672C\u6B21\u5BF9\u8C61\u548C\u91D1\u989D\u3002") }, "\u5F00\u59CB\u4E0B\u4E00\u6B21\u72EC\u7ACB\u6838\u5BF9")), source && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u6765\u6E90\u3001\u590D\u6838\u4E0E\u6280\u672F\u4F9D\u636E"), /* @__PURE__ */ fake_default.createElement("p", null, "\u6B64\u5904\u7684\u5B8C\u6574\u8D44\u6599\u4EC5\u5728\u5F53\u524D\u6765\u6E90\u804C\u8D23\u5F00\u653E\u65F6\u53EF\u8BFB\uFF0C\u5386\u53F2\u7ED3\u679C\u6309\u539F\u56DE\u6267\u53E6\u884C\u8BFB\u53D6\u3002"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy || unknown, onClick: () => {
    try {
      setFull({ ownerDTO: s, body: reconciliationSourceOriginal3(s) });
      setRecord(null);
    } catch (e) {
      setNotice(e.message);
    }
  } }, "\u67E5\u770B\u5F53\u524D\u5B8C\u6574\u4F9D\u636E"), full && full.ownerDTO === s && /* @__PURE__ */ fake_default.createElement("details", { open: true }, /* @__PURE__ */ fake_default.createElement("summary", null, "\u83B7\u6743\u5B8C\u6574\u6765\u6E90\u4E0E\u4E09\u5C97\u539F\u6587"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u6E05\u507F\u5B8C\u6574\u6765\u6E90\u4E0E\u4E09\u5C97\u539F\u6587" }, JSON.stringify(full.body, null, 2)))), record && record.ownerDTO === s && readable && (!record.withSources || source) && /* @__PURE__ */ fake_default.createElement("section", { className: "surface" }, /* @__PURE__ */ fake_default.createElement("h2", null, "\u8FD9\u6B21\u4FDD\u5B58\u7684\u539F\u4EF6"), /* @__PURE__ */ fake_default.createElement("pre", { tabIndex: 0, "aria-label": "\u6E05\u507F\u539F\u8F93\u5165\u4E0E\u7ED3\u679C" }, JSON.stringify(record.body, null, 2))))), !restrictedMode && /* @__PURE__ */ fake_default.createElement(LatePresentationResults, { current: s, getCurrent, setNative, late, setLate, view: reconciliationView3, lookup: lookupReconciliation3, original: reconciliationOriginal3, busy }));
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/publicationNavigationNotice.mjs
function publicationNavigationNoticeAfterSave(notice, dto, current) {
  if (!notice || notice.kind !== "publication_prerequisite" || !["unknown", "missing", "incomplete"].includes(notice.reason)) return notice;
  if (!dto || dto !== current || dto.stage !== "published" || dto.permissions?.read !== true || dto.purpose !== "payroll") return notice;
  return null;
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/PayrollSettlementFxGuidedWorkspace.jsx
function PayrollSettlementFxGuidedWorkspace({ getWage, getPublication, getFxClearing, getClearing, getLegacyClearing }) {
  const [task, setTask] = useWorkspaceState("hr03-fx-task-route.1", () => "publication"), [busy, setBusy] = useState(false), [notice, setNotice] = useState(null), status = useRef(null);
  const publicationChanged = useCallback((dto) => setNotice((current) => publicationNavigationNoticeAfterSave(current, dto, getPublication?.())), [getPublication]);
  function prerequisite(reason, text) {
    setNotice({ kind: "publication_prerequisite", reason, text });
    requestAnimationFrame(() => status.current?.focus());
  }
  function openClearing() {
    try {
      if ([getFxClearing, getClearing, getLegacyClearing].some((g) => typeof g !== "function")) throw Error("\u539F\u4EFB\u52A1\u8BFB\u53D6\u63A5\u53E3\u5C1A\u672A\u63A5\u9F50\uFF0C\u8BF7\u4FDD\u7559\u539F\u56DE\u6267\uFF0C\u6682\u4E0D\u65B0\u5EFA\u6E05\u507F\u4EFB\u52A1\u3002");
      const present = [["fx", getFxClearing()], ["cash", getClearing()], ["legacy", getLegacyClearing()]].filter(([, value]) => value);
      if (present.length > 1) throw Error("\u540C\u53D1\u5E03\u6709\u591A\u4E2A\u6E05\u507F\u4F1A\u8BDD\u8BB0\u5F55\uFF0C\u8BF7\u4FDD\u539F\u4EFB\u52A1\u6838\u5BF9\uFF0C\u4E0D\u80FD\u53E6\u5EFA\u5F53\u524D\u5934\u3002");
      if (present.length) {
        setTask(present[0][0]);
        setNotice(present[0][0] === "fx" ? null : { kind: "route", text: "\u6B64\u53D1\u5E03\u6CBF\u539F\u7248\u672C\u4EFB\u52A1\u548C\u539F\u952E\u63A5\u7EED\uFF0C\u4E0D\u80FD\u53E6\u5EFA\u5F02\u5E01\u4EFB\u52A1\u66FF\u6362\u3002" });
        return;
      }
      const publication2 = getPublication?.();
      if (!publication2) {
        prerequisite("missing", "\u5148\u5728\u5DE5\u8D44\u8D23\u4EFB\u9875\u5B8C\u6210\u53D1\u5E03\u5E76\u6838\u5B9E\u539F\u56DE\u6267\uFF0C\u518D\u63A5\u539F\u6B3E\u4E0E\u53CC\u5E01\u6E05\u507F\u3002");
        return;
      }
      const view = publicationView3(publication2);
      if (view.kind !== "readable") {
        prerequisite("restricted", "\u5F53\u524D\u53D1\u5E03\u7ED3\u679C\u8BFB\u53D6\u804C\u8D23\u672A\u5F00\u653E\uFF0C\u8BF7\u5148\u8FD4\u56DE\u5DE5\u8D44\u8D23\u4EFB\u9875\u6838\u5BF9\u3002");
        return;
      }
      if (view.stage === "unknown") {
        prerequisite("unknown", "\u5DE5\u8D44\u53D1\u5E03\u7ED3\u679C\u5F85\u6838\u5B9E\uFF0C\u8BF7\u5148\u5728\u5DE5\u8D44\u8D23\u4EFB\u9875\u6838\u5B9E\u539F\u56DE\u6267\uFF0C\u518D\u63A5\u6E05\u507F\u3002");
        return;
      }
      if (view.stage !== "published") {
        prerequisite("incomplete", "\u5148\u5728\u5DE5\u8D44\u8D23\u4EFB\u9875\u5B8C\u6210\u6574\u6279\u72EC\u7ACB\u590D\u6838\u3001\u6279\u51C6\u548C\u53D1\u5E03\uFF0C\u518D\u63A5\u539F\u6B3E\u4E0E\u53CC\u5E01\u6E05\u507F\u3002");
        return;
      }
      setTask("fx");
      setNotice(null);
    } catch (e) {
      setNotice({ kind: "error", text: e.message });
      requestAnimationFrame(() => status.current?.focus());
    }
  }
  return /* @__PURE__ */ fake_default.createElement("div", { className: "hr03-owned-workspace" }, /* @__PURE__ */ fake_default.createElement("nav", { className: "clearing-task-tabs", "aria-label": "\u5DE5\u8D44\u8D23\u4EFB\u4E0E\u53CC\u5E01\u6E05\u507F" }, /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, "aria-current": task === "publication" ? "page" : void 0, onClick: () => {
    setTask("publication");
    setNotice(null);
  } }, "\u5DE5\u8D44\u8D23\u4EFB\u4E0E\u53D1\u5E03"), /* @__PURE__ */ fake_default.createElement("button", { className: "button", disabled: busy, "aria-current": task !== "publication" ? "page" : void 0, onClick: openClearing }, "\u539F\u6B3E\u4E0E\u53CC\u5E01\u6E05\u507F\u6838\u5B9E")), notice && /* @__PURE__ */ fake_default.createElement("div", { className: "surface", role: "status", tabIndex: -1, ref: status }, notice.text, /* @__PURE__ */ fake_default.createElement("button", { className: "button", onClick: () => {
    setTask("publication");
    setNotice(null);
  } }, "\u8FD4\u56DE\u5DE5\u8D44\u8D23\u4EFB\u4E0E\u539F\u56DE\u6267")), task === "publication" ? /* @__PURE__ */ fake_default.createElement(PublicationNoticeAwarePanel, { getParent: getWage, getCurrent: getPublication, onBusyChange: setBusy, onCurrentChange: publicationChanged }) : task === "legacy" ? /* @__PURE__ */ fake_default.createElement(ReconciliationLegacyPresentationPanel, { getCurrent: getLegacyClearing, onBusyChange: setBusy, getWage, getPublication, onReturnPublication: () => setTask("publication") }) : task === "cash" ? /* @__PURE__ */ fake_default.createElement(ReconciliationExtendedPanel, { getCurrent: getClearing, onBusyChange: setBusy, getWage, getPublication, onReturnPublication: () => setTask("publication") }) : /* @__PURE__ */ fake_default.createElement(ReconciliationFxPanel, { getCurrent: getFxClearing, getWage, getPublication, onBusyChange: setBusy, onReturnPublication: () => setTask("publication") }));
}
export {
  PayrollSettlementFxGuidedWorkspace as default
};
