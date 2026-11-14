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

// docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleModel.js
function dateOnly(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split("-").map(Number);
  if (y < 1 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const t = /* @__PURE__ */ new Date(0);
  t.setUTCFullYear(y, m - 1, d);
  t.setUTCHours(0, 0, 0, 0);
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationMixedTime.mjs
function mixedFactMicroseconds(value) {
  const m = typeof value === "string" && /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!m || !dateOnly(m[1]) || +m[2] > 23 || +m[3] > 59 || +m[4] > 59 || m[6] !== "Z" && (+m[6].slice(1, 3) > 23 || +m[6].slice(4, 6) > 59)) throw Error("\u8D44\u91D1\u4E8B\u5B9E\u65F6\u523B\u987B\u771F\u5B9E\u5E26\u65F6\u533A\u5FAE\u79D2\u65E5\u671F");
  const seconds = Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}${m[6]}`);
  if (!Number.isFinite(seconds)) throw Error("\u8D44\u91D1\u4E8B\u5B9E\u65E5\u671F\u4E0D\u53EF\u89E3\u6790");
  return BigInt(seconds) * 1000n + BigInt((m[5] ?? "").padEnd(6, "0"));
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportDefinitionCandidate.mjs
var payrollReportDefinitionNativeVersion = "u21-core.1.native464.source139.487";
var commands = freeze({ "dataset.createDraft": { "unitKey": "UNIT515-8676b0d2dcf408e10da3ba2c", "actionVariantKey": "AV458-429d540620d520c2ffb6", "nativeSchemaUri": "urn:mrpmes:native489:fork:c5c4f802087b1a2158032665" }, "dataset.reviseDraft": { "unitKey": "UNIT515-f4466c598e16af9b25b8f233", "actionVariantKey": "AV458-71b1b67e36b1de391ad0", "nativeSchemaUri": "urn:mrpmes:native489:fork:56303f090f8bd6d61e35a2cd" }, "dataset.publish": { "unitKey": "UNIT515-317d824a5ad50d8e2f3f6aa4", "actionVariantKey": "AV458-08a51514a3d456f66c6d", "nativeSchemaUri": "urn:mrpmes:native489:fork:76fed4ff65bb0df837a9d30f" }, "template.createDraft": { "unitKey": "UNIT515-77978dc221afcd14c06fadb7", "actionVariantKey": "AV458-ee2b4496e2fe4af9a820", "nativeSchemaUri": "urn:mrpmes:native489:fork:2d9f6fd07080be534a426113" }, "template.reviseDraft": { "unitKey": "UNIT515-9c6843c26dd507f1fe922886", "actionVariantKey": "AV458-48b9fc7d414f44d3bcab", "nativeSchemaUri": "urn:mrpmes:native489:fork:7aeefb7ce0d8b5305e07f533" }, "template.publish": { "unitKey": "UNIT515-efbc259a3c704ad7d7bf6703", "actionVariantKey": "AV458-7dd9500d15fba4c706d8", "nativeSchemaUri": "urn:mrpmes:native489:fork:6f44cbc4c1938482952f4360" } });
var payrollReportDefinitionCommands = Object.freeze(Object.keys(commands));
function snapshot(x, parents2 = /* @__PURE__ */ new Set()) {
  if (x === null || typeof x === "string" || typeof x === "boolean" || typeof x === "number" && Number.isFinite(x)) return x;
  if (!x || typeof x !== "object" || parents2.has(x)) throw Error("\u5B9A\u4E49\u8F93\u5165\u987B\u65E0\u5FAA\u73AF\u7684JSON\u503C");
  const array = Array.isArray(x), descriptors = Object.getOwnPropertyDescriptors(x), keys3 = Reflect.ownKeys(x);
  if (!array && Object.getPrototypeOf(x) !== Object.prototype || keys3.some((k) => typeof k !== "string")) throw Error("\u5B9A\u4E49\u8F93\u5165\u987B\u666E\u901AJSON\u5BF9\u8C61");
  if (array && (keys3.length !== x.length + 1 || keys3.some((k) => k !== "length" && (!/^(?:0|[1-9][0-9]*)$/.test(k) || Number(k) >= x.length)))) throw Error("\u5B9A\u4E49\u6570\u7EC4\u62D2\u7EDD\u7A7A\u6D1E\u548C\u9644\u52A0\u952E");
  parents2.add(x);
  const out = array ? [] : {};
  for (const k of keys3) {
    if (array && k === "length") continue;
    const d = descriptors[k];
    if (!("value" in d) || !d.enumerable) throw Error("\u5B9A\u4E49\u8F93\u5165\u62D2\u7EDD\u8BBF\u95EE\u5668\u6216\u9690\u85CF\u5C5E\u6027");
    Object.defineProperty(out, k, { value: snapshot(d.value, parents2), enumerable: true, writable: true, configurable: true });
  }
  parents2.delete(x);
  return out;
}
function keys(o, required, optional = []) {
  if (!o || Array.isArray(o) || Object.getPrototypeOf(o) !== Object.prototype || required.some((k) => !Object.hasOwn(o, k)) || Object.keys(o).some((k) => !required.includes(k) && !optional.includes(k))) throw Error("\u5B9A\u4E49\u8F93\u5165\u5B57\u6BB5\u96C6\u5408\u4E0D\u7B26");
}
var full = (pattern, s) => typeof s === "string" && pattern.exec(s)?.[0] === s;
function text(v, max = 2e3) {
  if (typeof v !== "string" || [...v].length < 1 || [...v].length > max) throw Error("\u5B9A\u4E49\u6587\u672C\u957F\u5EA6\u4E0D\u7B26");
}
function uuid(v) {
  if (!full(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, v)) throw Error("\u987B\u5B8C\u6574UUID");
}
function sha(v) {
  if (!full(/^[0-9a-f]{64}$/, v)) throw Error("\u987B\u5B8C\u6574\u89C4\u8303sha256");
}
function versioned(o) {
  keys(o, ["id", "expectedVersion"]);
  uuid(o.id);
  if (!full(/^[1-9][0-9]{0,18}$/, o.expectedVersion) || BigInt(o.expectedVersion) > 9223372036854775807n) throw Error("\u987B\u51C6\u786E\u6B63BIGINT\u7248\u672C\u5B57\u7B26\u4E32");
}
function columns(list) {
  if (!Array.isArray(list) || list.length < 1 || list.length > 500) throw Error("\u5B9A\u4E49\u5217\u987B1\u81F3500\u5217");
  const names = /* @__PURE__ */ new Set();
  for (const c of list) {
    keys(c, ["name", "title", "valueType", "nullable", "fieldPurpose"], ["precision", "scale", "uomId", "currencyCode"]);
    text(c.name);
    text(c.title);
    if (names.has(c.name)) throw Error("\u5B9A\u4E49\u5217\u4EE3\u7801\u4E0D\u80FD\u91CD\u590D");
    names.add(c.name);
    if (!["text", "integer", "decimal", "date", "timestamp", "boolean", "uuid"].includes(c.valueType) || typeof c.nullable !== "boolean" || !["operations", "quality", "pricing", "payroll", "finance", "personal"].includes(c.fieldPurpose)) throw Error("\u5B9A\u4E49\u5217\u7C7B\u578B\u3001\u7A7A\u503C\u6216\u76EE\u7684\u4E0D\u7B26");
    if (Object.hasOwn(c, "precision") && (!Number.isInteger(c.precision) || c.precision < 1 || c.precision > 38) || Object.hasOwn(c, "scale") && (!Number.isInteger(c.scale) || c.scale < 0 || c.scale > 18)) throw Error("\u5B9A\u4E49\u7CBE\u5EA6\u8303\u56F4\u4E0D\u7B26");
    if (c.valueType === "decimal" && (!Object.hasOwn(c, "precision") || !Object.hasOwn(c, "scale") || c.scale > c.precision)) throw Error("decimal\u987B\u5B8C\u6574precision\u53CAscale\u4E14scale\u4E0D\u8D85precision");
    if (Object.hasOwn(c, "uomId")) uuid(c.uomId);
    if (Object.hasOwn(c, "currencyCode") && !full(/^[A-Z]{3}$/, c.currencyCode)) throw Error("\u987B\u5B8C\u6574\u5E01\u79CD\u4EE3\u7801");
  }
}
function decodePayrollReportDefinitionCandidate(commandCode, input) {
  if (typeof commandCode !== "string" || !Object.hasOwn(commands, commandCode)) throw Error("\u987B\u516D\u4E2A\u51C6\u786E\u6570\u636E\u96C6\u6216\u6A21\u677F\u547D\u4EE4");
  const n = snapshot(input), publish = commandCode.endsWith(".publish"), revise = commandCode.endsWith(".reviseDraft"), dataset = commandCode.startsWith("dataset.");
  keys(n, ["schemaVersion", "idempotencyKey", "businessDate", "reason", "payload", ...publish ? ["approvalRef"] : []], publish ? ["dependencySnapshotId"] : ["approvalRef", "dependencySnapshotId"]);
  if (n.schemaVersion !== payrollReportDefinitionNativeVersion) throw Error("\u539F\u751F\u5B9A\u4E49Schema\u7248\u672C\u4E0D\u7B26");
  text(n.idempotencyKey, 128);
  text(n.reason);
  if (typeof n.businessDate !== "string" || n.businessDate.length !== 10 || !dateOnly(n.businessDate)) throw Error("\u987B\u5B8C\u6574\u771F\u5B9E\u4E1A\u52A1\u65E5\u671F");
  for (const k of ["approvalRef", "dependencySnapshotId"]) if (Object.hasOwn(n, k)) uuid(n[k]);
  const p = n.payload;
  if (dataset) {
    keys(p, publish ? ["datasetRevision", "resolverKey", "columns", "parameterContractRevisionId", "accessPolicyRevisionId", "contentDigest"] : ["resolverKey", "columns", "parameterContractRevisionId", "accessPolicyRevisionId", "code", "name", "resolverManifestRevisionId", ...revise ? ["draft"] : []], publish ? [] : ["existingIdentity"]);
    text(p.resolverKey);
    columns(p.columns);
    uuid(p.parameterContractRevisionId);
    uuid(p.accessPolicyRevisionId);
    if (publish) {
      versioned(p.datasetRevision);
      sha(p.contentDigest);
    } else {
      uuid(p.resolverManifestRevisionId);
      text(p.code);
      text(p.name);
    }
  } else {
    keys(p, publish ? ["templateKind", "datasetRevision", "documentRevisionId", "layoutContractRevisionId", "contentDigest"] : ["templateKind", "datasetRevision", "documentRevisionId", "layoutContractRevisionId", "code", "name", ...revise ? ["draft"] : []], publish ? ["reportRevision", "labelRevision"] : ["existingIdentity"]);
    if (!["report", "label"].includes(p.templateKind)) throw Error("\u987B\u51C6\u786E\u6A21\u677F\u79CD\u7C7B");
    versioned(p.datasetRevision);
    uuid(p.documentRevisionId);
    uuid(p.layoutContractRevisionId);
    if (publish) {
      const chosen = p.templateKind === "report" ? "reportRevision" : "labelRevision", other = p.templateKind === "report" ? "labelRevision" : "reportRevision";
      if (!Object.hasOwn(p, chosen) || Object.hasOwn(p, other)) throw Error("\u6A21\u677F\u53D1\u5E03\u4E1A\u52A1\u7248\u987B\u4E0E\u79CD\u7C7B\u4E00\u81F4\u4E14\u6070\u4E00");
      versioned(p[chosen]);
      sha(p.contentDigest);
    } else {
      text(p.code);
      text(p.name);
    }
  }
  if (revise) versioned(p.draft);
  if (Object.hasOwn(p, "existingIdentity")) versioned(p.existingIdentity);
  const result = freeze({ commandCode, ...commands[commandCode], nativeRequest: n, validationScope: "native_input_shape_and_selected516_semantics_only", actualParentsResolved: false, independentApprovalVerified: false, formalDatasetIssued: false, formalTemplateIssued: false, doesNotGrantExecution: true });
  return result;
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportTables.mjs
var fields = { "payroll_adjustment": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["version", "bigint", false], ["status", "text", false], ["original_payroll_line_id", "uuid", false], ["adjustment_run_id", "uuid", false], ["amount_delta", "numeric(20,4)", false], ["reason", "text", false], ["approval_id", "uuid", true]], "payroll_component_revision": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["effective_at", "timestamptz", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["policy_revision_id", "uuid", true], ["approval_id", "uuid", true], ["evidence_revision_id", "uuid", true], ["component_code", "varchar(64)", false], ["revision_no", "bigint", false], ["previous_id", "uuid", true], ["net_effect", "varchar(16)", false], ["amount_convention", "varchar(16)", false]], "payroll_employee_statement": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["effective_at", "timestamptz", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["policy_revision_id", "uuid", true], ["approval_id", "uuid", true], ["evidence_revision_id", "uuid", true], ["run_id", "uuid", false], ["employee_id", "uuid", false], ["legal_entity_id", "uuid", false], ["currency_code", "varchar(3)", false], ["liability_period_id", "uuid", false], ["statement_mode", "varchar(16)", false], ["liability_root_id", "uuid", false], ["previous_statement_id", "uuid", true], ["baseline_statement_id", "uuid", true], ["additions_amount", "numeric(20,4)", false], ["deductions_amount", "numeric(20,4)", false], ["not_net_amount", "numeric(20,4)", false], ["net_payable_amount", "numeric(20,4)", false], ["source_schema_revision_id", "uuid", false], ["source_document_revision_id", "uuid", false], ["source_digest", "varchar(64)", false], ["statement_protocol", "varchar(32)", true], ["native_basis_id", "uuid", true]], "payroll_liability_basis": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["control_id", "uuid", false], ["liability_root_id", "uuid", false], ["employee_id", "uuid", false], ["legal_entity_id", "uuid", false], ["liability_period_id", "uuid", false], ["currency_code", "varchar(3)", false], ["trigger_statement_id", "uuid", false], ["primary_statement_id", "uuid", false], ["previous_basis_id", "uuid", true], ["liability_amount", "numeric(20,4)", false], ["source_schema_revision_id", "uuid", false], ["source_document_revision_id", "uuid", false], ["source_digest", "varchar(64)", false], ["policy_revision_id", "uuid", false], ["command_revision_id", "uuid", false], ["approval_id", "uuid", false], ["receipt_id", "uuid", false]], "payroll_liability_control": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["liability_root_id", "uuid", false], ["employee_id", "uuid", false], ["legal_entity_id", "uuid", false], ["liability_period_id", "uuid", false], ["currency_code", "varchar(3)", false], ["row_version", "bigint", false], ["current_basis_id", "uuid", false], ["last_receipt_id", "uuid", false], ["liability_namespace", "varchar(128)", false], ["liability_key", "varchar(200)", false], ["identity_schema_revision_id", "uuid", false], ["identity_document_revision_id", "uuid", false], ["identity_digest", "varchar(64)", false]], "payroll_line": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["run_id", "uuid", false], ["employee_id", "uuid", false], ["component_code", "varchar(64)", false], ["amount", "numeric(20,4)", false], ["rule_revision_id", "uuid", true], ["calculation_snapshot", "jsonb", false], ["component_revision_id", "uuid", true]], "payroll_payment_allocation": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["effective_at", "timestamptz", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["policy_revision_id", "uuid", true], ["approval_id", "uuid", true], ["evidence_revision_id", "uuid", true], ["statement_id", "uuid", false], ["employee_id", "uuid", false], ["legal_entity_id", "uuid", false], ["payment_id", "uuid", false], ["payment_valuation_id", "uuid", false], ["payroll_currency_code", "varchar(3)", false], ["payment_currency_code", "varchar(3)", false], ["payroll_amount", "numeric(20,4)", false], ["payment_amount", "numeric(20,4)", false], ["valuation_mode", "varchar(16)", false], ["fx_rate_revision_id", "uuid", true], ["conversion_schema_revision_id", "uuid", false], ["conversion_document_revision_id", "uuid", false], ["bank_statement_document_revision_id", "uuid", true], ["bank_row_key_digest", "varchar(64)", true], ["allocation_kind", "varchar(16)", false], ["original_allocation_id", "uuid", true], ["payment_evidence_kind", "varchar(32)", true], ["payment_evidence_schema_revision_id", "uuid", true], ["payment_evidence_document_revision_id", "uuid", true], ["payment_evidence_digest", "varchar(64)", true], ["bank_event_id", "uuid", true], ["source_event_key", "varchar(128)", true], ["liability_basis_id", "uuid", true], ["liability_root_id", "uuid", true], ["liability_period_id", "uuid", true], ["payment_counterparty_line_id", "uuid", false]], "payroll_run": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["period_id", "uuid", false], ["run_no", "varchar(64)", false], ["revision_no", "integer", false], ["currency_code", "varchar(3)", false], ["status", "varchar(64)", false], ["approved_by", "uuid", true], ["journal_entry_id", "uuid", true], ["legal_entity_id", "uuid", true]], "payroll_source": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["updated_at", "timestamptz", false], ["row_version", "bigint", false], ["payroll_line_id", "uuid", false], ["labor_entry_id", "uuid", true], ["attendance_entry_id", "uuid", true], ["allocated_amount", "numeric(20,4)", false], ["assignment_snapshot", "jsonb", false]], "payroll_statement_line": [["id", "uuid", false], ["tenant_id", "uuid", false], ["created_at", "timestamptz", false], ["created_by", "uuid", false], ["effective_at", "timestamptz", false], ["command_revision_id", "uuid", false], ["receipt_id", "uuid", false], ["policy_revision_id", "uuid", true], ["approval_id", "uuid", true], ["evidence_revision_id", "uuid", true], ["statement_id", "uuid", false], ["run_id", "uuid", false], ["employee_id", "uuid", false], ["payroll_line_id", "uuid", false], ["component_revision_id", "uuid", false], ["source_amount", "numeric(20,4)", false], ["net_effect", "varchar(16)", false], ["signed_net_amount", "numeric(20,4)", false]] };
var payrollReportTableNames = Object.freeze(Object.keys(fields));

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportDefinitionTables.mjs
var payrollReportDefinitionTableDescriptors = freeze({ "report_dataset_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "created_by", "type": "uuid", "nullable": false }, { "name": "version", "type": "bigint", "nullable": false }, { "name": "status", "type": "text", "nullable": false }, { "name": "code", "type": "text", "nullable": false }, { "name": "schema_json", "type": "jsonb", "nullable": false }, { "name": "parameters_json", "type": "jsonb", "nullable": false }, { "name": "owner_domain", "type": "text", "nullable": false }, { "name": "resolver_key", "type": "text", "nullable": false }, { "name": "policy_revision_id", "type": "uuid", "nullable": false }, { "name": "contract_schema_revision_id", "type": "uuid", "nullable": true }, { "name": "row_schema_revision_id", "type": "uuid", "nullable": true }, { "name": "resolver_revision_id", "type": "uuid", "nullable": true }, { "name": "source_schema_revision_id", "type": "uuid", "nullable": true }, { "name": "source_manifest_policy_revision_id", "type": "uuid", "nullable": true }, { "name": "contract_digest", "type": "varchar(64)", "nullable": true }, { "name": "grain_manifest_document_revision_id", "type": "uuid", "nullable": true }, { "name": "field_purpose_policy_revision_id", "type": "uuid", "nullable": true }, { "name": "allowed_purposes_schema_revision_id", "type": "uuid", "nullable": true }, { "name": "published_at", "type": "timestamptz", "nullable": true }, { "name": "parameter_query_revision_id", "type": "uuid", "nullable": true }], "report_definition_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "updated_at", "type": "timestamptz", "nullable": false }, { "name": "row_version", "type": "bigint", "nullable": false }, { "name": "code", "type": "varchar(64)", "nullable": false }, { "name": "revision_no", "type": "integer", "nullable": false }, { "name": "title", "type": "varchar(200)", "nullable": false }, { "name": "dataset_code", "type": "varchar(64)", "nullable": false }, { "name": "parameters_schema", "type": "jsonb", "nullable": false }, { "name": "column_schema", "type": "jsonb", "nullable": false }, { "name": "status", "type": "varchar(64)", "nullable": false }, { "name": "dataset_revision_id", "type": "uuid", "nullable": true }, { "name": "template_document_revision_id", "type": "uuid", "nullable": true }, { "name": "template_schema_revision_id", "type": "uuid", "nullable": true }, { "name": "renderer_revision_id", "type": "uuid", "nullable": true }, { "name": "binding_document_revision_id", "type": "uuid", "nullable": true }, { "name": "binding_digest", "type": "varchar(64)", "nullable": true }, { "name": "render_policy_revision_id", "type": "uuid", "nullable": true }, { "name": "locale", "type": "varchar(32)", "nullable": true }, { "name": "published_at", "type": "timestamptz", "nullable": true }], "contract_schema_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "created_by", "type": "uuid", "nullable": false }, { "name": "schema_code", "type": "varchar(200)", "nullable": false }, { "name": "schema_digest", "type": "varchar(64)", "nullable": false }, { "name": "dialect", "type": "varchar(64)", "nullable": false }, { "name": "schema_document", "type": "jsonb", "nullable": false }, { "name": "publisher_manifest_digest", "type": "varchar(64)", "nullable": false }, { "name": "validation_status", "type": "varchar(32)", "nullable": false }, { "name": "published_at", "type": "timestamptz", "nullable": false }, { "name": "lifecycle_version", "type": "bigint", "nullable": false }], "contract_query_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "created_by", "type": "uuid", "nullable": false }, { "name": "query_code", "type": "varchar(128)", "nullable": false }, { "name": "request_schema_id", "type": "uuid", "nullable": false }, { "name": "response_schema_id", "type": "uuid", "nullable": false }, { "name": "argument_schema_id", "type": "uuid", "nullable": true }, { "name": "manifest_digest", "type": "varchar(64)", "nullable": false }, { "name": "shared_allowed", "type": "boolean", "nullable": false }, { "name": "status", "type": "varchar(32)", "nullable": false }, { "name": "lifecycle_version", "type": "bigint", "nullable": false }], "product_algorithm_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "created_by", "type": "uuid", "nullable": false }, { "name": "algorithm_code", "type": "varchar(128)", "nullable": false }, { "name": "version", "type": "varchar(64)", "nullable": false }, { "name": "input_schema_id", "type": "uuid", "nullable": false }, { "name": "output_schema_id", "type": "uuid", "nullable": false }, { "name": "implementation_digest", "type": "varchar(64)", "nullable": false }, { "name": "manifest_digest", "type": "varchar(64)", "nullable": false }, { "name": "status", "type": "varchar(16)", "nullable": false }, { "name": "lifecycle_version", "type": "bigint", "nullable": false }], "access_policy_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "created_by", "type": "uuid", "nullable": false }, { "name": "version", "type": "bigint", "nullable": false }, { "name": "status", "type": "text", "nullable": false }, { "name": "code", "type": "text", "nullable": false }, { "name": "subject_role_id", "type": "uuid", "nullable": true }, { "name": "resource_kind", "type": "text", "nullable": false }, { "name": "action_code", "type": "text", "nullable": false }, { "name": "field_purpose", "type": "text", "nullable": false }, { "name": "scope_schema", "type": "jsonb", "nullable": false }, { "name": "valid_from", "type": "timestamptz", "nullable": false }, { "name": "valid_to", "type": "timestamptz", "nullable": true }, { "name": "body_schema_revision_id", "type": "uuid", "nullable": true }, { "name": "body_document_revision_id", "type": "uuid", "nullable": true }, { "name": "body_digest", "type": "varchar(64)", "nullable": true }], "document": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "updated_at", "type": "timestamptz", "nullable": false }, { "name": "row_version", "type": "bigint", "nullable": false }, { "name": "code", "type": "varchar(64)", "nullable": false }, { "name": "title", "type": "varchar(200)", "nullable": false }, { "name": "document_kind", "type": "varchar(64)", "nullable": false }, { "name": "department_id", "type": "uuid", "nullable": true }, { "name": "visibility", "type": "varchar(64)", "nullable": false }, { "name": "status", "type": "varchar(64)", "nullable": false }], "document_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "updated_at", "type": "timestamptz", "nullable": false }, { "name": "row_version", "type": "bigint", "nullable": false }, { "name": "document_id", "type": "uuid", "nullable": false }, { "name": "revision_no", "type": "integer", "nullable": false }, { "name": "object_key", "type": "text", "nullable": false }, { "name": "sha256", "type": "varchar(64)", "nullable": false }, { "name": "mime_type", "type": "varchar(64)", "nullable": false }, { "name": "byte_size", "type": "bigint", "nullable": false }, { "name": "status", "type": "varchar(64)", "nullable": false }], "business_rule_revision": [{ "name": "id", "type": "uuid", "nullable": false }, { "name": "tenant_id", "type": "uuid", "nullable": false }, { "name": "created_at", "type": "timestamptz", "nullable": false }, { "name": "updated_at", "type": "timestamptz", "nullable": false }, { "name": "row_version", "type": "bigint", "nullable": false }, { "name": "definition_id", "type": "uuid", "nullable": false }, { "name": "revision_no", "type": "integer", "nullable": false }, { "name": "engine_version", "type": "varchar(64)", "nullable": false }, { "name": "contract_snapshot", "type": "jsonb", "nullable": false }, { "name": "baseline_revision_id", "type": "uuid", "nullable": true }, { "name": "parameter_payload", "type": "jsonb", "nullable": true }, { "name": "change_reason", "type": "text", "nullable": false }, { "name": "status", "type": "varchar(64)", "nullable": false }, { "name": "validated_at", "type": "timestamptz", "nullable": true }, { "name": "approved_by", "type": "uuid", "nullable": true }, { "name": "approved_at", "type": "timestamptz", "nullable": true }, { "name": "released_at", "type": "timestamptz", "nullable": true }, { "name": "content_digest", "type": "varchar(64)", "nullable": true }, { "name": "profile_adoption_id", "type": "uuid", "nullable": true }, { "name": "simulation_adoption_id", "type": "uuid", "nullable": true }] });
var payrollReportDefinitionTableNames = freeze(Object.keys(payrollReportDefinitionTableDescriptors));
var full2 = (re, value) => typeof value === "string" && re.exec(value)?.[0] === value;
function jsonSnapshot(value, parents2 = /* @__PURE__ */ new Set()) {
  if (value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number" && Number.isFinite(value)) return value;
  if (!value || typeof value !== "object" || parents2.has(value)) throw Error("\u5B9A\u4E49\u7236\u884C\u987B\u65E0\u5FAA\u73AF\u7684JSON\u503C");
  const array = Array.isArray(value), keys3 = Reflect.ownKeys(value), descriptors = Object.getOwnPropertyDescriptors(value);
  if (!array && Object.getPrototypeOf(value) !== Object.prototype || keys3.some((key) => typeof key !== "string")) throw Error("\u5B9A\u4E49\u7236\u884C\u987B\u666E\u901AJSON\u5BF9\u8C61");
  if (array && (keys3.length !== value.length + 1 || keys3.some((key) => key !== "length" && (!/^(?:0|[1-9][0-9]*)$/.test(key) || Number(key) >= value.length)))) throw Error("\u5B9A\u4E49\u7236\u884CJSON\u6570\u7EC4\u62D2\u7EDD\u7A7A\u6D1E\u548C\u9644\u52A0\u952E");
  parents2.add(value);
  const out = array ? [] : {};
  for (const key of keys3) {
    if (array && key === "length") continue;
    const d = descriptors[key];
    if (!("value" in d) || !d.enumerable) throw Error("\u5B9A\u4E49\u7236\u884CJSON\u62D2\u7EDD\u8BBF\u95EE\u5668\u548C\u9690\u85CF\u5C5E\u6027");
    Object.defineProperty(out, key, { value: jsonSnapshot(d.value, parents2), enumerable: true, writable: true, configurable: true });
  }
  parents2.delete(value);
  return out;
}
function timestamp(value) {
  const re = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/;
  if (!full2(re, value)) return false;
  const m = re.exec(value);
  return dateOnly(m[1]) && +m[2] <= 23 && +m[3] <= 59 && +m[4] <= 59 && (m[6] === "Z" || +m[6].slice(1, 3) <= 23 && +m[6].slice(4, 6) <= 59);
}
function decodePayrollReportDefinitionRowTypes(table, input) {
  if (typeof table !== "string" || !Object.hasOwn(payrollReportDefinitionTableDescriptors, table)) throw Error("\u4EC5\u89E3\u7801\u4E5D\u4E2A\u5177\u540D\u5B9A\u4E49\u7236\u8868");
  const row = jsonSnapshot(input), cols = payrollReportDefinitionTableDescriptors[table];
  if (!row || Array.isArray(row) || Object.getPrototypeOf(row) !== Object.prototype || Object.keys(row).length !== cols.length || cols.some((c) => !Object.hasOwn(row, c.name))) throw Error("\u5B9A\u4E49\u7236\u884C\u5B8C\u6574\u5217\u96C6\u5408\u4E0D\u7B26 " + table);
  for (const { name, type, nullable } of cols) {
    const value = row[name], fail = () => {
      throw Error("\u5B9A\u4E49\u7236\u884C\u539F\u7C7B\u578B\u4E0D\u7B26 " + table + "." + name);
    };
    if (type === "jsonb") continue;
    if (value === null) {
      if (!nullable) fail();
      continue;
    }
    if (type === "uuid") {
      if (!full2(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, value)) fail();
    } else if (type === "bigint") {
      if (!full2(/^-?(?:0|[1-9][0-9]{0,18})$/, value) || value === "-0" || BigInt(value) < -9223372036854775808n || BigInt(value) > 9223372036854775807n) fail();
    } else if (type === "integer") {
      if (typeof value !== "number" || !Number.isInteger(value) || value < -2147483648 || value > 2147483647) fail();
    } else if (type === "boolean") {
      if (typeof value !== "boolean") fail();
    } else if (type === "timestamptz") {
      if (!timestamp(value)) fail();
    } else if (type === "text" || type.startsWith("varchar(")) {
      const max = /^varchar\((\d+)\)$/.exec(type);
      if (typeof value !== "string" || max && [...value].length > +max[1]) fail();
    } else fail();
  }
  return freeze(row);
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportParameterSchema.mjs
var payrollReportParameterSchemaSource = freeze({ "path": "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U24\u9010\u680F\u8F93\u51FA/reports462/contracts/parameters.schema.json", "sha256": "824eae1bee1b56b977382ba01f2cce98a43fc73a43db068418c4b6ca5aa2ad74", "pointer": "/$defs/RPT-019", "scope": "exact selected462 source node only; not Schema registry or publisher signature" });
var payrollReportParameterSchema = freeze(JSON.parse('{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"u24-report-parameters.design.462.1"},"reportCode":{"const":"RPT-019"},"asOf":{"type":"string","format":"date-time"},"knowledgeCut":{"type":"string","format":"date-time"},"timeBasis":{"enum":["occurred","posted"]},"scope":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid"},"contentSchemaRevisionId":{"type":"string","format":"uuid"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"}},"required":["id","contentSchemaRevisionId","contentDigest"]},"grainVariants":{"type":"array","items":{"enum":["component","system.statement_total"]},"minItems":1,"maxItems":2,"uniqueItems":true},"selectedColumns":{"type":"array","items":{"enum":["employeeId","payrollRevisionKey","payItem","earnedAmount","adjustmentAmount","paidAmount","currency"]},"minItems":1,"maxItems":7,"uniqueItems":true},"filterPolicy":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid"},"contentSchemaRevisionId":{"type":"string","format":"uuid"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"}},"required":["id","contentSchemaRevisionId","contentDigest"]},"aggregationPolicy":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid"},"contentSchemaRevisionId":{"type":"string","format":"uuid"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"}},"required":["id","contentSchemaRevisionId","contentDigest"]},"vocabularyManifest":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid"},"contentSchemaRevisionId":{"type":"string","format":"uuid"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"}},"required":["id","contentSchemaRevisionId","contentDigest"]},"unitCurrencyRoundingBasis":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid"},"contentSchemaRevisionId":{"type":"string","format":"uuid"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"}},"required":["id","contentSchemaRevisionId","contentDigest"]},"selectedCompanions":{"type":"array","items":{"oneOf":[{"type":"object","additionalProperties":false,"properties":{"sectionKey":{"const":"payroll_adjustment"},"selectedColumns":{"type":"array","items":{"enum":["id","original_payroll_line_id","adjustment_run_id","amount_delta","approval_id","status"]},"minItems":1,"maxItems":6,"uniqueItems":true}},"required":["sectionKey","selectedColumns"]},{"type":"object","additionalProperties":false,"properties":{"sectionKey":{"const":"payroll_source"},"selectedColumns":{"type":"array","items":{"enum":["id","payroll_line_id","labor_entry_id","attendance_entry_id","allocated_amount"]},"minItems":1,"maxItems":5,"uniqueItems":true}},"required":["sectionKey","selectedColumns"]},{"type":"object","additionalProperties":false,"properties":{"sectionKey":{"const":"statement_totals"},"selectedColumns":{"type":"array","items":{"enum":["__full_typed_section"]},"minItems":1,"maxItems":1,"uniqueItems":true}},"required":["sectionKey","selectedColumns"]}]},"maxItems":3,"uniqueItems":true}},"required":["schemaVersion","reportCode","asOf","knowledgeCut","timeBasis","scope","grainVariants","selectedColumns","filterPolicy","aggregationPolicy","vocabularyManifest","unitCurrencyRoundingBasis","selectedCompanions"]}'));

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportDefinitionDraftContent.mjs
var clone = (x) => structuredClone(x);
function json(x, parents2 = /* @__PURE__ */ new Set()) {
  if (x === null || typeof x === "string" || typeof x === "boolean" || typeof x === "number" && Number.isFinite(x)) return x;
  if (!x || typeof x !== "object" || parents2.has(x)) throw Error("\u7236\u5305\u987B\u65E0\u5FAA\u73AFJSON");
  const a = Array.isArray(x), ds = Object.getOwnPropertyDescriptors(x), ks = Reflect.ownKeys(x);
  if (!a && Object.getPrototypeOf(x) !== Object.prototype || ks.some((k) => typeof k !== "string") || a && (ks.length !== x.length + 1 || ks.some((k) => k !== "length" && (!/^(?:0|[1-9][0-9]*)$/.test(k) || Number(k) >= x.length)))) throw Error("\u7236\u5305\u987B\u51C6\u786E\u666E\u901AJSON");
  parents2.add(x);
  const o = a ? [] : {};
  for (const k of ks) {
    if (a && k === "length") continue;
    const d = ds[k];
    if (!("value" in d) || !d.enumerable) throw Error("\u7236\u5305\u62D2\u7EDD\u8BBF\u95EE\u5668\u548C\u9690\u85CF\u952E");
    Object.defineProperty(o, k, { value: json(d.value, parents2), enumerable: true, writable: true, configurable: true });
  }
  parents2.delete(x);
  return o;
}
function keys2(o, required, optional = []) {
  if (!o || Array.isArray(o) || Object.getPrototypeOf(o) !== Object.prototype || required.some((k) => !Object.hasOwn(o, k)) || Object.keys(o).some((k) => !required.includes(k) && !optional.includes(k))) throw Error("\u8349\u7A3F\u5185\u5BB9\u5B57\u6BB5\u4E0D\u7B26");
}
function sha2(v) {
  if (typeof v !== "string" || /^[0-9a-f]{64}$/.exec(v)?.[0] !== v) throw Error("\u7236\u6458\u8981\u987B\u5B8C\u6574\u89C4\u8303sha256");
}
function positive(v) {
  if (typeof v !== "string" || /^[1-9][0-9]{0,18}$/.exec(v)?.[0] !== v || BigInt(v) > 9223372036854775807n) throw Error("\u771F\u5B9E\u6B63BIGINT\u7248\u672C\u5B57\u7B26\u4E32\u5FC5\u9700");
}
function checkPayrollReportDefinitionRowContent(table, input) {
  const r = decodePayrollReportDefinitionRowTypes(table, input), need = (yes, label) => {
    if (!yes) throw Error(table + "\u5185\u5BB9\u7EA6\u675F\u4E0D\u7B26\uFF1A" + label);
  }, member = (value, list) => list.includes(value), object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  if (table === "document") {
    positive(r.row_version);
    need(member(r.document_kind, ["drawing", "spec", "sop", "contract", "hr", "other"]), "document_kind");
    need(member(r.visibility, ["restricted", "internal"]), "visibility");
    need(member(r.status, ["draft", "published", "retired"]), "status");
  }
  if (table === "document_revision" || table === "report_definition_revision") {
    positive(r.row_version);
    need(r.revision_no > 0, "revision_no");
    need(member(r.status, table === "document_revision" ? ["draft", "reviewing", "approved", "published", "retired"] : ["draft", "published", "retired"]), "status");
    if (table === "report_definition_revision" && r.binding_digest !== null) sha2(r.binding_digest);
  }
  if (table === "business_rule_revision") {
    positive(r.row_version);
    need(r.revision_no > 0, "revision_no");
    need(member(r.status, ["draft", "validated", "approved", "released", "retired"]), "status");
    need(r.status === "draft" || r.validated_at !== null, "validated_at");
    need(member(r.status, ["draft", "validated"]) || r.approved_by !== null && r.approved_at !== null && r.content_digest !== null, "approval_fields");
    need(member(r.status, ["draft", "validated", "approved"]) || r.released_at !== null, "released_at");
  }
  if (table === "access_policy_revision") {
    positive(r.version);
    need(r.valid_to === null || mixedFactMicroseconds(r.valid_from) < mixedFactMicroseconds(r.valid_to), "\u534A\u5F00\u6709\u6548\u7A97");
    const count = [r.body_schema_revision_id, r.body_document_revision_id, r.body_digest].filter((v) => v !== null).length;
    need(count === 0 || count === 3, "\u5B8C\u6574\u7B56\u7565\u6B63\u6587\u4E09\u5143\u7EC4");
  }
  if (table === "report_dataset_revision") {
    positive(r.version);
    if (r.contract_digest !== null) sha2(r.contract_digest);
  }
  if (table === "contract_schema_revision") {
    need(r.dialect === "json-schema-2020-12", "dialect");
    need(member(r.validation_status, ["validated", "revoked"]), "validation_status");
    sha2(r.schema_digest);
    need(object(r.schema_document), "schema_document\u5BF9\u8C61");
    sha2(r.publisher_manifest_digest);
    positive(r.lifecycle_version);
  }
  if (table === "contract_query_revision") {
    need(!r.shared_allowed || r.argument_schema_id !== null, "\u5171\u4EAB\u4E13\u7528\u53C2\u6570");
    need(member(r.status, ["active", "retired", "revoked"]), "status");
    sha2(r.manifest_digest);
    positive(r.lifecycle_version);
  }
  if (table === "product_algorithm_revision") {
    need(member(r.status, ["validated", "revoked"]), "status");
    positive(r.lifecycle_version);
  }
  return r;
}
var profile = "PAYROLL-REPORT-DEFINITION-DRAFT-CONTENT-LOCAL161.1";
var physicalLinks = freeze({ "document": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "code"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "department_id"], "target": "department", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "department_id"] }, "document_revision": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "document_id", "revision_no"], ["tenant_id", "id", "sha256"], ["tenant_id", "id", "sha256", "byte_size"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "document_id"], "target": "document", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "document_id"] }, "report_definition_revision": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "code", "revision_no"], ["tenant_id", "dataset_revision_id", "id"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "dataset_revision_id"], "target": "report_dataset_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "template_document_revision_id"], "target": "document_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "template_schema_revision_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "renderer_revision_id"], "target": "product_algorithm_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "binding_document_revision_id"], "target": "document_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "render_policy_revision_id"], "target": "business_rule_revision", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "dataset_revision_id", "template_document_revision_id", "template_schema_revision_id", "renderer_revision_id", "binding_document_revision_id", "render_policy_revision_id"] }, "business_rule_revision": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "definition_id", "revision_no"], ["tenant_id", "definition_id", "id"], ["tenant_id", "definition_id", "profile_adoption_id", "id"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "definition_id"], "target": "business_rule_definition", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "baseline_revision_id"], "target": "business_rule_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "approved_by"], "target": "user_account", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "definition_id", "profile_adoption_id"], "target": "rule_definition_profile_adoption", "targetColumns": ["tenant_id", "definition_id", "id"] }, { "columns": ["tenant_id", "simulation_adoption_id"], "target": "rule_definition_simulation_adoption", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "definition_id", "simulation_adoption_id"], "target": "rule_definition_simulation_adoption", "targetColumns": ["tenant_id", "definition_id", "id"] }], "uuidColumns": ["id", "tenant_id", "definition_id", "baseline_revision_id", "approved_by", "profile_adoption_id", "simulation_adoption_id"] }, "access_policy_revision": { "unique": [["id"], ["tenant_id", "id"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "created_by"], "target": "user_account", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "subject_role_id"], "target": "role", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "body_schema_revision_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "body_document_revision_id", "body_digest"], "target": "document_revision", "targetColumns": ["tenant_id", "id", "sha256"] }], "uuidColumns": ["id", "tenant_id", "created_by", "subject_role_id", "body_schema_revision_id", "body_document_revision_id"] }, "report_dataset_revision": { "unique": [["id"], ["tenant_id", "id"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "created_by"], "target": "user_account", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "policy_revision_id"], "target": "access_policy_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "contract_schema_revision_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "row_schema_revision_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "resolver_revision_id"], "target": "product_algorithm_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "source_schema_revision_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "source_manifest_policy_revision_id"], "target": "business_rule_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "grain_manifest_document_revision_id"], "target": "document_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "field_purpose_policy_revision_id"], "target": "access_policy_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "allowed_purposes_schema_revision_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "parameter_query_revision_id"], "target": "contract_query_revision", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "created_by", "policy_revision_id", "contract_schema_revision_id", "row_schema_revision_id", "resolver_revision_id", "source_schema_revision_id", "source_manifest_policy_revision_id", "grain_manifest_document_revision_id", "field_purpose_policy_revision_id", "allowed_purposes_schema_revision_id", "parameter_query_revision_id"] }, "contract_schema_revision": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "schema_code", "schema_digest"], ["tenant_id", "id", "schema_code", "schema_digest"], ["tenant_id", "id", "schema_digest"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "created_by"], "target": "user_account", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "created_by"] }, "contract_query_revision": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "query_code", "manifest_digest"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "created_by"], "target": "user_account", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "request_schema_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "response_schema_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "argument_schema_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "created_by", "request_schema_id", "response_schema_id", "argument_schema_id"] }, "product_algorithm_revision": { "unique": [["id"], ["tenant_id", "id"], ["tenant_id", "algorithm_code", "version"], ["tenant_id", "input_schema_id", "id"], ["tenant_id", "output_schema_id", "id"], ["tenant_id", "input_schema_id", "output_schema_id", "id"]], "fk": [{ "columns": ["tenant_id"], "target": "tenant", "targetColumns": ["id"] }, { "columns": ["tenant_id", "created_by"], "target": "user_account", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "input_schema_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }, { "columns": ["tenant_id", "output_schema_id"], "target": "contract_schema_revision", "targetColumns": ["tenant_id", "id"] }], "uuidColumns": ["id", "tenant_id", "created_by", "input_schema_id", "output_schema_id"] } });
var idKey = (id) => {
  if (typeof id !== "string") throw Error("\u987B\u51C6\u786EUUID\u7236\u8EAB\u4EFD");
  return id.toLowerCase();
};
var sameId = (a, b) => typeof a === "string" && typeof b === "string" && idKey(a) === idKey(b);
function suppliedLinks(maps) {
  const frontier = [];
  for (const [name, meta] of Object.entries(physicalLinks)) {
    const rows = [...maps[name].values()], tuple = (row, cols) => canonical(cols.map((k) => meta.uuidColumns.includes(k) && row[k] !== null ? idKey(row[k]) : row[k]));
    for (const cols of meta.unique) {
      const seen = /* @__PURE__ */ new Set();
      for (const row of rows) {
        if (cols.some((k2) => row[k2] === null)) continue;
        const k = tuple(row, cols);
        if (seen.has(k)) throw Error("\u63D0\u4F9B\u7236\u96C6\u5408\u7684\u771F\u5B9E\u552F\u4E00\u5143\u7EC4\u91CD\u590D " + name);
        seen.add(k);
      }
    }
    for (const row of rows) for (const fk of meta.fk) {
      if (fk.columns.some((k) => row[k] === null)) continue;
      const values = fk.columns.map((k) => row[k]);
      if (!maps[fk.target]) {
        frontier.push({ fromTable: name, fromId: row.id, targetTable: fk.target, columns: fk.columns, targetColumns: fk.targetColumns, values });
        continue;
      }
      const targetMeta = physicalLinks[fk.target], matches = [...maps[fk.target].values()].filter((t) => fk.targetColumns.every((k, i) => targetMeta.uuidColumns.includes(k) ? sameId(t[k], values[i]) : t[k] === values[i]));
      if (matches.length !== 1) throw Error("\u63D0\u4F9B\u7236\u96C6\u5408\u7684\u5B8C\u6574typed\u5916\u952E\u4E0D\u7B26 " + name + "\u2192" + fk.target);
    }
  }
  return freeze(frontier);
}
function parents(input, tenant) {
  keys2(input, ["tables", "documents"]);
  keys2(input.tables, payrollReportDefinitionTableNames);
  const maps = {};
  for (const name of payrollReportDefinitionTableNames) {
    const rows = input.tables[name];
    if (!Array.isArray(rows)) throw Error("\u987B\u5177\u540D\u5B8C\u6574\u7236\u884C\u6570\u7EC4");
    const map = /* @__PURE__ */ new Map();
    for (const raw of rows) {
      const row2 = checkPayrollReportDefinitionRowContent(name, raw);
      if (!sameId(row2.tenant_id, tenant) || map.has(idKey(row2.id))) throw Error("\u7236\u884C\u79DF\u6237\u4E0D\u7B26\u6216\u5B9E\u9645id\u91CD\u590D");
      map.set(idKey(row2.id), row2);
    }
    maps[name] = map;
  }
  if (!Array.isArray(input.documents)) throw Error("\u6587\u6863\u6B63\u6587\u987B\u663E\u5F0F\u96C6\u5408");
  const docs = /* @__PURE__ */ new Map();
  for (const doc of input.documents) {
    keys2(doc, ["documentRevisionId", "body"]);
    if (docs.has(idKey(doc.documentRevisionId))) throw Error("\u6B63\u6587\u540Cid\u91CD\u590D");
    docs.set(idKey(doc.documentRevisionId), doc.body);
  }
  const row = (table, id) => {
    const r = maps[table]?.get(idKey(id));
    if (!r) throw Error("\u7F3A\u5C11\u51C6\u786Etyped\u7236 " + table);
    return r;
  };
  const document = async (id) => {
    const r = row("document_revision", id), head = row("document", r.document_id);
    if (!docs.has(idKey(id))) throw Error("\u7F3A\u5B9E\u9645\u6587\u6863\u5168\u6587");
    if (r.mime_type !== "application/json") throw Error("LOCAL manifest\u987B\u51C6\u786EJSON\u5B57\u8282\u7C7B\u578B");
    const body = docs.get(idKey(id)), bytes = new TextEncoder().encode(canonical(body));
    const hash = await digest(body);
    if (hash !== r.sha256 || String(bytes.length) !== r.byte_size) throw Error("\u6587\u6863\u5B8C\u6574\u5B57\u8282\u6458\u8981\u6216byte_size\u4E0D\u7B26");
    return { row: r, head, body, reference: { documentRevisionId: id, digest: hash } };
  };
  const schema = async (id) => {
    const r = row("contract_schema_revision", id);
    if (r.validation_status !== "validated" || r.dialect !== "json-schema-2020-12" || !r.schema_document || Array.isArray(r.schema_document) || typeof r.schema_document !== "object" || await digest(r.schema_document) !== r.schema_digest) throw Error("Schema\u65B9\u8A00\u3001\u5BF9\u8C61\u5168\u6587\u6216\u6458\u8981\u4E0D\u7B26");
    positive(r.lifecycle_version);
    sha2(r.publisher_manifest_digest);
    return r;
  };
  const algorithm = (id, inputId, outputId) => {
    const r = row("product_algorithm_revision", id);
    positive(r.lifecycle_version);
    sha2(r.implementation_digest);
    sha2(r.manifest_digest);
    if (r.status !== "validated" || !sameId(r.input_schema_id, inputId) || !sameId(r.output_schema_id, outputId)) throw Error("\u7B97\u6CD5\u8F93\u5165\u8F93\u51FA\u5B9E\u9645Schema\u7236\u4E0D\u5339\u914D");
    return r;
  };
  const policyContent = async (r) => {
    if (r.body_document_revision_id === null) return { kind: "legacy_body_unavailable" };
    const s = await schema(r.body_schema_revision_id), d = await document(r.body_document_revision_id);
    if (d.row.sha256 !== r.body_digest) throw Error("\u7B56\u7565\u5B9E\u9645\u6B63\u6587\u4E09\u5143\u7EC4\u6458\u8981\u4E0D\u5339\u914D");
    return { kind: "body_present_semantics_unverified", schema: { id: s.id, digest: s.schema_digest }, document: d.reference };
  };
  const externalFKFrontier = suppliedLinks(maps);
  return { maps, row, document, schema, algorithm, policyContent, externalFKFrontier };
}
function identity(input) {
  keys2(input, ["id", "tenantId", "createdAt", "createdBy", "version"]);
  positive(input.version);
  return { id: input.id, tenant_id: input.tenantId, created_at: input.createdAt, created_by: input.createdBy, version: input.version };
}
var withheld = () => ({ contentOnly: true, privateWriterCommitted: false, parentContentOnly: true, allForeignKeysQualified: false, publisherManifestVerified: false, fieldPolicySemanticsVerified: false, independentApprovalVerified: false, formalDatasetIssued: false, formalTemplateIssued: false, doesNotGrantExecution: true });
async function projectPayrollDatasetDraftContent(input) {
  const c = freeze(json(input));
  keys2(c, ["nativeRequest", "identity", "parents"]);
  const b = decodePayrollReportDefinitionCandidate("dataset.createDraft", c.nativeRequest).nativeRequest, p = b.payload, i = identity(c.identity), a = parents(c.parents, i.tenant_id);
  if (Object.hasOwn(p, "existingIdentity")) throw Error("\u672C\u5185\u5BB9\u6295\u5F71\u4E0D\u4EE3\u5DF2\u6709\u8EAB\u4EFD\u7684\u5F53\u524D\u7248\u672C\u4E0E\u7F16\u8F91\u4E8B\u52A1\uFF1B\u987B\u63A5\u539F\u79C1\u6709writer");
  const manifest = await a.document(p.resolverManifestRevisionId), m = manifest.body;
  const modern = m.profileCode === "PAYROLL-REPORT-RESOLVER-MANIFEST-MODERN-CANDIDATE-LOCAL161.1";
  keys2(m, ["profileCode", "resolverKey", "parameterSchemaRevisionId", "parameterQueryRevisionId", "contractSchemaRevisionId", "rowSchemaRevisionId", "sourceSchemaRevisionId", "resolverAlgorithmRevisionId", "sourceManifestPolicyRevisionId", "grainManifestDocumentRevisionId", "fieldPurposePolicyRevisionId", "allowedPurposesSchemaRevisionId", "columns", ...modern ? ["parameterQueryManifestDocumentRevisionId"] : []]);
  if (!modern && m.profileCode !== "PAYROLL-REPORT-RESOLVER-MANIFEST-LOCAL161.1" || m.resolverKey !== p.resolverKey || !sameId(m.parameterSchemaRevisionId, p.parameterContractRevisionId) || canonical(m.columns) !== canonical(p.columns)) throw Error("\u5F53\u524D\u8F93\u5165\u4E0E\u5177\u540DLOCAL resolver\u5B8C\u6574manifest\u4E0D\u5339\u914D");
  const parameter = await a.schema(m.parameterSchemaRevisionId), contract = await a.schema(m.contractSchemaRevisionId), rowSchema = await a.schema(m.rowSchemaRevisionId), source = await a.schema(m.sourceSchemaRevisionId), purposes = await a.schema(m.allowedPurposesSchemaRevisionId), query = a.row("contract_query_revision", m.parameterQueryRevisionId);
  positive(query.lifecycle_version);
  sha2(query.manifest_digest);
  let modernQuery = null;
  if (modern) {
    if (query.status !== "active" || query.argument_schema_id === null || !sameId(query.argument_schema_id, parameter.id) || sameId(query.request_schema_id, parameter.id) || sameId(query.response_schema_id, parameter.id)) throw Error("\u73B0\u4EE3\u58F0\u660E\u67E5\u8BE2\u987B\u72EC\u7ACBrequest/response\u53CA\u51C6\u786Eargument Schema");
    if (canonical(parameter.schema_document) !== canonical(payrollReportParameterSchema)) throw Error("\u73B0\u4EE3\u53C2\u6570Schema\u987B\u51C6\u786E\u6240\u9009RPT019\u5B8C\u6574\u5341\u4E09\u5B57\u6BB5\u539F\u8282\u70B9");
    const request = await a.schema(query.request_schema_id), response = await a.schema(query.response_schema_id), document = await a.document(m.parameterQueryManifestDocumentRevisionId), body = document.body;
    keys2(body, ["profileCode", "queryCode", "requestSchema", "responseSchema", "argumentSchema"]);
    for (const [key, s] of [["requestSchema", request], ["responseSchema", response], ["argumentSchema", parameter]]) {
      keys2(body[key], ["id", "digest"]);
      if (!sameId(body[key].id, s.id) || body[key].digest !== s.schema_digest) throw Error("\u73B0\u4EE3\u58F0\u660E\u67E5\u8BE2\u5B8C\u6574\u4E09\u89D2\u8272Schema\u5F15\u7528\u4E0D\u7B26");
    }
    if (body.profileCode !== "PAYROLL-REPORT-PARAMETER-QUERY-MANIFEST-CANDIDATE-LOCAL161.1" || body.queryCode !== query.query_code || document.row.sha256 !== query.manifest_digest) throw Error("\u73B0\u4EE3\u58F0\u660E\u67E5\u8BE2\u987B\u5339\u914D\u5B9E\u9645\u5B8C\u6574manifest\u53CA\u6458\u8981");
    modernQuery = { queryRow: query, manifest: document.reference, requestSchema: { id: request.id, digest: request.schema_digest }, responseSchema: { id: response.id, digest: response.schema_digest }, argumentSchema: { id: parameter.id, digest: parameter.schema_digest } };
  } else {
    if (query.status !== "active" || !sameId(query.request_schema_id, parameter.id)) throw Error("LOCAL\u53C2\u6570\u67E5\u8BE2\u5B9E\u9645request Schema\u7236\u4E0D\u5339\u914D");
    await a.schema(query.response_schema_id);
    if (query.argument_schema_id !== null) await a.schema(query.argument_schema_id);
    if (query.shared_allowed && query.argument_schema_id === null) throw Error("\u5171\u4EAB\u67E5\u8BE2\u7F3A\u5B9E\u9645\u4E13\u7528\u53C2\u6570\u7ED3\u6784");
  }
  const algorithm = a.algorithm(m.resolverAlgorithmRevisionId, source.id, rowSchema.id), policy = a.row("access_policy_revision", p.accessPolicyRevisionId), fieldPolicy = a.row("access_policy_revision", m.fieldPurposePolicyRevisionId), sourcePolicy = a.row("business_rule_revision", m.sourceManifestPolicyRevisionId), grain = await a.document(m.grainManifestDocumentRevisionId);
  positive(policy.version);
  positive(fieldPolicy.version);
  positive(sourcePolicy.row_version);
  const policyBody = await a.policyContent(policy), fieldPolicyBody = await a.policyContent(fieldPolicy);
  const contractBody = { profileCode: "PAYROLL-REPORT-DATASET-CONTRACT-CANDIDATE-LOCAL161.1", code: p.code, columns: p.columns, parameterSchema: { id: parameter.id, digest: parameter.schema_digest }, parameterQuery: { id: query.id, manifestDigest: query.manifest_digest }, contractSchema: { id: contract.id, digest: contract.schema_digest }, rowSchema: { id: rowSchema.id, digest: rowSchema.schema_digest }, sourceSchema: { id: source.id, digest: source.schema_digest }, resolver: { id: algorithm.id, implementationDigest: algorithm.implementation_digest, manifestDigest: algorithm.manifest_digest }, manifest: manifest.reference, sourcePolicyRevisionId: sourcePolicy.id, grain: grain.reference, accessPolicy: { id: policy.id, body: policyBody }, fieldPurposePolicy: { id: fieldPolicy.id, body: fieldPolicyBody }, allowedPurposes: { id: purposes.id, digest: purposes.schema_digest } };
  if (modern) {
    contractBody.profileCode = "PAYROLL-REPORT-DATASET-CONTRACT-MODERN-CANDIDATE-LOCAL161.1";
    Object.assign(contractBody.parameterSchema, { source: payrollReportParameterSchemaSource });
    Object.assign(contractBody.parameterQuery, modernQuery);
    contractBody.accessPolicy.row = policy;
    contractBody.fieldPurposePolicy.row = fieldPolicy;
    contractBody.sourcePolicyRow = sourcePolicy;
  }
  const row = checkPayrollReportDefinitionRowContent("report_dataset_revision", { ...i, status: "draft", code: p.code, schema_json: { profileCode: "PAYROLL-REPORT-DATASET-COLUMNS-CANDIDATE-LOCAL161.1", columns: clone(p.columns) }, parameters_json: clone(parameter.schema_document), owner_domain: "payroll", resolver_key: p.resolverKey, policy_revision_id: policy.id, contract_schema_revision_id: contract.id, row_schema_revision_id: rowSchema.id, resolver_revision_id: algorithm.id, source_schema_revision_id: source.id, source_manifest_policy_revision_id: sourcePolicy.id, contract_digest: await digest(contractBody), grain_manifest_document_revision_id: grain.row.id, field_purpose_policy_revision_id: fieldPolicy.id, allowed_purposes_schema_revision_id: purposes.id, published_at: null, parameter_query_revision_id: query.id });
  return freeze({ profileCode: profile, kind: "dataset_draft_content", row, contractBody, manifestReference: manifest.reference, externalFKFrontier: a.externalFKFrontier, ...modern ? { parameterQueryRoleBinding: "declared_modern_argument_schema", actualParameterQueryIssued: false, queryRequestResponseSemanticsVerified: false, localRoleDistinctnessOnly: true } : {}, qualificationGaps: [...modern ? ["modern_query_request_response_not_selected_or_qualified"] : [], "publisher_and_runtime_registry_not_verified", "private_draft_writer_not_committed", "field_policy_semantics_not_verified", ...policy.body_document_revision_id === null || fieldPolicy.body_document_revision_id === null ? ["modern_field_policy_body_unavailable"] : [], ...sourcePolicy.status !== "released" ? ["source_manifest_policy_not_released"] : []], unverifiedExternalParentExamples: ["tenant", "user_account", "business_rule_definition", "rule_definition_profile_adoption", "rule_definition_simulation_adoption"], ...withheld() });
}
function contractIdentityMeaning(input) {
  const b = clone(input), paths = ["parameterSchema.id", "parameterQuery.id", "contractSchema.id", "rowSchema.id", "sourceSchema.id", "resolver.id", "manifest.documentRevisionId", "sourcePolicyRevisionId", "grain.documentRevisionId", "accessPolicy.id", "accessPolicy.body.schema.id", "accessPolicy.body.document.documentRevisionId", "fieldPurposePolicy.id", "fieldPurposePolicy.body.schema.id", "fieldPurposePolicy.body.document.documentRevisionId", "allowedPurposes.id"];
  for (const [base, table] of [["parameterQuery.queryRow", "contract_query_revision"], ["accessPolicy.row", "access_policy_revision"], ["fieldPurposePolicy.row", "access_policy_revision"], ["sourcePolicyRow", "business_rule_revision"]]) for (const field of physicalLinks[table].uuidColumns) paths.push(base + "." + field);
  for (const path of ["parameterQuery.requestSchema.id", "parameterQuery.responseSchema.id", "parameterQuery.argumentSchema.id", "parameterQuery.manifest.documentRevisionId"]) paths.push(path);
  for (const path of paths) {
    const parts = path.split(".");
    let o = b;
    for (const k2 of parts.slice(0, -1)) o = o?.[k2];
    const k = parts.at(-1);
    if (o && typeof o[k] === "string") o[k] = idKey(o[k]);
  }
  return b;
}
async function projectPayrollTemplateDraftContent(input) {
  const c = freeze(json(input));
  keys2(c, ["nativeRequest", "identity", "parents", "templateRevisionNo", "datasetContractBody"]);
  if (!Number.isInteger(c.templateRevisionNo) || c.templateRevisionNo < 1 || c.templateRevisionNo > 2147483647) throw Error("\u987B\u5B9E\u9645\u5019\u9009\u6A21\u677F\u4E1A\u52A1\u4FEE\u8BA2\u5E8F\u53F7\uFF0C\u4E0D\u80FD\u4EE5row_version\u66FF\u4EE3");
  const b = decodePayrollReportDefinitionCandidate("template.createDraft", c.nativeRequest).nativeRequest, p = b.payload, i = identity(c.identity), a = parents(c.parents, i.tenant_id);
  if (Object.hasOwn(p, "existingIdentity")) throw Error("\u672C\u5185\u5BB9\u6295\u5F71\u4E0D\u4EE3\u5DF2\u6709\u8EAB\u4EFD\u7684\u5F53\u524D\u7248\u672C\u4E0E\u7F16\u8F91\u4E8B\u52A1\uFF1B\u987B\u63A5\u539F\u79C1\u6709writer");
  if (p.templateKind !== "report") throw Error("\u5DE5\u8D44\u6838\u5BF9\u672C\u5305\u4EC5report\uFF1Blabel\u539F\u5408\u540C\u5206\u652F\u4E0D\u4EE5\u672C\u6295\u5F71\u5192\u5B8C\u6210");
  const dataset = a.row("report_dataset_revision", p.datasetRevision.id);
  positive(dataset.version);
  sha2(dataset.contract_digest);
  for (const k of ["contract_schema_revision_id", "row_schema_revision_id", "resolver_revision_id", "source_schema_revision_id", "source_manifest_policy_revision_id", "grain_manifest_document_revision_id", "field_purpose_policy_revision_id", "allowed_purposes_schema_revision_id", "parameter_query_revision_id"]) if (dataset[k] === null) throw Error("\u73B0\u4EE3Dataset\u7236\u672A\u9F50\uFF1B\u5386\u53F2nullable\u4E0D\u8865\u9020");
  if (dataset.version !== p.datasetRevision.expectedVersion) throw Error("\u6A21\u677F\u56FA\u5B9ADataset\u5B9E\u9645\u7248\u672C\u4E0D\u7B26");
  if (await digest(c.datasetContractBody) !== dataset.contract_digest) throw Error("Dataset\u539F\u5408\u540C\u5168\u6587\u4E0E\u56FA\u5B9A\u6458\u8981\u4E0D\u7B26");
  const original = c.datasetContractBody;
  if (!["PAYROLL-REPORT-DATASET-CONTRACT-CANDIDATE-LOCAL161.1", "PAYROLL-REPORT-DATASET-CONTRACT-MODERN-CANDIDATE-LOCAL161.1"].includes(original?.profileCode)) throw Error("\u987B\u5B8C\u6574\u539FLOCAL Dataset\u5408\u540C\u5185\u5BB9\uFF0C\u4E0D\u80FD\u53EA\u7ED9UUID\u6216\u6458\u8981");
  const rebuilt = await projectPayrollDatasetDraftContent({ nativeRequest: { schemaVersion: b.schemaVersion, idempotencyKey: "LOCAL-content-parent-recheck-only", businessDate: b.businessDate, reason: "Recheck supplied Dataset original contract content", payload: { resolverKey: dataset.resolver_key, columns: dataset.schema_json?.columns, parameterContractRevisionId: original.parameterSchema?.id, accessPolicyRevisionId: dataset.policy_revision_id, code: dataset.code, name: dataset.code, resolverManifestRevisionId: original.manifest?.documentRevisionId } }, identity: { id: dataset.id, tenantId: dataset.tenant_id, createdAt: dataset.created_at, createdBy: dataset.created_by, version: dataset.version }, parents: c.parents });
  if (canonical(contractIdentityMeaning(rebuilt.contractBody)) !== canonical(contractIdentityMeaning(original)) || payrollReportDefinitionTableDescriptors.report_dataset_revision.some(({ name: k, type }) => !["status", "published_at", "contract_digest"].includes(k) && (type === "uuid" ? dataset[k] === null || rebuilt.row[k] === null ? dataset[k] !== rebuilt.row[k] : !sameId(dataset[k], rebuilt.row[k]) : canonical(dataset[k]) !== canonical(rebuilt.row[k])))) throw Error("Dataset\u539F\u5408\u540C\u3001manifest\u4E0E\u5B8C\u6574\u56FA\u5B9A\u884C\u5185\u5BB9\u4E0D\u4E00\u81F4");
  const layout = await a.document(p.layoutContractRevisionId), l = layout.body;
  keys2(l, ["profileCode", "templateSchemaRevisionId", "rendererAlgorithmRevisionId", "rendererInputSchemaRevisionId", "rendererOutputSchemaRevisionId", "bindingDocumentRevisionId", "renderPolicyRevisionId", "locale", "datasetRevisionId", "datasetContractDigest", "displayColumns"]);
  if (l.profileCode !== "PAYROLL-REPORT-LAYOUT-MANIFEST-LOCAL161.1" || !sameId(l.datasetRevisionId, dataset.id) || l.datasetContractDigest !== dataset.contract_digest || !Array.isArray(l.displayColumns) || !l.displayColumns.length || new Set(l.displayColumns).size !== l.displayColumns.length) throw Error("\u5E03\u5C40\u987B\u56FA\u5B9A\u540CDataset\u53CA\u5B8C\u6574\u975E\u91CD\u590D\u663E\u793A\u7ED1\u5B9A");
  const file = await a.document(p.documentRevisionId), schema = await a.schema(l.templateSchemaRevisionId);
  await a.schema(l.rendererInputSchemaRevisionId);
  await a.schema(l.rendererOutputSchemaRevisionId);
  const renderer = a.algorithm(l.rendererAlgorithmRevisionId, l.rendererInputSchemaRevisionId, l.rendererOutputSchemaRevisionId), binding = await a.document(l.bindingDocumentRevisionId), renderPolicy = a.row("business_rule_revision", l.renderPolicyRevisionId);
  keys2(file.body, ["profileCode", "reportCode", "title", "displayColumns"]);
  if (file.body.profileCode !== "PAYROLL-REPORT-TEMPLATE-CONTENT-LOCAL161.1" || file.body.reportCode !== "RPT-019" || typeof file.body.title !== "string" || canonical(file.body.displayColumns) !== canonical(l.displayColumns)) throw Error("\u6A21\u677F\u6587\u4EF6\u987B\u672C\u57DF\u5B8C\u6574\u5177\u540D\u58F0\u660E\u5185\u5BB9\uFF0C\u7981\u6B62\u811A\u672C\u3001SQL\u6216\u5916\u94FE\u5B57\u6BB5");
  const available = dataset.schema_json?.columns;
  if (!Array.isArray(available) || l.displayColumns.some((k) => typeof k !== "string" || !available.some((c2) => c2.name === k))) throw Error("\u6A21\u677F\u663E\u793A\u5217\u987B\u6765\u81EA\u672CDataset\uFF0C\u4E0D\u80FD\u589E\u52A0\u5B57\u6BB5");
  keys2(binding.body, ["profileCode", "datasetRevisionId", "datasetContractDigest", "templateDocumentRevisionId", "displayColumns"]);
  if (binding.body.profileCode !== "PAYROLL-REPORT-TEMPLATE-BINDING-LOCAL161.1" || !sameId(binding.body.datasetRevisionId, dataset.id) || binding.body.datasetContractDigest !== dataset.contract_digest || !sameId(binding.body.templateDocumentRevisionId, file.row.id) || canonical(binding.body.displayColumns) !== canonical(l.displayColumns)) throw Error("\u6A21\u677F\u5B9E\u9645\u6587\u4EF6/\u663E\u793A\u7ED1\u5B9A\u4E0EDataset\u4E0D\u4E00\u81F4");
  positive(renderPolicy.row_version);
  const row = checkPayrollReportDefinitionRowContent("report_definition_revision", { id: i.id, tenant_id: i.tenant_id, created_at: i.created_at, updated_at: i.created_at, row_version: i.version, code: p.code, revision_no: c.templateRevisionNo, title: p.name, dataset_code: dataset.code, parameters_schema: clone(dataset.parameters_json), column_schema: { profileCode: "PAYROLL-REPORT-TEMPLATE-COLUMNS-CANDIDATE-LOCAL161.1", displayColumns: clone(l.displayColumns) }, status: "draft", dataset_revision_id: dataset.id, template_document_revision_id: file.row.id, template_schema_revision_id: schema.id, renderer_revision_id: renderer.id, binding_document_revision_id: binding.row.id, binding_digest: binding.row.sha256, render_policy_revision_id: renderPolicy.id, locale: l.locale, published_at: null });
  return freeze({ profileCode: profile, kind: "template_draft_content", row, layoutReference: layout.reference, externalFKFrontier: a.externalFKFrontier, templateReference: file.reference, bindingReference: binding.reference, suppliedDatasetStatus: dataset.status, datasetPublicationVerified: false, templateSchemaBodyNotApplied: true, qualificationGaps: ["publisher_and_runtime_registry_not_verified", "private_draft_writer_not_committed", "field_policy_semantics_not_verified", "template_schema_and_renderer_execution_not_verified", "dataset_publication_not_verified", ...dataset.status !== "published" ? ["dataset_not_published"] : [], ...renderPolicy.status !== "released" ? ["render_policy_not_released"] : []], renderedBytesProduced: false, ...withheld() });
}

// docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportDefinitionCandidateCase.mjs
var sources = /* @__PURE__ */ new WeakMap();
var sourceFrames = /* @__PURE__ */ new WeakMap();
var cases = /* @__PURE__ */ new WeakMap();
var caseFrames = /* @__PURE__ */ new WeakMap();
var flags = Object.freeze({ formalCommandSubmitted: false, registeredDraftKindProduced: false, nativeRegistryQualified: false, formalDatasetIssued: false, formalTemplateIssued: false });
var uid = () => crypto.randomUUID();
function json2(x, seen = /* @__PURE__ */ new Set()) {
  if (x === null || typeof x === "string" || typeof x === "boolean" || typeof x === "number" && Number.isFinite(x)) return x;
  if (!x || typeof x !== "object" || seen.has(x)) throw Error("\u5019\u9009\u987B\u65E0\u5FAA\u73AF\u666E\u901AJSON");
  const a = Array.isArray(x), ks = Reflect.ownKeys(x), ds = Object.getOwnPropertyDescriptors(x);
  if (!a && Object.getPrototypeOf(x) !== Object.prototype || ks.some((k) => typeof k !== "string") || a && (ks.length !== x.length + 1 || ks.some((k) => k !== "length" && (!/^(?:0|[1-9][0-9]*)$/.test(k) || Number(k) >= x.length)))) throw Error("\u5019\u9009JSON\u5F62\u72B6\u4E0D\u7B26");
  seen.add(x);
  const out = a ? [] : {};
  for (const k of ks) {
    if (a && k === "length") continue;
    const d = ds[k];
    if (!("value" in d) || !d.enumerable) throw Error("\u5019\u9009\u62D2\u8BBF\u95EE\u5668/\u9690\u85CF\u5B57\u6BB5");
    Object.defineProperty(out, k, { value: json2(d.value, seen), enumerable: true, writable: true, configurable: true });
  }
  seen.delete(x);
  return out;
}
var copy = (x) => freeze(json2(x));
function sf(f) {
  const v = sourceFrames.get(f);
  if (!v || v.head !== f) throw Error("\u987B\u672Crealm\u5F53\u524D\u5019\u9009\u6765\u6E90\uFF0C\u4E0D\u4ECE\u5F52\u6863\u91CD\u5EFA");
  return v;
}
function installSource(v, permissions = v.head.permissions, data = v.data) {
  if (v.generation >= 9223372036854775807n) throw Error("\u6765\u6E90\u7248\u672C\u5230\u8FBEBIGINT\u4E0A\u754C");
  const f = freeze({ sourceCaseId: v.id, generation: String(v.generation + 1n), permissions: { ...permissions }, provenance: "caller_declared_LOCAL_candidate_content_only", ...flags });
  sourceFrames.set(f, v);
  v.generation = BigInt(f.generation);
  v.data = data;
  v.head = f;
  return f;
}
function createPayrollReportDefinitionCandidateSource(input) {
  const data = copy(input);
  if (!data || Object.keys(data).length !== 2 || !Object.hasOwn(data, "datasetInput") || !Object.hasOwn(data, "templateInput")) throw Error("\u987B\u5177\u540D\u4E24\u7C7BLOCAL\u5019\u9009\u6765\u6E90");
  const service = Object.freeze({}), v = { id: uid(), generation: 0n, data, head: null };
  sources.set(service, v);
  return Object.freeze({ service, frame: installSource(v, { read: true, sourceRead: true, localSave: true }) });
}
function currentPayrollReportDefinitionCandidateSource(service) {
  const v = sources.get(service);
  if (!v) throw Error("\u987B\u5B9E\u9645LOCAL\u5019\u9009\u6765\u6E90service");
  return v.head;
}
function readPayrollReportDefinitionCandidateDeclarations(input) {
  const v = sf(input);
  if (!input.permissions.read || !input.permissions.sourceRead) throw Error("\u5F53\u524D\u4E0D\u5141\u8BB8\u8BFB\u53D6\u5019\u9009\u58F0\u660E\u5168\u6587");
  const result = copy(v.data);
  sf(input);
  if (!input.permissions.read || !input.permissions.sourceRead) throw Error("\u5F53\u524D\u4E0D\u5141\u8BB8\u8BFB\u53D6\u5019\u9009\u58F0\u660E\u5168\u6587");
  return result;
}
function transitionPayrollReportDefinitionCandidateSource(input, action, value) {
  if (typeof action !== "string") throw Error("\u5019\u9009\u6765\u6E90\u52A8\u4F5C\u987B\u51C6\u786E\u6587\u672C");
  const v = sf(input);
  if (action === "replace_declared_content") {
    const staged = copy(value);
    if (!staged || Object.keys(staged).length !== 2 || !Object.hasOwn(staged, "datasetInput") || !Object.hasOwn(staged, "templateInput")) throw Error("\u987B\u5B8C\u6574\u4E24\u7C7B\u58F0\u660E\u6765\u6E90");
    sf(input);
    return installSource(v, v.head.permissions, staged);
  }
  const fields2 = { revoke_read: ["read", false], restore_read: ["read", true], revoke_source: ["sourceRead", false], restore_source: ["sourceRead", true], revoke_local_save: ["localSave", false], restore_local_save: ["localSave", true] };
  if (!Object.hasOwn(fields2, action)) throw Error("\u672A\u77E5\u5019\u9009\u6765\u6E90\u8FC1\u79FB");
  const [k, on] = fields2[action];
  return installSource(v, { ...v.head.permissions, [k]: on });
}
function sourceNow(getSource, sourceId, write = false, full3 = false) {
  if (typeof getSource !== "function") throw Error("\u987B\u5B9E\u9645\u6765\u6E90\u5F53\u524Dgetter");
  const f = getSource(), v = sf(f);
  if (sourceId && v.id !== sourceId) throw Error("\u5019\u9009\u6765\u6E90owner\u5DF2\u6362");
  if (!f.permissions.read || full3 && !f.permissions.sourceRead || write && !f.permissions.localSave) throw Error("\u5F53\u524D\u5019\u9009\u8BFB\u53D6/\u6765\u6E90/\u672C\u5730\u4FDD\u5B58\u804C\u8D23\u4E0D\u8DB3");
  return { f, v };
}
function reserve(getSource, sourceId) {
  const { f, v } = sourceNow(getSource, sourceId, true, true);
  return { getSource, sourceId: v.id, head: f, data: v.data };
}
function assertSource(t, write = true) {
  const { f } = sourceNow(t.getSource, t.sourceId, write, true);
  if (f !== t.head) throw Error("\u51C6\u5907\u540E\u7684\u5019\u9009\u6765\u6E90\u5DF2\u53D8\uFF0C\u987B\u91CD\u65B0\u51C6\u5907");
}
function cf(f) {
  const v = caseFrames.get(f);
  if (!v || v.head !== f) throw Error("\u987B\u672Crealm\u5F53\u524D\u5019\u9009\u5DE5\u4F5C\u533A\uFF0C\u5F52\u6863JSON\u4E0D\u662Fowner");
  return v;
}
function next(v, attempts = v.head.attempts, phase = "editing") {
  if (v.generation >= 9223372036854775807n) throw Error("\u5019\u9009\u7248\u672C\u5230\u8FBEBIGINT\u4E0A\u754C");
  return freeze({ caseId: v.id, generation: String(v.generation + 1n), phase, attempts, ...flags });
}
function install(v, f) {
  v.generation = BigInt(f.generation);
  caseFrames.set(f, v);
  v.head = f;
  return f;
}
function createPayrollReportDefinitionCandidateCase(getSource) {
  const s = sourceNow(getSource, null, false, true), v = { id: uid(), generation: 0n, getSource, sourceId: s.v.id, head: { attempts: [] }, busy: false, prepared: null, journal: /* @__PURE__ */ new Map(), candidates: [], revisions: { dataset: 0n, template: 0n } };
  const out = next(v);
  cases.set(out, v);
  return install(v, out);
}
function payrollReportDefinitionCandidateView(input) {
  const v = cf(input);
  if (v.busy) return freeze({ kind: "busy", notice: "\u5F53\u524D\u5019\u9009\u64CD\u4F5C\u5C1A\u672A\u7ED3\u675F", ...flags });
  v.busy = true;
  try {
    let observed;
    try {
      observed = sourceNow(v.getSource, v.sourceId);
    } catch {
      return freeze({ kind: "restricted", notice: "\u5F53\u524D\u4E0D\u8BFB\u53D6\u672C\u5730\u5019\u9009\u4E0E\u5386\u53F2", ...flags });
    }
    let prepared = null;
    if (v.prepared) {
      let ready = true, notice = null;
      try {
        assertSource(v.prepared.token);
      } catch (e) {
        ready = false;
        notice = e.message;
      }
      prepared = { key: v.prepared.key, kind: v.prepared.kind, ready, notice };
    }
    const result = copy({ kind: "readable", phase: prepared && !prepared.ready ? "reprepare_required" : v.head.phase, attempts: v.head.attempts, prepared, candidates: v.candidates.map((c) => ({ candidateId: c.result.candidateId, revision: c.result.candidateRevision, kind: c.result.candidateKind, document: c.document.reference })), ...flags });
    const final = sourceNow(v.getSource, v.sourceId);
    if (final.f !== observed.f) return freeze({ kind: "source_changed", notice: "\u6765\u6E90\u89C2\u5BDF\u5DF2\u53D8\uFF0C\u8BF7\u91CD\u8BFB\u5F53\u524D\u5019\u9009\u72B6\u6001", ...flags });
    return result;
  } finally {
    v.busy = false;
  }
}
async function preparePayrollReportDefinitionCandidate(input, kind) {
  const v = cf(input);
  if (v.busy || v.head.attempts.some((a) => a.status === "unknown")) throw Error("\u5148\u6838\u539F\u672A\u77E5\u952E\uFF0C\u6216\u7B49\u5F85\u5F53\u524D\u5019\u9009\u64CD\u4F5C");
  v.busy = true;
  try {
    if (!["dataset", "template"].includes(kind)) throw Error("\u987B\u5177\u540D\u5019\u9009\u7C7B\u578B");
    const t = reserve(v.getSource, v.sourceId), key = "local-candidate-" + uid(), captured = json2(t.data[kind === "dataset" ? "datasetInput" : "templateInput"]);
    captured.nativeRequest.idempotencyKey = key;
    let parentCandidate = null;
    if (kind === "template") {
      const actual = [...v.candidates].reverse().find((c) => c.result.candidateKind === "dataset");
      if (!actual) throw Error("\u5148\u5728\u672C\u5DE5\u4F5C\u533A\u4FDD\u5B58\u771F\u5B9E\u6570\u636E\u96C6\u5019\u9009");
      const requested = captured.nativeRequest.payload.datasetRevision;
      if (requested.id.toLowerCase() !== actual.content.row.id.toLowerCase() || requested.expectedVersion !== actual.content.row.version) throw Error("\u6A21\u677F\u987B\u9009\u672C\u5DE5\u4F5C\u533A\u5DF2\u4FDD\u5B58\u7684\u6570\u636E\u96C6\u5019\u9009\u53CA\u539F\u7248\u672C");
      captured.parents.tables.report_dataset_revision = captured.parents.tables.report_dataset_revision.filter((r) => r.id.toLowerCase() !== actual.content.row.id.toLowerCase());
      captured.parents.tables.report_dataset_revision.push(json2(actual.content.row));
      captured.datasetContractBody = json2(actual.content.contractBody);
      parentCandidate = { candidateId: actual.result.candidateId, candidateRevision: actual.result.candidateRevision, document: actual.document.reference };
    }
    const content = await (kind === "dataset" ? projectPayrollDatasetDraftContent(captured) : projectPayrollTemplateDraftContent(captured)), prepared = copy({ key, kind, captured, content, parentCandidate, sourceCaseId: t.sourceId, sourceGeneration: t.head.generation, proposalDigest: await digest(captured.nativeRequest) }), out = next(v, v.head.attempts, "prepared");
    assertSource(t);
    v.prepared = { ...prepared, token: t };
    return install(v, out);
  } finally {
    v.busy = false;
  }
}
async function savePayrollReportDefinitionCandidate(input, options = {}) {
  const v = cf(input);
  if (v.busy || !v.prepared || v.head.attempts.some((a) => a.status === "unknown")) throw Error("\u987B\u5F53\u524D\u5DF2\u51C6\u5907\u5019\u9009\u4E14\u65E0\u672A\u77E5\u539F\u952E");
  v.busy = true;
  try {
    const o = copy(options);
    if (Object.keys(o).some((k) => !["loseResponse", "commit", "failAt"].includes(k)) || ["loseResponse", "commit"].some((k) => Object.hasOwn(o, k) && typeof o[k] !== "boolean") || Object.hasOwn(o, "failAt") && !["before_document", "before_install"].includes(o.failAt)) throw Error("\u5019\u9009\u4FDD\u5B58\u9009\u9879\u4E0D\u7B26");
    const p = v.prepared;
    assertSource(p.token);
    if (o.failAt === "before_document") throw Error("\u672C\u5730\u6587\u6863\u6784\u9020\u6545\u969C\uFF0C\u65E0\u5019\u9009\u63D0\u4EA4");
    const committed = o.commit !== false, candidateId = uid(), revision = String(v.revisions[p.kind] + 1n), savedAt = (/* @__PURE__ */ new Date()).toISOString(), result = copy({ profileCode: "PAYROLL-REPORT-CANDIDATE-SAVE-LOCAL161.1", kind: "local_candidate_saved", candidateId, candidateKind: p.kind, candidateRevision: revision, localKey: p.key, proposalDigest: p.proposalDigest, savedAt, localCandidateCommitted: true, ...flags });
    const body = copy({ profileCode: "PAYROLL-REPORT-CANDIDATE-DOCUMENT-LOCAL161.1", candidateId, sourceCaseId: p.sourceCaseId, sourceGeneration: p.sourceGeneration, nativeCommandProposalOnly: p.kind === "dataset" ? "dataset.createDraft" : "template.createDraft", nativeRequestProposal: p.captured.nativeRequest, proposalDigest: p.proposalDigest, capturedInput: p.captured, content: p.content, parentCandidate: p.parentCandidate, result, ...flags }), document = copy({ reference: { localDocumentId: uid(), profileCode: "PAYROLL-REPORT-CANDIDATE-DOCUMENT-LOCAL161.1", digest: await digest(body) }, body, ...flags });
    const effect = committed ? copy({ result, content: p.content, document }) : null, attempt = copy({ key: p.key, kind: p.kind, status: o.loseResponse ? "unknown" : committed ? "saved" : "not_saved", result: o.loseResponse ? null : effect?.result ?? null }), entry = copy({ key: p.key, proposal: p.captured.nativeRequest, proposalDigest: p.proposalDigest, effect }), out = next(v, [...v.head.attempts, attempt], attempt.status === "unknown" ? "outcome_unknown" : "editing");
    if (o.failAt === "before_install") throw Error("\u672C\u5730\u5B89\u88C5\u524D\u6545\u969C\uFF0C\u65E0\u5019\u9009\u63D0\u4EA4");
    assertSource(p.token);
    v.journal.set(p.key, entry);
    if (effect) {
      v.candidates.push(effect);
      v.revisions[p.kind]++;
    }
    v.prepared = null;
    return install(v, out);
  } finally {
    v.busy = false;
  }
}
function lookupPayrollReportDefinitionCandidate(input, key) {
  const v = cf(input);
  if (v.busy) throw Error("\u5F53\u524D\u5019\u9009\u64CD\u4F5C\u672A\u7ED3\u675F");
  v.busy = true;
  try {
    sourceNow(v.getSource, v.sourceId);
    const entry = v.journal.get(key), a = v.head.attempts.find((a2) => a2.key === key);
    if (!a || !entry) throw Error("\u65E0\u6B64\u539F\u672C\u5730\u4FDD\u5B58\u952E");
    const attempts = v.head.attempts.map((x) => x.key === key ? { ...x, status: entry.effect ? "saved" : "not_saved", result: entry.effect?.result ?? null } : x), out = next(v, copy(attempts));
    sourceNow(v.getSource, v.sourceId);
    return install(v, out);
  } finally {
    v.busy = false;
  }
}
function payrollReportDefinitionCandidateOriginal(input, key, includeSource = false) {
  const v = cf(input);
  if (v.busy) throw Error("\u5F53\u524D\u5019\u9009\u64CD\u4F5C\u672A\u7ED3\u675F");
  v.busy = true;
  try {
    if (typeof includeSource !== "boolean") throw Error("\u5B8C\u6574\u6765\u6E90\u8BFB\u53D6\u6807\u5FD7\u987B\u5E03\u5C14");
    sourceNow(v.getSource, v.sourceId, false, includeSource);
    const entry = v.journal.get(key);
    if (!entry) throw Error("\u65E0\u6B64\u539F\u5019\u9009\u4FDD\u5B58\u952E");
    const out = copy({ key, proposal: entry.proposal, proposalDigest: entry.proposalDigest, effect: entry.effect ? includeSource ? entry.effect : { result: entry.effect.result, documentReference: entry.effect.document.reference } : null, ...flags });
    sourceNow(v.getSource, v.sourceId, false, includeSource);
    return out;
  } finally {
    v.busy = false;
  }
}
export {
  createPayrollReportDefinitionCandidateCase,
  createPayrollReportDefinitionCandidateSource,
  currentPayrollReportDefinitionCandidateSource,
  lookupPayrollReportDefinitionCandidate,
  payrollReportDefinitionCandidateOriginal,
  payrollReportDefinitionCandidateView,
  preparePayrollReportDefinitionCandidate,
  readPayrollReportDefinitionCandidateDeclarations,
  savePayrollReportDefinitionCandidate,
  transitionPayrollReportDefinitionCandidateSource
};
