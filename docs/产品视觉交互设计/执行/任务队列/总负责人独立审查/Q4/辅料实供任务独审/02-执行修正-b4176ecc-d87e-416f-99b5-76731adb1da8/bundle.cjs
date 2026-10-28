var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// <stdin>
var stdin_exports = {};
__export(stdin_exports, {
  result: () => result
});
module.exports = __toCommonJS(stdin_exports);
var import_strict = __toESM(require("node:assert/strict"));
var import_node_crypto = require("node:crypto");

// docs/产品视觉交互设计/交互原型/src/shared/localDigest.js
function sha256(text2) {
  const bytes = new TextEncoder().encode(text2), length = bytes.length, padded = new Uint8Array(length + 9 + 63 >> 6 << 6);
  padded.set(bytes);
  padded[length] = 128;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, length * 8);
  const h = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225], k = [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298];
  const r = (x, n2) => x >>> n2 | x << 32 - n2;
  for (let offset = 0; offset < padded.length; offset += 64) {
    const w = new Uint32Array(64);
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const a2 = w[i - 15], b2 = w[i - 2];
      w[i] = w[i - 16] + (r(a2, 7) ^ r(a2, 18) ^ a2 >>> 3) + w[i - 7] + (r(b2, 17) ^ r(b2, 19) ^ b2 >>> 10) >>> 0;
    }
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      const t = z + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + k[i] + w[i] >>> 0, u2 = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0;
      z = g;
      g = f;
      f = e;
      e = d + t >>> 0;
      d = c;
      c = b;
      b = a;
      a = t + u2 >>> 0;
    }
    [a, b, c, d, e, f, g, z].forEach((x, i) => h[i] = h[i] + x >>> 0);
  }
  return h.map((x) => x.toString(16).padStart(8, "0")).join("");
}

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
var canon = (x) => Array.isArray(x) ? "[" + x.map(canon).join(",") + "]" : x && typeof x === "object" ? "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canon(x[k])).join(",") + "}" : JSON.stringify(x);
var directLocalDigest = (x) => sha256(canon(x));

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxSupplySource.js
var copy = (x) => structuredClone(x);
var uuid = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
var hash = (x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x);
var exact = (x, keys2) => x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...keys2].sort().join(",");
var quantity = (x) => typeof x === "string" && /^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(x) ? decimal(x) : null;
var cas = (x) => exact(x, ["id", "expectedVersion"]) && uuid(x.id) && typeof x.expectedVersion === "string" && /^[1-9][0-9]{0,18}$/.test(x.expectedVersion) && BigInt(x.expectedVersion) <= 9223372036854775807n;
var ref = (x) => exact(x, ["id", "contentSchemaRevisionId", "contentDigest"]) && uuid(x.id) && uuid(x.contentSchemaRevisionId) && hash(x.contentDigest);
function original(doc) {
  if (!doc || !ref(doc.reference) || typeof doc.bytes !== "string" || sha256(doc.bytes) !== doc.reference.contentDigest) return null;
  try {
    const body = JSON.parse(doc.bytes);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
function auxSupplySourceDigest(f) {
  return directLocalDigest({ readViewId: f.readViewId, order: f.order, sourceBalance: f.sourceBalance, stockSet: f.stockSet, agreement: f.agreement?.reference, physicalProof: f.physicalProof?.reference, stockSelection: f.stockSelection?.reference, policy: f.policy?.reference });
}
function inspectAuxSupplySource(f, input) {
  const errors = [], fail = (x) => errors.push(x), blocked = () => ({ state: "incomplete", errors, business: null, stockProjection: null, writeAdmission: false, nativeAdmission: false });
  if (!f || !cas(f.order) || !f.sourceBalance || !uuid(f.tenantId) || !uuid(f.readViewId) || !uuid(f.supplierId) || !uuid(f.uomId) || !uuid(f.lotId)) {
    fail("\u771F\u5B9E\u59D4\u5916\u7236\u3001\u5E93\u5B58\u3001\u79DF\u6237/\u5F53\u524D\u8BFB\u53D6\u5E27\u6216\u91CF\u7EB2\u6B20\u9875");
    return blocked();
  }
  if (!exact(input, ["businessDate", "reason"]) || typeof input.businessDate !== "string" || !isCalendarDate(input.businessDate) || typeof input.reason !== "string" || [...input.reason].length < 1 || [...input.reason].length > 2e3) {
    fail("\u987B\u5B8C\u6574\u7ECF\u8425\u65E5\u4E0E\u672C\u6B21\u539F\u56E0\uFF0C\u4E0D\u63A5caller\u6570\u91CF/\u4E8B\u4EF6/\u5BA1\u6279pass");
    return blocked();
  }
  const event = original(f.physicalProof), agreement = original(f.agreement), selection = original(f.stockSelection), policy = original(f.policy), eligibility = original(f.eligibility), ordinary = original(f.ordinaryRootObservation), stock = f.sourceBalance;
  if (f.physicalProof?.currentReadState !== "ready" || !event) {
    fail("\u5F53\u524D\u5177\u540D\u5B9E\u4EA4\u539F\u4EF6\u64A4\u56DE/\u6B20\u9875\u6216\u539F\u5B57\u8282\u4E0D\u7B26");
    return blocked();
  }
  if (!exact(event, ["schemaVersion", "tenantId", "subcontractOrderId", "agreementRevisionId", "lotId", "uomId", "quantity", "occurredAt", "custodyPartnerId", "ownershipKind", "ownershipPartnerId", "includedInPrice", "originEventKey", "sourceBalanceId"]) || event.schemaVersion !== "aux-supply-physical-observation.local.1") {
    fail("\u5B8C\u6574\u8F85\u6599\u5B9E\u4EA4\u539F\u4EF6\u7ED3\u6784\u4E0D\u7B26");
    return blocked();
  }
  const n2 = quantity(event.quantity);
  if (n2 === null || n2 <= 0n || typeof event.originEventKey !== "string" || [...event.originEventKey].length < 1 || [...event.originEventKey].length > 128 || typeof event.occurredAt !== "string" || !isOffsetDateTime(event.occurredAt)) fail("\u771F\u5B9E\u6B63native/\u539F\u4E8B\u4EF6/\u5B9E\u9645\u65F6\u523B\u4E0D\u5B8C\u6574\uFF0C\u4E0D\u88C1\u539F\u4E8B\u4EF6\u6216\u622A\u952E");
  for (const [key, value] of Object.entries({ tenantId: f.tenantId, subcontractOrderId: f.order.id, lotId: f.lotId, uomId: f.uomId, custodyPartnerId: f.supplierId, sourceBalanceId: stock.id })) if (event[key] !== value) fail("\u5B9E\u4EA4\u539F\u7236\u94FE\u4E0D\u7B26:" + key);
  if (!["self", "partner"].includes(event.ownershipKind) || event.ownershipKind === "self" && event.ownershipPartnerId !== null || event.ownershipKind === "partner" && !uuid(event.ownershipPartnerId) || typeof event.includedInPrice !== "boolean") fail("\u8D27\u6743/\u4FDD\u7BA1\u548C\u542B\u4EF7\u5FC5\u987B\u6309\u539F\u4EF6\u5206\u522B\u6838");
  if (!cas({ id: stock.id, expectedVersion: stock.expectedVersion }) || stock.lotId !== f.lotId || stock.uomId !== f.uomId || stock.dimensionMode !== "native_only" || stock.stockStatus !== "available" || stock.ownershipKind !== event.ownershipKind || stock.ownershipPartnerId !== event.ownershipPartnerId || !uuid(stock.locationId) || quantity(stock.quantity) === null) fail("\u771F\u5B9E\u5E93\u5B58\u539F\u884C/CAS/lot/\u5355\u4F4D/\u8D27\u6743\u6216\u5F53\u524D\u53EF\u4F9B\u72B6\u6001\u4E0D\u7B26");
  if (!f.stockSet || f.stockSet.coverage !== "complete" || !Array.isArray(f.stockSet.reservations)) {
    fail("\u5E93\u5B58\u5360\u7528\u5168\u96C6\u672A\u77E5\uFF0C\u4E0D\u80FD\u88650");
    return blocked();
  }
  let held = 0n;
  const holdIds = /* @__PURE__ */ new Set();
  for (const h of f.stockSet.reservations) {
    if (!h || !uuid(h.id) || holdIds.has(h.id) || h.uomId !== f.uomId || quantity(h.quantity) === null) {
      fail("\u9884\u7EA6\u539F\u884C/\u5355\u4F4D/\u96C6\u5408\u6392\u91CD\u4E0D\u5B8C\u6574");
      continue;
    }
    holdIds.add(h.id);
    held += quantity(h.quantity);
  }
  if (quantity(stock.quantity) !== null && (held > quantity(stock.quantity) || n2 !== null && n2 > quantity(stock.quantity) - held)) fail("\u5B8C\u6574\u539F\u4EA4\u63A5\u8D85\u8FC7\u771F\u5B9E\u5E93\u5B58\u6263\u9884\u7EA6\u540E\u7684\u81EA\u7531\u91CF");
  if (!Array.isArray(f.registeredEvents) || f.registeredEvents.some((x) => !x || !uuid(x.tenantId) || !uuid(x.supplierId) || typeof x.originEventKey !== "string")) fail("\u8DE8\u672C\u4F9B\u5E94\u5546\u771F\u5B9E\u539F\u4E8B\u4EF6\u5168\u96C6\u6B20\u9875");
  else if (f.registeredEvents.some((x) => x.tenantId === f.tenantId && x.supplierId === f.supplierId && x.originEventKey === event.originEventKey)) fail("\u540C\u771F\u5B9E\u4F9B\u6599\u4E8B\u4EF6\u5DF2\u7ECF\u767B\u8BB0\uFF0C\u6362\u547D\u4EE4\u952E\u4E0D\u80FD\u518D\u4F9B");
  if (!agreement || agreement.kind !== "local_aux_supply_agreement" || agreement.status !== "published" || agreement.orderId !== f.order.id || agreement.supplierId !== f.supplierId || agreement.uomId !== f.uomId || agreement.includedInPrice !== event.includedInPrice || f.agreement.reference.id !== event.agreementRevisionId) fail("\u539F\u53D1\u5E03\u534F\u8BAE/\u4F9B\u6599\u542B\u4EF7\u4E0E\u4F9B\u5E94\u5546\u4E0D\u7B26");
  if (!policy || policy.kind !== "local_aux_supply_policy" || policy.purpose !== "aux_supply" || policy.allowSupply !== true || policy.supplierId !== f.supplierId || policy.uomId !== f.uomId || !Array.isArray(policy.allowedLotIds) || !policy.allowedLotIds.includes(f.lotId) || typeof policy.validFrom !== "string" || typeof policy.validTo !== "string" || !isCalendarDate(policy.validFrom) || !isCalendarDate(policy.validTo) || input.businessDate < policy.validFrom || input.businessDate >= policy.validTo) fail("\u5F53\u524D\u5177\u540D\u4F9B\u6599\u653F\u7B56/\u7528\u9014/\u7ECF\u8425\u534A\u5F00\u7A97\u4E0D\u7B26\uFF0C\u539F\u5386\u53F2\u4E0D\u6388\u65B0\u8D44\u683C");
  if (!ordinary || ordinary.kind !== "local_aux_complete_ordinary_query" || ordinary.readViewId !== f.readViewId || ordinary.lotId !== f.lotId || ordinary.coverage !== "complete" || !Array.isArray(ordinary.rootIds) || ordinary.rootIds.length !== 0) fail("\u672C\u5206\u652F\u987B\u5B9E\u9645\u672C\u5730\u5B8C\u6574no-root\u67E5\u8BE2\uFF1B\u672A\u77E5\u6216\u6B63ordinary\u987B\u53E6\u63A5\u771F\u5B9E\u6E90\uFF0C\u4E0D\u8865\u7A7A");
  const sourceDigest = auxSupplySourceDigest(f);
  if (!eligibility || eligibility.kind !== "local_aux_supply_eligibility_record" || eligibility.status !== "passed" || eligibility.readViewId !== f.readViewId || eligibility.sourceDigest !== sourceDigest || eligibility.orderId !== f.order.id || eligibility.lotId !== f.lotId || eligibility.uomId !== f.uomId || quantity(eligibility.quantity) !== n2 || !cas(eligibility.sourceBalance) || eligibility.sourceBalance.id !== stock.id || eligibility.sourceBalance.expectedVersion !== stock.expectedVersion || !uuid(eligibility.dependencySetId) || !uuid(eligibility.parameterSchemaId) || !hash(eligibility.inputDigest) || !hash(eligibility.scopeDigest) || !hash(eligibility.setDigest) || directLocalDigest(eligibility.policyRevision) !== directLocalDigest(f.policy?.reference)) fail("\u771F\u5B9E\u672C\u5730\u7528\u9014\u9A8C\u8BC1\u539F\u8BB0\u5F55\u4E0E\u5F53\u524D\u6765\u6E90/\u6570\u91CF/CAS\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4F20pass\u4EE3\u66FF");
  if (!policy || !["independent_local", "not_required"].includes(policy.approvalRequirement) || f.approvalRef === null && policy.approvalRequirement !== "not_required") fail("NULL\u4E1A\u52A1\u5BA1\u6279\u987B\u56FA\u5B9A\u653F\u7B56\u660E\u786E\u4E0D\u9700\u5BA1\u6279\uFF0C\u7F3A\u653F\u7B56\u6216\u5F85\u72EC\u7ACB\u5BA1\u6279\u4E0D\u80FD\u5F53NA");
  if (!uuid(f.dependencySnapshotId) || f.approvalRef !== null && !uuid(f.approvalRef)) fail("\u5B9E\u9645\u4F9D\u8D56\u5FEB\u7167/\u65E2\u5B58\u4E1A\u52A1\u5BA1\u6279\u5F15\u7528\u6B20\u9875\uFF0C\u4E0D\u968F\u673A\u8865ID");
  if (errors.length) return blocked();
  const proof = { quantity: { value: event.quantity, uomId: f.uomId }, validationReportId: f.eligibility.reference.id, dependencySetId: eligibility.dependencySetId, parameterSchemaId: eligibility.parameterSchemaId, policyRevision: copy(f.policy.reference), inputDigest: eligibility.inputDigest, scopeDigest: eligibility.scopeDigest, setDigest: eligibility.setDigest };
  if (!selection || selection.kind !== "local_aux_native_stock_selection" || selection.readViewId !== f.readViewId || directLocalDigest(selection.sourceBalance) !== directLocalDigest({ id: stock.id, expectedVersion: stock.expectedVersion }) || selection.lotId !== f.lotId || selection.uomId !== f.uomId || quantity(selection.quantity) !== n2) {
    fail("\u5B9E\u9645native\u5E93\u5B58\u9009\u62E9\u539F\u4EF6\u4E0E\u5168\u4EF6\u539F\u91CF/\u5F53\u524D\u5E93\u5B58CAS\u4E0D\u7B26");
    return blocked();
  }
  const business = { businessDate: input.businessDate, reason: input.reason, approvalRef: f.approvalRef, dependencySnapshotId: f.dependencySnapshotId, payload: { subcontractOrder: copy(f.order), agreementRevision: copy(f.agreement.reference), lotId: f.lotId, quantity: { value: event.quantity, uomId: f.uomId }, occurredAt: event.occurredAt, custodyPartnerId: f.supplierId, ownershipKind: event.ownershipKind, ownershipPartnerId: event.ownershipPartnerId, includedInPrice: event.includedInPrice, originEventKey: event.originEventKey, physicalProof: { documentRevisionId: f.physicalProof.reference.id, contentDigest: f.physicalProof.reference.contentDigest }, sourceBalance: { id: stock.id, expectedVersion: stock.expectedVersion }, stockSelection: { kind: "native_only", selectionEvidence: { documentRevisionId: f.stockSelection.reference.id, contentDigest: f.stockSelection.reference.contentDigest } }, qualityScope: { purpose: "aux_supply", scopeAllocations: [], otherEligibilityProofs: [proof], coveredQuantity: { value: event.quantity, uomId: f.uomId } } } };
  return { state: "prepared", errors: [], business, sourceDigest, stockProjection: { sourceBefore: stock.quantity, sourceAfter: display(quantity(stock.quantity) - n2), otherReservation: display(held), newSupplyNative: event.quantity }, writeAdmission: false, nativeAdmission: false, limits: ["\u4EC5native_only\u672C\u5730\u5B8C\u6574no-root/\u5176\u5B83\u7528\u9014\u653F\u7B56\u6765\u6E90\u7F16\u8BD1\uFF1B\u672A\u5F62\u6210\u4F9B\u6599/\u5E93\u5B58/\u56FA\u5B9Acore\u6216R", "\u771F\u5B9Enative source\u4E03\u6CBB\u7406/148-161\u517C\u5BB9/\u666E\u901A\u8D28\u91CF/\u6B63\u5F0FIAM\u672A\u51C6\u5165\uFF0CLOCAL\u9A8C\u8BC1\u6587\u6863\u4E0D\u5192\u5176producer"] };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxSupplyCore.js
var AUX_SUPPLY_CORE_SCHEMA = "aux-supply-fixed-core.local.1";
var AUX_SUPPLY_CORE_FIELDS = Object.freeze(["id", "tenant_id", "created_at", "created_by", "subcontract_order_id", "item_id", "lot_id", "txn_line_id", "quantity", "uom_id", "ownership_party_id", "included_in_price", "ownership_kind", "agreement_revision_id", "native_fact_kind", "effective_at", "command_receipt_id", "origin_event_key"]);
var properties = Object.fromEntries(AUX_SUPPLY_CORE_FIELDS.map((name) => [name, Object.freeze(name === "quantity" ? { type: "string", pattern: "^(?:0|[1-9][0-9]{0,13})\\.[0-9]{6}$" } : name === "included_in_price" ? { type: "boolean" } : name === "native_fact_kind" ? { const: "supply" } : name === "ownership_kind" ? { enum: Object.freeze(["self", "partner"]) } : name === "origin_event_key" ? { type: "string", minLength: 1, maxLength: 128 } : ["created_at", "effective_at"].includes(name) ? { type: "string", format: "date-time" } : { type: ["lot_id", "ownership_party_id"].includes(name) ? Object.freeze(["string", "null"]) : "string", format: "uuid" })]));
var AUX_SUPPLY_CORE_LOCAL_SCHEMA = Object.freeze({ $schema: "https://json-schema.org/draft/2020-12/schema", $id: "urn:mrpmes:local:aux-supply-fixed-core.1", type: "object", additionalProperties: false, required: AUX_SUPPLY_CORE_FIELDS, properties: Object.freeze(properties) });
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var nullable = /* @__PURE__ */ new Set(["lot_id", "ownership_party_id"]);
function need(x, message) {
  if (!x) throw Error("\u8F85\u6599LOCAL\u6838\u5FC3\uFF1A" + message);
}
function text(x) {
  need(typeof x === "string" && !x.includes("\0") && !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(x), "\u5B57\u7B26\u4E32\u4E0D\u5F97\u542BNUL\u6216\u5B64\u4EE3\u7406");
  return x;
}
function auxNative(value) {
  need(typeof value === "string" && /^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(value), "\u539F\u91CF\u987B\u7CBE\u786E\u975E\u8D1Fnumeric(20,6)\u5B57\u7B26\u4E32");
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, "0"));
}
function auxNativeText(value) {
  need(typeof value === "bigint" && value >= 0n && value <= 99999999999999999999n, "\u539F\u91CF\u8D8A\u754C");
  return String(value / 1000000n) + "." + String(value % 1000000n).padStart(6, "0");
}
function auxUtc(value) {
  need(typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && isOffsetDateTime(value), "\u65F6\u95F4\u987B\u771F\u5B9E\u65E5\u5386\u3001\u663E\u5F0F\u65F6\u533A\u548C\u81F3\u591A\u516D\u4F4D\u5C0F\u6570");
  const match = /\.(\d{1,6})(?:Z|[+-]\d{2}:\d{2})$/.exec(value), fraction = (match?.[1] ?? "").padEnd(6, "0"), utc = new Date(value).toISOString();
  need(/^\d{4}-/.test(utc) && !utc.startsWith("0000-"), "UTC\u6362\u7B97\u8D8A\u51FALOCAL\u5DF2\u6CE8\u518C\u5E74\u4EFD\u8303\u56F4");
  return utc.replace(/\.\d{3}Z$/, "." + fraction + "Z");
}
function encodeAuxSupplyCore(row) {
  need(row && typeof row === "object" && !Array.isArray(row), "\u987B\u771F\u5B9E\u4F9B\u6599\u5B9E\u4F53\u884C");
  const body = {}, types = {};
  for (const name of AUX_SUPPLY_CORE_FIELDS) {
    need(Object.hasOwn(row, name), "\u7F3A\u56FA\u5B9A\u5B57\u6BB5 " + name);
    let value = row[name], type = "uuid";
    if (value === null) {
      need(nullable.has(name), "\u5F53\u524D\u4F9B\u5E94\u56FA\u5B9A\u5B57\u6BB5\u4E0D\u53EFNULL\uFF1A" + name);
      body[name] = null;
      types[name] = type;
      continue;
    }
    if (name === "quantity") {
      value = auxNativeText(auxNative(value));
      need(auxNative(value) > 0n, "\u65B0\u4F9B\u5E94\u91CF\u987B\u6B63");
      type = "numeric(20,6)";
    } else if (name === "created_at" || name === "effective_at") {
      value = auxUtc(value);
      type = "timestamptz";
    } else if (name === "included_in_price") {
      need(typeof value === "boolean", "\u542B\u4EF7\u987Bboolean");
      type = "boolean";
    } else if (["ownership_kind", "native_fact_kind", "origin_event_key"].includes(name)) {
      text(value);
      type = "text";
      if (name === "origin_event_key") need([...value].length >= 1 && [...value].length <= 128, "\u4E8B\u4EF6\u539F\u952E\u987B1\u2014128\u5B57\u7B26");
    } else {
      need(typeof value === "string" && UUID.test(value), "\u5B57\u6BB5\u987BUUID\uFF1A" + name);
      value = value.toLowerCase();
    }
    body[name] = value;
    types[name] = type;
  }
  need(body.native_fact_kind === "supply" && ["self", "partner"].includes(body.ownership_kind), "\u987B\u5F53\u524D\u4F9B\u5E94\u4E0E\u660E\u786E\u7269\u6743");
  need(body.ownership_kind === "self" ? body.ownership_party_id === null : body.ownership_party_id !== null, "\u7269\u6743\u4E0E\u6240\u5C5E\u65B9\u4E0D\u7B26");
  const lp = (x) => String(new TextEncoder().encode(x).length) + ":" + x;
  const bytes = lp(AUX_SUPPLY_CORE_SCHEMA) + AUX_SUPPLY_CORE_FIELDS.map((name) => lp(name) + lp(types[name]) + (body[name] === null ? "N" : "V" + lp(typeof body[name] === "boolean" ? body[name] ? "true" : "false" : body[name]))).join("");
  return { schemaVersion: AUX_SUPPLY_CORE_SCHEMA, body, bytes, digest: sha256(bytes), nativeCodecVerified: false };
}
function decodeAuxSupplyCore(bytes) {
  text(bytes);
  need(new TextEncoder().encode(bytes).length <= 65536, "LOCAL\u6838\u5FC3\u539F\u4EF6\u8D85\u8FC7\u56FA\u5B9A\u6709\u754C\u8303\u56F4");
  let cursor = 0;
  function lp() {
    const colon = bytes.indexOf(":", cursor);
    need(colon >= cursor, "\u7F3A\u957F\u5EA6\u524D\u7F00");
    const digits = bytes.slice(cursor, colon);
    need(/^(?:0|[1-9][0-9]*)$/.test(digits), "\u957F\u5EA6\u987Bcanonical\u975E\u8D1F\u6574\u6570");
    const length = Number(digits);
    need(Number.isSafeInteger(length) && length <= 65536, "\u957F\u5EA6\u524D\u7F00\u8D8A\u754C");
    cursor = colon + 1;
    const start = cursor;
    let count = 0;
    while (count < length) {
      need(cursor < bytes.length, "LP\u539F\u4EF6\u622A\u65AD");
      const code = bytes.codePointAt(cursor), width = code <= 127 ? 1 : code <= 2047 ? 2 : code <= 65535 ? 3 : 4;
      need(count + width <= length, "LP\u4E0D\u5F97\u622A\u65ADUTF-8\u5B57\u7B26");
      count += width;
      cursor += code > 65535 ? 2 : 1;
    }
    return bytes.slice(start, cursor);
  }
  need(lp() === AUX_SUPPLY_CORE_SCHEMA, "\u975E\u672CLOCAL\u5F53\u524DSchema\u6838\u5FC3");
  const body = {};
  for (const name of AUX_SUPPLY_CORE_FIELDS) {
    need(lp() === name, "\u56FA\u5B9A\u5B57\u6BB5\u987A\u5E8F/\u540D\u79F0\u9519\u8BEF\uFF1A" + name);
    const expected = name === "quantity" ? "numeric(20,6)" : ["created_at", "effective_at"].includes(name) ? "timestamptz" : name === "included_in_price" ? "boolean" : ["ownership_kind", "native_fact_kind", "origin_event_key"].includes(name) ? "text" : "uuid";
    need(lp() === expected, "\u56FA\u5B9A\u5217\u7C7B\u578B\u9519\u8BEF\uFF1A" + name);
    const marker = bytes[cursor++];
    if (marker === "N") {
      need(nullable.has(name), "\u56FA\u5B9A\u5B57\u6BB5\u4E0D\u5F97NULL\uFF1A" + name);
      body[name] = null;
    } else {
      need(marker === "V", "\u672A\u77E5NULL/\u503C\u6807\u8BB0");
      const value = lp();
      if (expected === "boolean") {
        need(value === "true" || value === "false", "boolean\u987Btrue/false");
        body[name] = value === "true";
      } else body[name] = value;
    }
  }
  need(cursor === bytes.length, "\u6838\u5FC3\u539F\u4EF6\u542B\u5C3E\u968F\u5B57\u8282");
  const canonical = encodeAuxSupplyCore(body);
  need(canonical.bytes === bytes, "\u5B57\u6BB5\u503C\u987Bcanonical Decimal6/UTC\u5FAE\u79D2/UUID/NULL\u8868\u8FBE");
  return canonical.body;
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxSupplyPosting.js
var copy2 = (x) => structuredClone(x);
var MAX = 9223372036854775807n;
var uuid2 = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
var hash2 = (x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x);
function need2(x, message) {
  if (!x) throw Error("\u8F85\u6599LOCAL\u5B9E\u4F9B\uFF1A" + message);
}
function version(x) {
  need2(typeof x === "string" && /^[1-9][0-9]*$/.test(x) && BigInt(x) < MAX, "\u5B9E\u9645\u7248\u672C\u987B\u53EF\u63A8\u8FDB\u7684\u6B63BIGINT\u5B57\u7B26\u4E32");
  return String(BigInt(x) + 1n);
}
function ref2(x) {
  return x && uuid2(x.id) && uuid2(x.contentSchemaRevisionId) && hash2(x.contentDigest);
}
function same(a, b, message) {
  need2(directLocalDigest(a) === directLocalDigest(b), message);
}
function cleanJson(x) {
  if (x === null || typeof x === "boolean") return;
  if (typeof x === "string") {
    need2(!x.includes("\0") && !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(x), "\u6B63\u6587\u542B\u975E\u6CD5Unicode");
    return;
  }
  if (typeof x === "number") {
    need2(Number.isFinite(x) && Number.isSafeInteger(x), "\u6B63\u6587\u6570\u503C\u987B\u5B89\u5168\u6574\u6570\uFF0C\u7CBE\u786E\u539F\u91CF\u987B\u5B57\u7B26\u4E32");
    return;
  }
  need2(x && typeof x === "object", "\u6B63\u6587\u987B\u5B8C\u6574JSON\uFF0C\u65E0undefined");
  for (const v of Object.values(x)) cleanJson(v);
}
function keys(x, expected, label) {
  need2(x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...expected].sort().join(","), label + "\u5B57\u6BB5\u4E0D\u5B8C\u6574\u6216\u542B\u672A\u77E5\u5B57\u6BB5");
}
function postAuxSupplyRows({ context: c, business: b, authority: a, ledger: l }) {
  need2(c && b && a && l, "\u4E0A\u4E0B\u6587/\u4E1A\u52A1/\u6279\u51C6/\u79C1\u6709\u8D26\u672C\u6B20\u9875");
  cleanJson(b);
  keys(b, ["businessDate", "reason", "approvalRef", "dependencySnapshotId", "payload"], "\u5B8C\u6574467 B");
  const p = b.payload;
  keys(p, ["subcontractOrder", "agreementRevision", "lotId", "quantity", "occurredAt", "custodyPartnerId", "ownershipKind", "ownershipPartnerId", "includedInPrice", "originEventKey", "physicalProof", "sourceBalance", "stockSelection", "qualityScope"], "\u5B9E\u4F9Bpayload");
  for (const name of ["parents", "orders", "supplies", "events"]) need2(l[name] instanceof Map, "\u5B8C\u6574\u79C1\u6709 " + name + " Map\u6B20\u9875");
  need2(l.identities instanceof Set, "\u5B8C\u6574\u5386\u53F2\u8EAB\u4EFDSet\u6B20\u9875");
  need2(c.sourceComplete === true && c.reservationsComplete === true && c.dimensionGroupCount === 0, "\u6E90/\u9884\u7EA6/\u7FA4\u7EC4\u5B8C\u6574\u6027\u6B20\u9875");
  for (const value of [c.tenantId, c.actorId, c.siteId, c.legalEntityId, c.itemId, c.supplierId, c.sourceParentId, c.orderId, a.approvalId, a.commandReceiptId]) need2(uuid2(value), "\u5B9E\u9645\u7236\u6216\u6267\u884C\u8EAB\u4EFD\u6B20\u7F3A");
  need2(typeof a.key === "string" && [...a.key].length >= 1 && [...a.key].length <= 64, "LOCAL\u7269\u7406\u5E42\u7B49\u952E\u987B1\u201464\u5B57\u7B26");
  need2(ref2(a.approvalReference) && ref2(c.statusPolicyReference) && typeof c.supplyStatus === "string" && c.supplyStatus.length > 0, "\u672C\u5730\u6279\u51C6/\u72B6\u6001\u653F\u7B56\u53CA\u771F\u5B9ELOCAL\u72B6\u6001\u6B20\u9875");
  need2(hash2(a.businessDigest) && a.businessDigest === directLocalDigest(b), "\u6279\u51C6\u672A\u7ED1\u5B9A\u5B8C\u6574B");
  need2(typeof b.businessDate === "string" && isCalendarDate(b.businessDate) && typeof b.reason === "string" && [...b.reason].length >= 1 && [...b.reason].length <= 2e3, "\u7ECF\u8425\u65E5/\u539F\u56E0\u4E0D\u7B26");
  need2((b.approvalRef === null || uuid2(b.approvalRef)) && uuid2(b.dependencySnapshotId), "\u6279\u51C6/\u4F9D\u8D56\u5FC5\u987B\u4FDD\u51C6\u786E\u5B57\u6BB5");
  need2(b.approvalRef === a.approvalId, "\u672CLOCAL\u5B9E\u4F9B\u987B\u7ED1\u5B9A\u5B9E\u9645\u72EC\u7ACB\u6279\u51C6");
  keys(p.subcontractOrder, ["id", "expectedVersion"], "\u59D4\u5916CAS");
  keys(p.sourceBalance, ["id", "expectedVersion"], "\u5E93\u5B58CAS");
  keys(p.quantity, ["value", "uomId"], "\u539F\u91CF");
  need2(uuid2(p.lotId) && uuid2(p.quantity.uomId) && typeof p.includedInPrice === "boolean", "lot/\u5355\u4F4D/\u542B\u4EF7\u4E0D\u7B26");
  need2(ref2(p.agreementRevision) && p.physicalProof && uuid2(p.physicalProof.documentRevisionId) && hash2(p.physicalProof.contentDigest), "\u534F\u8BAE/\u5B9E\u7269\u539F\u4EF6\u5F15\u7528\u6B20\u9875");
  same(p.agreementRevision, c.agreementRevision, "\u5F53\u524D\u534F\u8BAE\u539F\u4EF6\u4E0EB\u4E0D\u7B26");
  same(p.physicalProof, c.physicalProof, "\u5F53\u524D\u5B9E\u7269\u539F\u4EF6\u4E0EB\u4E0D\u7B26");
  need2(hash2(c.sourceEvidenceDigest), "\u5B9E\u9645\u6E90\u89C2\u5BDF\u6458\u8981\u6B20\u9875");
  need2(p.custodyPartnerId === c.supplierId && p.subcontractOrder.id === c.orderId && p.sourceBalance.id === c.sourceParentId, "\u4F9B\u5E94\u5546/\u59D4\u5916/\u6E90\u5E93\u5B58\u9519\u7236");
  need2(["self", "partner"].includes(p.ownershipKind) && (p.ownershipKind === "self" ? p.ownershipPartnerId === null : uuid2(p.ownershipPartnerId)), "\u7269\u6743\u6761\u4EF6\u4E0D\u7B26");
  need2(typeof p.originEventKey === "string" && [...p.originEventKey].length >= 1 && [...p.originEventKey].length <= 128, "\u539F\u4E8B\u4EF6\u952E\u987B\u5B8C\u65741\u2014128\u5B57\u7B26");
  keys(p.stockSelection, ["kind", "selectionEvidence"], "native\u9009\u62E9");
  need2(p.stockSelection.kind === "native_only" && p.stockSelection.selectionEvidence && uuid2(p.stockSelection.selectionEvidence.documentRevisionId) && hash2(p.stockSelection.selectionEvidence.contentDigest), "\u672Ckernel\u4EC5\u5904\u7406\u6709\u771F\u5B9E\u9009\u62E9\u539F\u4EF6\u7684native_only");
  same(p.stockSelection.selectionEvidence, c.selectionEvidence, "\u5F53\u524D\u7269\u7406\u9009\u62E9\u539F\u4EF6\u4E0D\u7B26");
  const q = auxNative(p.quantity.value);
  need2(q > 0n, "\u5B9E\u9645\u4F9B\u5E94\u91CF\u987B\u6B63");
  const quality = p.qualityScope;
  keys(quality, ["purpose", "scopeAllocations", "otherEligibilityProofs", "coveredQuantity"], "\u5B8C\u6574\u8D28\u91CF\u610F\u56FE");
  need2(quality.purpose === "aux_supply" && Array.isArray(quality.scopeAllocations) && Array.isArray(quality.otherEligibilityProofs) && quality.otherEligibilityProofs.length <= 1e3 && quality.scopeAllocations.length === 0, "\u672CLOCAL\u5C42\u4E0D\u529E\u7406\u6B63\u5F0Fscope\u8F6C\u79FB");
  need2(quality.coveredQuantity?.uomId === p.quantity.uomId && auxNative(quality.coveredQuantity.value) === q, "\u6765\u6E90\u8D44\u683C\u8986\u76D6\u603B\u91CF\u4E0D\u7B26");
  let covered = 0n;
  for (const proof of quality.otherEligibilityProofs) {
    need2(proof?.quantity?.uomId === p.quantity.uomId && auxNative(proof.quantity.value) > 0n && uuid2(proof.validationReportId) && uuid2(proof.dependencySetId) && uuid2(proof.parameterSchemaId) && ref2(proof.policyRevision) && hash2(proof.inputDigest) && hash2(proof.scopeDigest) && hash2(proof.setDigest), "\u672C\u5730\u5176\u5B83\u7528\u9014\u8D44\u683C\u5F15\u7528\u4E0D\u5B8C\u6574");
    covered += auxNative(proof.quantity.value);
  }
  need2(covered === q, "\u5176\u5B83\u7528\u9014\u8D44\u683C\u987B\u5B8C\u6574\u8986\u76D6\u672C\u6B21\u91CF");
  const parent = copy2(l.parents.get(c.sourceParentId)), order = copy2(l.orders.get(c.orderId));
  need2(parent && order, "\u771F\u5B9E\u5E93\u5B58\u6216\u59D4\u5916\u7236\u7F3A\u884C\uFF0C\u4E0D\u80FD\u88650");
  keys(parent, ["id", "tenant_id", "created_at", "updated_at", "row_version", "location_id", "lot_id", "owner_partner_id", "operation_type_id", "stock_status", "uom_id", "quantity", "piece_count", "weight_kg", "last_txn_line_id", "legal_entity_id"], "\u5B8C\u6574161\u6E90\u5E93\u5B58\u884C");
  keys(order, ["id", "tenant_id", "created_at", "updated_at", "row_version", "site_id", "order_no", "supplier_id", "work_operation_id", "quantity", "uom_id", "unit_price", "due_on", "status", "job_kind", "conversion_order_id", "current_commercial_revision_id"], "\u5B8C\u6574161\u59D4\u5916\u7236\u884C");
  need2(parent.id === c.sourceParentId && uuid2(parent.location_id) && parent.tenant_id === c.tenantId && parent.legal_entity_id === c.legalEntityId && parent.lot_id === p.lotId && parent.uom_id === p.quantity.uomId && parent.owner_partner_id === p.ownershipPartnerId, "\u6E90\u5E93\u5B58\u771F\u5B9E\u81EA\u7136\u6876\u4E0D\u7B26");
  need2(parent.stock_status === "available" && parent.operation_type_id === null && parent.piece_count === null, "\u672CLOCAL\u5B9E\u4F9B\u4EC5\u660E\u786Eavailable\u975E\u5DE5\u5E8Fnative\u6876\uFF0C\u4E0D\u63A8\u5BFC\u6839\u6570");
  need2(parent.row_version === p.sourceBalance.expectedVersion && order.row_version === p.subcontractOrder.expectedVersion, "\u5F53\u524D\u7236CAS\u5DF2\u53D8\u5316");
  need2(order.id === c.orderId && order.tenant_id === c.tenantId && order.site_id === c.siteId && order.supplier_id === c.supplierId && ["approved", "sent", "part_received"].includes(order.status), "\u59D4\u5916\u771F\u5B9E\u7236/\u4F9B\u5E94\u5546/\u5F53\u524D\u529E\u7406\u72B6\u6001\u4E0D\u7B26");
  const parentNext = version(parent.row_version), orderNext = version(order.row_version), before2 = auxNative(parent.quantity);
  let reserved = 0n;
  need2(Array.isArray(c.reservations), "\u771F\u5B9E\u9884\u7EA6\u5B8C\u6574\u96C6\u6B20\u9875");
  const reservationIds = /* @__PURE__ */ new Set();
  for (const r of c.reservations) {
    need2(r && uuid2(r.id) && !reservationIds.has(r.id) && r.tenant_id === c.tenantId && r.balance_id === parent.id && r.uom_id === parent.uom_id && ["active", "fulfilled", "released"].includes(r.status), "\u771F\u5B9E\u9884\u7EA6\u7236\u94FE/\u5355\u4F4D/\u8EAB\u4EFD\u4E0D\u7B26");
    reservationIds.add(r.id);
    const original2 = auxNative(r.reserved_qty), fulfilled = auxNative(r.fulfilled_qty), released = auxNative(r.released_qty);
    need2(fulfilled + released <= original2, "\u9884\u7EA6\u5C65\u884C/\u91CA\u653E\u8D85\u539F\u91CF");
    const remaining = original2 - fulfilled - released;
    need2(r.status === "active" || remaining === 0n, "\u975Eactive\u9884\u7EA6\u4ECD\u6709\u672A\u5904\u7F6E\u91CF");
    reserved += remaining;
  }
  need2(reserved <= before2 && q <= before2 - reserved, "\u5B9E\u4F9B\u8D85\u5B8C\u6574\u5E93\u5B58\u6263\u9884\u7EA6\u53EF\u7528\u91CF");
  let weightDelta = null, afterWeight = null;
  if (parent.weight_kg !== null) {
    const w = auxNative(parent.weight_kg), dw = auxNative(c.weightDebitKg);
    need2(dw <= w, "\u72EC\u7ACB\u5B9E\u9645\u91CD\u91CF\u51FA\u8D26\u8D85\u4F59\u989D");
    weightDelta = "-" + auxNativeText(dw);
    afterWeight = auxNativeText(w - dw);
  } else need2(c.weightDebitKg === void 0 || c.weightDebitKg === null, "\u672A\u77E5\u5E93\u5B58\u91CD\u91CF\u4E0D\u5F97\u5047\u51FA\u91CD\u91CF");
  const eventKey = c.orderId + ":" + p.originEventKey;
  need2(!l.events.has(eventKey), "\u540C\u59D4\u5916\u539F\u4E8B\u4EF6\u5DF2\u4F9B\u5E94\uFF0C\u6362command key\u4E0D\u80FD\u91CD\u590D");
  for (const s of l.supplies.values()) need2(!(s.tenant_id === c.tenantId && s.subcontract_order_id === c.orderId && s.origin_event_key === p.originEventKey), "\u4F9B\u5E94\u5386\u53F2\u4E2D\u540C\u6839\u4E8B\u4EF6\u5DF2\u5B58\u5728");
  const allocated = /* @__PURE__ */ new Set();
  for (const value of l.identities) {
    need2(uuid2(value), "\u5386\u53F2\u8EAB\u4EFD\u96C6\u5408\u672A\u77E5");
    allocated.add(value.toLowerCase());
  }
  for (const map of [l.parents, l.orders, l.supplies]) for (const row of map.values()) {
    need2(row && uuid2(row.id), "\u79C1\u6709\u5B9E\u9645\u884C\u8EAB\u4EFD\u6B20\u9875");
    allocated.add(row.id.toLowerCase());
  }
  function protectReferences(value) {
    if (uuid2(value)) allocated.add(value.toLowerCase());
    else if (value && typeof value === "object") for (const part of Object.values(value)) protectReferences(part);
  }
  protectReferences(c);
  protectReferences(b);
  protectReferences(a);
  function id() {
    const value = crypto.randomUUID();
    need2(uuid2(value) && !allocated.has(value.toLowerCase()), "\u65B0\u8EAB\u4EFD\u78B0\u649E");
    allocated.add(value.toLowerCase());
    return value;
  }
  const txnId = id(), lineId = id(), supplyId = id(), now = auxUtc(a.now ?? (/* @__PURE__ */ new Date()).toISOString()), occurredAt = auxUtc(p.occurredAt), base = { tenant_id: c.tenantId, created_at: now }, mutable = { ...base, updated_at: now, row_version: "1" };
  const txn = { ...mutable, id: txnId, site_id: c.siteId, txn_no: "LOCAL-AUX-" + txnId, txn_kind: "issue", business_date: b.businessDate, occurred_at: occurredAt, idempotency_key: a.key, status: "posted", posted_at: now, posted_by: c.actorId, reversal_of_id: null, legal_entity_id: c.legalEntityId };
  const line = { ...base, id: lineId, txn_id: txnId, line_no: 1 };
  const data = { ...mutable, id: lineId, txn_id: txnId, line_no: 1, location_id: parent.location_id, lot_id: p.lotId, owner_partner_id: parent.owner_partner_id, operation_type_id: null, stock_status: parent.stock_status, quantity_delta: "-" + auxNativeText(q), uom_id: p.quantity.uomId, piece_delta: null, weight_delta_kg: weightDelta, line_effect_kind: "native_change", consumption_route: null };
  const sourceAfter = { ...parent, quantity: auxNativeText(before2 - q), weight_kg: afterWeight, row_version: parentNext, updated_at: now, last_txn_line_id: lineId }, orderAfter = { ...order, row_version: orderNext, updated_at: now };
  const supply = { ...base, id: supplyId, created_by: c.actorId, version: "1", status: c.supplyStatus, subcontract_order_id: c.orderId, item_id: c.itemId, lot_id: p.lotId, txn_line_id: lineId, quantity: auxNativeText(q), uom_id: p.quantity.uomId, ownership_party_id: p.ownershipPartnerId, included_in_price: p.includedInPrice, ownership_kind: p.ownershipKind, agreement_revision_id: p.agreementRevision.id, native_fact_kind: "supply", effective_at: occurredAt, command_receipt_id: a.commandReceiptId, origin_event_key: p.originEventKey };
  const core = encodeAuxSupplyCore(supply), rows = [["inventory_txn", txn], ["inventory_txn_line", line], ["inventory_txn_line_data", data], ["inventory_balance", sourceAfter], ["subcontract_order", orderAfter], ["subcontract_aux_material", supply]].map(([objectType, row]) => ({ objectType, row }));
  const result2 = { rows: copy2(rows), sourceBefore: copy2(parent), sourceAfter: copy2(sourceAfter), supply: copy2(supply), core, changedVersion: { sourceBalance: { id: parent.id, version: parentNext }, subcontractOrder: { id: order.id, version: orderNext }, sourceSupply: { id: supplyId, version: "1" } }, outcome: { sourceSupply: { id: supplyId, version: "1" }, subcontractOrder: { id: order.id, version: orderNext }, quantity: copy2(p.quantity), qualityMovements: [], physicalEvidence: copy2(p.physicalProof), completedAt: now, auxMaterialRecordId: supplyId, inventoryTxnId: txnId, nativeFactKind: "supply", agreementRevisionId: p.agreementRevision.id, originEventKey: p.originEventKey, secondDomainEffect: false }, nativeAdmission: false, nativeCodecVerified: false, formalQualityEffect: false };
  const publishedParent = copy2(sourceAfter), publishedOrder = copy2(orderAfter), publishedSupply = copy2(supply), publishedIdentities = new Set(allocated);
  l.parents.set(parent.id, publishedParent);
  l.orders.set(order.id, publishedOrder);
  l.supplies.set(supplyId, publishedSupply);
  l.events.set(eventKey, supplyId);
  l.identities = publishedIdentities;
  return result2;
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxSupplyModel.js
var owners = /* @__PURE__ */ new WeakMap();
var approvals = /* @__PURE__ */ new WeakMap();
var operations = /* @__PURE__ */ new WeakMap();
var copy3 = (x) => structuredClone(x);
var UUID2 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var roles = ["coordinator", "reviewer", "warehouse"];
var required = { physical: ["schemaVersion", "tenantId", "subcontractOrderId", "agreementRevisionId", "lotId", "uomId", "quantity", "occurredAt", "custodyPartnerId", "ownershipKind", "ownershipPartnerId", "includedInPrice", "originEventKey", "sourceBalanceId"], agreement: ["kind", "status", "orderId", "supplierId", "uomId", "includedInPrice"], policy: ["kind", "purpose", "allowSupply", "approvalRequirement", "supplierId", "uomId", "allowedLotIds", "validFrom", "validTo", "supplyStatus"], selection: ["kind", "readViewId", "sourceBalance", "lotId", "uomId", "quantity"], ordinary: ["kind", "readViewId", "lotId", "coverage", "rootIds"], eligibility: ["kind", "status", "readViewId", "sourceDigest", "orderId", "lotId", "uomId", "quantity", "sourceBalance", "dependencySetId", "parameterSchemaId", "policyRevision", "inputDigest", "scopeDigest", "setDigest"], dependency: ["kind", "readViewId", "sourceBalance", "order", "references"], draft: ["edition", "version", "input", "business", "sourceFrame"], approval: ["approvalId", "draft", "businessDigest", "sourceDigest", "sourceFrame", "authorActorId", "approverActorId"], source: ["edition", "draft", "approval", "facts", "businessDigest"], result: ["edition", "key", "commandReceiptId", "sourceUsed", "approval", "business", "supplyCore", "nativeResultCandidate", "actualLocalMutation", "nativeAdmission", "nativeLimits"] };
function fresh(o) {
  const value = crypto.randomUUID();
  if (!UUID2.test(value) || o.ledger.identities.has(value.toLowerCase())) throw Error("\u65B0\u8EAB\u4EFD\u4E0E\u5386\u53F2\u539F\u8EAB\u4EFD\u78B0\u649E");
  o.ledger.identities.add(value.toLowerCase());
  return value;
}
function allowed(o) {
  return Boolean(o && o.condition === "ready" && roles.includes(o.role));
}
function issue(o, role, body, { entityId = null, bytes = null } = {}) {
  const schema = o.registry.get(role);
  if (!schema) throw Error("\u672A\u767B\u8BB0LOCAL\u539F\u4EF6Schema");
  const id = entityId ?? fresh(o);
  if (o.documents.has(id)) throw Error("\u539F\u4EF6ID\u5DF2\u5B58\u5728\uFF0C\u62D2\u8986\u76D6\u5386\u53F2");
  const raw = bytes ?? JSON.stringify(body), reference = { id, contentSchemaRevisionId: schema.id, contentDigest: sha256(raw) };
  o.documents.set(id, { role, reference, bytes: raw });
  return copy3(reference);
}
function document(o, reference, role) {
  const row = reference && o.documents.get(reference.id);
  if (!row || row.role !== role || directLocalDigest(row.reference) !== directLocalDigest(reference) || sha256(row.bytes) !== reference.contentDigest || o.registry.get(role)?.id !== reference.contentSchemaRevisionId) return null;
  try {
    return { reference: copy3(reference), bytes: row.bytes, body: role === "core" ? decodeAuxSupplyCore(row.bytes) : JSON.parse(row.bytes) };
  } catch {
    return null;
  }
}
var docFacts = (o, ref3, role) => ref3 ? { reference: copy3(ref3), bytes: document(o, ref3, role)?.bytes ?? null } : null;
function checkpoint(o) {
  return copy3({ ledger: o.ledger, documents: o.documents, frame: o.frame, prepared: o.prepared, currentApprovalId: o.currentApprovalId, approvalRequests: o.approvalRequests, selectedId: o.selectedId, condition: o.condition, withdrawn: o.withdrawn });
}
function rollback(o, s) {
  Object.assign(o, s);
}
function selected(o) {
  return o.events.find((x) => x.reference.id === o.selectedId);
}
function facts(o) {
  const event = selected(o), parent = o.ledger.parents.get(o.sourceParentId), order = o.ledger.orders.get(o.orderId), p = o.prepared;
  return { tenantId: o.tenantId, readViewId: p?.readViewId ?? o.initialReadViewId, supplierId: o.supplierId, uomId: o.uomId, lotId: o.lotId, order: { id: order.id, expectedVersion: order.row_version }, sourceBalance: { id: parent.id, expectedVersion: parent.row_version, locationId: parent.location_id, quantity: parent.quantity, dimensionMode: "native_only", stockStatus: parent.stock_status, ownershipKind: parent.owner_partner_id === null ? "self" : "partner", ownershipPartnerId: parent.owner_partner_id, lotId: parent.lot_id, uomId: parent.uom_id }, stockSet: { coverage: o.reservationCoverage, reservations: o.reservations.map((r) => ({ id: r.id, quantity: display(decimal(r.reserved_qty) - decimal(r.fulfilled_qty) - decimal(r.released_qty)), uomId: r.uom_id })) }, registeredEvents: [...o.ledger.supplies.values()].map((s) => ({ tenantId: s.tenant_id, supplierId: o.ledger.orders.get(s.subcontract_order_id)?.supplier_id, originEventKey: s.origin_event_key })), agreement: docFacts(o, o.agreementReference, "agreement"), physicalProof: { ...docFacts(o, event.reference, "physical"), currentReadState: o.withdrawn.has(event.reference.id) ? "withdrawn" : "ready" }, stockSelection: docFacts(o, p?.selectionReference, "selection"), policy: docFacts(o, o.policyReference, "policy"), ordinaryRootObservation: docFacts(o, p?.ordinaryReference, "ordinary"), eligibility: docFacts(o, p?.eligibilityReference, "eligibility"), dependencySnapshotId: p?.dependencyReference.id ?? null, approvalRef: o.currentApprovalId };
}
function openAuxSupplyTask() {
  const token = Object.freeze({}), o = { ledger: { parents: /* @__PURE__ */ new Map(), orders: /* @__PURE__ */ new Map(), supplies: /* @__PURE__ */ new Map(), events: /* @__PURE__ */ new Map(), identities: /* @__PURE__ */ new Set() }, documents: /* @__PURE__ */ new Map(), registry: /* @__PURE__ */ new Map(), events: [], drafts: [], results: [], executions: /* @__PURE__ */ new Map(), approvalRequests: /* @__PURE__ */ new Map(), currentApprovalId: null, approval: null, pending: null, prepared: null, frame: 1, role: "coordinator", condition: "ready", reservationCoverage: "complete", withdrawn: /* @__PURE__ */ new Set(), ordinaryRoots: /* @__PURE__ */ new Map() };
  for (const name of ["tenantId", "siteId", "legalEntityId", "supplierId", "uomId", "lotId", "itemId", "orderId", "sourceParentId", "initialReadViewId"]) o[name] = fresh(o);
  o.actors = Object.fromEntries(roles.map((r) => [r, fresh(o)]));
  for (const [role, keys2] of Object.entries(required)) o.registry.set(role, { id: fresh(o), role, body: { $id: "urn:mrpmes:local:aux-supply:" + role + ".1", type: "object", required: keys2, properties: Object.fromEntries(keys2.map((k) => [k, {}])) } });
  o.registry.set("core", { id: fresh(o), role: "core", body: copy3(AUX_SUPPLY_CORE_LOCAL_SCHEMA), codec: "aux-supply-fixed-core.local.1" });
  const at = "2026-10-28T08:00:00.000000Z", parent = { id: o.sourceParentId, tenant_id: o.tenantId, created_at: at, updated_at: at, row_version: "9007199254741001", location_id: fresh(o), lot_id: o.lotId, owner_partner_id: null, operation_type_id: null, stock_status: "available", uom_id: o.uomId, quantity: "100.000000", piece_count: null, weight_kg: null, last_txn_line_id: fresh(o), legal_entity_id: o.legalEntityId };
  o.ledger.parents.set(parent.id, parent);
  o.ledger.orders.set(o.orderId, { id: o.orderId, tenant_id: o.tenantId, created_at: at, updated_at: at, row_version: "9007199254740993", site_id: o.siteId, order_no: "LOCAL-AUX-EXISTING-100", supplier_id: o.supplierId, work_operation_id: fresh(o), quantity: "100.000000", uom_id: o.uomId, unit_price: "12.5000", due_on: "2026-11-05", status: "sent", job_kind: "process", conversion_order_id: null, current_commercial_revision_id: null });
  o.reservations = [{ id: fresh(o), tenant_id: o.tenantId, created_at: at, updated_at: at, row_version: "9007199254741007", balance_id: parent.id, sales_order_line_id: fresh(o), work_operation_id: null, reserved_qty: "20.000000", fulfilled_qty: "0.000000", released_qty: "0.000000", status: "active", uom_id: o.uomId, initial_piece_count: null, fulfilled_piece_count: null, released_piece_count: null, reservation_basis: "quantity" }];
  o.agreementReference = issue(o, "agreement", { kind: "local_aux_supply_agreement", status: "published", orderId: o.orderId, supplierId: o.supplierId, uomId: o.uomId, includedInPrice: true });
  o.policyReference = issue(o, "policy", { kind: "local_aux_supply_policy", purpose: "aux_supply", allowSupply: true, approvalRequirement: "independent_local", supplierId: o.supplierId, uomId: o.uomId, allowedLotIds: [o.lotId], validFrom: "2026-10-01", validTo: "2027-01-01", supplyStatus: "active" });
  for (const quantity2 of ["30.000000", "50.000000"]) {
    const body = { schemaVersion: "aux-supply-physical-observation.local.1", tenantId: o.tenantId, subcontractOrderId: o.orderId, agreementRevisionId: o.agreementReference.id, lotId: o.lotId, uomId: o.uomId, quantity: quantity2, occurredAt: "2026-10-28T18:30:00.123456+08:00", custodyPartnerId: o.supplierId, ownershipKind: "self", ownershipPartnerId: null, includedInPrice: true, originEventKey: "LOCAL-AUX-SUPPLY-" + quantity2.split(".")[0], sourceBalanceId: parent.id }, reference = issue(o, "physical", body);
    o.events.push({ label: quantity2.split(".")[0] + "kg\u72EC\u7ACB\u8F85\u6599\u5B9E\u4EA4\u539F\u4EF6", reference });
  }
  o.selectedId = o.events[0].reference.id;
  owners.set(token, o);
  return token;
}
function setAuxSupplyRole(token, role) {
  const o = owners.get(token);
  if (!o || ![...roles, "commercial"].includes(role)) return false;
  o.role = role;
  return true;
}
function setAuxSupplyReadState(token, state) {
  const o = owners.get(token);
  if (!o || !["ready", "denied", "offline"].includes(state)) return false;
  if (o.condition !== state) {
    o.condition = state;
    o.frame++;
  }
  return true;
}
function makeAuxSupplyInput(token) {
  const o = owners.get(token);
  return allowed(o) ? { businessDate: "2026-10-28", reason: "\u6309\u672C\u4EFD\u72EC\u7ACB\u8F85\u6599\u5B9E\u4EA4\u4E0E\u5F53\u524D\u7528\u9014\u6765\u6E90\uFF0C\u4E00\u6B21\u771F\u5B9E\u4F9B\u6599\uFF1B\u4E0D\u8BB0\u751F\u4EA7\u8017\u7528", eventDocumentId: o.selectedId } : null;
}
function selectAuxSupplyEvent(token, referenceId) {
  const o = owners.get(token);
  if (!allowed(o) || o.role !== "coordinator" || o.pending || !o.events.some((e) => e.reference.id === referenceId)) return { status: "unavailable" };
  if (o.selectedId !== referenceId) {
    o.selectedId = referenceId;
    o.prepared = null;
    o.currentApprovalId = null;
    o.approval = null;
    o.frame++;
  }
  return { status: "selected", input: makeAuxSupplyInput(token) };
}
function inputReady(o, input) {
  return input && Object.keys(input).sort().join(",") === "businessDate,eventDocumentId,reason" && input.eventDocumentId === o.selectedId;
}
function prepareAuxSupply(token, input) {
  const o = owners.get(token);
  if (!allowed(o) || o.role !== "coordinator") return { status: "unavailable" };
  if (o.pending) return { status: "unknown" };
  if (!inputReady(o, input)) return { status: "blocked", message: "\u5B8C\u6574\u8F93\u5165\u5FC5\u987B\u7ED1\u5B9A\u5F53\u524D\u5177\u540D\u5B9E\u4EA4\u539F\u4EF6" };
  const saved = checkpoint(o);
  try {
    o.frame++;
    o.currentApprovalId = fresh(o);
    o.approvalRequests.set(o.currentApprovalId, { id: o.currentApprovalId, state: "pending", eventId: o.selectedId });
    const readViewId = fresh(o), f = facts(o), e = JSON.parse(f.physicalProof.bytes), sourceBalance = { id: f.sourceBalance.id, expectedVersion: f.sourceBalance.expectedVersion };
    const selectionReference = issue(o, "selection", { kind: "local_aux_native_stock_selection", readViewId, sourceBalance, lotId: o.lotId, uomId: o.uomId, quantity: e.quantity });
    const roots = [...o.ordinaryRoots.values()].filter((r) => r.tenantId === o.tenantId && r.lotId === o.lotId);
    const ordinaryReference = issue(o, "ordinary", { kind: "local_aux_complete_ordinary_query", readViewId, lotId: o.lotId, coverage: "complete", rootIds: roots.map((r) => r.id), predicate: { tenantId: o.tenantId, lotId: o.lotId, sourceBalanceId: o.sourceParentId }, source: "\u679A\u4E3E\u6B64\u79C1\u6709LOCAL\u6570\u636E\u7A7A\u95F4\u5168\u90E8ordinaryRoots\u7684\u5B9E\u9645\u7ED3\u679C\uFF1B\u975E\u6B63\u5F0F72\u8868\u6355\u83B7" });
    const dependencyReference = issue(o, "dependency", { kind: "local_aux_dependency_snapshot", readViewId, sourceBalance, order: f.order, references: [o.agreementReference, o.policyReference, o.events.find((x) => x.reference.id === o.selectedId).reference, selectionReference, ordinaryReference] });
    o.prepared = { readViewId, selectionReference, ordinaryReference, dependencyReference, eligibilityReference: null, businessDate: input.businessDate };
    const current2 = facts(o), policy = JSON.parse(current2.policy.bytes), n2 = decimal(e.quantity), free = decimal(current2.sourceBalance.quantity) - current2.stockSet.reservations.reduce((a, r) => a + decimal(r.quantity), 0n);
    const passed = roots.length === 0 && o.reservationCoverage === "complete" && n2 > 0n && n2 <= free && policy.allowSupply === true && current2.physicalProof.currentReadState === "ready" && typeof input.businessDate === "string" && input.businessDate >= policy.validFrom && input.businessDate < policy.validTo;
    const eligibilityReference = issue(o, "eligibility", { kind: "local_aux_supply_eligibility_record", status: passed ? "passed" : "incomplete", readViewId, sourceDigest: auxSupplySourceDigest(current2), orderId: o.orderId, lotId: o.lotId, uomId: o.uomId, quantity: e.quantity, sourceBalance, dependencySetId: dependencyReference.id, parameterSchemaId: o.registry.get("policy").id, policyRevision: copy3(o.policyReference), inputDigest: directLocalDigest({ sourceBalance, quantity: e.quantity, businessDate: input.businessDate }), scopeDigest: directLocalDigest({ tenantId: o.tenantId, orderId: o.orderId, lotId: o.lotId, uomId: o.uomId, purpose: "aux_supply" }), setDigest: directLocalDigest(document(o, dependencyReference, "dependency").body) });
    o.prepared.eligibilityReference = eligibilityReference;
    const result2 = inspectAuxSupplySource(facts(o), { businessDate: input.businessDate, reason: input.reason });
    return { status: result2.state === "prepared" ? "prepared" : "blocked", message: result2.errors.join("\uFF1B"), sourceFrame: String(o.frame) };
  } catch {
    rollback(o, saved);
    return { status: "failed", message: "\u672C\u5730\u6765\u6E90\u51C6\u5907\u5931\u8D25\u5DF2\u56DE\u6EDA\u539F\u4EF6\u4E0E\u8BFB\u53D6\u5E27\uFF0C\u672A\u4F9B\u6599" };
  }
}
function compile(o, input) {
  if (!inputReady(o, input) || o.prepared?.businessDate !== input.businessDate) return { state: "incomplete", errors: ["\u5148\u6309\u5F53\u524D\u539F\u4EF6/\u7ECF\u8425\u65E5\u6838\u5B8C\u6574\u6765\u6E90"], business: null };
  return inspectAuxSupplySource(facts(o), { businessDate: input.businessDate, reason: input.reason });
}
function saveAuxSupplyDraft(token, input) {
  const o = owners.get(token);
  if (!allowed(o) || o.role !== "coordinator") return { status: "unavailable" };
  if (o.pending) return { status: "unknown" };
  let r = compile(o, input);
  if (r.state !== "prepared") return { status: "blocked", message: r.errors.join("\uFF1B") };
  const prior = o.drafts.filter((d) => d.eventId === o.selectedId).at(-1);
  if (prior && directLocalDigest(prior.business) === directLocalDigest(r.business) && prior.sourceFrame === String(o.frame)) return { status: "unchanged", reference: copy3(prior.reference), version: prior.version };
  const saved = checkpoint(o);
  try {
    if (prior && r.business.approvalRef === prior.business.approvalRef) {
      o.currentApprovalId = fresh(o);
      o.approvalRequests.set(o.currentApprovalId, { id: o.currentApprovalId, state: "pending", eventId: o.selectedId });
      r = compile(o, input);
    }
    const body = { edition: "aux-supply-task.local.1", version: String(o.drafts.length + 1), input: copy3(input), business: copy3(r.business), sourceFrame: String(o.frame) }, reference = issue(o, "draft", body), record = { ...body, reference, eventId: o.selectedId };
    o.drafts.push(record);
    o.approval = null;
    return { status: "saved", reference: copy3(reference), version: body.version };
  } catch {
    rollback(o, saved);
    return { status: "failed", message: "\u5B8C\u6574\u7A3F\u4FDD\u5B58\u5931\u8D25\uFF0C\u672A\u5F62\u6210\u65B0\u529E\u7406" };
  }
}
function currentDraft(o) {
  const draft = o.drafts.filter((d) => d.eventId === o.selectedId).at(-1);
  if (!draft) return { error: "\u5148\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u8F85\u6599\u5B9E\u4F9B\u7A3F" };
  const r = compile(o, draft.input);
  return r.state !== "prepared" || directLocalDigest(r.business) !== directLocalDigest(draft.business) || draft.sourceFrame !== String(o.frame) ? { error: r.errors.join("\uFF1B") || "\u5F53\u524D\u5E93\u5B58/\u6765\u6E90\u6216\u5B8C\u6574\u7A3F\u5DF2\u53D8\uFF0C\u91CD\u65B0\u51C6\u5907\u4FDD\u5B58\u590D\u6838" } : { draft, result: r };
}
function approveAuxSupply(token) {
  const o = owners.get(token);
  if (!allowed(o) || o.role !== "reviewer" || o.pending) return { status: "unavailable" };
  const c = currentDraft(o);
  if (c.error) return { status: "blocked", message: c.error };
  if (o.approval?.draftId === c.draft.reference.id) return { status: "approved", token: o.approval.token, reference: copy3(o.approval.reference), key: o.approval.key };
  const approvalId = c.draft.business.approvalRef, request = o.approvalRequests.get(approvalId);
  if (!request || request.eventId !== o.selectedId) return { status: "blocked", message: "\u7F3A\u771F\u5B9E\u672C\u5730\u5F85\u6279\u5B9E\u4F53" };
  const saved = checkpoint(o);
  try {
    const key = "Q4-AUX-SUPPLY-" + fresh(o), body = { approvalId, draft: copy3(c.draft.reference), businessDigest: directLocalDigest(c.draft.business), sourceDigest: c.result.sourceDigest, sourceFrame: String(o.frame), authorActorId: o.actors.coordinator, approverActorId: o.actors.reviewer }, reference = issue(o, "approval", body), a = { owner: token, token: Object.freeze({}), approvalId, key, reference, draftId: c.draft.reference.id, ...body };
    request.state = "approved";
    o.approval = a;
    approvals.set(a.token, a);
    return { status: "approved", token: a.token, reference: copy3(reference), key };
  } catch {
    rollback(o, saved);
    return { status: "failed" };
  }
}
function executeAuxSupply(token, approvalToken, { loseReply = false } = {}) {
  const o = owners.get(token), a = approvals.get(approvalToken);
  if (!allowed(o) || o.role !== "warehouse" || a?.owner !== token) return { status: "unavailable" };
  const old = o.executions.get(a.key);
  if (old) return o.pending?.key === a.key ? { status: "unknown", key: a.key, operation: o.pending.operation } : { status: "committed", ...copy3(old), repeated: true };
  if (o.pending) return { status: "unknown", key: o.pending.key };
  const c = currentDraft(o);
  if (c.error || o.approval !== a || a.draftId !== c.draft.reference.id || o.approvalRequests.get(a.approvalId)?.state !== "approved") return { status: "stale", message: c.error || "\u5F53\u524D\u5B8C\u6574\u7A3F\u4E0E\u72EC\u7ACB\u6279\u51C6\u4E0D\u7B26" };
  const saved = checkpoint(o);
  try {
    const f = facts(o), sourceUsed = issue(o, "source", { edition: "aux-supply-execution-source.local.1", draft: copy3(c.draft.reference), approval: copy3(a.reference), facts: copy3(f), businessDigest: directLocalDigest(c.draft.business) }), commandReceiptId = fresh(o), p = c.draft.business.payload, policy = document(o, o.policyReference, "policy").body;
    const mutation = postAuxSupplyRows({ context: { tenantId: o.tenantId, actorId: o.actors.warehouse, siteId: o.siteId, legalEntityId: o.legalEntityId, itemId: o.itemId, supplierId: o.supplierId, sourceParentId: o.sourceParentId, orderId: o.orderId, agreementRevision: copy3(p.agreementRevision), physicalProof: copy3(p.physicalProof), selectionEvidence: copy3(p.stockSelection.selectionEvidence), sourceEvidenceDigest: f.eligibility.reference.contentDigest, sourceComplete: true, reservationsComplete: o.reservationCoverage === "complete", reservations: copy3(o.reservations), dimensionGroupCount: 0, supplyStatus: policy.supplyStatus, statusPolicyReference: copy3(o.policyReference) }, business: c.draft.business, authority: { key: a.key, approvalId: a.approvalId, commandReceiptId, approvalReference: copy3(a.reference), businessDigest: directLocalDigest(c.draft.business) }, ledger: o.ledger });
    const coreReference = issue(o, "core", mutation.core.body, { entityId: mutation.supply.id, bytes: mutation.core.bytes }), committedObjects = mutation.rows.map(({ objectType, row }) => {
      const column = objectType === "subcontract_aux_material" ? "version" : ["inventory_balance", "subcontract_order"].includes(objectType) ? "row_version" : null;
      return { objectType, objectKey: { tenant_id: o.tenantId, id: row.id, ...objectType === "inventory_txn_line_data" ? { created_at: row.created_at } : {} }, versionKind: column ? "physical_column" : "no_independent_version", ...column ? { version: row[column], versionColumn: column } : {} };
    });
    const body = { edition: "aux-supply-task.local.1", key: a.key, commandReceiptId, sourceUsed, approval: copy3(a.reference), business: copy3(c.draft.business), supplyCore: copy3(coreReference), nativeResultCandidate: { ...copy3(mutation.outcome), supplyCore: copy3(coreReference), sourceUsed: null, committedObjects }, actualLocalMutation: { ...copy3(mutation), sourceOnlyPhysicalDebit: true, formalQualityEffect: false, nativeCodecVerified: false, core: void 0 }, nativeAdmission: false, nativeLimits: ["\u5B9E\u9645\u79C1\u6709LOCAL\u5E93\u5B58debit/\u4F9B\u5E94\u6839\u4E0E\u672C\u5730\u7528\u9014\u6821\u6838\uFF0C\u4E0D\u7B49\u6B63\u5F0Fsource/72\u8868normal/\u4E03\u6CBB\u7406/IAM/SQL", "\u4F9B\u6599\u4E0D\u662F\u751F\u4EA7\u8017\u7528\uFF0C\u65E0scope\u8D26\u6237\u79FB\u52A8/\u5458\u5DE5custody/\u4F9B\u5E94\u5546\u6B63\u5E93\u5B58\uFF0C\u6B63\u5F0F\u8D28\u91CF\u6548\u529B\u7EE7\u7EED\u6B20\u8BC1", "\u56FA\u5B9Acore\u4E3A\u5B9E\u9645\u5B9E\u4F53id\u7684\u5DF2\u767B\u8BB0LOCAL typed\u957F\u5EA6\u524D\u7F00codec\uFF0C\u4E0D\u5192\u672A\u6838native148/161 byte\u517C\u5BB9"] };
    delete body.actualLocalMutation.core;
    const reference = issue(o, "result", body), entry = { key: a.key, reference, eventId: o.selectedId, supplyId: mutation.supply.id, supplyCore: coreReference };
    o.frame++;
    o.executions.set(a.key, entry);
    o.results.push(entry);
    if (loseReply) {
      const operation = Object.freeze({});
      operations.set(operation, { owner: token, key: a.key });
      o.pending = { key: a.key, operation, supplyId: mutation.supply.id };
      return { status: "unknown", key: a.key, operation };
    }
    return { status: "committed", ...copy3(entry), repeated: false };
  } catch (error) {
    rollback(o, saved);
    return { status: "failed", key: a.key, message: "\u5DF2\u56DE\u6EDA\u5E93\u5B58/\u4F9B\u5E94\u6839/\u7236CAS/\u4E8B\u4EF6/\u8EAB\u4EFD/\u56FA\u5B9Acore\u548C\u539F\u4EF6\uFF1B\u4FDD\u539F\u6279\u51C6\u539Fkey\u53EF\u91CD\u8BD5" };
  }
}
function queryAuxSupply(token, operation) {
  const o = owners.get(token), q = operations.get(operation);
  if (!allowed(o) || o.role !== "warehouse" || q?.owner !== token || o.pending?.operation !== operation || o.pending.key !== q.key) return { status: "unavailable" };
  const entry = o.executions.get(q.key);
  if (!entry) return { status: "unavailable" };
  o.pending = null;
  operations.delete(operation);
  return { status: "recovered", ...copy3(entry) };
}
function readAuxSupplyDocument(token, reference, role) {
  const o = owners.get(token);
  if (!allowed(o)) return null;
  if (o.pending) {
    const entry = o.executions.get(o.pending.key);
    if (role === "result" && reference?.id === entry?.reference.id || role === "core" && reference?.id === o.pending.supplyId) return null;
  }
  return document(o, reference, role);
}
function setAuxSupplyReservationRead(token, missing) {
  const o = owners.get(token);
  if (!allowed(o) || o.role !== "coordinator" || o.pending || typeof missing !== "boolean") return { status: "unavailable" };
  o.reservationCoverage = missing ? "incomplete" : "complete";
  o.frame++;
  return { status: "observed" };
}
function auxSupplyTaskView(token) {
  const o = owners.get(token);
  if (!allowed(o)) return { state: "unavailable", source: null, drafts: [], results: [], approval: null, pending: null };
  const parent = o.ledger.parents.get(o.sourceParentId), reserved = o.reservations.reduce((n2, r) => n2 + decimal(r.reserved_qty) - decimal(r.fulfilled_qty) - decimal(r.released_qty), 0n), draft = currentDraft(o);
  return { state: "readable", role: o.role, source: { facts: copy3(facts(o)), sourceFrame: String(o.frame), prepared: Boolean(o.prepared && inspectAuxSupplySource(facts(o), { businessDate: o.prepared.businessDate, reason: "\u6838\u5F53\u524D\u6765\u6E90" }).state === "prepared"), events: o.events.map((e) => ({ id: e.reference.id, label: e.label, used: [...o.ledger.supplies.values()].some((s) => s.origin_event_key === JSON.parse(document(o, e.reference, "physical").bytes).originEventKey), withdrawn: o.withdrawn.has(e.reference.id) })), activeEventId: o.selectedId, stock: { physical: parent.quantity, otherReservation: display(reserved), available: o.reservationCoverage === "complete" ? display(decimal(parent.quantity) - reserved) : null, supplierUnconsumed: display([...o.ledger.supplies.values()].reduce((n2, s) => n2 + decimal(s.quantity), 0n)) }, limits: "\u72EC\u7ACB\u8F85\u6599LOCAL\u6848\u4F8B\uFF1B\u4E0D\u662F\u5176\u5B83\u4E3B\u6599\u8D26\u672C\u6216\u6B63\u5F0Fnormal\u8D28\u91CF\u6E90" }, drafts: o.drafts.map((d) => ({ reference: copy3(d.reference), version: d.version, eventId: d.eventId })), results: o.results.filter((r) => r.key !== o.pending?.key).map(copy3), approval: o.approval ? { reference: copy3(o.approval.reference), key: o.approval.key, stale: Boolean(draft.error) || draft.draft?.reference.id !== o.approval.draftId } : null, pending: o.pending ? { key: o.pending.key } : null, ledgerSnapshot: { parents: [...o.ledger.parents.values()].map(copy3), orders: [...o.ledger.orders.values()].map(copy3), supplies: [...o.ledger.supplies.values()].map(copy3), events: [...o.ledger.events].map(copy3), identities: [...o.ledger.identities].sort() }, nativeAdmission: false };
}

// <stdin>
var H = (x) => (0, import_node_crypto.createHash)("sha256").update(JSON.stringify(x)).digest("hex");
var S = (x) => (0, import_node_crypto.createHash)("sha256").update(x).digest("hex");
var owner = openAuxSupplyTask();
var checks = [];
var originals = [];
var check = (name, fn) => {
  try {
    checks.push({ name, passed: true, details: fn() });
  } catch (e) {
    checks.push({ name, passed: false, error: e.message, stack: e.stack });
    throw e;
  }
};
function prepare(index) {
  setAuxSupplyRole(owner, "coordinator");
  import_strict.default.equal(selectAuxSupplyEvent(owner, auxSupplyTaskView(owner).source.events[index].id).status, "selected");
  const input = makeAuxSupplyInput(owner);
  import_strict.default.equal(prepareAuxSupply(owner, input).status, "prepared");
  const b = saveAuxSupplyDraft(owner, input);
  import_strict.default.equal(b.status, "saved");
  const body = readAuxSupplyDocument(owner, b.reference, "draft");
  import_strict.default.ok(body.body.business.approvalRef);
  import_strict.default.equal(approveAuxSupply(owner).status, "unavailable");
  setAuxSupplyRole(owner, "reviewer");
  const a = approveAuxSupply(owner);
  import_strict.default.equal(a.status, "approved");
  const ap = readAuxSupplyDocument(owner, a.reference, "approval");
  import_strict.default.equal(ap.body.approvalId, body.body.business.approvalRef);
  import_strict.default.notEqual(ap.body.authorActorId, ap.body.approverActorId);
  import_strict.default.equal(ap.body.businessDigest, directLocalDigest(body.body.business));
  setAuxSupplyRole(owner, "warehouse");
  return { input, b, body, a, ap };
}
var first = prepare(0);
var uuid3 = crypto.randomUUID;
var allocations = 0;
crypto.randomUUID = () => {
  allocations++;
  return uuid3.call(crypto);
};
var u;
try {
  u = executeAuxSupply(owner, first.a.token, { loseReply: true });
} finally {
  crypto.randomUUID = uuid3;
}
import_strict.default.equal(u.status, "unknown");
check("first30 true unknown and read withdrawal keeps private operation", () => {
  const v = auxSupplyTaskView(owner);
  import_strict.default.equal(v.results.length, 0);
  import_strict.default.equal(v.source.stock.physical, "70.000000");
  setAuxSupplyReadState(owner, "denied");
  import_strict.default.equal(auxSupplyTaskView(owner).source, null);
  import_strict.default.equal(queryAuxSupply(owner, u.operation).status, "unavailable");
  setAuxSupplyReadState(owner, "ready");
  import_strict.default.equal(queryAuxSupply(owner, {}).status, "unavailable");
  import_strict.default.equal(auxSupplyTaskView(owner).pending.key, u.key);
  const recovered = queryAuxSupply(owner, u.operation);
  import_strict.default.equal(recovered.status, "recovered");
  import_strict.default.equal(recovered.key, u.key);
  const r = readAuxSupplyDocument(owner, recovered.reference, "result"), core = readAuxSupplyDocument(owner, recovered.supplyCore, "core");
  import_strict.default.deepEqual(decodeAuxSupplyCore(core.bytes), core.body);
  import_strict.default.equal(S(core.bytes), recovered.supplyCore.contentDigest);
  import_strict.default.equal(Object.keys(core.body).length, 18);
  originals.push({ B: first.body, A: first.ap, R: r, core });
  import_strict.default.equal(r.body.nativeResultCandidate.sourceUsed, null);
  return { allocations, keyDigest: H(u.key), physical: v.source.stock.physical };
});
var second = prepare(1);
setAuxSupplyRole(owner, "coordinator");
setAuxSupplyReservationRead(owner, true);
import_strict.default.equal(prepareAuxSupply(owner, second.input).status, "blocked");
setAuxSupplyRole(owner, "warehouse");
var bad = executeAuxSupply(owner, second.a.token);
import_strict.default.equal(bad.status, "stale");
setAuxSupplyRole(owner, "coordinator");
setAuxSupplyReservationRead(owner, false);
setAuxSupplyRole(owner, "warehouse");
import_strict.default.equal(executeAuxSupply(owner, second.a.token).status, "stale");
check("reservation incomplete then restored cannot resurrect old approval", () => ({ afterRestoreStatus: "stale", stock: auxSupplyTaskView(owner).source.stock }));
var current = prepare(1);
var before = auxSupplyTaskView(owner);
var n = 0;
crypto.randomUUID = () => {
  if (++n === allocations) throw Error("independent-final-result-id");
  return uuid3.call(crypto);
};
var failed;
try {
  failed = executeAuxSupply(owner, current.a.token, { loseReply: true });
} finally {
  crypto.randomUUID = uuid3;
}
check("same real owner final result id failure rolls full graph back", () => {
  import_strict.default.equal(failed.status, "failed");
  import_strict.default.equal(n, allocations);
  import_strict.default.deepEqual(auxSupplyTaskView(owner), before);
  import_strict.default.equal(readAuxSupplyDocument(owner, originals[0].R.reference, "result").bytes, originals[0].R.bytes);
  import_strict.default.equal(readAuxSupplyDocument(owner, originals[0].core.reference, "core").bytes, originals[0].core.bytes);
  return { faultAt: n, keyDigest: H(failed.key), sameKey: failed.key === current.a.key };
});
var retry = executeAuxSupply(owner, current.a.token, { loseReply: true });
import_strict.default.equal(retry.status, "unknown");
import_strict.default.equal(retry.key, failed.key);
var secondUnknown = auxSupplyTaskView(owner);
import_strict.default.equal(secondUnknown.results.length, 1);
var r2 = queryAuxSupply(owner, retry.operation);
import_strict.default.equal(r2.status, "recovered");
var rr = readAuxSupplyDocument(owner, r2.reference, "result");
var cc = readAuxSupplyDocument(owner, r2.supplyCore, "core");
originals.push({ B: current.body, A: current.ap, R: rr, core: cc });
check("samekey retry50 exact stock20 reserved20 free0 unconsumed80 and frozen first result", () => {
  const v = auxSupplyTaskView(owner);
  import_strict.default.deepEqual(v.source.stock, { physical: "20.000000", otherReservation: "20", available: "0", supplierUnconsumed: "80" });
  import_strict.default.equal(v.ledgerSnapshot.parents.length, 1);
  import_strict.default.equal(v.ledgerSnapshot.supplies.length, 2);
  import_strict.default.equal(v.ledgerSnapshot.orders[0].row_version, "9007199254740995");
  import_strict.default.equal(readAuxSupplyDocument(owner, originals[0].R.reference, "result").bytes, originals[0].R.bytes);
  import_strict.default.equal(readAuxSupplyDocument(owner, originals[0].core.reference, "core").bytes, originals[0].core.bytes);
  const digest = H(v.ledgerSnapshot);
  import_strict.default.equal(executeAuxSupply(owner, current.a.token).repeated, true);
  import_strict.default.equal(H(auxSupplyTaskView(owner).ledgerSnapshot), digest);
  return { stock: v.source.stock, ledgerDigest: digest };
});
for (const [i, x] of originals.entries()) check("actual six row parent/CAS negative debit and core decode " + i, () => {
  const rows = x.R.body.actualLocalMutation.rows;
  import_strict.default.equal(rows.length, 6);
  const by = Object.fromEntries(rows.map((x2) => [x2.objectType, x2.row]));
  import_strict.default.equal(by.inventory_txn.txn_kind, "issue");
  import_strict.default.equal(by.inventory_txn_line.txn_id, by.inventory_txn.id);
  import_strict.default.equal(by.inventory_txn_line_data.id, by.inventory_txn_line.id);
  import_strict.default.equal(by.inventory_txn_line_data.consumption_route, null);
  import_strict.default.equal(by.inventory_txn_line_data.line_effect_kind, "native_change");
  import_strict.default.equal(by.inventory_txn_line_data.quantity_delta, i === 0 ? "-30.000000" : "-50.000000");
  import_strict.default.equal(by.subcontract_aux_material.txn_line_id, by.inventory_txn_line.id);
  import_strict.default.equal(by.inventory_balance.last_txn_line_id, by.inventory_txn_line.id);
  import_strict.default.equal(by.subcontract_aux_material.version, "1");
  const core = decodeAuxSupplyCore(x.core.bytes);
  import_strict.default.equal(core.id, by.subcontract_aux_material.id);
  import_strict.default.equal(core.id, x.core.reference.id);
  for (const k of AUX_SUPPLY_CORE_FIELDS) import_strict.default.equal(core[k], ["created_at", "effective_at"].includes(k) ? auxUtc(by.subcontract_aux_material[k]) : by.subcontract_aux_material[k]);
  import_strict.default.throws(() => decodeAuxSupplyCore(x.core.bytes + String.fromCharCode(10)));
  import_strict.default.throws(() => decodeAuxSupplyCore(x.core.bytes.slice(0, -1)));
  return { rowTypes: Object.keys(by), id: core.id, fields: Object.keys(core).length };
});
var result = { checks, originals, finalView: auxSupplyTaskView(owner), scope: "one fresh true owner two deliveries; actual finalR allocation rollback; nativeSource/nativeCodec remain false" };
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  result
});
