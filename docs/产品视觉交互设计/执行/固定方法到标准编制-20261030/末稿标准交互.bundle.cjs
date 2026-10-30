"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
function sha256(text) {
  const bytes = new TextEncoder().encode(text), length = bytes.length, padded = new Uint8Array(length + 9 + 63 >> 6 << 6);
  padded.set(bytes);
  padded[length] = 128;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, length * 8);
  const h = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225], k = [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298];
  const r = (x, n) => x >>> n | x << 32 - n;
  for (let offset = 0; offset < padded.length; offset += 64) {
    const w = new Uint32Array(64);
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const a2 = w[i - 15], b2 = w[i - 2];
      w[i] = w[i - 16] + (r(a2, 7) ^ r(a2, 18) ^ a2 >>> 3) + w[i - 7] + (r(b2, 17) ^ r(b2, 19) ^ b2 >>> 10) >>> 0;
    }
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      const t = z + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + k[i] + w[i] >>> 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0;
      z = g;
      g = f;
      f = e;
      e = d + t >>> 0;
      d = c;
      c = b;
      b = a;
      a = t + u >>> 0;
    }
    [a, b, c, d, e, f, g, z].forEach((x, i) => h[i] = h[i] + x >>> 0);
  }
  return h.map((x) => x.toString(16).padStart(8, "0")).join("");
}
const canonical = (v) => v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(canonical).join(",") + "]" : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
const digest = (v) => sha256(canonical(v));
function fixed(v) {
  if (typeof v !== "string" || v !== v.trim() || !/^-?(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(v)) return null;
  const negative = v.startsWith("-"), [a, b = ""] = v.replace(/^-/, "").split("."), n = BigInt(a) * 1000000n + BigInt(b.padEnd(6, "0"));
  return negative ? -n : n;
}
const uid = () => crypto.randomUUID(), copy = (x) => structuredClone(x), need = (ok, message) => {
  if (!ok) throw Error(message);
};
const standardVisualScenes = { ready: "合成资料齐备", missing: "标准定义来源未齐", checker: "五项校验材料未齐", suspended: "固定方法暂停使用", retired: "固定方法已退役", changed: "批准后来源变化", expired: "独立批准过期", denied: "发布权限不足", read_denied: "本次标准读取受限" };
const standardVisualStages = { editing: "待编制", draft: "已保存草稿", blocked: "校验未通过", validated: "校验通过，待送审", submitted: "待独立审核", returned: "退回补正", rejected: "已拒绝", approved: "已批准，待发布", published: "合成标准已发布" };
function createMethodStandardVisual(source, now = Date.now()) {
  const m = source == null ? void 0 : source.method;
  need((m == null ? void 0 : m.stage) === "received" && m.simulation && !m.runtimeRegistered && m.publication && m.handoff, "须先收到同方法合成固定引用");
  need(m.body.applicableValueKinds.includes("numeric"), "本入口只接允许数值记录的固定方法");
  need(source.fingerprint === m.sourceFingerprint && source.unitLabel && source.characteristicLabel, "当前完整方法、特性与计量单位来源未齐");
  return { profile: "quality.method-standard.visual.1", simulation: true, runtimeRegistered: false, businessFactsWritten: false, id: uid(), sourceFingerprint: source.fingerprint, methodId: m.publication.methodRevisionId, methodName: m.body.methodName, methodControlId: m.publication.controlId, methodControlVersion: m.publication.controlVersion, methodStatus: "active", unitLabel: source.unitLabel, characteristicLabel: source.characteristicLabel, methodSource: copy(m), parentSource: copy(source.parentSource), actors: { compiler: uid(), reviewer: uid(), publisher: uid() }, stage: "editing", scene: "ready", epoch: 0, version: "0", draftVersion: null, body: null, checks: [], plan: null, approval: null, expiredApprovalIds: [], publication: null, records: [], pending: null, createdAt: new Date(now).toISOString() };
}
function selectStandardVisualScene(state, scene) {
  need(Object.hasOwn(standardVisualScenes, scene), "未知标准合成情境");
  const s = copy(state);
  if (s.scene !== scene && ["suspended", "retired", "changed"].includes(scene)) s.epoch++;
  if (scene === "expired" && s.approval && !s.expiredApprovalIds.includes(s.approval.id)) s.expiredApprovalIds.push(s.approval.id);
  s.methodStatus = scene === "suspended" ? "suspended" : scene === "retired" ? "retired" : s.methodStatus;
  if (scene === "ready" && ["suspended", "retired"].includes(s.methodStatus)) {
    s.methodStatus = "active";
    s.epoch++;
  }
  s.scene = scene;
  return s;
}
function bodyFor(s, f) {
  need(f && typeof f.code === "string" && f.code.trim() && [...f.code].length <= 64, "请填写1至64字标准编码");
  need(typeof f.name === "string" && f.name.trim() && [...f.name].length <= 200, "请填写1至200字标准名称");
  const lo = fixed(f.lower), hi = fixed(f.upper);
  need(lo !== null && hi !== null && lo <= hi, "上下限须保留最多6位小数，下限不能高于上限");
  need(/^[1-9][0-9]{0,9}$/.test(String(f.sampleSize)) && BigInt(f.sampleSize) <= 2147483647n, "样本数须为1至2147483647的整数");
  need(typeof f.required === "boolean" && ["internal", "customer", "national", "industry", "enterprise", "regulation"].includes(f.origin), "请明确必检义务与标准来源");
  return { code: f.code, name: f.name, valueKind: "numeric", criterionMode: "range", lowerLimit: f.lower, upperLimit: f.upper, sampleSize: Number(f.sampleSize), required: f.required, standardOrigin: f.origin, measurementUnitLabel: s.unitLabel, samplingMethods: { selectionPolicyCode: "default_only", methods: [{ methodRevisionId: s.methodId, isDefault: true, sortNo: 1 }] }, methodObservation: { controlId: s.methodControlId, version: s.methodControlVersion, status: s.methodStatus }, syntheticSourceAssumptions: true };
}
function stepStandardVisual(state, action, input = {}, now = Date.now()) {
  var _a, _b;
  const s = copy(state);
  try {
    need(s.simulation && !s.runtimeRegistered, "仅处理明示合成标准");
    need(s.scene !== "read_denied", "本次标准读取受限，请恢复后核原结果");
    if (action === "recover") {
      need(s.pending, "没有待核结果");
      const r = s.records.find((x) => x.key === s.pending.key);
      need(r, "原结果未找到");
      s.pending = null;
      return { ok: true, state: s, record: copy(r), recovered: true };
    }
    need(!s.pending, "上次结果待核，不能换键或继续发布");
    const { role, endpoint = "desktop", key, expectedVersion, fields, decision, delivery = "known" } = input;
    need(typeof key === "string" && key && ["known", "unknown"].includes(delivery), "交互键或投递情境无效");
    const intent = digest({ action, role, endpoint, expectedVersion, fields: fields || null, decision: decision || null }), old = s.records.find((x) => x.key === key);
    if (old) {
      need(old.intentDigest === intent, "同键不能换内容");
      return { ok: true, state: s, record: old, replayed: true };
    }
    need(input.currentFingerprint === s.sourceFingerprint, "原方法或保存稿已变化，请保留本案并重新核来源");
    need(role === { save: "compiler", validate: "compiler", submit: "compiler", review: "reviewer", withdraw: "compiler", publish: "publisher" }[action], "请切换本步骤责任岗");
    need(endpoint === "desktop" || endpoint === "web" && ["review", "publish", "withdraw"].includes(action) || endpoint === "mobile" && action === "review", "当前终端仅观察此步骤");
    need(expectedVersion === s.version, "标准版本已变化，请重读原稿");
    const before = s.version;
    if (action === "save") {
      need(["editing", "draft", "blocked", "validated", "returned", "approved"].includes(s.stage), "当前草稿已冻结或终止，不能直接修改");
      s.body = bodyFor(s, fields);
      s.draftVersion = s.draftVersion ? String(BigInt(s.draftVersion) + 1n) : "1";
      s.checks = [];
      s.plan = null;
      s.approval = null;
      s.stage = "draft";
    } else if (action === "validate") {
      need(["draft", "blocked"].includes(s.stage) && s.body, "先保存完整标准草稿");
      const labels = { spec: "规格与适用范围", route: "路线与检验步骤", bom: "用料与批次关联", parameter: "工序参数来源", quality: "标准判据与固定方法" };
      s.checks = Object.entries(labels).map(([code, label]) => ({ code, label, outcome: "passed", simulation: true }));
      if (s.scene === "checker") s.checks.find((x) => x.code === "parameter").outcome = "incomplete";
      if (s.scene === "missing") s.checks.find((x) => x.code === "quality").outcome = "incomplete";
      if (s.scene === "retired" || s.scene === "changed") s.checks.find((x) => x.code === "quality").outcome = "failed";
      const failed = s.checks.some((x) => x.outcome !== "passed");
      s.plan = failed ? null : { simulation: true, sourceFingerprint: s.sourceFingerprint, epoch: s.epoch, bodyDigest: digest(s.body), entries: [{ sourceStandardLineKey: "thickness-standard", selectionPolicyCode: "default_only", methods: [{ methodRevisionId: s.methodId, isDefault: true, sortNo: 1, observedControlId: s.methodControlId, observedControlVersion: s.methodControlVersion, observedStatus: s.methodStatus }] }], expiresAt: now + 6e5 };
      s.stage = failed ? "blocked" : "validated";
    } else if (action === "submit") {
      need(s.stage === "validated" && s.plan && s.plan.expiresAt > now && s.plan.epoch === s.epoch, "先取得本稿完整有效校验计划");
      need(["ready", "suspended"].includes(s.scene), "来源已经变化，请重校验");
      s.approval = { id: uid(), compilerId: s.actors.compiler, reviewerId: s.actors.reviewer, planDigest: digest(s.plan), epoch: s.epoch, state: "pending", expiresAt: now + 6e5 };
      s.stage = "submitted";
    } else if (action === "review") {
      need(s.stage === "submitted" && ((_a = s.approval) == null ? void 0 : _a.state) === "pending", "当前无待独立审核草稿");
      need(s.actors.compiler !== s.actors.reviewer, "编制人与独立审核人不能相同");
      need(["approve", "return", "reject"].includes(decision), "请选择批准、退回或拒绝");
      if (decision === "approve") {
        need(["ready", "suspended"].includes(s.scene) && s.approval.epoch === s.epoch && s.approval.expiresAt > now, "来源或审核窗口已变化");
        s.approval.state = "approved";
        s.stage = "approved";
      } else {
        s.approval.state = decision === "return" ? "returned" : "rejected";
        s.plan = null;
        s.stage = decision === "return" ? "returned" : "rejected";
      }
    } else if (action === "withdraw") {
      need(["submitted", "approved"].includes(s.stage), "没有可撤回审核申请");
      s.approval.state = "withdrawn";
      s.plan = null;
      s.stage = "returned";
    } else if (action === "publish") {
      need(s.stage === "approved" && ((_b = s.approval) == null ? void 0 : _b.state) === "approved" && s.plan, "须先取得同一完整标准的独立批准");
      need(s.scene !== "denied", "当前发布权限不足");
      need(["ready", "suspended"].includes(s.scene) && s.approval.expiresAt > now && !s.expiredApprovalIds.includes(s.approval.id), "来源或批准已失效");
      need(s.approval.epoch === s.epoch && s.plan.epoch === s.epoch && s.approval.planDigest === digest(s.plan), "原批准不覆盖当前来源");
      const sourceId = uid(), bindingId = uid(), itemId = uid();
      s.publication = { simulation: true, planSetRevisionId: uid(), qualityRevisionId: uid(), criterionSourceId: sourceId, methodBindingId: bindingId, planItemId: itemId, methodRevisionId: s.methodId, body: copy(s.body), methodStatus: s.methodStatus, inspectionState: s.methodStatus === "suspended" ? "waiting_method" : "ready_for_preparation", measurementCreated: false, qualityReleased: false, at: new Date(now).toISOString() };
      s.approval.state = "consumed";
      s.stage = "published";
    } else need(false, "未知标准办理动作");
    s.version = String(BigInt(s.version) + 1n);
    const record = { id: uid(), key, intentDigest: intent, action, decision: decision || null, actorId: s.actors[role], beforeVersion: before, afterVersion: s.version, draftVersion: s.draftVersion, stage: s.stage, at: new Date(now).toISOString(), simulation: true };
    s.records.push(record);
    if (delivery === "unknown") s.pending = { key, action };
    return { ok: true, state: s, record: delivery === "unknown" ? null : record, unknown: delivery === "unknown" };
  } catch (e) {
    return { ok: false, state: copy(state), message: e.message };
  }
}
exports.createMethodStandardVisual = createMethodStandardVisual;
exports.selectStandardVisualScene = selectStandardVisualScene;
exports.standardVisualScenes = standardVisualScenes;
exports.standardVisualStages = standardVisualStages;
exports.stepStandardVisual = stepStandardVisual;
