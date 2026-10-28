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
function sha256(text3) {
  const bytes = new TextEncoder().encode(text3), length = bytes.length, padded = new Uint8Array(length + 9 + 63 >> 6 << 6);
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

// docs/产品视觉交互设计/交互原型/src/domains/materialConversion/conversionLedgerModel.js
var SCALE = 1000000n;
function decimal(value, digits = 14) {
  if (typeof value !== "string" || !new RegExp(`^(?:0|[1-9][0-9]{0,${digits - 1}})(?:\\.[0-9]{1,6})?$`).test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(6, "0"));
}
function display(value) {
  if (value === null) return null;
  const negative = value < 0n, v2 = negative ? -value : value;
  const fraction = String(v2 % SCALE).padStart(6, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${v2 / SCALE}${fraction ? `.${fraction}` : ""}`;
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
var exact = (x, keys3) => x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...keys3].sort().join(",");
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
  const n = quantity(event.quantity);
  if (n === null || n <= 0n || typeof event.originEventKey !== "string" || [...event.originEventKey].length < 1 || [...event.originEventKey].length > 128 || typeof event.occurredAt !== "string" || !isOffsetDateTime(event.occurredAt)) fail("\u771F\u5B9E\u6B63native/\u539F\u4E8B\u4EF6/\u5B9E\u9645\u65F6\u523B\u4E0D\u5B8C\u6574\uFF0C\u4E0D\u88C1\u539F\u4E8B\u4EF6\u6216\u622A\u952E");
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
  if (quantity(stock.quantity) !== null && (held > quantity(stock.quantity) || n !== null && n > quantity(stock.quantity) - held)) fail("\u5B8C\u6574\u539F\u4EA4\u63A5\u8D85\u8FC7\u771F\u5B9E\u5E93\u5B58\u6263\u9884\u7EA6\u540E\u7684\u81EA\u7531\u91CF");
  if (!Array.isArray(f.registeredEvents) || f.registeredEvents.some((x) => !x || !uuid(x.tenantId) || !uuid(x.supplierId) || typeof x.originEventKey !== "string")) fail("\u8DE8\u672C\u4F9B\u5E94\u5546\u771F\u5B9E\u539F\u4E8B\u4EF6\u5168\u96C6\u6B20\u9875");
  else if (f.registeredEvents.some((x) => x.tenantId === f.tenantId && x.supplierId === f.supplierId && x.originEventKey === event.originEventKey)) fail("\u540C\u771F\u5B9E\u4F9B\u6599\u4E8B\u4EF6\u5DF2\u7ECF\u767B\u8BB0\uFF0C\u6362\u547D\u4EE4\u952E\u4E0D\u80FD\u518D\u4F9B");
  if (!agreement || agreement.kind !== "local_aux_supply_agreement" || agreement.status !== "published" || agreement.orderId !== f.order.id || agreement.supplierId !== f.supplierId || agreement.uomId !== f.uomId || agreement.includedInPrice !== event.includedInPrice || f.agreement.reference.id !== event.agreementRevisionId) fail("\u539F\u53D1\u5E03\u534F\u8BAE/\u4F9B\u6599\u542B\u4EF7\u4E0E\u4F9B\u5E94\u5546\u4E0D\u7B26");
  if (!policy || policy.kind !== "local_aux_supply_policy" || policy.purpose !== "aux_supply" || policy.allowSupply !== true || policy.supplierId !== f.supplierId || policy.uomId !== f.uomId || !Array.isArray(policy.allowedLotIds) || !policy.allowedLotIds.includes(f.lotId) || typeof policy.validFrom !== "string" || typeof policy.validTo !== "string" || !isCalendarDate(policy.validFrom) || !isCalendarDate(policy.validTo) || input.businessDate < policy.validFrom || input.businessDate >= policy.validTo) fail("\u5F53\u524D\u5177\u540D\u4F9B\u6599\u653F\u7B56/\u7528\u9014/\u7ECF\u8425\u534A\u5F00\u7A97\u4E0D\u7B26\uFF0C\u539F\u5386\u53F2\u4E0D\u6388\u65B0\u8D44\u683C");
  if (!ordinary || ordinary.kind !== "local_aux_complete_ordinary_query" || ordinary.readViewId !== f.readViewId || ordinary.lotId !== f.lotId || ordinary.coverage !== "complete" || !Array.isArray(ordinary.rootIds) || ordinary.rootIds.length !== 0) fail("\u672C\u5206\u652F\u987B\u5B9E\u9645\u672C\u5730\u5B8C\u6574no-root\u67E5\u8BE2\uFF1B\u672A\u77E5\u6216\u6B63ordinary\u987B\u53E6\u63A5\u771F\u5B9E\u6E90\uFF0C\u4E0D\u8865\u7A7A");
  const sourceDigest = auxSupplySourceDigest(f);
  if (!eligibility || eligibility.kind !== "local_aux_supply_eligibility_record" || eligibility.status !== "passed" || eligibility.readViewId !== f.readViewId || eligibility.sourceDigest !== sourceDigest || eligibility.orderId !== f.order.id || eligibility.lotId !== f.lotId || eligibility.uomId !== f.uomId || quantity(eligibility.quantity) !== n || !cas(eligibility.sourceBalance) || eligibility.sourceBalance.id !== stock.id || eligibility.sourceBalance.expectedVersion !== stock.expectedVersion || !uuid(eligibility.dependencySetId) || !uuid(eligibility.parameterSchemaId) || !hash(eligibility.inputDigest) || !hash(eligibility.scopeDigest) || !hash(eligibility.setDigest) || directLocalDigest(eligibility.policyRevision) !== directLocalDigest(f.policy?.reference)) fail("\u771F\u5B9E\u672C\u5730\u7528\u9014\u9A8C\u8BC1\u539F\u8BB0\u5F55\u4E0E\u5F53\u524D\u6765\u6E90/\u6570\u91CF/CAS\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4F20pass\u4EE3\u66FF");
  if (!policy || !["independent_local", "not_required"].includes(policy.approvalRequirement) || f.approvalRef === null && policy.approvalRequirement !== "not_required") fail("NULL\u4E1A\u52A1\u5BA1\u6279\u987B\u56FA\u5B9A\u653F\u7B56\u660E\u786E\u4E0D\u9700\u5BA1\u6279\uFF0C\u7F3A\u653F\u7B56\u6216\u5F85\u72EC\u7ACB\u5BA1\u6279\u4E0D\u80FD\u5F53NA");
  if (!uuid(f.dependencySnapshotId) || f.approvalRef !== null && !uuid(f.approvalRef)) fail("\u5B9E\u9645\u4F9D\u8D56\u5FEB\u7167/\u65E2\u5B58\u4E1A\u52A1\u5BA1\u6279\u5F15\u7528\u6B20\u9875\uFF0C\u4E0D\u968F\u673A\u8865ID");
  if (errors.length) return blocked();
  const proof = { quantity: { value: event.quantity, uomId: f.uomId }, validationReportId: f.eligibility.reference.id, dependencySetId: eligibility.dependencySetId, parameterSchemaId: eligibility.parameterSchemaId, policyRevision: copy(f.policy.reference), inputDigest: eligibility.inputDigest, scopeDigest: eligibility.scopeDigest, setDigest: eligibility.setDigest };
  if (!selection || selection.kind !== "local_aux_native_stock_selection" || selection.readViewId !== f.readViewId || directLocalDigest(selection.sourceBalance) !== directLocalDigest({ id: stock.id, expectedVersion: stock.expectedVersion }) || selection.lotId !== f.lotId || selection.uomId !== f.uomId || quantity(selection.quantity) !== n) {
    fail("\u5B9E\u9645native\u5E93\u5B58\u9009\u62E9\u539F\u4EF6\u4E0E\u5168\u4EF6\u539F\u91CF/\u5F53\u524D\u5E93\u5B58CAS\u4E0D\u7B26");
    return blocked();
  }
  const business = { businessDate: input.businessDate, reason: input.reason, approvalRef: f.approvalRef, dependencySnapshotId: f.dependencySnapshotId, payload: { subcontractOrder: copy(f.order), agreementRevision: copy(f.agreement.reference), lotId: f.lotId, quantity: { value: event.quantity, uomId: f.uomId }, occurredAt: event.occurredAt, custodyPartnerId: f.supplierId, ownershipKind: event.ownershipKind, ownershipPartnerId: event.ownershipPartnerId, includedInPrice: event.includedInPrice, originEventKey: event.originEventKey, physicalProof: { documentRevisionId: f.physicalProof.reference.id, contentDigest: f.physicalProof.reference.contentDigest }, sourceBalance: { id: stock.id, expectedVersion: stock.expectedVersion }, stockSelection: { kind: "native_only", selectionEvidence: { documentRevisionId: f.stockSelection.reference.id, contentDigest: f.stockSelection.reference.contentDigest } }, qualityScope: { purpose: "aux_supply", scopeAllocations: [], otherEligibilityProofs: [proof], coveredQuantity: { value: event.quantity, uomId: f.uomId } } } };
  return { state: "prepared", errors: [], business, sourceDigest, stockProjection: { sourceBefore: stock.quantity, sourceAfter: display(quantity(stock.quantity) - n), otherReservation: display(held), newSupplyNative: event.quantity }, writeAdmission: false, nativeAdmission: false, limits: ["\u4EC5native_only\u672C\u5730\u5B8C\u6574no-root/\u5176\u5B83\u7528\u9014\u653F\u7B56\u6765\u6E90\u7F16\u8BD1\uFF1B\u672A\u5F62\u6210\u4F9B\u6599/\u5E93\u5B58/\u56FA\u5B9Acore\u6216R", "\u771F\u5B9Enative source\u4E03\u6CBB\u7406/148-161\u517C\u5BB9/\u666E\u901A\u8D28\u91CF/\u6B63\u5F0FIAM\u672A\u51C6\u5165\uFF0CLOCAL\u9A8C\u8BC1\u6587\u6863\u4E0D\u5192\u5176producer"] };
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
    let value = row[name], type2 = "uuid";
    if (value === null) {
      need(nullable.has(name), "\u5F53\u524D\u4F9B\u5E94\u56FA\u5B9A\u5B57\u6BB5\u4E0D\u53EFNULL\uFF1A" + name);
      body[name] = null;
      types[name] = type2;
      continue;
    }
    if (name === "quantity") {
      value = auxNativeText(auxNative(value));
      need(auxNative(value) > 0n, "\u65B0\u4F9B\u5E94\u91CF\u987B\u6B63");
      type2 = "numeric(20,6)";
    } else if (name === "created_at" || name === "effective_at") {
      value = auxUtc(value);
      type2 = "timestamptz";
    } else if (name === "included_in_price") {
      need(typeof value === "boolean", "\u542B\u4EF7\u987Bboolean");
      type2 = "boolean";
    } else if (["ownership_kind", "native_fact_kind", "origin_event_key"].includes(name)) {
      text(value);
      type2 = "text";
      if (name === "origin_event_key") need([...value].length >= 1 && [...value].length <= 128, "\u4E8B\u4EF6\u539F\u952E\u987B1\u2014128\u5B57\u7B26");
    } else {
      need(typeof value === "string" && UUID.test(value), "\u5B57\u6BB5\u987BUUID\uFF1A" + name);
      value = value.toLowerCase();
    }
    body[name] = value;
    types[name] = type2;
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
  for (const v2 of Object.values(x)) cleanJson(v2);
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
    const original3 = auxNative(r.reserved_qty), fulfilled = auxNative(r.fulfilled_qty), released = auxNative(r.released_qty);
    need2(fulfilled + released <= original3, "\u9884\u7EA6\u5C65\u884C/\u91CA\u653E\u8D85\u539F\u91CF");
    const remaining = original3 - fulfilled - released;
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
  const txnId = id(), lineId = id(), supplyId2 = id(), now = auxUtc(a.now ?? (/* @__PURE__ */ new Date()).toISOString()), occurredAt = auxUtc(p.occurredAt), base = { tenant_id: c.tenantId, created_at: now }, mutable = { ...base, updated_at: now, row_version: "1" };
  const txn = { ...mutable, id: txnId, site_id: c.siteId, txn_no: "LOCAL-AUX-" + txnId, txn_kind: "issue", business_date: b.businessDate, occurred_at: occurredAt, idempotency_key: a.key, status: "posted", posted_at: now, posted_by: c.actorId, reversal_of_id: null, legal_entity_id: c.legalEntityId };
  const line = { ...base, id: lineId, txn_id: txnId, line_no: 1 };
  const data = { ...mutable, id: lineId, txn_id: txnId, line_no: 1, location_id: parent.location_id, lot_id: p.lotId, owner_partner_id: parent.owner_partner_id, operation_type_id: null, stock_status: parent.stock_status, quantity_delta: "-" + auxNativeText(q), uom_id: p.quantity.uomId, piece_delta: null, weight_delta_kg: weightDelta, line_effect_kind: "native_change", consumption_route: null };
  const sourceAfter = { ...parent, quantity: auxNativeText(before2 - q), weight_kg: afterWeight, row_version: parentNext, updated_at: now, last_txn_line_id: lineId }, orderAfter = { ...order, row_version: orderNext, updated_at: now };
  const supply = { ...base, id: supplyId2, created_by: c.actorId, version: "1", status: c.supplyStatus, subcontract_order_id: c.orderId, item_id: c.itemId, lot_id: p.lotId, txn_line_id: lineId, quantity: auxNativeText(q), uom_id: p.quantity.uomId, ownership_party_id: p.ownershipPartnerId, included_in_price: p.includedInPrice, ownership_kind: p.ownershipKind, agreement_revision_id: p.agreementRevision.id, native_fact_kind: "supply", effective_at: occurredAt, command_receipt_id: a.commandReceiptId, origin_event_key: p.originEventKey };
  const core = encodeAuxSupplyCore(supply), rows = [["inventory_txn", txn], ["inventory_txn_line", line], ["inventory_txn_line_data", data], ["inventory_balance", sourceAfter], ["subcontract_order", orderAfter], ["subcontract_aux_material", supply]].map(([objectType, row]) => ({ objectType, row }));
  const result2 = { rows: copy2(rows), sourceBefore: copy2(parent), sourceAfter: copy2(sourceAfter), supply: copy2(supply), core, changedVersion: { sourceBalance: { id: parent.id, version: parentNext }, subcontractOrder: { id: order.id, version: orderNext }, sourceSupply: { id: supplyId2, version: "1" } }, outcome: { sourceSupply: { id: supplyId2, version: "1" }, subcontractOrder: { id: order.id, version: orderNext }, quantity: copy2(p.quantity), qualityMovements: [], physicalEvidence: copy2(p.physicalProof), completedAt: now, auxMaterialRecordId: supplyId2, inventoryTxnId: txnId, nativeFactKind: "supply", agreementRevisionId: p.agreementRevision.id, originEventKey: p.originEventKey, secondDomainEffect: false }, nativeAdmission: false, nativeCodecVerified: false, formalQualityEffect: false };
  const publishedParent = copy2(sourceAfter), publishedOrder = copy2(orderAfter), publishedSupply = copy2(supply), publishedIdentities = new Set(allocated);
  l.parents.set(parent.id, publishedParent);
  l.orders.set(order.id, publishedOrder);
  l.supplies.set(supplyId2, publishedSupply);
  l.events.set(eventKey, supplyId2);
  l.identities = publishedIdentities;
  return result2;
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxConsumptionCore.js
var AUX_CONSUMPTION_CORE_SCHEMA = "aux-consumption-fixed-core.local.1";
var AUX_CONSUMPTION_CORE_FIELDS = Object.freeze(["id", "tenant_id", "created_at", "created_by", "effective_at", "command_revision_id", "receipt_id", "policy_revision_id", "approval_id", "evidence_revision_id", "source_supply_id", "subcontract_order_id", "agreement_revision_id", "kind", "quantity", "uom_id", "physical_evidence_revision_id", "original_consumption_id", "origin_event_key"]);
var nullable2 = /* @__PURE__ */ new Set(["policy_revision_id", "approval_id", "evidence_revision_id", "original_consumption_id"]);
var uuid3 = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
function need3(x, message) {
  if (!x) throw Error("\u8F85\u6599\u8017\u7528LOCAL\u6838\u5FC3\uFF1A" + message);
}
function text2(x) {
  need3(typeof x === "string" && !x.includes("\0") && !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(x), "\u987B\u65E0NUL/\u5B64\u4EE3\u7406\u7684\u771F\u5B9E\u5B57\u7B26\u4E32");
  return x;
}
var type = (name) => name === "quantity" ? "numeric(20,6)" : ["created_at", "effective_at"].includes(name) ? "timestamptz" : ["kind", "origin_event_key"].includes(name) ? "text" : "uuid";
var properties2 = Object.fromEntries(AUX_CONSUMPTION_CORE_FIELDS.map((name) => [name, Object.freeze(name === "quantity" ? { type: "string", pattern: "^(?:0|[1-9][0-9]{0,13})\\.[0-9]{6}$" } : name === "kind" ? { enum: Object.freeze(["consume", "reverse"]) } : name === "origin_event_key" ? { type: "string", minLength: 1, maxLength: 128 } : type(name) === "timestamptz" ? { type: "string", format: "date-time" } : { type: nullable2.has(name) ? Object.freeze(["string", "null"]) : "string", format: "uuid" })]));
var AUX_CONSUMPTION_CORE_LOCAL_SCHEMA = Object.freeze({ $schema: "https://json-schema.org/draft/2020-12/schema", $id: "urn:mrpmes:local:aux-consumption-fixed-core.1", type: "object", additionalProperties: false, required: AUX_CONSUMPTION_CORE_FIELDS, properties: Object.freeze(properties2) });
function encodeAuxConsumptionCore(row) {
  need3(row && typeof row === "object" && !Array.isArray(row), "\u987B\u771F\u5B9Efact\u884C");
  const body = {};
  for (const name of AUX_CONSUMPTION_CORE_FIELDS) {
    need3(Object.hasOwn(row, name), "\u7F3A\u56FA\u5B9A\u5217 " + name);
    let value = row[name];
    if (value === null) {
      need3(nullable2.has(name), "\u5F53\u524Dfact\u4E0D\u53EFNULL\uFF1A" + name);
    } else if (type(name) === "uuid") {
      need3(uuid3(value), "\u975EUUID\uFF1A" + name);
      value = value.toLowerCase();
    } else if (type(name) === "timestamptz") value = auxUtc(value);
    else if (name === "quantity") {
      value = auxNativeText(auxNative(value));
      need3(auxNative(value) > 0n, "fact\u91CF\u987B\u6B63");
    } else {
      text2(value);
      if (name === "kind") need3(["consume", "reverse"].includes(value), "kind\u987Bconsume/reverse");
      else need3([...value].length >= 1 && [...value].length <= 128, "\u5B8C\u6574\u539F\u4E8B\u4EF6\u952E\u987B1\u2014128\u5B57\u7B26");
    }
    body[name] = value;
  }
  need3(body.kind === "consume" ? body.original_consumption_id === null : uuid3(body.original_consumption_id) && body.original_consumption_id !== body.id, "\u539Fpositive fact\u5F15\u7528\u6761\u4EF6\u4E0D\u7B26");
  const lp = (x) => String(new TextEncoder().encode(x).length) + ":" + x;
  const bytes = lp(AUX_CONSUMPTION_CORE_SCHEMA) + AUX_CONSUMPTION_CORE_FIELDS.map((name) => lp(name) + lp(type(name)) + (body[name] === null ? "N" : "V" + lp(body[name]))).join("");
  return { schemaVersion: AUX_CONSUMPTION_CORE_SCHEMA, body, bytes, digest: sha256(bytes), nativeCodecVerified: false };
}
function decodeAuxConsumptionCore(bytes) {
  text2(bytes);
  need3(new TextEncoder().encode(bytes).length <= 65536, "\u56FA\u5B9A\u6838\u5FC3\u8D85\u8FC7\u6709\u754C\u957F\u5EA6");
  let cursor = 0;
  function lp() {
    const colon = bytes.indexOf(":", cursor);
    need3(colon >= cursor, "\u7F3ALP");
    const digits = bytes.slice(cursor, colon);
    need3(/^(?:0|[1-9][0-9]*)$/.test(digits), "LP\u975Ecanonical");
    const length = Number(digits);
    need3(Number.isSafeInteger(length) && length <= 65536, "LP\u8D8A\u754C");
    cursor = colon + 1;
    const start = cursor;
    let n = 0;
    while (n < length) {
      need3(cursor < bytes.length, "\u539F\u4EF6\u622A\u65AD");
      const c = bytes.codePointAt(cursor), width = c <= 127 ? 1 : c <= 2047 ? 2 : c <= 65535 ? 3 : 4;
      need3(n + width <= length, "LP\u622A\u65ADUTF8\u5B57\u7B26");
      n += width;
      cursor += c > 65535 ? 2 : 1;
    }
    return bytes.slice(start, cursor);
  }
  need3(lp() === AUX_CONSUMPTION_CORE_SCHEMA, "\u975E\u672CLOCAL\u5F53\u524DSchema");
  const body = {};
  for (const name of AUX_CONSUMPTION_CORE_FIELDS) {
    need3(lp() === name && lp() === type(name), "\u56FA\u5B9A\u5217\u540D/\u987A\u5E8F/\u7C7B\u578B\u4E0D\u7B26");
    const marker = bytes[cursor++];
    if (marker === "N") {
      need3(nullable2.has(name), "\u975Enullable\u5217");
      body[name] = null;
    } else {
      need3(marker === "V", "\u503C/NULL\u6807\u8BB0\u4E0D\u7B26");
      body[name] = lp();
    }
  }
  need3(cursor === bytes.length, "\u5C3E\u968F\u5B57\u8282");
  const canonical = encodeAuxConsumptionCore(body);
  need3(canonical.bytes === bytes, "\u975Ecanonical\u5217\u503C");
  return canonical.body;
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxConsumptionPosting.js
var copy3 = (x) => structuredClone(x);
var MAX2 = 9223372036854775807n;
var uuid4 = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
var hash3 = (x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x);
function need4(x, message) {
  if (!x) throw Error("\u8F85\u6599\u8017\u7528LOCAL posting\uFF1A" + message);
}
function keys2(x, list, label) {
  need4(x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...list].sort().join(","), label + "\u5B57\u6BB5\u7F3A\u5931\u6216\u672A\u77E5");
}
function ref3(x) {
  return x && uuid4(x.id) && uuid4(x.contentSchemaRevisionId) && hash3(x.contentDigest) && Object.keys(x).sort().join(",") === "contentDigest,contentSchemaRevisionId,id";
}
function same2(a, b, label) {
  need4(directLocalDigest(a) === directLocalDigest(b), label + "\u4E0E\u5F53\u524D\u79C1\u6709\u539F\u4EF6\u4E0D\u7B26");
}
function next(value) {
  need4(typeof value === "string" && /^[1-9][0-9]*$/.test(value) && BigInt(value) < MAX2, "\u6839\u7248\u672C\u4E0D\u80FD\u63A8\u8FDB");
  return String(BigInt(value) + 1n);
}
function cleanJson2(value) {
  if (value === null || typeof value === "boolean") return;
  if (typeof value === "string") {
    need4(!value.includes("\0") && !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value), "\u975E\u6CD5Unicode");
    return;
  }
  if (typeof value === "number") {
    need4(Number.isSafeInteger(value), "\u975E\u7CBE\u786EJSON\u6570");
    return;
  }
  need4(value && typeof value === "object", "\u975E\u5B8C\u6574JSON");
  for (const part of Object.values(value)) cleanJson2(part);
}
function readCore(record, row, decode, encode, label) {
  need4(record && ref3(record.reference) && record.reference.id === row.id && typeof record.bytes === "string" && sha256(record.bytes) === record.reference.contentDigest, label + "\u5B8C\u6574\u5B9E\u9645\u539F\u4EF6\u6B20\u7F3A");
  const body = decode(record.bytes);
  need4(body.id === row.id && directLocalDigest(body) === directLocalDigest(encode(row).body), label + "\u539F\u5B57\u8282\u4E0E\u771F\u5B9E\u5B9E\u4F53\u884C\u4E0D\u7B26");
  return body;
}
function postAuxConsumptionRows({ context: c, business: b, authority: a, ledger: l }) {
  need4(c && b && a && l, "\u771F\u5B9E\u4E0A\u4E0B\u6587/\u539FB/\u6279\u51C6/\u8D26\u672C\u6B20\u9875");
  cleanJson2(b);
  keys2(b, ["businessDate", "reason", "approvalRef", "dependencySnapshotId", "payload"], "\u51C6\u786E467 B");
  const p = b.payload;
  keys2(p, ["sourceSupply", "subcontractOrder", "agreementRevision", "kind", "quantity", "originalConsumption", "originEventKey", "effectiveAt", "policyRevision", "physicalProof", "qualityScope"], "\u51C6\u786E\u8017\u7528payload");
  for (const name of ["supplies", "orders", "facts", "returns", "events"]) need4(l[name] instanceof Map, "\u5B8C\u6574\u79C1\u6709" + name + " Map\u6B20\u9875");
  need4(l.identities instanceof Set, "\u5386\u53F2\u8EAB\u4EFDSet\u6B20\u9875");
  need4(c.sourceComplete === true && c.supplierScopeComplete === true && c.factHistoryComplete === true && c.returnHistoryComplete === true && Array.isArray(c.supplierSupplyIds) && c.factCores instanceof Map, "\u6574\u4F9B\u5E94\u5546scope/\u4E8B\u5B9E/\u8FD4\u8FD8\u5B8C\u6574\u6765\u6E90\u6B20\u9875");
  for (const value of [c.tenantId, c.actorId, c.supplierId, a.approvalId, a.commandReceiptId, a.commandRevisionId, a.evidenceRevisionId]) need4(uuid4(value), "\u771F\u5B9E\u6267\u884C\u6216\u767B\u8BB0\u8EAB\u4EFD\u6B20\u7F3A");
  need4(ref3(a.approvalReference) && typeof a.key === "string" && [...a.key].length > 0 && [...a.key].length <= 64 && hash3(a.businessDigest) && a.businessDigest === directLocalDigest(b), "LOCAL\u6279\u51C6/\u9632\u91CD/\u5B8C\u6574B\u7ED1\u5B9A\u4E0D\u7B26");
  need4(typeof b.businessDate === "string" && isCalendarDate(b.businessDate) && typeof b.reason === "string" && [...b.reason].length > 0 && [...b.reason].length <= 2e3 && b.approvalRef === a.approvalId && uuid4(b.dependencySnapshotId), "\u7ECF\u8425\u65E5/\u539F\u56E0/\u6279\u51C6/\u4F9D\u8D56\u4E0D\u7B26");
  keys2(p.sourceSupply, ["id", "expectedVersion"], "supplyCAS");
  keys2(p.subcontractOrder, ["id", "expectedVersion"], "\u59D4\u5916CAS");
  keys2(p.quantity, ["value", "uomId"], "\u771F\u5B9E\u539F\u91CF");
  keys2(p.physicalProof, ["documentRevisionId", "contentDigest"], "\u5B8C\u6574\u7269\u8BC1");
  need4(ref3(p.agreementRevision) && ref3(p.policyRevision) && uuid4(p.physicalProof.documentRevisionId) && hash3(p.physicalProof.contentDigest), "\u534F\u8BAE/\u653F\u7B56/\u7269\u8BC1\u4E0D\u5B8C\u6574");
  same2(p.agreementRevision, c.agreementRevision, "\u534F\u8BAE");
  same2(p.policyRevision, c.policyRevision, "\u653F\u7B56");
  same2(p.physicalProof, c.physicalProof, "\u7269\u8BC1");
  need4(hash3(c.sourceEvidenceDigest), "\u56FA\u5B9A\u6765\u6E90\u6458\u8981\u6B20\u9875");
  need4(typeof p.kind === "string" && ["consume", "reverse"].includes(p.kind) && typeof p.originEventKey === "string" && [...p.originEventKey].length > 0 && [...p.originEventKey].length <= 128, "kind/\u5B8C\u6574\u4E8B\u4EF6\u952E\u4E0D\u7B26");
  const q = auxNative(p.quantity.value);
  need4(q > 0n && uuid4(p.quantity.uomId), "\u672C\u6B21\u539F\u91CF\u987B\u6B63");
  const supply = copy3(l.supplies.get(p.sourceSupply.id)), order = copy3(l.orders.get(p.subcontractOrder.id));
  need4(supply && order, "\u771F\u5B9E\u4F9B\u5E94/\u59D4\u5916\u7236\u7F3A\u884C");
  keys2(supply, ["id", "tenant_id", "created_at", "created_by", "version", "status", "subcontract_order_id", "item_id", "lot_id", "txn_line_id", "quantity", "uom_id", "ownership_party_id", "included_in_price", "ownership_kind", "agreement_revision_id", "native_fact_kind", "effective_at", "command_receipt_id", "origin_event_key"], "\u5B8C\u6574161 supply");
  keys2(order, ["id", "tenant_id", "created_at", "updated_at", "row_version", "site_id", "order_no", "supplier_id", "work_operation_id", "quantity", "uom_id", "unit_price", "due_on", "status", "job_kind", "conversion_order_id", "current_commercial_revision_id"], "\u5B8C\u6574161\u59D4\u5916\u7236");
  need4(supply.id === p.sourceSupply.id && order.id === p.subcontractOrder.id && supply.tenant_id === c.tenantId && order.tenant_id === c.tenantId && order.supplier_id === c.supplierId && supply.subcontract_order_id === order.id && supply.agreement_revision_id === p.agreementRevision.id && supply.uom_id === p.quantity.uomId && supply.native_fact_kind === "supply", "\u4F9B\u5E94/\u534F\u8BAE/UOM/\u4F9B\u5E94\u5546\u5F3A\u7236\u4E0D\u7B26");
  need4(supply.version === p.sourceSupply.expectedVersion && order.row_version === p.subcontractOrder.expectedVersion, "\u771F\u5B9E\u6839CAS\u5DF2\u53D8\u5316");
  const supplyVersion = next(supply.version), orderVersion = next(order.row_version);
  readCore(c.supplyCore, supply, decodeAuxSupplyCore, encodeAuxSupplyCore, "\u539F\u4F9B\u5E94core");
  const scopeIds = [];
  for (const [key, s] of l.supplies) {
    need4(s && key === s.id && uuid4(s.id), "\u4F9B\u5E94\u5B8C\u6574\u96C6\u542B\u672A\u77E5\u8EAB\u4EFD");
    const parent = l.orders.get(s.subcontract_order_id);
    need4(parent && parent.tenant_id === s.tenant_id, "\u4F9B\u5E94\u771F\u5B9E\u59D4\u5916\u7236\u6B20\u9875");
    if (s.tenant_id === c.tenantId && parent.supplier_id === c.supplierId) scopeIds.push(s.id);
  }
  need4(c.supplierSupplyIds.every(uuid4) && new Set(c.supplierSupplyIds).size === c.supplierSupplyIds.length, "supplier scope\u6839\u96C6\u5408\u8EAB\u4EFD\u91CD\u590D/\u672A\u77E5");
  same2([...c.supplierSupplyIds].sort(), scopeIds.sort(), "supplier\u5B8C\u6574\u6839\u96C6\u5408");
  need4(scopeIds.includes(supply.id), "\u9009\u5B9Asupply\u4E0D\u5728\u771F\u5B9Esupplier scope");
  let returned = 0n;
  const returnEvents = /* @__PURE__ */ new Set();
  for (const [key, r] of l.returns) {
    need4(r && uuid4(r.id) && key === r.id && uuid4(r.source_supply_id), "\u771F\u5B9E\u8FD4\u8FD8\u96C6\u5408\u7F3A\u884C/\u7236");
    const source = l.supplies.get(r.source_supply_id);
    need4(source, "\u8FD4\u8FD8\u771F\u5B9Esupply\u7236\u6B20\u9875");
    if (!scopeIds.includes(source.id)) continue;
    keys2(r, ["id", "tenant_id", "created_at", "created_by", "source_supply_id", "return_txn_line_id", "subcontract_order_id", "agreement_revision_id", "quantity", "uom_id", "included_in_price", "receipt_id", "origin_event_key", "quality_return_status"], "\u5B8C\u6574161\u5B9E\u8FD4\u884C");
    need4(uuid4(r.created_by) && uuid4(r.return_txn_line_id) && uuid4(r.receipt_id) && typeof r.created_at === "string" && auxUtc(r.created_at) && r.included_in_price === source.included_in_price, "\u5B9E\u8FD4\u539F\u5E93\u5B58\u884C/\u56DE\u6267/\u542B\u4EF7\u7236\u6B20\u9875");
    need4(r.tenant_id === c.tenantId && r.subcontract_order_id === source.subcontract_order_id && r.agreement_revision_id === source.agreement_revision_id && r.uom_id === source.uom_id, "\u4F9B\u5E94\u5546scope\u8FD4\u8FD8\u5F3A\u7236\u4E0D\u7B26");
    need4(r.quality_return_status === "complete", "supplier scope\u5B58\u5728pending/unknown\u8FD4\u8FD8\uFF0C\u6574\u6839\u5426\u51B3consume/reverse");
    const amount = auxNative(r.quantity);
    need4(amount > 0n, "\u5B9E\u8FD4\u539F\u91CF\u6B20\u7F3A");
    if (source.id === supply.id) {
      returned += amount;
      if (r.origin_event_key !== null) {
        need4(typeof r.origin_event_key === "string" && r.origin_event_key.length > 0 && !returnEvents.has(r.origin_event_key), "\u539F\u8FD4\u8FD8\u4E8B\u4EF6\u91CD\u590D/\u672A\u77E5");
        returnEvents.add(r.origin_event_key);
      }
    }
  }
  const facts2 = [], originals2 = /* @__PURE__ */ new Map(), restoredByOriginal = /* @__PURE__ */ new Map(), eventKeys = /* @__PURE__ */ new Set();
  let gross = 0n, restored = 0n;
  for (const [key, f] of l.facts) {
    need4(f && uuid4(f.id) && key === f.id && uuid4(f.source_supply_id), "\u5B9E\u9645\u8017\u7528\u5168\u5386\u53F2\u8EAB\u4EFD/\u7236\u6B20\u9875");
    const source = l.supplies.get(f.source_supply_id);
    need4(source, "\u8017\u7528\u4E8B\u5B9E\u771F\u5B9Esupply\u7236\u6B20\u9875");
    if (!scopeIds.includes(source.id)) continue;
    keys2(f, [...AUX_CONSUMPTION_CORE_FIELDS], "\u5B8C\u6574161\u8017\u7528\u4E8B\u5B9E");
    need4(f.tenant_id === c.tenantId && f.subcontract_order_id === source.subcontract_order_id && f.agreement_revision_id === source.agreement_revision_id && f.uom_id === source.uom_id, "\u8017\u7528\u4E8B\u5B9E\u5F3A\u7236\u4E0D\u7B26");
    readCore(c.factCores.get(f.id), f, decodeAuxConsumptionCore, encodeAuxConsumptionCore, "\u5386\u53F2\u8017\u7528core");
    if (source.id !== supply.id) continue;
    need4(!eventKeys.has(f.origin_event_key), "\u540C\u6839\u5386\u53F2\u4E8B\u4EF6\u91CD\u590D");
    eventKeys.add(f.origin_event_key);
    const amount = auxNative(f.quantity);
    facts2.push(f);
    if (f.kind === "consume") {
      originals2.set(f.id, f);
      gross += amount;
    } else {
      restoredByOriginal.set(f.original_consumption_id, (restoredByOriginal.get(f.original_consumption_id) ?? 0n) + amount);
      restored += amount;
    }
  }
  for (const [originalId, amount] of restoredByOriginal) {
    const original3 = originals2.get(originalId);
    need4(original3 && amount <= auxNative(original3.quantity), "\u5386\u53F2\u53CD\u5411\u672A\u6307\u539Fpositive\u6216\u7D2F\u8BA1\u8D85\u539F\u91CF");
  }
  const originalSupply = auxNative(supply.quantity), unused = originalSupply - gross + restored - returned;
  need4(unused >= 0n && unused <= originalSupply, "\u539F\u4F9B\u5E94/\u5168\u8017\u7528/\u771F\u53CD\u5411/\u5168\u5B9E\u8FD4\u9884\u7B97\u77DB\u76FE");
  const eventKey = supply.id + ":" + p.originEventKey;
  need4(!l.events.has(eventKey) && !eventKeys.has(p.originEventKey) && !returnEvents.has(p.originEventKey), "\u540C\u771F\u5B9E\u6839\u539F\u4E8B\u4EF6\u5DF2\u751F\u6548\uFF0C\u6362command key\u4E0D\u80FD\u91CD\u590D");
  let originalConsumptionId = null;
  if (p.kind === "consume") {
    need4(p.originalConsumption === null && c.wrongRecordEvidence === null, "\u6B63\u8017\u4E0D\u5F97\u5939\u539F\u53CD\u5411\u4F9D\u636E");
    need4(q <= unused, "\u6B63\u8017\u8D85\u771F\u5B9E\u672A\u8017\u9884\u7B97");
  } else {
    need4(ref3(p.originalConsumption), "\u53CD\u5411\u987B\u5B8C\u6574\u539Fpositive core\u5F15\u7528");
    const original3 = originals2.get(p.originalConsumption.id);
    need4(original3, "\u539Fpositive\u4E8B\u5B9E\u5FC5\u987B\u5F53\u524D\u540Csupply\u539F\u7236");
    same2(p.originalConsumption, c.factCores.get(original3.id).reference, "\u539Fpositive\u5F15\u7528");
    originalConsumptionId = original3.id;
    const w = c.wrongRecordEvidence;
    need4(w && ref3(w.reference) && w.originalConsumptionId === original3.id && w.sourceSupplyId === supply.id && w.uomId === supply.uom_id && w.reference.id === p.physicalProof.documentRevisionId && w.reference.contentDigest === p.physicalProof.contentDigest, "\u53CD\u5411\u987B\u72EC\u7ACB\u771F\u5B9E\u672A\u8017\u8BEF\u8BB0\u7269\u8BC1\uFF0C\u4E0D\u80FD\u4EE5\u5BA1\u6279\u53D6\u6D88\u6062\u590D");
    const wrong = auxNative(w.notActuallyConsumedQuantity), previous = restoredByOriginal.get(original3.id) ?? 0n;
    need4(wrong > 0n && wrong <= auxNative(original3.quantity) && previous + q <= wrong && previous + q <= auxNative(original3.quantity), "\u7D2F\u8BA1\u53CD\u5411\u8D85\u539Fpositive\u6216\u771F\u5B9E\u672A\u8017\u8BEF\u8BB0\u89C2\u5BDF");
  }
  const quality = p.qualityScope;
  keys2(quality, ["purpose", "scopeAllocations", "otherEligibilityProofs", "coveredQuantity"], "\u5B8C\u6574\u8D28\u91CF\u610F\u56FE");
  need4(quality.purpose === "aux_consume_or_record_reverse" && Array.isArray(quality.scopeAllocations) && quality.scopeAllocations.length === 0 && Array.isArray(quality.otherEligibilityProofs) && quality.otherEligibilityProofs.length <= 1e3, "LOCAL\u4E0D\u5192\u6B63\u5F0Fscope\u8017\u7528/\u6062\u590D");
  keys2(quality.coveredQuantity, ["value", "uomId"], "\u5B8C\u6574\u8986\u76D6\u539F\u91CF");
  need4(quality.coveredQuantity.uomId === supply.uom_id && auxNative(quality.coveredQuantity.value) === q, "\u5B8C\u6574\u8D44\u683C\u8986\u76D6\u91CF\u4E0D\u7B26");
  let covered = 0n;
  for (const proof of quality.otherEligibilityProofs) {
    keys2(proof, ["quantity", "validationReportId", "dependencySetId", "parameterSchemaId", "policyRevision", "inputDigest", "scopeDigest", "setDigest"], "\u5B8C\u6574\u52A8\u4F5C\u8D44\u683C");
    keys2(proof.quantity, ["value", "uomId"], "\u8D44\u683C\u539F\u91CF");
    need4(proof.quantity.uomId === supply.uom_id && auxNative(proof.quantity.value) > 0n && uuid4(proof.validationReportId) && uuid4(proof.dependencySetId) && uuid4(proof.parameterSchemaId) && ref3(proof.policyRevision) && hash3(proof.inputDigest) && hash3(proof.scopeDigest) && hash3(proof.setDigest), "\u5176\u5B83\u52A8\u4F5C\u8D44\u683C\u771F\u5B9E\u5F15\u7528\u6B20\u9875");
    covered += auxNative(proof.quantity.value);
  }
  need4(covered === q, "\u5176\u5B83\u52A8\u4F5C\u8D44\u683C\u672A\u5B8C\u6574\u8986\u76D6");
  const identities = /* @__PURE__ */ new Set();
  for (const value of l.identities) {
    need4(uuid4(value), "\u5386\u53F2\u8EAB\u4EFDSet\u542B\u672A\u77E5");
    identities.add(value.toLowerCase());
  }
  function protect(value) {
    if (uuid4(value)) identities.add(value.toLowerCase());
    else if (value && typeof value === "object") for (const part of Object.values(value)) protect(part);
  }
  protect(c);
  protect(b);
  protect(a);
  for (const record of c.factCores.values()) protect(record);
  for (const map of [l.supplies, l.orders, l.facts, l.returns]) for (const row of map.values()) protect(row);
  const factId = crypto.randomUUID();
  need4(uuid4(factId) && !identities.has(factId.toLowerCase()), "\u65B0\u4E8B\u5B9E\u8EAB\u4EFD\u78B0\u649E");
  identities.add(factId.toLowerCase());
  const now = auxUtc(a.now ?? (/* @__PURE__ */ new Date()).toISOString()), fact = { id: factId, tenant_id: c.tenantId, created_at: now, created_by: c.actorId, effective_at: auxUtc(p.effectiveAt), command_revision_id: a.commandRevisionId, receipt_id: a.commandReceiptId, policy_revision_id: p.policyRevision.id, approval_id: a.approvalId, evidence_revision_id: a.evidenceRevisionId, source_supply_id: supply.id, subcontract_order_id: order.id, agreement_revision_id: p.agreementRevision.id, kind: p.kind, quantity: auxNativeText(q), uom_id: supply.uom_id, physical_evidence_revision_id: p.physicalProof.documentRevisionId, original_consumption_id: originalConsumptionId, origin_event_key: p.originEventKey };
  const core = encodeAuxConsumptionCore(fact), supplyAfter = { ...supply, version: supplyVersion }, orderAfter = { ...order, row_version: orderVersion, updated_at: now }, physicalAfter = unused + (p.kind === "reverse" ? q : -q);
  need4(physicalAfter >= 0n && physicalAfter <= originalSupply, "\u672C\u6B21\u540E\u771F\u5B9E\u4F9B\u5E94\u4FDD\u7BA1\u9884\u7B97\u8D8A\u754C");
  const rows = [{ objectType: "auxiliary_consumption_fact", row: copy3(fact) }, { objectType: "subcontract_aux_material", row: copy3(supplyAfter) }, { objectType: "subcontract_order", row: copy3(orderAfter) }];
  const result2 = { rows, fact: copy3(fact), core, supplyBefore: copy3(supply), supplyAfter: copy3(supplyAfter), physicalBefore: auxNativeText(unused), physicalAfter: auxNativeText(physicalAfter), changedVersion: { sourceSupply: { id: supply.id, version: supplyVersion }, subcontractOrder: { id: order.id, version: orderVersion } }, outcome: { sourceSupply: { id: supply.id, version: supplyVersion }, subcontractOrder: { id: order.id, version: orderVersion }, quantity: copy3(p.quantity), qualityMovements: [], physicalEvidence: copy3(p.physicalProof), completedAt: now, factId, kind: p.kind, originalConsumptionId, originEventKey: p.originEventKey, inventoryTxnId: null, secondDomainEffect: false }, nativeAdmission: false, nativeCodecVerified: false, formalQualityEffect: false };
  const publishedFact = copy3(fact), publishedSupply = copy3(supplyAfter), publishedOrder = copy3(orderAfter), publishedIdentities = new Set(identities);
  l.facts.set(factId, publishedFact);
  l.supplies.set(supply.id, publishedSupply);
  l.orders.set(order.id, publishedOrder);
  l.events.set(eventKey, factId);
  l.identities = publishedIdentities;
  return result2;
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxConsumptionSource.js
var copy4 = (x) => structuredClone(x);
var MAX3 = 9223372036854775807n;
var uuid5 = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
var hash4 = (x) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x);
function need5(x, message) {
  if (!x) throw Error(message);
}
function exact2(x, list, label) {
  need5(x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).sort().join(",") === [...list].sort().join(","), label + "\u7CBE\u786E\u5B57\u6BB5\u7F3A\u5931/\u672A\u77E5");
}
function ref4(x) {
  exact2(x, ["id", "contentSchemaRevisionId", "contentDigest"], "\u539F\u4EF6\u5F15\u7528");
  need5(uuid5(x.id) && uuid5(x.contentSchemaRevisionId) && hash4(x.contentDigest), "\u539F\u4EF6\u5F15\u7528\u8EAB\u4EFD/\u6458\u8981\u4E0D\u7B26");
  return x;
}
function same3(a, b, label) {
  need5(directLocalDigest(a) === directLocalDigest(b), label + "\u4E0D\u7B26");
}
function validText(value) {
  return typeof value === "string" && !value.includes("\0") && !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value);
}
function parseOriginal(bytes) {
  need5(validText(bytes) && new TextEncoder().encode(bytes).length <= 1048576, "JSON\u539F\u4EF6\u5B57\u8282\u6B20\u9875/\u975E\u6CD5Unicode/\u8D85\u9884\u7B97");
  const body = JSON.parse(bytes);
  let i = 0;
  const ws = () => {
    while (/\s/.test(bytes[i] ?? "") && i < bytes.length) i++;
  };
  function string() {
    const start = i++;
    while (i < bytes.length) {
      if (bytes[i] === "\\") {
        i += 2;
        continue;
      }
      if (bytes[i++] === '"') return JSON.parse(bytes.slice(start, i));
    }
    throw Error("\u539F\u4EF6\u5B57\u7B26\u4E32\u622A\u65AD");
  }
  function walk() {
    ws();
    if (bytes[i] === "{") {
      i++;
      ws();
      const keys3 = /* @__PURE__ */ new Set();
      if (bytes[i] === "}") {
        i++;
        return;
      }
      while (i < bytes.length) {
        ws();
        const key = string();
        need5(!keys3.has(key), "\u539F\u4EF6\u542B\u89E3\u7801\u91CD\u590D\u952E");
        keys3.add(key);
        ws();
        need5(bytes[i++] === ":", "\u539F\u4EF6\u5192\u53F7\u6B20\u7F3A");
        walk();
        ws();
        if (bytes[i++] === "}") return;
      }
    } else if (bytes[i] === "[") {
      i++;
      ws();
      if (bytes[i] === "]") {
        i++;
        return;
      }
      while (i < bytes.length) {
        walk();
        ws();
        if (bytes[i++] === "]") return;
      }
    } else if (bytes[i] === '"') {
      need5(validText(string()), "\u539F\u4EF6\u5B57\u6BB5\u975E\u6CD5Unicode");
    } else {
      while (i < bytes.length && !/[\s,\]}]/.test(bytes[i])) i++;
    }
  }
  walk();
  need5(body && typeof body === "object" && !Array.isArray(body), "\u539F\u4EF6\u987B\u5BF9\u8C61");
  return body;
}
function original2(record) {
  need5(record && typeof record.bytes === "string", "\u771F\u5B9E\u539F\u4EF6\u5B57\u8282\u6B20\u9875");
  need5(!Object.hasOwn(record, "currentReadState") || record.currentReadState === "ready", "\u5F53\u524D\u539F\u4EF6\u64A4\u8BFB/\u672A\u77E5");
  ref4(record.reference);
  need5(sha256(record.bytes) === record.reference.contentDigest, "\u539F\u4EF6\u5B57\u8282SHA\u4E0D\u7B26");
  return parseOriginal(record.bytes);
}
function version2(x) {
  need5(typeof x === "string" && /^[1-9][0-9]*$/.test(x) && BigInt(x) < MAX3, "\u5F53\u524D\u6839\u7248\u672C\u4E0D\u53EF\u529E\u7406");
}
function readCore2(record, row, decode, encode, label) {
  need5(record && typeof record.bytes === "string", "\u5B9E\u9645" + label + "\u5B57\u8282\u6B20\u9875");
  need5(!Object.hasOwn(record, "currentReadState") || record.currentReadState === "ready", "\u5F53\u524D" + label + "\u64A4\u8BFB/\u672A\u77E5");
  ref4(record.reference);
  need5(record.reference.id === row.id && record.reference.contentDigest === sha256(record.bytes), "\u5B9E\u9645" + label + "\u8EAB\u4EFD/SHA\u4E0D\u7B26");
  const body = decode(record.bytes);
  same3(body, encode(row).body, "\u5B9E\u9645" + label + "\u539F\u5B57\u8282/\u5B9E\u4F53\u5217");
  return body;
}
var SUPPLY = ["id", "tenant_id", "created_at", "created_by", "version", "status", "subcontract_order_id", "item_id", "lot_id", "txn_line_id", "quantity", "uom_id", "ownership_party_id", "included_in_price", "ownership_kind", "agreement_revision_id", "native_fact_kind", "effective_at", "command_receipt_id", "origin_event_key"];
var ORDER = ["id", "tenant_id", "created_at", "updated_at", "row_version", "site_id", "order_no", "supplier_id", "work_operation_id", "quantity", "uom_id", "unit_price", "due_on", "status", "job_kind", "conversion_order_id", "current_commercial_revision_id"];
var RETURN = ["id", "tenant_id", "created_at", "created_by", "source_supply_id", "return_txn_line_id", "subcontract_order_id", "agreement_revision_id", "quantity", "uom_id", "included_in_price", "receipt_id", "origin_event_key", "quality_return_status"];
function auxConsumptionSourceDigest(f) {
  const pin = (record) => record ? { reference: record.reference, bytes: record.bytes, ...Object.hasOwn(record, "currentReadState") ? { currentReadState: record.currentReadState } : {} } : null;
  return directLocalDigest({ tenantId: f.tenantId, supplierId: f.supplierId, readViewId: f.readViewId, sourceSupply: f.sourceSupply, subcontractOrder: f.subcontractOrder, supplyCore: pin(f.supplyCore), supplierScope: f.supplierScope, agreement: pin(f.agreement), policy: pin(f.policy), physicalProof: pin(f.physicalProof), dependencySnapshotId: f.dependencySnapshotId, approvalRef: f.approvalRef, wrongRecordEvidence: f.wrongRecordEvidence });
}
function auxConsumptionEligibilityBinding(f) {
  const event = original2(f.physicalProof), sourceDigest = auxConsumptionSourceDigest(f), scopeDigest = directLocalDigest(f.supplierScope);
  return { sourceDigest, scopeDigest, inputDigest: directLocalDigest({ sourceDigest, physicalProof: f.physicalProof.reference, kind: event.kind, quantity: event.quantity }) };
}
function inspectAuxConsumptionSource(f, input) {
  const blocked = (message) => ({ state: "incomplete", errors: [message], business: null, sourceDigest: null, writeAdmission: false, nativeAdmission: false });
  try {
    need5(f && uuid5(f.tenantId) && uuid5(f.supplierId) && uuid5(f.readViewId), "\u5B9E\u9645\u79DF\u6237/\u4F9B\u5E94\u5546/\u540C\u5E27\u6765\u6E90\u6B20\u9875");
    exact2(input, ["businessDate", "reason"], "caller\u8F93\u5165");
    need5(typeof input.businessDate === "string" && isCalendarDate(input.businessDate) && validText(input.reason) && [...input.reason].length > 0 && [...input.reason].length <= 2e3, "\u7ECF\u8425\u65E5/\u539F\u56E0\u987B\u4E25\u683C\u5B57\u7B26\u4E32\uFF0C\u4E0D\u63A5\u53D7caller\u539F\u91CF/\u4E8B\u4EF6/pass");
    need5(uuid5(f.dependencySnapshotId) && uuid5(f.approvalRef), "\u771F\u5B9E\u4F9D\u8D56\u53CA\u72EC\u7ACBLOCAL\u6279\u51C6\u5B9E\u4F53\u6B20\u9875\uFF0C\u4E0D\u80FD\u5F53NULL\u514D\u6279");
    const s = f.sourceSupply, o2 = f.subcontractOrder;
    exact2(s, SUPPLY, "\u5B8C\u6574161\u4F9B\u5E94");
    exact2(o2, ORDER, "\u5B8C\u6574161\u59D4\u5916\u7236");
    need5(uuid5(s.id) && s.tenant_id === f.tenantId && o2.tenant_id === f.tenantId && o2.id === s.subcontract_order_id && o2.supplier_id === f.supplierId && uuid5(s.uom_id) && uuid5(s.agreement_revision_id), "\u771F\u5B9E\u4F9B\u5E94/\u59D4\u5916/\u4F9B\u5E94\u5546\u5F3A\u7236\u4E0D\u7B26");
    version2(s.version);
    version2(o2.row_version);
    readCore2(f.supplyCore, s, decodeAuxSupplyCore, encodeAuxSupplyCore, "\u4F9B\u5E94core");
    const scope = f.supplierScope;
    exact2(scope, ["coverage", "supplyIds", "supplies", "orders", "facts", "returns", "factCores"], "\u5B8C\u6574supplier scope");
    need5(scope.coverage === "complete" && ["supplyIds", "supplies", "orders", "facts", "returns", "factCores"].every((k) => Array.isArray(scope[k])), "\u6574\u4F9B\u5E94\u5546scope\u5B8C\u6574\u96C6\u5408\u6B20\u9875");
    const makeMap = (rows, label) => {
      const map = /* @__PURE__ */ new Map();
      for (const row of rows) {
        need5(row && uuid5(row.id) && !map.has(row.id), label + "\u8EAB\u4EFD\u91CD\u590D/\u672A\u77E5");
        map.set(row.id, row);
      }
      return map;
    };
    const supplies = makeMap(scope.supplies, "scope\u4F9B\u5E94"), orders = makeMap(scope.orders, "scope\u59D4\u5916"), facts2 = makeMap(scope.facts, "scope\u4E8B\u5B9E"), cores = makeMap(scope.factCores, "scope core"), returns = makeMap(scope.returns, "scope\u5B9E\u8FD4");
    need5(scope.supplyIds.every(uuid5) && new Set(scope.supplyIds).size === scope.supplyIds.length, "\u5B8C\u6574supply\u76EE\u5F55\u91CD\u590D/\u672A\u77E5");
    same3([...scope.supplyIds].sort(), [...supplies.keys()].sort(), "\u4F9B\u5E94\u76EE\u5F55\u4E0E\u5B9E\u9645\u96C6\u5408");
    need5(supplies.has(s.id) && orders.has(o2.id), "\u9009\u4E2D\u4F9B\u5E94/\u59D4\u5916\u4E0D\u5728\u5B8C\u6574scope");
    same3(s, supplies.get(s.id), "\u5F53\u524D\u9009\u4E2D\u4F9B\u5E94\u4E0Escope");
    same3(o2, orders.get(o2.id), "\u5F53\u524D\u9009\u4E2D\u59D4\u5916\u4E0Escope");
    for (const supply of supplies.values()) {
      exact2(supply, SUPPLY, "scope\u5B8C\u6574\u4F9B\u5E94\u884C");
      const order = orders.get(supply.subcontract_order_id);
      need5(order, "scope\u4F9B\u5E94\u771F\u5B9E\u59D4\u5916\u7236\u7F3A\u9875");
      exact2(order, ORDER, "scope\u5B8C\u6574\u59D4\u5916\u884C");
      need5(order.supplier_id === f.supplierId && order.tenant_id === f.tenantId && supply.tenant_id === f.tenantId, "supplier scope\u9519\u4F9B\u5E94\u5546/\u79DF\u6237");
    }
    const agreement = original2(f.agreement), policy = original2(f.policy);
    exact2(agreement, ["kind", "status", "orderId", "supplierId", "uomId", "includedInPrice"], "\u539F\u534F\u8BAE");
    need5(agreement.kind === "local_aux_supply_agreement" && agreement.status === "published" && agreement.orderId === o2.id && agreement.supplierId === f.supplierId && agreement.uomId === s.uom_id && agreement.includedInPrice === s.included_in_price && f.agreement.reference.id === s.agreement_revision_id, "\u539F\u4F9B\u6599\u534F\u8BAE/\u542B\u4EF7/\u5355\u4F4D\u7236\u4E0D\u7B26");
    exact2(policy, ["schemaVersion", "tenantId", "supplierId", "purpose", "approvalMode", "allowedKinds", "effectiveFrom", "effectiveBefore", "active"], "\u672C\u5730\u7528\u9014\u653F\u7B56");
    need5(policy.schemaVersion === "aux-consumption-policy.local.1" && policy.tenantId === f.tenantId && policy.supplierId === f.supplierId && policy.purpose === "aux_consume_or_record_reverse" && policy.approvalMode === "independent_local" && policy.active === true && Array.isArray(policy.allowedKinds) && policy.allowedKinds.length >= 1 && policy.allowedKinds.length <= 2 && new Set(policy.allowedKinds).size === policy.allowedKinds.length && policy.allowedKinds.every((x) => typeof x === "string" && ["consume", "reverse"].includes(x)), "\u5F53\u524D\u72EC\u7ACBLOCAL\u7528\u9014\u653F\u7B56\u4E0D\u7B26");
    need5(typeof policy.effectiveFrom === "string" && isCalendarDate(policy.effectiveFrom) && (policy.effectiveBefore === null || typeof policy.effectiveBefore === "string" && isCalendarDate(policy.effectiveBefore) && policy.effectiveBefore > policy.effectiveFrom) && input.businessDate >= policy.effectiveFrom && (policy.effectiveBefore === null || input.businessDate < policy.effectiveBefore), "\u653F\u7B56\u534A\u5F00\u65E5\u671F\u7A97\u5931\u6548/\u672A\u77E5");
    need5(f.physicalProof?.currentReadState === "ready", "\u5F53\u524D\u7269\u8BC1\u64A4\u8BFB/\u6B20\u9875");
    const event = original2(f.physicalProof);
    exact2(event, ["schemaVersion", "tenantId", "supplierId", "sourceSupplyId", "subcontractOrderId", "agreementRevisionId", "kind", "originEventKey", "quantity", "effectiveAt", "originalConsumption", "notActuallyConsumedQuantity"], "\u72EC\u7ACB\u5B9E\u9645\u7269\u8BC1");
    need5(event.schemaVersion === "aux-consumption-observation.local.1" && event.tenantId === f.tenantId && event.supplierId === f.supplierId && event.sourceSupplyId === s.id && event.subcontractOrderId === o2.id && event.agreementRevisionId === s.agreement_revision_id && typeof event.kind === "string" && policy.allowedKinds.includes(event.kind), "\u7269\u8BC1\u771F\u5B9E\u7236/\u52A8\u4F5C/\u653F\u7B56\u4E0D\u7B26");
    exact2(event.quantity, ["value", "uomId"], "\u7269\u8BC1\u539F\u91CF");
    const q = auxNative(event.quantity.value);
    need5(q > 0n && event.quantity.uomId === s.uom_id && validText(event.originEventKey) && [...event.originEventKey].length > 0 && [...event.originEventKey].length <= 128, "\u7269\u8BC1\u771F\u5B9E\u6B63\u91CF/\u5355\u4F4D/\u5B8C\u6574\u4E8B\u4EF6\u952E\u4E0D\u7B26");
    auxUtc(event.effectiveAt);
    const seen = /* @__PURE__ */ new Set(), positive2 = /* @__PURE__ */ new Map(), restoredByOriginal = /* @__PURE__ */ new Map();
    let gross = 0n, restored = 0n, returned = 0n;
    for (const r of returns.values()) {
      exact2(r, RETURN, "\u5B8C\u6574161\u5B9E\u8FD4");
      const parent = supplies.get(r.source_supply_id);
      need5(parent && r.tenant_id === f.tenantId && r.subcontract_order_id === parent.subcontract_order_id && r.agreement_revision_id === parent.agreement_revision_id && r.uom_id === parent.uom_id && r.included_in_price === parent.included_in_price && uuid5(r.return_txn_line_id) && uuid5(r.receipt_id) && uuid5(r.created_by), "\u5B9E\u9645\u8FD4\u8FD8/\u5E93\u5B58/\u56DE\u6267\u5F3A\u7236\u4E0D\u7B26");
      need5(r.quality_return_status === "complete", "\u6574supplier scope\u5B58\u5728pending/unknown/NULL\u8FD4\u8FD8\uFF0Cconsume/reverse\u5747\u5426\u51B3");
      auxUtc(r.created_at);
      const amount = auxNative(r.quantity);
      need5(amount > 0n, "\u5B9E\u9645\u8FD4\u8FD8\u539F\u91CF\u672A\u77E5");
      if (parent.id === s.id) {
        returned += amount;
        if (r.origin_event_key !== null) {
          need5(validText(r.origin_event_key) && r.origin_event_key.length > 0 && !seen.has(r.origin_event_key), "\u540C\u6839\u539F\u4E8B\u4EF6\u91CD\u590D/\u672A\u77E5");
          seen.add(r.origin_event_key);
        }
      }
    }
    need5(cores.size === facts2.size, "\u5168\u5386\u53F2fact/core\u6570\u91CF\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u7F3A\u539F\u4EF6");
    for (const fact of facts2.values()) {
      exact2(fact, [...AUX_CONSUMPTION_CORE_FIELDS], "\u5B8C\u6574161\u4E8B\u5B9E");
      const parent = supplies.get(fact.source_supply_id);
      need5(parent && fact.tenant_id === f.tenantId && fact.subcontract_order_id === parent.subcontract_order_id && fact.agreement_revision_id === parent.agreement_revision_id && fact.uom_id === parent.uom_id, "\u5386\u53F2\u4E8B\u5B9E\u5F3A\u7236\u4E0D\u7B26");
      const core = cores.get(fact.id);
      need5(core && core.id === core.reference?.id, "\u5168\u5386\u53F2fact/core\u539F\u8EAB\u4EFD\u4E0D\u7B26");
      readCore2(core, fact, decodeAuxConsumptionCore, encodeAuxConsumptionCore, "\u8017\u7528core");
      if (parent.id !== s.id) continue;
      need5(!seen.has(fact.origin_event_key), "\u540C\u6839\u8017\u7528/\u8FD4\u8FD8\u539F\u4E8B\u4EF6\u91CD\u590D");
      seen.add(fact.origin_event_key);
      const amount = auxNative(fact.quantity);
      if (fact.kind === "consume") {
        positive2.set(fact.id, fact);
        gross += amount;
      } else {
        restored += amount;
        restoredByOriginal.set(fact.original_consumption_id, (restoredByOriginal.get(fact.original_consumption_id) ?? 0n) + amount);
      }
    }
    for (const [id, amount] of restoredByOriginal) {
      need5(positive2.has(id) && amount <= auxNative(positive2.get(id).quantity), "\u5386\u53F2\u53CD\u5411\u672A\u6307\u539Fpositive\u6216\u7D2F\u8BA1\u8D8A\u754C");
    }
    need5(!seen.has(event.originEventKey), "\u540C\u6839\u539F\u4E8B\u4EF6\u5DF2\u7ECF\u529E\u7406\uFF0C\u6362command key\u4E0D\u53EF\u91CD\u8017");
    const originalSupply = auxNative(s.quantity), unused = originalSupply - gross + restored - returned;
    need5(unused >= 0n && unused <= originalSupply, "\u539F\u4F9B\u5E94/\u51C0\u8017\u7528/\u5168\u5B9E\u8FD4\u9884\u7B97\u77DB\u76FE");
    if (event.kind === "consume") {
      need5(event.originalConsumption === null && event.notActuallyConsumedQuantity === null && f.wrongRecordEvidence === null, "\u6B63\u8017\u4E0D\u5F97\u5939\u53CD\u5411\u539F\u8BC1");
      need5(q <= unused, "\u672C\u6B21\u6B63\u8017\u8D85\u771F\u5B9Esupplier\u4FDD\u7BA1\u9884\u7B97");
    } else {
      ref4(event.originalConsumption);
      const original3 = positive2.get(event.originalConsumption.id);
      need5(original3, "\u53CD\u5411\u987B\u540Csupply\u539Fpositive\u5B9E\u9645\u4E8B\u5B9E");
      same3(event.originalConsumption, cores.get(original3.id).reference, "\u53CD\u5411\u539Fpositive\u5B8C\u6574core\u5F15\u7528");
      const w = f.wrongRecordEvidence;
      exact2(w, ["reference", "originalConsumptionId", "notActuallyConsumedQuantity", "sourceSupplyId", "uomId"], "\u72EC\u7ACB\u672A\u8017\u8BEF\u8BB0\u89C2\u5BDF");
      ref4(w.reference);
      same3(w.reference, f.physicalProof.reference, "\u72EC\u7ACB\u672A\u8017\u7269\u8BC1\u539F\u4EF6");
      need5(w.originalConsumptionId === original3.id && w.sourceSupplyId === s.id && w.uomId === s.uom_id, "\u72EC\u7ACB\u672A\u8017\u8BEF\u8BB0\u89C2\u5BDF\u9519\u7236");
      const wrong = auxNative(event.notActuallyConsumedQuantity);
      need5(wrong === auxNative(w.notActuallyConsumedQuantity) && wrong > 0n && wrong <= auxNative(original3.quantity) && (restoredByOriginal.get(original3.id) ?? 0n) + q <= wrong, "\u7D2F\u8BA1\u53CD\u5411\u8D85\u539Fpositive\u6216\u771F\u5B9E\u672A\u8017\u8BEF\u8BB0\u91CF\uFF0C\u4E0D\u4EE5\u5BA1\u6279\u53D6\u6D88\u6062\u590D");
    }
    const binding = auxConsumptionEligibilityBinding(f), e = original2(f.eligibility);
    exact2(e, ["schemaVersion", "tenantId", "supplierId", "sourceSupplyId", "readViewId", "sourceDigest", "scopeDigest", "kind", "purpose", "quantity", "policyRevision", "validationReportId", "dependencySetId", "parameterSchemaId", "inputDigest", "setDigest", "qualification"], "\u5B9E\u9645LOCAL\u7528\u9014\u9A8C\u8BC1\u539F\u8BB0\u5F55");
    need5(e.schemaVersion === "aux-consumption-eligibility.local.1" && e.tenantId === f.tenantId && e.supplierId === f.supplierId && e.sourceSupplyId === s.id && e.readViewId === f.readViewId && e.kind === event.kind && e.purpose === "aux_consume_or_record_reverse" && e.qualification === "local_action_purpose_only" && e.validationReportId === f.eligibility.reference.id && uuid5(e.dependencySetId) && uuid5(e.parameterSchemaId), "\u672C\u5730\u7528\u9014\u9A8C\u8BC1\u8EAB\u4EFD/\u52A8\u4F5C/\u7528\u9014\u4E0D\u7B26\uFF0C\u4E0D\u80FDcaller\u4F20pass");
    exact2(e.quantity, ["value", "uomId"], "\u9A8C\u8BC1\u539F\u91CF");
    need5(auxNative(e.quantity.value) === q && e.quantity.uomId === s.uom_id, "\u7528\u9014\u9A8C\u8BC1\u539F\u91CF\u4E0D\u7B26");
    same3(e.policyRevision, f.policy.reference, "\u7528\u9014\u9A8C\u8BC1\u653F\u7B56");
    need5(e.sourceDigest === binding.sourceDigest && e.scopeDigest === binding.scopeDigest && e.inputDigest === binding.inputDigest && e.setDigest === directLocalDigest({ scopeDigest: binding.scopeDigest, policyRevision: f.policy.reference, validationReportId: e.validationReportId, dependencySetId: e.dependencySetId, parameterSchemaId: e.parameterSchemaId }), "\u7528\u9014\u9A8C\u8BC1\u672A\u7ED1\u5B9A\u5F53\u524D\u5B8C\u6574source/scope/\u7269\u8BC1\uFF0C\u65E7\u62A5\u544A\u4E0D\u6388\u5F53\u524D\u8BB8\u53EF");
    const proof = { quantity: copy4(event.quantity), validationReportId: e.validationReportId, dependencySetId: e.dependencySetId, parameterSchemaId: e.parameterSchemaId, policyRevision: copy4(f.policy.reference), inputDigest: e.inputDigest, scopeDigest: e.scopeDigest, setDigest: e.setDigest };
    const business = { businessDate: input.businessDate, reason: input.reason, approvalRef: f.approvalRef, dependencySnapshotId: f.dependencySnapshotId, payload: { sourceSupply: { id: s.id, expectedVersion: s.version }, subcontractOrder: { id: o2.id, expectedVersion: o2.row_version }, agreementRevision: copy4(f.agreement.reference), kind: event.kind, quantity: copy4(event.quantity), originalConsumption: copy4(event.originalConsumption), originEventKey: event.originEventKey, effectiveAt: event.effectiveAt, policyRevision: copy4(f.policy.reference), physicalProof: { documentRevisionId: f.physicalProof.reference.id, contentDigest: f.physicalProof.reference.contentDigest }, qualityScope: { purpose: "aux_consume_or_record_reverse", scopeAllocations: [], otherEligibilityProofs: [proof], coveredQuantity: copy4(event.quantity) } } };
    return { state: "prepared", errors: [], business, sourceDigest: binding.sourceDigest, writeAdmission: false, nativeAdmission: false, physicalProjection: { before: auxNativeText(unused), after: auxNativeText(unused + (event.kind === "consume" ? -q : q)) }, limits: ["\u7EAFLOCAL\u6765\u6E90\u7F16\u8BD1\uFF0C\u4E0D\u4EA7\u751F\u4E8B\u5B9E/\u5BA1\u6279/\u6267\u884C\u6743\uFF1B\u8D28\u91CFscopeAllocations\u4E3A\u7A7A\u4E0D\u4EE3\u8868\u6B63\u5F0F\u6E90\u5408\u683C", "normal\u6355\u83B7/\u6BD4\u8F83/SQL/\u6CBB\u7406/native codec\u4E0E\u51C6\u5165\u5747\u672A\u7531\u672Ccompiler\u8BC1\u660E"] };
  } catch (error) {
    return blocked(error instanceof Error ? error.message : String(error));
  }
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxConsumptionDomain.js
var copy5 = (x) => structuredClone(x);
var approvals = /* @__PURE__ */ new WeakMap();
var operations = /* @__PURE__ */ new WeakMap();
function createAuxConsumptionDomain(p) {
  let s = { selectedId: null, events: [], prepared: null, drafts: [], approval: null, approvalId: null, results: [], executions: /* @__PURE__ */ new Map(), cores: /* @__PURE__ */ new Map(), approvalRequests: /* @__PURE__ */ new Map(), pending: null, coverage: "complete" };
  const own = () => p.owner(), can = () => own().condition === "ready" && ["coordinator", "reviewer", "consumer"].includes(own().role), busy = () => Boolean(own().pending || s.pending), role = (r) => can() && own().role === r;
  const fresh2 = () => p.fresh(), issue2 = (r, b, opts) => p.issue("consumption_" + r, b, opts), doc = (ref5, r) => p.document(ref5, "consumption_" + r), raw = (ref5, r) => ref5 ? { reference: copy5(ref5), bytes: doc(ref5, r)?.bytes ?? null } : null;
  for (const name of ["policy", "physical", "dependency", "eligibility", "draft", "approval", "source", "command", "evidence", "result"]) p.register("consumption_" + name, { type: "object", $id: "urn:mrpmes:local:aux-consumption:" + name + ".1" });
  p.register("consumption_core", AUX_CONSUMPTION_CORE_LOCAL_SCHEMA);
  const policy = issue2("policy", { schemaVersion: "aux-consumption-policy.local.1", tenantId: own().tenantId, supplierId: own().supplierId, purpose: "aux_consume_or_record_reverse", approvalMode: "independent_local", allowedKinds: ["consume", "reverse"], effectiveFrom: "2026-10-01", effectiveBefore: "2027-01-01", active: true });
  const event = () => s.events.find((e) => e.reference.id === s.selectedId);
  const snapshot = () => ({ owner: p.checkpoint(), state: copy5({ ...s, approval: null, pending: null }), approval: s.approval, pending: s.pending });
  function restore(saved) {
    p.rollback(saved.owner);
    s = { ...saved.state, approval: saved.approval, pending: saved.pending };
  }
  function scope() {
    const o2 = own(), orders = [...o2.ledger.orders.values()], supplies = [...o2.ledger.supplies.values()].filter((row) => row.tenant_id === o2.tenantId && o2.ledger.orders.get(row.subcontract_order_id)?.supplier_id === o2.supplierId), ids = new Set(supplies.map((row) => row.id));
    return { coverage: s.coverage, supplyIds: [...ids].sort(), supplies: copy5(supplies), orders: copy5(orders.filter((row) => row.tenant_id === o2.tenantId && row.supplier_id === o2.supplierId)), facts: copy5([...o2.ledger.facts.values()].filter((row) => ids.has(row.source_supply_id))), returns: copy5([...o2.ledger.returns.values()].filter((row) => ids.has(row.source_supply_id))), factCores: [...s.cores].filter(([id]) => ids.has(o2.ledger.facts.get(id)?.source_supply_id)).map(([id, reference]) => ({ id, ...raw(reference, "core") })) };
  }
  function facts2() {
    const o2 = own(), e = event(), physical = e ? doc(e.reference, "physical") : null, supply = o2.ledger.supplies.get(e?.supplyId), order = o2.ledger.orders.get(supply?.subcontract_order_id), entry = o2.results.find((r) => r.supplyId === supply?.id && r.key !== o2.pending?.key), physicalBody = physical?.body;
    return { tenantId: o2.tenantId, supplierId: o2.supplierId, readViewId: s.prepared?.readViewId ?? null, sourceSupply: copy5(supply ?? null), subcontractOrder: copy5(order ?? null), supplyCore: entry ? p.supplyDocument(entry.supplyCore, "core") : null, supplierScope: scope(), agreement: p.supplyDocument(o2.agreementReference, "agreement"), policy: raw(policy, "policy"), physicalProof: e ? { ...raw(e.reference, "physical"), currentReadState: "ready" } : null, dependencySnapshotId: s.prepared?.dependency?.id ?? null, approvalRef: s.approvalId, eligibility: raw(s.prepared?.eligibility, "eligibility"), wrongRecordEvidence: physicalBody?.kind === "reverse" ? { reference: copy5(e.reference), originalConsumptionId: physicalBody.originalConsumption.id, notActuallyConsumedQuantity: physicalBody.notActuallyConsumedQuantity, sourceSupplyId: supply?.id, uomId: supply?.uom_id } : null };
  }
  function input() {
    return can() && event() ? { businessDate: "2026-10-28", reason: "\u6309\u72EC\u7ACB\u8F85\u6599\u5B9E\u9645\u8017\u7528\u6216\u672A\u8017\u8BEF\u8BB0\u7269\u8BC1\u767B\u8BB0\uFF0C\u672C\u5730\u7528\u9014\u6838\u67E5", eventDocumentId: s.selectedId } : null;
  }
  const validInput = (i) => i && Object.keys(i).sort().join(",") === "businessDate,eventDocumentId,reason" && i.eventDocumentId === s.selectedId;
  function compile2(i) {
    return validInput(i) && s.prepared?.businessDate === i.businessDate ? inspectAuxConsumptionSource(facts2(), { businessDate: i.businessDate, reason: i.reason }) : { state: "incomplete", errors: ["\u5148\u6309\u5F53\u524D\u5177\u540D\u8017\u7528\u6216\u672A\u8017\u8BEF\u8BB0\u539F\u4EF6\u6838\u5B8C\u6574\u6765\u6E90"], business: null };
  }
  function current() {
    const d = s.drafts.filter((x) => x.eventId === s.selectedId).at(-1);
    if (!d) return { error: "\u5148\u4FDD\u5B58\u672C\u6B21\u5B8C\u6574\u8017\u7528\u6216\u53CD\u5411\u7A3F" };
    const r = compile2(d.input);
    return r.state !== "prepared" || directLocalDigest(r.business) !== directLocalDigest(d.business) || d.sourceFrame !== String(own().frame) ? { error: r.errors.join("\uFF1B") || "\u5F53\u524D\u6765\u6E90\u6216\u8BFB\u53D6\u5E27\u5DF2\u53D8\uFF0C\u91CD\u65B0\u6838\u6E90\u3001\u4FDD\u5B58\u5E76\u590D\u6838" } : { draft: d, result: r };
  }
  function select(supplyId2, kind = "consume", originalId = null) {
    if (!role("coordinator") || busy()) return { status: "unavailable" };
    const o2 = own(), supply = o2.ledger.supplies.get(supplyId2), known = o2.results.some((r) => r.supplyId === supplyId2 && r.key !== o2.pending?.key);
    if (!supply || !known || !["consume", "reverse"].includes(kind)) return { status: "blocked", message: "\u5148\u8BFB\u53D6\u5B9E\u9645\u539F\u4F9B\u6599\u7ED3\u679C\uFF0C\u4E0D\u80FD\u751F\u6210\u66FF\u4EE3\u4F9B\u5E94\u6839" };
    const saved = snapshot();
    try {
      const quantity2 = kind === "consume" ? originalId === "second" ? "5.000000" : "10.000000" : "4.000000";
      let originalConsumption = null;
      if (kind === "reverse") {
        const original3 = o2.ledger.facts.get(originalId), ref5 = s.cores.get(originalId);
        if (!original3 || original3.kind !== "consume" || original3.source_supply_id !== supplyId2 || original3.quantity !== "10.000000" || !doc(ref5, "core")) return { status: "blocked", message: "\u672C\u4F8B\u672A\u80174kg\u7269\u8BC1\u53EA\u5BF9\u5E94\u5DF2\u77E510kg\u6B63\u8017\u539F\u8BB0\u5F55\uFF0C\u987B\u8BFB\u5B9E\u9645\u539F\u6838\u5FC3" };
        originalConsumption = copy5(ref5);
      }
      const key = supplyId2 + ":" + kind + ":" + (kind === "reverse" ? originalId : quantity2), prior = s.events.find((e2) => e2.observationKey === key);
      let e = prior;
      if (!e) {
        const body = { schemaVersion: "aux-consumption-observation.local.1", tenantId: o2.tenantId, supplierId: o2.supplierId, sourceSupplyId: supplyId2, subcontractOrderId: supply.subcontract_order_id, agreementRevisionId: supply.agreement_revision_id, kind, originEventKey: "LOCAL-AUX-" + kind + "-" + (kind === "reverse" ? originalId : quantity2.split(".")[0]), quantity: { value: quantity2, uomId: supply.uom_id }, effectiveAt: "2026-10-28T19:30:00.123456+08:00", originalConsumption, notActuallyConsumedQuantity: kind === "reverse" ? "4.000000" : null }, reference = issue2("physical", body);
        e = { reference, supplyId: supplyId2, kind, quantity: quantity2, observationKey: key, label: kind === "reverse" ? "\u539F10kg\u8BEF\u8BB0\u4E2D\u5B9E\u9645\u672A\u80174kg\u7684\u72EC\u7ACB\u7269\u8BC1" : quantity2.split(".")[0] + "kg\u72EC\u7ACB\u5B9E\u9645\u8017\u7528\u539F\u4EF6" };
        s.events.push(e);
      }
      if (s.selectedId !== e.reference.id) {
        s.selectedId = e.reference.id;
        s.prepared = null;
        s.approval = null;
        s.approvalId = null;
        o2.frame++;
      }
      return { status: "selected", input: input() };
    } catch {
      restore(saved);
      return { status: "failed", message: "\u539F\u4EF6\u51C6\u5907\u5931\u8D25\uFF0C\u539F\u4E8B\u5B9E\u4E0E\u5386\u53F2\u4FDD\u7559" };
    }
  }
  function prepare2(i) {
    if (!role("coordinator") || busy()) return { status: "unavailable" };
    if (!validInput(i)) return { status: "blocked", message: "\u8F93\u5165\u987B\u7ED1\u5B9A\u5F53\u524D\u5177\u540D\u539F\u4EF6" };
    const saved = snapshot();
    try {
      const o2 = own();
      o2.frame++;
      s.approvalId = fresh2();
      s.approvalRequests.set(s.approvalId, { id: s.approvalId, eventId: s.selectedId, state: "pending" });
      s.approval = null;
      const readViewId = fresh2();
      s.prepared = { readViewId, businessDate: i.businessDate, dependency: null, eligibility: null };
      const initial = facts2(), dependency = issue2("dependency", { schemaVersion: "aux-consumption-dependency.local.1", readViewId, supplierScope: copy5(initial.supplierScope), supplyCore: initial.supplyCore?.reference ?? null, agreement: initial.agreement?.reference ?? null, policyRevision: copy5(policy), physicalProof: initial.physicalProof?.reference ?? null });
      s.prepared.dependency = dependency;
      const f = facts2(), body = doc(event().reference, "physical").body, validationReportId = fresh2(), sourceDigest = auxConsumptionSourceDigest(f), scopeDigest = directLocalDigest(f.supplierScope), parameterSchemaId = p.schemaId("consumption_policy"), setDigest = directLocalDigest({ scopeDigest, policyRevision: policy, validationReportId, dependencySetId: dependency.id, parameterSchemaId });
      s.prepared.eligibility = issue2("eligibility", { schemaVersion: "aux-consumption-eligibility.local.1", tenantId: o2.tenantId, supplierId: o2.supplierId, sourceSupplyId: f.sourceSupply.id, readViewId, sourceDigest, scopeDigest, kind: body.kind, purpose: "aux_consume_or_record_reverse", quantity: copy5(body.quantity), policyRevision: copy5(policy), validationReportId, dependencySetId: dependency.id, parameterSchemaId, inputDigest: directLocalDigest({ sourceDigest, physicalProof: f.physicalProof.reference, kind: body.kind, quantity: body.quantity }), setDigest, qualification: "local_action_purpose_only" }, { entityId: validationReportId });
      const r = compile2(i);
      return { status: r.state === "prepared" ? "prepared" : "blocked", message: r.errors.join("\uFF1B") };
    } catch {
      restore(saved);
      return { status: "failed", message: "\u5168\u4F9B\u5E94\u5546\u8017\u7528/\u8FD4\u8FD8\u8BFB\u53D6\u51C6\u5907\u5931\u8D25\u5DF2\u56DE\u6EDA\uFF0C\u672A\u5199\u4E8B\u5B9E" };
    }
  }
  function save(i) {
    if (!role("coordinator") || busy()) return { status: "unavailable" };
    let r = compile2(i);
    if (r.state !== "prepared") return { status: "blocked", message: r.errors.join("\uFF1B") };
    const previous = s.drafts.filter((d) => d.eventId === s.selectedId).at(-1);
    if (previous && directLocalDigest(previous.business) === directLocalDigest(r.business) && previous.sourceFrame === String(own().frame)) return { status: "unchanged", reference: copy5(previous.reference), version: previous.version };
    if (previous && previous.business.approvalRef === r.business.approvalRef) return { status: "blocked", message: "\u5B8C\u6574\u7A3F\u6539\u53D8\uFF0C\u91CD\u65B0\u6838\u6E90\u53D6\u5F97\u65B0\u7684\u672C\u6B21\u5F85\u6279\u5B9E\u4F53" };
    const saved = snapshot();
    try {
      const body = { edition: "aux-consumption-task.local.1", version: String(s.drafts.length + 1), input: copy5(i), business: copy5(r.business), sourceFrame: String(own().frame) }, reference = issue2("draft", body);
      s.drafts.push({ ...body, reference, eventId: s.selectedId });
      s.approval = null;
      return { status: "saved", reference: copy5(reference), version: body.version };
    } catch {
      restore(saved);
      return { status: "failed" };
    }
  }
  function approve() {
    if (!role("reviewer") || busy()) return { status: "unavailable" };
    const c = current();
    if (c.error) return { status: "blocked", message: c.error };
    if (s.approval?.draftId === c.draft.reference.id) return { status: "approved", token: s.approval.token, key: s.approval.key };
    const request = s.approvalRequests.get(s.approvalId);
    if (!request || request.eventId !== s.selectedId || request.state !== "pending") return { status: "blocked", message: "\u7F3A\u771F\u5B9E\u672C\u5730\u5F85\u6279\u5B9E\u4F53" };
    const saved = snapshot();
    try {
      const body = { approvalId: s.approvalId, draft: copy5(c.draft.reference), businessDigest: directLocalDigest(c.draft.business), sourceDigest: c.result.sourceDigest, sourceFrame: String(own().frame), authorActorId: own().actors.coordinator, approverActorId: own().actors.reviewer }, reference = issue2("approval", body), a = { ...body, owner: p.identity, token: Object.freeze({}), reference, draftId: c.draft.reference.id, key: "Q4-AUX-CONSUME-" + fresh2() };
      request.state = "approved";
      s.approval = a;
      approvals.set(a.token, a);
      return { status: "approved", token: a.token, key: a.key, reference: copy5(reference) };
    } catch {
      restore(saved);
      return { status: "failed" };
    }
  }
  function execute(token, { loseReply = false } = {}) {
    const a = approvals.get(token);
    if (!role("consumer") || a?.owner !== p.identity) return { status: "unavailable" };
    const old2 = s.executions.get(a.key);
    if (old2) return s.pending?.key === a.key ? { status: "unknown", key: a.key, operation: s.pending.operation } : { status: "committed", ...copy5(old2), repeated: true };
    if (busy()) return { status: "unavailable" };
    const c = current();
    if (c.error || s.approval !== a || s.approvalRequests.get(a.approvalId)?.state !== "approved") return { status: "stale", message: c.error ?? "\u5F53\u524D\u6279\u51C6\u4E0D\u7B26" };
    const saved = snapshot();
    try {
      const o2 = own(), f = facts2(), sourceUsed = issue2("source", { edition: "aux-consumption-execution-source.local.1", draft: copy5(c.draft.reference), approval: copy5(a.reference), facts: copy5(f), businessDigest: directLocalDigest(c.draft.business) }), command = issue2("command", { edition: "aux-consumption-command.local.1", key: a.key, business: copy5(c.draft.business), approval: copy5(a.reference) }), evidence = issue2("evidence", { edition: "aux-consumption-evidence.local.1", sourceUsed: copy5(sourceUsed), physicalProof: copy5(f.physicalProof.reference) }), commandReceiptId = fresh2();
      const mutation = postAuxConsumptionRows({ context: { tenantId: o2.tenantId, actorId: o2.actors.consumer, supplierId: o2.supplierId, sourceComplete: true, supplierScopeComplete: f.supplierScope.coverage === "complete", factHistoryComplete: f.supplierScope.coverage === "complete", returnHistoryComplete: f.supplierScope.coverage === "complete", supplierSupplyIds: f.supplierScope.supplyIds, supplyCore: f.supplyCore, factCores: new Map(f.supplierScope.factCores.map((r) => [r.id, { reference: r.reference, bytes: r.bytes }])), agreementRevision: copy5(f.agreement.reference), policyRevision: copy5(policy), physicalProof: copy5(c.draft.business.payload.physicalProof), sourceEvidenceDigest: sourceUsed.contentDigest, wrongRecordEvidence: copy5(f.wrongRecordEvidence) }, business: c.draft.business, authority: { key: a.key, approvalId: a.approvalId, commandReceiptId, approvalReference: copy5(a.reference), businessDigest: directLocalDigest(c.draft.business), commandRevisionId: command.id, evidenceRevisionId: evidence.id }, ledger: o2.ledger });
      const factCore = issue2("core", mutation.core.body, { entityId: mutation.fact.id, bytes: mutation.core.bytes }), committedObjects = mutation.rows.map(({ objectType, row }) => {
        const col = objectType === "subcontract_aux_material" ? "version" : objectType === "subcontract_order" ? "row_version" : null;
        return { objectType, objectKey: { tenant_id: o2.tenantId, id: row.id }, versionKind: col ? "physical_column" : "no_independent_version", ...col ? { version: row[col], versionColumn: col } : {} };
      });
      const body = { edition: "aux-consumption-task.local.1", key: a.key, commandReceiptId, sourceUsed, approval: copy5(a.reference), business: copy5(c.draft.business), factCore, nativeResultCandidate: { ...copy5(mutation.outcome), factCore, sourceUsed: null, committedObjects }, actualLocalMutation: { ...copy5(mutation), core: void 0 }, nativeAdmission: false, nativeCodecVerified: false, formalQualityEffect: false, limits: ["LOCAL\u5168\u4F9B\u5E94\u5546\u6765\u6E90\u4E0E\u7528\u9014\u6821\u6838\uFF0C\u4E0D\u7B49\u6B63\u5F0Fnormal72\u8868/\u4E03\u6CBB\u7406/IAM/SQL/native codec", "\u8BEF\u8BB0\u53CD\u5411\u4EC5\u4FEE\u6B63\u771F\u5B9E\u672A\u8017\u8BB0\u5F55\uFF0C\u4E0D\u589E\u52A0\u5E93\u5B58/\u4F9B\u6599/\u8D28\u91CF\u91CA\u653E/\u751F\u4EA7\u8BB8\u53EF"] };
      delete body.actualLocalMutation.core;
      const reference = issue2("result", body), entry = { key: a.key, reference, eventId: s.selectedId, factId: mutation.fact.id, factCore, kind: mutation.fact.kind, quantity: mutation.fact.quantity, supplyId: mutation.fact.source_supply_id };
      s.cores.set(mutation.fact.id, factCore);
      s.results.push(entry);
      s.executions.set(a.key, entry);
      o2.frame++;
      if (loseReply) {
        const operation = Object.freeze({});
        operations.set(operation, { owner: p.identity, key: a.key });
        s.pending = { key: a.key, operation };
        return { status: "unknown", key: a.key, operation };
      }
      return { status: "committed", ...copy5(entry) };
    } catch {
      restore(saved);
      return { status: "failed", key: a.key, message: "\u8017\u7528\u4E8B\u5B9E/\u539Fsupply\u53CA\u7236CAS/\u4E8B\u4EF6/core/\u539F\u4EF6\u5B8C\u6574\u56DE\u6EDA\uFF0C\u4FDD\u539F\u6279\u51C6\u539Fkey\u91CD\u8BD5" };
    }
  }
  function query(operation) {
    const q = operations.get(operation);
    if (!role("consumer") || q?.owner !== p.identity || s.pending?.operation !== operation || q.key !== s.pending.key) return { status: "unavailable" };
    const entry = s.executions.get(q.key);
    if (!entry) return { status: "unavailable" };
    s.pending = null;
    operations.delete(operation);
    return { status: "recovered", ...copy5(entry) };
  }
  function read(reference, r) {
    if (!can()) return null;
    const pending = s.executions.get(s.pending?.key);
    if (pending && (r === "result" && reference?.id === pending.reference.id || r === "core" && reference?.id === pending.factCore.id)) return null;
    return doc(reference, r);
  }
  function observeCoverage(missing) {
    if (!role("coordinator") || busy() || typeof missing !== "boolean") return { status: "unavailable" };
    s.coverage = missing ? "incomplete" : "complete";
    own().frame++;
    return { status: "observed" };
  }
  function view() {
    if (!can()) return { state: "unavailable", source: null, results: [], drafts: [], approval: null, pending: null };
    const o2 = own(), c = current(), f = event() ? facts2() : null;
    return { state: "readable", role: o2.role, otherPending: Boolean(o2.pending), source: f && !busy() ? { facts: f, frame: String(o2.frame), prepared: Boolean(s.prepared && compile2(input()).state === "prepared"), activeEventId: s.selectedId, event: copy5(event()) } : null, supplies: busy() ? [] : o2.results.filter((r) => r.key !== o2.pending?.key).map((r) => ({ id: r.supplyId, quantity: o2.ledger.supplies.get(r.supplyId).quantity })), events: busy() ? [] : copy5(s.events), drafts: s.drafts.map((d) => ({ reference: copy5(d.reference), eventId: d.eventId, version: d.version })), results: s.results.filter((r) => r.key !== s.pending?.key).map(copy5), approval: s.approval ? { reference: copy5(s.approval.reference), key: s.approval.key, stale: Boolean(c.error) || c.draft?.reference.id !== s.approval.draftId } : null, pending: s.pending ? { key: s.pending.key } : null, ledgerSnapshot: busy() ? null : { supplies: copy5([...o2.ledger.supplies.values()]), orders: copy5([...o2.ledger.orders.values()]), facts: copy5([...o2.ledger.facts.values()]), returns: copy5([...o2.ledger.returns.values()]) }, nativeAdmission: false };
  }
  return { select, input, prepare: prepare2, save, approve, execute, query, read, observeCoverage, view, pending: () => Boolean(s.pending) };
}

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxSupplyModel.js
var owners = /* @__PURE__ */ new WeakMap();
var approvals2 = /* @__PURE__ */ new WeakMap();
var operations2 = /* @__PURE__ */ new WeakMap();
var copy6 = (x) => structuredClone(x);
var UUID2 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var roles = ["coordinator", "reviewer", "warehouse"];
var required = { physical: ["schemaVersion", "tenantId", "subcontractOrderId", "agreementRevisionId", "lotId", "uomId", "quantity", "occurredAt", "custodyPartnerId", "ownershipKind", "ownershipPartnerId", "includedInPrice", "originEventKey", "sourceBalanceId"], agreement: ["kind", "status", "orderId", "supplierId", "uomId", "includedInPrice"], policy: ["kind", "purpose", "allowSupply", "approvalRequirement", "supplierId", "uomId", "allowedLotIds", "validFrom", "validTo", "supplyStatus"], selection: ["kind", "readViewId", "sourceBalance", "lotId", "uomId", "quantity"], ordinary: ["kind", "readViewId", "lotId", "coverage", "rootIds"], eligibility: ["kind", "status", "readViewId", "sourceDigest", "orderId", "lotId", "uomId", "quantity", "sourceBalance", "dependencySetId", "parameterSchemaId", "policyRevision", "inputDigest", "scopeDigest", "setDigest"], dependency: ["kind", "readViewId", "sourceBalance", "order", "references"], draft: ["edition", "version", "input", "business", "sourceFrame"], approval: ["approvalId", "draft", "businessDigest", "sourceDigest", "sourceFrame", "authorActorId", "approverActorId"], source: ["edition", "draft", "approval", "facts", "businessDigest"], result: ["edition", "key", "commandReceiptId", "sourceUsed", "approval", "business", "supplyCore", "nativeResultCandidate", "actualLocalMutation", "nativeAdmission", "nativeLimits"] };
function fresh(o2) {
  const value = crypto.randomUUID();
  if (!UUID2.test(value) || o2.ledger.identities.has(value.toLowerCase())) throw Error("\u65B0\u8EAB\u4EFD\u4E0E\u5386\u53F2\u539F\u8EAB\u4EFD\u78B0\u649E");
  o2.ledger.identities.add(value.toLowerCase());
  return value;
}
function allowed(o2) {
  return Boolean(o2 && o2.condition === "ready" && roles.includes(o2.role));
}
function issue(o2, role, body, { entityId = null, bytes = null } = {}) {
  const schema = o2.registry.get(role);
  if (!schema) throw Error("\u672A\u767B\u8BB0LOCAL\u539F\u4EF6Schema");
  const id = entityId ?? fresh(o2);
  if (o2.documents.has(id)) throw Error("\u539F\u4EF6ID\u5DF2\u5B58\u5728\uFF0C\u62D2\u8986\u76D6\u5386\u53F2");
  const raw = bytes ?? JSON.stringify(body), reference = { id, contentSchemaRevisionId: schema.id, contentDigest: sha256(raw) };
  o2.documents.set(id, { role, reference, bytes: raw });
  return copy6(reference);
}
function document(o2, reference, role) {
  const row = reference && o2.documents.get(reference.id);
  if (!row || row.role !== role || directLocalDigest(row.reference) !== directLocalDigest(reference) || sha256(row.bytes) !== reference.contentDigest || o2.registry.get(role)?.id !== reference.contentSchemaRevisionId) return null;
  try {
    return { reference: copy6(reference), bytes: row.bytes, body: role === "core" ? decodeAuxSupplyCore(row.bytes) : role === "consumption_core" ? decodeAuxConsumptionCore(row.bytes) : JSON.parse(row.bytes) };
  } catch {
    return null;
  }
}
var docFacts = (o2, ref5, role) => ref5 ? { reference: copy6(ref5), bytes: document(o2, ref5, role)?.bytes ?? null } : null;
function checkpoint(o2) {
  return copy6({ ledger: o2.ledger, documents: o2.documents, frame: o2.frame, prepared: o2.prepared, currentApprovalId: o2.currentApprovalId, approvalRequests: o2.approvalRequests, selectedId: o2.selectedId, condition: o2.condition, withdrawn: o2.withdrawn });
}
function rollback(o2, s) {
  Object.assign(o2, s);
}
function selected(o2) {
  return o2.events.find((x) => x.reference.id === o2.selectedId);
}
function facts(o2) {
  const event = selected(o2), parent = o2.ledger.parents.get(o2.sourceParentId), order = o2.ledger.orders.get(o2.orderId), p = o2.prepared;
  return { tenantId: o2.tenantId, readViewId: p?.readViewId ?? o2.initialReadViewId, supplierId: o2.supplierId, uomId: o2.uomId, lotId: o2.lotId, order: { id: order.id, expectedVersion: order.row_version }, sourceBalance: { id: parent.id, expectedVersion: parent.row_version, locationId: parent.location_id, quantity: parent.quantity, dimensionMode: "native_only", stockStatus: parent.stock_status, ownershipKind: parent.owner_partner_id === null ? "self" : "partner", ownershipPartnerId: parent.owner_partner_id, lotId: parent.lot_id, uomId: parent.uom_id }, stockSet: { coverage: o2.reservationCoverage, reservations: o2.reservations.map((r) => ({ id: r.id, quantity: display(decimal(r.reserved_qty) - decimal(r.fulfilled_qty) - decimal(r.released_qty)), uomId: r.uom_id })) }, registeredEvents: [...o2.ledger.supplies.values()].map((s) => ({ tenantId: s.tenant_id, supplierId: o2.ledger.orders.get(s.subcontract_order_id)?.supplier_id, originEventKey: s.origin_event_key })), agreement: docFacts(o2, o2.agreementReference, "agreement"), physicalProof: { ...docFacts(o2, event.reference, "physical"), currentReadState: o2.withdrawn.has(event.reference.id) ? "withdrawn" : "ready" }, stockSelection: docFacts(o2, p?.selectionReference, "selection"), policy: docFacts(o2, o2.policyReference, "policy"), ordinaryRootObservation: docFacts(o2, p?.ordinaryReference, "ordinary"), eligibility: docFacts(o2, p?.eligibilityReference, "eligibility"), dependencySnapshotId: p?.dependencyReference.id ?? null, approvalRef: o2.currentApprovalId };
}
function openAuxSupplyTask() {
  const token = Object.freeze({}), o2 = { ledger: { parents: /* @__PURE__ */ new Map(), orders: /* @__PURE__ */ new Map(), supplies: /* @__PURE__ */ new Map(), facts: /* @__PURE__ */ new Map(), returns: /* @__PURE__ */ new Map(), events: /* @__PURE__ */ new Map(), identities: /* @__PURE__ */ new Set() }, documents: /* @__PURE__ */ new Map(), registry: /* @__PURE__ */ new Map(), events: [], drafts: [], results: [], executions: /* @__PURE__ */ new Map(), approvalRequests: /* @__PURE__ */ new Map(), currentApprovalId: null, approval: null, pending: null, prepared: null, frame: 1, role: "coordinator", condition: "ready", reservationCoverage: "complete", withdrawn: /* @__PURE__ */ new Set(), ordinaryRoots: /* @__PURE__ */ new Map() };
  for (const name of ["tenantId", "siteId", "legalEntityId", "supplierId", "uomId", "lotId", "itemId", "orderId", "sourceParentId", "initialReadViewId"]) o2[name] = fresh(o2);
  o2.actors = Object.fromEntries([...roles, "consumer"].map((r) => [r, fresh(o2)]));
  for (const [role, keys3] of Object.entries(required)) o2.registry.set(role, { id: fresh(o2), role, body: { $id: "urn:mrpmes:local:aux-supply:" + role + ".1", type: "object", required: keys3, properties: Object.fromEntries(keys3.map((k) => [k, {}])) } });
  o2.registry.set("core", { id: fresh(o2), role: "core", body: copy6(AUX_SUPPLY_CORE_LOCAL_SCHEMA), codec: "aux-supply-fixed-core.local.1" });
  const at = "2026-10-28T08:00:00.000000Z", parent = { id: o2.sourceParentId, tenant_id: o2.tenantId, created_at: at, updated_at: at, row_version: "9007199254741001", location_id: fresh(o2), lot_id: o2.lotId, owner_partner_id: null, operation_type_id: null, stock_status: "available", uom_id: o2.uomId, quantity: "100.000000", piece_count: null, weight_kg: null, last_txn_line_id: fresh(o2), legal_entity_id: o2.legalEntityId };
  o2.ledger.parents.set(parent.id, parent);
  o2.ledger.orders.set(o2.orderId, { id: o2.orderId, tenant_id: o2.tenantId, created_at: at, updated_at: at, row_version: "9007199254740993", site_id: o2.siteId, order_no: "LOCAL-AUX-EXISTING-100", supplier_id: o2.supplierId, work_operation_id: fresh(o2), quantity: "100.000000", uom_id: o2.uomId, unit_price: "12.5000", due_on: "2026-11-05", status: "sent", job_kind: "process", conversion_order_id: null, current_commercial_revision_id: null });
  o2.reservations = [{ id: fresh(o2), tenant_id: o2.tenantId, created_at: at, updated_at: at, row_version: "9007199254741007", balance_id: parent.id, sales_order_line_id: fresh(o2), work_operation_id: null, reserved_qty: "20.000000", fulfilled_qty: "0.000000", released_qty: "0.000000", status: "active", uom_id: o2.uomId, initial_piece_count: null, fulfilled_piece_count: null, released_piece_count: null, reservation_basis: "quantity" }];
  o2.agreementReference = issue(o2, "agreement", { kind: "local_aux_supply_agreement", status: "published", orderId: o2.orderId, supplierId: o2.supplierId, uomId: o2.uomId, includedInPrice: true });
  o2.policyReference = issue(o2, "policy", { kind: "local_aux_supply_policy", purpose: "aux_supply", allowSupply: true, approvalRequirement: "independent_local", supplierId: o2.supplierId, uomId: o2.uomId, allowedLotIds: [o2.lotId], validFrom: "2026-10-01", validTo: "2027-01-01", supplyStatus: "active" });
  for (const quantity2 of ["30.000000", "50.000000"]) {
    const body = { schemaVersion: "aux-supply-physical-observation.local.1", tenantId: o2.tenantId, subcontractOrderId: o2.orderId, agreementRevisionId: o2.agreementReference.id, lotId: o2.lotId, uomId: o2.uomId, quantity: quantity2, occurredAt: "2026-10-28T18:30:00.123456+08:00", custodyPartnerId: o2.supplierId, ownershipKind: "self", ownershipPartnerId: null, includedInPrice: true, originEventKey: "LOCAL-AUX-SUPPLY-" + quantity2.split(".")[0], sourceBalanceId: parent.id }, reference = issue(o2, "physical", body);
    o2.events.push({ label: quantity2.split(".")[0] + "kg\u72EC\u7ACB\u8F85\u6599\u5B9E\u4EA4\u539F\u4EF6", reference });
  }
  o2.selectedId = o2.events[0].reference.id;
  owners.set(token, o2);
  o2.consumption = createAuxConsumptionDomain({ identity: token, owner: () => o2, fresh: () => fresh(o2), issue: (...args) => issue(o2, ...args), document: (...args) => document(o2, ...args), supplyDocument: (...args) => document(o2, ...args), checkpoint: () => checkpoint(o2), rollback: (s) => rollback(o2, s), register: (role, body) => o2.registry.set(role, { id: fresh(o2), role, body: copy6(body) }), schemaId: (role) => o2.registry.get(role)?.id });
  return token;
}
function setAuxSupplyRole(token, role) {
  const o2 = owners.get(token);
  if (!o2 || ![...roles, "consumer", "commercial"].includes(role)) return false;
  o2.role = role;
  return true;
}
function setAuxSupplyReadState(token, state) {
  const o2 = owners.get(token);
  if (!o2 || !["ready", "denied", "offline"].includes(state)) return false;
  if (o2.condition !== state) {
    o2.condition = state;
    o2.frame++;
  }
  return true;
}
function makeAuxSupplyInput(token) {
  const o2 = owners.get(token);
  return allowed(o2) ? { businessDate: "2026-10-28", reason: "\u6309\u672C\u4EFD\u72EC\u7ACB\u8F85\u6599\u5B9E\u4EA4\u4E0E\u5F53\u524D\u7528\u9014\u6765\u6E90\uFF0C\u4E00\u6B21\u771F\u5B9E\u4F9B\u6599\uFF1B\u4E0D\u8BB0\u751F\u4EA7\u8017\u7528", eventDocumentId: o2.selectedId } : null;
}
function inputReady(o2, input) {
  return input && Object.keys(input).sort().join(",") === "businessDate,eventDocumentId,reason" && input.eventDocumentId === o2.selectedId;
}
function prepareAuxSupply(token, input) {
  const o2 = owners.get(token);
  if (!allowed(o2) || o2.role !== "coordinator") return { status: "unavailable" };
  if (o2.consumption?.pending()) return { status: "other_pending" };
  if (o2.pending) return { status: "unknown" };
  if (!inputReady(o2, input)) return { status: "blocked", message: "\u5B8C\u6574\u8F93\u5165\u5FC5\u987B\u7ED1\u5B9A\u5F53\u524D\u5177\u540D\u5B9E\u4EA4\u539F\u4EF6" };
  const saved = checkpoint(o2);
  try {
    o2.frame++;
    o2.currentApprovalId = fresh(o2);
    o2.approvalRequests.set(o2.currentApprovalId, { id: o2.currentApprovalId, state: "pending", eventId: o2.selectedId });
    const readViewId = fresh(o2), f = facts(o2), e = JSON.parse(f.physicalProof.bytes), sourceBalance = { id: f.sourceBalance.id, expectedVersion: f.sourceBalance.expectedVersion };
    const selectionReference = issue(o2, "selection", { kind: "local_aux_native_stock_selection", readViewId, sourceBalance, lotId: o2.lotId, uomId: o2.uomId, quantity: e.quantity });
    const roots = [...o2.ordinaryRoots.values()].filter((r) => r.tenantId === o2.tenantId && r.lotId === o2.lotId);
    const ordinaryReference = issue(o2, "ordinary", { kind: "local_aux_complete_ordinary_query", readViewId, lotId: o2.lotId, coverage: "complete", rootIds: roots.map((r) => r.id), predicate: { tenantId: o2.tenantId, lotId: o2.lotId, sourceBalanceId: o2.sourceParentId }, source: "\u679A\u4E3E\u6B64\u79C1\u6709LOCAL\u6570\u636E\u7A7A\u95F4\u5168\u90E8ordinaryRoots\u7684\u5B9E\u9645\u7ED3\u679C\uFF1B\u975E\u6B63\u5F0F72\u8868\u6355\u83B7" });
    const dependencyReference = issue(o2, "dependency", { kind: "local_aux_dependency_snapshot", readViewId, sourceBalance, order: f.order, references: [o2.agreementReference, o2.policyReference, o2.events.find((x) => x.reference.id === o2.selectedId).reference, selectionReference, ordinaryReference] });
    o2.prepared = { readViewId, selectionReference, ordinaryReference, dependencyReference, eligibilityReference: null, businessDate: input.businessDate };
    const current = facts(o2), policy = JSON.parse(current.policy.bytes), n = decimal(e.quantity), free = decimal(current.sourceBalance.quantity) - current.stockSet.reservations.reduce((a, r) => a + decimal(r.quantity), 0n);
    const passed = roots.length === 0 && o2.reservationCoverage === "complete" && n > 0n && n <= free && policy.allowSupply === true && current.physicalProof.currentReadState === "ready" && typeof input.businessDate === "string" && input.businessDate >= policy.validFrom && input.businessDate < policy.validTo;
    const eligibilityReference = issue(o2, "eligibility", { kind: "local_aux_supply_eligibility_record", status: passed ? "passed" : "incomplete", readViewId, sourceDigest: auxSupplySourceDigest(current), orderId: o2.orderId, lotId: o2.lotId, uomId: o2.uomId, quantity: e.quantity, sourceBalance, dependencySetId: dependencyReference.id, parameterSchemaId: o2.registry.get("policy").id, policyRevision: copy6(o2.policyReference), inputDigest: directLocalDigest({ sourceBalance, quantity: e.quantity, businessDate: input.businessDate }), scopeDigest: directLocalDigest({ tenantId: o2.tenantId, orderId: o2.orderId, lotId: o2.lotId, uomId: o2.uomId, purpose: "aux_supply" }), setDigest: directLocalDigest(document(o2, dependencyReference, "dependency").body) });
    o2.prepared.eligibilityReference = eligibilityReference;
    const result2 = inspectAuxSupplySource(facts(o2), { businessDate: input.businessDate, reason: input.reason });
    return { status: result2.state === "prepared" ? "prepared" : "blocked", message: result2.errors.join("\uFF1B"), sourceFrame: String(o2.frame) };
  } catch {
    rollback(o2, saved);
    return { status: "failed", message: "\u672C\u5730\u6765\u6E90\u51C6\u5907\u5931\u8D25\u5DF2\u56DE\u6EDA\u539F\u4EF6\u4E0E\u8BFB\u53D6\u5E27\uFF0C\u672A\u4F9B\u6599" };
  }
}
function compile(o2, input) {
  if (!inputReady(o2, input) || o2.prepared?.businessDate !== input.businessDate) return { state: "incomplete", errors: ["\u5148\u6309\u5F53\u524D\u539F\u4EF6/\u7ECF\u8425\u65E5\u6838\u5B8C\u6574\u6765\u6E90"], business: null };
  return inspectAuxSupplySource(facts(o2), { businessDate: input.businessDate, reason: input.reason });
}
function saveAuxSupplyDraft(token, input) {
  const o2 = owners.get(token);
  if (!allowed(o2) || o2.role !== "coordinator") return { status: "unavailable" };
  if (o2.consumption?.pending()) return { status: "other_pending" };
  if (o2.pending) return { status: "unknown" };
  let r = compile(o2, input);
  if (r.state !== "prepared") return { status: "blocked", message: r.errors.join("\uFF1B") };
  const prior = o2.drafts.filter((d) => d.eventId === o2.selectedId).at(-1);
  if (prior && directLocalDigest(prior.business) === directLocalDigest(r.business) && prior.sourceFrame === String(o2.frame)) return { status: "unchanged", reference: copy6(prior.reference), version: prior.version };
  const saved = checkpoint(o2);
  try {
    if (prior && r.business.approvalRef === prior.business.approvalRef) {
      o2.currentApprovalId = fresh(o2);
      o2.approvalRequests.set(o2.currentApprovalId, { id: o2.currentApprovalId, state: "pending", eventId: o2.selectedId });
      r = compile(o2, input);
    }
    const body = { edition: "aux-supply-task.local.1", version: String(o2.drafts.length + 1), input: copy6(input), business: copy6(r.business), sourceFrame: String(o2.frame) }, reference = issue(o2, "draft", body), record = { ...body, reference, eventId: o2.selectedId };
    o2.drafts.push(record);
    o2.approval = null;
    return { status: "saved", reference: copy6(reference), version: body.version };
  } catch {
    rollback(o2, saved);
    return { status: "failed", message: "\u5B8C\u6574\u7A3F\u4FDD\u5B58\u5931\u8D25\uFF0C\u672A\u5F62\u6210\u65B0\u529E\u7406" };
  }
}
function currentDraft(o2) {
  const draft = o2.drafts.filter((d) => d.eventId === o2.selectedId).at(-1);
  if (!draft) return { error: "\u5148\u4FDD\u5B58\u5F53\u524D\u5B8C\u6574\u8F85\u6599\u5B9E\u4F9B\u7A3F" };
  const r = compile(o2, draft.input);
  return r.state !== "prepared" || directLocalDigest(r.business) !== directLocalDigest(draft.business) || draft.sourceFrame !== String(o2.frame) ? { error: r.errors.join("\uFF1B") || "\u5F53\u524D\u5E93\u5B58/\u6765\u6E90\u6216\u5B8C\u6574\u7A3F\u5DF2\u53D8\uFF0C\u91CD\u65B0\u51C6\u5907\u4FDD\u5B58\u590D\u6838" } : { draft, result: r };
}
function approveAuxSupply(token) {
  const o2 = owners.get(token);
  if (!allowed(o2) || o2.role !== "reviewer" || o2.pending || o2.consumption?.pending()) return { status: "unavailable" };
  const c = currentDraft(o2);
  if (c.error) return { status: "blocked", message: c.error };
  if (o2.approval?.draftId === c.draft.reference.id) return { status: "approved", token: o2.approval.token, reference: copy6(o2.approval.reference), key: o2.approval.key };
  const approvalId = c.draft.business.approvalRef, request = o2.approvalRequests.get(approvalId);
  if (!request || request.eventId !== o2.selectedId) return { status: "blocked", message: "\u7F3A\u771F\u5B9E\u672C\u5730\u5F85\u6279\u5B9E\u4F53" };
  const saved = checkpoint(o2);
  try {
    const key = "Q4-AUX-SUPPLY-" + fresh(o2), body = { approvalId, draft: copy6(c.draft.reference), businessDigest: directLocalDigest(c.draft.business), sourceDigest: c.result.sourceDigest, sourceFrame: String(o2.frame), authorActorId: o2.actors.coordinator, approverActorId: o2.actors.reviewer }, reference = issue(o2, "approval", body), a = { owner: token, token: Object.freeze({}), approvalId, key, reference, draftId: c.draft.reference.id, ...body };
    request.state = "approved";
    o2.approval = a;
    approvals2.set(a.token, a);
    return { status: "approved", token: a.token, reference: copy6(reference), key };
  } catch {
    rollback(o2, saved);
    return { status: "failed" };
  }
}
function executeAuxSupply(token, approvalToken, { loseReply = false } = {}) {
  const o2 = owners.get(token), a = approvals2.get(approvalToken);
  if (!allowed(o2) || o2.role !== "warehouse" || a?.owner !== token) return { status: "unavailable" };
  const old2 = o2.executions.get(a.key);
  if (old2) return o2.pending?.key === a.key ? { status: "unknown", key: a.key, operation: o2.pending.operation } : { status: "committed", ...copy6(old2), repeated: true };
  if (o2.consumption?.pending()) return { status: "other_pending" };
  if (o2.pending) return { status: "unknown", key: o2.pending.key };
  const c = currentDraft(o2);
  if (c.error || o2.approval !== a || a.draftId !== c.draft.reference.id || o2.approvalRequests.get(a.approvalId)?.state !== "approved") return { status: "stale", message: c.error || "\u5F53\u524D\u5B8C\u6574\u7A3F\u4E0E\u72EC\u7ACB\u6279\u51C6\u4E0D\u7B26" };
  const saved = checkpoint(o2);
  try {
    const f = facts(o2), sourceUsed = issue(o2, "source", { edition: "aux-supply-execution-source.local.1", draft: copy6(c.draft.reference), approval: copy6(a.reference), facts: copy6(f), businessDigest: directLocalDigest(c.draft.business) }), commandReceiptId = fresh(o2), p = c.draft.business.payload, policy = document(o2, o2.policyReference, "policy").body;
    const mutation = postAuxSupplyRows({ context: { tenantId: o2.tenantId, actorId: o2.actors.warehouse, siteId: o2.siteId, legalEntityId: o2.legalEntityId, itemId: o2.itemId, supplierId: o2.supplierId, sourceParentId: o2.sourceParentId, orderId: o2.orderId, agreementRevision: copy6(p.agreementRevision), physicalProof: copy6(p.physicalProof), selectionEvidence: copy6(p.stockSelection.selectionEvidence), sourceEvidenceDigest: f.eligibility.reference.contentDigest, sourceComplete: true, reservationsComplete: o2.reservationCoverage === "complete", reservations: copy6(o2.reservations), dimensionGroupCount: 0, supplyStatus: policy.supplyStatus, statusPolicyReference: copy6(o2.policyReference) }, business: c.draft.business, authority: { key: a.key, approvalId: a.approvalId, commandReceiptId, approvalReference: copy6(a.reference), businessDigest: directLocalDigest(c.draft.business) }, ledger: o2.ledger });
    const coreReference = issue(o2, "core", mutation.core.body, { entityId: mutation.supply.id, bytes: mutation.core.bytes }), committedObjects = mutation.rows.map(({ objectType, row }) => {
      const column = objectType === "subcontract_aux_material" ? "version" : ["inventory_balance", "subcontract_order"].includes(objectType) ? "row_version" : null;
      return { objectType, objectKey: { tenant_id: o2.tenantId, id: row.id, ...objectType === "inventory_txn_line_data" ? { created_at: row.created_at } : {} }, versionKind: column ? "physical_column" : "no_independent_version", ...column ? { version: row[column], versionColumn: column } : {} };
    });
    const body = { edition: "aux-supply-task.local.1", key: a.key, commandReceiptId, sourceUsed, approval: copy6(a.reference), business: copy6(c.draft.business), supplyCore: copy6(coreReference), nativeResultCandidate: { ...copy6(mutation.outcome), supplyCore: copy6(coreReference), sourceUsed: null, committedObjects }, actualLocalMutation: { ...copy6(mutation), sourceOnlyPhysicalDebit: true, formalQualityEffect: false, nativeCodecVerified: false, core: void 0 }, nativeAdmission: false, nativeLimits: ["\u5B9E\u9645\u79C1\u6709LOCAL\u5E93\u5B58debit/\u4F9B\u5E94\u6839\u4E0E\u672C\u5730\u7528\u9014\u6821\u6838\uFF0C\u4E0D\u7B49\u6B63\u5F0Fsource/72\u8868normal/\u4E03\u6CBB\u7406/IAM/SQL", "\u4F9B\u6599\u4E0D\u662F\u751F\u4EA7\u8017\u7528\uFF0C\u65E0scope\u8D26\u6237\u79FB\u52A8/\u5458\u5DE5custody/\u4F9B\u5E94\u5546\u6B63\u5E93\u5B58\uFF0C\u6B63\u5F0F\u8D28\u91CF\u6548\u529B\u7EE7\u7EED\u6B20\u8BC1", "\u56FA\u5B9Acore\u4E3A\u5B9E\u9645\u5B9E\u4F53id\u7684\u5DF2\u767B\u8BB0LOCAL typed\u957F\u5EA6\u524D\u7F00codec\uFF0C\u4E0D\u5192\u672A\u6838native148/161 byte\u517C\u5BB9"] };
    delete body.actualLocalMutation.core;
    const reference = issue(o2, "result", body), entry = { key: a.key, reference, eventId: o2.selectedId, supplyId: mutation.supply.id, supplyCore: coreReference };
    o2.frame++;
    o2.executions.set(a.key, entry);
    o2.results.push(entry);
    if (loseReply) {
      const operation = Object.freeze({});
      operations2.set(operation, { owner: token, key: a.key });
      o2.pending = { key: a.key, operation, supplyId: mutation.supply.id };
      return { status: "unknown", key: a.key, operation };
    }
    return { status: "committed", ...copy6(entry), repeated: false };
  } catch (error) {
    rollback(o2, saved);
    return { status: "failed", key: a.key, message: "\u5DF2\u56DE\u6EDA\u5E93\u5B58/\u4F9B\u5E94\u6839/\u7236CAS/\u4E8B\u4EF6/\u8EAB\u4EFD/\u56FA\u5B9Acore\u548C\u539F\u4EF6\uFF1B\u4FDD\u539F\u6279\u51C6\u539Fkey\u53EF\u91CD\u8BD5" };
  }
}
function queryAuxSupply(token, operation) {
  const o2 = owners.get(token), q = operations2.get(operation);
  if (!allowed(o2) || o2.role !== "warehouse" || q?.owner !== token || o2.pending?.operation !== operation || o2.pending.key !== q.key) return { status: "unavailable" };
  const entry = o2.executions.get(q.key);
  if (!entry) return { status: "unavailable" };
  o2.pending = null;
  operations2.delete(operation);
  return { status: "recovered", ...copy6(entry) };
}
function readAuxSupplyDocument(token, reference, role) {
  const o2 = owners.get(token);
  if (!allowed(o2)) return null;
  if (o2.pending) {
    const entry = o2.executions.get(o2.pending.key);
    if (role === "result" && reference?.id === entry?.reference.id || role === "core" && reference?.id === o2.pending.supplyId) return null;
  }
  return document(o2, reference, role);
}
function auxSupplyTaskView(token) {
  const o2 = owners.get(token);
  if (!allowed(o2) || o2.consumption?.pending()) return { state: "unavailable", otherPending: Boolean(o2?.consumption?.pending()), source: null, drafts: [], results: [], approval: null, pending: null };
  const parent = o2.ledger.parents.get(o2.sourceParentId), reserved = o2.reservations.reduce((n, r) => n + decimal(r.reserved_qty) - decimal(r.fulfilled_qty) - decimal(r.released_qty), 0n), draft = currentDraft(o2);
  return { state: "readable", role: o2.role, source: { facts: copy6(facts(o2)), sourceFrame: String(o2.frame), prepared: Boolean(o2.prepared && inspectAuxSupplySource(facts(o2), { businessDate: o2.prepared.businessDate, reason: "\u6838\u5F53\u524D\u6765\u6E90" }).state === "prepared"), events: o2.events.map((e) => ({ id: e.reference.id, label: e.label, used: [...o2.ledger.supplies.values()].some((s) => s.origin_event_key === JSON.parse(document(o2, e.reference, "physical").bytes).originEventKey), withdrawn: o2.withdrawn.has(e.reference.id) })), activeEventId: o2.selectedId, stock: { physical: parent.quantity, otherReservation: display(reserved), available: o2.reservationCoverage === "complete" ? display(decimal(parent.quantity) - reserved) : null, supplierUnconsumed: display([...o2.ledger.supplies.values()].reduce((n, s) => n + decimal(s.quantity), 0n) - [...o2.ledger.facts.values()].reduce((n, f) => n + (f.kind === "consume" ? decimal(f.quantity) : -decimal(f.quantity)), 0n) - [...o2.ledger.returns.values()].reduce((n, r) => n + decimal(r.quantity), 0n)) }, limits: "\u72EC\u7ACB\u8F85\u6599LOCAL\u6848\u4F8B\uFF1B\u4E0D\u662F\u5176\u5B83\u4E3B\u6599\u8D26\u672C\u6216\u6B63\u5F0Fnormal\u8D28\u91CF\u6E90" }, drafts: o2.drafts.map((d) => ({ reference: copy6(d.reference), version: d.version, eventId: d.eventId })), results: o2.results.filter((r) => r.key !== o2.pending?.key).map(copy6), approval: o2.approval ? { reference: copy6(o2.approval.reference), key: o2.approval.key, stale: Boolean(draft.error) || draft.draft?.reference.id !== o2.approval.draftId } : null, pending: o2.pending ? { key: o2.pending.key } : null, ledgerSnapshot: { parents: [...o2.ledger.parents.values()].map(copy6), orders: [...o2.ledger.orders.values()].map(copy6), supplies: [...o2.ledger.supplies.values()].map(copy6), events: [...o2.ledger.events].map(copy6), identities: [...o2.ledger.identities].sort() }, nativeAdmission: false };
}
var selectAuxConsumptionEvent = (token, ...args) => owners.get(token)?.consumption.select(...args) ?? { status: "unavailable" };
var prepareAuxConsumption = (token, input) => owners.get(token)?.consumption.prepare(input) ?? { status: "unavailable" };
var saveAuxConsumptionDraft = (token, input) => owners.get(token)?.consumption.save(input) ?? { status: "unavailable" };
var approveAuxConsumption = (token) => owners.get(token)?.consumption.approve() ?? { status: "unavailable" };
var executeAuxConsumption = (token, ...args) => owners.get(token)?.consumption.execute(...args) ?? { status: "unavailable" };
var queryAuxConsumption = (token, operation) => owners.get(token)?.consumption.query(operation) ?? { status: "unavailable" };
var readAuxConsumptionDocument = (token, ...args) => owners.get(token)?.consumption.read(...args) ?? null;
var setAuxConsumptionHistoryRead = (token, missing) => owners.get(token)?.consumption.observeCoverage(missing) ?? { status: "unavailable" };
var auxConsumptionTaskView = (token) => owners.get(token)?.consumption.view() ?? { state: "unavailable", source: null, results: [], drafts: [], approval: null, pending: null };

// docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractAuxSupplyHistory.js
function readAuxSupplyHistoricalDraft(read, resultReference) {
  const result2 = read(resultReference, "result");
  if (!result2) return { state: "unavailable", draft: null };
  const source = read(result2.body.sourceUsed, "source");
  if (!source) return { state: "unavailable", draft: null };
  if (source.body.businessDigest !== directLocalDigest(result2.body.business)) return { state: "unavailable", draft: null };
  const draft = read(source.body.draft, "draft");
  if (!draft || directLocalDigest(draft.body.business) !== directLocalDigest(result2.body.business)) return { state: "unavailable", draft: null };
  return { state: "readable", draft };
}

// <stdin>
var H = (x) => (0, import_node_crypto.createHash)("sha256").update(JSON.stringify(x)).digest("hex");
var S = (x) => (0, import_node_crypto.createHash)("sha256").update(x).digest("hex");
var o = openAuxSupplyTask();
var checks = [];
var originals = [];
var check = (name, fn) => checks.push({ name, passed: true, details: fn() });
var si = makeAuxSupplyInput(o);
import_strict.default.equal(prepareAuxSupply(o, si).status, "prepared");
var sd = saveAuxSupplyDraft(o, si);
import_strict.default.equal(sd.status, "saved");
setAuxSupplyRole(o, "reviewer");
var sa = approveAuxSupply(o);
import_strict.default.equal(sa.status, "approved");
setAuxSupplyRole(o, "warehouse");
var su = executeAuxSupply(o, sa.token, { loseReply: true });
import_strict.default.equal(su.status, "unknown");
setAuxSupplyRole(o, "coordinator");
import_strict.default.equal(selectAuxConsumptionEvent(o, su.supplyId ?? "unknown").status, "unavailable");
import_strict.default.equal(auxConsumptionTaskView(o).ledgerSnapshot, null);
setAuxSupplyRole(o, "warehouse");
var supplied = queryAuxSupply(o, su.operation);
import_strict.default.equal(supplied.status, "recovered");
var supplyR = readAuxSupplyDocument(o, supplied.reference, "result");
var supplyCore = readAuxSupplyDocument(o, supplied.supplyCore, "core");
var supplyA = readAuxSupplyDocument(o, sa.reference, "approval");
var supplyB = readAuxSupplyDocument(o, sd.reference, "draft");
var supplyS = readAuxSupplyDocument(o, supplyR.body.sourceUsed, "source");
var supplyId = supplied.supplyId;
function prepare(kind = "consume", id = null) {
  setAuxSupplyRole(o, "coordinator");
  const sel = selectAuxConsumptionEvent(o, supplyId, kind, id);
  import_strict.default.equal(sel.status, "selected");
  import_strict.default.equal(prepareAuxConsumption(o, sel.input).status, "prepared");
  const saved = saveAuxConsumptionDraft(o, sel.input);
  import_strict.default.equal(saved.status, "saved");
  setAuxSupplyRole(o, "reviewer");
  const a = approveAuxConsumption(o);
  import_strict.default.equal(a.status, "approved");
  setAuxSupplyRole(o, "consumer");
  return { a, input: sel.input };
}
function capture(r) {
  const R = readAuxConsumptionDocument(o, r.reference, "result"), core = readAuxConsumptionDocument(o, r.factCore, "core"), A = readAuxConsumptionDocument(o, R.body.approval, "approval"), Src = readAuxConsumptionDocument(o, R.body.sourceUsed, "source"), B = readAuxConsumptionDocument(o, Src.body.draft, "draft");
  import_strict.default.equal(S(core.bytes), r.factCore.contentDigest);
  import_strict.default.deepEqual(decodeAuxConsumptionCore(core.bytes), core.body);
  import_strict.default.equal(Object.keys(core.body).length, 19);
  import_strict.default.equal(R.body.nativeResultCandidate.inventoryTxnId, null);
  import_strict.default.equal(R.body.nativeResultCandidate.sourceUsed, null);
  import_strict.default.notEqual(A.body.authorActorId, A.body.approverActorId);
  return { R, core, A, S: Src, B };
}
var first = prepare();
var random = crypto.randomUUID;
var allocations = 0;
crypto.randomUUID = () => {
  allocations++;
  return random.call(crypto);
};
var unknown;
try {
  unknown = executeAuxConsumption(o, first.a.token, { loseReply: true });
} finally {
  crypto.randomUUID = random;
}
import_strict.default.equal(unknown.status, "unknown");
check("real supply pending blocks consumption and consume unknown blocks supply with no peer key", () => {
  import_strict.default.equal(auxConsumptionTaskView(o).ledgerSnapshot, null);
  setAuxSupplyRole(o, "coordinator");
  const peer = prepareAuxSupply(o, makeAuxSupplyInput(o));
  import_strict.default.equal(peer.status, "other_pending");
  import_strict.default.equal(peer.key, void 0);
  import_strict.default.equal(peer.operation, void 0);
  setAuxSupplyRole(o, "consumer");
  setAuxSupplyReadState(o, "denied");
  import_strict.default.equal(auxConsumptionTaskView(o).source, null);
  import_strict.default.equal(queryAuxConsumption(o, unknown.operation).status, "unavailable");
  setAuxSupplyReadState(o, "ready");
  import_strict.default.equal(queryAuxConsumption(o, {}).status, "unavailable");
  const r = queryAuxConsumption(o, unknown.operation);
  import_strict.default.equal(r.status, "recovered");
  import_strict.default.equal(r.key, first.a.key);
  originals.push(capture(r));
  import_strict.default.equal(executeAuxConsumption(o, first.a.token).repeated, true);
  return { uuidPoints: allocations, originalKeyDigest: H(r.key) };
});
var positive = originals[0].core.body.id;
var reverse = prepare("reverse", positive);
var rr = executeAuxConsumption(o, reverse.a.token);
import_strict.default.equal(rr.status, "committed");
originals.push(capture(rr));
import_strict.default.equal(originals[1].R.body.actualLocalMutation.physicalAfter, "24.000000");
check("true reverse4 points actual immutable positive10 and only advances roots", () => {
  import_strict.default.equal(originals[1].core.body.original_consumption_id, positive);
  import_strict.default.equal(originals[0].core.body.quantity, "10.000000");
  import_strict.default.equal(originals[1].core.body.quantity, "4.000000");
  for (const x of originals) {
    import_strict.default.equal(x.R.body.actualLocalMutation.rows.length, 3);
    import_strict.default.equal(x.R.body.nativeResultCandidate.inventoryTxnId, null);
  }
  return { positive, reverse: rr.factId };
});
var old = prepare("consume", "second");
setAuxSupplyRole(o, "coordinator");
import_strict.default.equal(setAuxConsumptionHistoryRead(o, true).status, "observed");
import_strict.default.equal(prepareAuxConsumption(o, old.input).status, "blocked");
setAuxSupplyRole(o, "consumer");
import_strict.default.equal(executeAuxConsumption(o, old.a.token).status, "stale");
setAuxSupplyRole(o, "coordinator");
setAuxConsumptionHistoryRead(o, false);
setAuxSupplyRole(o, "consumer");
import_strict.default.equal(executeAuxConsumption(o, old.a.token).status, "stale");
check("restore entire return history never revives old approval", () => ({ oldStatus: "stale" }));
var next2 = prepare("consume", "second");
var before = auxConsumptionTaskView(o);
setAuxSupplyRole(o, "coordinator");
var supplyBefore = auxSupplyTaskView(o);
setAuxSupplyRole(o, "consumer");
var point = 0;
crypto.randomUUID = () => {
  if (++point === allocations) throw Error("independent-last-consume-R");
  return random.call(crypto);
};
var failed;
try {
  failed = executeAuxConsumption(o, next2.a.token);
} finally {
  crypto.randomUUID = random;
}
import_strict.default.equal(failed.status, "failed");
import_strict.default.equal(failed.key, next2.a.key);
import_strict.default.deepEqual(auxConsumptionTaskView(o), before);
setAuxSupplyRole(o, "coordinator");
import_strict.default.deepEqual(auxSupplyTaskView(o), supplyBefore);
setAuxSupplyRole(o, "consumer");
var final = executeAuxConsumption(o, next2.a.token);
import_strict.default.equal(final.status, "committed");
import_strict.default.equal(final.key, failed.key);
originals.push(capture(final));
check("lastR allocation failure restores supply and consume full views samekey retries", () => ({ point, keyDigest: H(final.key) }));
var v = auxConsumptionTaskView(o);
import_strict.default.equal(v.ledgerSnapshot.returns.length, 0);
import_strict.default.deepEqual(v.ledgerSnapshot.facts.map((x) => x.quantity), ["10.000000", "4.000000", "5.000000"]);
import_strict.default.equal(v.ledgerSnapshot.supplies[0].version, "4");
import_strict.default.equal(v.ledgerSnapshot.supplies[0].quantity, "30.000000");
var coreNow = readAuxConsumptionDocument(o, originals[0].core.reference, "core");
import_strict.default.equal(coreNow.bytes, originals[0].core.bytes);
for (const x of originals) for (const [role, doc] of Object.entries(x)) {
  const actualRole = role === "R" ? "result" : role === "A" ? "approval" : role === "B" ? "draft" : role === "S" ? "source" : "core";
  import_strict.default.equal(readAuxConsumptionDocument(o, doc.reference, actualRole).bytes, doc.bytes);
}
setAuxSupplyRole(o, "coordinator");
import_strict.default.deepEqual(auxSupplyTaskView(o).source.stock, { physical: "70.000000", otherReservation: "20", available: "50", supplierUnconsumed: "19" });
for (const [role, doc] of Object.entries({ result: supplyR, core: supplyCore, approval: supplyA, draft: supplyB, source: supplyS })) import_strict.default.equal(readAuxSupplyDocument(o, doc.reference, role).bytes, doc.bytes);
import_strict.default.equal(readAuxSupplyHistoricalDraft((ref5, role) => readAuxSupplyDocument(o, ref5, role), supplied.reference).draft.bytes, supplyB.bytes);
check("30 minus10 plus4 minus5 equals19 with stock unchanged all historical BASRcore frozen", () => ({ stock: auxSupplyTaskView(o).source.stock, returnsActuallyProduced: 0 }));
var selected2 = selectAuxConsumptionEvent(o, supplyId, "reverse", positive);
import_strict.default.equal(prepareAuxConsumption(o, selected2.input).status, "blocked");
var actualFacts = auxConsumptionTaskView(o).source.facts;
var probes = [];
for (const status of ["pending", "unknown", null]) {
  const f = structuredClone(actualFacts), other = { ...f.sourceSupply, id: (0, import_node_crypto.randomUUID)() };
  f.supplierScope.supplies.push(other);
  f.supplierScope.supplyIds.push(other.id);
  f.supplierScope.returns.push({ id: (0, import_node_crypto.randomUUID)(), tenant_id: f.tenantId, created_at: "2026-10-28T08:00:00.000000Z", created_by: (0, import_node_crypto.randomUUID)(), source_supply_id: other.id, return_txn_line_id: (0, import_node_crypto.randomUUID)(), subcontract_order_id: other.subcontract_order_id, agreement_revision_id: other.agreement_revision_id, quantity: "1.000000", uom_id: other.uom_id, included_in_price: other.included_in_price, receipt_id: (0, import_node_crypto.randomUUID)(), origin_event_key: "PROBE-ONLY", quality_return_status: status });
  const z = inspectAuxConsumptionSource(f, { businessDate: "2026-10-28", reason: "\u72EC\u7ACB\u7EAFclone\u63A2\u9488\uFF0C\u975E\u8FD4\u8FD8\u751F\u4EA7\u8005" });
  import_strict.default.equal(z.state, "incomplete");
  import_strict.default.ok(z.errors[0].includes("\u6574supplier scope\u5B58\u5728pending/unknown/NULL"));
  probes.push({ status, result: z });
}
check("other supply pending unknown NULL whole scope rejected pureclone not actual producer", () => ({ probes }));
import_strict.default.equal(prepareAuxConsumption(o, selected2.input).status, "blocked");
check("same true reversal event cannot reprepare under newkey", () => ({ duplicate: "blocked" }));
var result = { checks, originals, supplyOriginals: { R: supplyR, B: supplyB, A: supplyA, S: supplyS, core: supplyCore }, finalConsumeView: v, finalSupplyView: auxSupplyTaskView(o), probes, scope: "one actual private owner, only incremental consumption and real wrong-record reverse; clone probes not actual returns" };
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  result
});
