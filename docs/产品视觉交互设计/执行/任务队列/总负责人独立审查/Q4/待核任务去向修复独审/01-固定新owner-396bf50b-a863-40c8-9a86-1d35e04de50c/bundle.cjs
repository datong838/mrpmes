var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target2, all) => {
  for (var name in all)
    __defProp(target2, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target2) => (target2 = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target2, "default", { value: mod, enumerable: true }) : target2,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// <stdin>
var stdin_exports = {};
__export(stdin_exports, {
  dom: () => dom,
  results: () => results
});
module.exports = __toCommonJS(stdin_exports);
var import_react4 = __toESM(require("react"));
var import_server = require("react-dom/server");
var import_strict = __toESM(require("node:assert/strict"));
var import_node_crypto = require("node:crypto");

// docs/产品视觉交互设计/交互原型/src/domains/materialConversion/conversionLedgerModel.js
var SCALE = 1000000n;
function decimal(value, digits = 14) {
  if (typeof value !== "string" || !new RegExp(`^(?:0|[1-9][0-9]{0,${digits - 1}})(?:\\.[0-9]{1,6})?$`).test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(6, "0"));
}
function display(value) {
  if (value === null) return null;
  const negative = value < 0n, v = negative ? -value : value;
  const fraction = String(v % SCALE).padStart(6, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${v / SCALE}${fraction ? `.${fraction}` : ""}`;
}

// docs/产品视觉交互设计/交互原型/src/shared/localDigest.js
function sha256(text2) {
  const bytes = new TextEncoder().encode(text2), length = bytes.length, padded = new Uint8Array(length + 9 + 63 >> 6 << 6);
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

// docs/产品视觉交互设计/交互原型/src/shared/calendarTime.js
function isCalendarDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!m) return false;
  const [y, mo, d] = m.slice(1).map(Number), leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0), days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return y > 0 && mo > 0 && mo <= 12 && d > 0 && d <= days[mo - 1];
}
function isOffsetDateTime(value) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(Z|[+-]\d{2}:\d{2})$/.exec(value || "");
  return !!m && isCalendarDate(m[1]) && Number(m[2]) < 24 && Number(m[3]) < 60 && Number(m[4] || 0) < 60 && Number.isFinite(Date.parse(value));
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectCreditLedger.js
var copy = (x) => structuredClone(x);
var canon = (x) => Array.isArray(x) ? "[" + x.map(canon).join(",") + "]" : x && typeof x === "object" ? "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canon(x[k])).join(",") + "}" : JSON.stringify(x);
var directLocalDigest = (x) => sha256(canon(x));
var quantity = (x) => typeof x === "string" ? decimal(x) : null;
function intervals(rows, original) {
  if (!Array.isArray(rows)) return null;
  const result = [];
  for (const row of rows) {
    if (!row || Object.keys(row).sort().join(",") !== "end,start") return null;
    const start = quantity(row.start), end = quantity(row.end);
    if (start === null || end === null || start < 0n || end <= start || end > original) return null;
    result.push({ start, end });
  }
  result.sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  return result.some((x, i) => i && result[i - 1].end > x.start) ? null : result;
}
var total = (rows) => rows.reduce((n, r) => n + r.end - r.start, 0n);
var intersection = (a, b) => a.flatMap((x) => b.flatMap((y) => {
  const start = x.start > y.start ? x.start : y.start, end = x.end < y.end ? x.end : y.end;
  return end > start ? [{ start, end }] : [];
}));
var minus = (a, b) => b.reduce((rows, x) => rows.flatMap((y) => x.end <= y.start || x.start >= y.end ? [y] : [...x.start > y.start ? [{ start: y.start, end: x.start }] : [], ...x.end < y.end ? [{ start: x.end, end: y.end }] : []]), a.map((x) => ({ ...x })));
var text = (rows) => rows.map((x) => ({ start: display(x.start), end: display(x.end) }));
function computeDirectCreditPresence({ originalNative, present, claimed, ownBindings, nonDirectVendorNative, otherCreditNative }) {
  const original = quantity(originalNative), base = quantity(nonDirectVendorNative), other = quantity(otherCreditNative), empty = { state: "incomplete", physicalNative: null, eligibleNative: null, eligible: null, ownBoundStillPresent: null, orderVendorNative: null, allVendorNative: null };
  if (original === null || original <= 0n || base === null || base < 0n || other === null || other < 0n) return empty;
  const p = intervals(present, original), c = intervals(claimed, original), own = intervals(ownBindings, original);
  if (!p || !c || !own) return empty;
  if (total(minus(own, c)) !== 0n) return empty;
  const physical = total(p), eligible = minus(p, c), ownedCurrent = total(intersection(p, own));
  return { state: "complete", physicalNative: display(physical), eligibleNative: display(total(eligible)), eligible: text(eligible), ownBoundStillPresent: display(ownedCurrent), orderVendorNative: display(base + ownedCurrent), allVendorNative: display(base + physical + other) };
}
function inspectDirectCreditLineage(f) {
  const errors = [];
  if (!f || f.scope !== "private_local_complete_credit_history" || !f.credit || !f.goodsReceiptLine || !f.receiptSourceBinding || !f.originalReceipt || !f.purchaseOrderLine || !f.vendorLocation || !f.parent || !f.originalDeliveryIdentity || !Array.isArray(f.otherCredits) || !Array.isArray(f.history)) return { state: "incomplete", errors: ["\u539F\u5B9E\u6536\u3001\u6765\u6E90\u5206\u91CF\u3001credit\u6216\u771F\u5B9E\u5E93\u5B58\u7236\u94FE\u6B20\u9875"], presence: null };
  const cr = f.credit, g = f.goodsReceiptLine, s = f.receiptSourceBinding, r = f.originalReceipt, positive2 = f.history.find((x) => x?.kind === "original_credit");
  const uuid3 = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
  if (![cr.id, cr.lotId, cr.uomId, g.id, g.receiptId, g.destinationLocationId, s.id, s.receiptId, s.receiptLineId, s.purchaseOrderLineId, f.purchaseOrderLine.id, r.id, r.inventoryTxnId, f.parent.id, f.vendorLocation.id, f.supplierId].every(uuid3) || typeof f.purchaseOrderLine.expectedVersion !== "string" || !/^[1-9][0-9]{0,18}$/.test(f.purchaseOrderLine.expectedVersion) || BigInt(f.purchaseOrderLine.expectedVersion) > 9223372036854775807n) return { state: "incomplete", errors: ["\u539F\u5B9E\u6536/\u6765\u6E90/\u91C7\u8D2D/credit/\u4F4D\u7F6E\u7684\u5B8C\u6574UUID\u6216\u91C7\u8D2DCAS\u6B20\u7F3A"], presence: null };
  if (f.history.filter((x) => x?.kind === "original_credit").length !== 1) errors.push("\u5B9E\u9645\u539Fcredit\u5FC5\u987B\u662F\u5B8C\u6574\u5386\u53F2\u4E2D\u552F\u4E00\u6B63\u521D\u751F");
  if (!isOffsetDateTime(cr.createdAt) || !positive2?.line || positive2.line.id !== cr.id || positive2.line.createdAt !== cr.createdAt || positive2.txnId !== r.inventoryTxnId || positive2.lotId !== g.lotId || positive2.uomId !== g.uomId || positive2.parentBalanceId !== f.parent.id || quantity(positive2.quantity) !== quantity(cr.originalNative)) errors.push("\u539Fcredit\u5168\u65F6\u95F4\u2192\u5B9E\u9645txn/\u5E93\u5B58\u7236/lot/UOM\u5173\u8054\u4E0D\u7B26");
  if (g.receiptId !== r.id || s.receiptId !== r.id || s.receiptLineId !== g.id || s.purchaseOrderLineId !== f.purchaseOrderLine.id || s.uomId !== g.uomId || quantity(s.quantity) === null || quantity(s.quantity) <= 0n || quantity(s.quantity) > quantity(g.receivedNative) || quantity(cr.originalNative) !== quantity(g.receivedNative)) errors.push("\u539Fgoods receipt/source binding/\u91C7\u8D2D\u5206\u91CF\u4E0D\u4E00\u81F4");
  if (g.sourceDigest !== directLocalDigest(f.originalDeliveryIdentity) || g.lotId !== cr.lotId || g.uomId !== cr.uomId || g.destinationLocationId !== f.vendorLocation.id || f.parent.locationId !== f.vendorLocation.id || f.parent.lotId !== cr.lotId || f.parent.uomId !== cr.uomId || f.vendorLocation.custodyPartnerId !== f.supplierId) errors.push("\u539F\u9001\u8D27\u7A33\u5B9A\u6458\u8981/\u771F\u5B9E\u4F9B\u5E94\u5546\u4F4D\u7F6E/lot/UOM\u4E0D\u4E00\u81F4");
  const events = /* @__PURE__ */ new Set(), removed = [];
  let present = quantity(cr.originalNative);
  if (present === null || present <= 0n) errors.push("\u539Fcredit\u91CF\u4E0D\u51C6\u786E");
  for (const row of f.history) {
    if (!row || typeof row !== "object") {
      errors.push("\u5B9E\u9645\u539F\u5386\u53F2\u5B50\u5BF9\u8C61\u6B20\u9875");
      continue;
    }
    if (row.kind === "original_credit") continue;
    const q = quantity(row.quantity), span = intervals(row.sourceInterval ? [row.sourceInterval] : null, quantity(cr.originalNative) ?? 0n);
    if (!span || !uuid3(row.line?.id) || !uuid3(row.txnId) || row.parentBalanceId !== f.parent.id || row.lotId !== cr.lotId || row.uomId !== cr.uomId || q === null || q <= 0n || !["consumed_elsewhere", "transferred_out"].includes(row.kind) || row.originalCredit?.id !== cr.id || row.originalCredit?.createdAt !== cr.createdAt || !isOffsetDateTime(row.line?.createdAt) || events.has(row.line?.id)) {
      errors.push("\u539Fcredit\u6B63\u53CD/\u8F6C\u51FA\u94FE\u6709\u7F3A\u9875\u3001\u91CD\u590D\u6216\u9519\u7236");
      continue;
    }
    if (total(span) !== q) {
      errors.push("\u539F\u8017\u7528/\u8F6C\u51FA\u771F\u5B9E\u7247\u6BB5\u4E0D\u914D\u5B9E\u9645\u8D1F\u91CF");
      continue;
    }
    removed.push(...span);
    events.add(row.line.id);
    if (present !== null) present -= q;
  }
  const actualPresent = intervals(f.present, quantity(cr.originalNative) ?? 0n), allRemoved = intervals(text(removed), quantity(cr.originalNative) ?? 0n);
  if (!actualPresent || !allRemoved || canon(text(minus([{ start: 0n, end: quantity(cr.originalNative) ?? 0n }], allRemoved))) !== canon(text(actualPresent))) errors.push("\u5F53\u524D\u5728\u91CF\u7247\u6BB5\u987B\u7CBE\u786E\u7B49\u4E8E\u539Fcredit\u51CF\u5168\u90E8\u5B9E\u9645\u8017\u7528/\u8F6C\u51FA\u7247\u6BB5\uFF1B\u540C\u5408\u8BA1\u4E0D\u80FD\u66FF\u6362");
  const view = computeDirectCreditPresence({ originalNative: cr.originalNative, present: f.present, claimed: f.claimed, ownBindings: f.ownBindings, nonDirectVendorNative: f.nonDirectVendorNative, otherCreditNative: f.otherCreditNative });
  const bindingSlices = intervals(f.sourceCreditIntervals, quantity(cr.originalNative) ?? 0n);
  if (!bindingSlices || quantity(s.quantity) === null || total(bindingSlices) !== quantity(s.quantity)) errors.push("\u91C7\u8D2D\u6765\u6E90\u5206\u91CF\u987B\u6709\u51C6\u786Ecredit\u533A\u95F4\u4E14\u91CF\u76F8\u7B49\uFF0C\u4E0D\u80FD\u501F\u539F\u5B9E\u6536\u6574\u884C\u6216\u6574credit\u91CF");
  if (view.state !== "complete" || present === null || present < 0n || display(present) !== view.physicalNative) errors.push("\u539F\u5B9E\u9645\u6B63\u8D1F/\u8F6C\u51FA\u4E0E\u5F53\u524D\u4ECD\u5728\u7247\u6BB5\u4E0D\u95ED\u5408\uFF1B\u4E0D\u80FD\u501F\u540Clot\u5176\u5B83credit");
  let others = 0n;
  const ids = /* @__PURE__ */ new Set([cr.id]);
  for (const other of f.otherCredits) {
    const q = quantity(other?.currentNative);
    if (q === null || !uuid3(other.id) || ids.has(other.id) || other.lotId !== cr.lotId || other.uomId !== cr.uomId || other.parentBalanceId !== f.parent.id) {
      errors.push("\u540C\u7236\u5176\u5B83credit\u91CD\u590D\u6216\u9519lot/UOM/\u7236");
      continue;
    }
    ids.add(other.id);
    others += q;
  }
  if (display(others) !== f.otherCreditNative || view.physicalNative === null || quantity(f.parent.physicalNative) !== quantity(view.physicalNative) + others) errors.push("\u5B8C\u6574\u540C\u7236\u6765\u6E90\u96C6\u5408\u4E0E\u771F\u5B9Eparent\u5F53\u524D\u7269\u91CF\u4E0D\u7B26");
  const sourceEligible = bindingSlices && view.state === "complete" ? intersection(intervals(view.eligible, quantity(cr.originalNative)), bindingSlices) : null;
  return { state: errors.length ? "incomplete" : "complete", errors, presence: errors.length ? null : { ...view, sourceEligible: text(sourceEligible), sourceBindableNative: display(total(sourceEligible)) } };
}
function inspectDirectHandoverEvent(event, { tenantId, supplierId, credit, eligible, registeredEvents, orderRemaining }) {
  const errors = [];
  if (!event || !event.credit || !credit || !Array.isArray(eligible) || !Array.isArray(registeredEvents)) return { errors: ["\u5B9E\u9645handover\u4E8B\u4EF6\u6216\u5168\u79DF\u6237\u52A0\u5DE5\u65B9\u4E8B\u4EF6\u767B\u8BB0\u6B20\u9875"], selection: null };
  const fields = ["tenantId", "supplierId", "originNamespace", "originEventKey", "sourceDeliveryKey", "sourceLineKey", "credit", "nativeQuantity", "selection", "observedAt"];
  let original;
  try {
    original = JSON.parse(event.evidenceBytes);
  } catch {
  }
  if (!original || original.schemaVersion !== "direct-handover-observation.local.1" || Object.keys(original).sort().join(",") !== ["schemaVersion", ...fields].sort().join(",") || fields.some((key2) => canon(original[key2]) !== canon(event[key2]))) errors.push("\u56FA\u5B9A\u7ED3\u6784\u539F\u4EF6\u987B\u9010\u5B57\u6BB5\u543B\u5408\u771F\u5B9E\u5B8C\u6574\u4E8B\u4EF6\u4EFD\u989D\uFF0C\u4E0D\u80FD\u91CD\u7B97\u6458\u8981\u5207\u539F\u4E8B\u4EF6");
  for (const key2 of ["originNamespace", "originEventKey", "sourceLineKey", "sourceDeliveryKey"]) if (typeof event[key2] !== "string" || [...event[key2]].length < 1 || [...event[key2]].length > 128) errors.push(`${key2}\u987B\u539F\u4EF6\u4E2D\u76841\u2014128\u5B57\u7B26\u7269\u7406\u8EAB\u4EFD\uFF1B\u539FB sourceDeliveryKey\u53EF2000\uFF0C\u8D85161\u7269\u7406\u5217\u4E0D\u5F97\u622A\u65AD`);
  if (event.tenantId !== tenantId || event.supplierId !== supplierId || event.credit.id !== credit.id || event.credit.createdAt !== credit.createdAt || !isOffsetDateTime(event.observedAt)) errors.push("\u539F\u4E8B\u4EF6\u79DF\u6237/\u5B9E\u9645\u52A0\u5DE5\u65B9/\u539Fcredit\u5168\u65F6\u95F4\u6216\u89C2\u5BDF\u65F6\u95F4\u4E0D\u7B26");
  if (registeredEvents.some((x) => x?.tenantId === tenantId && x.supplierId === supplierId && x.originNamespace === event.originNamespace && x.originEventKey === event.originEventKey)) errors.push("\u540C\u4F9B\u5E94\u5546namespace/event\u5DF2\u6B63\u5F0F\u672C\u5730\u767B\u8BB0\uFF0C\u6362order/line/delivery/command\u952E\u4E0D\u80FD\u91CD\u9886");
  const q = quantity(event.nativeQuantity), a = quantity(event.selection?.start), b = quantity(event.selection?.end), remaining = quantity(orderRemaining);
  if (q === null || q <= 0n || a === null || b === null || b - a !== q || remaining === null || q > remaining || !eligible.some((x) => x && quantity(x.start) !== null && quantity(x.end) !== null && quantity(x.start) <= a && quantity(x.end) >= b)) errors.push("\u539F\u4EF6\u6240\u8BC1\u5B8C\u6574\u4EFD\u989D\u4E0D\u5728\u5F53\u524D\u539Fcredit\u81EA\u7531\u4ECD\u5728\u7247\u6BB5\u6216\u8BA2\u5355\u4F59\u91CF\u5185\uFF1B\u4E0D\u80FD\u6539\u91CF\u5207\u539F\u4E8B\u4EF6");
  if (typeof event.evidenceBytes !== "string" || !event.evidenceBytes || event.evidenceDigest !== sha256(event.evidenceBytes) || event.originEvidenceDigest !== directLocalDigest({ tenantId: event.tenantId, supplierId: event.supplierId, originNamespace: event.originNamespace, originEventKey: event.originEventKey, sourceDeliveryKey: event.sourceDeliveryKey, sourceLineKey: event.sourceLineKey, credit: event.credit, nativeQuantity: event.nativeQuantity, selection: event.selection, observedAt: event.observedAt })) errors.push("\u5B9E\u9645\u4E8B\u4EF6\u539F\u5B57\u8282\u6216\u56FA\u5B9A\u4EFD\u989D\u8EAB\u4EFD\u6458\u8981\u4E0D\u7B26");
  return { errors, selection: errors.length ? null : copy(event.selection) };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectActualSource.js
var uuid = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
var digest = (x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x);
var exact = (x, keys) => x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...keys].sort().join(",");
var qty = (x) => typeof x === "string" && /^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(x) ? decimal(x) : null;
var positive = (x) => qty(x) !== null && qty(x) > 0n;
var key = (x) => typeof x === "string" && [...x].length > 0 && [...x].length <= 128;
var cas = (x) => exact(x, ["id", "expectedVersion"]) && uuid(x.id) && typeof x.expectedVersion === "string" && /^[1-9][0-9]{0,18}$/.test(x.expectedVersion) && BigInt(x.expectedVersion) <= 9223372036854775807n;
var ref = (x) => exact(x, ["id", "contentSchemaRevisionId", "contentDigest"]) && uuid(x.id) && uuid(x.contentSchemaRevisionId) && digest(x.contentDigest);
var copy2 = (x) => structuredClone(x);
function inspectDirectActualSource(f, input) {
  const errors = [], fail = (message) => errors.push(message);
  const blocked = () => ({ state: "incomplete", errors, business: null, stockProjection: null, writeAdmission: false });
  if (!f || !f.receipt || !f.purchase || !f.order || !f.location || !f.target && !Array.isArray(f.targetParts) || !f.stock || !Array.isArray(f.registeredEvents)) {
    fail("\u5B9E\u9645\u4EA4\u63A5\u3001\u91C7\u8D2D\u3001\u59D4\u5916\u3001\u76EE\u6807\u6216\u5B8C\u6574\u539F\u4E8B\u4EF6\u96C6\u5408\u6B20\u9875");
    return blocked();
  }
  if (!exact(input, ["businessDate", "reason"]) || typeof input.businessDate !== "string" || !isCalendarDate(input.businessDate) || typeof input.reason !== "string" || [...input.reason].length < 1 || [...input.reason].length > 2e3) {
    fail("\u5B8C\u6574\u7ECF\u8425\u65E5\u548C\u539F\u56E0\u4E0D\u7B26");
    return blocked();
  }
  const r = f.receipt, p = f.purchase, o = f.order;
  if (r.currentReadState !== "ready") {
    fail("\u6B64\u5177\u540D\u539F\u4EA4\u63A5\u5F53\u524D\u64A4\u56DE\u6216\u4E0D\u53EF\u7528\uFF0C\u5386\u53F2\u539F\u4EF6\u4E0D\u6388\u65B0\u5B9E\u6536\u8D44\u683C");
    return blocked();
  }
  if (!uuid(f.tenantId) || !uuid(f.supplierId) || !uuid(f.ownerPartnerId) || !uuid(f.uomId) || !uuid(f.lotId) || !cas(o.identity) || !cas(p.identity) || !uuid(p.supplierId)) fail("\u539F\u7236\u8EAB\u4EFD\u3001\u8D27\u6743\u3001\u5355\u4F4D\u6216\u5B9E\u9645CAS\u4E0D\u5B8C\u6574");
  if (!f.lot || f.lot.id !== f.lotId || f.lot.uomId !== f.uomId || !["native_only", "group_managed"].includes(f.lot.dimensionMode)) fail("\u771F\u5B9Elot\u5355\u4F4D/\u7EF4\u5EA6\u7BA1\u7406\u65B9\u5F0F\u6B20\u9875");
  if (p.uomId !== f.uomId) fail("\u91C7\u8D2D\u7D2F\u8BA1\u548C\u5B9E\u9645\u5B9E\u6536\u5355\u4F4D\u4E0D\u4E00\u81F4\u6216\u6B20\u9875\uFF0C\u5F02\u5355\u4F4D\u987B\u53E6\u6709\u56FA\u5B9A\u6362\u7B97\u4F9D\u636E");
  if (!ref(r.reference) || typeof r.bytes !== "string" || sha256(r.bytes) !== r.reference.contentDigest) {
    fail("\u771F\u5B9E\u4EA4\u63A5\u539F\u5B57\u8282\u53CADocRef\u4E0D\u7B26");
    return blocked();
  }
  let e;
  try {
    e = JSON.parse(r.bytes);
  } catch {
    fail("\u4EA4\u63A5\u539F\u4EF6\u4E0D\u662F\u53EF\u89E3\u7801\u7ED3\u6784");
    return blocked();
  }
  if (!exact(e, ["schemaVersion", "tenantId", "supplierId", "purchaseSupplierId", "purchaseOrderLineId", "externalLocationId", "lotId", "uomId", "originNamespace", "originEventKey", "sourceDeliveryKey", "sourceLineKey", "handoverAt", "nativeQuantity", "dimension"]) || !["direct-actual-receipt-observation.local.1", "direct-actual-receipt-observation.local.2"].includes(e.schemaVersion)) {
    fail("\u56FA\u5B9A\u5B9E\u9645\u4EA4\u63A5\u7ED3\u6784\u4E0D\u7B26");
    return blocked();
  }
  for (const [k, v] of Object.entries({ tenantId: f.tenantId, supplierId: f.supplierId, purchaseSupplierId: p.supplierId, purchaseOrderLineId: p.identity?.id, externalLocationId: f.location.id, lotId: f.lotId, uomId: f.uomId })) if (e[k] !== v) fail("\u539F\u4EA4\u63A5\u7236\u94FE\u4E0D\u7B26:" + k);
  if (typeof e.handoverAt !== "string" || !isOffsetDateTime(e.handoverAt) || !positive(e.nativeQuantity) || !["originNamespace", "originEventKey", "sourceDeliveryKey", "sourceLineKey"].every((k) => key(e[k]))) fail("\u4EA4\u63A5\u65F6\u95F4/\u6B63\u91CF/\u56DB\u4E2A\u7269\u7406\u6E90\u952E\u4E0D\u5B8C\u6574\uFF1B\u8D85128\u4E0D\u5F97\u622A\u65AD");
  if (f.location.kind !== "supplier" || f.location.custodyPartnerId !== f.supplierId || f.location.ownershipPartnerId !== f.ownerPartnerId || !uuid(f.location.id)) fail("\u5B9E\u9645\u4F9B\u5E94\u5546\u4F4D\u7F6E/\u4FDD\u7BA1/\u8D27\u6743\u4E0D\u7B26");
  if (f.registeredEvents.some((x) => !x || !["tenantId", "supplierId", "originNamespace", "originEventKey"].every((k) => typeof x[k] === "string"))) fail("\u8DE8\u6240\u6709\u8BA2\u5355\u7684\u5B8C\u6574\u4E8B\u4EF6\u7D22\u5F15\u6B20\u5B57\u6BB5");
  if (f.registeredEvents.some((x) => x?.tenantId === e.tenantId && x.supplierId === e.supplierId && x.originNamespace === e.originNamespace && x.originEventKey === e.originEventKey)) fail("\u540C\u4F9B\u5E94\u5546\u539F\u4E8B\u4EF6\u5DF2\u5728\u53E6\u4E00\u5355\u6216\u539F\u547D\u4EE4\u4F7F\u7528\uFF0C\u6539\u6E90\u884C/\u547D\u4EE4\u952E\u4E0D\u80FD\u518D\u6536");
  if (qty(p.orderedNative) === null || qty(p.receivedNative) === null || qty(p.orderedNative) < qty(p.receivedNative) || qty(o.remainingNative) === null || !positive(e.nativeQuantity) || qty(e.nativeQuantity) > qty(p.orderedNative) - qty(p.receivedNative) || qty(e.nativeQuantity) > qty(o.remainingNative)) fail("\u539F\u91C7\u8D2D\u5B9E\u6536\u7D2F\u8BA1\u6216\u672C\u5355\u5269\u4F59\u989D\u5EA6\u4E0D\u8DB3/\u672A\u77E5\uFF0C\u4E0D\u5207\u5C0F\u539F\u4E8B\u4EF6");
  if (!f.agreement || f.agreement.status !== "published" || f.agreement.jobKind !== "process" || f.agreement.supplierId !== f.supplierId || f.agreement.uomId !== f.uomId || !uuid(f.agreement.id) || typeof f.agreement.validFrom !== "string" || typeof f.agreement.validTo !== "string" || !isCalendarDate(f.agreement.validFrom) || !isCalendarDate(f.agreement.validTo) || input.businessDate < f.agreement.validFrom || input.businessDate >= f.agreement.validTo) fail("\u5F53\u524D\u56FA\u5B9A\u534F\u8BAE/\u7ECF\u8425\u6709\u6548\u7A97\u4E0D\u7B26");
  if (!f.policy || !uuid(f.policy.id) || f.policy.allowNewReceipt !== true || f.policy.allowProcessing !== false || f.policy.outputQuality !== "hold" || !uuid(f.qualityScopeRevisionId)) fail("\u672C\u6B21\u5B9E\u9645\u5B9E\u6536\u653F\u7B56/hold\u8303\u56F4\u6B20\u8BC1\uFF0C\u4E0D\u7EE7\u627F\u65E7\u53EA\u7ED1\u5B9A\u653F\u7B56");
  const multi = e.schemaVersion === "direct-actual-receipt-observation.local.2";
  let parts;
  if (multi) {
    if (!exact(e.dimension, ["dimensionMode", "groupTargets"]) || e.dimension.dimensionMode !== "group_managed" || !Array.isArray(e.dimension.groupTargets) || e.dimension.groupTargets.length < 1 || e.dimension.groupTargets.length > 500 || !Array.isArray(f.targetParts)) {
      fail("\u591A\u7FA4\u7EC4\u539F\u4EF6\u987B1\u2014500\u771F\u5B9E\u5206\u91CF\u53CA\u5B8C\u6574\u76EE\u6807\u6765\u6E90");
      return blocked();
    }
    if (f.targetParts.length !== e.dimension.groupTargets.length || f.targetParts.some((x) => !exact(x, ["clientTargetKey", "target", "group", "measurement", "measurementReference", "measurementBytes"]))) {
      fail("\u591A\u7FA4\u7EC4\u76EE\u6807\u6765\u6E90\u5168\u96C6\u6B20\u9875\u6216\u591A\u4F59");
      return blocked();
    }
    const seen = /* @__PURE__ */ new Set(), sourceKeys = /* @__PURE__ */ new Set(), groups = /* @__PURE__ */ new Set();
    let total2 = 0n;
    for (const x of f.targetParts) {
      if (!key(x.clientTargetKey) || sourceKeys.has(x.clientTargetKey) || !x.target) {
        fail("\u76EE\u6807\u6765\u6E90\u7A33\u5B9A\u952E\u91CD\u590D\u6216\u6B20\u9875");
        return blocked();
      }
      sourceKeys.add(x.clientTargetKey);
    }
    parts = [];
    for (const g of e.dimension.groupTargets) {
      if (!exact(g, ["clientTargetKey", "nativeQuantity", "pieceCount", "groupChoice"]) || !key(g.clientTargetKey) || seen.has(g.clientTargetKey) || !positive(g.nativeQuantity)) {
        fail("\u539F\u5206\u91CF\u952E\u91CD\u590D\u3001\u6570\u91CF\u4E0D\u5B8C\u6574\u6216\u672A\u77E5");
        return blocked();
      }
      seen.add(g.clientTargetKey);
      total2 += qty(g.nativeQuantity);
      const original = f.targetParts.find((x) => x.clientTargetKey === g.clientTargetKey);
      if (!original) {
        fail("\u539F\u76EE\u6807\u5206\u91CF\u6CA1\u6709\u5F53\u524D\u5177\u540D\u76EE\u6807\u6765\u6E90");
        return blocked();
      }
      if (!ref(original.measurementReference) || !original.measurement || original.measurementReference.id !== original.measurement.id || original.measurementReference.contentDigest !== original.measurement.digest) {
        fail("\u6BCF\u4E2A\u539F\u76EE\u6807\u987B\u6709\u72EC\u7ACB\u91CF\u6D4BDocRef\u4E0E\u5F53\u524D\u91CF\u6D4B\u76F8\u7B26");
        return blocked();
      }
      const m = original.measurement;
      if (typeof original.measurementBytes !== "string" || sha256(original.measurementBytes) !== original.measurementReference.contentDigest) {
        fail("\u5206\u91CF\u91CF\u6D4B\u539F\u5B57\u8282\u4E0EDocRef\u6458\u8981\u4E0D\u7B26");
        return blocked();
      }
      let mb;
      try {
        mb = JSON.parse(original.measurementBytes);
      } catch {
        fail("\u5206\u91CF\u91CF\u6D4B\u539F\u5B57\u8282\u4E0D\u53EF\u89E3\u7801");
        return blocked();
      }
      if (!exact(mb, ["edition", "lotId", "uomId", "nativeQuantity", "pieceCount", "lengthMm", "lengthUomId", "recognitionPolicyRevisionId", "scope"]) || mb.edition !== "direct-actual-measurement.local.1" || !uuid(mb.lengthUomId) || !uuid(mb.recognitionPolicyRevisionId) || typeof mb.scope !== "string" || !mb.scope.length || mb.lotId !== f.lotId || mb.uomId !== f.uomId || m.lotId !== mb.lotId || m.uomId !== mb.uomId || qty(mb.nativeQuantity) !== qty(g.nativeQuantity) || m.nativeQuantity !== mb.nativeQuantity || mb.pieceCount !== g.pieceCount || m.pieceCount !== mb.pieceCount || !positive(mb.lengthMm) || m.lengthMm !== mb.lengthMm || m.recognitionPolicyRevisionId !== mb.recognitionPolicyRevisionId) {
        fail("\u6BCF\u4E2A\u539F\u5206\u91CF\u7684\u771F\u5B9E\u91CF\u6D4Blot/\u5355\u4F4D/\u539F\u91CF/\u6839\u6570/\u957F\u5EA6\u5143\u6570\u636E\u4E0D\u7B26");
        return blocked();
      }
      if (g.groupChoice?.kind === "existing_group") {
        const group = original.target.group;
        if (!group || group.id !== g.groupChoice.group?.id || group.lot_id !== f.lotId || group.source_evidence_digest !== g.groupChoice.group?.sourceEvidenceDigest || qty(group.length_mm) !== qty(mb.lengthMm)) {
          fail("\u672C\u5206\u91CF\u91CF\u6D4B\u957F\u5EA6\u4E0D\u5C5E\u4E8E\u8BE5\u65E2\u6709\u8BA4\u53EF\u7FA4\u7EC4\u539F\u4EF6");
          return blocked();
        }
      }
      const groupKey = g.groupChoice?.kind === "existing_group" ? "existing:" + g.groupChoice.group?.id : g.groupChoice?.kind === "new_measured_group" ? "new:" + g.groupChoice.clientGroupKey : null;
      if (!groupKey || groups.has(groupKey)) {
        fail("\u540C\u4E00\u539F\u7FA4\u7EC4\u6216\u65B0\u7FA4\u7EC4\u7A33\u5B9A\u952E\u91CD\u590D\uFF0C\u987B\u6838\u771F\u5B9E\u5206\u91CF\u800C\u975E\u91CD\u590D\u76EE\u6807");
        return blocked();
      }
      groups.add(groupKey);
      parts.push({ target: original.target, actualGroup: original.group, actualMeasurement: original.measurement, observation: { dimensionMode: "group_managed", ...g }, originalPartNative: g.nativeQuantity });
    }
    if (total2 !== qty(e.nativeQuantity)) {
      fail("\u5404\u771F\u5B9E\u5206\u91CF\u4E4B\u548C\u4E0D\u7B49\u5B8C\u6574\u4EA4\u63A5\u539F\u91CF\uFF0C\u4E0D\u5207\u5C0F/\u653E\u5927\u539F\u4E8B\u4EF6");
      return blocked();
    }
    const parents = parts.map((x) => directLocalDigest({ parent: x.target.parent, parentRecord: x.target.parentRecord, locationId: x.target.locationId, lotId: x.target.lotId, bucketIdentityDigest: x.target.bucketIdentityDigest }));
    if (new Set(parents).size !== 1) {
      fail("\u540C\u4E00\u539F\u4F4Dbucket\u7684\u7236\u539F\u884C/CAS/\u7F3A\u884C\u89C2\u5BDF\u4E0D\u4E00\u81F4");
      return blocked();
    }
  } else parts = [{ target: f.target, actualGroup: f.group, actualMeasurement: f.measurement, observation: e.dimension, originalPartNative: e.nativeQuantity }];
  let dimension = null;
  for (const { target: t, actualGroup, actualMeasurement, observation, originalPartNative } of parts) {
    if (!t) {
      fail("\u5B9E\u9645\u76EE\u6807\u6765\u6E90\u6B20\u9875");
      return blocked();
    }
    if (t.coverage !== "complete" || t.locationId !== f.location.id || t.lotId !== f.lotId || t.uomId !== f.uomId || t.ownerPartnerId !== f.ownerPartnerId || t.custodyPartnerId !== f.supplierId || t.quality !== "hold" || !digest(t.bucketIdentityDigest)) fail("\u5B9E\u9645\u76EE\u6807\u5168\u96C6\u3001\u6279\u6B21\u3001\u8D28\u91CF\u548Cbucket\u4E0D\u7B26");
    if (t.parent !== null && !cas(t.parent)) fail("\u539Fparent\u5FC5\u987B\u662F\u771F\u5B9ECAS\u6216\u660E\u786E\u4E0D\u5B58\u5728NULL");
    if (t.parent === null) {
      if (t.parentRecord !== null) fail("\u7F3Aparent\u5FC5\u987B\u6709\u660E\u786E\u7F3A\u884C\u89C2\u5BDF\uFF0C\u4E0D\u628A\u672A\u77E5\u5F53\u51FA\u751F");
    } else if (!t.parentRecord || t.parentRecord.id !== t.parent?.id || t.parentRecord.expectedVersion !== t.parent?.expectedVersion || t.parentRecord.locationId !== f.location.id || t.parentRecord.lotId !== f.lotId || t.parentRecord.uomId !== f.uomId || t.parentRecord.ownerPartnerId !== f.ownerPartnerId || t.parentRecord.custodyPartnerId !== f.supplierId || t.parentRecord.quality !== "hold") fail("\u5B9E\u9645parent\u539F\u884C\u4E0D\u5C5E\u4E8E\u8BE5\u5E93\u4F4D/\u6279\u6B21/\u7269\u6743bucket");
    if (t.child === null) {
      if (t.childRecord !== null) fail("\u7F3Achild\u539F\u884C\u89C2\u5BDF\u4E0D\u5B8C\u6574");
    } else if (!t.childRecord || t.childRecord.id !== t.child?.id || t.childRecord.expectedVersion !== t.child?.expectedVersion || t.childRecord.parentBalanceId !== t.parent?.id || t.childRecord.dimensionGroupId !== t.dimensionGroupId || t.childRecord.lotId !== f.lotId) fail("\u5B9E\u9645child\u539F\u884C\u4E0Eparent/group\u5173\u7CFB\u4E0D\u7B26");
    if (t.availability === null) {
      if (t.availabilityRecord !== null) fail("\u7F3Aavailability\u539F\u884C\u89C2\u5BDF\u4E0D\u5B8C\u6574");
    } else if (!t.availabilityRecord || t.availabilityRecord.id !== t.availability?.id || t.availabilityRecord.expectedVersion !== t.availability?.expectedVersion || t.availabilityRecord.dimensionBalanceId !== t.child?.id) fail("\u5B9E\u9645availability\u4E0D\u5C5E\u4E8E\u8BE5child");
    if (t.child !== null) {
      if (t.holdSetCoverage !== "complete" || !Array.isArray(t.reservationHolds)) fail("\u5F53\u524Dchild\u5B8C\u6574\u9884\u7EA6\u6765\u6E90\u6B20\u9875\uFF0C\u4E0D\u80FD\u628A\u672A\u77E5\u5F530");
      else {
        const seen = /* @__PURE__ */ new Set();
        let held = 0n;
        for (const h of t.reservationHolds) {
          if (!h || !uuid(h.id) || seen.has(h.id) || typeof h.remainingPieces !== "string" || !/^(?:0|[1-9][0-9]{0,18})$/.test(h.remainingPieces) || BigInt(h.remainingPieces) > 9223372036854775807n) {
            fail("\u9884\u7EA6\u539F\u884C/\u6839\u6570\u6216\u96C6\u5408\u6392\u91CD\u4E0D\u5B8C\u6574");
            continue;
          }
          seen.add(h.id);
          held += BigInt(h.remainingPieces);
        }
        if (t.childRecord?.pieceCount !== void 0 && (typeof t.childRecord.pieceCount !== "string" || /^(?:0|[1-9][0-9]{0,18})$/.test(t.childRecord.pieceCount) === false || held > BigInt(t.childRecord.pieceCount))) fail("\u5DF2\u6709\u9884\u7EA6\u8D85\u51FA\u5B9E\u9645\u539F\u6839\u6570\uFF0C\u4E0D\u501F\u65B0\u5165\u91CF\u8865\u65E7\u8D85\u989D");
      }
    }
    let targetDimension = null;
    if (observation?.dimensionMode === "native_only") {
      if (!exact(observation, ["dimensionMode"]) || t.child !== null || t.availability !== null) fail("native-only\u4E0D\u53EF\u5939\u5E26group\u5B50\u8D26");
      targetDimension = { dimensionMode: "native_only", nativeTarget: { targetPattern: t.parent === null ? "parent_create" : "parent_existing", destinationLocationId: f.location.id, bucketIdentityDigest: t.bucketIdentityDigest, ...t.parent === null ? {} : { parentBalance: copy2(t.parent) } } };
    } else if (observation?.dimensionMode === "group_managed") {
      const g = observation;
      if (!exact(g, ["dimensionMode", "clientTargetKey", "nativeQuantity", "pieceCount", "groupChoice"]) || !key(g.clientTargetKey) || !positive(g.nativeQuantity) || qty(g.nativeQuantity) !== qty(originalPartNative) || typeof g.pieceCount !== "string" || !/^[1-9][0-9]{0,18}$/.test(g.pieceCount) || BigInt(g.pieceCount) > 9223372036854775807n) fail("\u539F\u72EC\u7ACB\u91CF\u6D4Bnative/\u6839\u6570/\u7A33\u5B9A\u76EE\u6807\u952E\u4E0D\u5B8C\u6574\uFF0C\u4E0D\u6309\u6839\u6570\u6BD4\u4F8B\u731C\u91CF");
      const c = g.groupChoice;
      if (c?.kind === "existing_group") {
        if (!exact(c, ["kind", "group"]) || !exact(c.group, ["id", "sourceEvidenceDigest"]) || !uuid(c.group.id) || !digest(c.group.sourceEvidenceDigest) || !actualGroup || actualGroup.id !== c.group.id || actualGroup.sourceEvidenceDigest !== c.group.sourceEvidenceDigest || actualGroup.lotId !== f.lotId) fail("\u65E2\u6709\u7FA4\u7EC4\u5B8C\u6574\u539F\u8BC1\u4E0D\u7B26");
      } else if (c?.kind === "new_measured_group") {
        if (!exact(c, ["kind", "clientGroupKey", "lengthMm", "measurementEvidence", "recognitionPolicyRevisionId"]) || !key(c.clientGroupKey) || !positive(c.lengthMm) || !exact(c.measurementEvidence, ["documentRevisionId", "contentDigest"]) || !uuid(c.measurementEvidence.documentRevisionId) || !digest(c.measurementEvidence.contentDigest) || !uuid(c.recognitionPolicyRevisionId) || !actualMeasurement || actualMeasurement.lotId !== f.lotId || actualMeasurement.uomId !== f.uomId || c.measurementEvidence.documentRevisionId !== actualMeasurement.id || c.measurementEvidence.contentDigest !== actualMeasurement.digest || c.lengthMm !== actualMeasurement.lengthMm || g.pieceCount !== actualMeasurement.pieceCount || qty(g.nativeQuantity) !== qty(actualMeasurement.nativeQuantity) || c.recognitionPolicyRevisionId !== actualMeasurement.recognitionPolicyRevisionId) fail("\u65B0\u7FA4\u7EC4\u987B\u72EC\u7ACB\u771F\u5B9E\u6279\u6B21/\u5355\u4F4D/\u957F\u5EA6/\u6839\u6570/native\u91CF\u6D4B\u548C\u8BC6\u522B\u653F\u7B56\uFF0C\u4E0D\u7531\u8BA2\u5355\u91CF\u81EA\u52A8\u751F\u7EC4");
      } else fail("\u771F\u5B9E\u7FA4\u7EC4\u6765\u6E90\u9009\u62E9\u7F3A\u5931");
      if (t.child !== null && !cas(t.child) || t.availability !== null && !cas(t.availability) || t.parent === null && (t.child !== null || t.availability !== null) || t.child === null && t.availability !== null) fail("\u5B9E\u9645parent/child/availability\u5B58\u5728\u94FE\u4E0D\u5B8C\u6574");
      if (c?.kind === "new_measured_group" && (t.child !== null || t.availability !== null)) fail("\u5C1A\u672A\u51FA\u751F\u7684\u65B0\u7FA4\u7EC4\u4E0D\u80FD\u501F\u65E2\u6709child");
      const targetState = { clientTargetKey: g.clientTargetKey, destinationLocationId: f.location.id, bucketIdentityDigest: t.bucketIdentityDigest, targetPattern: t.parent === null ? "parent_child_availability_create" : t.child === null ? "child_availability_create" : t.availability === null ? "availability_create" : "all_existing", ...t.parent === null ? {} : { parentBalance: copy2(t.parent) }, ...t.child === null ? {} : { dimensionBalance: copy2(t.child) }, ...t.availability === null ? {} : { availability: copy2(t.availability) } };
      if (t.child !== null && t.dimensionGroupId !== c?.group?.id) fail("\u771F\u5B9Echild\u4E0D\u5C5E\u4E8E\u539F\u6240\u9009\u7FA4\u7EC4");
      targetDimension = { dimensionMode: "group_managed", groupTargets: [{ clientTargetKey: g.clientTargetKey, targetState, groupChoice: copy2(c), nativeQuantity: { value: g.nativeQuantity, uomId: f.uomId }, pieceCount: g.pieceCount }] };
    } else fail("\u4EA4\u63A5\u539F\u4EF6\u987B\u660E\u786Enative/group\u91CF\u7EB2");
    if (targetDimension?.dimensionMode === "group_managed") {
      if (!dimension) dimension = { dimensionMode: "group_managed", groupTargets: [] };
      dimension.groupTargets.push(...targetDimension.groupTargets);
    } else dimension = targetDimension;
  }
  if (e.dimension?.dimensionMode !== f.lot?.dimensionMode) fail("\u4E0D\u80FD\u7528\u539F\u4EF6\u58F0\u660Enative-only\u7ED5\u8FC7\u5B9E\u9645lot\u7684\u7FA4\u7EC4\u91CF\u6D4B");
  for (const k of ["warehouseNative", "allVendorNative", "orderVendorNative", "responsibilityNative"]) if (qty(f.stock[k]) === null) fail("\u5F53\u524D\u7269\u7406/\u8D23\u4EFB\u8D26\u672A\u77E5\uFF0C\u4E0D\u88650:" + k);
  if (errors.length) return blocked();
  const n = qty(e.nativeQuantity), business = { schemaVersion: "subcontract-business.design.465.1", request: { schemaVersion: "subcontract-business.design.450.1", businessDate: input.businessDate, reason: input.reason, payload: { subcontractOrder: copy2(o.identity), purchaseOrderLine: copy2(p.identity), agreementRevisionId: f.agreement.id, handoverAt: e.handoverAt, sourceDeliveryKey: e.sourceDeliveryKey, lotId: f.lotId, quantity: { value: e.nativeQuantity, uomId: f.uomId }, custodyPartnerId: f.supplierId, ownershipPartnerId: f.ownerPartnerId, qualityScopeRevisionId: f.qualityScopeRevisionId, evidenceRevisionIds: [r.reference.id], handoverStockMode: { kind: "create_actual", externalLocationId: f.location.id, physicalReceiptEvidence: copy2(r.reference), dimension }, originNamespace: e.originNamespace, originEventKey: e.originEventKey, sourceLineKey: e.sourceLineKey } }, qualityIntent: { purpose: "prospective", policyRevisionId: f.policy.id, scopeSelections: [], normalSelections: [], historicalFactEvidence: null } };
  return { state: "prepared", errors: [], business, sourceDigest: directLocalDigest({ namespace: e.originNamespace, sourceDeliveryKey: e.sourceDeliveryKey, sourceLineKey: e.sourceLineKey }), stockProjection: { warehouseNative: f.stock.warehouseNative, allVendorNative: display(qty(f.stock.allVendorNative) + n), orderVendorNative: display(qty(f.stock.orderVendorNative) + n), responsibilityNative: display(qty(f.stock.responsibilityNative) + n), purchaseReceivedNative: display(qty(p.receivedNative) + n) }, writeAdmission: false };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectActualPosting.js
var copy3 = (x) => structuredClone(x);
var MAX = 9223372036854775807n;
var MAX_NATIVE = 99999999999999999999n;
var uuid2 = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
var hash = (x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x);
function need(value, message) {
  if (!value) throw Error("\u76F4\u4EA4\u5B9E\u9645posting\uFF1A" + message);
}
function native(value, label) {
  need(typeof value === "string" && /^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(value), label + "\u987B\u975E\u8D1F\u7CBE\u786E\u539F\u91CF");
  return decimal(value);
}
function integer(value, label) {
  need(typeof value === "string" && /^(?:0|[1-9][0-9]*)$/.test(value) && BigInt(value) <= MAX, label + "\u987B\u975E\u8D1FBIGINT\u5B57\u7B26\u4E32");
  return BigInt(value);
}
function next(value, label) {
  const n = integer(value, label);
  need(n > 0n && n < MAX, label + "\u65E0\u6CD5\u63A8\u8FDB\u771F\u5B9E\u6B63\u7248\u672C");
  return String(n + 1n);
}
function addNative(before, increment, label) {
  const n = native(before, label) + increment;
  need(n <= MAX_NATIVE, label + "\u5408\u8BA1\u8D85numeric(20,6)");
  return display(n);
}
function addPieces(before, increment, label) {
  const n = integer(before, label) + increment;
  need(n <= MAX, label + "\u5408\u8BA1\u8D85BIGINT");
  return String(n);
}
function rowAt(map, key2, label) {
  if (!map.has(key2)) return null;
  const row = map.get(key2);
  need(row && typeof row === "object" && !Array.isArray(row), label + "\u5B58\u5728\u952E\u4F46\u539F\u884C\u672A\u77E5");
  return copy3(row);
}
var cas2 = (row, column) => row ? { id: row.id, expectedVersion: row[column] } : null;
var pattern = (parent, child, availability) => !parent ? "parent_child_availability_create" : !child ? "child_availability_create" : !availability ? "availability_create" : "all_existing";
function checkRef(actual, expected, label) {
  need(directLocalDigest(actual) === directLocalDigest(expected), label + "\u987B\u5F53\u524D\u5B9E\u9645CAS\u6216\u771F\u5B9E\u7F3A\u884C\uFF0C\u4E0D\u80FD\u6CBF\u65E7absence");
}
function holdsAt(catalog, child, afterPieces) {
  if (!child) return [];
  need(catalog.holds.has(child.id), "\u5DF2\u6709child\u5B8C\u6574\u9884\u7EA6\u96C6\u5408\u6B20\u9875\uFF0C\u4E0D\u80FD\u88650");
  const holds = copy3(catalog.holds.get(child.id));
  need(Array.isArray(holds), "\u5DF2\u6709child\u9884\u7EA6\u96C6\u5408\u672A\u77E5");
  const ids = /* @__PURE__ */ new Set();
  let reserved = 0n;
  for (const h of holds) {
    need(h && uuid2(h.id) && !ids.has(h.id), "\u9884\u7EA6hold\u8EAB\u4EFD\u6B20\u7F3A\u6216\u91CD\u590D");
    ids.add(h.id);
    reserved += integer(h.remainingPieces, "\u9884\u7EA6\u5269\u4F59\u6839\u6570");
  }
  need(reserved <= MAX && reserved <= afterPieces, "\u5B8C\u6574\u9884\u7EA6\u5408\u8BA1\u8D85\u5B9E\u9645\u63D0\u4EA4\u6839\u6570");
  return holds.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}
function postDirectActualRows({ c, business, binding, authority, catalog }) {
  need(c && c.facts && business && binding && authority, "\u5F53\u524D\u6765\u6E90/\u5B8C\u6574B/\u6279\u51C6\u6B20\u9875");
  for (const name of ["parents", "children", "availability", "groups", "recognized", "holds"]) need(catalog?.[name] instanceof Map, "\u79C1\u6709catalog " + name + "\u6B20\u9875");
  need(uuid2(c.tenantId) && uuid2(c.actorId) && uuid2(c.siteId) && uuid2(authority.approvalId) && uuid2(authority.commandReceiptId), "\u5B9E\u9645\u79DF\u6237/\u6267\u884C\u4EBA/\u7AD9\u70B9/\u672C\u5730\u6279\u51C6/\u547D\u4EE4\u56DE\u6267\u6B20\u9875");
  need(typeof authority.key === "string" && authority.key.length > 0 && [...authority.key].length <= 64, "\u5B9E\u9645\u9632\u91CDkey\u987B1\u201464\u5B57\u7B26");
  need(authority.approvalReference && uuid2(authority.approvalReference.id), "\u672C\u5730\u72EC\u7ACB\u6279\u51C6\u539F\u4EF6\u6B20\u9875");
  const f = c.facts, prepared = inspectDirectActualSource(f, { businessDate: business.request?.businessDate, reason: business.request?.reason });
  need(prepared.state === "prepared", "\u5F53\u524D\u5B8C\u6574\u6765\u6E90\u672A\u51C6\u5907\uFF1A" + prepared.errors.join("\uFF1B"));
  need(directLocalDigest(prepared.business) === directLocalDigest(business) && directLocalDigest(binding.business) === directLocalDigest(business), "\u5B8C\u6574\u4E1A\u52A1B\u4E0E\u5F53\u524D\u6765\u6E90/\u56FA\u5B9A\u610F\u56FE\u4E0D\u7B26");
  need(binding.sourceDigest === prepared.sourceDigest, "\u5B9E\u6536\u56FA\u5B9A\u6765\u6E90\u6458\u8981\u4E0D\u7B26");
  const p = business.request.payload, mode = p.handoverStockMode.dimension, isGrouped = mode.dimensionMode === "group_managed";
  need(p.handoverStockMode.kind === "create_actual", "\u53EA\u63A5\u53D7\u672C\u6B21\u771F\u5B9E\u65B0\u5B9E\u6536");
  need(mode.dimensionMode === "native_only" || isGrouped && Array.isArray(mode.groupTargets) && mode.groupTargets.length >= 1 && mode.groupTargets.length <= 500, "\u987B\u660E\u786Enative\u62161\u2014500\u5177\u540D\u7FA4\u7EC4\u76EE\u6807");
  const quantity2 = p.quantity.value, q = native(quantity2, "\u672C\u6B21\u539F\u91CF");
  need(q > 0n, "\u672C\u6B21\u539F\u91CF\u987B\u6B63");
  const entries = isGrouped ? mode.groupTargets.map((groupTarget) => {
    const source = Array.isArray(f.targetParts) ? f.targetParts.find((x) => x.clientTargetKey === groupTarget.clientTargetKey) : { clientTargetKey: groupTarget.clientTargetKey, target: f.target, group: f.group, measurement: f.measurement, measurementReference: c.measurementReference };
    need(source && source.target, "\u539F\u5206\u91CF\u7A33\u5B9A\u952E\u672A\u5B9A\u4F4D\u771F\u5B9E\u76EE\u6807\u6765\u6E90");
    return { groupTarget, source };
  }) : [];
  let pc = isGrouped ? 0n : null, totalNative = 0n;
  const targetKeys = /* @__PURE__ */ new Set();
  for (const { groupTarget } of entries) {
    need(!targetKeys.has(groupTarget.clientTargetKey), "\u76EE\u6807\u7A33\u5B9A\u952E\u91CD\u590D");
    targetKeys.add(groupTarget.clientTargetKey);
    const n = integer(groupTarget.pieceCount, "\u672C\u6B21\u5206\u91CF\u6839\u6570"), v = native(groupTarget.nativeQuantity.value, "\u672C\u6B21\u5206\u91CF\u539F\u91CF");
    need(n > 0n && v > 0n && groupTarget.nativeQuantity.uomId === p.quantity.uomId, "\u5206\u91CF\u539F\u91CF/\u6839\u6570/\u5355\u4F4D\u4E0D\u7B26");
    pc += n;
    totalNative += v;
  }
  if (isGrouped) need(pc <= MAX && totalNative === q, "\u5168\u90E8\u7FA4\u7EC4\u5206\u91CF\u987B\u6070\u7B49\u5B8C\u6574\u539F\u91CF\u4E14\u6839\u6570\u5408\u8BA1\u4E0D\u6EA2\u51FA");
  const pieces = pc === null ? null : String(pc), physicalReceipt = p.handoverStockMode.physicalReceiptEvidence;
  const lotId = p.lotId, locationId = p.handoverStockMode.externalLocationId, ownerRaw = c.ownershipMapping?.rawOwnerPartnerId;
  need(ownerRaw === null || uuid2(ownerRaw), "\u771F\u5B9Eraw\u8D27\u6743\u987BUUID\u6216\u660E\u786E\u81EA\u6709NULL");
  need(uuid2(c.ownershipMapping?.legalEntityId) && uuid2(f.lot?.itemId), "\u771F\u5B9E\u6CD5\u4EBA/\u7269\u6599\u7236\u6B20\u9875");
  need(f.lot.specRevisionId === null || uuid2(f.lot.specRevisionId), "\u89C4\u683C\u539F\u503C\u987BUUID\u6216\u660E\u786ENULL");
  const oldParent = rowAt(catalog.parents, lotId, "\u76EE\u6807parent");
  if (oldParent) {
    need(uuid2(oldParent.id) && oldParent.tenant_id === c.tenantId && oldParent.location_id === locationId && oldParent.lot_id === lotId && oldParent.uom_id === p.quantity.uomId && oldParent.owner_partner_id === ownerRaw && oldParent.legal_entity_id === c.ownershipMapping.legalEntityId && oldParent.stock_status === "hold" && oldParent.operation_type_id === null, "\u5B9E\u9645parent\u4E0D\u5C5E\u4E8E\u5F53\u524D\u81EA\u7136bucket");
    next(oldParent.row_version, "parent\u7248\u672C");
    native(oldParent.quantity, "parent\u539F\u91CF");
    if (oldParent.piece_count !== null) integer(oldParent.piece_count, "parent\u6839\u6570");
    if (oldParent.weight_kg !== null) native(oldParent.weight_kg, "parent\u91CD\u91CF");
  }
  for (const { state, sourceTarget } of isGrouped ? entries.map((x) => ({ state: x.groupTarget.targetState, sourceTarget: x.source.target })) : [{ state: mode.nativeTarget, sourceTarget: f.target }]) {
    checkRef(state.parentBalance ?? null, cas2(oldParent, "row_version"), "\u76EE\u6807parent");
    need(state.destinationLocationId === locationId && state.bucketIdentityDigest === sourceTarget.bucketIdentityDigest, "\u76EE\u6807\u4F4D\u7F6E/bucket\u539F\u8BC1\u4E0D\u7B26");
  }
  const now = (/* @__PURE__ */ new Date()).toISOString(), tenant_id = c.tenantId, created_by = c.actorId, base = { tenant_id, created_at: now }, auth = { ...base, created_by }, mutable = { ...base, updated_at: now, row_version: "1" };
  need(catalog.identities === void 0 || catalog.identities instanceof Set, "\u79C1\u6709\u5386\u53F2\u8EAB\u4EFD\u5168\u96C6\u5FC5\u987B\u662FSet");
  const allocated = new Set(catalog.identities ?? []);
  for (const value of allocated) need(uuid2(value), "\u79C1\u6709\u5386\u53F2\u8EAB\u4EFD\u5168\u96C6\u542B\u672A\u77E5\u8EAB\u4EFD");
  for (const map of [catalog.parents, catalog.children, catalog.availability, catalog.groups]) for (const row of map.values()) if (row?.id) allocated.add(row.id);
  function id7() {
    const value = crypto.randomUUID();
    need(uuid2(value) && !allocated.has(value), "\u65B0\u8EAB\u4EFD\u4E0E\u5DF2\u5B58\u5728\u6216\u672C\u6B21\u8EAB\u4EFD\u51B2\u7A81");
    allocated.add(value);
    return value;
  }
  const receiptId = id7(), receiptLineId = id7(), sourceBindingId = id7(), txnId = id7(), lineId = id7(), dispatchId = id7(), dispatchLineId = id7(), handoverId = id7(), evidenceId = id7();
  let newGroupCount = 0;
  const plans = [], seenGroups = /* @__PURE__ */ new Set(), recognitionKeys = /* @__PURE__ */ new Set();
  for (const { groupTarget, source } of entries) {
    let group = null, oldGroup = null, recognitionKey = null, oldChild = null, oldAvailability = null;
    const targetState = groupTarget.targetState, partPieces = integer(groupTarget.pieceCount, "\u5206\u91CF\u6839\u6570");
    const choice = groupTarget.groupChoice;
    if (choice.kind === "existing_group") {
      oldGroup = rowAt(catalog.groups, choice.group.id, "\u539F\u8BA4\u53EFgroup");
      need(oldGroup && oldGroup.tenant_id === c.tenantId && oldGroup.lot_id === lotId && oldGroup.source_evidence_digest === choice.group.sourceEvidenceDigest, "\u539Fgroup/lot/\u5B8C\u6574\u539F\u8BC1\u4E0D\u7B26");
      group = copy3(oldGroup);
    } else {
      need(choice.kind === "new_measured_group" && uuid2(c.millimeterUomId), "\u65B0\u7FA4\u7EC4\u8BA4\u53EF\u6765\u6E90\u6216\u6BEB\u7C73\u5355\u4F4D\u6B20\u9875");
      const measurementReference = source.measurementReference;
      need(measurementReference && uuid2(measurementReference.id) && uuid2(measurementReference.contentSchemaRevisionId) && hash(measurementReference.contentDigest) && choice.measurementEvidence.documentRevisionId === measurementReference.id && choice.measurementEvidence.contentDigest === measurementReference.contentDigest && source.measurement?.id === measurementReference.id && source.measurement?.digest === measurementReference.contentDigest, "\u6BCF\u4E2A\u65B0group\u987B\u672C\u5206\u91CF\u5B8C\u6574\u771F\u5B9E\u91CF\u6D4BDocRef\uFF0C\u4E0D\u80FD\u501F\u53E6\u4E00\u5206\u91CF\u539F\u4EF6");
      recognitionKey = physicalReceipt.id + ":" + choice.clientGroupKey;
      need(!catalog.recognized.has(recognitionKey) && !recognitionKeys.has(recognitionKey), "\u539F\u5177\u540D\u91CF\u6D4Bgroup\u5DF2\u8BA4\u53EF\u6216\u952E\u91CD\u590D\uFF0C\u987B\u6309\u539Fgroup\u91CD\u65B0\u51C6\u5907\uFF0C\u4E0D\u80FD\u518D\u51FA\u751F");
      recognitionKeys.add(recognitionKey);
      const groupId = id7(), sourceBody = { measurementReference: copy3(measurementReference), measurement: copy3(source.measurement), physicalReceiptReference: copy3(physicalReceipt), approvalReference: copy3(authority.approvalReference), clientTargetKey: groupTarget.clientTargetKey, localRecognitionOnly: true };
      group = { ...auth, id: groupId, lot_id: lotId, group_no: "LOCAL-DIRECT-" + groupId, length_mm: choice.lengthMm, source_kind: "approved_attestation", recognition_policy_revision_id: choice.recognitionPolicyRevisionId, source_report_line_id: null, source_report_line_created_at: null, source_inspection_id: null, source_result_set_revision_id: null, source_measurement_id: null, source_document_revision_id: measurementReference.id, approval_id: authority.approvalId, source_numeric_value: choice.lengthMm, source_uom_id: c.millimeterUomId, conversion_id: null, conversion_observed_version: null, conversion_factor: null, source_evidence_body: sourceBody, source_evidence_digest: directLocalDigest(sourceBody), receipt_id: authority.commandReceiptId };
      newGroupCount++;
    }
    need(!seenGroups.has(group.id), "\u672C\u539F\u4EF6\u4E0D\u53EF\u5BF9\u540C\u4E00group\u91CD\u590D\u63A8\u8FDBchild\u7248\u672C");
    seenGroups.add(group.id);
    if (oldParent) oldChild = rowAt(catalog.children, oldParent.id + ":" + group.id, "\u76EE\u6807child");
    if (oldChild) {
      need(uuid2(oldChild.id) && oldChild.tenant_id === c.tenantId && oldChild.parent_balance_id === oldParent.id && oldChild.lot_id === lotId && oldChild.dimension_group_id === group.id, "\u771F\u5B9Echild\u4E0Eparent/lot/group\u4E0D\u7B26");
      next(oldChild.lifecycle_version, "child\u7248\u672C");
      integer(oldChild.piece_count, "child\u539F\u6839\u6570");
      oldAvailability = rowAt(catalog.availability, oldChild.id, "\u76EE\u6807availability");
    }
    if (oldAvailability) {
      need(uuid2(oldAvailability.id) && oldAvailability.tenant_id === c.tenantId && oldAvailability.parent_balance_id === oldParent.id && oldAvailability.dimension_balance_id === oldChild.id, "availability\u771F\u5B9E\u7236\u5B50\u5F52\u5C5E\u4E0D\u7B26");
      next(oldAvailability.lifecycle_version, "availability\u7248\u672C");
      need(["complete", "incomplete"].includes(oldAvailability.completeness) && hash(oldAvailability.source_set_digest), "\u539Favailability\u5B8C\u6574\u6027/\u6765\u6E90\u6458\u8981\u672A\u77E5");
      need(oldAvailability.completeness === "incomplete" ? oldAvailability.reserved_piece_count === null : oldAvailability.reserved_piece_count !== null, "\u539Favailability NULL\u8BED\u4E49\u4E0D\u7B26");
      if (oldAvailability.reserved_piece_count !== null) integer(oldAvailability.reserved_piece_count, "\u539Favailability\u9884\u7EA6\u6839\u6570");
      const pointers = [oldAvailability.last_resolution_id, oldAvailability.last_availability_resolution_id];
      need(pointers.every((x) => x === null || uuid2(x)) && pointers.filter((x) => x !== null).length === 1, "\u539Favailability\u987B\u6070\u4E00\u771F\u5B9E\u524D\u5904\u7F6E\u6307\u9488");
    }
    need(targetState.targetPattern === pattern(oldParent, oldChild, oldAvailability), "\u771F\u5B9E\u76EE\u6807\u5B58\u5728\u6001\u5DF2\u53D8\uFF0C\u4E0D\u91CD\u590D\u7528absence");
    checkRef(targetState.dimensionBalance ?? null, cas2(oldChild, "lifecycle_version"), "\u76EE\u6807child");
    checkRef(targetState.availability ?? null, cas2(oldAvailability, "lifecycle_version"), "\u76EE\u6807availability");
    const afterPieces = oldChild ? integer(oldChild.piece_count, "child\u6839\u6570") + partPieces : partPieces;
    need(afterPieces <= MAX, "child\u63D0\u4EA4\u6839\u6570\u8D85BIGINT");
    const holds = holdsAt(catalog, oldChild, oldChild ? integer(oldChild.piece_count, "\u539Fchild\u6839\u6570") : 0n);
    if (oldChild) {
      need(source.target.holdSetCoverage === "complete" && Array.isArray(source.target.reservationHolds), "\u5F53\u524D\u6E90\u672A\u5B8C\u6574\u51BB\u7ED3\u771F\u5B9Echild\u9884\u7EA6\u96C6\u5408");
      const observed = copy3(source.target.reservationHolds).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      need(directLocalDigest(observed) === directLocalDigest(holds), "\u5F53\u524D\u6E90\u4E0E\u771F\u5B9Ecatalog\u9884\u7EA6\u96C6\u5408\u5DF2\u53D8\u5316");
    }
    plans.push({ groupTarget, group, oldGroup, recognitionKey, oldChild, oldAvailability, afterPieces, holds });
  }
  if (!isGrouped) need(mode.nativeTarget.targetPattern === (oldParent ? "parent_existing" : "parent_create"), "native\u771F\u5B9E\u76EE\u6807\u5B58\u5728\u6001\u5DF2\u53D8");
  const beforeParts = plans.map((x) => ({ clientTargetKey: x.groupTarget.clientTargetKey, pattern: pattern(oldParent, x.oldChild, x.oldAvailability), parent: copy3(oldParent), child: copy3(x.oldChild), availability: copy3(x.oldAvailability), group: copy3(x.oldGroup), holds: copy3(x.holds) }));
  const beforeTarget = beforeParts.length === 1 ? (({ clientTargetKey, ...snapshot }) => snapshot)(beforeParts[0]) : { pattern: isGrouped ? "multi_group_targets" : oldParent ? "parent_existing" : "parent_create", parent: copy3(oldParent), child: null, availability: null, group: null, holds: null, ...isGrouped ? { targets: beforeParts } : {} };
  const partWeights = entries.map((x) => x.source.measurement?.weightKg ?? null);
  const measuredWeight = isGrouped && Array.isArray(f.targetParts) ? partWeights.every((x) => x !== null) ? display(partWeights.reduce((n, x) => n + native(x, "\u5206\u91CF\u72EC\u7ACB\u91CD\u91CF"), 0n)) : null : f.measurement?.weightKg ?? null;
  const weight = f.receivedWeightKg ?? measuredWeight;
  if (weight !== null) native(weight, "\u5B9E\u9645\u72EC\u7ACB\u91CD\u91CF");
  const parent = oldParent ? { ...oldParent, updated_at: now, row_version: next(oldParent.row_version, "parent\u7248\u672C"), quantity: addNative(oldParent.quantity, q, "parent\u539F\u91CF"), piece_count: pc === null || oldParent.piece_count === null ? null : addPieces(oldParent.piece_count, pc, "parent\u6839\u6570"), weight_kg: weight === null || oldParent.weight_kg === null ? null : addNative(oldParent.weight_kg, native(weight, "\u672C\u6B21\u91CD\u91CF"), "parent\u91CD\u91CF"), last_txn_line_id: lineId } : { ...mutable, id: id7(), location_id: locationId, lot_id: lotId, owner_partner_id: ownerRaw, operation_type_id: null, stock_status: "hold", uom_id: p.quantity.uomId, quantity: quantity2, piece_count: pieces, weight_kg: weight, last_txn_line_id: lineId, legal_entity_id: c.ownershipMapping.legalEntityId };
  const receipt = { ...mutable, id: receiptId, site_id: c.siteId, receipt_no: "LOCAL-GR-" + receiptId, supplier_id: f.purchase.supplierId, received_at: p.handoverAt, inventory_txn_id: txnId, status: "posted", legal_entity_id: c.ownershipMapping.legalEntityId, receipt_mode: "planned", command_receipt_id: authority.commandReceiptId, exception_permission_id: null };
  const receiptLine = { ...mutable, id: receiptLineId, receipt_id: receiptId, line_no: 1, purchase_order_line_id: p.purchaseOrderLine.id, lot_id: lotId, received_qty: quantity2, uom_id: p.quantity.uomId, received_weight_kg: weight, destination_location_id: locationId, item_id: f.lot.itemId, spec_revision_id: f.lot.specRevisionId, owner_partner_id: ownerRaw, supplier_delivery_ref: p.sourceDeliveryKey, source_digest: binding.sourceDigest, price_state: "pending", confirmation_state: "temporary", current_commercial_revision_id: null };
  const sourceBinding = { ...auth, id: sourceBindingId, receipt_id: receiptId, receipt_line_id: receiptLineId, purchase_order_line_id: p.purchaseOrderLine.id, quantity: quantity2, uom_id: p.quantity.uomId, binding_kind: "planned", exception_permission_id: null, impact_snapshot_id: null, command_receipt_id: authority.commandReceiptId };
  const receiptEvidence = { ...auth, id: evidenceId, receipt_id: receiptId, document_revision_id: physicalReceipt.id, receipt_line_id: receiptLineId };
  const txn = { ...mutable, id: txnId, site_id: c.siteId, txn_no: "LOCAL-RCV-" + txnId, txn_kind: "receipt", business_date: business.request.businessDate, occurred_at: p.handoverAt, idempotency_key: authority.key, status: "posted", posted_at: now, posted_by: c.actorId, reversal_of_id: null, legal_entity_id: c.ownershipMapping.legalEntityId };
  const line = { ...base, id: lineId, txn_id: txnId, line_no: 1 }, data = { ...mutable, id: lineId, txn_id: txnId, line_no: 1, location_id: locationId, lot_id: lotId, owner_partner_id: ownerRaw, operation_type_id: null, stock_status: "hold", quantity_delta: quantity2, uom_id: p.quantity.uomId, piece_delta: pieces, weight_delta_kg: weight, line_effect_kind: "native_change", consumption_route: null };
  const postedPlans = [];
  for (const plan of plans) {
    const { groupTarget, group, oldChild, oldAvailability, afterPieces, holds } = plan, pieces2 = groupTarget.pieceCount;
    const allocationId = id7(), resolutionId = id7(), childId = oldChild?.id ?? id7(), availabilityId = oldAvailability?.id ?? id7();
    const child = oldChild ? { ...oldChild, piece_count: String(afterPieces), lifecycle_version: next(oldChild.lifecycle_version, "child\u7248\u672C"), last_allocation_id: allocationId } : { ...auth, id: childId, parent_balance_id: parent.id, lot_id: lotId, dimension_group_id: group.id, piece_count: pieces2, lifecycle_version: "1", last_allocation_id: allocationId };
    const allocation = { ...auth, id: allocationId, inventory_txn_line_id: lineId, inventory_txn_line_created_at: now, parent_balance_id: parent.id, dimension_group_id: group.id, dimension_balance_id: child.id, piece_delta: pieces2, change_kind: oldChild ? "updated" : "created", before_version: oldChild?.lifecycle_version ?? null, after_version: child.lifecycle_version, before_piece_count: oldChild?.piece_count ?? null, after_piece_count: child.piece_count, parent_observed_version: oldParent?.row_version ?? parent.row_version, receipt_id: authority.commandReceiptId };
    const reserved = holds.reduce((n, h) => n + integer(h.remainingPieces, "\u5B8C\u6574hold\u6839\u6570"), 0n), sourceSetBody = { scope: "private-complete-reservation-holds", parentBalanceId: parent.id, dimensionBalanceId: child.id, reservationHolds: copy3(holds), knownComplete: true }, sourceSetDigest = directLocalDigest(sourceSetBody);
    const availability = oldAvailability ? { ...oldAvailability, reserved_piece_count: String(reserved), completeness: "complete", lifecycle_version: next(oldAvailability.lifecycle_version, "availability\u7248\u672C"), source_set_digest: sourceSetDigest, last_resolution_id: null, last_availability_resolution_id: resolutionId } : { ...auth, id: availabilityId, parent_balance_id: parent.id, dimension_balance_id: child.id, reserved_piece_count: String(reserved), completeness: "complete", lifecycle_version: "1", source_set_digest: sourceSetDigest, last_resolution_id: null, last_availability_resolution_id: resolutionId };
    const resolution = { ...auth, id: resolutionId, parent_balance_id: parent.id, dimension_balance_id: child.id, availability_state_id: availability.id, operation: "composite", change_kind: oldAvailability ? "updated" : "created", before_version: oldAvailability?.lifecycle_version ?? null, after_version: availability.lifecycle_version, before_completeness: oldAvailability?.completeness ?? null, after_completeness: "complete", before_reserved_piece_count: oldAvailability?.reserved_piece_count ?? null, after_reserved_piece_count: String(reserved), previous_legacy_resolution_id: oldAvailability?.last_resolution_id ?? null, previous_availability_resolution_id: oldAvailability?.last_availability_resolution_id ?? null, source_set_body: sourceSetBody, source_set_digest: sourceSetDigest, policy_revision_id: f.policy.id, receipt_id: authority.commandReceiptId, resolved_at: now };
    postedPlans.push({ ...plan, child, availability, allocation, resolution });
  }
  const dispatch = { ...mutable, id: dispatchId, subcontract_order_id: p.subcontractOrder.id, inventory_txn_id: txnId, dispatched_at: p.handoverAt, carrier_id: null, dispatch_kind: "direct_handover", supplier_id: c.supplierId, agreement_revision_id: p.agreementRevisionId, direct_handover_id: handoverId };
  const dispatchLine = { ...base, id: dispatchLineId, row_version: "1", dispatch_id: dispatchId, line_no: 1, inventory_txn_line_id: lineId, lot_id: lotId, quantity: quantity2, uom_id: p.quantity.uomId };
  const handover = { ...auth, id: handoverId, subcontract_order_id: p.subcontractOrder.id, dispatch_id: dispatchId, dispatch_line_id: dispatchLineId, dispatch_kind: "direct_handover", supplier_id: c.supplierId, agreement_revision_id: p.agreementRevisionId, purchase_order_line_id: p.purchaseOrderLine.id, goods_receipt_id: receiptId, goods_receipt_line_id: receiptLineId, goods_receipt_source_digest: binding.sourceDigest, inventory_txn_id: txnId, inventory_txn_kind: "receipt", inventory_txn_line_id: lineId, inventory_txn_line_created_at: now, location_id: locationId, lot_id: lotId, quantity: quantity2, uom_id: p.quantity.uomId, ownership_kind: ownerRaw === null ? "self" : "partner", owner_partner_id: ownerRaw, stock_effect_mode: "create_actual", origin_namespace: p.originNamespace, origin_event_key: p.originEventKey, source_delivery_key: p.sourceDeliveryKey, source_line_key: p.sourceLineKey, handover_at: p.handoverAt, evidence_schema_revision_id: physicalReceipt.contentSchemaRevisionId, evidence_document_revision_id: physicalReceipt.id, evidence_digest: physicalReceipt.contentDigest, policy_revision_id: f.policy.id, approval_id: authority.approvalId, command_receipt_id: authority.commandReceiptId, receipt_source_binding_id: sourceBindingId };
  const pairs = [["goods_receipt", receipt], ["goods_receipt_line", receiptLine], ["receipt_source_binding", sourceBinding], ["receipt_source_evidence", receiptEvidence], ["inventory_txn", txn], ["inventory_txn_line", line], ["inventory_txn_line_data", data], ["inventory_balance", parent], ...postedPlans.filter((x) => x.recognitionKey !== null).map((x) => ["material_dimension_group", x.group]), ...postedPlans.flatMap((x) => [["inventory_dimension_balance", x.child], ["inventory_dimension_txn_allocation", x.allocation], ["inventory_dimension_availability_state", x.availability], ["inventory_dimension_availability_resolution", x.resolution]]), ["subcontract_dispatch", dispatch], ["subcontract_dispatch_line", dispatchLine], ["subcontract_direct_handover", handover]];
  const rows = pairs.map(([objectType, row]) => ({ objectType, row: copy3(row) }));
  const outcome = { handoverId, dispatchLineId, inventoryTxnId: txnId, dimensionAllocations: postedPlans.map((x) => ({ allocationId: x.allocation.id, txnLine: { id: lineId, createdAt: now }, parentBalanceId: parent.id, dimensionBalanceId: x.child.id, dimensionGroupId: x.group.id, signedPieceDelta: x.groupTarget.pieceCount })), createdGroupMappings: postedPlans.filter((x) => x.recognitionKey !== null).map((x) => ({ clientGroupKey: x.groupTarget.groupChoice.clientGroupKey, dimensionGroupId: x.group.id })), stockEffectMode: "create_actual", createdInventoryTxnId: txnId, createdGoodsReceiptLineId: receiptLineId, actualGoodsReceiptLineId: receiptLineId, actualCreditLine: { id: lineId, createdAt: now } };
  const afterParts = postedPlans.map((x) => ({ clientTargetKey: x.groupTarget.clientTargetKey, pattern: "all_existing", parent: copy3(parent), child: copy3(x.child), availability: copy3(x.availability), group: copy3(x.group), holds: copy3(x.holds) }));
  const afterTarget = afterParts.length === 1 ? (({ clientTargetKey, ...snapshot }) => snapshot)(afterParts[0]) : { pattern: isGrouped ? "multi_group_targets" : "parent_existing", parent: copy3(parent), child: null, availability: null, group: null, holds: null, ...isGrouped ? { targets: afterParts } : {} };
  const parentPublication = copy3(parent), partPublications = postedPlans.map((x) => ({ recognitionKey: x.recognitionKey, group: copy3(x.group), child: copy3(x.child), availability: copy3(x.availability), newChild: !x.oldChild })), identitiesPublication = new Set(allocated);
  const identityProperty = Object.getOwnPropertyDescriptor(catalog, "identities");
  need(identityProperty ? identityProperty.writable === true : Object.isExtensible(catalog), "\u79C1\u6709catalog\u8EAB\u4EFD\u5168\u96C6\u4E0D\u80FD\u53D1\u5E03");
  catalog.parents.set(lotId, parentPublication);
  for (const x of partPublications) {
    if (x.recognitionKey !== null) {
      catalog.groups.set(x.group.id, x.group);
      catalog.recognized.set(x.recognitionKey, x.group.id);
    }
    catalog.children.set(parent.id + ":" + x.group.id, x.child);
    catalog.availability.set(x.child.id, x.availability);
    if (x.newChild) catalog.holds.set(x.child.id, []);
  }
  catalog.identities = identitiesPublication;
  return { rows, outcome, beforeTarget, afterTarget, beforeTargets: beforeParts, afterTargets: afterParts, newGroupCount };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectActualTask.js
var books = /* @__PURE__ */ new WeakMap();
var approvals = /* @__PURE__ */ new WeakMap();
var queries = /* @__PURE__ */ new WeakMap();
var copy4 = (x) => structuredClone(x);
var id = () => crypto.randomUUID();
var permitted = (c) => c?.readable && c.condition === "ready" && ["coordinator", "reviewer", "warehouse"].includes(c.role);
function openDirectActualTask(ports) {
  const token = Object.freeze({});
  books.set(token, { ports, drafts: [], approval: null, results: [], executions: /* @__PURE__ */ new Map(), pending: null });
  return token;
}
function makeDirectActualInput(token) {
  const b = books.get(token), c = b?.ports.current();
  return b && !b.pending && permitted(c) && !c.otherPending && c.role === "coordinator" ? { businessDate: "2026-10-28", reason: "\u4F9D\u636E\u65B0\u72EC\u7ACB\u91C7\u8D2D\u5B9E\u4EA4\u539F\u4EF6\u548C\u91CF\u6D4B\uFF0C\u4EC5\u5728\u52A0\u5DE5\u5546\u4F4D\u7F6E\u5B9E\u6536\u4E00\u6B21", eventDocumentId: c.facts.receipt.reference.id } : null;
}
function compile(b, input) {
  const c = b.ports.current();
  if (!permitted(c)) return { error: "\u5F53\u524D\u65B0\u5B9E\u6536\u5B9E\u9645\u6765\u6E90\u3001\u5C97\u4F4D\u6216\u53D1\u884C\u65B9\u4E0D\u53EF\u6838" };
  if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).sort().join(",") !== "businessDate,eventDocumentId,reason" || input.eventDocumentId !== c.facts.receipt.reference.id) return { error: "\u987B\u6309\u660E\u786E\u9009\u62E9\u7684\u771F\u5B9E\u539F\u4EF6\u4FDD\u5B58\u5B8C\u6574\u8F93\u5165\uFF0C\u4E0D\u63A5caller\u91CF/target flags\u6216\u65B0\u4E8B\u4EF6\u952E" };
  const prepared = inspectDirectActualSource(c.facts, { businessDate: input.businessDate, reason: input.reason });
  if (prepared.state !== "prepared") return { error: prepared.errors.join("\uFF1B") };
  const binding = { business: prepared.business, sourceFrame: c.sourceFrame, originals: structuredClone(c.facts), stockProjection: prepared.stockProjection, sourceDigest: prepared.sourceDigest, meaning: "\u65B0\u72EC\u7ACB\u771F\u5B9E\u91C7\u8D2D\u4EA4\u63A5\u4E8B\u4EF6\uFF1B\u4EC5\u4F9B\u5E94\u5546\u539F\u4F4D\u5B9E\u6536\uFF0C\u4E0D\u7ECF\u8FC7\u5382\u5185\uFF1B\u672A\u83B7\u6B63\u5F0Fsource/\u6CBB\u7406\u51C6\u5165" };
  return { c, business: prepared.business, binding };
}
function saveDirectActualDraft(token, input) {
  const b = books.get(token), c = b?.ports.current();
  if (!b || !permitted(c) || c.role !== "coordinator") return { status: "unavailable" };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u5B9E\u7269\u4EFB\u52A1\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u65B0\u5B9E\u6536\u952E\u3002" };
  const v = compile(b, input);
  if (v.error) return { status: "blocked", message: v.error };
  const hash3 = directLocalDigest(v.binding), last = b.drafts.at(-1);
  if (last?.digest === hash3) return { status: "unchanged", version: last.version, reference: copy4(last.reference) };
  const version = String(b.drafts.length + 1), body = { edition: "subcontract-direct-actual.local.1", version, sourceFrame: c.sourceFrame, input: copy4(input), business: v.business, binding: v.binding }, reference = b.ports.issue("direct_actual_draft", body);
  b.drafts.push({ version, body, reference, digest: hash3 });
  return { status: "saved", version, reference: copy4(reference) };
}
function current(b) {
  const d = b.drafts.at(-1);
  if (!d) return { error: "\u5148\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u76F4\u4EA4\u65B0\u5B9E\u6536\u7A3F" };
  const v = compile(b, d.body.input);
  return v.error || directLocalDigest(v.binding) !== d.digest ? { error: v.error || "\u65B0\u91C7\u8D2D\u4EA4\u63A5\u3001\u91CF\u6D4B\u3001\u5B9E\u9645\u76EE\u6807\u6216\u5F53\u524D\u56FA\u5B9A\u7A3F\u5DF2\u53D8" } : { ...v, d };
}
function approveDirectActual(token) {
  const b = books.get(token), c = b?.ports.current();
  if (!b || !permitted(c) || c.role !== "reviewer" || c.actorId === c.authorActorId) return { status: "unavailable" };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u5B9E\u7269\u4EFB\u52A1\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u65B0\u5B9E\u6536\u952E\u3002" };
  const v = current(b);
  if (v.error) return { status: "blocked", message: v.error };
  if (b.approval?.draftId === v.d.reference.id && b.approval.digest === v.d.digest && !b.executions.has(b.approval.key)) return { status: "approved", key: b.approval.key, token: b.approval.token };
  const tokenA = Object.freeze({}), key2 = "Q4-DIRECT-ACTUAL-" + id(), approvalId = id(), body = { edition: "subcontract-direct-actual.local.1", approvalId, key: key2, draft: copy4(v.d.reference), bindingDigest: v.d.digest, sourceFrame: c.sourceFrame, authorActorId: c.authorActorId, approverActorId: c.actorId, decision: "\u6309\u65B0\u72EC\u7ACB\u5B9E\u9645\u4EA4\u63A5\u539F\u4EF6\u548C\u91CF\u6D4B\uFF0C\u4F9B\u5E94\u5546\u4F4D\u7F6E\u91C7\u8D2D\u5B9E\u6536/credit/\u5E93\u5B58\u4E00\u6B21\uFF1B\u65B0\u6599hold\u4E0D\u6388\u52A0\u5DE5" }, reference = b.ports.issue("direct_actual_approval", body), a = { owner: token, token: tokenA, key: key2, approvalId, draftId: v.d.reference.id, digest: v.d.digest, reference };
  approvals.set(tokenA, a);
  b.approval = a;
  return { status: "approved", key: key2, token: tokenA, reference: copy4(reference) };
}
function executeDirectActual(token, approvalToken, { loseReply = false } = {}) {
  const b = books.get(token), c = b?.ports.current(), a = approvals.get(approvalToken);
  if (!b || !permitted(c) || c.role !== "warehouse" || a?.owner !== token) return { status: "unavailable" };
  const old = b.executions.get(a.key);
  if (old) return b.pending?.key === a.key ? { status: "unknown", key: a.key, operation: b.pending.operation } : { status: "committed", ...copy4(old), repeated: true };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u5B9E\u7269\u4EFB\u52A1\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u65B0\u5B9E\u6536\u952E\u3002" };
  const v = current(b);
  if (v.error || b.approval !== a || a.draftId !== v.d.reference.id || a.digest !== v.d.digest) return { status: "stale", message: v.error || "\u5F53\u524D\u539F\u7A3F\u4E0E\u72EC\u7ACB\u6279\u51C6\u5931\u914D" };
  const checkpoint = b.ports.begin();
  try {
    const sourceUsed = b.ports.issue("direct_actual_source", { edition: "subcontract-direct-actual.local.1", sourceFrame: c.sourceFrame, draft: copy4(v.d.reference), approval: copy4(a.reference), binding: copy4(v.binding) }), commandReceiptId = id(), mutation = b.ports.apply(v.business, v.binding, { key: a.key, approvalId: a.approvalId, approvalReference: copy4(a.reference), commandReceiptId });
    if (!mutation || mutation.status !== "applied") {
      b.ports.rollback(checkpoint);
      return { status: "blocked", message: mutation?.message || "\u5F53\u524D\u65B0\u91C7\u8D2D\u4EA4\u63A5/\u771F\u5B9E\u76EE\u6807\u6700\u7EC8\u6838\u5BF9\u5931\u8D25" };
    }
    const body = { edition: "subcontract-direct-actual.local.1", key: a.key, commandReceiptId, sourceUsed, approval: copy4(a.reference), business: copy4(v.business), nativeResultCandidate: { schemaVersion: "subcontract-result.design.465.1", outcome: mutation.outcome, sourceUsed: null, ordinaryQualityOutcome: [], committedObjects: mutation.committedObjects, qualityScopeMovementIds: [], secondEffect: false }, actualLocalLedgerMutation: mutation.ledgerMutation, nativeAdmission: false, nativeLimits: ["\u4EC5\u79C1\u6709\u5408\u6210\u8D26\u672C\u53CA\u672C\u5730\u72EC\u7ACB\u590D\u6838\uFF1B\u539FsourceUsed/161-compatible\u6B63\u5F0Fproducer\u53CA\u6CBB\u7406\u672A\u9A8C", "\u5408\u6210\u539F\u4E8B\u4EF6/\u6587\u4EF6/\u653F\u7B56\u548CLOCAL source digest\u4E0D\u5192\u6B63\u5F0F\u4E0A\u4F20\u3001\u540E\u7AEFcanonical\u6216\u52A0\u5DE5\u8BB8\u53EF"] }, reference = b.ports.issue("direct_actual_result", body), entry = { key: a.key, reference, commandReceiptId, eventDocumentId: c.facts.receipt.reference.id };
    b.ports.commit(checkpoint);
    b.executions.set(a.key, entry);
    b.results.push(entry);
    if (loseReply) {
      const operation = Object.freeze({});
      queries.set(operation, { owner: token, key: a.key });
      b.pending = { key: a.key, operation };
      return { status: "unknown", key: a.key, operation };
    }
    return { status: "committed", ...copy4(entry), repeated: false };
  } catch (error) {
    b.ports.rollback(checkpoint);
    return { status: "failed", key: a.key, message: "\u5DF2\u56DE\u6EDA\u65B0\u5B9E\u6536/\u5E93\u5B58/\u6765\u6E90/\u91C7\u8D2D\u7D2F\u8BA1/\u8BA2\u5355/\u4E8B\u4EF6\u548C\u539F\u4EF6\uFF0C\u4FDD\u539F\u6279\u51C6\u4E0E\u539F\u952E\u91CD\u8BD5" };
  }
}
function queryDirectActual(token, operation) {
  const b = books.get(token), c = b?.ports.current(), q = queries.get(operation);
  if (!b || !permitted(c) || c.role !== "warehouse" || q?.owner !== token || b.pending?.operation !== operation || b.pending.key !== q.key) return { status: "unavailable" };
  const r = b.executions.get(q.key);
  if (!r) return { status: "unavailable" };
  b.pending = null;
  queries.delete(operation);
  return { status: "recovered", ...copy4(r) };
}
var directActualPending = (token) => Boolean(books.get(token)?.pending);
var directActualResultReadable = (token, key2) => Boolean(books.get(token) && books.get(token).pending?.key !== key2);
function directActualTaskView(token) {
  const b = books.get(token), c = b?.ports.current();
  if (!b || !permitted(c)) return { state: "unavailable", source: null, drafts: [], approval: null, results: [], pending: null };
  const v = b.approval ? current(b) : null;
  return { state: "readable", source: copy4(c), drafts: b.drafts.map((d) => ({ version: d.version, reference: copy4(d.reference), eventDocumentId: d.body.input.eventDocumentId })), approval: b.approval ? { key: b.approval.key, reference: copy4(b.approval.reference), stale: Boolean(v.error) || v.d?.reference.id !== b.approval.draftId || v.d?.digest !== b.approval.digest } : null, results: b.results.filter((r) => r.key !== b.pending?.key).map(copy4), pending: b.pending ? { key: b.pending.key } : null, otherPending: Boolean(c.otherPending), nativeAdmission: false };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectActualDomain.js
var books2 = /* @__PURE__ */ new WeakMap();
var id2 = () => crypto.randomUUID();
var copy5 = (x) => structuredClone(x);
var cas3 = (row, column = "row_version") => row ? { id: row.id, expectedVersion: row[column] } : null;
function openDirectActualDomain(ports, seed) {
  const token = Object.freeze({}), recognitionPolicyId = id2(), millimeterUomId = id2(), d = { ports, seed: copy5(seed), sources: [], selectedId: null, withdrawn: /* @__PURE__ */ new Set(), holdHidden: /* @__PURE__ */ new Set(), rows: [], registeredEvents: [], receipts: [], catalog: { parents: /* @__PURE__ */ new Map(), children: /* @__PURE__ */ new Map(), availability: /* @__PURE__ */ new Map(), groups: /* @__PURE__ */ new Map(), recognized: /* @__PURE__ */ new Map(), holds: /* @__PURE__ */ new Map(), identities: /* @__PURE__ */ new Set() }, policy: { id: id2(), version: "2", allowNewReceipt: true, allowProcessing: false, outputQuality: "hold", scope: "\u672C\u79C1\u6709\u5177\u540D\u91C7\u8D2D\u5B9E\u4EA4\u53CA\u72EC\u7ACB\u672C\u5730\u8BA4\u53EF\uFF1B\u5F53\u524D\u5B8C\u6574target\u548C\u9884\u7EA6\u6765\u6E90\u91CD\u6838\uFF0C\u4E0D\u6388\u6B63\u5F0F\u4E0A\u4F20/\u8D28\u91CF\u653E\u884C/\u52A0\u5DE5" }, qualityScopeRevisionId: id2(), millimeterUomId };
  const lot = (dimensionMode) => ({ id: id2(), uomId: seed.uomId, dimensionMode, itemId: id2(), specRevisionId: seed.specRevisionId });
  const lotA = lot("group_managed"), lotB = lot("group_managed"), lotC = lot("native_only");
  const purchase = (orderedNative, priorNative) => {
    const identity = { id: id2(), expectedVersion: "9007199254741031" };
    return { identity, supplierId: seed.purchaseSupplierId, uomId: seed.uomId, orderedNative, priorBindings: priorNative === "0" ? [] : [{ id: id2(), receiptId: id2(), receiptLineId: id2(), purchaseOrderLineId: identity.id, quantity: priorNative, uomId: seed.uomId }] };
  };
  const poA = purchase("100", "80"), poA6 = purchase("6", "0"), poB = purchase("8", "0"), poC = purchase("6", "0");
  function add({ label, lot: lot2, purchase: purchase2, quantity: quantity2, pieces, length, key: key2, delivery, line, existingGroup = null }) {
    const measurementBody = { edition: "direct-actual-measurement.local.1", lotId: lot2.id, uomId: seed.uomId, nativeQuantity: quantity2, pieceCount: pieces, lengthMm: length, lengthUomId: millimeterUomId, recognitionPolicyRevisionId: recognitionPolicyId, scope: "\u672C\u4EFD\u72EC\u7ACB\u539F\u4EA4\u63A5\u5177\u540D\u4ED3\u50A8\u5B9E\u79F0/\u6839\u6570/\u957F\u5EA6\uFF1B\u5E76\u975E\u6309piece\u6BD4\u4F8B\u63A8native\uFF0C\u4E0D\u5192\u6B63\u5F0Finspection" };
    const measurementReference = lot2.dimensionMode === "group_managed" ? ports.issue("direct_actual_measurement", measurementBody) : null;
    const measurement = measurementReference ? { id: measurementReference.id, digest: measurementReference.contentDigest, lotId: lot2.id, uomId: seed.uomId, nativeQuantity: quantity2, pieceCount: pieces, lengthMm: length, recognitionPolicyRevisionId: recognitionPolicyId } : null;
    const dimension = lot2.dimensionMode === "native_only" ? { dimensionMode: "native_only" } : { dimensionMode: "group_managed", clientTargetKey: "target-" + key2, nativeQuantity: quantity2, pieceCount: pieces, groupChoice: existingGroup ? { kind: "existing_group", group: { id: existingGroup.id, sourceEvidenceDigest: existingGroup.source_evidence_digest } } : { kind: "new_measured_group", clientGroupKey: "measured-" + key2, lengthMm: length, measurementEvidence: { documentRevisionId: measurementReference.id, contentDigest: measurementReference.contentDigest }, recognitionPolicyRevisionId: recognitionPolicyId } };
    const event = { schemaVersion: "direct-actual-receipt-observation.local.1", tenantId: seed.tenantId, supplierId: seed.supplierId, purchaseSupplierId: purchase2.supplierId, purchaseOrderLineId: purchase2.identity.id, externalLocationId: seed.vendorLocation.id, lotId: lot2.id, uomId: seed.uomId, originNamespace: "LOCAL-NEW-PURCHASE", originEventKey: key2, sourceDeliveryKey: delivery, sourceLineKey: line, handoverAt: "2026-10-28T17:00:00.123456+08:00", nativeQuantity: quantity2, dimension };
    const reference = ports.issue("direct_actual_receipt_evidence", event);
    d.sources.push({ label, lot: copy5(lot2), purchase: copy5(purchase2), event, receipt: { reference, bytes: ports.documentBytes(reference), nativeUploadAdmission: false }, measurementReference, measurement });
  }
  add({ label: "A\u539F\u4EA4\u63A520kg \xB7 2000mm\u72EC\u7ACB\u91CF\u6D4B", lot: lotA, purchase: poA, quantity: "20.000000", pieces: "10", length: "2000.000000", key: "ACTUAL-HANDOVER-20", delivery: "NEW-DELIVERY-20", line: "NEW-L1" });
  add({ label: "A\u53E6\u4EFD\u4EA4\u63A56kg \xB7 2500mm\u72EC\u7ACB\u91CF\u6D4B", lot: lotA, purchase: poA6, quantity: "6.000000", pieces: "2", length: "2500.000000", key: "ACTUAL-HANDOVER-A6", delivery: "NEW-DELIVERY-A6", line: "NEW-A6-L1" });
  const baselineNow = "2026-10-24T10:00:00.123456+08:00", groupId = id2(), parentId = id2(), childId = id2(), oldCreditId = id2(), oldAllocationId = id2(), historicalApprovalId = id2(), historicalReceiptId = id2();
  const priorMeasurement = ports.issue("direct_actual_measurement", { edition: "direct-actual-measurement.local.1", lotId: lotB.id, uomId: seed.uomId, nativeQuantity: "8", pieceCount: "4", lengthMm: "2000", lengthUomId: millimeterUomId, recognitionPolicyRevisionId: recognitionPolicyId, scope: "\u672C\u79C1\u6709\u539F\u5728\u591640kg\u4E2D\u76848kg/4\u6839\u65E2\u6709\u8BA4\u53EF\u539F\u4EF6\uFF1B\u975E\u672C\u8F6E\u65B0\u589E\u5E93\u5B58\u6216\u65B0\u6279\u51C6" });
  const evidence = { scope: "historical-private-group-attestation", measurementReference: priorMeasurement, baselineDispatchLineId: seed.baselineDispatchLineId, native: "8", pieces: "4", lengthMm: "2000" };
  const group = { id: groupId, tenant_id: seed.tenantId, created_at: baselineNow, created_by: seed.historicalActorId, lot_id: lotB.id, group_no: "LOCAL-EXISTING-B8", length_mm: "2000", source_kind: "approved_attestation", recognition_policy_revision_id: recognitionPolicyId, source_report_line_id: null, source_report_line_created_at: null, source_inspection_id: null, source_result_set_revision_id: null, source_measurement_id: null, source_document_revision_id: priorMeasurement.id, approval_id: historicalApprovalId, source_numeric_value: "2000", source_uom_id: millimeterUomId, conversion_id: null, conversion_observed_version: null, conversion_factor: null, source_evidence_body: evidence, source_evidence_digest: directLocalDigest(evidence), receipt_id: historicalReceiptId };
  const parent = { id: parentId, tenant_id: seed.tenantId, created_at: baselineNow, updated_at: baselineNow, row_version: "9007199254741041", location_id: seed.vendorLocation.id, lot_id: lotB.id, owner_partner_id: null, operation_type_id: null, stock_status: "hold", uom_id: seed.uomId, quantity: "8", piece_count: "4", weight_kg: "8", last_txn_line_id: oldCreditId, legal_entity_id: seed.legalEntityId };
  const child = { id: childId, tenant_id: seed.tenantId, created_at: baselineNow, created_by: seed.historicalActorId, parent_balance_id: parentId, lot_id: lotB.id, dimension_group_id: groupId, piece_count: "4", lifecycle_version: "9007199254741043", last_allocation_id: oldAllocationId };
  for (const value of [groupId, parentId, childId, oldCreditId, oldAllocationId, historicalApprovalId, historicalReceiptId]) d.catalog.identities.add(value);
  d.catalog.parents.set(lotB.id, parent);
  d.catalog.children.set(parentId + ":" + groupId, child);
  d.catalog.groups.set(groupId, group);
  d.catalog.holds.set(childId, []);
  add({ label: "B\u72EC\u7ACB\u4EA4\u63A54kg\u4E4B\u4E00 \xB7 \u539F\u7FA4\u7EC4\u539F\u4EF6", lot: lotB, purchase: poB, quantity: "4.000000", pieces: "2", length: "2000.000000", key: "ACTUAL-HANDOVER-B4-1", delivery: "NEW-DELIVERY-B8", line: "NEW-B-L1", existingGroup: group });
  add({ label: "B\u72EC\u7ACB\u4EA4\u63A54kg\u4E4B\u4E8C \xB7 \u539F\u7FA4\u7EC4\u53E6\u4EFD\u539F\u4EF6", lot: lotB, purchase: poB, quantity: "4.000000", pieces: "2", length: "2000.000000", key: "ACTUAL-HANDOVER-B4-2", delivery: "NEW-DELIVERY-B8", line: "NEW-B-L2", existingGroup: group });
  add({ label: "C\u72EC\u7ACB\u4EA4\u63A53kg\u4E4B\u4E00 \xB7 \u539F\u751F\u91CF\u539F\u4EF6", lot: lotC, purchase: poC, quantity: "3.000000", pieces: null, length: null, key: "ACTUAL-HANDOVER-C3-1", delivery: "NEW-DELIVERY-C6", line: "NEW-C-L1" });
  add({ label: "C\u72EC\u7ACB\u4EA4\u63A53kg\u4E4B\u4E8C \xB7 \u539F\u751F\u91CF\u53E6\u4EFD\u539F\u4EF6", lot: lotC, purchase: poC, quantity: "3.000000", pieces: null, length: null, key: "ACTUAL-HANDOVER-C3-2", delivery: "NEW-DELIVERY-C6", line: "NEW-C-L2" });
  const lotD = lot("group_managed");
  function addMulti({ label, lot: lot2, purchase: purchase2, key: key2, delivery, line, parts }) {
    const observed = parts.map((part, index) => {
      const measurementBody = { edition: "direct-actual-measurement.local.1", lotId: lot2.id, uomId: seed.uomId, nativeQuantity: part.quantity, pieceCount: part.pieces, lengthMm: part.length, lengthUomId: millimeterUomId, recognitionPolicyRevisionId: recognitionPolicyId, scope: "\u540C\u4E00\u5B8C\u6574\u539F\u4EA4\u63A5\u7684\u7B2C" + (index + 1) + "\u4E2A\u72EC\u7ACB\u4ED3\u50A8\u91CF\u6D4B\u5206\u91CF\uFF1B\u4E0D\u662F\u62C6\u6210\u591A\u4E2A\u5B9E\u6536\u4E8B\u4EF6" };
      const measurementReference = ports.issue("direct_actual_measurement", measurementBody), measurement = { id: measurementReference.id, digest: measurementReference.contentDigest, lotId: lot2.id, uomId: seed.uomId, nativeQuantity: part.quantity, pieceCount: part.pieces, lengthMm: part.length, recognitionPolicyRevisionId: recognitionPolicyId };
      const dimension = { clientTargetKey: "target-" + key2 + "-" + index, nativeQuantity: part.quantity, pieceCount: part.pieces, groupChoice: part.existingGroup ? { kind: "existing_group", group: { id: part.existingGroup.id, sourceEvidenceDigest: part.existingGroup.source_evidence_digest } } : { kind: "new_measured_group", clientGroupKey: "measured-" + key2 + "-" + index, lengthMm: part.length, measurementEvidence: { documentRevisionId: measurementReference.id, contentDigest: measurementReference.contentDigest }, recognitionPolicyRevisionId: recognitionPolicyId } };
      return { dimension, measurement, measurementReference };
    });
    const quantity2 = display(parts.reduce((n, x) => n + decimal(x.quantity), 0n)), event = { schemaVersion: "direct-actual-receipt-observation.local.2", tenantId: seed.tenantId, supplierId: seed.supplierId, purchaseSupplierId: purchase2.supplierId, purchaseOrderLineId: purchase2.identity.id, externalLocationId: seed.vendorLocation.id, lotId: lot2.id, uomId: seed.uomId, originNamespace: "LOCAL-NEW-PURCHASE", originEventKey: key2, sourceDeliveryKey: delivery, sourceLineKey: line, handoverAt: "2026-10-28T18:00:00.123456+08:00", nativeQuantity: quantity2, dimension: { dimensionMode: "group_managed", groupTargets: observed.map((x) => copy5(x.dimension)) } };
    const reference = ports.issue("direct_actual_receipt_evidence", event);
    d.sources.push({ label, lot: copy5(lot2), purchase: copy5(purchase2), event, receipt: { reference, bytes: ports.documentBytes(reference), nativeUploadAdmission: false }, parts: observed, measurementReference: null, measurement: null });
  }
  addMulti({ label: "D\u5355\u539F\u4EF626kg \xB7 \u4E24\u4E2A\u72EC\u7ACB\u65B0\u91CF\u6D4B\u7FA4\u7EC4", lot: lotD, purchase: purchase("26", "0"), key: "ACTUAL-HANDOVER-D26", delivery: "NEW-DELIVERY-D26", line: "NEW-D-L1", parts: [{ quantity: "20.000000", pieces: "10", length: "2000.000000" }, { quantity: "6.000000", pieces: "2", length: "2500.000000" }] });
  addMulti({ label: "B\u5355\u539F\u4EF614kg \xB7 \u539F\u7FA4\u7EC44kg\u4E0E\u65B0\u91CF\u6D4B10kg", lot: lotB, purchase: purchase("14", "0"), key: "ACTUAL-HANDOVER-B14", delivery: "NEW-DELIVERY-B14", line: "NEW-B14-L1", parts: [{ quantity: "4.000000", pieces: "2", length: "2000.000000", existingGroup: group }, { quantity: "10.000000", pieces: "5", length: "3000.000000" }] });
  for (const source of d.sources) for (const row of source.purchase.priorBindings) for (const value of [row.id, row.receiptId, row.receiptLineId]) d.catalog.identities.add(value);
  d.selectedId = d.sources[0].receipt.reference.id;
  d.sourceReference = ports.observe("direct_actual_purchase_and_complete_absence", { sources: d.sources.map((x) => ({ label: x.label, lot: x.lot, purchase: x.purchase, physicalReceiptReference: x.receipt.reference, measurementReference: x.measurementReference, parts: x.parts?.map((p) => ({ clientTargetKey: p.dimension.clientTargetKey, measurementReference: p.measurementReference })) ?? null })), baselineSubset: { baselineDispatchLineId: seed.baselineDispatchLineId, native: "8", pieces: "4", parent, child, group, availability: null, holds: [], holdSetCoverage: "complete", meaning: "\u5305\u542B\u4E8E\u539F\u5728\u591640\uFF0C\u4E0D\u518D\u52A0\u5165\u671F\u521D73\uFF1B\u672Cchild\u786E\u65E0availability\uFF0C\u5B8C\u6574\u5F53\u524D\u9884\u7EA6\u6765\u6E90\u4E3A\u7A7A" }, meaning: "\u516B\u4EFD\u70B9\u51FB\u524D\u5DF2\u5B58\u5728\u7684\u72EC\u7ACB\u539F\u4EA4\u63A5\uFF08\u4E24\u4EFD\u5404\u5305\u542B\u591A\u7FA4\u7EC4\uFF09\uFF1B\u76EE\u6807pattern\u7531\u5F53\u524D\u5B9E\u7269\u8D26\u67E5\u5F97\uFF0C\u4E0D\u7531\u9009\u9879\u6307\u5B9A" });
  d.policyReference = ports.observe("direct_actual_hold_receipt_policy", { policy: copy5(d.policy), qualityScopeRevisionId: d.qualityScopeRevisionId, recognition: "\u72EC\u7ACB\u672C\u5730reviewer\u8BA4\u53EF\u672C\u4EF6\u91CF\u6D4B\uFF1B\u65E2\u6709group\u6CBF\u539F\u8BA4\u53EF\uFF1B\u5747\u4E0D\u5192\u6B63\u5F0FIAM/\u8D28\u91CFrelease", newQualityScopeOriginCount: 0 });
  d.taskOwner = openDirectActualTask({ current: () => current2(d), issue: ports.issue, begin: () => ({ main: ports.snapshot(), rows: copy5(d.rows), registeredEvents: copy5(d.registeredEvents), catalog: copy5(d.catalog), receipts: copy5(d.receipts) }), rollback: (s) => {
    ports.rollback(s.main);
    d.rows = s.rows;
    d.registeredEvents = s.registeredEvents;
    d.catalog = s.catalog;
    d.receipts = s.receipts;
  }, commit: () => true, apply: (business, binding, authority) => apply(d, business, binding, authority) });
  books2.set(token, d);
  return token;
}
function selected(d) {
  return d.sources.find((x) => x.receipt.reference.id === d.selectedId);
}
function target(d, c, e, choice = e.event.dimension.groupChoice) {
  const parent = d.catalog.parents.get(e.lot.id) ?? null, groupId = choice?.kind === "existing_group" ? choice.group.id : d.catalog.recognized.get(e.receipt.reference.id + ":" + choice?.clientGroupKey), group = groupId ? d.catalog.groups.get(groupId) : null, child = parent && groupId ? d.catalog.children.get(parent.id + ":" + groupId) ?? null : null, availability = child ? d.catalog.availability.get(child.id) ?? null : null;
  return { coverage: "complete", locationId: c.vendorLocation.id, lotId: e.lot.id, uomId: c.uomId, ownerPartnerId: c.ownerPartnerId, custodyPartnerId: c.supplierId, quality: "hold", bucketIdentityDigest: directLocalDigest(["LOCAL-direct-actual-vendor-bucket", c.vendorLocation.id, e.lot.id, c.uomId, c.ownerPartnerId, c.supplierId, "hold"]), parent: cas3(parent), child: cas3(child, "lifecycle_version"), availability: cas3(availability, "lifecycle_version"), dimensionGroupId: groupId ?? null, parentRecord: parent ? { id: parent.id, expectedVersion: parent.row_version, locationId: parent.location_id, lotId: parent.lot_id, uomId: parent.uom_id, ownerPartnerId: c.ownerPartnerId, custodyPartnerId: c.supplierId, quality: parent.stock_status, quantity: parent.quantity, pieceCount: parent.piece_count } : null, childRecord: child ? { id: child.id, expectedVersion: child.lifecycle_version, parentBalanceId: child.parent_balance_id, lotId: child.lot_id, dimensionGroupId: child.dimension_group_id, pieceCount: child.piece_count } : null, availabilityRecord: availability ? { id: availability.id, expectedVersion: availability.lifecycle_version, dimensionBalanceId: availability.dimension_balance_id, reservedPieceCount: availability.reserved_piece_count, completeness: availability.completeness, lastResolutionId: availability.last_resolution_id, lastAvailabilityResolutionId: availability.last_availability_resolution_id } : null, group: group ? copy5(group) : null, holdSetCoverage: !child || d.catalog.holds.has(child.id) && !d.holdHidden.has(child.id) ? "complete" : "incomplete", reservationHolds: child && !d.holdHidden.has(child.id) ? copy5(d.catalog.holds.get(child.id) ?? null) : child ? null : [] };
}
function planningSource(d, c = d.ports.current()) {
  const first = d.sources[0], basis = first.purchase.priorBindings.concat(d.receipts.filter((x) => x.purchaseOrderLineId === first.purchase.identity.id)), received = basis.reduce((n, x) => n + decimal(x.quantity), 0n), event = first.event;
  return { componentId: d.seed.planningComponentId, purchaseOrderLineId: first.purchase.identity.id, physicalReceiptReference: copy5(first.receipt.reference), origin: { namespace: event.originNamespace, eventKey: event.originEventKey, lineKey: event.sourceLineKey }, nativeQuantity: event.nativeQuantity, currentReadState: d.withdrawn.has(first.receipt.reference.id) ? "withdrawn" : "ready", availableNative: display(decimal(first.purchase.orderedNative) - received), eventUsed: [...c.otherRegisteredEvents, ...d.registeredEvents].some((x) => x.tenantId === event.tenantId && x.supplierId === event.supplierId && x.originNamespace === event.originNamespace && x.originEventKey === event.originEventKey), meaning: "LOCAL\u521D\u59CB\u6570\u91CF\u8BD5\u7B97\u7EC4\u4EF6\u5230\u5177\u540DA20\u91C7\u8D2D\u884C/\u539F\u4EF6/\u539F\u4E8B\u4EF6\u7684\u663E\u5F0Falias\uFF0C\u4E0D\u662Freceipt_source_binding\u5B9E\u4F53\u6216\u6267\u884C\u51C6\u5165" };
}
function current2(d) {
  const c = d.ports.current(), e = selected(d), basis = e.purchase.priorBindings.concat(d.receipts.filter((x) => x.purchaseOrderLineId === e.purchase.identity.id)), received = basis.reduce((n, x) => n + decimal(x.quantity), 0n), targetParts = e.parts?.map((part) => {
    const t2 = target(d, c, e, part.dimension.groupChoice);
    return { clientTargetKey: part.dimension.clientTargetKey, target: t2, group: t2.group ? { id: t2.group.id, lotId: t2.group.lot_id, sourceEvidenceDigest: t2.group.source_evidence_digest } : null, measurement: copy5(part.measurement), measurementReference: copy5(part.measurementReference), measurementBytes: d.ports.documentBytes(part.measurementReference) };
  }), t = targetParts ? targetParts[0].target : target(d, c, e);
  const facts = { tenantId: c.tenantId, supplierId: c.supplierId, ownerPartnerId: c.ownerPartnerId, uomId: c.uomId, lotId: e.lot.id, lot: copy5(e.lot), purchase: { identity: copy5(e.purchase.identity), supplierId: e.purchase.supplierId, uomId: e.purchase.uomId, orderedNative: e.purchase.orderedNative, receivedNative: display(received) }, purchaseReceiptBasis: copy5(basis), order: { identity: copy5(c.order), remainingNative: c.orderRemaining }, location: { id: c.vendorLocation.id, kind: "supplier", custodyPartnerId: c.supplierId, ownershipPartnerId: c.ownerPartnerId }, agreement: copy5(c.agreement), policy: copy5(d.policy), qualityScopeRevisionId: d.qualityScopeRevisionId, target: t, ...targetParts ? { targetParts } : {}, group: t.group ? { id: t.group.id, lotId: t.group.lot_id, sourceEvidenceDigest: t.group.source_evidence_digest } : null, measurement: copy5(e.measurement), measurementReference: copy5(e.measurementReference), receipt: { ...copy5(e.receipt), currentReadState: d.withdrawn.has(e.receipt.reference.id) ? "withdrawn" : "ready" }, registeredEvents: copy5([...c.otherRegisteredEvents, ...d.registeredEvents]), stock: { warehouseNative: c.stock.warehousePhysical, allVendorNative: c.stock.allVendorNative, orderVendorNative: c.stock.orderVendorNative, responsibilityNative: c.stock.responsibilityNative } };
  return { ...c, facts, planningSource: planningSource(d, c), catalogState: { parents: [...d.catalog.parents.values()].map(copy5), children: [...d.catalog.children.values()].map(copy5), availability: [...d.catalog.availability.values()].map(copy5), groups: [...d.catalog.groups.values()].map(copy5), holds: [...d.catalog.holds].map(copy5), recognized: [...d.catalog.recognized].map(copy5), identities: [...d.catalog.identities].sort() }, sourceReference: copy5(d.sourceReference), policyReference: copy5(d.policyReference), measurementReference: copy5(e.measurementReference), millimeterUomId: d.millimeterUomId, activeEvent: { label: e.label, id: e.receipt.reference.id, currentReadState: d.withdrawn.has(e.receipt.reference.id) ? "withdrawn" : "ready", nativeQuantity: e.event.nativeQuantity, pieceCount: e.parts ? String(e.parts.reduce((n, p) => n + BigInt(p.dimension.pieceCount), 0n)) : e.event.dimension.pieceCount ?? null, lengthMm: e.measurement?.lengthMm ?? null, groupCount: e.parts?.length ?? (e.lot.dimensionMode === "group_managed" ? 1 : 0), groupSummaries: e.parts?.map((p) => ({ clientTargetKey: p.dimension.clientTargetKey, nativeQuantity: p.dimension.nativeQuantity, pieceCount: p.dimension.pieceCount, lengthMm: p.measurement.lengthMm, kind: p.dimension.groupChoice.kind })) ?? null }, eventCatalog: d.sources.map((x) => ({ id: x.receipt.reference.id, label: x.label, currentReadState: d.withdrawn.has(x.receipt.reference.id) ? "withdrawn" : "ready", used: d.registeredEvents.some((r) => r.originEventKey === x.event.originEventKey) })), receipts: copy5(d.receipts) };
}
function sourceObservation(d, fn) {
  const saved = { main: d.ports.snapshot(), catalog: copy5(d.catalog), selectedId: d.selectedId, withdrawn: new Set(d.withdrawn), holdHidden: new Set(d.holdHidden) };
  try {
    fn();
    return { status: "observed" };
  } catch {
    d.ports.rollback(saved.main);
    d.catalog = saved.catalog;
    d.selectedId = saved.selectedId;
    d.withdrawn = saved.withdrawn;
    d.holdHidden = saved.holdHidden;
    return { status: "failed", message: "\u6765\u6E90\u89C2\u5BDF\u672A\u5B8C\u6210\u5DF2\u5B8C\u6574\u56DE\u6EDA\uFF0C\u539F\u8F93\u5165\u548C\u6765\u6E90\u4FDD\u6301" };
  }
}
function selectDirectActualDomainEvent(token, referenceId) {
  const d = books2.get(token), c = d ? current2(d) : null;
  if (!d || !c.readable || c.condition !== "ready" || c.role !== "coordinator" || c.otherPending || directActualPending(d.taskOwner) || !d.sources.some((x) => x.receipt.reference.id === referenceId)) return { status: "unavailable" };
  if (d.selectedId !== referenceId) {
    const observed = sourceObservation(d, () => {
      d.selectedId = referenceId;
      d.ports.sourceChanged("explicit_actual_receipt_selection", { referenceId });
    });
    if (observed.status === "failed") return observed;
  }
  return { status: "selected", input: makeDirectActualInput(d.taskOwner) };
}
function apply(d, business, binding, a) {
  const c = current2(d), prepared = inspectDirectActualSource(c.facts, { businessDate: business.request.businessDate, reason: business.request.reason });
  if (prepared.state !== "prepared" || directLocalDigest(prepared.business) !== directLocalDigest(business) || binding.sourceFrame !== c.sourceFrame || directLocalDigest(binding.originals) !== directLocalDigest(c.facts)) return { status: "blocked", message: prepared.errors.join("\uFF1B") || "\u5F53\u524D\u91C7\u8D2D/\u539F\u4EA4\u63A5/\u539F\u76EE\u6807\u6216\u5B8C\u6574B\u5DF2\u53D8" };
  const before = copy5(c.facts.stock), posted = postDirectActualRows({ c, business, binding, authority: a, catalog: d.catalog }), rows = posted.rows, p = business.request.payload, outcome = posted.outcome, handoverId = outcome.handoverId, dispatchLineId = outcome.dispatchLineId, h = rows.find((x) => x.objectType === "subcontract_direct_handover").row;
  d.rows.push(...copy5(rows));
  d.receipts.push({ id: h.receipt_source_binding_id, receiptId: h.goods_receipt_id, receiptLineId: outcome.actualGoodsReceiptLineId, purchaseOrderLineId: p.purchaseOrderLine.id, quantity: p.quantity.value, uomId: c.uomId });
  d.registeredEvents.push({ tenantId: c.tenantId, supplierId: c.supplierId, originNamespace: p.originNamespace, originEventKey: p.originEventKey, orderId: c.order.id, handoverId });
  d.ports.appendActual({ dispatchId: h.dispatch_id, dispatchLineId, handoverId, quantity: p.quantity.value, lotId: p.lotId, inventoryTxnId: outcome.inventoryTxnId, credit: copy5(outcome.actualCreditLine), sourceBindingId: h.receipt_source_binding_id, planningSource: planningSource(d, c) });
  const after = current2(d), committed = rows.map(({ objectType, row }) => {
    const column = ["goods_receipt", "goods_receipt_line", "inventory_balance", "subcontract_dispatch"].includes(objectType) ? "row_version" : ["inventory_dimension_balance", "inventory_dimension_availability_state"].includes(objectType) ? "lifecycle_version" : null;
    return { objectType, objectKey: { tenant_id: c.tenantId, id: row.id, ...objectType === "inventory_txn_line_data" ? { created_at: row.created_at } : {} }, versionKind: column ? "physical_column" : "no_independent_version", ...column ? { version: row[column], versionColumn: column } : {} };
  });
  committed.push({ objectType: "subcontract_order", objectKey: { tenant_id: c.tenantId, id: after.order.id }, versionKind: "physical_column", version: after.order.expectedVersion, versionColumn: "row_version" });
  return { status: "applied", outcome, committedObjects: committed, ledgerMutation: { kind: "direct_actual_vendor_purchase_receipt", rows: copy5(rows), before, after: copy5(after.facts.stock), targetBefore: posted.beforeTarget, targetAfter: posted.afterTarget, ...posted.beforeTargets ? { targetsBefore: posted.beforeTargets, targetsAfter: posted.afterTargets } : {}, purchaseReceiptBefore: c.facts.purchase.receivedNative, purchaseReceiptAfter: after.facts.purchase.receivedNative, purchaseReceiptBasisAfter: copy5(after.facts.purchaseReceiptBasis), purchaseOrderCASUnchanged: copy5(after.facts.purchase.identity), qualityState: "hold", newQualityScopeOriginCount: 0, newQualityReleaseCount: 0, newProcessingInputCount: 0, newCompanyWarehouseLineCount: 0, newReceiptCount: 1, newCreditCount: 1, newGroupCount: posted.newGroupCount, actualNative: p.quantity.value, actualPieces: p.handoverStockMode.dimension.dimensionMode === "group_managed" ? String(p.handoverStockMode.dimension.groupTargets.reduce((n, t) => n + BigInt(t.pieceCount), 0n)) : null, localRecognitionAdmission: false, meaning: "\u539F\u4F4D\u4E00\u6B63credit\u540C\u4F9B\u91C7\u8D2D/\u5E93\u5B58/\u6765\u6E90\uFF1B\u76EE\u6807\u539F\u884C\u548C\u771F\u5B9E\u7248\u672C\u63A8\u8FDB\uFF0C\u51BB\u7ED3R\u4E0D\u91CD\u7B97\uFF0C\u65E0scope\u653E\u884C\u6216\u5382\u5185\u865A\u62DF\u817F" } };
}
var directActualDomainEvents = (token) => copy5(books2.get(token)?.registeredEvents ?? []);
var directActualDomainPending = (token) => Boolean(books2.get(token) && directActualPending(books2.get(token).taskOwner));
var directActualDomainResultReadable = (token, key2) => Boolean(books2.get(token) && directActualResultReadable(books2.get(token).taskOwner, key2));
var directActualDomainView = (token) => books2.has(token) ? directActualTaskView(books2.get(token).taskOwner) : { state: "unavailable", source: null, drafts: [], results: [], pending: null };
var makeDirectActualDomainInput = (token) => books2.has(token) ? makeDirectActualInput(books2.get(token).taskOwner) : null;
var saveDirectActualDomainDraft = (token, input) => books2.has(token) ? saveDirectActualDraft(books2.get(token).taskOwner, input) : { status: "unavailable" };
var approveDirectActualDomain = (token) => books2.has(token) ? approveDirectActual(books2.get(token).taskOwner) : { status: "unavailable" };
var executeDirectActualDomain = (token, a, options) => books2.has(token) ? executeDirectActual(books2.get(token).taskOwner, a, options) : { status: "unavailable" };
var queryDirectActualDomain = (token, operation) => books2.has(token) ? queryDirectActual(books2.get(token).taskOwner, operation) : { status: "unavailable" };
function observeDirectActualDomainHold(token) {
  const d = books2.get(token), c = d ? current2(d) : null;
  if (!d || !c.readable || c.condition !== "ready" || c.role !== "coordinator" || c.otherPending || directActualPending(d.taskOwner)) return { status: "unavailable" };
  const t = c.facts.target, child = t.child;
  if (!child || t.availability !== null || t.holdSetCoverage !== "complete") return { status: "blocked", message: "\u672C\u5177\u540D\u89C2\u5BDF\u987B\u5F53\u524D\u771F\u5B9E\u65E2\u6709child\u3001availability\u7F3A\u884C\u53CA\u5B8C\u6574\u9884\u7EA6\u6765\u6E90" };
  const holds = d.catalog.holds.get(child.id);
  if (!Array.isArray(holds) || holds.length) return { status: "blocked", message: "\u539F\u9884\u7EA6\u5DF2\u5B58\u5728\uFF0C\u4E0D\u80FD\u91CD\u590D\u65B0\u589E\u8BE5\u5916\u90E8\u89C2\u5BDF" };
  return sourceObservation(d, () => {
    const observation = { id: id2(), ownerOrderId: id2(), remainingPieces: "2", kind: "actual_other_order_reservation_observation" };
    d.catalog.holds.set(child.id, [observation]);
    d.ports.sourceChanged("existing_vendor_child_other_order_reservation_observed", { childId: child.id, observation, meaning: "\u5177\u540DLOCAL\u5916\u90E8\u89C2\u5BDF\uFF0C\u65E2\u67094\u6839\u4E2D\u4ED6\u53552\u6839\u9884\u7EA6\uFF1B\u975E\u672C\u52A8\u4F5C\u91CA\u653E/\u5C65\u884C\uFF0C\u4E0D\u5192native\u9884\u7EA6\u547D\u4EE4" });
  });
}
function setDirectActualDomainHoldRead(token, missing) {
  const d = books2.get(token), c = d ? current2(d) : null;
  if (!d || !c.readable || c.condition !== "ready" || c.role !== "coordinator" || c.otherPending || directActualPending(d.taskOwner) || typeof missing !== "boolean" || !c.facts.target.child) return { status: "unavailable" };
  const childId = c.facts.target.child.id;
  return sourceObservation(d, () => {
    if (missing) d.holdHidden.add(childId);
    else d.holdHidden.delete(childId);
    d.ports.sourceChanged("actual_child_hold_source_read_changed", { childId, coverage: missing ? "incomplete" : "complete", holds: missing ? null : copy5(d.catalog.holds.get(childId)), meaning: "\u53EA\u6539\u53D8\u5F53\u524D\u6765\u6E90\u53EF\u8BFB\u6027\uFF1B\u9884\u7EA6\u5B9E\u9645\u539F\u884C\u4FDD\u6301\uFF0C\u6062\u590D\u540E\u4ECD\u987B\u91CD\u5B58\u7A3F\u548C\u91CD\u65B0\u6838\u51C6" });
  });
}
function setDirectActualDomainReceiptState(token, withdrawn) {
  const d = books2.get(token), c = d ? current2(d) : null;
  if (!d || !c.readable || c.condition !== "ready" || c.role !== "coordinator" || c.otherPending || directActualPending(d.taskOwner) || typeof withdrawn !== "boolean") return { status: "unavailable" };
  return sourceObservation(d, () => {
    if (withdrawn) d.withdrawn.add(d.selectedId);
    else d.withdrawn.delete(d.selectedId);
    d.ports.sourceChanged("actual_named_receipt_admission_state_observed", { reference: copy5(selected(d).receipt.reference), currentReadState: withdrawn ? "withdrawn" : "ready", meaning: "\u53EA\u6539\u53D8\u6B64\u5177\u540D\u539F\u4EF6\u5F53\u524D\u529E\u7406\u8D44\u683C\uFF1B\u5386\u53F2\u539F\u5B57\u8282\u4FDD\u7559\uFF0C\u5176\u5B83\u72EC\u7ACB\u539F\u4EF6\u4E0D\u64A4\u56DE\uFF1B\u6062\u590D\u4ECD\u9700\u65B0\u7A3F\u65B0\u6279\u51C6" });
  });
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectBindingTask.js
var books3 = /* @__PURE__ */ new WeakMap();
var approvals2 = /* @__PURE__ */ new WeakMap();
var queries2 = /* @__PURE__ */ new WeakMap();
var copy6 = (x) => structuredClone(x);
var id3 = () => crypto.randomUUID();
var permitted2 = (c) => c?.readable && c.condition === "ready" && ["coordinator", "reviewer", "warehouse"].includes(c.role);
function openDirectBindingTask(ports) {
  const token = Object.freeze({});
  books3.set(token, { ports, drafts: [], approval: null, results: [], executions: /* @__PURE__ */ new Map(), pending: null });
  return token;
}
function makeDirectBindingInput(token) {
  const b = books3.get(token), c = b?.ports.current();
  return b && !b.pending && permitted2(c) && !c.otherPending && c.role === "coordinator" ? { businessDate: "2026-10-28", reason: "\u4F9D\u636E\u539F\u5B9E\u6536\u548C\u771F\u5B9E\u4EA4\u63A5\u4E8B\u4EF6\uFF0C\u4E00\u6B21\u7ED1\u5B9A\u539Fcredit\u4ECD\u5728\u7684\u5B8C\u657412kg\u4EFD\u989D", eventDocumentId: c.eventReference.id } : null;
}
function compile2(b, input) {
  const c = b.ports.current();
  if (!permitted2(c)) return { error: "\u5F53\u524D\u5B9E\u9645\u6765\u6E90\u3001\u5C97\u4F4D\u6216\u53D1\u884C\u65B9\u4E0D\u53EF\u6838" };
  if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).sort().join(",") !== "businessDate,eventDocumentId,reason" || typeof input.businessDate !== "string" || !isCalendarDate(input.businessDate) || typeof input.reason !== "string" || [...input.reason].length < 1 || [...input.reason].length > 2e3 || input.eventDocumentId !== c.eventReference.id) return { error: "\u7ECF\u8425\u65E5\u3001\u539F\u56E0\u53CA\u672C\u6B21\u56FA\u5B9A\u771F\u5B9E\u539F\u4E8B\u4EF6\u987B\u5B8C\u6574\uFF0C\u4E0D\u63A5caller\u6570\u91CF/\u65B0\u4E8B\u4EF6\u952E" };
  const lineage2 = inspectDirectCreditLineage(c.lineage);
  if (lineage2.state !== "complete") return { error: lineage2.errors.join("\uFF1B") };
  const event = inspectDirectHandoverEvent(c.event, { tenantId: c.tenantId, supplierId: c.supplierId, credit: c.lineage.credit, eligible: lineage2.presence.sourceEligible, registeredEvents: c.registeredEvents, orderRemaining: c.orderRemaining });
  if (event.errors.length) return { error: event.errors.join("\uFF1B") };
  if (!c.capture || c.capture.sourceFrame !== c.sourceFrame) return { error: "\u5148\u660E\u786E\u6838\u5BF9\u5F53\u524D\u539F\u4EFD\u989D\uFF0C\u4E0D\u80FD\u6CBF\u7528\u65E7physical selection/current presence\u539F\u4EF6" };
  if (c.agreement.status !== "published" || c.agreement.supplierId !== c.supplierId || c.agreement.jobKind !== "process" || c.agreement.uomId !== c.lineage.credit.uomId || input.businessDate < c.agreement.validFrom || input.businessDate >= c.agreement.validTo || !c.policy.allowExistingCreditBinding || c.policy.allowNewReceipt || c.policy.allowProcessing) return { error: "\u5F53\u524D\u56FA\u5B9A\u534F\u8BAE\u6216\u660E\u786E\u53EA\u7ED1\u5B9A\u7684\u672C\u5730\u653F\u7B56\u4E0D\u7B26" };
  const e = c.event, f = c.lineage, business = { schemaVersion: "subcontract-business.design.465.1", request: { schemaVersion: "subcontract-business.design.450.1", businessDate: input.businessDate, reason: input.reason, payload: { subcontractOrder: copy6(c.order), purchaseOrderLine: copy6(f.purchaseOrderLine), agreementRevisionId: c.agreement.id, handoverAt: e.observedAt, sourceDeliveryKey: e.sourceDeliveryKey, lotId: f.credit.lotId, quantity: { value: e.nativeQuantity, uomId: f.credit.uomId }, custodyPartnerId: c.supplierId, ownershipPartnerId: c.ownerPartnerId, qualityScopeRevisionId: c.qualityScopeRevisionId, evidenceRevisionIds: [c.file.revisionId], originNamespace: e.originNamespace, originEventKey: e.originEventKey, sourceLineKey: e.sourceLineKey, handoverStockMode: { kind: "bind_existing", goodsReceiptLineId: f.goodsReceiptLine.id, receiptSourceBindingId: f.receiptSourceBinding.id, originalSourceDigest: f.goodsReceiptLine.sourceDigest, originalCreditLine: { id: f.credit.id, createdAt: f.credit.createdAt }, physicalSelection: copy6(c.capture.selectionReference), currentOriginPresenceEvidence: copy6(c.capture.presenceReference) } } }, qualityIntent: { purpose: "prospective", policyRevisionId: c.policy.id, scopeSelections: [], normalSelections: [], historicalFactEvidence: null } };
  const binding = { business, sourceFrame: c.sourceFrame, lineage: copy6(f), lineageReference: copy6(c.capture.lineageReference), event: copy6(e), eventReference: copy6(c.eventReference), capture: copy6(c.capture), registeredEvents: copy6(c.registeredEvents), policy: copy6(c.policy), policyReference: copy6(c.policyReference), ownershipMapping: copy6(c.ownershipMapping), file: copy6(c.file), stockBefore: copy6(c.stock), meaning: "\u672C\u5730\u5B8C\u6574\u539F\u6E90\uFF1B\u4EC5\u65B0\u4EA4\u63A5/\u5F52\u5C5E\uFF0C\u539F\u5B9E\u6536\u548C\u5E93\u5B58\u4E0D\u518D\u65B0\u589E\uFF1B\u6B63\u5F0Fsource\u517C\u5BB9\u53E6\u9A8C" };
  return { c, business, binding };
}
function saveDirectBindingDraft(token, input) {
  const b = books3.get(token), c = b?.ports.current();
  if (!b || !permitted2(c) || c.role !== "coordinator") return { status: "unavailable" };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u53D1\u51FA\u529E\u7406\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u76F4\u4EA4\u952E\u3002" };
  const v = compile2(b, input);
  if (v.error) return { status: "blocked", message: v.error };
  const hash3 = directLocalDigest(v.binding), last = b.drafts.at(-1);
  if (last?.digest === hash3) return { status: "unchanged", version: last.version, reference: copy6(last.reference) };
  const version = String(b.drafts.length + 1), body = { edition: "subcontract-direct-binding.local.1", version, sourceFrame: c.sourceFrame, input: copy6(input), business: v.business, binding: v.binding }, reference = b.ports.issue("direct_draft", body);
  b.drafts.push({ version, body, reference, digest: hash3 });
  return { status: "saved", version, reference: copy6(reference) };
}
function current3(b) {
  const d = b.drafts.at(-1);
  if (!d) return { error: "\u5148\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u76F4\u4EA4\u7ED1\u5B9A\u7A3F" };
  const v = compile2(b, d.body.input);
  return v.error || directLocalDigest(v.binding) !== d.digest ? { error: v.error || "\u539F\u4EFD\u989D\u3001\u4E8B\u4EF6\u6216\u5F53\u524D\u56FA\u5B9A\u7A3F\u5DF2\u53D8" } : { ...v, d };
}
function approveDirectBinding(token) {
  const b = books3.get(token), c = b?.ports.current();
  if (!b || !permitted2(c) || c.role !== "reviewer" || c.actorId === c.authorActorId) return { status: "unavailable" };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u53D1\u51FA\u529E\u7406\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u76F4\u4EA4\u952E\u3002" };
  const v = current3(b);
  if (v.error) return { status: "blocked", message: v.error };
  if (b.approval?.draftId === v.d.reference.id && b.approval.digest === v.d.digest && !b.executions.has(b.approval.key)) return { status: "approved", key: b.approval.key, token: b.approval.token };
  const tokenA = Object.freeze({}), key2 = "Q4-DIRECT-BIND-" + id3(), approvalId = id3(), body = { edition: "subcontract-direct-binding.local.1", approvalId, key: key2, draft: copy6(v.d.reference), bindingDigest: v.d.digest, sourceFrame: c.sourceFrame, authorActorId: c.authorActorId, approverActorId: c.actorId, decision: "\u6309\u539F\u5B9E\u9645\u4E8B\u4EF6\u5B8C\u6574\u4EFD\u989D\u53EA\u767B\u8BB0\u4EA4\u63A5\u5F52\u5C5E\uFF0C\u539F\u91C7\u8D2D\u5B9E\u6536/\u5E93\u5B58/\u8D28\u91CF\u4E0D\u4E8C\u8BB0" }, reference = b.ports.issue("direct_approval", body), a = { owner: token, token: tokenA, key: key2, approvalId, draftId: v.d.reference.id, digest: v.d.digest, reference };
  approvals2.set(tokenA, a);
  b.approval = a;
  return { status: "approved", key: key2, token: tokenA, reference: copy6(reference) };
}
function executeDirectBinding(token, approvalToken, { loseReply = false } = {}) {
  const b = books3.get(token), c = b?.ports.current(), a = approvals2.get(approvalToken);
  if (!b || !permitted2(c) || c.role !== "warehouse" || a?.owner !== token) return { status: "unavailable" };
  const old = b.executions.get(a.key);
  if (old) return b.pending?.key === a.key ? { status: "unknown", key: a.key, operation: b.pending.operation } : { status: "committed", ...copy6(old), repeated: true };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u53D1\u51FA\u529E\u7406\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u76F4\u4EA4\u952E\u3002" };
  const v = current3(b);
  if (v.error || b.approval !== a || a.draftId !== v.d.reference.id || a.digest !== v.d.digest) return { status: "stale", message: v.error || "\u5F53\u524D\u539F\u7A3F\u4E0E\u72EC\u7ACB\u6279\u51C6\u5931\u914D" };
  const checkpoint = b.ports.begin();
  try {
    const sourceUsed = b.ports.issue("direct_source", { edition: "subcontract-direct-binding.local.1", sourceFrame: c.sourceFrame, draft: copy6(v.d.reference), approval: copy6(a.reference), binding: copy6(v.binding) }), commandReceiptId = id3(), mutation = b.ports.apply(v.business, v.binding, { key: a.key, approvalId: a.approvalId, approvalReference: copy6(a.reference), commandReceiptId });
    if (!mutation || mutation.status !== "applied") {
      b.ports.rollback(checkpoint);
      return { status: "blocked", message: mutation?.message || "\u5F53\u524D\u539F\u4E8B\u4EF6/\u539F\u6765\u6E90\u6700\u7EC8\u6838\u5BF9\u5931\u8D25" };
    }
    const body = { edition: "subcontract-direct-binding.local.1", key: a.key, commandReceiptId, sourceUsed, approval: copy6(a.reference), business: copy6(v.business), nativeResultCandidate: { schemaVersion: "subcontract-result.design.465.1", outcome: mutation.outcome, sourceUsed: null, ordinaryQualityOutcome: [], committedObjects: mutation.committedObjects, qualityScopeMovementIds: [], secondEffect: false }, actualLocalLedgerMutation: mutation.ledgerMutation, nativeAdmission: false, nativeLimits: ["\u4EC5\u79C1\u6709\u5408\u6210\u8D26\u672C\u53CA\u672C\u5730\u72EC\u7ACB\u590D\u6838\uFF1B\u539FsourceUsed/161-compatible\u6B63\u5F0Fproducer\u53CA\u6CBB\u7406\u672A\u9A8C", "\u5408\u6210\u539F\u4E8B\u4EF6/\u6587\u4EF6/\u653F\u7B56\u548CLOCAL source digest\u4E0D\u5192\u6B63\u5F0F\u4E0A\u4F20\u3001\u540E\u7AEFcanonical\u6216\u52A0\u5DE5\u8BB8\u53EF"] }, reference = b.ports.issue("direct_result", body), entry = { key: a.key, reference, commandReceiptId };
    b.ports.commit(checkpoint);
    b.executions.set(a.key, entry);
    b.results.push(entry);
    if (loseReply) {
      const operation = Object.freeze({});
      queries2.set(operation, { owner: token, key: a.key });
      b.pending = { key: a.key, operation };
      return { status: "unknown", key: a.key, operation };
    }
    return { status: "committed", ...copy6(entry), repeated: false };
  } catch (error) {
    b.ports.rollback(checkpoint);
    return { status: "failed", key: a.key, message: "\u5DF2\u56DE\u6EDA\u4EA4\u63A5/\u6765\u6E90claim/\u4E8B\u4EF6\u767B\u8BB0/\u8BA2\u5355\u548C\u539F\u4EF6\uFF0C\u4FDD\u539F\u6279\u51C6\u4E0E\u539F\u952E\u91CD\u8BD5" };
  }
}
function queryDirectBinding(token, operation) {
  const b = books3.get(token), c = b?.ports.current(), q = queries2.get(operation);
  if (!b || !permitted2(c) || c.role !== "warehouse" || q?.owner !== token || b.pending?.operation !== operation || b.pending.key !== q.key) return { status: "unavailable" };
  const r = b.executions.get(q.key);
  if (!r) return { status: "unavailable" };
  b.pending = null;
  queries2.delete(operation);
  return { status: "recovered", ...copy6(r) };
}
var directBindingPending = (token) => Boolean(books3.get(token)?.pending);
var directBindingResultReadable = (token, key2) => Boolean(books3.get(token) && books3.get(token).pending?.key !== key2);
function directBindingTaskView(token) {
  const b = books3.get(token), c = b?.ports.current();
  if (!b || !permitted2(c)) return { state: "unavailable", source: null, drafts: [], approval: null, results: [], pending: null };
  const v = b.approval ? current3(b) : null;
  return { state: "readable", source: copy6(c), drafts: b.drafts.map((d) => ({ version: d.version, reference: copy6(d.reference) })), approval: b.approval ? { key: b.approval.key, reference: copy6(b.approval.reference), stale: Boolean(v.error) || v.d?.reference.id !== b.approval.draftId || v.d?.digest !== b.approval.digest } : null, results: b.results.filter((r) => r.key !== b.pending?.key).map(copy6), pending: b.pending ? { key: b.pending.key } : null, otherPending: Boolean(c.otherPending), nativeAdmission: false };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDirectBindingDomain.js
var books4 = /* @__PURE__ */ new WeakMap();
var id4 = () => crypto.randomUUID();
var copy7 = (x) => structuredClone(x);
function openDirectBindingDomain(ports, seed) {
  const token = Object.freeze({}), receiptId = id4(), originalTxnId = id4(), parentId = id4(), po = { id: id4(), expectedVersion: "9007199254741013" }, originalDeliveryIdentity = { namespace: "LOCAL-OLD-RECEIPT", sourceDeliveryKey: "ORIGINAL-DELIVERY-20", sourceLineKey: "ORIGINAL-L1" }, originalCredit = { id: seed.credit.id, createdAt: seed.credit.createdAt }, g = { id: id4(), receiptId, lotId: seed.credit.lotId, uomId: seed.uomId, receivedNative: "20", destinationLocationId: seed.vendorLocation.id, sourceDigest: directLocalDigest(originalDeliveryIdentity) };
  const d = { ports, seed: copy7(seed), bindings: [], registeredEvents: [{ tenantId: seed.tenantId, supplierId: seed.supplierId, originNamespace: "LOCAL-RECORDED-DIRECT", originEventKey: "EARLIER-HANDOVER-6", orderId: id4() }], history: [{ kind: "original_credit", line: copy7(originalCredit), txnId: originalTxnId, parentBalanceId: parentId, lotId: g.lotId, uomId: g.uomId, quantity: "20" }, { kind: "consumed_elsewhere", line: { id: id4(), createdAt: "2026-10-25T10:00:00.000001+08:00" }, originalCredit: copy7(originalCredit), quantity: "5", sourceInterval: { start: "0", end: "5" }, txnId: id4(), parentBalanceId: parentId, lotId: g.lotId, uomId: g.uomId }, { kind: "transferred_out", line: { id: id4(), createdAt: "2026-10-26T10:00:00.000001+08:00" }, originalCredit: copy7(originalCredit), quantity: "2", sourceInterval: { start: "6", end: "8" }, txnId: id4(), parentBalanceId: parentId, lotId: g.lotId, uomId: g.uomId }], parent: { id: parentId, expectedVersion: "9007199254741015", locationId: seed.vendorLocation.id, lotId: g.lotId, uomId: g.uomId, physicalNative: "33" }, otherCreditId: id4(), goodsReceiptLine: g, receiptSourceBinding: { id: id4(), receiptId, receiptLineId: g.id, purchaseOrderLineId: po.id, quantity: "20", uomId: g.uomId }, purchaseOrderLine: po, originalReceipt: { id: receiptId, inventoryTxnId: originalTxnId, purchaseSupplierId: seed.purchaseSupplierId }, originalDeliveryIdentity, qualityScopeRevisionId: id4(), policy: { id: id4(), version: "1", allowExistingCreditBinding: true, allowNewReceipt: false, allowProcessing: false, scope: "\u672C\u79C1\u6709\u5DF2\u5B9E\u6536\u539Fcredit\u771F\u5B9E\u4ECD\u5728\u5206\u91CF\u53CA\u56FA\u5B9A\u539F\u4EA4\u63A5\u4E8B\u4EF6\uFF1B\u4EC5\u65B0\u589E\u8BA2\u5355\u5F52\u5C5E\uFF0C\u4E0D\u91CD\u5B9E\u6536/\u4E0D\u6539\u8D28\u91CF" }, capture: null };
  d.event = { tenantId: seed.tenantId, supplierId: seed.supplierId, originNamespace: "LOCAL-RECORDED-DIRECT", originEventKey: "EXISTING-CREDIT-REMAINDER-12", sourceDeliveryKey: "ORIGINAL-DELIVERY-20", sourceLineKey: "ORIGINAL-L1", credit: copy7(originalCredit), nativeQuantity: "12", selection: { start: "8", end: "20" }, observedAt: "2026-10-28T15:00:00.123456+08:00" };
  d.event.evidenceBytes = JSON.stringify({ schemaVersion: "direct-handover-observation.local.1", ...copy7(d.event) });
  d.event.evidenceDigest = sha256(d.event.evidenceBytes);
  d.event.originEvidenceDigest = directLocalDigest(Object.fromEntries(["tenantId", "supplierId", "originNamespace", "originEventKey", "sourceDeliveryKey", "sourceLineKey", "credit", "nativeQuantity", "selection", "observedAt"].map((key2) => [key2, d.event[key2]])));
  d.eventReference = ports.observe("direct_existing_fixed_actual_event", { scope: "\u5177\u540DLOCAL\u539F\u4EF6\uFF0C\u4E0D\u5192\u771F\u5B9E\u4F9B\u5E94\u5546\u6216\u6B63\u5F0F\u4E0A\u4F20\uFF1B\u4E8B\u4EF6\u5728\u70B9\u51FB\u524D\u56FA\u5B9A\uFF0C\u4E0D\u80FD\u4E3A\u65B0\u547D\u4EE4\u53E6\u9020\u4E8B\u4EF6", event: copy7(d.event), earlierDifferentEvent: d.registeredEvents[0], originalCredit: copy7(originalCredit), originalSourceBinding: copy7(d.receiptSourceBinding) });
  d.file = { revisionId: d.eventReference.id, contentSchemaRevisionId: d.eventReference.contentSchemaRevisionId, contentDigest: d.eventReference.contentDigest, bytes: ports.documentBytes(d.eventReference), state: "captured_private_local", nativeUploadAdmission: false };
  d.policyReference = ports.observe("direct_existing_only_binding_policy", { policy: copy7(d.policy), qualityScopeRevisionId: d.qualityScopeRevisionId, sourceQuality: "hold", mainInputQualityPolicy: "MUST_BE_EMPTY", meaning: "\u65E2\u6709\u5E93\u5B58\u4FDD\u539F\u8D44\u683C\uFF1B\u4E0D\u65B0\u6536\u3001\u4E0D\u52A0\u5DE5\uFF0C\u666E\u901A\u8D28\u91CF/scope\u5206\u914D\u4E3A\u7A7A\u4E0D\u6388\u65B0\u8BB8\u53EF" });
  d.taskOwner = openDirectBindingTask({ current: () => current4(d), issue: ports.issue, begin: () => ({ main: ports.snapshot(), bindings: copy7(d.bindings), registeredEvents: copy7(d.registeredEvents), capture: copy7(d.capture), history: copy7(d.history), parent: copy7(d.parent) }), rollback: (s) => {
    ports.rollback(s.main);
    d.bindings = s.bindings;
    d.registeredEvents = s.registeredEvents;
    d.capture = s.capture;
    d.history = s.history;
    d.parent = s.parent;
  }, commit: () => true, apply: (business, binding, authority) => apply2(d, business, binding, authority) });
  books4.set(token, d);
  return token;
}
function lineage(d, c) {
  return { scope: "private_local_complete_credit_history", supplierId: c.supplierId, credit: { id: c.credit.id, createdAt: c.credit.createdAt, lotId: c.credit.lotId, uomId: c.uomId, originalNative: c.credit.quantity }, goodsReceiptLine: copy7(d.goodsReceiptLine), receiptSourceBinding: copy7(d.receiptSourceBinding), originalReceipt: copy7(d.originalReceipt), purchaseOrderLine: copy7(d.purchaseOrderLine), originalDeliveryIdentity: copy7(d.originalDeliveryIdentity), sourceCreditIntervals: [{ start: "0", end: "20" }], vendorLocation: copy7(c.vendorLocation), parent: copy7(d.parent), present: copy7(c.credit.present), claimed: copy7(c.credit.claims), ownBindings: d.bindings.map((x) => copy7(x.selection)), nonDirectVendorNative: c.nonDirectVendorNative, otherCreditNative: c.credit.sameLotOther, otherCredits: [{ id: d.otherCreditId, parentBalanceId: d.parent.id, lotId: c.credit.lotId, uomId: c.uomId, currentNative: c.credit.sameLotOther }], history: copy7(d.history) };
}
function current4(d) {
  const c = d.ports.current();
  return { ...c, lineage: lineage(d, c), event: copy7(d.event), eventReference: copy7(d.eventReference), registeredEvents: copy7([...d.registeredEvents, ...c.additionalRegisteredEvents ?? []]), capture: copy7(d.capture), policy: copy7(d.policy), policyReference: copy7(d.policyReference), qualityScopeRevisionId: d.qualityScopeRevisionId, file: copy7(d.file), stock: { ...copy7(c.stock), originalCreditParent: copy7(d.parent) } };
}
function prepareDirectBindingDomain(token) {
  const d = books4.get(token), c = d ? current4(d) : null;
  if (!d || !c.readable || c.role !== "coordinator" || c.condition !== "ready") return { status: "unavailable" };
  if (directBindingPending(d.taskOwner)) return { status: "unknown" };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u53D1\u51FA\u4ECD\u5F85\u6838\uFF0C\u5148\u67E5\u8BE2\u5176\u539F\u64CD\u4F5C" };
  const f = inspectDirectCreditLineage(c.lineage);
  if (f.state !== "complete") return { status: "blocked", message: f.errors.join("\uFF1B") };
  const e = inspectDirectHandoverEvent(c.event, { tenantId: c.tenantId, supplierId: c.supplierId, credit: c.lineage.credit, eligible: f.presence.sourceEligible, registeredEvents: c.registeredEvents, orderRemaining: c.orderRemaining });
  if (e.errors.length) return { status: "blocked", message: e.errors.join("\uFF1B") };
  if (d.capture?.sourceFrame === c.sourceFrame) return { status: "prepared", capture: copy7(d.capture) };
  const before = d.ports.snapshot();
  try {
    const lineageReference = d.ports.observe("direct_original_receipt_credit_lineage", { sourceFrame: c.sourceFrame, lineage: c.lineage, localSourceDigestRule: "directLocalDigest\uFF1A\u5177\u540DLOCAL\u89C4\u8303\uFF0C\u4E0D\u5192\u540E\u7AEFcanonical/\u6B63\u5F0Fproducer" }), presenceReference = d.ports.observe("direct_current_original_credit_presence", { sourceFrame: c.sourceFrame, lineageReference, credit: c.event.credit, presence: f.presence, parent: c.lineage.parent, registeredEvents: c.registeredEvents }), selectionReference = d.ports.observe("direct_fixed_event_physical_selection", { sourceFrame: c.sourceFrame, credit: c.event.credit, eventReference: c.eventReference, selection: c.event.selection, nativeQuantity: c.event.nativeQuantity, receiptSourceBinding: c.lineage.receiptSourceBinding, sourceCreditIntervals: c.lineage.sourceCreditIntervals, parent: c.lineage.parent });
    d.capture = { sourceFrame: c.sourceFrame, lineageReference, presenceReference, selectionReference };
    return { status: "prepared", capture: copy7(d.capture) };
  } catch (error) {
    d.ports.rollback(before);
    return { status: "failed", message: "\u539F\u4EFD\u989D\u6355\u83B7\u5931\u8D25\u5DF2\u56DE\u6EDA\u539F\u4EF6\uFF0C\u672A\u767B\u8BB0\u4EA4\u63A5" };
  }
}
function apply2(d, business, binding, authority) {
  const c = current4(d), f = inspectDirectCreditLineage(c.lineage), e = f.state === "complete" ? inspectDirectHandoverEvent(c.event, { tenantId: c.tenantId, supplierId: c.supplierId, credit: c.lineage.credit, eligible: f.presence.sourceEligible, registeredEvents: c.registeredEvents, orderRemaining: c.orderRemaining }) : { errors: f.errors };
  if (e.errors.length || directLocalDigest(binding.event) !== directLocalDigest(c.event) || binding.sourceFrame !== c.sourceFrame || directLocalDigest(binding.capture) !== directLocalDigest(c.capture)) return { status: "blocked", message: e.errors.join("\uFF1B") || "\u771F\u5B9E\u539F\u4E8B\u4EF6/\u5F53\u524D\u4EFD\u989D\u6216\u6355\u83B7\u5DF2\u53D8" };
  const before = copy7(c.stock), handoverId = id4(), dispatchId = id4(), dispatchLineId = id4(), now = (/* @__PURE__ */ new Date()).toISOString(), p = business.request.payload;
  const claim = { handoverId, dispatchId, dispatchLineId, orderId: c.order.id, key: authority.key, selection: copy7(c.event.selection), quantity: c.event.nativeQuantity, originalCredit: copy7(c.event.credit), eventReference: copy7(c.eventReference), originNamespace: c.event.originNamespace, originEventKey: c.event.originEventKey };
  d.bindings.push(claim);
  d.registeredEvents.push({ tenantId: c.tenantId, supplierId: c.supplierId, originNamespace: c.event.originNamespace, originEventKey: c.event.originEventKey, orderId: c.order.id, handoverId });
  d.ports.appendBinding({ dispatchId, dispatchLineId, quantity: c.event.nativeQuantity, selection: copy7(c.event.selection), handoverId, key: authority.key });
  d.capture = null;
  const after = current4(d);
  const row = { id: handoverId, tenant_id: c.tenantId, created_at: now, created_by: c.actorId, subcontract_order_id: c.order.id, dispatch_id: dispatchId, dispatch_line_id: dispatchLineId, dispatch_kind: "direct_handover", supplier_id: c.supplierId, agreement_revision_id: c.agreement.id, purchase_order_line_id: c.lineage.purchaseOrderLine.id, goods_receipt_id: d.originalReceipt.id, goods_receipt_line_id: d.goodsReceiptLine.id, goods_receipt_source_digest: d.goodsReceiptLine.sourceDigest, inventory_txn_id: d.originalReceipt.inventoryTxnId, inventory_txn_kind: "receipt", inventory_txn_line_id: c.event.credit.id, inventory_txn_line_created_at: c.event.credit.createdAt, location_id: c.lineage.vendorLocation.id, lot_id: c.lineage.credit.lotId, quantity: c.event.nativeQuantity, uom_id: c.uomId, ownership_kind: "self", owner_partner_id: null, stock_effect_mode: "bind_existing", origin_namespace: c.event.originNamespace, origin_event_key: c.event.originEventKey, source_delivery_key: c.event.sourceDeliveryKey, source_line_key: c.event.sourceLineKey, handover_at: c.event.observedAt, evidence_schema_revision_id: d.eventReference.contentSchemaRevisionId, evidence_document_revision_id: d.eventReference.id, evidence_digest: d.eventReference.contentDigest, policy_revision_id: d.policy.id, approval_id: authority.approvalId, command_receipt_id: authority.commandReceiptId, receipt_source_binding_id: d.receiptSourceBinding.id };
  const immutable = (objectType, value) => ({ objectType, objectKey: { tenant_id: c.tenantId, id: value }, versionKind: "no_independent_version" }), mutable = (objectType, value, version) => ({ objectType, objectKey: { tenant_id: c.tenantId, id: value }, versionKind: "physical_column", version, versionColumn: "row_version" });
  return { status: "applied", outcome: { handoverId, dispatchLineId, inventoryTxnId: d.originalReceipt.inventoryTxnId, dimensionAllocations: [], createdGroupMappings: [], stockEffectMode: "bind_existing", createdInventoryTxnId: null, createdGoodsReceiptLineId: null, actualGoodsReceiptLineId: d.goodsReceiptLine.id, actualCreditLine: copy7(c.event.credit) }, committedObjects: [mutable("subcontract_order", after.order.id, after.order.expectedVersion), mutable("subcontract_dispatch", dispatchId, "1"), immutable("subcontract_dispatch_line", dispatchLineId), immutable("subcontract_direct_handover", handoverId)], ledgerMutation: { kind: "bind_existing_vendor_receipt_only", claim, handoverRow: row, localApprovalFact: { id: authority.approvalId, reference: copy7(authority.approvalReference), scope: "\u672C\u79C1\u6709\u72EC\u7ACB\u590D\u6838\uFF0C\u975E\u6B63\u5F0FIAM/approval_instance\u5B9E\u65BD" }, before, after: copy7(after.stock), newInventoryTxnCount: 0, newGoodsReceiptLineCount: 0, newInventoryLineCount: 0, newDimensionAllocationCount: 0, newGroupCount: 0, newQualityMovementCount: 0, qualityBefore: "hold", qualityAfter: "hold", meaning: "\u539F\u5728\u573A\u7269\u6599\u53EA\u65B0\u589E\u672C\u5355\u8D23\u4EFB\u5F52\u5C5E\uFF1B\u4E0D\u65B0\u5B9E\u6536/\u5E93\u5B58\uFF0C\u4E0D\u628A\u540C\u4E00credit\u518D\u8BA1\u7269\u7406\u91CF" } };
}
var directDomainBindings = (token) => copy7(books4.get(token)?.bindings ?? []);
var directDomainPending = (token) => Boolean(books4.get(token) && directBindingPending(books4.get(token).taskOwner));
var directDomainResultReadable = (token, key2) => Boolean(books4.get(token) && directBindingResultReadable(books4.get(token).taskOwner, key2));
function directDomainView(token) {
  const d = books4.get(token);
  return d ? directBindingTaskView(d.taskOwner) : { state: "unavailable", source: null, drafts: [], results: [], pending: null };
}
function makeDirectDomainInput(token) {
  const d = books4.get(token);
  return d ? makeDirectBindingInput(d.taskOwner) : null;
}
function saveDirectDomainDraft(token, input) {
  const d = books4.get(token);
  return d ? saveDirectBindingDraft(d.taskOwner, input) : { status: "unavailable" };
}
function approveDirectDomain(token) {
  const d = books4.get(token);
  return d ? approveDirectBinding(d.taskOwner) : { status: "unavailable" };
}
function executeDirectDomain(token, approval, options) {
  const d = books4.get(token);
  return d ? executeDirectBinding(d.taskOwner, approval, options) : { status: "unavailable" };
}
function queryDirectDomain(token, operation) {
  const d = books4.get(token);
  return d ? queryDirectBinding(d.taskOwner, operation) : { status: "unavailable" };
}
var directDomainEvents = (token) => copy7(books4.get(token)?.registeredEvents ?? []);

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractDispatchTask.js
var books5 = /* @__PURE__ */ new WeakMap();
var approvals3 = /* @__PURE__ */ new WeakMap();
var queries3 = /* @__PURE__ */ new WeakMap();
var id5 = () => crypto.randomUUID();
var copy8 = (x) => structuredClone(x);
var canon2 = (x) => Array.isArray(x) ? "[" + x.map(canon2).join(",") + "]" : x && typeof x === "object" ? "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canon2(x[k])).join(",") + "}" : JSON.stringify(x);
var digest2 = (x) => sha256(canon2(x));
var permitted3 = (c) => c?.readable && c.condition === "ready" && ["coordinator", "reviewer", "warehouse"].includes(c.role);
var exact2 = (x, keys) => x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...keys].sort().join(",");
function openSubcontractDispatchTask(ports) {
  const token = Object.freeze({});
  books5.set(token, { ports, drafts: [], latestApproval: null, executions: /* @__PURE__ */ new Map(), results: [], pending: null });
  return token;
}
function makeSubcontractDispatchInput(token) {
  const b = books5.get(token), c = b?.ports.current();
  return b && !b.pending && !c.otherPending && permitted3(c) && c.role === "coordinator" ? { businessDate: "2026-10-28", dispatchedAt: "2026-10-28T14:00:00.123456+08:00", reason: "\u6309\u56FA\u5B9A\u534F\u8BAE\u5C06\u5382\u5185\u539F\u6599\u771F\u5B9E\u8F6C\u5230\u5177\u540D\u59D4\u5916\u4FDD\u7BA1\u5E93\u4F4D\uFF0C\u4FDD\u539F\u6279\u7FA4\u7EC4\u548Chold\u9650\u5236", lines: [{ clientLineKey: "dispatch-line-1", quantity: "20", pieceCount: "10" }] } : null;
}
function compile3(b, input) {
  const c = b.ports.current(), s = c.stock, errors = [];
  if (!permitted3(c) || !s) return { error: "\u5F53\u524D\u6765\u6E90\u3001\u5C97\u4F4D\u6216\u53D1\u884C\u65B9\u4E0D\u53EF\u6838" };
  if (!exact2(input, ["businessDate", "dispatchedAt", "reason", "lines"]) || typeof input.businessDate !== "string" || !isCalendarDate(input.businessDate) || typeof input.dispatchedAt !== "string" || !isOffsetDateTime(input.dispatchedAt) || typeof input.reason !== "string" || [...input.reason].length < 1 || [...input.reason].length > 2e3 || !Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 500) return { error: "\u53D1\u51FA\u65E5\u671F\u3001\u65F6\u95F4\u3001\u539F\u56E0\u548C1\u2014500\u884C\u987B\u5B8C\u6574\u51C6\u786E" };
  if (c.agreement.status !== "published" || c.agreement.jobKind !== "process" || c.orderKind !== "process" || c.agreement.supplierId !== c.supplierId || c.agreement.uomId !== c.uomId || !c.agreement.price8 || c.agreement.price8 === "0.00000000" || input.businessDate < c.agreement.validFrom || input.businessDate >= c.agreement.validTo) errors.push("\u771F\u5B9E\u56FA\u5B9A\u534F\u8BAE/\u52A0\u5DE5\u5546/\u5DE5\u5E8F/\u5355\u4F4D/\u516B\u4F4D\u6B63\u5F0F\u4EF7\u6216\u6709\u6548\u671F\u4E0D\u7B26");
  if (!c.policy.allowHoldLocationTransfer || c.policy.allowNewProcessing || s.quality !== "hold" || c.vendorLocation.custodyPartnerId !== c.supplierId || c.vendorLocation.kind !== "subcontract" || c.vendorLocation.id === c.companyLocation.id || !c.policyReference) errors.push("\u5382\u5185/\u4F9B\u5E94\u5546\u4F4D\u7F6E\u6216\u539Fhold\u4F4D\u7F6E\u8F6C\u79FB\u653F\u7B56\u4E0D\u7B26\uFF1B\u7A7A\u8D28\u91CF\u6570\u7EC4\u4E0D\u6388\u8BB8\u53EF");
  if (c.otherReservation.bridgeState !== "complete" || c.ownershipMapping.legalEntityId !== c.companyLocation.legalEntityId || c.ownershipMapping.ownerPartnerId !== c.ownerPartnerId) errors.push("\u5F53\u524D\u7236\u9884\u7EA6\u6709\u672A\u6865\u63A5\u5206\u91CF\u6216\u516C\u53F8\u8D27\u6743\u6620\u5C04\u4E0D\u5B8C\u6574\uFF0C\u4E0D\u6309kg\u63A8\u6839\u6570");
  let total2 = 0n, totalPieces = 0n;
  const keys = /* @__PURE__ */ new Set(), rows = [];
  let cursor = 0;
  for (const row of input.lines) {
    if (!exact2(row, ["clientLineKey", "quantity", "pieceCount"]) || typeof row.clientLineKey !== "string" || [...row.clientLineKey].length < 1 || [...row.clientLineKey].length > 2e3 || keys.has(row.clientLineKey) || typeof row.quantity !== "string" || decimal(row.quantity) === null || decimal(row.quantity) <= 0n || typeof row.pieceCount !== "string" || !/^[1-9][0-9]*$/.test(row.pieceCount) || BigInt(row.pieceCount) > 9223372036854775807n) {
      errors.push("\u884C\u952E\u987B\u552F\u4E00\u4E141\u20142000\u5B57\u7B26\uFF0C\u6765\u6E90\u539F\u91CF/\u6839\u6570\u987B\u51C6\u786E\u6B63\u5B57\u7B26\u4E32");
      continue;
    }
    keys.add(row.clientLineKey);
    const q = decimal(row.quantity), pc = BigInt(row.pieceCount);
    if (q !== pc * decimal("2")) errors.push("\u672C\u5177\u540D\u539F\u7FA4\u7EC4\u771F\u5B9E\u91CF\u6D4B2kg/\u6839\uFF0C\u4E0D\u80FD\u7528\u53EF\u7528kg\u731C\u6839\u6570");
    total2 += q;
    totalPieces += pc;
    const roots = pc <= BigInt(s.freeRootIds.length) ? s.freeRootIds.slice(cursor, cursor + Number(pc)) : [];
    cursor += roots.length;
    if (roots.length !== Number(pc)) errors.push("\u8DE8\u884C\u6240\u9009\u81EA\u7531\u539F\u6839\u8EAB\u4EFD\u4E0D\u8DB3\u6216\u91CD\u590D");
    rows.push({ ...copy8(row), sourceRootIds: roots });
  }
  if (total2 > decimal(s.sourceNative) - decimal(c.otherReservation.native) || totalPieces > BigInt(s.sourcePieces) - BigInt(c.otherReservation.pieces) || total2 > decimal(c.orderRemaining)) errors.push("\u8DE8\u540Cparent/group\u5408\u8BA1\u8D85\u8FC7\u771F\u5B9E\u81EA\u7531\u7269\u91CF\u3001\u6839\u6570\u6216\u539F\u8BA2\u5355\u5269\u4F59\u8303\u56F4");
  if (decimal(s.sourceNative) !== BigInt(s.sourcePieces) * decimal("2") || decimal(c.otherReservation.native) !== BigInt(c.otherReservation.pieces) * decimal("2") || c.otherReservation.ownerOrderId === c.order.id) errors.push("\u5382\u5185\u539F\u91CF\u4E0E\u4ED6\u5355\u53CC\u8F74\u9884\u7EA6/\u5F52\u5C5E\u4E0D\u7B26");
  if (errors.length) return { error: errors.join("\uFF1B") };
  const targetPattern = !s.targetParent ? "parent_child_availability_create" : "all_existing", lines = rows.map((row) => {
    const suffix = digest2(row.clientLineKey), sourceKey = "source-" + suffix, targetKey = "target-" + suffix, targetState = { clientTargetKey: targetKey, destinationLocationId: c.vendorLocation.id, bucketIdentityDigest: s.bucketIdentityDigest, targetPattern };
    if (s.targetParent) {
      targetState.parentBalance = copy8(s.targetParent);
      targetState.dimensionBalance = copy8(s.targetChild);
      targetState.availability = copy8(s.targetAvailability);
    }
    return { clientLineKey: row.clientLineKey, sourceBalance: copy8(s.sourceParent), lotId: s.lotId, quantity: { value: row.quantity, uomId: c.uomId }, custodyPartnerId: c.supplierId, ownershipPartnerId: c.ownerPartnerId, handoverEvidenceRevisionIds: [c.handoverFile.revisionId], dimension: { dimensionMode: "group_managed", sourcePicks: [{ clientSourceKey: sourceKey, dimensionBalance: copy8(s.sourceChild), availability: copy8(s.sourceAvailability), dimensionGroup: { id: s.groupId, sourceEvidenceDigest: c.groupEvidence.contentDigest }, nativeQuantity: { value: row.quantity, uomId: c.uomId }, pieceCount: row.pieceCount, measurementEvidence: { documentRevisionId: c.groupEvidence.id, contentDigest: c.groupEvidence.contentDigest }, reservationBinding: { kind: "unreserved" } }], groupTargets: [{ clientTargetKey: targetKey, sourcePickKey: sourceKey, targetState, groupChoice: { kind: "existing_group", group: { id: s.groupId, sourceEvidenceDigest: c.groupEvidence.contentDigest } }, nativeQuantity: { value: row.quantity, uomId: c.uomId }, pieceCount: row.pieceCount }] } };
  });
  const business = { schemaVersion: "subcontract-business.design.465.1", request: { schemaVersion: "subcontract-business.design.450.1", businessDate: input.businessDate, reason: input.reason, payload: { subcontractOrder: copy8(c.order), agreementRevisionId: c.agreement.id, dispatchedAt: input.dispatchedAt, lines } }, qualityIntent: { purpose: "prospective", policyRevisionId: c.policy.id, scopeSelections: [], normalSelections: [], historicalFactEvidence: null } };
  const binding = { business, sourceFrame: c.sourceFrame, source: copy8(c.source), stock: copy8(s), otherReservation: copy8(c.otherReservation), agreement: copy8(c.agreement), policy: copy8(c.policy), policyReference: copy8(c.policyReference), companyLocation: copy8(c.companyLocation), ownershipMapping: copy8(c.ownershipMapping), vendorLocation: copy8(c.vendorLocation), handoverFile: copy8(c.handoverFile), rows, totals: { native: display(total2), pieces: String(totalPieces) }, meaning: "\u672C\u5730\u5DF2\u767B\u8BB0\u5408\u6210\u539F\u6E90\uFF1B\u975E\u539Fsource.used/\u6B63\u5F0F\u4E0A\u4F20\u6216\u65B0\u52A0\u5DE5\u8BB8\u53EF" };
  return { c, business, binding };
}
function saveSubcontractDispatchDraft(token, input) {
  const b = books5.get(token), c = b?.ports.current();
  if (!b || !permitted3(c) || c.role !== "coordinator") return { status: "unavailable" };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u76F4\u4EA4\u529E\u7406\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u53D1\u51FA\u952E\u3002" };
  const v = compile3(b, input);
  if (v.error) return { status: "blocked", message: v.error };
  const hash3 = digest2(v.binding), last = b.drafts.at(-1);
  if (last?.digest === hash3) return { status: "unchanged", version: last.version, reference: copy8(last.reference) };
  const version = String(b.drafts.length + 1), body = { edition: "subcontract-dispatch-task.local.1", version, sourceFrame: c.sourceFrame, input: copy8(input), business: v.business, binding: v.binding }, reference = b.ports.issue("dispatch_draft", body);
  b.drafts.push({ reference, version, body, digest: hash3 });
  return { status: "saved", version, reference: copy8(reference) };
}
function currentDraft(b) {
  const d = b.drafts.at(-1);
  if (!d) return { error: "\u5148\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u53D1\u51FA\u7A3F" };
  const v = compile3(b, d.body.input);
  return v.error || digest2(v.binding) !== d.digest ? { error: v.error || "\u5F53\u524D\u6765\u6E90/\u9884\u7EA6/\u56FA\u5B9A\u7A3F\u5DF2\u53D8" } : { ...v, d };
}
function approveSubcontractDispatch(token) {
  const b = books5.get(token), c = b?.ports.current();
  if (!b || !permitted3(c) || c.role !== "reviewer" || c.actorId === c.authorActorId) return { status: "unavailable" };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u76F4\u4EA4\u529E\u7406\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u53D1\u51FA\u952E\u3002" };
  const v = currentDraft(b);
  if (v.error) return { status: "blocked", message: v.error };
  if (b.latestApproval?.draftId === v.d.reference.id && b.latestApproval.digest === v.d.digest && !b.executions.has(b.latestApproval.key)) return { status: "approved", token: b.latestApproval.token, key: b.latestApproval.key };
  const tokenA = Object.freeze({}), key2 = "Q4-DISPATCH-" + id5(), body = { edition: "subcontract-dispatch-task.local.1", key: key2, draft: copy8(v.d.reference), bindingDigest: v.d.digest, sourceFrame: c.sourceFrame, authorActorId: c.authorActorId, approverActorId: c.actorId, decision: "\u6309\u672C\u5730\u660E\u786Ehold\u8F6C\u79FB\u653F\u7B56\uFF0C\u4EC5\u4FDD\u539Flot/group/\u7269\u6743\u8F6C\u4F4D\uFF1B\u4E0D\u5F97\u52A0\u5DE5" }, reference = b.ports.issue("dispatch_approval", body), a = { owner: token, token: tokenA, key: key2, draftId: v.d.reference.id, digest: v.d.digest, reference };
  approvals3.set(tokenA, a);
  b.latestApproval = a;
  return { status: "approved", token: tokenA, key: key2, reference: copy8(reference) };
}
function executeSubcontractDispatch(token, approvalToken, { loseReply = false } = {}) {
  const b = books5.get(token), c = b?.ports.current(), a = approvals3.get(approvalToken);
  if (!b || !permitted3(c) || c.role !== "warehouse" || a?.owner !== token) return { status: "unavailable" };
  const old = b.executions.get(a.key);
  if (old) return b.pending?.key === a.key ? { status: "unknown", key: a.key, operation: b.pending.operation } : { status: "committed", ...copy8(old), repeated: true };
  if (b.pending) return { status: "unknown", key: b.pending.key };
  if (c.otherPending) return { status: "other_pending", message: "\u53E6\u4E00\u76F4\u4EA4\u529E\u7406\u4ECD\u5F85\u6838\uFF1B\u5148\u5230\u8BE5\u4EFB\u52A1\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u4F5C\u4E3A\u672C\u53D1\u51FA\u952E\u3002" };
  const v = currentDraft(b);
  if (v.error || b.latestApproval !== a || a.draftId !== v.d.reference.id || a.digest !== v.d.digest) return { status: "stale", message: v.error || "\u5F53\u524D\u56FA\u5B9A\u7A3F\u4E0E\u6279\u51C6\u5931\u914D" };
  const checkpoint = b.ports.begin();
  try {
    const sourceUsed = b.ports.issue("dispatch_source", { edition: "subcontract-dispatch-task.local.1", sourceFrame: c.sourceFrame, draft: copy8(v.d.reference), approval: copy8(a.reference), binding: copy8(v.binding) }), mutation = b.ports.apply(v.business, v.binding, a.key);
    if (!mutation || mutation.status !== "applied") {
      b.ports.rollback(checkpoint);
      return { status: "blocked", message: mutation?.message || "\u5F53\u524D\u7269\u91CF/\u4F4D\u7F6E\u7EC8\u6838\u4E0D\u7B26" };
    }
    const commandReceiptId = id5(), body = { edition: "subcontract-dispatch-task.local.1", key: a.key, commandReceiptId, sourceUsed, approval: copy8(a.reference), business: copy8(v.business), nativeResultCandidate: { schemaVersion: "subcontract-result.design.465.1", outcome: mutation.outcome, sourceUsed: null, ordinaryQualityOutcome: [], committedObjects: mutation.committedObjects, qualityScopeMovementIds: [], secondEffect: false }, actualLocalLedgerMutation: mutation.ledgerMutation, nativeAdmission: false, nativeLimits: ["\u539Fsource-used 148/layout\u2192\u5F53\u524D161\u517C\u5BB9/\u6B63\u5F0Fissuer/\u4E03\u6CBB\u7406\u672A\u9A8C", "\u672C\u5730\u660E\u786Ehold\u4F4D\u7F6E\u8F6C\u79FB\u653F\u7B56\u4E0E\u5408\u6210\u4EA4\u63A5\u539F\u4EF6\u975E\u6B63\u5F0F\u4E0A\u4F20/\u65B0\u52A0\u5DE5\u8D44\u683C"] }, reference = b.ports.issue("dispatch_result", body), entry = { key: a.key, reference, commandReceiptId };
    b.ports.commit(checkpoint);
    b.executions.set(a.key, entry);
    b.results.push(entry);
    if (loseReply) {
      const operation = Object.freeze({});
      queries3.set(operation, { owner: token, key: a.key });
      b.pending = { key: a.key, operation };
      return { status: "unknown", key: a.key, operation };
    }
    return { status: "committed", ...copy8(entry), repeated: false };
  } catch (error) {
    b.ports.rollback(checkpoint);
    return { status: "failed", key: a.key, message: "\u5DF2\u56DE\u6EDA\u4E3B\u8D26/\u7EF4\u5EA6/\u539F\u4EF6\uFF0C\u4FDD\u539F\u6279\u51C6\u53CA\u539F\u952E\u91CD\u8BD5" };
  }
}
function querySubcontractDispatch(token, operation) {
  const b = books5.get(token), c = b?.ports.current(), q = queries3.get(operation);
  if (!b || !permitted3(c) || c.role !== "warehouse" || q?.owner !== token || b.pending?.operation !== operation || b.pending.key !== q.key) return { status: "unavailable" };
  const r = b.executions.get(q.key);
  if (!r) return { status: "unavailable" };
  b.pending = null;
  queries3.delete(operation);
  return { status: "recovered", ...copy8(r) };
}
function subcontractDispatchPending(token) {
  return Boolean(books5.get(token)?.pending);
}
function subcontractDispatchResultReadable(token, key2) {
  const b = books5.get(token);
  return Boolean(b && b.pending?.key !== key2);
}
function subcontractDispatchTaskView(token) {
  const b = books5.get(token), c = b?.ports.current();
  if (!b || !permitted3(c)) return { state: "unavailable", drafts: [], approval: null, results: [], pending: null, source: null };
  const v = b.latestApproval ? currentDraft(b) : null;
  return { state: "readable", source: copy8(c), drafts: b.drafts.map((d) => ({ version: d.version, reference: copy8(d.reference) })), approval: b.latestApproval ? { key: b.latestApproval.key, reference: copy8(b.latestApproval.reference), stale: Boolean(v.error) || v.d?.reference.id !== b.latestApproval.draftId || v.d?.digest !== b.latestApproval.digest } : null, results: b.results.filter((r) => r.key !== b.pending?.key).map(copy8), pending: b.pending ? { key: b.pending.key } : null, nativeAdmission: false };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractCustodyModel.js
var CUSTODY_SOURCE_EDITION = "subcontract-custody-sources.local.7";
var owners = /* @__PURE__ */ new WeakMap();
var issuers = /* @__PURE__ */ new WeakMap();
var id6 = () => crypto.randomUUID();
var copy9 = (x) => structuredClone(x);
var canonical = (x) => Array.isArray(x) ? "[" + x.map(canonical).join(",") + "]" : x && typeof x === "object" ? "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canonical(x[k])).join(",") + "}" : JSON.stringify(x);
var hash2 = (x) => sha256(canonical(x));
var freeze = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
var exact3 = (o, k) => o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).sort().join(",") === [...k].sort().join(",");
var directRoles = { direct_draft: ["edition", "version", "sourceFrame", "input", "business", "binding"], direct_approval: ["edition", "approvalId", "key", "draft", "bindingDigest", "sourceFrame", "authorActorId", "approverActorId", "decision"], direct_source: ["edition", "sourceFrame", "draft", "approval", "binding"], direct_result: ["edition", "key", "commandReceiptId", "sourceUsed", "approval", "business", "nativeResultCandidate", "actualLocalLedgerMutation", "nativeAdmission", "nativeLimits"] };
var actualRoles = Object.fromEntries(Object.entries(directRoles).map(([role, fields]) => [role.replace("direct_", "direct_actual_"), fields]));
actualRoles.direct_actual_measurement = ["edition", "lotId", "uomId", "nativeQuantity", "pieceCount", "lengthMm", "lengthUomId", "recognitionPolicyRevisionId", "scope"];
actualRoles.direct_actual_receipt_evidence = ["schemaVersion", "tenantId", "supplierId", "purchaseSupplierId", "purchaseOrderLineId", "externalLocationId", "lotId", "uomId", "originNamespace", "originEventKey", "sourceDeliveryKey", "sourceLineKey", "handoverAt", "nativeQuantity", "dimension"];
var roles = { ...actualRoles, ...directRoles, source_observation: ["edition", "ownerId", "epoch", "kind", "facts"], custody_preview: ["context", "intents", "before", "candidate", "sourceEvidence", "effects", "remaining"], dispatch_draft: ["edition", "version", "sourceFrame", "input", "business", "binding"], dispatch_approval: ["edition", "key", "draft", "bindingDigest", "sourceFrame", "authorActorId", "approverActorId", "decision"], dispatch_source: ["edition", "sourceFrame", "draft", "approval", "binding"], dispatch_result: ["edition", "key", "commandReceiptId", "sourceUsed", "approval", "business", "nativeResultCandidate", "actualLocalLedgerMutation", "nativeAdmission", "nativeLimits"] };
function issue(o, role, body) {
  if (!issuers.has(o.issuer) || !exact3(body, roles[role])) throw Error("fixed local source role/issuer missing");
  const bytes = canonical(body), ref2 = { id: id6(), contentSchemaRevisionId: o.registry.get(role).id, contentDigest: sha256(bytes) };
  if (o.documents.has(ref2.id)) throw Error("local document identity already exists; immutable originals cannot be overwritten");
  o.documents.set(ref2.id, freeze({ role, ref: ref2, bytes, body: copy9(body), issuer: o.issuer }));
  return copy9(ref2);
}
function observe(o, kind, facts) {
  const ref2 = issue(o, "source_observation", { edition: CUSTODY_SOURCE_EDITION, ownerId: o.ownerId, epoch: String(o.epoch), kind, facts: copy9(facts) });
  o.evidence.push(ref2);
  return ref2;
}
function ranges(rows) {
  const values = rows.map((x) => ({ start: decimal(x.start), end: decimal(x.end) }));
  if (values.some((x) => x.start === null || x.end === null || x.start < 0n || x.end <= x.start)) return null;
  values.sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  return values.some((x, i) => i && values[i - 1].end > x.start) ? null : values;
}
var sum = (rows) => rows.reduce((n, r) => n + r.end - r.start, 0n);
var textRanges = (rows) => rows.map((r) => ({ start: display(r.start), end: display(r.end) }));
function subtract(present, claims) {
  let result = present.map((x) => ({ ...x }));
  for (const c of claims) result = result.flatMap((r) => c.end <= r.start || c.start >= r.end ? [r] : [...c.start > r.start ? [{ start: r.start, end: c.start }] : [], ...c.end < r.end ? [{ start: c.end, end: r.end }] : []]);
  return result;
}
function quantities(o) {
  const dispatched = o.dispatches.reduce((n, r) => n + decimal(r.quantity), 0n), processed = decimal(o.processing), attributed = decimal(o.attributed), returned = decimal(o.unprocessedReturned), bindings = directDomainBindings(o.directOwner), boundGross = bindings.reduce((n, r) => n + decimal(r.quantity), 0n), nonDirect = dispatched - boundGross - processed - returned, p = ranges(o.credit.present), c = ranges(o.credit.claims), acc = computeDirectCreditPresence({ originalNative: o.credit.quantity, present: o.credit.present, claimed: o.credit.claims, ownBindings: bindings.map((r) => r.selection), nonDirectVendorNative: display(nonDirect), otherCreditNative: o.credit.sameLotOther });
  const sourceBroken = !p || !c || acc.state !== "complete", physical = p ? sum(p) : null, eligible = !sourceBroken ? subtract(p, c) : null;
  return { dispatched, physicalOrder: sourceBroken ? bindings.length ? null : nonDirect : decimal(acc.orderVendorNative), nonDirectPhysical: nonDirect, responsibility: dispatched - attributed - returned, processedUnattributed: processed - attributed, localPhysical: decimal(o.localStock), localAvailable: decimal(o.localStock) - decimal(o.reservation), orderRemaining: decimal(o.planned) - dispatched, creditPhysical: physical, creditEligible: eligible, creditAvailable: eligible ? sum(eligible) : null, allVendorPhysical: sourceBroken ? null : decimal(acc.allVendorNative), sourceBroken };
}
function openSubcontractCustodySources() {
  const token = Object.freeze({}), issuer = Object.freeze({}), o = { token, issuer, actors: { coordinator: id6(), reviewer: id6(), warehouse: id6() }, sourceEpoch: 1n, ownerId: id6(), tenantId: id6(), role: "coordinator", condition: "ready", epoch: 1n, registry: /* @__PURE__ */ new Map(), documents: /* @__PURE__ */ new Map(), evidence: [], planned: "100", processing: "20", attributed: "12", unprocessedReturned: "0", localStock: "40", reservation: "10", order: { id: id6(), expectedVersion: "9007199254740993" }, supplierId: id6(), purchaseSupplierId: id6(), ownerPartnerId: id6(), uomId: id6(), balanceUomId: null, localSourceId: id6(), sourceBindingId: id6(), sourceAvailable: "20", dispatches: [{ id: id6(), lineId: id6(), quantity: "60" }], externalPhysicalEvents: [], externalClaimObserved: false, eventUsed: false, credit: { id: id6(), createdAt: "2026-10-24T08:00:00.123456+08:00", lotId: id6(), quantity: "20", present: [{ start: "5", end: "6" }, { start: "8", end: "20" }], claims: [{ start: "0", end: "6" }], sameLotOther: "20" }, origin: { namespace: "DEMO-VENDOR-LOAD", eventKey: "DEMO-DIRECT-ORIGINAL-01", lineKey: "DEMO-DIRECT-LINE-20" } };
  o.balanceUomId = o.uomId;
  issuers.set(issuer, token);
  for (const role of Object.keys(roles)) {
    const definition = { $schema: "https://json-schema.org/draft/2020-12/schema", $id: `urn:mrpmes:q4:${CUSTODY_SOURCE_EDITION}:${role}`, type: "object", additionalProperties: false, required: roles[role], properties: Object.fromEntries(roles[role].map((k) => [k, {}])) };
    o.registry.set(role, freeze({ id: id6(), role, definition, schemaDigest: hash2(definition) }));
  }
  observe(o, "existing_order_dispatch_and_processing", { order: o.order, dispatches: o.dispatches, planned: o.planned, physicalProcessed: o.processing, attributedSource: o.attributed, unprocessedReturned: o.unprocessedReturned, meaning: "supplier stock and dispatch responsibility are linked views of the same material" });
  observe(o, "local_stock_and_other_reservation", { sourceId: o.localSourceId, physical: o.localStock, otherReservation: o.reservation, uomId: o.uomId });
  observe(o, "original_credit_and_current_portions", { credit: o.credit, uomId: o.uomId, custodyPartnerId: o.supplierId, ownershipPartnerId: o.ownerPartnerId, meaning: "same-lot other credit is not this original credit" });
  observe(o, "direct_create_purchase_component", { sourceBindingId: o.sourceBindingId, available: o.sourceAvailable, purchaseSupplierId: o.purchaseSupplierId, custodyPartnerId: o.supplierId, origin: o.origin, uomId: o.uomId, scope: "LOCAL\u51C6\u5907\u7EC4\u4EF6\u521D\u59CB\u6807\u7B7E\uFF0C\u975E\u73B0\u573A\u5B9E\u9645\u4E8B\u4EF6\uFF1B\u540E\u7531\u5177\u540Dalias\u5173\u8054\u539F\u4EF6\uFF0C\u8BE5id\u4E0D\u662Freceipt_source_binding\u5B9E\u4F53" });
  initializeDispatchDomain(o);
  initializeDirectDomain(o);
  initializeActualDomain(o);
  owners.set(token, o);
  return token;
}
function setSubcontractCustodyRole(token, role) {
  const o = owners.get(token);
  if (!o || !["coordinator", "reviewer", "warehouse", "commercial"].includes(role)) return false;
  if (o.role !== role) {
    o.role = role;
    o.epoch++;
  }
  return true;
}
function readable(o) {
  return Boolean(o && issuers.get(o.issuer) === o.token && !["denied", "offline"].includes(o.condition) && ["coordinator", "reviewer", "warehouse"].includes(o.role));
}
function subcontractCustodyView(token) {
  const o = owners.get(token);
  if (!o) return { state: "unavailable", role: "missing", condition: "missing", overview: null, candidates: null, registry: [], sourceEvidence: [] };
  const allowed = readable(o), q = quantities(o), creditKnown = allowed && o.condition !== "missing_credit", allocationKnown = allowed && o.condition !== "missing_allocations", reservationKnown = allowed && o.condition !== "missing_reservations";
  return { edition: CUSTODY_SOURCE_EDITION, label: "DEMO-P13.02-EXISTING-100", state: allowed ? "readable" : "unavailable", ownerId: o.ownerId, role: o.role, condition: o.condition, epoch: String(o.epoch), unit: { id: o.uomId, code: "kg", dimension: "mass", scale: 6 }, overview: allowed ? { planned: o.planned, dispatched: display(q.dispatched), physicalAtVendor: q.physicalOrder === null || !creditKnown && directDomainBindings(o.directOwner).length ? null : display(q.physicalOrder), responsibilityUnclosed: allocationKnown ? display(q.responsibility) : null, processedUnattributed: allocationKnown ? display(q.processedUnattributed) : null, localPhysical: o.localStock, localAvailable: reservationKnown ? display(q.localAvailable) : null, orderRemaining: display(q.orderRemaining), creditOriginal: o.credit.quantity, creditPhysical: creditKnown && q.creditPhysical !== null ? display(q.creditPhysical) : null, creditBindable: creditKnown && q.creditAvailable !== null ? display(q.creditAvailable) : null, sameLotOtherCredit: o.credit.sameLotOther, allVendorPhysical: creditKnown && q.allVendorPhysical !== null ? display(q.allVendorPhysical) : null } : null, candidates: allowed ? { order: copy9(o.order), supplierId: o.supplierId, purchaseSupplierId: o.purchaseSupplierId, ownerPartnerId: o.ownerPartnerId, localSourceId: o.localSourceId, sourceBindingId: o.sourceBindingId, sourceAvailable: o.sourceAvailable, origin: copy9(o.origin), sourcePlanAlias: copy9(o.sourcePlanAlias), sourceBindingIdMeaning: "LOCAL\u6570\u91CF\u8BD5\u7B97\u7EC4\u4EF6alias\uFF0C\u4E0D\u662Freceipt_source_binding\u5B9E\u4F53", credit: creditKnown ? { id: o.credit.id, createdAt: o.credit.createdAt, lotId: o.credit.lotId, present: copy9(o.credit.present), claimed: copy9(o.credit.claims), eligible: q.creditEligible ? textRanges(q.creditEligible) : null } : null, eventAlreadyUsed: o.eventUsed } : null, registry: allowed ? [...o.registry.values()].map(copy9) : [], sourceEvidence: allowed ? copy9(o.evidence) : [], physicalTaskPending: allowed && (subcontractDispatchPending(o.dispatchTaskOwner) || directDomainPending(o.directOwner) || directActualDomainPending(o.directActualOwner)), writeAdmission: false };
}
function readSubcontractCustodyDocument(token, reference, role) {
  const o = owners.get(token);
  if (!readable(o) || !reference || !o.registry.has(role)) return null;
  const d = o.documents.get(reference.id);
  if (d?.role === "direct_actual_result" && !directActualDomainResultReadable(o.directActualOwner, d.body.key)) return null;
  if (d?.role === "direct_result" && !directDomainResultReadable(o.directOwner, d.body.key)) return null;
  if (d?.role === "dispatch_result" && !subcontractDispatchResultReadable(o.dispatchTaskOwner, d.body.key)) return null;
  const p = o.registry.get(role);
  return d && d.role === role && d.ref.contentSchemaRevisionId === p.id && issuers.get(d.issuer) === token && canonical(d.ref) === canonical(reference) && sha256(d.bytes) === reference.contentDigest ? { role, reference: copy9(d.ref), bytes: d.bytes, body: copy9(d.body), writeAdmission: false } : null;
}
function initializeDispatchDomain(o) {
  const version = () => ({ id: id6(), expectedVersion: "9007199254741005" }), rootIds = Array.from({ length: 20 }, () => id6());
  o.dispatchDomain = { lotId: id6(), companyLocation: { id: id6(), warehouseId: id6(), siteId: id6(), legalEntityId: id6(), kind: "company_stock", custodyPartnerId: o.ownerPartnerId }, vendorLocation: { id: id6(), warehouseId: id6(), siteId: id6(), kind: "subcontract", custodyPartnerId: o.supplierId }, sourceParent: { id: o.localSourceId, expectedVersion: "9007199254741005" }, sourceChild: version(), sourceAvailability: version(), groupId: id6(), rootIds, sourceRootIds: [...rootIds], targetRootIds: [], targetParent: null, targetChild: null, targetAvailability: null, targetNative: "0", targetPieces: "0", reservation: { id: id6(), dimensionId: id6(), ownerOrderId: id6(), parentVersion: "9007199254741007", dimensionVersion: "9007199254741009", native: "10", pieces: "5", rootIds: rootIds.slice(0, 5) }, agreement: { id: id6(), version: "9007199254741011", supplierId: o.supplierId, jobKind: "process", processRevisionId: id6(), specRevisionId: id6(), uomId: o.uomId, status: "published", price8: "12.50000000", orderReferencePrice4: "12.5000", validFrom: "2026-10-01", validTo: "2027-01-01" }, policy: { id: id6(), version: "1", allowHoldLocationTransfer: true, allowNewProcessing: false, preserveOriginalLotGroupOrigin: true, scope: "\u672C\u79C1\u6709\u660E\u786E\u5382\u5185hold\u539F\u6599\u5230\u5177\u540D\u52A0\u5DE5\u65B9\u4FDD\u7BA1\u4F4D\uFF1B\u4EC5\u5B9E\u9645\u4F4D\u7F6E\u8F6C\u79FB\uFF0C\u4E0D\u6388\u52A0\u5DE5/\u653E\u884C" }, handoverFile: { revisionId: id6(), name: "DEMO-\u5382\u5185\u539F\u6599\u5230\u59D4\u5916\u4FDD\u7BA1\u4F4D-\u4EA4\u63A5\u539F\u89C2\u5BDF.txt", bytes: "LOCAL\u5408\u6210\u539F\u4EA4\u63A5\u6765\u6E90\uFF1A\u5382\u5185\u539F\u6279\u539F\u7FA4\u7EC4\u4EA4\u5177\u540D\u52A0\u5DE5\u65B9\u4FDD\u7BA1\uFF1B\u4E0D\u8868\u793A\u8D28\u91CF\u653E\u884C\u6216\u6B63\u5F0F\u6587\u4EF6\u4E0A\u4F20\u3002", mediaType: "text/plain", state: "captured_private_local", nativeUploadAdmission: false } };
  const d = o.dispatchDomain;
  d.ownershipMapping = { legalEntityId: d.companyLocation.legalEntityId, ownerPartnerId: o.ownerPartnerId, rawOwnerPartnerId: null, scope: "\u672C\u79C1\u6709\u516C\u53F8\u6CD5\u4EBA\u5230\u81EA\u8EABbusiness_partner\u6620\u5C04\uFF1B\u4E0D\u62FFraw NULL\u586B\u5FC5\u586BUUID" };
  d.handoverFile.contentDigest = sha256(d.handoverFile.bytes);
  d.policyReference = observe(o, "explicit_local_hold_transfer_policy", { policy: copy9(d.policy) });
  d.groupEvidence = observe(o, "company_source_group_and_other_reservation", { lotId: d.lotId, uomId: o.uomId, companyLocation: d.companyLocation, sourceParent: d.sourceParent, sourceChild: d.sourceChild, sourceAvailability: d.sourceAvailability, groupId: d.groupId, nativeQuantity: "40", pieceCount: "20", lengthMm: "2000", weightKgPerPiece: "2", reservation: d.reservation, rootIds: d.rootIds, meaning: "\u672C\u5E9340\u4E0D\u662Freceive\u6848\u4F8B\u4F9B\u5E94\u5546\u672A\u52A0\u5DE540\uFF1B\u53CC\u8F74\u9884\u7EA6\u4E0E\u539F\u91CF\u6D4B\u72EC\u7ACB\u767B\u8BB0" });
  d.sourceReference = observe(o, "dispatch_source_roots_and_destination", { order: copy9(o.order), agreement: d.agreement, companyLocation: d.companyLocation, vendorLocation: d.vendorLocation, ownershipPartnerId: o.ownerPartnerId, ownershipMapping: d.ownershipMapping, sourceQuality: "hold", targetParent: null, targetChild: null, targetAvailability: null, targetAbsenceScope: "\u672C\u79C1\u6709\u5B8C\u6574\u5E93\u5B58\u4ED3\u5E93\uFF0C\u5BF9\u6B64lot/uom/group/\u8D27\u6743/\u4FDD\u7BA1\u4F4D\u7F6E\u786E\u65E0\u884C", handoverFile: d.handoverFile, policy: d.policy, policyReference: d.policyReference });
  o.dispatchTaskOwner = openSubcontractDispatchTask({ current: () => dispatchCurrent(o), issue: (role, body) => issue(o, role, body), begin: () => ({ documents: new Map(o.documents), evidence: copy9(o.evidence), epoch: o.epoch, sourceEpoch: o.sourceEpoch, localStock: o.localStock, order: copy9(o.order), dispatches: copy9(o.dispatches), domain: copy9(o.dispatchDomain) }), rollback: (saved) => {
    o.documents = saved.documents;
    o.evidence = saved.evidence;
    o.epoch = saved.epoch;
    o.sourceEpoch = saved.sourceEpoch;
    o.localStock = saved.localStock;
    o.order = saved.order;
    o.dispatches = saved.dispatches;
    o.dispatchDomain = saved.domain;
  }, commit: () => true, apply: (business, binding, key2) => applyDispatch(o, business, binding, key2) });
}
function peerPendingTask(o, own) {
  return [["dispatch", subcontractDispatchPending(o.dispatchTaskOwner)], ["direct_binding", directDomainPending(o.directOwner)], ["direct_actual", directActualDomainPending(o.directActualOwner)]].find(([kind, pending]) => kind !== own && pending)?.[0] ?? null;
}
function dispatchCurrent(o) {
  const d = o.dispatchDomain, q = quantities(o), reservedRoots = d.reservation.rootIds;
  return { readable: readable(o), role: o.role, condition: q.sourceBroken ? "missing_credit" : o.condition, otherPending: directDomainPending(o.directOwner) || directActualDomainPending(o.directActualOwner), otherPendingTask: peerPendingTask(o, "dispatch"), tenantId: o.tenantId, sourceFrame: String(o.sourceEpoch), actorId: o.actors[o.role] ?? null, authorActorId: o.actors.coordinator, order: copy9(o.order), orderRemaining: display(q.orderRemaining), orderKind: "process", ownershipMapping: copy9(d.ownershipMapping), supplierId: o.supplierId, ownerPartnerId: o.ownerPartnerId, uomId: o.uomId, source: copy9(d.sourceReference), companyLocation: copy9(d.companyLocation), vendorLocation: copy9(d.vendorLocation), agreement: copy9(d.agreement), policy: copy9(d.policy), policyReference: copy9(d.policyReference), groupEvidence: copy9(d.groupEvidence), handoverFile: copy9(d.handoverFile), otherReservation: { ...copy9(d.reservation), native: o.reservation, pieces: d.reservation.pieces, bridgeState: o.reservation === d.reservation.native ? "complete" : "unbridged_parent_delta" }, stock: { lotId: d.lotId, quality: "hold", sourceParent: copy9(d.sourceParent), sourceChild: copy9(d.sourceChild), sourceAvailability: copy9(d.sourceAvailability), groupId: d.groupId, sourceNative: o.localStock, sourcePieces: String(d.sourceRootIds.length), freeRootIds: d.sourceRootIds.filter((x) => !reservedRoots.includes(x)), sourceRootIds: copy9(d.sourceRootIds), targetRootIds: copy9(d.targetRootIds), targetParent: copy9(d.targetParent), targetChild: copy9(d.targetChild), targetAvailability: copy9(d.targetAvailability), targetNative: d.targetNative, targetPieces: d.targetPieces, bucketIdentityDigest: hash2(["LOCAL-vendor-bucket", d.vendorLocation.id, d.lotId, o.uomId, o.ownerPartnerId, o.supplierId, "hold"]) } };
}
function applyDispatch(o, business, binding, key2) {
  const c = dispatchCurrent(o), d = o.dispatchDomain, q = decimal(binding.totals.native), pc = BigInt(binding.totals.pieces), selected2 = binding.rows.flatMap((r) => r.sourceRootIds);
  if (!q || q <= 0n || new Set(selected2).size !== selected2.length || BigInt(selected2.length) !== pc || selected2.some((x) => !c.stock.freeRootIds.includes(x)) || q > decimal(o.localStock) - decimal(o.reservation) || q > decimal(c.orderRemaining) || hash2(c.stock) !== hash2(binding.stock)) return { status: "blocked", message: "\u5F53\u524D\u5382\u5185\u5177\u4F53\u81EA\u7531\u539F\u6839/\u5B9E\u9645parent\u5408\u8BA1\u6216\u7248\u672C\u4E0D\u7B26" };
  const before = copy9(c.stock), now = (/* @__PURE__ */ new Date()).toISOString(), dispatchId = id6(), txnId = id6(), dispatchLineIds = [], dimensionAllocations = [], ledgerLines = [], wasMissing = !d.targetParent;
  const immutable = (objectType, value) => ({ objectType, objectKey: { tenant_id: o.tenantId, id: value }, versionKind: "no_independent_version" }), mutable = (objectType, row, column = "row_version") => ({ objectType, objectKey: { tenant_id: o.tenantId, id: row.id }, versionKind: "physical_column", version: row.expectedVersion, versionColumn: column });
  if (wasMissing) {
    d.targetParent = { id: id6(), expectedVersion: "1" };
    d.targetChild = { id: id6(), expectedVersion: "1" };
    d.targetAvailability = { id: id6(), expectedVersion: "1" };
  } else for (const row of [d.targetParent, d.targetChild, d.targetAvailability]) row.expectedVersion = String(BigInt(row.expectedVersion) + 1n);
  for (const row of [d.sourceParent, d.sourceChild, d.sourceAvailability]) row.expectedVersion = String(BigInt(row.expectedVersion) + 1n);
  const committed = [mutable("subcontract_dispatch", { id: dispatchId, expectedVersion: "1" }), immutable("inventory_txn", txnId)];
  for (const row of binding.rows) {
    const lineId = id6(), negative = { id: id6(), createdAt: now }, positive2 = { id: id6(), createdAt: now };
    dispatchLineIds.push(lineId);
    o.dispatches.push({ id: dispatchId, lineId, quantity: row.quantity, lotId: d.lotId, sourceRootIds: copy9(row.sourceRootIds) });
    committed.push(immutable("subcontract_dispatch_line", lineId), immutable("inventory_txn_line", negative.id), immutable("inventory_txn_line", positive2.id));
    for (const [line, parent, child, sign] of [[negative, d.sourceParent, d.sourceChild, "-"], [positive2, d.targetParent, d.targetChild, ""]]) {
      const allocationId = id6();
      dimensionAllocations.push({ allocationId, txnLine: line, parentBalanceId: parent.id, dimensionBalanceId: child.id, dimensionGroupId: d.groupId, signedPieceDelta: sign + row.pieceCount });
      committed.push(immutable("inventory_dimension_txn_allocation", allocationId));
      ledgerLines.push({ ...line, dispatchLineId: lineId, parentBalanceId: parent.id, locationId: sign ? d.companyLocation.id : d.vendorLocation.id, lotId: d.lotId, groupId: d.groupId, uomId: o.uomId, signedNative: sign + row.quantity, signedPieces: sign + row.pieceCount, sourceRootIds: copy9(row.sourceRootIds) });
    }
  }
  o.localStock = display(decimal(o.localStock) - q);
  d.targetNative = display(decimal(d.targetNative) + q);
  d.targetPieces = String(BigInt(d.targetPieces) + pc);
  d.sourceRootIds = d.sourceRootIds.filter((x) => !selected2.includes(x));
  d.targetRootIds.push(...selected2);
  o.order.expectedVersion = String(BigInt(o.order.expectedVersion) + 1n);
  o.epoch++;
  o.sourceEpoch++;
  committed.push(mutable("subcontract_order", o.order), mutable("inventory_balance", d.sourceParent), mutable("inventory_balance", d.targetParent), mutable("inventory_dimension_balance", d.sourceChild, "lifecycle_version"), mutable("inventory_dimension_balance", d.targetChild, "lifecycle_version"), mutable("inventory_dimension_availability_state", d.sourceAvailability, "lifecycle_version"), mutable("inventory_dimension_availability_state", d.targetAvailability, "lifecycle_version"));
  const resolutionIds = [id6(), id6()];
  committed.push(...resolutionIds.map((x) => immutable("inventory_dimension_availability_resolution", x)));
  d.sourceReference = observe(o, "actual_local_dispatch_current", { key: key2, dispatchId, inventoryTxnId: txnId, sourceNative: o.localStock, targetNative: d.targetNative, sourceRootIds: d.sourceRootIds, targetRootIds: d.targetRootIds, order: copy9(o.order), meaning: "\u5382\u5185\u6E90\u771F\u5B9E\u51CF\u3001\u4F9B\u5E94\u5546\u76EE\u6807\u771F\u5B9E\u589E\uFF1B\u539Flot/group/hold/\u8D27\u6743\u5B88\u6052\uFF0C\u8D23\u4EFB\u4E3A\u540C\u4EFD\u7269\u6599\u5173\u7CFB" });
  const after = dispatchCurrent(o);
  return { status: "applied", outcome: { dispatchId, dispatchLineIds, inventoryTxnId: txnId, dimensionAllocations, createdGroupMappings: [] }, committedObjects: committed, ledgerMutation: { kind: "company_stock_to_vendor_custody", key: key2, lines: ledgerLines, before, after: after.stock, totals: copy9(binding.totals), newTargetRows: wasMissing ? 3 : 0, resolutionIds, localPhysicalAfter: o.localStock, vendorPhysicalOrderAfter: display(quantities(o).physicalOrder), responsibilityAfter: display(quantities(o).responsibility), processedUnattributedUnchanged: display(quantities(o).processedUnattributed), qualityBefore: "hold", qualityAfter: "hold", newQualityOriginCount: 0, newProcessingInputCount: 0, newGroupCount: 0, otherReservationUnchanged: copy9(d.reservation) } };
}
function subcontractDispatchView(token) {
  const o = owners.get(token);
  return o ? subcontractDispatchTaskView(o.dispatchTaskOwner) : { state: "unavailable", drafts: [], results: [], pending: null };
}
function makeCustodyDispatchInput(token) {
  const o = owners.get(token);
  return o ? makeSubcontractDispatchInput(o.dispatchTaskOwner) : null;
}
function saveCustodyDispatchDraft(token, input) {
  const o = owners.get(token);
  return o ? saveSubcontractDispatchDraft(o.dispatchTaskOwner, input) : { status: "unavailable" };
}
function approveCustodyDispatch(token) {
  const o = owners.get(token);
  return o ? approveSubcontractDispatch(o.dispatchTaskOwner) : { status: "unavailable" };
}
function executeCustodyDispatch(token, approval, options) {
  const o = owners.get(token);
  return o ? executeSubcontractDispatch(o.dispatchTaskOwner, approval, options) : { status: "unavailable" };
}
function queryCustodyDispatch(token, operation) {
  const o = owners.get(token);
  return o ? querySubcontractDispatch(o.dispatchTaskOwner, operation) : { status: "unavailable" };
}
function initializeDirectDomain(o) {
  o.directOwner = openDirectBindingDomain({ current: () => directSharedCurrent(o), issue: (role, body) => issue(o, role, body), observe: (kind, facts) => observe(o, kind, facts), documentBytes: (ref2) => o.documents.get(ref2.id)?.bytes ?? null, snapshot: () => ({ documents: new Map(o.documents), evidence: copy9(o.evidence), epoch: o.epoch, sourceEpoch: o.sourceEpoch, order: copy9(o.order), dispatches: copy9(o.dispatches), credit: copy9(o.credit) }), rollback: (s) => {
    o.documents = s.documents;
    o.evidence = s.evidence;
    o.epoch = s.epoch;
    o.sourceEpoch = s.sourceEpoch;
    o.order = s.order;
    o.dispatches = s.dispatches;
    o.credit = s.credit;
  }, appendBinding: (row) => {
    o.credit.claims.push(copy9(row.selection));
    o.dispatches.push({ id: row.dispatchId, lineId: row.dispatchLineId, quantity: row.quantity, stockEffectMode: "bind_existing", handoverId: row.handoverId });
    o.order.expectedVersion = String(BigInt(o.order.expectedVersion) + 1n);
    o.epoch++;
    o.sourceEpoch++;
    observe(o, "actual_local_direct_original_credit_claim", { key: row.key, handoverId: row.handoverId, order: copy9(o.order), originalCredit: { id: o.credit.id, createdAt: o.credit.createdAt }, selection: row.selection, meaning: "\u53EA\u8FFD\u52A0\u672C\u5355\u6765\u6E90\u5F52\u5C5E\uFF0C\u4E0D\u65B0\u589E\u91C7\u8D2D\u5B9E\u6536\u6216\u5E93\u5B58" });
  } }, { tenantId: o.tenantId, credit: copy9(o.credit), uomId: o.uomId, supplierId: o.supplierId, purchaseSupplierId: o.purchaseSupplierId, ownerPartnerId: o.ownerPartnerId, vendorLocation: copy9(o.dispatchDomain.vendorLocation) });
}
function directSharedCurrent(o) {
  const q = quantities(o);
  return { readable: readable(o), role: o.role, condition: q.sourceBroken ? "missing_credit" : o.condition, otherPending: subcontractDispatchPending(o.dispatchTaskOwner) || directActualDomainPending(o.directActualOwner), otherPendingTask: peerPendingTask(o, "direct_binding"), additionalRegisteredEvents: [...directActualDomainEvents(o.directActualOwner), ...o.externalPhysicalEvents], sourceFrame: String(o.sourceEpoch), tenantId: o.tenantId, actorId: o.actors[o.role] ?? null, authorActorId: o.actors.coordinator, order: copy9(o.order), orderRemaining: display(q.orderRemaining), supplierId: o.supplierId, purchaseSupplierId: o.purchaseSupplierId, ownerPartnerId: o.ownerPartnerId, uomId: o.uomId, credit: copy9(o.credit), nonDirectVendorNative: display(q.nonDirectPhysical), vendorLocation: copy9(o.dispatchDomain.vendorLocation), agreement: copy9(o.dispatchDomain.agreement), ownershipMapping: copy9(o.dispatchDomain.ownershipMapping), stock: { warehousePhysical: o.localStock, creditPhysical: q.creditPhysical === null ? null : display(q.creditPhysical), orderVendorNative: q.physicalOrder === null ? null : display(q.physicalOrder), allVendorNative: q.allVendorPhysical === null ? null : display(q.allVendorPhysical), responsibilityNative: display(q.responsibility), processedUnattributed: display(q.processedUnattributed), originalWarehouseParent: copy9(o.dispatchDomain.sourceParent), actualWarehouseToVendorTarget: copy9(o.dispatchDomain.targetParent) } };
}
function subcontractDirectBindingView(token) {
  const o = owners.get(token);
  return o ? directDomainView(o.directOwner) : { state: "unavailable", source: null, drafts: [], results: [], pending: null };
}
function makeCustodyDirectBindingInput(token) {
  const o = owners.get(token);
  return o ? makeDirectDomainInput(o.directOwner) : null;
}
function prepareCustodyDirectBinding(token) {
  const o = owners.get(token);
  return o ? prepareDirectBindingDomain(o.directOwner) : { status: "unavailable" };
}
function saveCustodyDirectBindingDraft(token, input) {
  const o = owners.get(token);
  return o ? saveDirectDomainDraft(o.directOwner, input) : { status: "unavailable" };
}
function approveCustodyDirectBinding(token) {
  const o = owners.get(token);
  return o ? approveDirectDomain(o.directOwner) : { status: "unavailable" };
}
function executeCustodyDirectBinding(token, approval, options) {
  const o = owners.get(token);
  return o ? executeDirectDomain(o.directOwner, approval, options) : { status: "unavailable" };
}
function queryCustodyDirectBinding(token, operation) {
  const o = owners.get(token);
  return o ? queryDirectDomain(o.directOwner, operation) : { status: "unavailable" };
}
function initializeActualDomain(o) {
  const d = o.dispatchDomain;
  o.directActualOwner = openDirectActualDomain({ current: () => actualSharedCurrent(o), issue: (role, body) => issue(o, role, body), observe: (kind, facts) => observe(o, kind, facts), documentBytes: (ref2) => o.documents.get(ref2.id)?.bytes ?? null, sourceChanged: (kind, facts) => {
    o.epoch++;
    o.sourceEpoch++;
    const alias2 = directActualDomainView(o.directActualOwner).source?.planningSource;
    if (alias2) {
      o.sourcePlanAlias = copy9(alias2);
      o.sourceAvailable = alias2.availableNative;
      o.eventUsed = alias2.eventUsed;
    }
    observe(o, kind, facts);
  }, snapshot: () => ({ documents: new Map(o.documents), evidence: copy9(o.evidence), epoch: o.epoch, sourceEpoch: o.sourceEpoch, order: copy9(o.order), dispatches: copy9(o.dispatches), sourceAvailable: o.sourceAvailable, eventUsed: o.eventUsed, sourcePlanAlias: copy9(o.sourcePlanAlias) }), rollback: (s) => {
    o.documents = s.documents;
    o.evidence = s.evidence;
    o.epoch = s.epoch;
    o.sourceEpoch = s.sourceEpoch;
    o.order = s.order;
    o.dispatches = s.dispatches;
    o.sourceAvailable = s.sourceAvailable;
    o.eventUsed = s.eventUsed;
    o.sourcePlanAlias = s.sourcePlanAlias;
  }, appendActual: (row) => {
    o.dispatches.push({ id: row.dispatchId, lineId: row.dispatchLineId, quantity: row.quantity, stockEffectMode: "create_actual", handoverId: row.handoverId, lotId: row.lotId, credit: copy9(row.credit) });
    o.order.expectedVersion = String(BigInt(o.order.expectedVersion) + 1n);
    o.sourceAvailable = row.planningSource.availableNative;
    o.eventUsed = row.planningSource.eventUsed;
    o.sourcePlanAlias = copy9(row.planningSource);
    o.epoch++;
    o.sourceEpoch++;
    observe(o, "actual_direct_vendor_receipt_once", { ...copy9(row), order: copy9(o.order), meaning: "\u539F\u4F4D\u65B0\u91C7\u8D2D\u5B9E\u6536\u4E00\u6B21\uFF1B\u672C\u5355\u6765\u6E90\u3001\u5E93\u5B58\u3001\u6B63credit\u4E3A\u540C\u4EFD\u7269\u6599\uFF0C\u4E0D\u65B0\u5EFA\u5382\u5185\u6B63\u8D1F\u5206\u5F55" });
  } }, { tenantId: o.tenantId, uomId: o.uomId, supplierId: o.supplierId, purchaseSupplierId: o.purchaseSupplierId, ownerPartnerId: o.ownerPartnerId, vendorLocation: copy9(d.vendorLocation), specRevisionId: d.agreement.specRevisionId, baselineDispatchLineId: o.dispatches[0].lineId, historicalActorId: o.actors.warehouse, legalEntityId: d.ownershipMapping.legalEntityId, planningComponentId: o.sourceBindingId });
  const alias = directActualDomainView(o.directActualOwner).source.planningSource;
  o.sourcePlanAlias = copy9(alias);
  o.origin = copy9(alias.origin);
  o.sourceAvailable = alias.availableNative;
  o.eventUsed = alias.eventUsed;
  observe(o, "direct_create_component_actual_alias", { alias: copy9(alias), meaning: "\u65E7LOCAL sourceBindingId\u53EA\u662F\u6570\u91CF\u51C6\u5907\u7EC4\u4EF6\u8EAB\u4EFD\uFF0C\u7ECF\u6B64\u663E\u5F0F\u8FDEA20\u5B9E\u9645PO/\u539F\u4EF6/\u4E8B\u4EF6\uFF1B\u4E0D\u540C\u91C7\u8D2D\u4EF6\u4E0D\u6D88\u8D39\u6B6420\uFF0C\u975E\u6B63\u5F0F\u4E1A\u52A1\u51C6\u5165" });
}
function actualSharedCurrent(o) {
  const c = directSharedCurrent(o);
  return { ...c, otherPending: subcontractDispatchPending(o.dispatchTaskOwner) || directDomainPending(o.directOwner), otherPendingTask: peerPendingTask(o, "direct_actual"), otherRegisteredEvents: [...directDomainEvents(o.directOwner), ...o.externalPhysicalEvents], siteId: o.dispatchDomain.companyLocation.siteId };
}
function subcontractDirectActualView(token) {
  const o = owners.get(token);
  return o ? directActualDomainView(o.directActualOwner) : { state: "unavailable", source: null, drafts: [], results: [], pending: null };
}
function makeCustodyDirectActualInput(token) {
  const o = owners.get(token);
  return o ? makeDirectActualDomainInput(o.directActualOwner) : null;
}
function saveCustodyDirectActualDraft(token, input) {
  const o = owners.get(token);
  return o ? saveDirectActualDomainDraft(o.directActualOwner, input) : { status: "unavailable" };
}
function approveCustodyDirectActual(token) {
  const o = owners.get(token);
  return o ? approveDirectActualDomain(o.directActualOwner) : { status: "unavailable" };
}
function executeCustodyDirectActual(token, a, options) {
  const o = owners.get(token);
  return o ? executeDirectActualDomain(o.directActualOwner, a, options) : { status: "unavailable" };
}
function queryCustodyDirectActual(token, operation) {
  const o = owners.get(token);
  return o ? queryDirectActualDomain(o.directActualOwner, operation) : { status: "unavailable" };
}
function selectCustodyDirectActualEvent(token, referenceId) {
  const o = owners.get(token);
  return o ? selectDirectActualDomainEvent(o.directActualOwner, referenceId) : { status: "unavailable" };
}
function observeCustodyDirectActualHold(token) {
  const o = owners.get(token);
  return o ? observeDirectActualDomainHold(o.directActualOwner) : { status: "unavailable" };
}
function setCustodyDirectActualHoldRead(token, missing) {
  const o = owners.get(token);
  return o ? setDirectActualDomainHoldRead(o.directActualOwner, missing) : { status: "unavailable" };
}
function setCustodyDirectActualReceiptState(token, withdrawn) {
  const o = owners.get(token);
  return o ? setDirectActualDomainReceiptState(o.directActualOwner, withdrawn) : { status: "unavailable" };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractPendingTaskMessage.js
var tasks = { dispatch: { title: "\u5382\u5185\u539F\u6599\u771F\u5B9E\u53D1\u51FA", query: "\u67E5\u8BE2\u672C\u6B21\u53D1\u51FA\u539F\u64CD\u4F5C" }, direct_binding: { title: "\u539F\u5B9E\u6536\u76F4\u4EA4\u7ED1\u5B9A", query: "\u67E5\u8BE2\u672C\u6B21\u76F4\u4EA4\u539F\u64CD\u4F5C" }, direct_actual: { title: "\u65B0\u91C7\u8D2D\u76F4\u4EA4\u5B9E\u6536", query: "\u67E5\u8BE2\u672C\u6B21\u65B0\u5B9E\u6536\u539F\u64CD\u4F5C" } };
function subcontractPendingTaskMessage(kind, currentTask) {
  const peer = Object.hasOwn(tasks, kind) ? tasks[kind] : { title: "\u53E6\u4E00\u5B9E\u7269\u4EFB\u52A1", query: "\u67E5\u8BE2\u539F\u64CD\u4F5C" };
  return `\u300C${peer.title}\u300D\u4ECD\u5F85\u6838\uFF0C\u8BF7\u5230\u8BE5\u4EFB\u52A1\u9009\u62E9\u201C${peer.query}\u201D\u53D6\u56DE\u539F\u7ED3\u679C\uFF1B${currentTask}\u4E0D\u501F\u5B83\u7684\u952E\u7EE7\u7EED\u3002`;
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/SubcontractDispatchWorkspace.jsx
var import_react = __toESM(require("react"), 1);
function SubcontractDispatchWorkspace({ owner, state: s, update }) {
  const v = subcontractDispatchView(owner), c = v.source, input = s.dispatchInput, last = v.drafts.at(-1), draft = last ? readSubcontractCustodyDocument(owner, last.reference, "dispatch_draft") : null, entry = v.results.find((r) => r.reference.id === s.dispatchResultId), result = entry ? readSubcontractCustodyDocument(owner, entry.reference, "dispatch_result") : null, approval = v.approval ? readSubcontractCustodyDocument(owner, v.approval.reference, "dispatch_approval") : null, source = result ? readSubcontractCustodyDocument(owner, result.body.sourceUsed, "dispatch_source") : null, resultApproval = result ? readSubcontractCustodyDocument(owner, result.body.approval, "dispatch_approval") : null;
  const edit = (key2, value) => update({ dispatchInput: { ...input, [key2]: value } }), rowEdit = (index, key2, value) => edit("lines", input.lines.map((r, i) => i === index ? { ...r, [key2]: value } : r));
  const completedEntry = v.approval ? v.results.find((r) => r.key === v.approval.key) : null, done = Boolean(completedEntry && !v.pending && !s.dispatchEditingNew), otherPending = Boolean(c?.otherPending), editor = v.state === "readable" && c.role === "coordinator" && !v.pending && !otherPending && !done;
  const free = c ? decimal(c.stock.sourceNative) - decimal(c.otherReservation.native) : 0n, remaining = c ? decimal(c.orderRemaining) : 0n, capacity = free < remaining ? free : remaining, canNew = done && c.role === "coordinator" && !otherPending && capacity >= decimal("2");
  const query = () => {
    const r = queryCustodyDispatch(owner, s.dispatchOperation);
    update(r.status === "recovered" ? { dispatchResultId: r.reference.id, dispatchOperation: null, dispatchEditingNew: false, dispatchNotice: "\u5DF2\u6309\u539F\u64CD\u4F5C\u8BFB\u56DE\u672C\u4EF6\u539F\u7ED3\u679C\uFF0C\u6CA1\u6709\u518D\u6B21\u53D1\u51FA\u3002" } : { dispatchNotice: "\u5F53\u524D\u4E0D\u53EF\u67E5\u8BE2\uFF0C\u4FDD\u7559\u539F\u64CD\u4F5C\uFF0C\u6062\u590D\u4ED3\u50A8\u8BFB\u53D6\u540E\u518D\u67E5\u3002" });
  };
  const startNew = () => {
    if (!canNew) return;
    const fresh = makeCustodyDispatchInput(owner);
    if (!fresh) return;
    const wanted = decimal(fresh.lines[0].quantity), q = wanted < capacity ? wanted : capacity, pc = q / decimal("2");
    fresh.lines[0].quantity = display(pc * decimal("2"));
    fresh.lines[0].pieceCount = String(pc);
    update({ dispatchPreviousInput: structuredClone(input), dispatchInput: fresh, dispatchApproval: null, dispatchOperation: null, dispatchEditingNew: true, dispatchResultOpen: false, dispatchNotice: "\u5DF2\u660E\u786E\u5F00\u59CB\u53E6\u4E00\u4EF6\u53D1\u51FA\u7A3F\uFF1B\u524D\u4EF6\u8F93\u5165\u4E0E\u539F\u7ED3\u679C\u4FDD\u7559\uFF0C\u65B0\u7A3F\u987B\u91CD\u65B0\u4FDD\u5B58\u548C\u72EC\u7ACB\u590D\u6838\u3002" });
  };
  return /* @__PURE__ */ import_react.default.createElement("section", { className: "subcontract-custody surface", "aria-label": "\u5382\u5185\u539F\u6599\u771F\u5B9E\u53D1\u51FA\u672C\u5730\u4EFB\u52A1" }, /* @__PURE__ */ import_react.default.createElement("h3", null, "\u628A\u8FD9\u4EFD\u5382\u5185\u539F\u6599\u4EA4\u5230\u52A0\u5DE5\u65B9"), /* @__PURE__ */ import_react.default.createElement("p", null, "\u672C\u4EFB\u52A1\u4F7F\u7528\u4E0A\u65B9\u65E2\u6709\u5355\u7684\u5382\u5185\u6765\u6E90\uFF0C\u6309\u539F\u6279\u3001\u539F\u7FA4\u7EC4\u548C\u8D27\u6743\u8F6C\u4F4D\u3002\u6765\u6E90\u8BD5\u7B97\u53EA\u4F5C\u51C6\u5907\uFF1B\u672C\u533A\u4FDD\u5B58\u5B8C\u6574\u7A3F \u2192 \u72EC\u7ACB\u590D\u6838 \u2192 \u4ED3\u50A8\u5B9E\u9645\u53D1\u51FA \u2192 \u8BFB\u53D6\u672C\u4EF6\u539F\u7ED3\u679C\u3002\u8F6C\u79FB\u6210\u529F\u4E0D\u4EE3\u8868\u53EF\u52A0\u5DE5\u6216\u8D28\u91CF\u653E\u884C\u3002"), v.state === "readable" ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-kpis" }, [["\u5382\u5185\u539F\u6599", c.stock.sourceNative + " kg / " + c.stock.sourcePieces + "\u6839"], ["\u4ED6\u5355\u539F\u9884\u7EA6", c.otherReservation.native + " kg / " + c.otherReservation.pieces + "\u6839"], ["\u672C\u4EF6\u4F9B\u5E94\u5546\u76EE\u6807", c.stock.targetNative + " kg / " + c.stock.targetPieces + "\u6839"], ["\u8BA2\u5355\u5269\u4F59\u6765\u6E90\u989D\u5EA6", c.orderRemaining + " kg"]].map(([label, value]) => /* @__PURE__ */ import_react.default.createElement("div", { key: label }, /* @__PURE__ */ import_react.default.createElement("small", null, label), /* @__PURE__ */ import_react.default.createElement("strong", null, value)))), /* @__PURE__ */ import_react.default.createElement("p", null, "\u5382\u5185\u5E93\u4F4D\u4E0E\u4F9B\u5E94\u5546\u4FDD\u7BA1\u4F4D\u5206\u522B\u6709\u539F\u8EAB\u4EFD\uFF1B\u539Fhold\u4E0D\u53D8\u3002\u672C\u5730\u653F\u7B56\u53EA\u5141\u8BB8\u8FD9\u4EFD\u539F\u6599\u771F\u5B9E\u8F6C\u4F4D\uFF0C\u4E0D\u6388\u65B0\u52A0\u5DE5\u3002\u56FA\u5B9A\u534F\u8BAE\u6B63\u5F0F\u4EF7 ", c.agreement.price8, " CNY/kg\uFF1B\u8BA2\u5355\u53C2\u8003\u4EF7 ", c.agreement.orderReferencePrice4, " CNY/kg\uFF0C\u5206\u522B\u4FDD\u7559\u3002"), /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u6838\u5382\u5185\u6E90\u3001\u53CC\u8F74\u9884\u7EA6\u3001\u4F9B\u5E94\u5546\u76EE\u6807\u548C\u672C\u5730\u653F\u7B56\u539F\u4EF6"), /* @__PURE__ */ import_react.default.createElement("pre", null, JSON.stringify(c, null, 2))), v.pending ? /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react.default.createElement("strong", null, "\u672C\u4EF6\u53D1\u51FA\u56DE\u663E\u5F85\u6838"), /* @__PURE__ */ import_react.default.createElement("p", null, "\u53EA\u67E5\u8BE2\u8FD9\u6B21\u539F\u64CD\u4F5C\uFF0C\u4E0D\u518D\u6B21\u53D1\u51FA\uFF0C\u4E5F\u4E0D\u5F00\u59CB\u53E6\u4E00\u4EF6\u3002"), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button primary", disabled: c.role !== "warehouse" || !s.dispatchOperation, onClick: query }, "\u67E5\u8BE2\u672C\u6B21\u53D1\u51FA\u539F\u64CD\u4F5C"), /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u6838\u5F85\u6838\u64CD\u4F5C\u7684\u539F\u59CB\u6807\u8BC6"), /* @__PURE__ */ import_react.default.createElement("code", null, v.pending.key))) : done ? /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react.default.createElement("strong", null, "\u672C\u4EF6\u5DF2\u53D1\u51FA\u5B8C\u6210"), /* @__PURE__ */ import_react.default.createElement("p", null, "\u539F\u7ED3\u679C\u5DF2\u4FDD\u5B58\uFF1B\u67E5\u770B\u5B8C\u6210\u4F9D\u636E\uFF0C\u6216\u7531\u534F\u8C03\u5C97\u660E\u786E\u5F00\u59CB\u53E6\u4E00\u4EF6\u3002\u53E6\u4E00\u4EF6\u4ECD\u9700\u91CD\u65B0\u590D\u6838\u3002"), /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button primary", onClick: () => update({ dispatchResultId: completedEntry.reference.id, dispatchResultOpen: true, dispatchNotice: "\u5DF2\u6253\u5F00\u672C\u4EF6\u51BB\u7ED3\u539F\u7ED3\u679C\u3002" }) }, "\u67E5\u770B\u672C\u4EF6\u53D1\u51FA\u539F\u7ED3\u679C"), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button", disabled: !canNew, onClick: startNew }, "\u53E6\u529E\u65B0\u4EF6")), c.role !== "coordinator" ? /* @__PURE__ */ import_react.default.createElement("p", null, "\u53E6\u529E\u65B0\u4EF6\u8BF7\u5207\u59D4\u5916\u534F\u8C03\u5C97\u3002") : !canNew && /* @__PURE__ */ import_react.default.createElement("p", null, otherPending ? subcontractPendingTaskMessage(c.otherPendingTask, "\u672C\u53D1\u51FA\u4EFB\u52A1") : "\u5F53\u524D\u539F\u6599\u81EA\u7531\u91CF\u6216\u8BA2\u5355\u4F59\u91CF\u4E0D\u8DB3\uFF0C\u53E6\u4EF6\u987B\u5148\u8865\u9F50\u51C6\u786E\u6765\u6E90\u3002")) : otherPending ? /* @__PURE__ */ import_react.default.createElement("p", null, subcontractPendingTaskMessage(c.otherPendingTask, "\u672C\u53D1\u51FA\u4EFB\u52A1")) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, input && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-controls" }, [["businessDate", "\u53D1\u51FA\u7ECF\u8425\u65E5"], ["dispatchedAt", "\u5B9E\u9645\u53D1\u51FA\u65F6\u523B\uFF08\u542B\u65F6\u533A\uFF09"], ["reason", "\u672C\u6B21\u53D1\u51FA\u539F\u56E0"]].map(([key2, label]) => /* @__PURE__ */ import_react.default.createElement("label", { key: key2 }, label, /* @__PURE__ */ import_react.default.createElement("input", { value: input[key2], disabled: !editor, onChange: (e) => edit(key2, e.target.value) })))), input.lines.map((row, index) => /* @__PURE__ */ import_react.default.createElement("fieldset", { key: index }, /* @__PURE__ */ import_react.default.createElement("legend", null, "\u5B9E\u9645\u53D1\u51FA\u884C ", index + 1), /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-controls" }, [["clientLineKey", "\u7A33\u5B9A\u53D1\u51FA\u884C\u952E"], ["quantity", "\u539F\u751F\u6570\u91CF kg"], ["pieceCount", "\u539F\u7FA4\u7EC4\u6839\u6570"]].map(([key2, label]) => /* @__PURE__ */ import_react.default.createElement("label", { key: key2 }, label, /* @__PURE__ */ import_react.default.createElement("input", { value: row[key2], disabled: !editor, onChange: (e) => rowEdit(index, key2, e.target.value) })))), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button", disabled: !editor || input.lines.length === 1, onClick: () => edit("lines", input.lines.filter((_, i) => i !== index)) }, "\u79FB\u9664\u53D1\u51FA\u884C ", index + 1))), /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button", disabled: !editor || input.lines.length >= 500, onClick: () => {
    let next2 = 1;
    while (input.lines.some((row) => row.clientLineKey === "dispatch-line-" + next2)) next2++;
    edit("lines", [...input.lines, { clientLineKey: "dispatch-line-" + next2, quantity: "2", pieceCount: "1" }]);
  } }, "\u6DFB\u52A0\u5B9E\u9645\u53D1\u51FA\u884C"), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button", disabled: !editor, onClick: () => {
    const fresh = makeCustodyDispatchInput(owner);
    if (fresh) update({ dispatchInput: fresh, dispatchNotice: "\u5DF2\u660E\u786E\u6309\u5F53\u524D\u6E90\u91CD\u51C6\u5907\uFF1B\u65E7\u539F\u4EF6\u4FDD\u7559\u3002" });
  } }, "\u6309\u5F53\u524D\u5382\u5185\u6E90\u91CD\u51C6\u5907\u53D1\u51FA\u7A3F"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button", disabled: !editor || !input, onClick: () => {
    const r = saveCustodyDispatchDraft(owner, input);
    update({ dispatchNotice: r.reference ? "\u5B8C\u6574\u53D1\u51FA\u7A3F\u5DF2\u4FDD\u5B58 v" + r.version + "\uFF0C\u4EA4\u72EC\u7ACB\u590D\u6838\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u4FDD\u5B58\uFF0C\u4FDD\u8F93\u5165\u3002" });
  } }, "\u4FDD\u5B58\u5B8C\u6574\u672C\u5730\u53D1\u51FA\u7A3F"), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button", disabled: c.role !== "reviewer" || !!v.pending || !last, onClick: () => {
    const r = approveCustodyDispatch(owner);
    update(r.status === "approved" ? { dispatchApproval: r.token, dispatchNotice: "\u72EC\u7ACB\u672C\u5730\u590D\u6838\u5DF2\u7ED1\u5B9A\u5F53\u524D\u5B8C\u6574\u7A3F\u3001\u6765\u6E90\u548C\u8F6C\u4F4D\u653F\u7B56\uFF0C\u4EA4\u4ED3\u50A8\u5B9E\u9645\u53D1\u51FA\u3002" } : { dispatchNotice: r.message ?? "\u5F53\u524D\u4E0D\u53EF\u6279\u51C6\u3002" });
  } }, "\u72EC\u7ACB\u590D\u6838\u5F53\u524D\u53D1\u51FA\u7A3F"), /* @__PURE__ */ import_react.default.createElement("label", null, /* @__PURE__ */ import_react.default.createElement("input", { type: "checkbox", checked: s.dispatchLoseReply, disabled: c.role !== "warehouse" || !!v.pending, onChange: (e) => update({ dispatchLoseReply: e.target.checked }) }), "\u6A21\u62DF\u5B9E\u9645\u53D1\u51FA\u56DE\u663E\u4E22\u5931"), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "button primary", disabled: c.role !== "warehouse" || !s.dispatchApproval || v.approval?.stale, onClick: () => {
    const r = executeCustodyDispatch(owner, s.dispatchApproval, { loseReply: s.dispatchLoseReply });
    update(r.status === "unknown" ? { dispatchOperation: r.operation ?? s.dispatchOperation, dispatchEditingNew: false, dispatchNotice: "\u672C\u4EF6\u53D1\u51FA\u56DE\u663E\u5F85\u6838\uFF0C\u4FDD\u7559\u539F\u64CD\u4F5C\uFF0C\u53EA\u67E5\u8BE2\u3002" } : r.status === "committed" ? { dispatchResultId: r.reference.id, dispatchEditingNew: false, dispatchNotice: r.repeated ? "\u5DF2\u8BFB\u53D6\u539F\u952E\u539F\u7ED3\u679C\uFF0C\u6CA1\u6709\u7B2C\u4E8C\u6B21\u53D1\u51FA\u3002" : "\u672C\u5730\u5B9E\u9645\u53D1\u51FA\u5B8C\u6210\uFF1A\u5382\u5185\u6E90\u51CF\u3001\u4F9B\u5E94\u5546\u76EE\u6807\u589E\uFF0C\u539F\u6279\u7FA4\u7EC4\u53CAhold\u4FDD\u6301\u3002" } : { dispatchNotice: r.message ?? "\u5F53\u524D\u4E0D\u53EF\u529E\u7406\uFF0C\u4FDD\u539F\u6279\u51C6\u3002" });
  } }, "\u6309\u539F\u6279\u51C6\u5B9E\u9645\u53D1\u51FA"))), s.dispatchPreviousInput && /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u6838\u524D\u4EF6\u8F93\u5165\u4FDD\u7559\u5FEB\u7167"), /* @__PURE__ */ import_react.default.createElement("pre", null, JSON.stringify(s.dispatchPreviousInput, null, 2))), draft && /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u8BFB\u53D6\u6700\u65B0\u5B8C\u6574\u53D1\u51FA\u7A3F\u539F\u5B57\u8282"), /* @__PURE__ */ import_react.default.createElement("pre", null, draft.bytes)), approval && /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u8BFB\u53D6\u5F53\u524D\u72EC\u7ACB\u672C\u5730\u6279\u51C6\u539F\u5B57\u8282"), /* @__PURE__ */ import_react.default.createElement("pre", null, approval.bytes)), v.approval && /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u6838\u5F53\u524D\u6279\u51C6\u6807\u8BC6\u4E0E\u6765\u6E90\u72B6\u6001"), /* @__PURE__ */ import_react.default.createElement("p", null, /* @__PURE__ */ import_react.default.createElement("code", null, v.approval.key), "\uFF1B", done ? "\u672C\u4EF6\u5DF2\u5B8C\u6210\uFF0C\u539F\u6279\u51C6\u4EC5\u4F9B\u8FFD\u6EAF\u3002" : v.approval.stale ? "\u5F53\u524D\u6E90\u5DF2\u53D8\u5316\uFF0C\u672A\u529E\u7406\u7A3F\u987B\u91CD\u65B0\u6838\u5BF9\u3002" : "\u5F53\u524D\u5B8C\u6574\u7A3F\u4E0E\u6765\u6E90\u4E00\u81F4\u3002")), v.results.length > 0 && /* @__PURE__ */ import_react.default.createElement("label", null, "\u672C\u5730\u5B9E\u9645\u53D1\u51FA\u539F\u7ED3\u679C", /* @__PURE__ */ import_react.default.createElement("select", { value: s.dispatchResultId ?? "", onChange: (e) => update({ dispatchResultId: e.target.value, dispatchResultOpen: false }) }, /* @__PURE__ */ import_react.default.createElement("option", { value: "" }, "\u9009\u62E9\u539F\u53D1\u51FA"), v.results.map((r, index) => /* @__PURE__ */ import_react.default.createElement("option", { key: r.reference.id, value: r.reference.id }, "\u7B2C", index + 1, "\u4EF6 \xB7 \u5B9E\u9645\u53D1\u51FA")))), result && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("p", null, /* @__PURE__ */ import_react.default.createElement("strong", null, "\u672C\u4EF6\u5B9E\u9645\u53D1\u51FA ", result.body.actualLocalLedgerMutation.totals.native, "kg / ", result.body.actualLocalLedgerMutation.totals.pieces, "\u6839"), "\u3002\u672C\u4EF6\u539F\u7ED3\u679C\uFF1A\u5382\u5185\u4F59", result.body.actualLocalLedgerMutation.localPhysicalAfter, "kg\uFF0C\u672C\u5355\u5728\u5916\u5B9E\u7269", result.body.actualLocalLedgerMutation.vendorPhysicalOrderAfter, "kg\uFF0C\u6765\u6E90\u8D23\u4EFB\u672A\u7ED3", result.body.actualLocalLedgerMutation.responsibilityAfter, "kg\u3002\u5E93\u5B58\u4E0E\u8D23\u4EFB\u5BF9\u5E94\u540C\u4E00\u4EFD\u7269\u6599\uFF0C\u4E0D\u80FD\u76F8\u52A0\u3002"), /* @__PURE__ */ import_react.default.createElement("p", null, "\u539F\u7FA4\u7EC4\u4E0D\u53D8\uFF0C\u8D28\u91CF\u4FDD\u6301hold\uFF1B\u672A\u589E\u52A0\u8D28\u91CF\u521D\u751F\u91CF\u3001\u52A0\u5DE5\u8017\u7528\u6216\u4EA7\u51FA\u7FA4\u7EC4\u3002"), /* @__PURE__ */ import_react.default.createElement("details", { open: s.dispatchResultOpen, onToggle: (e) => {
    if (e.currentTarget.open !== Boolean(s.dispatchResultOpen)) update({ dispatchResultOpen: e.currentTarget.open });
  } }, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u5B9E\u9645\u53D1\u51FA\u539F\u7ED3\u679C\u5B57\u8282"), /* @__PURE__ */ import_react.default.createElement("code", null, "\u539F\u7ED3\u679C SHA-256 ", result.reference.contentDigest), /* @__PURE__ */ import_react.default.createElement("pre", null, result.bytes))), resultApproval && /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u539F\u6279\u51C6\u539F\u5B57\u8282"), /* @__PURE__ */ import_react.default.createElement("pre", null, resultApproval.bytes)), source && /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u5B8C\u6574\u53D1\u51FA\u6765\u6E90\u539F\u5B57\u8282"), /* @__PURE__ */ import_react.default.createElement("pre", null, source.bytes))) : /* @__PURE__ */ import_react.default.createElement("p", null, "\u5F53\u524D\u6765\u6E90/\u5C97\u4F4D/\u53D1\u884C\u65B9\u4E0D\u53EF\u6838\uFF0C\u9690\u85CF\u79C1\u6709\u8F93\u5165\u548C\u539F\u4EF6\uFF0C\u4FDD\u7559\u539F\u64CD\u4F5C\uFF1B\u6062\u590D\u540E\u4EC5\u67E5\u539F\u952E\u3002"), /* @__PURE__ */ import_react.default.createElement("p", { role: "status" }, v.state === "readable" ? s.dispatchNotice : "\u5F53\u524D\u4E0D\u663E\u793A\u79C1\u6709\u539F\u4EF6\u6216\u5F85\u6838\u952E\u3002"), /* @__PURE__ */ import_react.default.createElement("details", null, /* @__PURE__ */ import_react.default.createElement("summary", null, "\u6838\u51C6\u786E\u8EAB\u4EFD\u4E0E\u6B63\u5F0F\u63A5\u5165\u8FB9\u754C"), /* @__PURE__ */ import_react.default.createElement("p", null, "BUY03 subcontract.dispatch / AV458-703e12eb0ac49a74b92c\u3002\u4EC5\u79C1\u6709\u5408\u6210\u8D26\u672C\u6548\u529B\uFF0C\u5408\u6210\u4EA4\u63A5\u6587\u4EF6\u4E0D\u5192\u6B63\u5F0F\u4E0A\u4F20\uFF1B\u539Fnative R sourceUsed\u4ECDNULL\u3002\u672C\u5730\u5B9E\u9645\u6765\u6E90\u53E6\u5B58\uFF0C\u6B63\u5F0F\u517C\u5BB9\u3001\u53D1\u884C\u4E0E\u5B8C\u6574\u6CBB\u7406\u672A\u9A8C\u3002")));
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/SubcontractDirectBindingWorkspace.jsx
var import_react2 = __toESM(require("react"), 1);
function SubcontractDirectBindingWorkspace({ owner, state: s, update }) {
  const v = subcontractDirectBindingView(owner), c = v.source, ledger = c ? inspectDirectCreditLineage(c.lineage) : null, last = v.drafts.at(-1), draft = last ? readSubcontractCustodyDocument(owner, last.reference, "direct_draft") : null, approvedEntry = v.approval ? v.results.find((x) => x.key === v.approval.key) : null, done = Boolean(approvedEntry && !v.pending), selected2 = v.results.find((x) => x.reference.id === s.directResultId), result = selected2 ? readSubcontractCustodyDocument(owner, selected2.reference, "direct_result") : null, source = result ? readSubcontractCustodyDocument(owner, result.body.sourceUsed, "direct_source") : null, approval = result ? readSubcontractCustodyDocument(owner, result.body.approval, "direct_approval") : v.approval ? readSubcontractCustodyDocument(owner, v.approval.reference, "direct_approval") : null;
  const frozenBinding = source?.body.binding, proofRefs = frozenBinding ? [["\u539F\u5B9E\u6536\u8C31\u7CFB", frozenBinding.capture.lineageReference], ["\u539F\u5728\u573A\u8BC1\u660E", frozenBinding.capture.presenceReference], ["\u539F\u7269\u7406\u9009\u62E9", frozenBinding.capture.selectionReference], ["\u539F\u56FA\u5B9A\u4E8B\u4EF6", frozenBinding.eventReference], ["\u539F\u672C\u5730\u653F\u7B56", frozenBinding.policyReference]] : [], proofs = proofRefs.map(([label, ref2]) => ({ label, document: readSubcontractCustodyDocument(owner, ref2, "source_observation") }));
  const input = s.directInput, editor = v.state === "readable" && c.role === "coordinator" && !v.pending && !v.otherPending && !done;
  const captured = Boolean(c?.capture && c.capture.sourceFrame === c.sourceFrame);
  return /* @__PURE__ */ import_react2.default.createElement("section", { className: "subcontract-custody surface", "aria-label": "\u539F\u5B9E\u6536\u76F4\u4EA4\u7ED1\u5B9A\u672C\u5730\u4EFB\u52A1" }, /* @__PURE__ */ import_react2.default.createElement("h3", null, "\u628A\u539F\u5B9E\u6536\u7684\u8FD9\u4EFD\u76F4\u4EA4\u5F52\u5230\u672C\u5355"), /* @__PURE__ */ import_react2.default.createElement("p", null, "\u539F\u91C7\u8D2D\u5B9E\u6536\u5DF2\u53D1\u751F\uFF0C\u8FD9\u6B21\u53EA\u767B\u8BB0\u771F\u5B9E\u4EA4\u63A5\u4E8B\u4EF6\u548C\u672C\u5355\u6765\u6E90\u5F52\u5C5E\u3002\u539F\u6279\u3001\u539F\u5E93\u5B58\u53CA\u8D28\u91CF\u4FDD\u6301\uFF0C\u4F9B\u5E94\u5546\u603B\u5B9E\u7269\u4E0D\u4F1A\u56E0\u7ED1\u5B9A\u589E\u52A0\u3002\u5148\u6838\u5B8C\u6574\u539F\u4EFD\u989D \u2192 \u4FDD\u5B58\u5B8C\u6574\u7A3F \u2192 \u72EC\u7ACB\u590D\u6838 \u2192 \u4ED3\u50A8\u767B\u8BB0 \u2192 \u67E5\u770B\u539F\u7ED3\u679C\u3002"), v.state === "readable" ? /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "subcontract-custody-kpis" }, [["\u672C\u7B14\u539F\u6536\u8D27\u4ECD\u5728", ledger?.presence?.physicalNative ?? "\u5F85\u6838"], ["\u672C\u91C7\u8D2D\u5206\u91CF\u53EF\u7ED1\u5B9A", ledger?.presence?.sourceBindableNative ?? "\u5F85\u6838"], ["\u8BE5\u6279\u540C\u5E93\u4F4D\u5B9E\u7269", c.lineage.parent.physicalNative], ["\u5168\u90E8\u4F9B\u5E94\u5546\u5B9E\u7269", c.stock.allVendorNative]].map(([label, value]) => /* @__PURE__ */ import_react2.default.createElement("div", { key: label }, /* @__PURE__ */ import_react2.default.createElement("small", null, label), /* @__PURE__ */ import_react2.default.createElement("strong", null, value, " kg")))), /* @__PURE__ */ import_react2.default.createElement("p", null, "\u540C\u5E93\u4F4D\u8BE5\u6279\u8FD8\u542B\u53E6\u4E00\u6765\u6E9020kg\uFF0C\u4E0D\u80FD\u62FF\u5B83\u8865\u672C\u7B14\u539F\u6536\u8D27\u7684\u7F3A\u989D\u3002\u539F\u4EF6\u56FA\u5B9A\u8BB0\u5F55\u672C\u6B21\u5B8C\u6574", c.event.nativeQuantity, "kg\uFF1B\u539F\u5728\u91CF\u3001\u91C7\u8D2D\u6765\u6E90\u6216\u8BA2\u5355\u4F59\u91CF\u4E0D\u8DB3\u65F6\u4FDD\u7559\u539F\u8BC1\uFF0C\u4E0D\u6539\u5C0F\u4E8B\u4EF6\uFF0C\u4E5F\u4E0D\u6362\u4E8B\u4EF6\u952E\u91CD\u9886\u3002"), /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u6838\u539F\u5B9E\u6536\u3001\u91C7\u8D2D\u5206\u91CF\u3001\u5168\u65F6\u95F4credit\u4E0E\u771F\u5B9E\u4E8B\u4EF6\u4F9D\u636E"), /* @__PURE__ */ import_react2.default.createElement("pre", null, JSON.stringify({ lineage: c.lineage, event: c.event, eventReference: c.eventReference, registeredEvents: c.registeredEvents, capture: c.capture, policy: c.policy, policyReference: c.policyReference, ownershipMapping: c.ownershipMapping, file: c.file }, null, 2))), done ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react2.default.createElement("strong", null, "\u672C\u4EF6\u5DF2\u767B\u8BB0\u5B8C\u6210"), /* @__PURE__ */ import_react2.default.createElement("p", null, "\u539F\u4E8B\u4EF6\u5DF2\u4F7F\u7528\uFF1B\u53E6\u4E00\u4EF6\u987B\u5148\u53D6\u5F97\u53E6\u4E00\u4EFD\u771F\u5B9E\u4EA4\u63A5\u539F\u4EF6\u3002\u5F53\u524D\u53EF\u67E5\u770B\u672C\u4EF6\u51BB\u7ED3\u539F\u7ED3\u679C\u3002"), /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "button primary", onClick: () => update({ directResultId: approvedEntry.reference.id, directResultOpen: true, directNotice: "\u5DF2\u6253\u5F00\u672C\u4EF6\u51BB\u7ED3\u539F\u7ED3\u679C\u3002" }) }, "\u67E5\u770B\u672C\u4EF6\u76F4\u4EA4\u539F\u7ED3\u679C")) : v.pending ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react2.default.createElement("strong", null, "\u672C\u6B21\u767B\u8BB0\u56DE\u663E\u5F85\u6838"), /* @__PURE__ */ import_react2.default.createElement("p", null, "\u4EA4\u63A5\u53EF\u80FD\u5DF2\u7ECF\u767B\u8BB0\uFF0C\u53EA\u67E5\u539F\u64CD\u4F5C\uFF0C\u4E0D\u53E6\u5EFA\u65B0\u4EF6\u3002"), /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "button primary", disabled: c.role !== "warehouse" || !s.directOperation, onClick: () => {
    const r = queryCustodyDirectBinding(owner, s.directOperation);
    update(r.status === "recovered" ? { directResultId: r.reference.id, directOperation: null, directNotice: "\u5DF2\u6309\u539F\u64CD\u4F5C\u8BFB\u53D6\u539F\u7ED3\u679C\uFF0C\u6CA1\u6709\u91CD\u65B0\u7ED1\u5B9A\u3002" } : { directNotice: "\u5F53\u524D\u4E0D\u53EF\u67E5\u8BE2\uFF0C\u4FDD\u7559\u539F\u64CD\u4F5C\uFF0C\u6062\u590D\u4ED3\u50A8\u8BFB\u53D6\u540E\u518D\u67E5\u3002" });
  } }, "\u67E5\u8BE2\u672C\u6B21\u76F4\u4EA4\u539F\u64CD\u4F5C"), /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u6838\u5F85\u6838\u64CD\u4F5C\u7684\u539F\u59CB\u6807\u8BC6"), /* @__PURE__ */ import_react2.default.createElement("code", null, v.pending.key))) : v.otherPending ? /* @__PURE__ */ import_react2.default.createElement("p", null, subcontractPendingTaskMessage(c.otherPendingTask, "\u672C\u76F4\u4EA4\u7ED1\u5B9A\u4EFB\u52A1")) : /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, input && /* @__PURE__ */ import_react2.default.createElement("div", { className: "subcontract-custody-controls" }, [["businessDate", "\u76F4\u4EA4\u767B\u8BB0\u7ECF\u8425\u65E5"], ["reason", "\u672C\u6B21\u76F4\u4EA4\u767B\u8BB0\u539F\u56E0"]].map(([key2, label]) => /* @__PURE__ */ import_react2.default.createElement("label", { key: key2 }, label, /* @__PURE__ */ import_react2.default.createElement("input", { value: input[key2], disabled: !editor, onChange: (e) => update({ directInput: { ...input, [key2]: e.target.value } }) })))), /* @__PURE__ */ import_react2.default.createElement("p", null, "\u539F\u4EF6\u8BB0\u5F55\u4EA4\u63A5\u65F6\u523B\uFF1A", c.event.observedAt, "\u3002", captured ? "\u5F53\u524D\u539F\u4EFD\u989D\u5DF2\u6838\u5BF9\uFF0C\u5F85\u6309\u5C97\u4F4D\u7EE7\u7EED\u3002" : "\u5148\u660E\u786E\u6838\u5BF9\u5F53\u524D\u4EFD\u989D\uFF0C\u65E7\u6355\u83B7\u4E0D\u4F1A\u81EA\u52A8\u66F4\u65B0\u3002"), /* @__PURE__ */ import_react2.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "button", disabled: !editor, onClick: () => {
    const r = prepareCustodyDirectBinding(owner);
    update({ directNotice: r.status === "prepared" ? "\u5DF2\u4FDD\u5B58\u5F53\u524D\u539F\u8C31\u7CFB\u3001\u5728\u573A\u8BC1\u660E\u548C\u7269\u7406\u9009\u62E9\u539F\u4EF6\uFF0C\u672A\u767B\u8BB0\u4E1A\u52A1\u3002" : r.message ?? "\u5F53\u524D\u6765\u6E90\u6682\u4E0D\u53EF\u51C6\u5907\u3002" });
  } }, "\u6838\u539F\u5B9E\u6536\u4E0E\u5B8C\u657412kg\u4EFD\u989D"), /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "button", disabled: !editor || !captured || !input, onClick: () => {
    const r = saveCustodyDirectBindingDraft(owner, input);
    update({ directNotice: r.reference ? "\u5B8C\u6574\u76F4\u4EA4\u7ED1\u5B9A\u7A3F\u5DF2\u4FDD\u5B58 v" + r.version + "\uFF0C\u4EA4\u72EC\u7ACB\u590D\u6838\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u4FDD\u5B58\uFF0C\u4FDD\u8F93\u5165\u3002" });
  } }, "\u4FDD\u5B58\u5B8C\u6574\u76F4\u4EA4\u7ED1\u5B9A\u7A3F"), /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "button", disabled: c.role !== "reviewer" || !last, onClick: () => {
    const r = approveCustodyDirectBinding(owner);
    update(r.status === "approved" ? { directApproval: r.token, directNotice: "\u72EC\u7ACB\u672C\u5730\u590D\u6838\u5DF2\u7ED1\u5B9A\u539F\u4E8B\u4EF6\u3001\u5B8C\u6574\u4EFD\u989D\u548C\u5F53\u524D\u7A3F\uFF1B\u4EA4\u4ED3\u50A8\u767B\u8BB0\u3002" } : { directNotice: r.message ?? "\u5F53\u524D\u4E0D\u53EF\u6279\u51C6\u3002" });
  } }, "\u72EC\u7ACB\u590D\u6838\u5F53\u524D\u76F4\u4EA4\u7A3F"), /* @__PURE__ */ import_react2.default.createElement("label", null, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", checked: s.directLoseReply, disabled: c.role !== "warehouse", onChange: (e) => update({ directLoseReply: e.target.checked }) }), "\u6A21\u62DF\u76F4\u4EA4\u767B\u8BB0\u56DE\u663E\u4E22\u5931"), /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "button primary", disabled: c.role !== "warehouse" || !s.directApproval || v.approval?.stale, onClick: () => {
    const r = executeCustodyDirectBinding(owner, s.directApproval, { loseReply: s.directLoseReply });
    update(r.status === "unknown" ? { directOperation: r.operation ?? s.directOperation, directNotice: "\u672C\u6B21\u767B\u8BB0\u56DE\u663E\u672A\u77E5\uFF0C\u4FDD\u7559\u539F\u64CD\u4F5C\uFF1B\u53EA\u67E5\u8BE2\uFF0C\u4E0D\u518D\u7ED1\u5B9A\u3002" } : r.status === "committed" ? { directResultId: r.reference.id, directNotice: "\u672C\u5730\u4EA4\u63A5\u5F52\u5C5E\u5DF2\u767B\u8BB0\u4E00\u6B21\uFF0C\u539F\u91C7\u8D2D\u5B9E\u6536\u4E0E\u5E93\u5B58\u4FDD\u6301\u3002" } : { directNotice: r.message ?? "\u5F53\u524D\u4E0D\u53EF\u767B\u8BB0\uFF0C\u4FDD\u539F\u6279\u51C6\u3002" });
  } }, "\u6309\u539F\u6279\u51C6\u767B\u8BB0\u4EA4\u63A5\u5F52\u5C5E"))), v.approval && !done && !v.pending && v.approval.stale && /* @__PURE__ */ import_react2.default.createElement("p", null, "\u5F53\u524D\u539F\u4EFD\u989D\u6216\u7A3F\u5DF2\u53D8\uFF0C\u539F\u6279\u51C6\u4E0D\u80FD\u7EE7\u7EED\uFF1B\u5207\u534F\u8C03\u5C97\u6838\u51C6\u786E\u539F\u6765\u6E90\u540E\u91CD\u65B0\u51C6\u5907\u3002"), draft && /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u8BFB\u53D6\u5B8C\u6574\u76F4\u4EA4\u7ED1\u5B9A\u7A3F\u539F\u5B57\u8282"), /* @__PURE__ */ import_react2.default.createElement("pre", null, draft.bytes)), approval && /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u72EC\u7ACB\u672C\u5730\u6279\u51C6\u539F\u5B57\u8282"), /* @__PURE__ */ import_react2.default.createElement("pre", null, approval.bytes)), v.results.length > 0 && /* @__PURE__ */ import_react2.default.createElement("label", null, "\u76F4\u4EA4\u767B\u8BB0\u539F\u7ED3\u679C", /* @__PURE__ */ import_react2.default.createElement("select", { value: s.directResultId ?? "", onChange: (e) => update({ directResultId: e.target.value, directResultOpen: false }) }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "" }, "\u9009\u62E9\u539F\u767B\u8BB0"), v.results.map((x, index) => /* @__PURE__ */ import_react2.default.createElement("option", { key: x.reference.id, value: x.reference.id }, "\u7B2C", index + 1, "\u4EF6 \xB7 \u539F\u4EA4\u63A5\u767B\u8BB0")))), result && /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("p", null, /* @__PURE__ */ import_react2.default.createElement("strong", null, "\u672C\u4EF6\u5DF2\u767B\u8BB0", result.body.actualLocalLedgerMutation.claim.quantity, "kg\u539F\u5B9E\u6536\u6765\u6E90"), "\uFF0C\u65B0\u589E\u5E93\u5B580\u3002\u539F\u7ED3\u679C\u8BB0\u5F55\u672C\u5355\u5728\u5916\u5F52\u5C5E", result.body.actualLocalLedgerMutation.after.orderVendorNative, "kg\u3001\u8D23\u4EFB\u672A\u7ED3", result.body.actualLocalLedgerMutation.after.responsibilityNative, "kg\uFF1B\u4F9B\u5E94\u5546\u603B\u5B9E\u7269", result.body.actualLocalLedgerMutation.after.allVendorNative, "kg\uFF0C\u4FDD\u539Fhold\u3002"), /* @__PURE__ */ import_react2.default.createElement("details", { open: s.directResultOpen, onToggle: (e) => {
    if (e.currentTarget.open !== Boolean(s.directResultOpen)) update({ directResultOpen: e.currentTarget.open });
  } }, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u76F4\u4EA4\u539F\u7ED3\u679C\u5B57\u8282"), /* @__PURE__ */ import_react2.default.createElement("code", null, "\u539F\u7ED3\u679C SHA-256 ", result.reference.contentDigest), /* @__PURE__ */ import_react2.default.createElement("pre", null, result.bytes))), source && /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u5B8C\u6574\u76F4\u4EA4\u6765\u6E90\u539F\u5B57\u8282"), /* @__PURE__ */ import_react2.default.createElement("pre", null, source.bytes)), proofs.map(({ label, document }) => document && /* @__PURE__ */ import_react2.default.createElement("details", { key: label }, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6", label, "\u539F\u5B57\u8282"), /* @__PURE__ */ import_react2.default.createElement("pre", null, document.bytes))), /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, "\u6838\u51C6\u786E\u8EAB\u4EFD\u4E0E\u6B63\u5F0F\u63A5\u5165\u8FB9\u754C"), /* @__PURE__ */ import_react2.default.createElement("p", null, "BUY03 subcontract.registerDirectHandover / AV458-ea658ca3a0872ffb91c4\u3002\u672C\u533A\u662F\u79C1\u6709\u5408\u6210\u8D26\u672C\u53CA\u672C\u5730\u72EC\u7ACB\u590D\u6838\uFF1B\u539Fnative R sourceUsed\u660E\u786ENULL\uFF0C\u672C\u5730\u539F\u6E90\u5355\u72EC\u4FDD\u5B58\u3002\u6B63\u5F0F\u6765\u6E90\u517C\u5BB9\u3001\u4E0A\u4F20\u3001\u6CBB\u7406\u548CSQL\u672A\u9A8C\uFF0C\u5F53\u524D\u767B\u8BB0\u4E0D\u6388\u65B0\u52A0\u5DE5/\u8D28\u91CF\u653E\u884C\u3002"))) : /* @__PURE__ */ import_react2.default.createElement("p", null, "\u5F53\u524D\u6765\u6E90\u3001\u5C97\u4F4D\u6216\u53D1\u884C\u65B9\u4E0D\u53EF\u8BFB\u3002\u539F\u8F93\u5165\u548C\u539F\u64CD\u4F5C\u4FDD\u7559\uFF1B\u6062\u590D\u6709\u6743\u4ED3\u50A8\u540E\u53EA\u67E5\u539F\u64CD\u4F5C\u3002"), /* @__PURE__ */ import_react2.default.createElement("p", { role: "status" }, v.state === "readable" ? s.directNotice : "\u5F53\u524D\u9690\u85CF\u79C1\u6709\u539F\u4EF6\u548C\u64CD\u4F5C\u6807\u8BC6\u3002"));
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/SubcontractDirectActualWorkspace.jsx
var import_react3 = __toESM(require("react"), 1);
function SubcontractDirectActualWorkspace({ owner, state: s, update }) {
  const v = subcontractDirectActualView(owner), c = v.source, f = c?.facts, last = v.drafts.filter((x) => x.eventDocumentId === c?.activeEvent.id).at(-1), draft = last ? readSubcontractCustodyDocument(owner, last.reference, "direct_actual_draft") : null, approvedEntry = v.results.find((x) => x.eventDocumentId === c?.activeEvent.id), done = Boolean(approvedEntry && !v.pending), selected2 = v.results.find((x) => x.reference.id === s.actualResultId), result = selected2 ? readSubcontractCustodyDocument(owner, selected2.reference, "direct_actual_result") : null, source = result ? readSubcontractCustodyDocument(owner, result.body.sourceUsed, "direct_actual_source") : null, completedDocument = approvedEntry ? readSubcontractCustodyDocument(owner, approvedEntry.reference, "direct_actual_result") : null, latestApproval = v.approval ? readSubcontractCustodyDocument(owner, v.approval.reference, "direct_actual_approval") : null, sameEventApproval = latestApproval && v.drafts.some((x) => x.reference.id === latestApproval.body.draft.id && x.eventDocumentId === c?.activeEvent.id) ? latestApproval : null, approval = result ? readSubcontractCustodyDocument(owner, result.body.approval, "direct_actual_approval") : completedDocument ? readSubcontractCustodyDocument(owner, completedDocument.body.approval, "direct_actual_approval") : sameEventApproval;
  const originals = source?.body.binding.originals ?? f, receipt = originals ? readSubcontractCustodyDocument(owner, originals.receipt.reference, "direct_actual_receipt_evidence") : null, measurement = originals?.measurementReference ? readSubcontractCustodyDocument(owner, originals.measurementReference, "direct_actual_measurement") : null, choicePending = Boolean(c && (s.actualEventChoice ?? c.activeEvent.id) !== c.activeEvent.id), canChoose = c?.role === "coordinator" && !v.pending && !v.otherPending, sourceOperator = canChoose && !choicePending, receiptReady = f?.receipt?.currentReadState === "ready", editor = sourceOperator && !done && receiptReady;
  let originalDimension = null;
  try {
    originalDimension = originals?.receipt?.bytes ? JSON.parse(originals.receipt.bytes).dimension : null;
  } catch {
  }
  const originalExistingGroup = originalDimension?.groupChoice?.kind === "existing_group" || originalDimension?.groupTargets?.some((t) => t.groupChoice?.kind === "existing_group" && t.groupChoice.group.id === originals?.target?.group?.id), priorGroupRef = originalExistingGroup ? originals?.target?.group?.source_evidence_body?.measurementReference : null, priorGroupMeasurement = priorGroupRef ? readSubcontractCustodyDocument(owner, priorGroupRef, "direct_actual_measurement") : null;
  const partMeasurements = (originals?.targetParts ?? []).map((p) => ({ key: p.clientTargetKey, document: readSubcontractCustodyDocument(owner, p.measurementReference, "direct_actual_measurement") }));
  const partIndex = c?.activeEvent.groupSummaries ? Math.max(0, Math.min(Number.isInteger(s.actualPartIndex) ? s.actualPartIndex : 0, c.activeEvent.groupSummaries.length - 1)) : 0, focusedPart = c?.activeEvent.groupSummaries?.[partIndex];
  const remaining = f && decimal(f.purchase.orderedNative) !== null && decimal(f.purchase.receivedNative) !== null ? display(decimal(f.purchase.orderedNative) - decimal(f.purchase.receivedNative)) : "\u5F85\u6838";
  return /* @__PURE__ */ import_react3.default.createElement("section", { className: "subcontract-custody surface", "aria-label": "\u65B0\u91C7\u8D2D\u76F4\u4EA4\u5B9E\u6536\u672C\u5730\u4EFB\u52A1" }, /* @__PURE__ */ import_react3.default.createElement("h3", null, "\u628A\u672C\u6B21\u91C7\u8D2D\u5B9E\u7269\u76F4\u63A5\u6536\u5230\u52A0\u5DE5\u65B9"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u8FD9\u662F\u4E00\u4EFD\u65B0\u7684\u771F\u5B9E\u4EA4\u63A5\u539F\u4EF6\uFF0C\u5148\u6838\u91C7\u8D2D\u5C1A\u672A\u5B9E\u6536\u7684\u771F\u5B9E\u5206\u91CF\u3002\u6838\u65B0\u4EA4\u63A5\u4E0E\u72EC\u7ACB\u91CF\u6D4B \u2192 \u4FDD\u5B58\u5B8C\u6574\u7A3F \u2192 \u72EC\u7ACB\u590D\u6838 \u2192 \u4ED3\u50A8\u539F\u4F4D\u5B9E\u6536 \u2192 \u67E5\u770B\u539F\u7ED3\u679C\u3002\u5382\u5185\u5E93\u5B58\u4E0D\u7ECF\u8FC7\u5148\u5165\u518D\u51FA\uFF1B\u540C\u4E00\u4EFD\u5B9E\u7269\u53EA\u8BB0\u4E00\u6B21\u3002"), c ? /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-kpis" }, [["\u91C7\u8D2D\u5C1A\u672A\u5B9E\u6536", remaining], ["\u5382\u5185\u5B9E\u7269", f.stock.warehouseNative], ["\u5168\u90E8\u4F9B\u5E94\u5546\u5B9E\u7269", f.stock.allVendorNative], ["\u672C\u5355\u5C1A\u53EF\u6765\u6E90", f.order.remainingNative]].map(([label, value]) => /* @__PURE__ */ import_react3.default.createElement("div", { key: label }, /* @__PURE__ */ import_react3.default.createElement("small", null, label), /* @__PURE__ */ import_react3.default.createElement("strong", null, value, " kg")))), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u5F53\u524D\u539F\u4EF6\uFF1A", c.activeEvent.label, "\uFF1B\u539F\u91CF", c.activeEvent.nativeQuantity, "kg", c.activeEvent.groupCount > 1 ? `\u3001${c.activeEvent.pieceCount}\u6839\uFF0C\u542B${c.activeEvent.groupCount}\u4E2A\u72EC\u7ACB\u7FA4\u7EC4\u5206\u91CF` : c.activeEvent.pieceCount !== null ? `\u3001${c.activeEvent.pieceCount}\u6839\u3001${c.activeEvent.lengthMm}mm` : "\uFF0C\u4EC5\u539F\u751F\u91CF\uFF0C\u4E0D\u9020\u6839\u6570", "\u3002\u91C7\u8D2D\u4F9B\u5E94\u5546\u4E0E\u52A0\u5DE5\u4FDD\u7BA1\u5546\u5206\u522B\u6838\u5BF9\u3002\u65B0\u6599\u5148hold\uFF0C\u5B9E\u6536\u4E0D\u8868\u793A\u4EF7\u6B3E\u5DF2\u786E\u8BA4\u3001\u8D28\u91CF\u653E\u884C\u6216\u53EF\u4EE5\u52A0\u5DE5\u3002"), c.activeEvent.groupCount > 1 && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("p", null, "\u8FD9\u662F\u4E00\u4EFD\u5B8C\u6574\u4EA4\u63A5\u539F\u4EF6\uFF1A\u91C7\u8D2D\u5B9E\u6536\u548C\u6B63\u5E93\u5B58\u5404\u8BB0\u4E00\u6B21\uFF1B\u6BCF\u4E2A\u7FA4\u7EC4\u6309\u81EA\u5DF1\u7684\u72EC\u7ACB\u91CF\u6D4B\u53CA\u5F53\u524D\u6839\u6570\u5206\u914D\u3002\u540C\u4E00\u7236\u5E93\u5B58\u53EA\u5408\u8BA1\u4E00\u6B21\uFF0C\u4E0D\u80FD\u628A\u5206\u91CF\u53E6\u5F53\u72EC\u7ACB\u5B9E\u6536\u3002"), /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-actions subcontract-actual-review-nav", "aria-label": "\u672C\u4EF6\u5206\u91CF\u6838\u5BF9\u65B9\u5F0F" }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", "aria-pressed": s.actualReviewMode !== "field", onClick: () => update({ actualReviewMode: "table" }) }, "\u5E76\u5217\u6838\u5BF9\u5168\u90E8\u5206\u91CF"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", "aria-pressed": s.actualReviewMode === "field", onClick: () => update({ actualReviewMode: "field" }) }, "\u73B0\u573A\u9010\u5206\u91CF\u6838\u5BF9")), s.actualReviewMode === "field" && focusedPart ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-context", role: "region", "aria-label": "\u672C\u4EF6\u7FA4\u7EC4\u5206\u91CF\u73B0\u573A\u6838\u5BF9" }, /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u5F53\u524D\u6838\u5BF9\u5206\u91CF", partIndex + 1, " / ", c.activeEvent.groupCount), /* @__PURE__ */ import_react3.default.createElement("p", null, focusedPart.kind === "existing_group" ? "\u65E2\u6709\u8BA4\u53EF\u7FA4\u7EC4" : "\u672C\u6B21\u72EC\u7ACB\u91CF\u6D4B\u8BA4\u53EF", "\uFF1A", focusedPart.nativeQuantity, " kg\uFF0C", focusedPart.pieceCount, " \u6839\uFF0C", focusedPart.lengthMm, " mm\u3002"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u6838\u5BF9\u89C6\u56FE\u4E0D\u8868\u793A\u5DF2\u6279\u51C6\u6216\u5DF2\u5B9E\u6536\u3002\u6574\u4EFD\u4ECD\u4E3A", c.activeEvent.nativeQuantity, " kg\uFF0C\u4FDD\u5B58\u548C\u529E\u7406\u8986\u76D6\u5168\u90E8\u5206\u91CF\u3002"), /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-actions subcontract-actual-review-nav" }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: partIndex === 0, onClick: () => update({ actualPartIndex: partIndex - 1 }) }, "\u4E0A\u4E00\u5206\u91CF"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: partIndex + 1 === c.activeEvent.groupCount, onClick: () => update({ actualPartIndex: partIndex + 1 }) }, "\u4E0B\u4E00\u5206\u91CF"))) : /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-scroll", tabIndex: 0, "aria-label": "\u672C\u4EFD\u5B8C\u6574\u539F\u4EF6\u7684\u7FA4\u7EC4\u5206\u91CF\uFF0C\u53EF\u6A2A\u5411\u6EDA\u52A8" }, /* @__PURE__ */ import_react3.default.createElement("table", null, /* @__PURE__ */ import_react3.default.createElement("thead", null, /* @__PURE__ */ import_react3.default.createElement("tr", null, /* @__PURE__ */ import_react3.default.createElement("th", null, "\u672C\u4EF6\u5206\u91CF"), /* @__PURE__ */ import_react3.default.createElement("th", null, "\u7FA4\u7EC4\u4F9D\u636E"), /* @__PURE__ */ import_react3.default.createElement("th", null, "\u539F\u751F\u91CF"), /* @__PURE__ */ import_react3.default.createElement("th", null, "\u6839\u6570"), /* @__PURE__ */ import_react3.default.createElement("th", null, "\u72EC\u7ACB\u957F\u5EA6"))), /* @__PURE__ */ import_react3.default.createElement("tbody", null, c.activeEvent.groupSummaries.map((part, index) => /* @__PURE__ */ import_react3.default.createElement("tr", { key: part.clientTargetKey }, /* @__PURE__ */ import_react3.default.createElement("th", { scope: "row" }, "\u5206\u91CF", index + 1), /* @__PURE__ */ import_react3.default.createElement("td", null, part.kind === "existing_group" ? "\u65E2\u6709\u8BA4\u53EF\u7FA4\u7EC4" : "\u672C\u6B21\u72EC\u7ACB\u91CF\u6D4B\u8BA4\u53EF"), /* @__PURE__ */ import_react3.default.createElement("td", null, part.nativeQuantity, " kg"), /* @__PURE__ */ import_react3.default.createElement("td", null, part.pieceCount, " \u6839"), /* @__PURE__ */ import_react3.default.createElement("td", null, part.lengthMm, " mm"))))))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-controls" }, /* @__PURE__ */ import_react3.default.createElement("label", null, "\u672C\u6B21\u771F\u5B9E\u91C7\u8D2D\u4EA4\u63A5\u539F\u4EF6", /* @__PURE__ */ import_react3.default.createElement("select", { disabled: !canChoose, value: s.actualEventChoice ?? c.activeEvent.id, onChange: (e) => update({ actualEventChoice: e.target.value }) }, c.eventCatalog.map((x) => /* @__PURE__ */ import_react3.default.createElement("option", { key: x.id, value: x.id }, x.label, x.used ? " \xB7 \u5DF2\u767B\u8BB0" : "", x.currentReadState === "withdrawn" ? " \xB7 \u5F53\u524D\u64A4\u56DE" : "")))), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !canChoose, onClick: () => {
    const r = selectCustodyDirectActualEvent(owner, s.actualEventChoice ?? c.activeEvent.id);
    update(r.status === "selected" ? { actualPartIndex: 0, actualPreviousInput: s.actualInput ? { ...s.actualInput } : null, actualInput: r.input, actualApproval: null, actualOperation: null, actualResultId: null, actualResultOpen: false, actualNotice: "\u5DF2\u660E\u786E\u9009\u62E9\u771F\u5B9E\u539F\u4EF6\uFF1B\u524D\u4EF6\u8F93\u5165\u53CA\u539FB/R\u4FDD\u7559\uFF0C\u65B0\u7684\u529E\u7406\u4ECD\u987B\u4FDD\u5B58\u5B8C\u6574\u7A3F\u548C\u72EC\u7ACB\u590D\u6838\u3002" } : { actualNotice: "\u5F53\u524D\u4E0D\u53EF\u6362\u539F\u4EF6\uFF1B\u5148\u6838\u539F\u4EFB\u52A1\u5F85\u6838\u6216\u5207\u534F\u8C03\u5C97\u3002" });
  } }, "\u6309\u6240\u9009\u539F\u4EF6\u51C6\u5907\u529E\u7406")), choicePending && /* @__PURE__ */ import_react3.default.createElement("p", { role: "status" }, "\u6240\u9009\u539F\u4EF6\u5C1A\u672A\u51C6\u5907\uFF1B\u5F53\u524D\u529E\u7406\u4F9D\u636E\u4ECD\u662F", c.activeEvent.label, "\u3002\u5148\u7531\u534F\u8C03\u5C97\u6309\u6240\u9009\u539F\u4EF6\u51C6\u5907\u529E\u7406\uFF0C\u518D\u4FDD\u5B58\u3001\u590D\u6838\u6216\u5B9E\u6536\u3002"), s.actualPreviousInput && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u6838\u524D\u4EF6\u65B0\u5B9E\u6536\u8F93\u5165\u4FDD\u7559\u5FEB\u7167"), /* @__PURE__ */ import_react3.default.createElement("pre", null, JSON.stringify(s.actualPreviousInput, null, 2))), !receiptReady && /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u6B64\u5177\u540D\u539F\u4EF6\u5F53\u524D\u5DF2\u64A4\u56DE"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u4FDD\u539F\u4F59\u91CF\u4E0E\u5386\u53F2\u539F\u6587\u5B57\u8282\uFF0C\u53EA\u963B\u672C\u4EF6\u65B0\u529E\u7406\uFF1B\u53EF\u53E6\u9009\u5176\u5B83\u72EC\u7ACB\u539F\u4EF6\u3002\u6062\u590D\u6B64\u6765\u6E90\u540E\u4ECD\u987B\u91CD\u5B58\u5B8C\u6574\u7A3F\u3001\u91CD\u65B0\u72EC\u7ACB\u590D\u6838\uFF0C\u65E7\u6279\u51C6\u4E0D\u80FD\u7EE7\u7EED\u3002")), /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u6838\u65B0\u91C7\u8D2D\u6765\u6E90\u3001\u4EA4\u63A5\u539F\u4EF6\u548C\u76EE\u6807\u7F3A\u884C\u4F9D\u636E"), /* @__PURE__ */ import_react3.default.createElement("pre", null, JSON.stringify({ purchase: f.purchase, purchaseReceiptBasis: f.purchaseReceiptBasis, order: f.order, location: f.location, lot: f.lot, receipt: f.receipt, target: f.target, targetParts: f.targetParts, registeredEvents: f.registeredEvents, policy: f.policy, sourceReference: c.sourceReference, policyReference: c.policyReference }, null, 2))), done ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u672C\u4EF6\u65B0\u5B9E\u6536\u5DF2\u5B8C\u6210"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u672C\u4EA4\u63A5\u539F\u4EF6\u5DF2\u4F7F\u7528\u3002\u5F53\u524D\u67E5\u770B\u672C\u4EF6\u51BB\u7ED3\u539F\u7ED3\u679C\uFF1B\u53E6\u4E00\u4EF6\u987B\u53E6\u6709\u771F\u5B9E\u539F\u4EF6\uFF0C\u4E0D\u80FD\u6539\u952E\u91CD\u6536\u3002"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button primary", onClick: () => update({ actualResultId: approvedEntry.reference.id, actualResultOpen: true, actualNotice: "\u5DF2\u6253\u5F00\u672C\u4EF6\u65B0\u5B9E\u6536\u51BB\u7ED3\u539F\u7ED3\u679C\u3002" }) }, "\u67E5\u770B\u672C\u4EF6\u65B0\u5B9E\u6536\u539F\u7ED3\u679C")) : v.pending ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-notice" }, /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u672C\u6B21\u65B0\u5B9E\u6536\u56DE\u663E\u5F85\u6838"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u539F\u4F4D\u5B9E\u6536\u53EF\u80FD\u5DF2\u53D1\u751F\uFF0C\u53EA\u67E5\u8BE2\u539F\u64CD\u4F5C\uFF0C\u4E0D\u91CD\u6536\u3001\u4E0D\u53E6\u5EFA\u4E8B\u4EF6\u3002"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button primary", disabled: c.role !== "warehouse" || !s.actualOperation, onClick: () => {
    const r = queryCustodyDirectActual(owner, s.actualOperation);
    update(r.status === "recovered" ? { actualResultId: r.reference.id, actualOperation: null, actualNotice: "\u5DF2\u6309\u539F\u64CD\u4F5C\u53D6\u56DE\u539F\u5B9E\u6536\u7ED3\u679C\uFF0C\u6CA1\u6709\u91CD\u6536\u3002" } : { actualNotice: "\u4FDD\u7559\u539F\u64CD\u4F5C\uFF0C\u6062\u590D\u6709\u6743\u4ED3\u50A8\u8BFB\u53D6\u540E\u518D\u67E5\u8BE2\u3002" });
  } }, "\u67E5\u8BE2\u672C\u6B21\u65B0\u5B9E\u6536\u539F\u64CD\u4F5C"), /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u6838\u5F85\u6838\u64CD\u4F5C\u539F\u59CB\u6807\u8BC6"), /* @__PURE__ */ import_react3.default.createElement("code", null, v.pending.key))) : v.otherPending ? /* @__PURE__ */ import_react3.default.createElement("p", null, subcontractPendingTaskMessage(c.otherPendingTask, "\u672C\u65B0\u5B9E\u6536\u4EFB\u52A1")) : /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-controls" }, s.actualInput && [["businessDate", "\u65B0\u5B9E\u6536\u7ECF\u8425\u65E5"], ["reason", "\u672C\u6B21\u65B0\u5B9E\u6536\u539F\u56E0"]].map(([key2, label]) => /* @__PURE__ */ import_react3.default.createElement("label", { key: key2 }, label, /* @__PURE__ */ import_react3.default.createElement("input", { disabled: !editor, value: s.actualInput[key2], onChange: (e) => update({ actualInput: { ...s.actualInput, [key2]: e.target.value } }) })))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !editor || !s.actualInput, onClick: () => {
    const r = saveCustodyDirectActualDraft(owner, s.actualInput);
    update({ actualNotice: r.reference ? "\u5B8C\u6574\u65B0\u5B9E\u6536\u7A3F\u5DF2\u4FDD\u5B58 v" + r.version + "\uFF0C\u4EA4\u72EC\u7ACB\u590D\u6838\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u4FDD\u5B58\uFF0C\u539F\u8F93\u5165\u4FDD\u7559\u3002" });
  } }, "\u4FDD\u5B58\u5B8C\u6574\u65B0\u5B9E\u6536\u7A3F"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: c.role !== "reviewer" || !last || choicePending || !receiptReady, onClick: () => {
    const r = approveCustodyDirectActual(owner);
    update(r.status === "approved" ? { actualApproval: r.token, actualNotice: "\u72EC\u7ACB\u672C\u5730\u590D\u6838\u5DF2\u7ED1\u5B9A\u65B0\u91C7\u8D2D\u4EA4\u63A5\u3001\u72EC\u7ACB\u91CF\u6D4B\u3001\u8BA4\u53EF\u653F\u7B56\u53CA\u5F53\u524D\u76EE\u6807\uFF1B\u4EA4\u4ED3\u50A8\u539F\u4F4D\u5B9E\u6536\u3002" } : { actualNotice: r.message ?? "\u5F53\u524D\u4E0D\u53EF\u590D\u6838\u3002" });
  } }, "\u72EC\u7ACB\u590D\u6838\u65B0\u5B9E\u6536\u7A3F"), /* @__PURE__ */ import_react3.default.createElement("label", null, /* @__PURE__ */ import_react3.default.createElement("input", { type: "checkbox", checked: Boolean(s.actualLoseReply), disabled: c.role !== "warehouse", onChange: (e) => update({ actualLoseReply: e.target.checked }) }), "\u6A21\u62DF\u65B0\u5B9E\u6536\u56DE\u663E\u4E22\u5931"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button primary", disabled: c.role !== "warehouse" || !s.actualApproval || v.approval?.stale || choicePending || !receiptReady, onClick: () => {
    const r = executeCustodyDirectActual(owner, s.actualApproval, { loseReply: s.actualLoseReply });
    update(r.status === "unknown" ? { actualOperation: r.operation ?? s.actualOperation, actualNotice: "\u65B0\u5B9E\u6536\u56DE\u663E\u672A\u77E5\uFF0C\u4FDD\u539F\u64CD\u4F5C\uFF0C\u53EA\u67E5\u8BE2\u3002" } : r.status === "committed" ? { actualResultId: r.reference.id, actualNotice: "\u5DF2\u5728\u52A0\u5DE5\u65B9\u4F4D\u7F6E\u65B0\u5B9E\u6536\u4E00\u6B21\uFF0C\u5382\u5185\u5B9E\u7269\u4E0D\u53D8\u3002" } : { actualNotice: r.message ?? "\u5F53\u524D\u4E0D\u53EF\u5B9E\u6536\uFF0C\u4FDD\u539F\u6279\u51C6\u3002" });
  } }, "\u6309\u539F\u6279\u51C6\u539F\u4F4D\u65B0\u5B9E\u6536"))), v.approval && !done && !v.pending && v.approval.stale && /* @__PURE__ */ import_react3.default.createElement("p", null, "\u91C7\u8D2D\u6765\u6E90\u3001\u76EE\u6807\u6216\u5B8C\u6574\u7A3F\u5DF2\u53D8\uFF0C\u65E7\u6279\u51C6\u4E0D\u80FD\u7EE7\u7EED\uFF1B\u5207\u534F\u8C03\u5C97\u6838\u539F\u4EF6\u5E76\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u7A3F\u3002"), draft && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u5B8C\u6574\u65B0\u5B9E\u6536\u7A3F\u539F\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("pre", null, draft.bytes)), approval && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u65B0\u5B9E\u6536\u72EC\u7ACB\u6279\u51C6\u539F\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("pre", null, approval.bytes)), v.results.length > 0 && /* @__PURE__ */ import_react3.default.createElement("label", null, "\u65B0\u5B9E\u6536\u539F\u7ED3\u679C", /* @__PURE__ */ import_react3.default.createElement("select", { value: s.actualResultId ?? "", onChange: (e) => update({ actualResultId: e.target.value, actualResultOpen: false }) }, /* @__PURE__ */ import_react3.default.createElement("option", { value: "" }, "\u9009\u62E9\u539F\u5B9E\u6536"), v.results.map((r, index) => /* @__PURE__ */ import_react3.default.createElement("option", { key: r.reference.id, value: r.reference.id }, "\u7B2C", index + 1, "\u4EF6 \xB7 \u539F\u4F4D\u65B0\u5B9E\u6536")))), result && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("p", null, /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u672C\u4EF6\u65B0\u5B9E\u6536", result.body.actualLocalLedgerMutation.actualNative, "kg", result.body.actualLocalLedgerMutation.actualPieces !== null ? `\u3001${result.body.actualLocalLedgerMutation.actualPieces}\u6839` : "\uFF08\u4EC5\u539F\u751F\u91CF\uFF09", "\uFF0C\u4EC5\u4E00\u4EFD\u6B63\u5E93\u5B58"), "\u3002\u539F\u7ED3\u679C\u8BB0\u5382\u5185", result.body.actualLocalLedgerMutation.after.warehouseNative, "kg\u3001\u4F9B\u5E94\u5546\u603B\u5B9E\u7269", result.body.actualLocalLedgerMutation.after.allVendorNative, "kg\u3001\u672C\u5355\u5728\u5916", result.body.actualLocalLedgerMutation.after.orderVendorNative, "kg\u3001\u8D23\u4EFB\u672A\u7ED3", result.body.actualLocalLedgerMutation.after.responsibilityNative, "kg\u3002\u91C7\u8D2D\u7D2F\u8BA1\u6309\u5B9E\u9645\u6765\u6E90\u7ED1\u5B9A\u5F52\u7EA6\u4E3A", result.body.actualLocalLedgerMutation.purchaseReceiptAfter, "kg\uFF1B\u4EF7\u6B3E\u786E\u8BA4\u53E6\u884C\u529E\u7406\u3002"), /* @__PURE__ */ import_react3.default.createElement("details", { open: Boolean(s.actualResultOpen), onToggle: (e) => {
    if (e.currentTarget.open !== Boolean(s.actualResultOpen)) update({ actualResultOpen: e.currentTarget.open });
  } }, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u65B0\u5B9E\u6536\u539F\u7ED3\u679C\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("code", null, "\u539F\u7ED3\u679C SHA-256 ", result.reference.contentDigest), /* @__PURE__ */ import_react3.default.createElement("pre", null, result.bytes))), source && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u5B8C\u6574\u65B0\u5B9E\u6536\u6765\u6E90\u539F\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("pre", null, source.bytes)), receipt && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u65B0\u91C7\u8D2D\u4EA4\u63A5\u539F\u4EF6\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("pre", null, receipt.bytes)), measurement && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u672C\u4EF6\u72EC\u7ACB\u65B0\u5B9E\u6536\u91CF\u6D4B\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("pre", null, measurement.bytes)), partMeasurements.map((p) => p.document && /* @__PURE__ */ import_react3.default.createElement("details", { key: p.key }, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u7FA4\u7EC4\u5206\u91CF\u72EC\u7ACB\u91CF\u6D4B\u539F\u5B57\u8282 \xB7 ", p.key), /* @__PURE__ */ import_react3.default.createElement("pre", null, p.document.bytes))), priorGroupMeasurement && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u8BFB\u53D6\u65E2\u6709\u7FA4\u7EC4\u539F\u8BA4\u53EF\u91CF\u6D4B\u5B57\u8282"), /* @__PURE__ */ import_react3.default.createElement("pre", null, priorGroupMeasurement.bytes)), !v.pending && !v.otherPending && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u5177\u540D\u539F\u4EF6\u8D44\u683C\u53D8\u5316\u6F14\u7EC3"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u672C\u5730\u6765\u6E90\u89C2\u5BDF\u53EA\u6539\u53D8\u5F53\u524D\u539F\u4EF6\u7684\u529E\u7406\u8D44\u683C\uFF1B\u5386\u53F2\u539F\u5B57\u8282\u4E0D\u6539\uFF0C\u72EC\u7ACB\u5176\u5B83\u6765\u6E90\u4E0D\u53D7\u64A4\u56DE\u3002"), /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !sourceOperator || !receiptReady, onClick: () => {
    const r = setCustodyDirectActualReceiptState(owner, true);
    update({ actualNotice: r.status === "observed" ? "\u5DF2\u89C2\u5BDF\u5F53\u524D\u539F\u4EF6\u64A4\u56DE\uFF0C\u4FDD\u539F\u4F59\u91CF\uFF0C\u53EA\u963B\u6B64\u539F\u4EF6\uFF0C\u5386\u53F2\u539F\u6587\u4FDD\u7559\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u6539\u53D8\u6B64\u539F\u4EF6\u8D44\u683C\u3002" });
  } }, "\u89C2\u5BDF\u5F53\u524D\u539F\u4EF6\u64A4\u56DE"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !sourceOperator || receiptReady, onClick: () => {
    const r = setCustodyDirectActualReceiptState(owner, false);
    update({ actualNotice: r.status === "observed" ? "\u5DF2\u6062\u590D\u6B64\u5177\u540D\u6765\u6E90\uFF1B\u65E7\u6279\u51C6\u4ECD\u5931\u6548\uFF0C\u91CD\u65B0\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u7A3F\u518D\u72EC\u7ACB\u590D\u6838\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u6062\u590D\u6B64\u539F\u4EF6\u8D44\u683C\u3002" });
  } }, "\u6062\u590D\u5F53\u524D\u5177\u540D\u539F\u4EF6"))), !v.pending && !v.otherPending && /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u5F53\u524D\u9884\u7EA6\u6765\u6E90\u53D8\u5316\u6F14\u7EC3"), /* @__PURE__ */ import_react3.default.createElement("p", null, "\u53EA\u89C2\u5BDF\u65E2\u6709\u8D27\u4F4D\u7684\u5177\u540D\u4ED6\u53552\u6839\u9884\u7EA6\uFF1B\u672C\u4EF6\u4E0D\u91CA\u653E\u3001\u4E0D\u5C65\u884C\u3002\u6765\u6E90\u7F3A\u9875\u65F6\u4FDD\u5B9E\u9645\u539F\u884C\uFF0C\u4E0D\u88650\u3002"), /* @__PURE__ */ import_react3.default.createElement("div", { className: "subcontract-custody-actions" }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !sourceOperator || !f.target.child || f.target.availability !== null || f.target.holdSetCoverage !== "complete", onClick: () => {
    const r = observeCustodyDirectActualHold(owner);
    update({ actualNotice: r.status === "observed" ? "\u5DF2\u89C2\u5BDF\u8BE5\u65E2\u6709child\u4ED6\u53552\u6839\u9884\u7EA6\uFF0C\u5F53\u524D\u7A3F\u9700\u6309\u6765\u6E90\u91CD\u65B0\u6838\u51C6\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u80FD\u767B\u8BB0\u8BE5\u5177\u540D\u6765\u6E90\u89C2\u5BDF\u3002" });
  } }, "\u89C2\u5BDF\u65E2\u6709\u8D27\u4F4D\u4ED6\u5355\u9884\u7EA62\u6839"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !sourceOperator || !f.target.child || f.target.holdSetCoverage !== "complete", onClick: () => {
    const r = setCustodyDirectActualHoldRead(owner, true);
    update({ actualNotice: r.status === "observed" ? "\u5F53\u524D\u9884\u7EA6\u6765\u6E90\u7F3A\u9875\uFF1B\u5B9E\u9645\u9884\u7EA6\u539F\u884C\u4FDD\u6301\uFF0C\u4E0D\u80FD\u63090\u529E\u7406\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u6539\u53D8\u6765\u6E90\u8BFB\u53D6\u3002" });
  } }, "\u89C2\u5BDF\u8BE5\u8D27\u4F4D\u9884\u7EA6\u6765\u6E90\u7F3A\u9875"), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "button", disabled: !sourceOperator || !f.target.child || f.target.holdSetCoverage === "complete", onClick: () => {
    const r = setCustodyDirectActualHoldRead(owner, false);
    update({ actualNotice: r.status === "observed" ? "\u5DF2\u91CD\u65B0\u8BFB\u53D6\u5F53\u524D\u5B9E\u9645\u9884\u7EA6\u96C6\u5408\uFF1B\u987B\u91CD\u5B58\u5F53\u524D\u5B8C\u6574\u7A3F\u5E76\u91CD\u65B0\u6838\u51C6\u3002" : r.message ?? "\u5F53\u524D\u4E0D\u53EF\u6062\u590D\u6765\u6E90\u8BFB\u53D6\u3002" });
  } }, "\u6062\u590D\u8BE5\u8D27\u4F4D\u5F53\u524D\u9884\u7EA6\u8BFB\u53D6"))), /* @__PURE__ */ import_react3.default.createElement("details", null, /* @__PURE__ */ import_react3.default.createElement("summary", null, "\u6838\u672C\u6B21\u8BA4\u53EF\u4E0E\u6B63\u5F0F\u63A5\u5165\u8FB9\u754C"), /* @__PURE__ */ import_react3.default.createElement("p", null, "BUY03 subcontract.registerDirectHandover / AV458-ea658ca3a0872ffb91c4\uFF0Ccreate_actual\u3002\u672C\u6B21\u662F\u5177\u540D\u771F\u5B9E\u591A\u539F\u4EF6\u53CA\u5F53\u524D\u76EE\u6807\u7684\u79C1\u6709\u5408\u6210\u5B9E\u6536\uFF1B\u91CF\u6D4B\u8BA4\u53EF\u4E3A\u672C\u5730\u72EC\u7ACB\u590D\u6838\uFF0C\u672A\u5192\u6B63\u5F0Fapproval_instance\u3002\u65B0\u6599hold\uFF0Cscope origin\u3001\u8D28\u91CFrelease\u53CA\u6295\u5165\u5747\u4E0D\u65B0\u589E\u3002\u539Fnative R sourceUsed\u4ECDNULL\uFF0C\u6B63\u5F0F\u6765\u6E90\u517C\u5BB9\u3001\u4E0A\u4F20\u3001\u6CBB\u7406\u53CASQL\u672A\u9A8C\u3002\u591A\u7FA4\u7EC4\u53EA\u6309\u672C\u4EFD\u539F\u4EF6\u5B8C\u6574\u5206\u91CF\u529E\u7406\uFF1B\u5F02\u5355\u4F4D\u6362\u7B97\u3001\u6B63\u5F0F\u91C7\u96C6\u4E0E\u5168\u7AEF\u80FD\u529B\u7EE7\u7EED\u53E6\u9A8C\u3002"))) : /* @__PURE__ */ import_react3.default.createElement("p", null, "\u5F53\u524D\u6765\u6E90\u3001\u5C97\u4F4D\u6216\u53D1\u884C\u65B9\u4E0D\u53EF\u8BFB\u3002\u8F93\u5165\u53CA\u539F\u64CD\u4F5C\u4FDD\u7559\uFF1B\u6062\u590D\u6709\u6743\u4ED3\u50A8\u540E\u67E5\u8BE2\u539F\u64CD\u4F5C\u3002"), /* @__PURE__ */ import_react3.default.createElement("p", { role: "status" }, c ? s.actualNotice : "\u5F53\u524D\u9690\u85CF\u79C1\u6709\u539F\u4EF6\u548C\u64CD\u4F5C\u6807\u8BC6\u3002"));
}

// <stdin>
var defs = { dispatch: { title: "\u5382\u5185\u539F\u6599\u771F\u5B9E\u53D1\u51FA", label: "\u67E5\u8BE2\u672C\u6B21\u53D1\u51FA\u539F\u64CD\u4F5C", make: makeCustodyDispatchInput, save: saveCustodyDispatchDraft, approve: approveCustodyDispatch, post: executeCustodyDispatch, query: queryCustodyDispatch, view: subcontractDispatchView, W: SubcontractDispatchWorkspace }, direct_binding: { title: "\u539F\u5B9E\u6536\u76F4\u4EA4\u7ED1\u5B9A", label: "\u67E5\u8BE2\u672C\u6B21\u76F4\u4EA4\u539F\u64CD\u4F5C", make: makeCustodyDirectBindingInput, save: saveCustodyDirectBindingDraft, approve: approveCustodyDirectBinding, post: executeCustodyDirectBinding, query: queryCustodyDirectBinding, view: subcontractDirectBindingView, W: SubcontractDirectBindingWorkspace }, direct_actual: { title: "\u65B0\u91C7\u8D2D\u76F4\u4EA4\u5B9E\u6536", label: "\u67E5\u8BE2\u672C\u6B21\u65B0\u5B9E\u6536\u539F\u64CD\u4F5C", make: makeCustodyDirectActualInput, save: saveCustodyDirectActualDraft, approve: approveCustodyDirectActual, post: executeCustodyDirectActual, query: queryCustodyDirectActual, view: subcontractDirectActualView, W: SubcontractDirectActualWorkspace } };
var digest3 = (x) => (0, import_node_crypto.createHash)("sha256").update(JSON.stringify(x)).digest("hex");
var plain = (x) => x.replace(/<!--.*?-->/gs, "").replace(/<[^>]*>/gs, "");
var results = [];
var dom = [];
for (const [kind, own] of Object.entries(defs)) {
  const owner = openSubcontractCustodySources();
  const s = { dispatchInput: makeCustodyDispatchInput(owner), directInput: makeCustodyDirectBindingInput(owner), actualInput: makeCustodyDirectActualInput(owner) };
  const approvals4 = {};
  for (const [k, d] of Object.entries(defs)) {
    setSubcontractCustodyRole(owner, "coordinator");
    if (k === "direct_binding") import_strict.default.equal(prepareCustodyDirectBinding(owner).status, "prepared");
    import_strict.default.equal(d.save(owner, d.make(owner)).status, "saved");
    setSubcontractCustodyRole(owner, "reviewer");
    const a = d.approve(owner);
    import_strict.default.equal(a.status, "approved");
    approvals4[k] = a;
  }
  setSubcontractCustodyRole(owner, "warehouse");
  const unknown = own.post(owner, approvals4[kind].token, { loseReply: true });
  import_strict.default.equal(unknown.status, "unknown");
  import_strict.default.ok(unknown.operation);
  const key2 = own.view(owner).pending.key;
  import_strict.default.ok(key2);
  const before = digest3(subcontractCustodyView(owner).overview), pending = digest3(own.view(owner).pending);
  s.dispatchOperation = kind === "dispatch" ? unknown.operation : null;
  s.directOperation = kind === "direct_binding" ? unknown.operation : null;
  s.actualOperation = kind === "direct_actual" ? unknown.operation : null;
  const peers = [];
  for (const [pk, peer] of Object.entries(defs)) {
    const v = peer.view(owner), raw = (0, import_server.renderToString)(import_react4.default.createElement(peer.W, { owner, state: s, update: () => {
    } })), text2 = plain(raw);
    dom.push({ pending: kind, view: pk, html: raw });
    if (pk === kind) {
      import_strict.default.equal(v.pending.key, key2);
      import_strict.default.equal(v.source.otherPendingTask, null);
      import_strict.default.ok(text2.includes(own.label));
      continue;
    }
    import_strict.default.equal(v.source.otherPendingTask, kind);
    import_strict.default.equal(v.pending, null);
    import_strict.default.ok(v.otherPending === true || v.source.otherPending === true);
    import_strict.default.ok(text2.includes("\u300C" + own.title + "\u300D\u4ECD\u5F85\u6838"));
    import_strict.default.ok(text2.includes("\u201C" + own.label + "\u201D"));
    import_strict.default.equal(raw.includes(key2), false);
    import_strict.default.equal(JSON.stringify(v.source).includes(key2), false);
    const posted = peer.post(owner, approvals4[pk].token, { loseReply: true });
    import_strict.default.equal(posted.status, "other_pending");
    import_strict.default.equal(posted.key, void 0);
    import_strict.default.equal(posted.operation, void 0);
    import_strict.default.equal(posted.token, void 0);
    const wrong = peer.query(owner, unknown.operation);
    import_strict.default.notEqual(wrong.status, "recovered");
    import_strict.default.equal(digest3(own.view(owner).pending), pending);
    import_strict.default.equal(digest3(subcontractCustodyView(owner).overview), before);
    peers.push({ view: pk, otherPendingTask: v.source.otherPendingTask, exactTitle: own.title, exactQuery: own.label, postStatus: posted.status, wrongQueryStatus: wrong.status, noPeerKeyOrOperation: true, ownPendingPreserved: true });
  }
  const recovered = own.query(owner, unknown.operation);
  import_strict.default.equal(recovered.status, "recovered");
  import_strict.default.equal(digest3(subcontractCustodyView(owner).overview), before);
  import_strict.default.equal(own.view(owner).pending, null);
  import_strict.default.equal(own.post(owner, approvals4[kind].token).repeated, true);
  import_strict.default.equal(digest3(subcontractCustodyView(owner).overview), before);
  for (const d of Object.values(defs)) import_strict.default.equal(d.view(owner).source.otherPendingTask, null);
  results.push({ pending: kind, peers, correctOperationRecovered: true, repeatedPostDidNotReplay: true, stockOverviewDigest: before, keyDigest: digest3(key2) });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dom,
  results
});
