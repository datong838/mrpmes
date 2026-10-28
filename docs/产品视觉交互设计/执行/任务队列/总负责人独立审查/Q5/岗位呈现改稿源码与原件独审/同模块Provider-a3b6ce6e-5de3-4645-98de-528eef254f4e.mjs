var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/EmployeeArchiveCasePanel.jsx
import React2, { useLayoutEffect as useLayoutEffect2, useRef as useRef2, useState as useState2 } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/node_modules/react/index.js";

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/shared/WorkspaceSession.jsx
import React, { createContext, useContext, useLayoutEffect, useReducer, useRef, useState } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/node_modules/react/index.js";
var WorkspaceSession = createContext(null);
function WorkspaceSessionProvider({ children }) {
  const values = useRef(new Map(globalThis["__ux_a7a538e2173e44d48cffa25e380eef4e"] || []));
  return /* @__PURE__ */ React.createElement(WorkspaceSession.Provider, { value: values.current }, children);
}
function useSession() {
  const values = useContext(WorkspaceSession);
  if (!values) throw new Error("WorkspaceSessionProvider is required");
  return values;
}
function useWorkspaceState(key, initialValue) {
  const values = useSession();
  const [value, setValue] = useState(() => values.has(key) ? values.get(key) : typeof initialValue === "function" ? initialValue() : initialValue);
  useLayoutEffect(() => {
    values.set(key, value);
  }, [values, key, value]);
  return [value, setValue];
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleCaseSources.mjs
var peopleCaseSources_exports = {};
__export(peopleCaseSources_exports, {
  peopleCasesRevision: () => peopleCasesRevision,
  registerPeopleCase: () => registerPeopleCase,
  sourceSlots: () => sourceSlots,
  subscribePeopleCases: () => subscribePeopleCases,
  takeAssignmentArchiveBasis: () => takeAssignmentArchiveBasis,
  takePeopleCase: () => takePeopleCase
});

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleModel.js
function dateOnly(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split("-").map(Number);
  if (y < 1 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const t = /* @__PURE__ */ new Date(0);
  t.setUTCFullYear(y, m - 1, d);
  t.setUTCHours(0, 0, 0, 0);
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}
function instant(v) {
  if (typeof v !== "string") return null;
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/.exec(v);
  if (!m || !dateOnly(m[1]) || +m[2] > 23 || +m[3] > 59 || +m[4] > 59) return null;
  const zone = m[6], h = zone === "Z" ? 0 : +zone.slice(1, 3), mi = zone === "Z" ? 0 : +zone.slice(4, 6);
  if (h > 23 || mi > 59) return null;
  const t = /* @__PURE__ */ new Date(m[1] + "T" + m[2] + ":" + m[3] + ":" + m[4] + "Z");
  const offset = BigInt((h * 60 + mi) * (zone[0] === "-" ? -1 : 1)) * 60000000n;
  return BigInt(t.getTime()) * 1000n + BigInt((m[5] || "").padEnd(6, "0")) - offset;
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleFlowCase.mjs
var peopleFlowCase_exports = {};
__export(peopleFlowCase_exports, {
  acceptAssignmentPreparation: () => acceptAssignmentPreparation,
  assignmentRequiredPayload: () => assignmentRequiredPayload,
  contexts: () => contexts,
  createPeopleFlow: () => createPeopleFlow,
  issueEmployeeAssignmentHandoff: () => issueEmployeeAssignmentHandoff,
  ownsPeopleFlow: () => ownsPeopleFlow,
  peopleFlowView: () => peopleFlowView,
  professionalOriginal: () => professionalOriginal,
  readAssignmentPreparation: () => readAssignmentPreparation,
  transitionPeopleFlow: () => transitionPeopleFlow
});

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/employeeArchiveCase.mjs
var employeeArchiveCase_exports = {};
__export(employeeArchiveCase_exports, {
  canReadEmployeeArchive: () => canReadEmployeeArchive,
  canonical: () => canonical,
  createEmployeeArchiveCase: () => createEmployeeArchiveCase,
  digest: () => digest,
  employeeArchiveCurrent: () => employeeArchiveCurrent,
  employeeArchiveOriginal: () => employeeArchiveOriginal,
  employeeCreateInput: () => employeeCreateInput,
  employeeReviseInput: () => employeeReviseInput,
  executeEmployeeArchive: () => executeEmployeeArchive,
  identities: () => identities,
  lookupEmployeeArchive: () => lookupEmployeeArchive,
  ownsEmployeeArchive: () => ownsEmployeeArchive,
  prepareEmployeeArchive: () => prepareEmployeeArchive,
  simulateEmployeeIndependentReview: () => simulateEmployeeIndependentReview,
  transitionEmployeeArchive: () => transitionEmployeeArchive
});

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/employeeArchiveSources.mjs
var employeeArchiveSources_default = {
  "scope": "local_synthetic_employee_archive_only",
  "tenantId": "19050000-0000-4000-8000-000000000100",
  "actorAccountId": "19050000-0000-4000-8000-000000000101",
  "accounts": [
    {
      "id": "19050000-0000-4000-8000-000000000101",
      "personId": "19050000-0000-4000-8000-000000000111",
      "role": "author"
    },
    {
      "id": "19050000-0000-4000-8000-000000000102",
      "personId": "19050000-0000-4000-8000-000000000112",
      "role": "validator"
    },
    {
      "id": "19050000-0000-4000-8000-000000000105",
      "personId": "19050000-0000-4000-8000-000000000115",
      "role": "independent_approver"
    },
    {
      "id": "19050000-0000-4000-8000-000000000106",
      "personId": "19050000-0000-4000-8000-000000000111",
      "role": "independent_approver_alias"
    }
  ],
  "policy": {
    "id": "19050000-0000-4000-8000-000000000070",
    "approved": false,
    "trustedIssuer": false,
    "localContentCodec": "employee_archive.local-content.1",
    "allowMissingHiredOn": true,
    "newEmployeeStatus": "active"
  },
  "departments": [
    {
      "id": "19050000-0000-4000-8000-000000000021",
      "tenant_id": "19050000-0000-4000-8000-000000000100",
      "row_version": "9007199254741293",
      "site_id": "19050000-0000-4000-8000-000000000020",
      "code": "ADMIN-A",
      "status": "active"
    },
    {
      "id": "19050000-0000-4000-8000-000000000022",
      "tenant_id": "19050000-0000-4000-8000-000000000100",
      "row_version": "9007199254741393",
      "site_id": "19050000-0000-4000-8000-000000000020",
      "code": "ADMIN-B",
      "status": "active"
    }
  ],
  "employees": [
    {
      "id": "19050000-0000-4000-8000-000000000001",
      "tenant_id": "19050000-0000-4000-8000-000000000100",
      "row_version": "9007199254741093",
      "code": "EMP-A",
      "name": "\u5408\u6210\u5458\u5DE5\u7532",
      "department_id": "19050000-0000-4000-8000-000000000021",
      "hired_on": "2026-01-01",
      "left_on": null,
      "status": "active"
    },
    {
      "id": "19050000-0000-4000-8000-000000000002",
      "tenant_id": "19050000-0000-4000-8000-000000000100",
      "row_version": "9007199254741193",
      "code": "EMP-OLD",
      "name": "\u5DF2\u505C\u7528\u5408\u6210\u5458\u5DE5",
      "department_id": "19050000-0000-4000-8000-000000000021",
      "hired_on": null,
      "left_on": null,
      "status": "inactive"
    }
  ],
  "examples": {
    "new": {
      "code": "EMP-NEW-2026",
      "name": "\u5408\u6210\u5458\u5DE5\u65B0",
      "departmentId": {
        "id": "19050000-0000-4000-8000-000000000021",
        "expectedVersion": "9007199254741293"
      },
      "hiredOn": "2026-10-28"
    },
    "corrected": {
      "code": "EMP-NEW-2026",
      "name": "\u5408\u6210\u5458\u5DE5\u65B0\uFF08\u6838\u6B63\uFF09",
      "departmentId": {
        "id": "19050000-0000-4000-8000-000000000021",
        "expectedVersion": "9007199254741293"
      },
      "hiredOn": "2026-10-28"
    },
    "amend": {
      "code": "EMP-A",
      "name": "\u5408\u6210\u5458\u5DE5\u7532\uFF08\u5F52\u53E3\u8C03\u6574\uFF09",
      "departmentId": {
        "id": "19050000-0000-4000-8000-000000000022",
        "expectedVersion": "9007199254741393"
      },
      "hiredOn": "2026-01-01"
    }
  },
  "evidence": [
    {
      "id": "19050000-0000-4000-8000-000000000050",
      "rootId": "19050000-0000-4000-8000-000000000060",
      "uploaded": true,
      "readable": true,
      "schemaId": "local.synthetic.employee-archive-evidence.1",
      "body": {
        "scope": "local_synthetic_archive_evidence",
        "fields": {
          "code": "EMP-NEW-2026",
          "name": "\u5408\u6210\u5458\u5DE5\u65B0",
          "departmentId": {
            "id": "19050000-0000-4000-8000-000000000021",
            "expectedVersion": "9007199254741293"
          },
          "hiredOn": "2026-10-28"
        },
        "targetEmployeeId": null,
        "evidenceStage": "identity_archive_verified",
        "notEmploymentAuthorization": true
      },
      "contentDigest": "d0bffdf645fdbd09e459337aee065b658af87261044acb319761d527105004a2"
    },
    {
      "id": "19050000-0000-4000-8000-000000000051",
      "rootId": "19050000-0000-4000-8000-000000000061",
      "uploaded": true,
      "readable": true,
      "schemaId": "local.synthetic.employee-archive-evidence.1",
      "body": {
        "scope": "local_synthetic_archive_evidence",
        "fields": {
          "code": "EMP-NEW-2026",
          "name": "\u5408\u6210\u5458\u5DE5\u65B0\uFF08\u6838\u6B63\uFF09",
          "departmentId": {
            "id": "19050000-0000-4000-8000-000000000021",
            "expectedVersion": "9007199254741293"
          },
          "hiredOn": "2026-10-28"
        },
        "targetEmployeeId": null,
        "evidenceStage": "identity_archive_verified",
        "notEmploymentAuthorization": true
      },
      "contentDigest": "77847b7a9591a21f8e1e2b7b52a50a256dbee8129788bfe5e64c7f6e6694270f"
    },
    {
      "id": "19050000-0000-4000-8000-000000000052",
      "rootId": "19050000-0000-4000-8000-000000000062",
      "uploaded": true,
      "readable": true,
      "schemaId": "local.synthetic.employee-archive-evidence.1",
      "body": {
        "scope": "local_synthetic_archive_evidence",
        "fields": {
          "code": "EMP-A",
          "name": "\u5408\u6210\u5458\u5DE5\u7532\uFF08\u5F52\u53E3\u8C03\u6574\uFF09",
          "departmentId": {
            "id": "19050000-0000-4000-8000-000000000022",
            "expectedVersion": "9007199254741393"
          },
          "hiredOn": "2026-01-01"
        },
        "targetEmployeeId": "19050000-0000-4000-8000-000000000001",
        "evidenceStage": "identity_archive_verified",
        "notEmploymentAuthorization": true
      },
      "contentDigest": "e7a392d76b8681c81ca6130cdc33a186be931c7c793e716a4d44d5952c000912"
    }
  ],
  "preserved": {
    "employmentControls": [
      {
        "id": "19050000-0000-4000-8000-000000000031",
        "employeeId": "19050000-0000-4000-8000-000000000001",
        "version": "9007199254741493"
      }
    ],
    "assignments": [
      {
        "id": "19050000-0000-4000-8000-000000000032",
        "employeeId": "19050000-0000-4000-8000-000000000001",
        "departmentId": "19050000-0000-4000-8000-000000000021",
        "scopeId": "19050000-0000-4000-8000-000000000033",
        "from": "2026-10-01T00:00:00+08:00",
        "until": "2026-11-01T00:00:00+08:00"
      }
    ],
    "qualifications": [
      {
        "id": "19050000-0000-4000-8000-000000000034",
        "employeeId": "19050000-0000-4000-8000-000000000001",
        "version": "9007199254741593"
      }
    ],
    "accounts": [
      {
        "id": "19050000-0000-4000-8000-000000000035",
        "employeeId": "19050000-0000-4000-8000-000000000001",
        "state": "unchanged"
      }
    ],
    "resourceMembers": [
      {
        "id": "19050000-0000-4000-8000-000000000036",
        "employeeId": "19050000-0000-4000-8000-000000000001"
      }
    ],
    "labor": [
      {
        "id": "19050000-0000-4000-8000-000000000037",
        "amount": "88.000000"
      }
    ],
    "payroll": [
      {
        "id": "19050000-0000-4000-8000-000000000038",
        "amount": "2800.0000"
      }
    ]
  }
};

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/employeeArchiveCase.mjs
var identities = Object.freeze(Object.fromEntries([["createDraft", "UNIT515-dd0dc9b6e355a71c0cd25c5b", "AV458-f45f29e59df8d8c7a605"], ["reviseDraft", "UNIT515-921e2a8ae983dbb1cdbdbccd", "AV458-e36fadcb6920d579d8b6"], ["publishDraft", "UNIT515-2f489c1205d9cf40f0a66925", "AV458-006f6cce633c43113bc0"]].map(([name, unitKey, actionVariantKey]) => [name, Object.freeze({ commandCode: "master.employee." + name, unitKey, actionVariantKey, callerMode: "interactive_main" })])));
var canonical = (v) => Array.isArray(v) ? "[" + v.map(canonical).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}" : JSON.stringify(v);
async function digest(v) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical(v))))].map((x) => x.toString(16).padStart(2, "0")).join("");
}
var clone = (v) => structuredClone(v);
var uid = () => crypto.randomUUID();
var modelVersion = "p1901-employee-archive.1";
var vault = /* @__PURE__ */ new Map();
var freeze = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze);
    Object.freeze(v);
  }
  return v;
};
var validVersion = (v) => typeof v === "string" && /^[1-9][0-9]{0,18}$/.test(v) && BigInt(v) <= 9223372036854775807n;
var inc = (v) => {
  if (!validVersion(v) || v === "9223372036854775807") throw Error("\u771F\u5B9E\u6B63BIGINT\u4E0D\u53EF\u6EA2\u51FA\u6216\u820D\u5165");
  return String(BigInt(v) + 1n);
};
var same = (a, b) => canonical(a) === canonical(b);
function store(s, v) {
  const n = freeze(clone(s));
  v.head = canonical(n);
  v.current = n;
  return n;
}
function frame(input) {
  const s = freeze(clone(input)), v = vault.get(s?.caseId);
  if (!v || s.modelVersion !== modelVersion || v.head !== canonical(s)) throw Error("\u6863\u6848\u5B8C\u6574\u79C1\u6709\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u5F52\u6863\u8865\u7B7E");
  return { s, v };
}
function available(v) {
  if (v.inFlight) throw Error("\u6863\u6848\u539F\u8BF7\u6C42\u6B63\u5728\u5C01\u5B58");
}
function access(s) {
  if (!s.permissions.read || !s.online) throw Error("\u6863\u6848\u5F53\u524D\u65E0\u8BFB\u53D6\u6743\u6216\u5DF2\u79BB\u7EBF");
}
function ready(s, { evidence = false } = {}) {
  access(s);
  if (!s.permissions.write) throw Error("\u6863\u6848\u529E\u7406\u804C\u8D23\u672A\u6062\u590D");
  if (evidence && !s.permissions.evidenceRead) throw Error("\u6863\u6848\u4F9D\u636E\u539F\u6587\u5F53\u524D\u4E0D\u53EF\u8BFB");
  if (!s.sourceComplete) throw Error("\u5458\u5DE5\u3001\u8349\u7A3F\u3001\u552F\u4E00\u4EE3\u7801\u6216\u5F52\u53E3\u6765\u6E90\u672A\u9F50\uFF0C\u4E0D\u8865\u7A7A\u96C6");
  if (!s.periodOpen) throw Error("\u6863\u6848\u529E\u7406\u671F\u95F4\u5173\u95ED");
  if (s.attempts.some((a) => a.status === "unknown")) throw Error("\u539F\u6863\u6848\u7ED3\u679C\u672A\u77E5\uFF0C\u53EA\u67E5\u539F\u8EAB\u4EFD\u539F\u952E");
}
function shape(x, required, optional = [], label = "\u5B57\u6BB5") {
  if (!x || typeof x !== "object" || Array.isArray(x) || required.some((k) => !Object.hasOwn(x, k)) || Object.keys(x).some((k) => ![...required, ...optional].includes(k))) throw Error(label + "\u987B\u5B8C\u6574\u4E14\u4E0D\u53EF\u989D\u5916\u6DFB\u52A0\uFF0C\u7F3A\u5931\u4E0ENULL\u5206\u5F00");
}
function ref(x, label) {
  shape(x, ["id", "expectedVersion"], [], label);
  if (typeof x.id !== "string" || !validVersion(x.expectedVersion)) throw Error(label + "\u987B\u771F\u5B9EID\u548C\u6B63BIGINT\u5B57\u7B26\u4E32");
}
function draftOf(s, r) {
  ref(r, "\u8349\u7A3F\u5F15\u7528");
  const d = s.drafts.find((x) => x.id === r.id);
  if (!d || d.draft_kind !== "employee_archive_441" || d.state === "converted" || d.version !== r.expectedVersion) throw Error("\u8349\u7A3F\u5DF2\u8F6C\u6362\u3001\u7F3A\u884C\u3001kind\u6216\u7248\u672C\u4E0D\u7B26");
  if (d.creator_id !== s.actorAccountId) throw Error("\u672C\u4F8B\u8349\u7A3F\u53EA\u80FD\u7531\u539F\u83B7\u6743\u4F5C\u8005\u529E\u7406");
  const revision2 = s.revisions.find((x) => x.id === d.current_revision_id && x.draft_id === d.id);
  if (!revision2) throw Error("\u7F3A\u540C\u8349\u7A3F\u5F53\u524D\u5B8C\u6574\u4FEE\u8BA2");
  return { draft: d, revision: revision2 };
}
function targetOf(s, target) {
  if (target === null) return null;
  ref(target, "\u539F\u5458\u5DE5\u5F15\u7528");
  const e = s.employees.find((e2) => e2.id === target.id && e2.tenant_id === s.tenantId);
  if (!e || e.row_version !== target.expectedVersion) throw Error("\u539F\u5458\u5DE5CAS\u4E0D\u7B26\u6216\u7F3A\u540C\u79DF\u6237\u5458\u5DE5");
  return e;
}
function source(s) {
  return { scope: "local_synthetic_employee_archive_only", trustedIssuer: false, sourceReadViewId: s.sourceReadViewId, tenantId: s.tenantId, actorAccountId: s.actorAccountId, accountNaturalPersons: s.accounts, allEmployees: s.employees, allDepartments: s.departments, allDrafts: s.drafts, allRevisions: s.revisions, policy: s.policy, preserved: s.preserved, sourceComplete: s.sourceComplete };
}
function revisionBody(target, p) {
  return { codec: "employee_archive.local-content.1", target, fields: p.fields, sourceEvidenceRevisionIds: p.sourceEvidenceRevisionIds, policyRevisionId: p.policyRevisionId };
}
async function checkFields(s, p, target) {
  shape(p.fields, ["code", "name", "departmentId"], ["hiredOn"], "\u5B8C\u6574\u6863\u6848\u5B57\u6BB5");
  for (const [name, max] of [["code", 64], ["name", 200]]) if (typeof p.fields[name] !== "string" || !p.fields[name].trim() || [...p.fields[name]].length > max) throw Error("\u4EE3\u78011\u201464\u3001\u59D3\u540D1\u2014200\u5B57\u7B26\uFF0C\u4E0D\u622A\u65AD");
  if (Object.hasOwn(p.fields, "hiredOn") && !dateOnly(p.fields.hiredOn)) throw Error("\u5165\u804C\u65E5\u6709\u503C\u65F6\u987B\u771F\u5B9Edate\uFF0C\u7F3A\u7701\u4E0D\u662Fwire NULL");
  ref(p.fields.departmentId, "\u5F52\u53E3\u90E8\u95E8\u5F15\u7528");
  const dept = s.departments.find((d) => d.id === p.fields.departmentId.id && d.tenant_id === s.tenantId);
  if (!dept || dept.status !== "active" || dept.row_version !== p.fields.departmentId.expectedVersion) throw Error("\u771F\u5B9E\u5F52\u53E3\u90E8\u95E8\u7F3A\u884C\u3001\u505C\u7528\u6216CAS\u4E0D\u7B26");
  if (p.policyRevisionId !== s.policy.id) throw Error("\u7F3A\u5F53\u524D\u6863\u6848\u7EF4\u62A4\u653F\u7B56");
  targetOf(s, target);
  if (s.employees.some((e) => e.tenant_id === s.tenantId && e.code === p.fields.code && e.id !== target?.id)) throw Error("\u5168\u65F6\u95F4\u540C\u79DF\u6237\u5458\u5DE5\u4EE3\u7801\u5DF2\u5360\u7528\uFF0C\u505C\u7528\u4E5F\u4E0D\u80FD\u91CD\u7528");
  const ids = p.sourceEvidenceRevisionIds;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 500 || new Set(ids).size !== ids.length) throw Error("\u6863\u6848\u8BC1\u636E\u987B\u5B8C\u6574\u72EC\u7ACB\u4FEE\u8BA2\u96C6\u5408");
  const docs = ids.map((id) => s.evidence.find((x) => x.id === id));
  for (const e of docs) {
    if (!e || !e.uploaded || !e.readable || e.id === e.rootId) throw Error("\u6863\u6848\u8BC1\u636E\u987B\u5DF2\u4E0A\u4F20\u4E14\u53EF\u8BFB\u7684\u771F\u5B9E\u4FEE\u8BA2");
    if (!same(e.body.fields, p.fields) || e.body.targetEmployeeId !== (target?.id ?? null) || e.body.evidenceStage !== "identity_archive_verified" || !e.body.notEmploymentAuthorization || await digest(e.body) !== e.contentDigest) throw Error("\u539F\u4F9D\u636E\u6B63\u6587\u4E0E\u76EE\u6807\u3001\u5B8C\u6574\u5B57\u6BB5\u6216\u6458\u8981\u4E0D\u7B26");
  }
  return docs;
}
function createEmployeeArchiveCase() {
  const s = { ...clone(employeeArchiveSources_default), modelVersion, caseId: uid(), generation: "1", sourceReadViewId: uid(), permissions: { read: true, write: true, evidenceRead: true }, online: true, sourceComplete: true, periodOpen: true, drafts: [], revisions: [], localReviews: [], attempts: [] };
  const v = { head: null, current: null, preparations: /* @__PURE__ */ new Map(), originals: /* @__PURE__ */ new Map(), inFlight: false };
  vault.set(s.caseId, v);
  return store(s, v);
}
function ownsEmployeeArchive(s) {
  try {
    frame(s);
    return true;
  } catch {
    return false;
  }
}
function canReadEmployeeArchive(s) {
  try {
    access(frame(s).s);
    return true;
  } catch {
    return false;
  }
}
function employeeArchiveCurrent(s) {
  const { s: f } = frame(s);
  access(f);
  if (f.attempts.some((a) => a.status === "unknown")) return freeze({ kind: "unknown", employees: null, drafts: null, revisions: null });
  if (!f.sourceComplete) return freeze({ kind: "incomplete", employees: null, drafts: null, revisions: null });
  return freeze({ kind: "known", employees: clone(f.employees), drafts: clone(f.drafts), revisions: f.revisions.map((r) => ({ id: r.id, draft_id: r.draft_id, revision_no: r.revision_no, previous_revision_id: r.previous_revision_id, content_digest: r.content_digest })), localReviews: f.localReviews.map((r) => ({ id: r.id, draftId: r.draftId, draftRevisionId: r.draftRevisionId, localOnly: true, trustedIssuer: false })), preserved: clone(f.preserved) });
}
function employeeCreateInput(s, example = "new") {
  const { s: f } = frame(s);
  access(f);
  const fields = f.examples[example];
  if (!fields || example === "corrected") throw Error("\u65E0\u5BF9\u5E94\u521B\u5EFA\u539F\u4EF6");
  const target = example === "amend" ? { id: f.employees[0].id, expectedVersion: f.employees[0].row_version } : null;
  return freeze({ businessDate: "2026-10-28", reason: target ? "\u6838\u539F\u6863\u6848\u884C\u653F\u5F52\u53E3\u53D8\u66F4\uFF0C\u4E0D\u53D8\u4EFB\u804C" : "\u6838\u72EC\u7ACB\u8EAB\u4EFD\u8D44\u6599\u5EFA\u7ACB\u6863\u6848\u8349\u7A3F", payload: { ...target ? { target } : {}, fields: clone(fields), sourceEvidenceRevisionIds: [f.evidence[example === "amend" ? 2 : 0].id], policyRevisionId: f.policy.id } });
}
async function employeeReviseInput(s, draftId, example = "corrected") {
  const { s: f, v } = frame(s);
  access(f);
  const d = f.drafts.find((x) => x.id === draftId);
  if (!d) throw Error("\u6CA1\u6709\u771F\u5B9E\u539F\u8349\u7A3F");
  const r = f.revisions.find((x) => x.id === d.current_revision_id), fields = f.examples[example], index = example === "amend" ? 2 : example === "new" ? 0 : 1, payload = { draft: { id: d.id, expectedVersion: d.version }, fields: clone(fields), sourceEvidenceRevisionIds: [f.evidence[index].id], policyRevisionId: f.policy.id };
  const body = revisionBody(r.payload.target, payload);
  payload.contentDigest = await digest(body);
  if (v.head !== canonical(f)) throw Error("\u751F\u6210\u4FEE\u8BA2\u671F\u95F4\u6765\u6E90\u5DF2\u53D8");
  return freeze({ businessDate: "2026-10-28", reason: "\u6309\u539F\u8D44\u6599\u5B8C\u6574\u6838\u6B63\u6863\u6848\u8349\u7A3F\uFF0C\u65E7\u6821\u9A8C\u548C\u6279\u51C6\u5931\u6548", payload });
}
function reviewFacts(s) {
  return { tenantId: s.tenantId, employees: s.employees, departments: s.departments, policy: s.policy, preserved: s.preserved };
}
async function validate(s, action, b) {
  if (!identities[action]) throw Error("\u975E\u5458\u5DE5\u6863\u6848\u51C6\u786E\u52A8\u4F5C");
  shape(b, ["businessDate", "reason", "payload"], [], "\u5B8C\u6574\u4E1A\u52A1\u8F93\u5165");
  if (!dateOnly(b.businessDate) || typeof b.reason !== "string" || !b.reason.trim() || [...b.reason].length > 2e3) throw Error("\u771F\u5B9E\u4E1A\u52A1\u65E5\u6216\u529E\u7406\u539F\u56E0\u4E0D\u5408\u6CD5");
  const p = b.payload;
  if (action === "createDraft") {
    shape(p, ["fields", "sourceEvidenceRevisionIds", "policyRevisionId"], ["target"], "\u521B\u5EFA\u4E1A\u52A1");
    const target2 = Object.hasOwn(p, "target") ? p.target : null;
    if (Object.hasOwn(p, "target") && target2 === null) throw Error("\u65B0\u6863\u6848target\u987B\u7701\u7565\uFF0C\u4E0D\u5F84\u586BNULL");
    const evidence2 = await checkFields(s, p, target2);
    return { target: target2, evidence: evidence2, body: revisionBody(target2, p) };
  }
  if (action === "reviseDraft") {
    shape(p, ["draft", "fields", "sourceEvidenceRevisionIds", "policyRevisionId", "contentDigest"], [], "\u5B8C\u6574\u4FEE\u8BA2");
    const c2 = draftOf(s, p.draft), target2 = c2.revision.payload.target, evidence2 = await checkFields(s, p, target2), body = revisionBody(target2, p);
    if (await digest(body) !== p.contentDigest) throw Error("\u5B8C\u6574\u66FF\u4EE3\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u7B26\uFF0C\u4E0D\u7528\u65E7\u6458\u8981\u6216JSON patch");
    return { ...c2, target: target2, evidence: evidence2, body };
  }
  shape(p, ["draft", "contentDigest", "dependencySnapshotId", "effectiveAt", "validationReportId"], [], "\u53D1\u5E03\u4E1A\u52A1");
  const c = draftOf(s, p.draft);
  if (instant(p.effectiveAt) === null) throw Error("\u660E\u786E\u751F\u6548\u65F6\u523B\u987B\u65F6\u533A\u53CA\u771F\u5B9E\u65E5\u671F");
  const target = c.revision.payload.target, evidence = await checkFields(s, c.revision.payload, target);
  if (c.revision.content_digest !== p.contentDigest) throw Error("\u53D1\u5E03\u6458\u8981\u4E0D\u5C5E\u5F53\u524D\u8349\u7A3F\u4FEE\u8BA2");
  const review = s.localReviews.find((r) => r.draftId === c.draft.id && r.draftRevisionId === c.revision.id && r.draftVersion === c.draft.version && same(r.business, b));
  if (!review || review.sourceFactsDigest !== await digest(reviewFacts(s)) || review.bodyDigest !== p.contentDigest || review.report.id !== p.validationReportId || review.dependency.id !== p.dependencySnapshotId || review.report.outcome !== "satisfied_local_scenario" || review.approval.decision !== "accepted_local_scenario" || review.approval.intentDigest !== await digest(b)) throw Error("\u7F3A\u5F53\u524D\u539F\u8349\u7A3F\u3001\u5B8C\u6574\u610F\u56FE\u53CA\u5F53\u524D\u6E90\u7684\u72EC\u7ACB\u672C\u5730\u590D\u6838\uFF1B\u4E0D\u80FD\u6CBF\u7528\u65E7\u6279\u51C6");
  return { ...c, target, evidence, body: c.revision.payload, review };
}
async function prepareEmployeeArchive(s, action, business) {
  const f = freeze(clone({ s, action, business })), { v } = frame(f.s);
  available(v);
  ready(f.s, { evidence: true });
  const c = await validate(f.s, f.action, f.business), documents = { source: source(f.s), evidence: c.evidence, selectedPolicy: f.s.policy, ...c.draft ? { originalDraft: c.draft, originalRevision: c.revision } : {}, ...c.review ? { localReview: c.review } : {} }, p = freeze({ caseId: f.s.caseId, generation: f.s.generation, identity: identities[action], business: f.business, requestDigest: await digest(f.business), documents, documentDigests: Object.fromEntries(await Promise.all(Object.entries(documents).map(async ([k, v2]) => [k, await digest(v2)]))), preview: { effect: action === "publishDraft" ? "archive_identity_only" : "draft_only", newEmployeeId: null, newDraftRevisionId: null, assignmentControlCreated: false, employmentAssignmentsChanged: false, historicalLaborOrPayrollRewritten: false, accountOrQualificationGranted: false }, nativeWireIssued: false, executionAuthorized: false });
  if (v.head !== canonical(f.s)) throw Error("\u5B8C\u6574\u51C6\u5907\u671F\u95F4\u6765\u6E90\u5DF2\u53D8\uFF0C\u987B\u91CD\u8BFB");
  v.preparations.set(p.requestDigest, canonical(p));
  return p;
}
async function simulateEmployeeIndependentReview(s, options) {
  const f = freeze(clone({ s, options })), { v } = frame(f.s);
  available(v);
  ready(f.s, { evidence: true });
  const c = draftOf(f.s, f.options.draft), evidence = await checkFields(f.s, c.revision.payload, c.revision.payload.target);
  const author = f.s.accounts.find((a) => a.id === f.s.actorAccountId), validator = f.s.accounts.find((a) => a.id === f.options.validatorAccountId), approver = f.s.accounts.find((a) => a.id === f.options.approverAccountId);
  if (!author || validator?.role !== "validator" || !approver?.role.startsWith("independent_approver") || (/* @__PURE__ */ new Set([author.personId, validator?.personId, approver?.personId])).size !== 3) throw Error("\u672C\u4F8B\u4F5C\u8005\u3001\u6821\u9A8C\u8005\u3001\u6279\u51C6\u8005\u987B\u4E09\u540D\u72EC\u7ACB\u81EA\u7136\u4EBA\uFF0C\u540C\u4EBA\u6362\u8D26\u53F7\u4E0D\u80FD\u590D\u6838");
  if (!dateOnly(f.options.businessDate) || typeof f.options.reason !== "string" || !f.options.reason.trim() || instant(f.options.effectiveAt) === null) throw Error("\u590D\u6838\u987B\u660E\u786E\u5B8C\u6574\u53D1\u5E03\u610F\u56FE");
  const dependency = { id: uid(), scope: "local_synthetic_only", source: source(f.s), sourceFactsDigest: await digest(reviewFacts(f.s)), trustedIssuer: false }, report = { id: uid(), draftRevisionId: c.revision.id, contentDigest: c.revision.content_digest, evidence, evidenceDigests: evidence.map((x) => x.contentDigest), validatorAccountId: validator.id, outcome: "satisfied_local_scenario", trustedIssuer: false }, business = { businessDate: f.options.businessDate, reason: f.options.reason, payload: { draft: { id: c.draft.id, expectedVersion: c.draft.version }, contentDigest: c.revision.content_digest, dependencySnapshotId: dependency.id, effectiveAt: f.options.effectiveAt, validationReportId: report.id } }, approval = { id: uid(), approverAccountId: approver.id, approverPersonId: approver.personId, intentDigest: await digest(business), decision: "accepted_local_scenario", trustedIssuer: false }, review = freeze({ id: uid(), localOnly: true, nativeRoleIssued: false, draftId: c.draft.id, draftVersion: c.draft.version, draftRevisionId: c.revision.id, bodyDigest: c.revision.content_digest, sourceFactsDigest: dependency.sourceFactsDigest, dependency, report, approval, business });
  if (v.head !== canonical(f.s)) throw Error("\u590D\u6838\u671F\u95F4\u5B8C\u6574\u6E90\u5DF2\u53D8");
  const n = clone(f.s);
  n.localReviews.push(review);
  n.generation = inc(n.generation);
  n.sourceReadViewId = uid();
  v.preparations.clear();
  return store(n, v);
}
function apply(s, e) {
  if (e.draft) {
    const i = s.drafts.findIndex((d) => d.id === e.draft.id);
    if (i < 0) s.drafts.push(clone(e.draft));
    else s.drafts[i] = clone(e.draft);
  }
  if (e.revision) s.revisions.push(clone(e.revision));
  if (e.employee) {
    const i = s.employees.findIndex((x) => x.id === e.employee.id);
    if (i < 0) s.employees.push(clone(e.employee));
    else s.employees[i] = clone(e.employee);
  }
  s.generation = inc(s.generation);
  s.sourceReadViewId = uid();
}
var noSideEffects = { assignmentControlCreated: false, employmentAssignmentsChanged: false, historicalLaborOrPayrollRewritten: false, accountOrQualificationGranted: false };
async function effect(s, action, b, c, key, receiptId) {
  if (action !== "publishDraft") {
    const id = c.draft?.id ?? uid(), revision2 = { id: uid(), draft_id: id, revision_no: c.revision ? c.revision.revision_no + 1 : 1, previous_revision_id: c.revision?.id ?? null, payload: clone(c.body), content_digest: await digest(c.body), business_date: b.businessDate }, draft2 = c.draft ? { ...clone(c.draft), current_revision_id: revision2.id, version: inc(c.draft.version), state: "draft" } : { id, tenant_id: s.tenantId, draft_kind: "employee_archive_441", create_key: key, creator_id: s.actorAccountId, current_revision_id: revision2.id, version: "1", state: "draft", converted_receipt_id: null }, employee2 = targetOf(s, c.target), result2 = { kind: "employee_archive_draft", draftId: id, draftVersion: draft2.version, draftRevisionId: revision2.id, employeeId: employee2?.id ?? null, employeeVersion: employee2?.row_version ?? null, ...noSideEffects, ...action === "createDraft" ? { changeKind: c.target ? "amend" : "create" } : {} };
    return freeze({ draft: draft2, revision: revision2, employee: null, result: result2, receiptId });
  }
  const original = targetOf(s, c.target), fields = c.revision.payload.fields, employee = original ? { ...clone(original), row_version: inc(original.row_version), code: fields.code, name: fields.name, department_id: fields.departmentId.id, hired_on: fields.hiredOn ?? null } : { id: uid(), tenant_id: s.tenantId, row_version: "1", code: fields.code, name: fields.name, department_id: fields.departmentId.id, hired_on: fields.hiredOn ?? null, left_on: null, status: s.policy.newEmployeeStatus }, draft = { ...clone(c.draft), state: "converted", converted_receipt_id: receiptId, version: inc(c.draft.version) }, result = { kind: "employee_archive_published", draftId: draft.id, draftVersion: draft.version, draftRevisionId: c.revision.id, employeeId: employee.id, employeeVersion: employee.row_version, ...noSideEffects, objectId: employee.id, publishedRevisionId: c.revision.id, objectVersion: employee.row_version, state: "published" };
  return freeze({ draft, revision: null, employee, result, receiptId });
}
async function executeEmployeeArchive(s, p, options = {}) {
  const f = freeze(clone({ s, p, options })), { v } = frame(f.s);
  available(v);
  ready(f.s, { evidence: true });
  if (f.p.caseId !== f.s.caseId || f.p.generation !== f.s.generation || v.preparations.get(f.p.requestDigest) !== canonical(f.p)) throw Error("\u539F\u6863\u6848\u51C6\u5907\u5DF2\u5931\u6548\u6216\u4E0D\u5C5E\u5F53\u524D\u5B8C\u6574\u5934");
  const action = Object.keys(identities).find((k) => identities[k].commandCode === f.p.identity.commandCode), { loseResponse = false, commit = true } = f.options;
  if (typeof loseResponse !== "boolean" || typeof commit !== "boolean") throw Error("\u54CD\u5E94\u5206\u652F\u987B\u660E\u786E\u5E03\u5C14\u503C");
  v.inFlight = true;
  try {
    const c = await validate(f.s, action, f.p.business), key = uid().replaceAll("-", ""), receiptId = uid(), e = commit ? await effect(f.s, action, f.p.business, c, key, receiptId) : null, o = freeze({ business: f.p.business, documents: f.p.documents, requestDigest: f.p.requestDigest, result: e?.result ?? null, resultDigest: e ? await digest(e.result) : null, effect: e });
    v.originals.set(key, o);
    v.preparations.clear();
    const n = clone(f.s);
    n.attempts.push({ key, ...f.p.identity, business: clone(o.business), requestDigest: o.requestDigest, status: loseResponse || !e ? "unknown" : "recorded", receiptId: loseResponse ? null : e?.receiptId ?? null, result: loseResponse ? null : e?.result ?? null, resultDigest: loseResponse ? null : o.resultDigest });
    if (e && !loseResponse) apply(n, e);
    return store(n, v);
  } finally {
    v.inFlight = false;
  }
}
function lookupEmployeeArchive(s, key) {
  const { s: f, v } = frame(s);
  available(v);
  access(f);
  const a = f.attempts.find((a2) => a2.key === key), o = v.originals.get(key);
  if (!a || !o || a.requestDigest !== o.requestDigest || !same(a.business, o.business)) throw Error("\u987B\u51C6\u786E\u6863\u6848\u539F\u8EAB\u4EFD\u3001\u539F\u952E\u548C\u5B8C\u6574\u8F93\u5165");
  if (a.status === "recorded") {
    if (!same(a.result, o.result) || a.resultDigest !== o.resultDigest) throw Error("\u539F\u6863\u6848\u7ED3\u679C\u4E0D\u7B26");
    return v.current;
  }
  if (!o.effect) return v.current;
  const n = clone(f), next = n.attempts.find((a2) => a2.key === key);
  next.status = "recorded";
  next.receiptId = o.effect.receiptId;
  next.result = clone(o.result);
  next.resultDigest = o.resultDigest;
  apply(n, o.effect);
  return store(n, v);
}
function employeeArchiveOriginal(s, key) {
  const { s: f, v } = frame(s);
  access(f);
  const a = f.attempts.find((a2) => a2.key === key), o = v.originals.get(key);
  if (!a || !o) throw Error("\u7F3A\u6863\u6848\u539F\u5C1D\u8BD5");
  return freeze({ ...clone(a), documents: f.permissions.evidenceRead ? clone(o.documents) : null, restrictedOriginals: !f.permissions.evidenceRead });
}
function transitionEmployeeArchive(s, action) {
  const { s: f, v } = frame(s);
  available(v);
  const n = clone(f);
  switch (action) {
    case "revoke_all":
      n.permissions = { read: false, write: false, evidenceRead: false };
      break;
    case "restore_read":
      n.permissions.read = true;
      break;
    case "restore_write":
      n.permissions.write = true;
      break;
    case "revoke_evidence":
      n.permissions.evidenceRead = false;
      break;
    case "restore_evidence":
      n.permissions.evidenceRead = true;
      break;
    case "incomplete":
      n.sourceComplete = false;
      break;
    case "complete":
      n.sourceComplete = true;
      break;
    case "offline":
      n.online = false;
      break;
    case "online":
      n.online = true;
      break;
    case "close_period":
      n.periodOpen = false;
      break;
    case "open_period":
      n.periodOpen = true;
      break;
    default:
      throw Error("\u672A\u77E5\u6863\u6848\u5408\u6210\u89C2\u5BDF");
  }
  n.generation = inc(n.generation);
  n.sourceReadViewId = uid();
  v.preparations.clear();
  return store(n, v);
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleFlowCase.mjs
var contexts = Object.freeze([{ id: "desktop", label: "\u4E13\u4E1A\u684C\u9762 \xB7 \u4EBA\u4E8B\u7ECF\u529E", end: "\u4E13\u4E1A\u684C\u9762" }, { id: "web", label: "Web\u534F\u540C \xB7 \u53D7\u9886\u4EFB\u804C\u51C6\u5907", end: "Web\u534F\u540C" }, { id: "touch", label: "\u8F66\u95F4\u89E6\u6478 \xB7 \u5F53\u524D\u4EBA\u6838\u5BF9", end: "\u8F66\u95F4\u89E6\u6478" }, { id: "mobile_self", label: "\u79FB\u52A8\u4EFB\u52A1 \xB7 \u672C\u4EBA\u9605\u89C8", end: "\u79FB\u52A8\u4EFB\u52A1" }, { id: "mobile_proxy", label: "\u79FB\u52A8\u4EFB\u52A1 \xB7 \u6709\u9650\u4EE3\u529E", end: "\u79FB\u52A8\u4EFB\u52A1" }, { id: "management", label: "\u7ECF\u8425\u7BA1\u7406 \xB7 \u4EFB\u52A1\u72B6\u6001", end: "\u7ECF\u8425\u7BA1\u7406" }, { id: "sync", label: "\u8BBE\u5907\u4E0E\u540C\u6B65 \xB7 \u8FDE\u63A5\u8BCA\u65AD", end: "\u8BBE\u5907\u4E0E\u540C\u6B65" }]);
var assignmentRequiredPayload = Object.freeze(["employee", "departmentId", "positionId", "siteId", "assignmentKind", "validFrom", "legalEntityId", "employeeControl", "bootstrapAuthority", "assignmentPolicy", "completePriorAssignmentSet", "impactSnapshotId"]);
var selfScope = Object.freeze({ personId: "19030000-0000-4000-8000-000000000002", employeeId: "19030000-0000-4000-8000-000000000001", slot: "qualification:daily" });
var clone2 = (v) => structuredClone(v);
var uid2 = () => crypto.randomUUID();
var version = "p1901-people-flow.2";
var vault2 = /* @__PURE__ */ new Map();
var freeze2 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze2);
    Object.freeze(v);
  }
  return v;
};
var inc2 = (v) => String(BigInt(v) + 1n);
function store2(s, v) {
  const n = freeze2(clone2(s));
  v.head = canonical(n);
  v.current = n;
  return n;
}
function frame2(input) {
  const s = freeze2(clone2(input)), v = vault2.get(s?.caseId);
  if (!v || s.modelVersion !== version || v.head !== canonical(s)) throw Error("\u63A5\u529B\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26");
  return { s, v };
}
function access2(s) {
  if (!s.online || s.expired) throw Error("\u672C\u4EFB\u52A1\u8BFB\u53D6\u5DF2\u79BB\u7EBF\u6216\u79DF\u7EA6\u5230\u671F\uFF0C\u4E0D\u80FD\u663E\u793A\u65E7\u4EBA\u8D44\u6599");
}
function professional(s) {
  access2(s);
  if (!["desktop", "web"].includes(s.context)) throw Error("\u5F53\u524D\u7AEF\u5C97\u76EE\u7684\u4E0D\u542B\u4E13\u4E1A\u539F\u5305\u6216\u63A5\u529B\u6743\u9650");
}
function available2(v) {
  if (v.inFlight) throw Error("\u63A5\u529B\u539F\u4EF6\u6B63\u5728\u6355\u83B7");
}
function createPeopleFlow() {
  const s = { caseId: uid2(), modelVersion: version, generation: "1", context: "desktop", online: true, expired: false, delegationRevoked: false, touchSubjectPresent: true, packets: [], intakes: [] };
  const v = { packets: /* @__PURE__ */ new Map(), head: null, current: null, inFlight: false };
  vault2.set(s.caseId, v);
  return store2(s, v);
}
function ownsPeopleFlow(s) {
  try {
    frame2(s);
    return true;
  } catch {
    return false;
  }
}
function caseCard(slot) {
  const x = takePeopleCase(slot.slot);
  return { slot: slot.slot, label: slot.label, view: slot.view, sourceState: x.status, currentState: x.status === "observed" ? x.current.kind : null, attempts: x.status === "observed" ? x.attempts.map((a) => ({ key: a.key, commandCode: a.commandCode, status: a.status, subjectName: x.kind === "employee" && a.result?.employeeId ? x.current.employees?.find((e) => e.id === a.result.employeeId)?.name : null, subjectVersion: a.result?.employeeVersion ?? null, canHandoff: x.kind === "employee" && a.status === "recorded" && a.result?.kind === "employee_archive_published" && x.current.kind === "known" && x.current.employees?.some((e) => e.id === a.result.employeeId && e.row_version === a.result.employeeVersion) })) : null };
}
function packetRead(s, v, id) {
  const packet = v.packets.get(id);
  if (!packet) throw Error("\u6CA1\u6709\u672C\u4EFB\u52A1\u539F\u4EA4\u63A5");
  professional(s);
  const x = takePeopleCase(packet.sourceSlot);
  if (x.status !== "observed" || x.caseId !== packet.sourceCaseId) return { kind: "unavailable", id, sourceProof: null, partialPayload: null, preparation: null, reason: "\u539Fowner\u3001\u8BFB\u53D6\u6743\u6216\u5728\u7EBF\u6761\u4EF6\u4E0D\u53EF\u7528\uFF0C\u4E0D\u80FD\u7528\u5F52\u6863\u66FF\u4EE3" };
  const current = x.headStamp === packet.sourceHeadStamp && x.caseId === packet.sourceCaseId;
  return { kind: current ? "current" : "stale", id, sourceSlot: packet.sourceSlot, sourceProof: clone2(packet.sourceProof), destination: packet.destination, partialPayload: clone2(packet.partialPayload), missingPayloadFields: [...packet.missingPayloadFields], assignmentBusinessReady: false, nativeCommandIssued: false, reason: current ? "\u539F\u6863\u6848\u5DF2\u53D1\u5E03\uFF1B\u4EFB\u804C\u6240\u9700\u5176\u5B83\u771F\u5B9E\u6765\u6E90\u5F85\u8865\uFF0C\u5C1A\u672A\u63D0\u4EA4\u4EFB\u804C\u52A8\u4F5C" : "\u539F\u8BFB\u53D6\u4EE3\u6B21\u6216\u5F53\u524D\u6E90\u5DF2\u53D8\u5316\uFF1B\u6B64\u5305\u53EA\u4FDD\u5386\u53F2\uFF0C\u4E0D\u7528\u4E8E\u5F53\u524D\u63A5\u6D3B" };
}
function peopleFlowView(s) {
  const { s: f, v } = frame2(s);
  try {
    access2(f);
  } catch {
    return freeze2({ kind: "unavailable", context: f.context, message: "\u672C\u4EFB\u52A1\u5F53\u524D\u8BFB\u53D6\u5DF2\u5173\u95ED\uFF0C\u8BF7\u6062\u590D\u5728\u7EBF\u5E76\u91CD\u65B0\u6838\u8EAB\u4EFD\uFF1B\u4E0D\u663E\u793A\u65E7\u4EBA\u6570\u636E" });
  }
  if (f.context === "desktop" || f.context === "web") return freeze2({ kind: "professional", context: f.context, cases: sourceSlots.map(caseCard), packets: f.packets.map((id) => packetRead(f, v, id)), intakes: f.intakes.map((x2) => readAssignmentPreparation(f, x2.localTaskId)), allowsBusinessWrite: false, localOnly: true });
  if (f.context === "management") {
    const states = sourceSlots.map((x2) => takePeopleCase(x2.slot));
    return freeze2({ kind: "management", localOnly: true, observedCaseCount: states.filter((x2) => x2.status === "observed").length, unobservedCaseCount: states.filter((x2) => x2.status === "unobserved").length, unavailableCaseCount: states.filter((x2) => x2.status === "unavailable").length, hasUnknownCase: states.some((x2) => x2.status === "observed" && x2.current.kind === "unknown"), meaning: "\u53EA\u7EDF\u8BA1\u672C\u9875\u89C2\u5BDF\u5230\u7684\u5408\u6210\u4EFB\u52A1\u6848\u4F8B\uFF1B\u4E0D\u662F\u5458\u5DE5\u4EBA\u6570\u3001\u53EF\u7528\u4EA7\u80FD\u3001\u5728\u5C97\u4EBA\u6570\u6216\u4F01\u4E1A\u7ECF\u8425\u6307\u6807" });
  }
  if (f.context === "sync") return freeze2({ kind: "sync", localOnly: true, formalOfflineActions: [], deviceQueueState: "not_observed", mayReplayPersonnelCommands: false, message: "\u672C\u4F8B\u6CA1\u6709\u63A5\u5165\u8BBE\u5907\u4EBA\u4E8B\u961F\u5217\u6765\u6E90\uFF1B\u672A\u77E5\u4E0D\u5F530\u6761\u3002\u6B63\u5F0F\u79BB\u7EBF\u767D\u540D\u5355\u4E3A\u7A7A\uFF0C\u91CD\u8FDE\u4E0D\u91CD\u53D1\u4EBA\u4E8B\u547D\u4EE4\u3002" });
  if (f.context === "touch" && !f.touchSubjectPresent) return freeze2({ kind: "touch", subjectPresent: false, qualificationState: "unavailable", mayStart: false, message: "\u5DF2\u6362\u4EBA\uFF0C\u65E7\u4EBA\u8D44\u6599\u548C\u672C\u9875\u4E0A\u4E0B\u6587\u5DF2\u6E05\uFF1B\u987B\u91CD\u65B0\u6838\u5F53\u524D\u4EBA\uFF0C\u4E0D\u6CBF\u7528\u4E0A\u4EBA\u8D44\u683C\u3002" });
  if (f.context === "mobile_proxy" && f.delegationRevoked) return freeze2({ kind: "limited", message: "\u672C\u4F8B\u6709\u9650\u4EE3\u529E\u5DF2\u64A4\u56DE\uFF1B\u4E0D\u663E\u793A\u539F\u672C\u4EBA\u8D44\u6599" });
  const x = takePeopleCase(selfScope.slot);
  if (x.status !== "observed" || x.employee?.id !== selfScope.employeeId || x.employee?.personId !== selfScope.personId) return freeze2({ kind: "limited", message: "\u672C\u4EBA\u7ED1\u5B9A\u8303\u56F4\u6216\u5B9E\u9645\u6765\u6E90\u5C1A\u672A\u53EF\u8BFB\uFF0C\u4E0D\u80FD\u6309\u59D3\u540D\u5339\u914D\u6216\u8865\u7A7A\u96C6\u5408" });
  if (f.context === "touch") return freeze2({ kind: "touch", subjectPresent: true, qualificationState: x.current.kind, mayStart: false, message: "\u53EA\u6838\u5F53\u524D\u4EBA\u8D44\u683C\u8BFB\u53D6\u72B6\u6001\uFF1BHR\u7EF4\u62A4\u3001\u8BA4\u8BC1\u539F\u6587\u548C\u5DE5\u8D44\u4E0D\u5728\u5171\u4EAB\u5C4F\u5C55\u793A\uFF0C\u4ECD\u987B\u73B0\u573A\u53E6\u6838\u5F00\u5DE5\u3002" });
  const history = x.attempts.filter((a) => a.status === "recorded" && a.commandCode === "qualification.approve" && a.business.payload.employee.id === selfScope.employeeId).map((a) => ({ validFrom: a.business.payload.validFrom, validTo: a.business.payload.validTo, qualificationLevel: a.business.payload.qualificationLevel, meaning: "\u5DF2\u77E5\u5386\u53F2\u767B\u8BB0\uFF0C\u4E0D\u80FD\u4EE3\u8868\u5F53\u524D\u9002\u7528\u6216\u5F00\u5DE5" }));
  return freeze2({ kind: "personal", purpose: f.context === "mobile_proxy" ? "\u6709\u9650\u4EE3\u529E\uFF1A\u4EC5\u672C\u4F8B\u540C\u5458\u5DE5\u8D44\u683C\u5386\u53F2\u6458\u8981" : "\u672C\u4EBA\uFF1A\u4EC5\u672C\u4F8B\u8D44\u683C\u5386\u53F2\u6458\u8981", localOnly: true, currentState: x.current.kind, history, assessmentOriginalsAvailable: false, internalWorkerResultsAvailable: false, payrollAvailable: false, mayStart: false, message: "\u5386\u53F2\u767B\u8BB0\u4E0E\u5F53\u524D\u6765\u6E90\u5206\u522B\u770B\uFF1B\u5176\u5B83\u72EC\u7ACB\u6848\u4F8B\u6CA1\u6709\u540C\u4E00\u5458\u5DE5\u8EAB\u4EFD\u94FE\uFF0C\u4E0D\u80FD\u6309\u540C\u540D\u62FC\u63A5\u5408\u540C\u6216\u4EFB\u804C\u3002" });
}
function professionalOriginal(s, slot, key) {
  const { s: f } = frame2(s);
  professional(f);
  if (f.context !== "desktop") throw Error("Web\u53D7\u9886\u76EE\u7684\u4E0D\u542B\u5B8C\u6574\u4E13\u4E1A\u4E1A\u52A1\u8F93\u5165");
  const x = takePeopleCase(slot);
  if (x.status !== "observed") throw Error("\u539Fowner\u6216\u8BFB\u53D6\u6743\u4E0D\u53EF\u7528");
  const a = x.attempts.find((a2) => a2.key === key);
  if (!a) throw Error("\u65E0\u51C6\u786E\u539F\u5C1D\u8BD5");
  return freeze2({ ...clone2(a), documents: null, reason: "\u6B64\u63A5\u529B\u9875\u53EA\u8BFBB/R\uFF0C\u4E0D\u6269\u5C55\u539F\u4F9D\u636E\u8BFB\u53D6\u76EE\u7684" });
}
function publishedEmployee(slot, key) {
  const x = takePeopleCase(slot);
  if (x.status !== "observed" || x.kind !== "employee" || x.current.kind !== "known") throw Error("\u987B\u5B9E\u9645\u53EF\u8BFB\u4E14\u5F53\u524D\u5DF2\u77E5\u7684\u5458\u5DE5\u6863\u6848owner");
  const a = x.attempts.find((a2) => a2.key === key);
  if (!a || a.status !== "recorded" || a.result?.kind !== "employee_archive_published") throw Error("\u524D\u6B65\u5C1A\u672A\u4EA7\u751F\u5DF2\u53D1\u5E03\u5458\u5DE5\u539F\u7ED3\u679C");
  const employee = x.current.employees.find((e) => e.id === a.result.employeeId);
  if (!employee || employee.row_version !== a.result.employeeVersion) throw Error("\u539F\u53D1\u5E03\u7ED3\u679C\u5DF2\u4E0D\u662F\u5F53\u524D\u5458\u5DE5\u7248\u672C\uFF0C\u5148\u91CD\u8BFB\u539Fowner");
  return { x, a, employee };
}
async function issueEmployeeAssignmentHandoff(s, slot, key) {
  const f = freeze2(clone2({ s, slot, key })), { v } = frame2(f.s);
  available2(v);
  professional(f.s);
  if (f.s.context !== "desktop") throw Error("\u672C\u5730\u4EA4\u63A5\u7531\u4E13\u4E1A\u7ECF\u529E\u53D1\u51FA");
  v.inFlight = true;
  try {
    const { x, a, employee } = publishedEmployee(f.slot, f.key), id = uid2(), sourceProof = { identity: { commandCode: a.commandCode, unitKey: a.unitKey, actionVariantKey: a.actionVariantKey }, key: a.key, receiptId: a.receiptId, requestDigest: a.requestDigest, resultDigest: a.resultDigest, result: clone2(a.result), currentEmployee: { id: employee.id, expectedVersion: employee.row_version, name: employee.name }, reader: { caseId: x.caseId, modelVersion: x.modelVersion, generation: x.generation, sourceReadViewId: x.sourceReadViewId, headDigest: await digest(x.headStamp) }, localOnly: true, nativeSourceUsedIssued: false }, partialPayload = { employee: { id: employee.id, expectedVersion: employee.row_version } }, packet = freeze2({ id, sourceSlot: f.slot, sourceCaseId: x.caseId, sourceHeadStamp: x.headStamp, sourceProof, destination: assignmentIdentities.register, partialPayload, missingPayloadFields: assignmentRequiredPayload.filter((k) => !Object.hasOwn(partialPayload, k)), sourceProofDigest: await digest(sourceProof) });
    if (takePeopleCase(f.slot).headStamp !== x.headStamp || v.head !== canonical(f.s)) throw Error("\u4EA4\u63A5\u6355\u83B7\u671F\u95F4\u539F\u8BFB\u53D6\u4EE3\u6B21\u6216\u6765\u6E90\u5DF2\u53D8");
    v.packets.set(id, packet);
    const n = clone2(f.s);
    n.packets.push(id);
    n.generation = inc2(n.generation);
    return store2(n, v);
  } finally {
    v.inFlight = false;
  }
}
async function acceptAssignmentPreparation(s, id) {
  const f = freeze2(clone2({ s, id })), { v } = frame2(f.s);
  available2(v);
  professional(f.s);
  if (f.s.context !== "web") throw Error("\u8BF7\u7531Web\u53D7\u9886\u4EFB\u804C\u51C6\u5907\u76EE\u7684\u6838\u539F\u4EF6");
  if (f.s.intakes.some((x) => x.packetId === id)) throw Error("\u672C\u5730\u8D44\u6599\u5DF2\u53D7\u9886\uFF0C\u8BFB\u53D6\u539F\u51C6\u5907\uFF0C\u4E0D\u91CD\u590D\u8BB0\u63A5\u6536");
  const p = packetRead(f.s, v, id), original = v.packets.get(id);
  if (p.kind !== "current") throw Error("\u539Fowner\u8BFB\u53D6\u4EE3\u6B21\u5DF2\u53D8\u6216\u4E0D\u53EF\u7528\uFF0C\u4E0D\u80FD\u6CBF\u65E7\u8D44\u6599\u63A5\u6D3B");
  v.inFlight = true;
  try {
    const { x } = publishedEmployee(original.sourceSlot, original.sourceProof.key);
    if (x.headStamp !== original.sourceHeadStamp || await digest(original.sourceProof) !== original.sourceProofDigest) throw Error("\u4EA4\u63A5\u539F\u7ED3\u679C\u6216\u5F53\u524D\u6765\u6E90\u4E0D\u7B26");
    const intake = freeze2({ localTaskId: uid2(), packetId: id, identity: assignmentIdentities.register, state: "requires_material", employee: clone2(original.partialPayload.employee), origin: clone2(original.sourceProof), partialPayload: clone2(original.partialPayload), missingPayloadFields: [...original.missingPayloadFields], missingBusinessFields: ["businessDate", "reason"], assignmentBusinessReady: false, nativeCommandIssued: false, sourceUsedIssued: false, employeeControlAbsenceProved: false, bootstrapAuthorized: false, grantsStart: false });
    if (takePeopleCase(original.sourceSlot).headStamp !== x.headStamp || v.head !== canonical(f.s)) throw Error("\u53D7\u9886\u671F\u95F4\u539F\u6765\u6E90\u6216\u8BFB\u53D6\u4EE3\u6B21\u5DF2\u53D8");
    const n = clone2(f.s);
    n.intakes.push(intake);
    n.generation = inc2(n.generation);
    return store2(n, v);
  } finally {
    v.inFlight = false;
  }
}
function readAssignmentPreparation(s, id) {
  const { s: f, v } = frame2(s);
  professional(f);
  const intake = f.intakes.find((x) => x.localTaskId === id);
  if (!intake) throw Error("\u65E0\u539F\u672C\u5730\u4EFB\u804C\u51C6\u5907");
  const p = packetRead(f, v, intake.packetId);
  if (p.kind !== "current") return freeze2({ kind: p.kind, localTaskId: id, origin: null, partialPayload: null, message: "\u539F\u6765\u6E90\u6216\u8BFB\u53D6\u4EE3\u6B21\u5DF2\u53D8\u5316\uFF0C\u5F53\u524D\u51C6\u5907\u505C\u6B62\uFF1B\u539F\u4E1A\u52A1\u7ED3\u679C\u4ECD\u7531\u539Fowner\u4FDD\u5B58" });
  return freeze2({ kind: "current", ...clone2(intake) });
}
function transitionPeopleFlow(s, action, value) {
  const { s: f, v } = frame2(s);
  available2(v);
  const n = clone2(f);
  switch (action) {
    case "context":
      if (!contexts.some((x) => x.id === value)) throw Error("\u65E0\u6B64\u672C\u5730\u7AEF\u5C97\u573A\u666F");
      n.context = value;
      break;
    case "expire":
      n.expired = true;
      break;
    case "renew_local_lease":
      n.expired = false;
      break;
    case "offline":
      n.online = false;
      break;
    case "online":
      n.online = true;
      break;
    case "revoke_proxy":
      n.delegationRevoked = true;
      break;
    case "restore_local_proxy":
      n.delegationRevoked = false;
      break;
    case "shared_swap":
      n.touchSubjectPresent = false;
      break;
    case "bind_local_subject":
      n.touchSubjectPresent = true;
      break;
    default:
      throw Error("\u672A\u77E5\u7AEF\u5C97\u8BFB\u53D6\u64CD\u4F5C");
  }
  n.generation = inc2(n.generation);
  return store2(n, v);
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/assignmentMaterialCase.mjs
var freeze3 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze3);
    Object.freeze(v);
  }
  return v;
};
var reviewAccounts = freeze3([{ accountId: "19080000-0000-4000-8000-000000000101", personId: "19080000-0000-4000-8000-000000000111", role: "author" }, { accountId: "19080000-0000-4000-8000-000000000102", personId: "19080000-0000-4000-8000-000000000112", role: "validator" }, { accountId: "19080000-0000-4000-8000-000000000103", personId: "19080000-0000-4000-8000-000000000113", role: "independent_approver" }, { accountId: "19080000-0000-4000-8000-000000000104", personId: "19080000-0000-4000-8000-000000000111", role: "author_alias" }]);

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/assignmentCase.mjs
var assignmentIdentities = Object.freeze({ register: { commandCode: "employee.assignEffective", unitKey: "UNIT515-6700e9dd0ec67adc7b71c08b", actionVariantKey: "AV458-36e838ff3b457c700b52" }, resolve: { commandCode: "employee.assignEffective", unitKey: "UNIT515-176f3f89e1975dd0b28efab2", actionVariantKey: "AV458-8460028c393f71c2f110" } });
var canonical2 = (v) => Array.isArray(v) ? "[" + v.map(canonical2).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical2(v[k])).join(",") + "}" : JSON.stringify(v);
var clone3 = (v) => structuredClone(v);
var freeze4 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze4);
    Object.freeze(v);
  }
  return v;
};
var vault3 = /* @__PURE__ */ new Map();
var version2 = "p1901-assignment.4";
function frame3(s) {
  const f = freeze4(clone3(s)), v = vault3.get(f?.caseId);
  if (!v || f.modelVersion !== version2 || v.head !== canonical2(f)) throw Error("\u539F\u4F1A\u8BDD\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u516C\u5F00\u539F\u4EF6\u8865\u7B7E");
  return { s: f, v };
}
function access3(s) {
  if (!s.permissions.read || !s.online) throw Error("\u5F53\u524D\u65E0\u539F\u4EF6\u8BFB\u53D6\u6743\u6216\u5DF2\u79BB\u7EBF");
}
function assignmentCurrent(s) {
  const f = frame3(s);
  access3(f.s);
  if (f.s.attempts.some((a) => a.status === "unknown")) return freeze4({ kind: "unknown", control: null, segments: null, frames: null });
  if (!f.s.sourceComplete) return freeze4({ kind: "incomplete", control: null, segments: null, frames: null });
  return freeze4({ kind: "known", employee: clone3(f.s.employee), control: clone3(f.s.control), segments: clone3(f.s.segments), frames: clone3(f.s.frames), assignmentCount: f.s.assignments.length, eventCount: f.s.events.length, controlAbsenceObserved: f.s.controlAbsenceObserved });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/renewalCase.mjs
var renewalIdentity = Object.freeze({ commandCode: "employee.renewContract", unitKey: "UNIT515-818acd0c7f3ad6a5fb8be62b", actionVariantKey: "AV458-7062bfee12ee0aa0d21d" });
var canonical3 = (v) => Array.isArray(v) ? "[" + v.map(canonical3).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical3(v[k])).join(",") + "}" : JSON.stringify(v);
var clone4 = (v) => structuredClone(v);
var vault4 = /* @__PURE__ */ new Map();
var version3 = "p1901-renewal.2";
var freeze5 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze5);
    Object.freeze(v);
  }
  return v;
};
function frame4(s) {
  const f = freeze5(clone4(s)), v = vault4.get(f?.caseId);
  if (!v || f.modelVersion !== version3 || v.head !== canonical3(f)) throw Error("\u7EED\u7B7E\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u4ECE\u516C\u5F00\u539F\u4EF6\u8865\u7B7E");
  return { s: f, v };
}
function access4(s) {
  if (!s.permissions.read || !s.online) throw Error("\u7EED\u7B7E\u539F\u4EF6\u5F53\u524D\u65E0\u8BFB\u53D6\u6743\u6216\u5DF2\u79BB\u7EBF");
}
function renewalCurrent(s) {
  const { s: f } = frame4(s);
  access4(f);
  if (f.attempts.some((a) => a.status === "unknown")) return freeze5({ kind: "unknown", contracts: null, renewals: null });
  if (!f.sourceComplete) return freeze5({ kind: "incomplete", contracts: null, renewals: null });
  return freeze5({ kind: "known", employee: clone4(f.employee), contracts: clone4(f.contracts), renewals: clone4(f.renewals), signedDocuments: f.signedDocuments.map((x) => ({ id: x.id, documentRootId: x.documentRootId, schemaRevisionId: x.schemaRevisionId, contentDigest: x.contentDigest, state: x.state, label: x.label, contractNumber: x.body.contractNumber })), provenanceDocuments: clone4(f.provenanceDocuments) });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/qualificationCase.mjs
var qualificationIdentity = Object.freeze({ commandCode: "qualification.approve", unitKey: "UNIT515-d3f8090dd440a567ddb87e7f", actionVariantKey: "AV460-6da08cae33ac3c7b75bb", callerMode: "interactive_subtask" });
var canonical4 = (v) => Array.isArray(v) ? "[" + v.map(canonical4).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical4(v[k])).join(",") + "}" : JSON.stringify(v);
var clone5 = (v) => structuredClone(v);
var version4 = "p1901-qualification.1";
var vault5 = /* @__PURE__ */ new Map();
var freeze6 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze6);
    Object.freeze(v);
  }
  return v;
};
function frame5(s) {
  const f = freeze6(clone5(s)), v = vault5.get(f?.caseId);
  if (!v || f.modelVersion !== version4 || v.head !== canonical4(f)) throw Error("\u8D44\u683C\u79C1\u6709\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u80FD\u4ECE\u516C\u5F00\u539F\u4EF6\u8865\u7B7E");
  return { s: f, v };
}
function access5(s) {
  if (!s.permissions.read || !s.online) throw Error("\u8D44\u683C\u539F\u4EF6\u5F53\u524D\u65E0\u8BFB\u53D6\u6743\u6216\u5DF2\u79BB\u7EBF");
}
function qualificationCurrent(s) {
  const { s: f } = frame5(s);
  access5(f);
  if (f.attempts.some((a) => a.status === "unknown")) return freeze6({ kind: "unknown", qualifications: null, frozenSnapshots: null });
  if (!f.sourceComplete) return freeze6({ kind: "incomplete", qualifications: null, frozenSnapshots: null });
  return freeze6({ kind: "known", employee: clone5(f.employee), operation: clone5(f.operation), factoryCalendar: clone5(f.factoryCalendar), qualifications: clone5(f.qualifications), frozenSnapshots: clone5(f.frozenSnapshots), provenanceSummaries: clone5(f.provenanceSummaries), approvalIsNotStartPermission: true });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/membershipCase.mjs
var membershipIdentity = Object.freeze({ commandCode: "resource.resolveTeamMembership", unitKey: "UNIT515-6954413bf1a066fad6caa7fd", actionVariantKey: "AV460-b2af487efd084a86f7a9", callerMode: "interactive_subtask" });
var canonical5 = (v) => Array.isArray(v) ? "[" + v.map(canonical5).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical5(v[k])).join(",") + "}" : JSON.stringify(v);
var clone6 = (v) => structuredClone(v);
var version5 = "p1901-membership.1";
var vault6 = /* @__PURE__ */ new Map();
var freeze7 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze7);
    Object.freeze(v);
  }
  return v;
};
var positive = (v) => typeof v === "string" && /^[1-9][0-9]{0,18}$/.test(v) && BigInt(v) <= 9223372036854775807n;
var inc3 = (v) => {
  if (!positive(v) || v === "9223372036854775807") throw Error("\u771F\u5B9EBIGINT\u5DF2\u5230\u4E0A\u9650\uFF0C\u4E0D\u820D\u5165\u6216\u7ED5\u56DE");
  return String(BigInt(v) + 1n);
};
function frame6(input) {
  const s = freeze7(clone6(input)), v = vault6.get(s?.caseId);
  if (!v || s.modelVersion !== version5 || v.head !== canonical5(s)) throw Error("\u6210\u5458\u79C1\u6709\u5B8C\u6574\u5F53\u524D\u5934\u4E0D\u7B26\uFF0C\u4E0D\u4ECE\u5F52\u6863\u7ED3\u679C\u8865\u7B7E");
  return { s, v };
}
function access6(s) {
  if (!s.online || !s.permissions.read) throw Error("\u5F53\u524D\u65E0\u6210\u5458\u7ED3\u679C\u8BFB\u53D6\u6743\u6216\u5DF2\u79BB\u7EBF");
}
function reduceMember(member, events) {
  const start = instant(member.effective_from), end = instant(member.valid_until);
  if (start === null || end === null || start >= end) throw Error("\u539F\u6210\u5458\u6709\u6548\u7A97\u4E0D\u5B8C\u6574");
  let segments = [{ from: member.effective_from, until: member.valid_until }], previous = null, lastAt = null, cancelled = false;
  for (const e of events.filter((e2) => e2.member_id === member.id)) {
    if (e.team_resource_id !== member.team_resource_id || e.employee_id !== member.employee_id || e.tenant_id !== member.tenant_id) throw Error("\u4E8B\u4EF6\u4E0E\u539F\u6210\u5458\u8D44\u6E90\u3001\u5458\u5DE5\u6216\u79DF\u6237\u4E0D\u540C\u7236");
    if (e.sequence_no !== (previous ? inc3(previous.sequence_no) : "1") || e.previous_sequence_no !== (previous?.sequence_no ?? null) || e.previous_resolution_id !== (previous?.id ?? null)) throw Error("\u540C\u6210\u5458\u5B8C\u6574\u4E8B\u4EF6\u94FE\u65AD\u88C2\u3001\u5206\u53C9\u6216\u9996\u6761NULL\u4E0D\u7B26");
    const at = instant(e.effective_at);
    if (at === null || at < start || at >= end || lastAt !== null && at < lastAt || cancelled) throw Error("\u5904\u7F6E\u8D8A\u51FA\u539F\u6210\u5458\u7A97\u3001\u65F6\u5E8F\u5012\u9000\u6216\u53D6\u6D88\u540E\u590D\u6D3B");
    if (e.action === "cancel_before_start") {
      if (previous || at !== start) throw Error("\u5F00\u59CB\u524D\u53D6\u6D88\u987B\u539F\u5F00\u59CB\u4E14\u65E0\u65E2\u6709\u5904\u7F6E");
      segments = [];
      cancelled = true;
    } else if (e.action === "close") {
      if (!segments.some((x) => instant(x.from) <= at && at < instant(x.until))) throw Error("\u6240\u9009\u65F6\u523B\u6210\u5458\u5DF2\u9000\u51FA\uFF0C\u4E0D\u91CD\u590D\u5173\u95ED");
      segments = segments.flatMap((x) => instant(x.from) >= at ? [] : instant(x.until) <= at ? [x] : [{ from: x.from, until: e.effective_at }]);
    } else if (e.action === "restore") {
      if (!previous || previous.action !== "close" || segments.some((x) => instant(x.from) <= at && at < instant(x.until))) throw Error("\u590D\u5F52\u987B\u5BF9\u5E94\u771F\u5B9E\u9000\u51FA\uFF0C\u4E0D\u8986\u76D6\u5DF2\u6709\u6548\u6210\u5458");
      const last = segments.at(-1);
      if (last && instant(last.until) === at) last.until = member.valid_until;
      else segments.push({ from: e.effective_at, until: member.valid_until });
    } else throw Error("\u672A\u77E5\u6210\u5458\u5904\u7F6E\u52A8\u4F5C");
    previous = e;
    lastAt = at;
  }
  return freeze7({ memberId: member.id, employeeId: member.employee_id, segments, cancelled, lastResolutionId: previous?.id ?? null, lastSequenceNo: previous?.sequence_no ?? null });
}
function allMembers(s) {
  if (new Set(s.resolutions.map((e) => e.id)).size !== s.resolutions.length || s.resolutions.some((e) => !s.members.some((m) => m.id === e.member_id))) throw Error("\u5B8C\u6574\u4E8B\u4EF6\u5B58\u5728\u91CD\u590D\u8EAB\u4EFD\u6216\u7F3A\u539F\u6210\u5458");
  return s.members.map((m) => {
    if (m.tenant_id !== s.tenantId || m.team_resource_id !== s.resource.id) throw Error("\u6210\u5458\u4E0D\u5C5E\u5F53\u524D\u771F\u5B9Eteam\u8D44\u6E90");
    return reduceMember(m, s.resolutions);
  });
}
function membershipCurrent(s) {
  const { s: f } = frame6(s);
  access6(f);
  if (f.attempts.some((a) => a.status === "unknown")) return freeze7({ kind: "unknown", resource: null, members: null, resolutions: null, segments: null });
  if (!f.sourceComplete) return freeze7({ kind: "incomplete", resource: null, members: null, resolutions: null, segments: null });
  return freeze7({ kind: "known", resource: clone6(f.resource), members: clone6(f.members), resolutions: clone6(f.resolutions), segments: allMembers(f), bookings: clone6(f.bookings), liveHolds: clone6(f.liveHolds), provenanceSummaries: clone6(f.provenanceSummaries), grantsStart: false });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/organizationCase.mjs
var identities2 = Object.freeze(Object.fromEntries([
  ["department", "createDraft", "UNIT515-d0b1656cd7bc954fd61648e6", "AV460-a3f67517670c780c65b4"],
  ["department", "reviseDraft", "UNIT515-dc1a761f62c26525dcc8f486", "AV460-5e3a3d107f972f283316"],
  ["department", "publishDraft", "UNIT515-3ea5dc522925e1b900cecf2a", "AV460-3620a87f93311e1c5425"],
  ["team", "createDraft", "UNIT515-61f23db53eac80ccfbb5095d", "AV460-567ba9b684041ae0c11c"],
  ["team", "reviseDraft", "UNIT515-e902b984f8241f298263328e", "AV460-76cf6301961ba22fe3c1"],
  ["team", "publishDraft", "UNIT515-94ba347d1b09d519f56f3611", "AV460-93dc6c33ab1919b71563"]
].map(([family, action, unitKey, actionVariantKey]) => [family + "." + action, Object.freeze({ commandCode: "master." + family + "." + action, unitKey, actionVariantKey, callerMode: "interactive_subtask" })])));
var clone7 = (v) => structuredClone(v);
var version6 = "p1901-organization.1";
var vault7 = /* @__PURE__ */ new Map();
var freeze8 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze8);
    Object.freeze(v);
  }
  return v;
};
function frame7(input) {
  const s = freeze8(clone7(input)), v = vault7.get(s?.caseId);
  if (!v || s.modelVersion !== version6 || v.head !== canonical(s)) throw Error("\u7EC4\u7EC7\u5B8C\u6574\u79C1\u6709\u5934\u4E0D\u7B26\uFF0C\u4E0D\u4ECE\u5F52\u6863\u7ED3\u679C\u8865\u7B7E");
  return { s, v };
}
function access7(s) {
  if (!s.permissions.read || !s.online) throw Error("\u7EC4\u7EC7\u8D44\u6599\u5F53\u524D\u65E0\u8BFB\u53D6\u6743\u6216\u5DF2\u79BB\u7EBF");
}
var rows = (s, family) => family === "department" ? s.departments : s.teams;
function organizationCurrent(s) {
  const { s: f } = frame7(s);
  access7(f);
  if (f.attempts.some((a) => a.status === "unknown")) return freeze8({ kind: "unknown", organizations: null, drafts: null, revisions: null, publications: null });
  if (!f.sourceComplete) return freeze8({ kind: "incomplete", organizations: null, drafts: null, revisions: null, publications: null });
  return freeze8({ kind: "known", family: f.family, sites: clone7(f.sites), organizations: clone7(rows(f, f.family)), departments: clone7(f.departments), drafts: clone7(f.drafts), revisions: f.revisions.map((r) => ({ id: r.id, draft_id: r.draft_id, revision_no: r.revision_no, previous_revision_id: r.previous_revision_id, content_digest: r.content_digest })), publications: clone7(f.publications), localReviews: f.localReviews.map((r) => ({ id: r.id, draftId: r.draftId, draftVersion: r.draftVersion, draftRevisionId: r.draftRevisionId, localOnly: true })), preserved: clone7(f.preserved) });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleCaseSources.mjs
var sources = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
var revision = 0;
var freeze9 = (v) => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze9);
    Object.freeze(v);
  }
  return v;
};
var sourceSlots = Object.freeze([
  ["assignment:existing", "\u5DF2\u6709\u4EFB\u804C\u539F\u5305", "existing"],
  ["assignment:bootstrap", "\u9996\u6B21\u4EFB\u804C\u539F\u5305", "bootstrap"],
  ["renewal:chain", "\u8FDE\u7EED\u7EED\u7B7E\u539F\u5305", "renewal"],
  ["renewal:boundary64", "\u957F\u53F7\u7EED\u7B7E\u539F\u5305", "renewal64"],
  ["qualification:daily", "\u8D44\u683C\u65E5\u7A97\u539F\u5305", "qualification"],
  ["membership:team", "\u8D44\u6E90\u6210\u5458\u539F\u5305", "membership"],
  ["employee:new", "\u65B0\u5458\u5DE5\u6863\u6848\u539F\u5305", "employee"],
  ["employee:amend", "\u539F\u5458\u5DE5\u5F52\u53E3\u539F\u5305", "employeeAmend"],
  ["organization:departmentNew", "\u65B0\u90E8\u95E8\u539F\u5305", "organization"],
  ["organization:departmentAmend", "\u539F\u6839\u90E8\u95E8\u539F\u5305", "organization"],
  ["organization:teamNew", "\u65B0\u884C\u653F\u73ED\u7EC4\u539F\u5305", "organization"],
  ["organization:teamAmend", "\u539F\u884C\u653F\u73ED\u7EC4\u539F\u5305", "organization"]
].map(([slot, label, view]) => Object.freeze({ slot, label, view })));
var adapters = { assignment: assignmentCurrent, renewal: renewalCurrent, qualification: qualificationCurrent, membership: membershipCurrent, employee: employeeArchiveCurrent, organization: organizationCurrent };
function registerPeopleCase(kind, profile, s) {
  const slot = kind + ":" + profile;
  if (!sourceSlots.some((x) => x.slot === slot) || !adapters[kind]) throw Error("\u672C\u5730\u6765\u6E90\u69FD\u4E0D\u5728\u51C6\u786E\u8303\u56F4");
  if (sources.get(slot)?.sourceReference === s) return;
  const captured = freeze9(structuredClone(s));
  sources.set(slot, { kind, profile, s: captured, sourceReference: s });
  revision++;
  for (const f of listeners) f();
}
var subscribePeopleCases = (f) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
var peopleCasesRevision = () => revision;
function takePeopleCase(slot) {
  const record = sources.get(slot);
  if (!record) return Object.freeze({ status: "unobserved", slot });
  const { kind, profile, s } = record;
  try {
    const current = adapters[kind](s);
    return Object.freeze({ status: "observed", slot, kind, profile, caseId: s.caseId, modelVersion: s.modelVersion, generation: s.generation, sourceReadViewId: s.sourceReadViewId, headStamp: canonical(s), current, employee: s.employee ?? null, permissions: { ...s.permissions }, attempts: s.attempts.map((a) => structuredClone(a)) });
  } catch (e) {
    return Object.freeze({ status: "unavailable", slot, reason: "\u672C\u6848\u4F8B\u5F53\u524D\u79C1\u6709\u5934\u3001\u8BFB\u53D6\u6743\u6216\u5728\u7EBF\u6761\u4EF6\u4E0D\u53EF\u7528" });
  }
}
function takeAssignmentArchiveBasis(slot, employeeRef) {
  const x = takePeopleCase(slot), record = sources.get(slot);
  if (x.status !== "observed" || x.kind !== "employee" || x.current.kind !== "known") throw Error("\u5458\u5DE5\u5F53\u524D\u6863\u6848\u6765\u6E90\u4E0D\u53EF\u8BFB");
  const employee = x.current.employees.find((e) => e.id === employeeRef.id && e.row_version === employeeRef.expectedVersion);
  if (!employee || employee.tenant_id !== record.s.tenantId) throw Error("\u5458\u5DE5\u5F15\u7528\u4E0E\u539F\u6863\u6848\u5F53\u524D\u7248\u672C\u4E0D\u7B26");
  const department = record.s.departments.find((d) => d.id === employee.department_id && d.tenant_id === employee.tenant_id);
  if (!department || department.status !== "active") throw Error("\u539F\u5F52\u53E3\u90E8\u95E8\u5F53\u524D\u7F3A\u884C\u6216\u505C\u7528");
  return freeze9(structuredClone({ caseId: x.caseId, headStamp: x.headStamp, tenantId: record.s.tenantId, employee, department, archiveDoesNotProveAssignmentAbsence: true }));
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peoplePresentation.mjs
var peoplePresentation_exports = {};
__export(peoplePresentation_exports, {
  departmentLabel: () => departmentLabel,
  employeeActionLabel: () => employeeActionLabel,
  employeeStatusLabel: () => employeeStatusLabel,
  focusPeopleSection: () => focusPeopleSection
});
var localDepartmentLabels = {
  "19050000-0000-4000-8000-000000000021": { code: "ADMIN-A", name: "\u884C\u653F\u5F52\u53E3\u4E00\u90E8\uFF08\u6F14\u793A\u540D\uFF09" },
  "19050000-0000-4000-8000-000000000022": { code: "ADMIN-B", name: "\u884C\u653F\u5F52\u53E3\u4E8C\u90E8\uFF08\u6F14\u793A\u540D\uFF09" }
};
function departmentLabel(department) {
  if (typeof department?.name === "string" && department.name.trim()) return department.name;
  const label = localDepartmentLabels[department?.id];
  return label && label.code === department.code ? label.name : "\u90E8\u95E8\u540D\u79F0\u5F85\u6838\uFF0C\u539F\u5F52\u53E3\u89C1\u4F9D\u636E";
}
var employeeStatusLabel = (status) => ({ active: "\u6863\u6848\u5728\u7528", inactive: "\u6863\u6848\u5DF2\u505C\u7528" })[status] ?? "\u6863\u6848\u72B6\u6001\u5F85\u6838";
var employeeActionLabel = (command) => ({ "master.employee.createDraft": "\u5EFA\u7ACB\u6863\u6848\u8349\u7A3F", "master.employee.reviseDraft": "\u5B8C\u6574\u4FEE\u8BA2\u8349\u7A3F", "master.employee.publishDraft": "\u53D1\u5E03\u6863\u6848\u8EAB\u4EFD" })[command] ?? "\u539F\u6863\u6848\u52A8\u4F5C";
function focusPeopleSection(ref2) {
  const target = ref2?.current;
  if (!target) return;
  target.scrollIntoView({ block: "start", behavior: "auto" });
  target.focus({ preventScroll: true });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/EmployeeArchiveCasePanel.jsx
var Field = ({ label, children }) => /* @__PURE__ */ React2.createElement("label", { className: "assignment-field" }, /* @__PURE__ */ React2.createElement("span", null, label), children);
function EmployeeArchiveCasePanel({ profile = "new", onBusyChange = () => {
}, onReturnToTasks = () => {
} }) {
  const [s, set] = useWorkspaceState("hr01-employee-archive-original-v1-" + profile, createEmployeeArchiveCase), [action, setAction] = useWorkspaceState("hr01-employee-archive-action-v1-" + profile, () => "createDraft"), [input, setInput] = useWorkspaceState("hr01-employee-archive-form-v1-" + profile, () => canReadEmployeeArchive(s) ? employeeCreateInput(s, profile) : {}), [prepared, setPrepared] = useState2(null), [checked, setChecked] = useState2(false), [busy, setBusy] = useState2(false), [response, setResponse] = useState2("normal"), [notice, setNotice] = useState2(null), [reviewer, setReviewer] = useState2("independent");
  useLayoutEffect2(() => {
    registerPeopleCase("employee", profile, s);
  }, [s]);
  const owns = ownsEmployeeArchive(s), readable = canReadEmployeeArchive(s), current = readable ? employeeArchiveCurrent(s) : null, unknown = current?.kind === "unknown", draft = s.drafts.at(-1), revision2 = s.revisions.find((r) => r.id === draft?.current_revision_id), review = s.localReviews.findLast((r) => r.draftRevisionId === revision2?.id && r.draftVersion === draft?.version), p = input.payload ?? {}, ready2 = readable && s.permissions.write && s.permissions.evidenceRead && s.sourceComplete && s.periodOpen && !unknown && !busy, currentActionComplete = action === "createDraft" ? profile === "new" && s.employees.some((e) => e.code === p.fields?.code) : draft?.state === "converted", canPrepare = ready2 && !currentActionComplete;
  const inputRef = useRef2(null), reviewRef = useRef2(null), historyRef = useRef2(null), preparedRef = useRef2(null), nextRef = useRef2(null), postActionFocus = useRef2(null), published = current?.kind === "known" && draft?.state === "converted";
  const historicalPublication = s.attempts.some((a) => a.result?.kind === "employee_archive_published"), blockedReason = !s.permissions.write ? "\u5F53\u524D\u53EA\u6709\u539F\u7ED3\u679C\u8BFB\u53D6\u804C\u8D23\uFF0C\u4E0D\u80FD\u529E\u7406\u65B0\u52A8\u4F5C\u3002" : !s.permissions.evidenceRead ? "\u5F53\u524D\u6863\u6848\u4F9D\u636E\u539F\u6587\u4E0D\u53EF\u8BFB\uFF0C\u6682\u4E0D\u80FD\u529E\u7406\u3002" : !s.sourceComplete || current?.kind === "incomplete" ? "\u5F53\u524D\u5B8C\u6574\u6863\u6848\u6765\u6E90\u672A\u9F50\uFF0C\u6682\u4E0D\u80FD\u529E\u7406\u3002" : !s.periodOpen ? "\u5F53\u524D\u529E\u7406\u671F\u95F4\u5173\u95ED\uFF0C\u6682\u4E0D\u80FD\u529E\u7406\u3002" : null;
  useLayoutEffect2(() => {
    const request = postActionFocus.current;
    if (!request) return;
    postActionFocus.current = null;
    if (request.key) {
      const target = [...historyRef.current?.querySelectorAll("[data-employee-attempt-key]") ?? []].find((el) => el.dataset.employeeAttemptKey === request.key);
      if (target) {
        target.tabIndex = -1;
        focusPeopleSection({ current: target });
        return;
      }
    }
    focusPeopleSection(request.area === "history" ? historyRef : nextRef);
  }, [s]);
  const nextMessage = unknown ? "\u5F53\u524D\u6B65\u9AA4\uFF1A\u6838\u539F\u7ED3\u679C\u3002\u4E0B\u4E00\u6B65\u53EA\u67E5\u8FD9\u6B21\u539F\u952E\uFF0C\u4E0D\u91CD\u65B0\u4FDD\u5B58\u3002" : blockedReason ? blockedReason + (historicalPublication ? "\u5DF2\u6709\u53D1\u5E03\u5386\u53F2\u4FDD\u7559\uFF0C\u8BF7\u67E5\u539F\u7ED3\u679C\u3002" : "\u8BF7\u5148\u6838\u505C\u529E\u6761\u4EF6\u4E0E\u6240\u9700\u539F\u4EF6\u3002") : published ? "\u6863\u6848\u8EAB\u4EFD\u5DF2\u53D1\u5E03\u3002\u4E0B\u4E00\u6B65\u4EA4\u4EFB\u804C\u7ECF\u529E\u8865\u9F50\u771F\u5B9E\u96C7\u4E3B\u548C\u5408\u540C\u3002" : prepared ? "\u672C\u6B21\u5B8C\u6574\u8F93\u5165\u5DF2\u6838\u3002\u4E0B\u4E00\u6B65\u786E\u8BA4\u539F\u4EF6\uFF0C\u518D\u4FDD\u5B58\u5F53\u524D\u8349\u7A3F\u6216\u53D1\u5E03\u610F\u56FE\u3002" : review ? "\u5F53\u524D\u8349\u7A3F\u5DF2\u5B8C\u6210\u672C\u5730\u590D\u6838\u3002\u4E0B\u4E00\u6B65\u8BFB\u53D6\u5F53\u524D\u53D1\u5E03\u610F\u56FE\uFF0C\u518D\u6838\u5BF9\u53D1\u5E03\u3002" : draft ? "\u6863\u6848\u8349\u7A3F\u5DF2\u4FDD\u5B58\u3002\u4E0B\u4E00\u6B65\u7531\u6821\u9A8C\u8005\u548C\u72EC\u7ACB\u6279\u51C6\u8005\u6838\u5F53\u524D\u4FEE\u8BA2\u3002" : "\u5F53\u524D\u6B65\u9AA4\uFF1A\u6838\u5BF9\u5458\u5DE5\u8EAB\u4EFD\u4E0E\u884C\u653F\u5F52\u53E3\u3002\u4E0B\u4E00\u6B65\u5EFA\u7ACB\u6863\u6848\u8349\u7A3F\u3002";
  function continueTask() {
    if (unknown || blockedReason) {
      focusPeopleSection(s.attempts.length ? historyRef : inputRef);
      return;
    }
    if (published) {
      onReturnToTasks();
      return;
    }
    focusPeopleSection(unknown ? historyRef : prepared ? preparedRef : review ? inputRef : draft ? reviewRef : inputRef);
  }
  const Notice = ({ origin }) => notice?.origin === origin ? /* @__PURE__ */ React2.createElement("p", { role: notice.error ? "alert" : "status", "aria-live": "polite" }, notice.text) : null;
  function clear() {
    setPrepared(null);
    setChecked(false);
    setNotice(null);
  }
  async function perform(origin, fn) {
    setBusy(true);
    onBusyChange(true);
    try {
      await fn();
    } catch (e) {
      setNotice({ origin, error: true, text: e.message });
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }
  function change(key, value) {
    clear();
    setInput((x) => ({ ...x, payload: { ...x.payload, [key]: value } }));
  }
  function transition(a) {
    try {
      clear();
      set(transitionEmployeeArchive(s, a));
    } catch (e) {
      setNotice({ origin: "diagnostics", error: true, text: e.message });
    }
  }
  async function load(kind) {
    clear();
    if (kind === "createDraft") {
      setAction(kind);
      setInput(employeeCreateInput(s, profile));
    } else if (kind === "reviseDraft") {
      await perform("prepare", async () => {
        setInput(await employeeReviseInput(s, draft.id, profile === "amend" ? "amend" : "corrected"));
        setAction(kind);
      });
    } else {
      setAction(kind);
      setInput(review.business);
    }
  }
  async function simulateReview() {
    clear();
    await perform("review", async () => {
      const n = await simulateEmployeeIndependentReview(s, { draft: { id: draft.id, expectedVersion: draft.version }, validatorAccountId: s.accounts[1].id, approverAccountId: s.accounts[reviewer === "independent" ? 2 : 3].id, businessDate: "2026-10-28", effectiveAt: "2026-10-28T10:00:00.123456+08:00", reason: "\u72EC\u7ACB\u6838\u539F\u5B8C\u6574\u6863\u6848\uFF0C\u53EA\u53D1\u5E03\u8EAB\u4EFD\u4E0D\u6388\u4EFB\u804C" });
      set(n);
      setNotice({ origin: "review", text: "\u672C\u5730\u4E09\u8D23\u4EFB\u89D2\u8272\u5DF2\u6838\u5F53\u524D\u4FEE\u8BA2\uFF0C\u8BB0\u5F55\u53EA\u4F9B\u672C\u4F8B\u6F14\u793A\uFF1B\u4ECD\u672A\u53D1\u5E03\u5458\u5DE5\u8EAB\u4EFD\u3002" });
    });
  }
  return /* @__PURE__ */ React2.createElement("section", { className: "assignment-case", "aria-label": "\u5458\u5DE5\u6863\u6848\u8349\u7A3F\u51C6\u786E\u539F\u5305" }, /* @__PURE__ */ React2.createElement("header", { className: "surface assignment-section" }, /* @__PURE__ */ React2.createElement("p", { className: "assignment-eyebrow" }, "HR-01 \xB7 ", profile === "amend" ? "\u539F\u5458\u5DE5\u884C\u653F\u5F52\u53E3\u53D8\u66F4" : "\u65B0\u5458\u5DE5\u6863\u6848\u5EFA\u7ACB"), /* @__PURE__ */ React2.createElement("h1", null, "\u5148\u6838\u5B8C\u6574\u6863\u6848\u8349\u7A3F\uFF0C\u72EC\u7ACB\u590D\u6838\u540E\u53D1\u5E03\u8EAB\u4EFD"), readable && /* @__PURE__ */ React2.createElement("div", { className: "people-next-step", ref: nextRef, tabIndex: -1 }, /* @__PURE__ */ React2.createElement("p", null, nextMessage), /* @__PURE__ */ React2.createElement("button", { className: "button primary", disabled: busy, onClick: continueTask }, unknown ? "\u67E5\u770B\u5F85\u6838\u539F\u7ED3\u679C" : blockedReason ? s.attempts.length ? "\u67E5\u770B\u539F\u7ED3\u679C\u4E0E\u505C\u529E\u539F\u56E0" : "\u67E5\u770B\u7F3A\u9879\u4E0E\u529E\u7406\u6761\u4EF6" : published ? "\u8FD4\u56DE\u4EFB\u52A1\u63A5\u529B\uFF0C\u7EE7\u7EED\u4EFB\u804C\u51C6\u5907" : prepared ? "\u7EE7\u7EED\u4FDD\u5B58\u524D\u6838\u5BF9" : draft && !review ? "\u524D\u5F80\u72EC\u7ACB\u590D\u6838" : "\u524D\u5F80\u6863\u6848\u6838\u5BF9")), /* @__PURE__ */ React2.createElement("p", null, "\u7ECF\u529E\u6838\u8EAB\u4EFD\u8D44\u6599\u4E0E\u5F52\u53E3 \u2192 \u5EFA\u7ACB\u771F\u5B9E\u8349\u7A3F \u2192 \u5B8C\u6574\u4FEE\u8BA2\u5E76\u4FDD\u65E7\u7248 \u2192 \u6821\u9A8C\u8005\u548C\u72EC\u7ACB\u6279\u51C6\u8005\u6838\u5F53\u524D\u7248\u672C \u2192 \u53D1\u5E03\u6863\u6848 \u2192 \u4EFB\u804C\u3001\u8D26\u53F7\u548C\u8D44\u683C\u53E6\u529E\u3002"), /* @__PURE__ */ React2.createElement("p", null, "\u6863\u6848\u5F52\u53E3\u4E0D\u662F\u5B9E\u9645\u4EFB\u804C\uFF1B\u672C\u9875\u53D1\u5E03\u4E0D\u521B\u5EFA\u4EFB\u804C\u63A7\u5236\u3001\u4E0D\u632A\u5386\u53F2\u5DE5\u8D44\u3001\u4E0D\u6388\u8D26\u53F7\u6216\u5F00\u5DE5\u8D44\u683C\u3002\u5168\u90E8\u4E3A\u72EC\u7ACB\u5408\u6210\u8D44\u6599\u4E0E\u672C\u5730\u89D2\u8272\u6F14\u793A\uFF0C\u672A\u63A5\u6B63\u5F0F\u7B7E\u53D1\u6216\u771F\u5B9E\u4EBA\u4E8B\u670D\u52A1\u3002"), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u6863\u6848\u5408\u6210\u89C2\u5BDF\u4E0E\u6743\u9650"), /* @__PURE__ */ React2.createElement("div", { className: "assignment-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !owns || busy, onClick: () => transition(s.permissions.read ? "revoke_all" : "restore_read") }, s.permissions.read ? "\u6A21\u62DF\u64A4\u9500\u6863\u6848\u5168\u90E8\u8BFB\u53D6\u6743" : "\u6062\u590D\u672C\u4F8B\u6863\u6848\u8BFB\u53D6\uFF08\u4ECD\u53EA\u8BFB\uFF09"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !owns || busy || s.permissions.write, onClick: () => transition("restore_write") }, "\u72EC\u7ACB\u6062\u590D\u672C\u4F8B\u6863\u6848\u529E\u7406\u804C\u8D23"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !owns || busy, onClick: () => transition(s.permissions.evidenceRead ? "revoke_evidence" : "restore_evidence") }, s.permissions.evidenceRead ? "\u6A21\u62DF\u64A4\u9500\u6863\u6848\u4F9D\u636E\u539F\u6587\u6743" : "\u72EC\u7ACB\u6062\u590D\u672C\u4F8B\u6863\u6848\u4F9D\u636E\u539F\u6587"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !owns || busy, onClick: () => transition(s.sourceComplete ? "incomplete" : "complete") }, s.sourceComplete ? "\u6A21\u62DF\u6863\u6848\u6765\u6E90\u7F3A\u9875" : "\u8BFB\u53D6\u672C\u4F8B\u5B8C\u6574\u6863\u6848\u6765\u6E90"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !owns || busy, onClick: () => transition(s.periodOpen ? "close_period" : "open_period") }, s.periodOpen ? "\u6A21\u62DF\u5173\u95ED\u6863\u6848\u671F\u95F4" : "\u6062\u590D\u672C\u4F8B\u6863\u6848\u671F\u95F4"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !owns || busy, onClick: () => transition(s.online ? "offline" : "online") }, s.online ? "\u6A21\u62DF\u6863\u6848\u79BB\u7EBF" : "\u6062\u590D\u672C\u4F8B\u6863\u6848\u5728\u7EBF")), /* @__PURE__ */ React2.createElement(Notice, { origin: "diagnostics" }))), !owns ? /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React2.createElement("h2", null, "\u539F\u6848\u4F8B\u79C1\u6709\u5934\u5DF2\u4E0D\u53EF\u8FBE"), /* @__PURE__ */ React2.createElement("p", null, "\u4FDD\u5F52\u6863\uFF0C\u4E0D\u4ECE\u65E7\u7ED3\u679C\u91CD\u5EFA\u5F53\u524D\u4E8B\u5B9E\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "button", onClick: () => {
    clear();
    const n = createEmployeeArchiveCase();
    set(n);
    setAction("createDraft");
    setInput(employeeCreateInput(n, profile));
  } }, "\u53E6\u5F00\u72EC\u7ACB\u6863\u6848\u5408\u6210\u6848\u4F8B")) : !readable ? /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React2.createElement("h2", null, "\u6863\u6848\u8D44\u6599\u5F53\u524D\u4E0D\u53EF\u8BFB"), /* @__PURE__ */ React2.createElement("p", null, "\u6062\u590D\u8BFB\u53D6\u540E\u4ECD\u987B\u5206\u522B\u6838\u529E\u7406\u548C\u4F9D\u636E\u539F\u6587\u804C\u8D23\u3002")) : /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React2.createElement("h2", null, "\u5458\u5DE5\u8EAB\u4EFD\u4E0E\u8349\u7A3F\u5F53\u524D\u89C2\u5BDF"), current.kind !== "known" ? /* @__PURE__ */ React2.createElement("p", { role: "status" }, unknown ? "\u539F\u6863\u6848\u7ED3\u679C\u672A\u77E5\uFF0C\u53EA\u6CBF\u539F\u952E\u6838\u56DE\u6267\uFF1B\u5F53\u524D\u5458\u5DE5\u548C\u8349\u7A3F\u4E0D\u88650\u6761\u3002" : "\u5B8C\u6574\u6863\u6848\u6765\u6E90\u672A\u9F50\uFF0C\u5F53\u524D\u96C6\u5408\u672A\u77E5\u3002") : /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("p", null, "\u5F53\u524D\u5177\u540D\u5458\u5DE5 ", current.employees.length, " \u4EBA\uFF0C\u8349\u7A3F ", current.drafts.length, " \u4EFD\uFF1B\u8349\u7A3F\u4E0E\u6B63\u5F0F\u5458\u5DE5\u6570\u91CF\u5206\u5F00\u3002"), /* @__PURE__ */ React2.createElement("ul", null, current.drafts.map((d, i) => /* @__PURE__ */ React2.createElement("li", { key: d.id }, "\u7B2C", i + 1, "\u4EFD\u6863\u6848\u8349\u7A3F \xB7 ", d.state === "converted" ? "\u5DF2\u53D1\u5E03\u6863\u6848\u8EAB\u4EFD" : "\u5C1A\u672A\u53D1\u5E03", "\u3002"))), /* @__PURE__ */ React2.createElement("ul", { className: "people-employee-roster" }, current.employees.map((e) => /* @__PURE__ */ React2.createElement("li", { key: e.id }, /* @__PURE__ */ React2.createElement("strong", null, e.name), /* @__PURE__ */ React2.createElement("p", null, "\u5458\u5DE5\u53F7\uFF1A", e.code, " \xB7 ", employeeStatusLabel(e.status)), /* @__PURE__ */ React2.createElement("p", null, "\u884C\u653F\u5F52\u53E3\uFF1A", departmentLabel(s.departments.find((d) => d.id === e.department_id))), /* @__PURE__ */ React2.createElement("p", null, "\u5B9E\u9645\u4EFB\u804C\u53E6\u884C\u6838\u5BF9\u3002")))), /* @__PURE__ */ React2.createElement("p", { className: "people-local-name-note" }, "\u672A\u8F7D\u6B63\u5F0F\u90E8\u95E8\u540D\u79F0\u7684\u672C\u5730\u8D44\u6599\u4F7F\u7528\u6807\u660E\u7684\u6F14\u793A\u540D\uFF1B\u5B9E\u9645\u5F52\u53E3\u4ECD\u6309\u539F\u90E8\u95E8\u5F15\u7528\u6838\u5BF9\u3002")), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u4F9D\u636E\u4E0E\u7248\u672C\uFF1A\u6863\u6848\u5B8C\u6574\u5F53\u524D\u89C2\u5BDF"), /* @__PURE__ */ React2.createElement("pre", { className: "employee-archive-current" }, JSON.stringify(current, null, 2)))), /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section", ref: inputRef, tabIndex: -1 }, /* @__PURE__ */ React2.createElement("h2", null, "\u672C\u6B21\u6863\u6848\u6838\u5BF9"), /* @__PURE__ */ React2.createElement("div", { className: "assignment-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !ready2, onClick: () => load("createDraft") }, "\u8BFB\u53D6\u672C\u4F8B\u521B\u5EFA\u8349\u7A3F\u539F\u4EF6"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !ready2 || !draft || draft.state === "converted", onClick: () => load("reviseDraft") }, "\u8BFB\u53D6\u5F53\u524D\u8349\u7A3F\u7684\u5B8C\u6574\u6838\u6B63\u539F\u4EF6"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !ready2 || !review || draft?.state === "converted", onClick: () => load("publishDraft") }, "\u8BFB\u53D6\u5DF2\u590D\u6838\u7684\u5F53\u524D\u53D1\u5E03\u610F\u56FE")), /* @__PURE__ */ React2.createElement("p", null, "\u65B0\u5458\u5DE5\u8EAB\u4EFD\u5728\u53D1\u5E03\u540E\u4EA7\u751F\uFF0C\u8349\u7A3F\u4FDD\u5B58\u4E0D\u6388\u4EFB\u804C\u6216\u5F00\u5DE5\u8D44\u683C\u3002"), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u51C6\u786E\u52A8\u4F5C\u4E0E\u539F\u5B57\u6BB5"), /* @__PURE__ */ React2.createElement("p", null, identities[action].commandCode)), p.fields && /* @__PURE__ */ React2.createElement("div", { className: "assignment-form" }, /* @__PURE__ */ React2.createElement(Field, { label: "\u5458\u5DE5\u7F16\u7801" }, /* @__PURE__ */ React2.createElement("input", { "aria-label": "\u6863\u6848\u5458\u5DE5\u7F16\u7801", value: p.fields.code, disabled: busy || unknown || !s.permissions.write, onChange: (e) => change("fields", { ...p.fields, code: e.target.value }) })), /* @__PURE__ */ React2.createElement(Field, { label: "\u6863\u6848\u59D3\u540D" }, /* @__PURE__ */ React2.createElement("input", { "aria-label": "\u6863\u6848\u5458\u5DE5\u59D3\u540D", value: p.fields.name, disabled: busy || unknown || !s.permissions.write, onChange: (e) => change("fields", { ...p.fields, name: e.target.value }) })), /* @__PURE__ */ React2.createElement(Field, { label: "\u884C\u653F\u5F52\u53E3\u90E8\u95E8" }, /* @__PURE__ */ React2.createElement("input", { "aria-label": "\u6863\u6848\u884C\u653F\u5F52\u53E3\u90E8\u95E8", value: departmentLabel(s.departments.find((x) => x.id === p.fields.departmentId?.id)), readOnly: true })), /* @__PURE__ */ React2.createElement(Field, { label: "\u539F\u5165\u804C\u65E5\u671F" }, /* @__PURE__ */ React2.createElement("input", { value: p.fields.hiredOn ?? "\u539F\u8D44\u6599\u660E\u786E\u672A\u8BB0\u8F7D\uFF0C\u4E1A\u52A1\u5B57\u6BB5\u7701\u7565", readOnly: true }))), p.fields && /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u4F9D\u636E\u4E0E\u7248\u672C\uFF1A\u539F\u90E8\u95E8\u5F15\u7528"), /* @__PURE__ */ React2.createElement("pre", { className: "employee-archive-department-evidence" }, JSON.stringify(s.permissions.evidenceRead ? { department: s.departments.find((x) => x.id === p.fields.departmentId?.id), originalInput: p.fields.departmentId } : { department: null, originalInput: null, restrictedOriginals: true }, null, 2))), /* @__PURE__ */ React2.createElement(Field, { label: "\u529E\u7406\u539F\u56E0" }, /* @__PURE__ */ React2.createElement("textarea", { "aria-label": "\u6863\u6848\u529E\u7406\u539F\u56E0", value: input.reason ?? "", disabled: busy || unknown || !s.permissions.write, onChange: (e) => {
    clear();
    setInput((x) => ({ ...x, reason: e.target.value }));
  } })), /* @__PURE__ */ React2.createElement("p", null, "\u4FEE\u6539\u5B57\u6BB5\u540E\u987B\u6838\u5BF9\u539F\u4F9D\u636E\uFF1B\u4FDD\u5B58\u4E0D\u7B49\u6279\u51C6\u3002\u4FEE\u8BA2\u4F1A\u66FF\u6362\u6574\u4EFD\u8349\u7A3F\uFF0C\u8BF7\u6838\u5BF9\u5168\u90E8\u5185\u5BB9\u3002"), /* @__PURE__ */ React2.createElement("div", { "aria-live": "polite" }, !s.permissions.write && /* @__PURE__ */ React2.createElement("p", { role: "status" }, "\u5F53\u524D\u4EC5\u53EF\u67E5\u9605\u539F\u7ED3\u679C\uFF1B\u529E\u7406\u804C\u8D23\u987B\u72EC\u7ACB\u6062\u590D\u3002"), !s.permissions.evidenceRead && /* @__PURE__ */ React2.createElement("p", { role: "status" }, "\u539F\u4F9D\u636E\u5F53\u524D\u4E0D\u53EF\u8BFB\uFF1B\u7ED3\u679C\u8BFB\u53D6\u6743\u4E0D\u4EE3\u66FF\u539F\u6587\u6743\u3002"), !s.sourceComplete && /* @__PURE__ */ React2.createElement("p", { role: "status" }, "\u5F53\u524D\u5B8C\u6574\u6765\u6E90\u672A\u9F50\uFF0C\u5148\u8865\u539F\u4EF6\u518D\u529E\u7406\u3002"), !s.periodOpen && /* @__PURE__ */ React2.createElement("p", { role: "status" }, "\u5F53\u524D\u529E\u7406\u671F\u95F4\u5173\u95ED\uFF0C\u4EA4\u8D1F\u8D23\u4EBA\u6838\u5141\u8BB8\u7684\u540E\u7EE7\u3002")), /* @__PURE__ */ React2.createElement("button", { className: "button primary", disabled: !canPrepare, onClick: () => perform("prepare", async () => {
    clear();
    setPrepared(await prepareEmployeeArchive(s, action, input));
  }) }, currentActionComplete ? "\u6B64\u539F\u4EF6\u5DF2\u5B8C\u6210\uFF0C\u8BF7\u8BFB\u53D6\u539F\u7ED3\u679C" : "\u6838\u5BF9\u5458\u5DE5\u6863\u6848"), /* @__PURE__ */ React2.createElement(Notice, { origin: "prepare" })), prepared && /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section", ref: preparedRef, tabIndex: -1 }, /* @__PURE__ */ React2.createElement("h2", null, "\u672C\u6B21\u539F\u8F93\u5165\u4E0E\u6765\u6E90\u6355\u83B7"), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u8BFB\u53D6\u6863\u6848\u5B8C\u6574\u51C6\u5907"), /* @__PURE__ */ React2.createElement("pre", { className: "employee-archive-prepared" }, JSON.stringify(prepared, null, 2))), /* @__PURE__ */ React2.createElement("label", { className: "assignment-check" }, /* @__PURE__ */ React2.createElement("input", { type: "checkbox", checked, disabled: busy, onChange: (e) => setChecked(e.target.checked) }), "\u5DF2\u6838\u672C\u6B21\u5B8C\u6574\u539F\u4EF6\uFF1B\u6B64\u52FE\u9009\u4E0D\u6388\u6279\u51C6"), /* @__PURE__ */ React2.createElement(Field, { label: "\u6863\u6848\u672C\u5730\u54CD\u5E94\u5206\u652F" }, /* @__PURE__ */ React2.createElement("select", { "aria-label": "\u6863\u6848\u54CD\u5E94\u5206\u652F", value: response, disabled: busy, onChange: (e) => setResponse(e.target.value) }, /* @__PURE__ */ React2.createElement("option", { value: "normal" }, "\u6B63\u5E38\u53D6\u5F97\u539F\u7ED3\u679C"), /* @__PURE__ */ React2.createElement("option", { value: "found" }, "\u5DF2\u767B\u8BB0\u4F46\u54CD\u5E94\u4E22\u5931"), /* @__PURE__ */ React2.createElement("option", { value: "not_found" }, "\u672A\u67E5\u5F97\u539F\u7ED3\u679C"))), /* @__PURE__ */ React2.createElement("button", { className: "button primary", disabled: !canPrepare || !checked, onClick: () => perform("execute", async () => {
    const n = await executeEmployeeArchive(s, prepared, { loseResponse: response !== "normal", commit: response !== "not_found" });
    const latest = n.attempts.at(-1);
    postActionFocus.current = latest.status === "unknown" ? { area: "history", key: latest.key } : { area: "next" };
    set(n);
    clear();
  }) }, action === "publishDraft" ? "\u53D1\u5E03\u5458\u5DE5\u6863\u6848" : action === "reviseDraft" ? "\u4FDD\u5B58\u6863\u6848\u6838\u6B63" : "\u4FDD\u5B58\u6863\u6848\u8349\u7A3F"), /* @__PURE__ */ React2.createElement(Notice, { origin: "execute" })), /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section", ref: reviewRef, tabIndex: -1 }, /* @__PURE__ */ React2.createElement("h2", null, "\u5F53\u524D\u8349\u7A3F\u7684\u72EC\u7ACB\u672C\u5730\u590D\u6838"), /* @__PURE__ */ React2.createElement("p", null, "\u6821\u9A8C\u8005\u4E0E\u6279\u51C6\u8005\u5206\u522B\u6838\u5F53\u524D\u4FEE\u8BA2\u3001\u539F\u4F9D\u636E\u3001\u884C\u653F\u5F52\u53E3\u548C\u5B8C\u6574\u53D1\u5E03\u610F\u56FE\u3002\u4E0B\u5217\u6B65\u9AA4\u53EA\u751F\u6210\u672C\u4F8B\u7684\u89D2\u8272\u6F14\u793A\u8BB0\u5F55\uFF0C\u4E0D\u662F\u6B63\u5F0F\u4F01\u4E1A\u6279\u51C6\uFF1B\u4E0D\u6539\u53D8\u8349\u7A3F\u6B63\u6587\u6216\u4EA7\u751F\u5458\u5DE5\u8EAB\u4EFD\u3002\u518D\u4FEE\u8BA2\u987B\u91CD\u65B0\u590D\u6838\u3002"), /* @__PURE__ */ React2.createElement(Field, { label: "\u672C\u5730\u72EC\u7ACB\u6279\u51C6\u8D23\u4EFB\u573A\u666F" }, /* @__PURE__ */ React2.createElement("select", { "aria-label": "\u6863\u6848\u72EC\u7ACB\u8D23\u4EFB\u573A\u666F", value: reviewer, disabled: busy || unknown || !s.permissions.write, onChange: (e) => setReviewer(e.target.value) }, /* @__PURE__ */ React2.createElement("option", { value: "independent" }, "\u4F5C\u8005\u3001\u6821\u9A8C\u8005\u3001\u6279\u51C6\u8005\u662F\u4E09\u540D\u72EC\u7ACB\u81EA\u7136\u4EBA"), /* @__PURE__ */ React2.createElement("option", { value: "alias" }, "\u6279\u51C6\u8D26\u53F7\u4E0D\u540C\u4F46\u4E0E\u4F5C\u8005\u662F\u540C\u4E00\u81EA\u7136\u4EBA\uFF08\u5E94\u62D2\u7EDD\uFF09"))), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: !ready2 || !draft || draft.state === "converted", onClick: simulateReview }, "\u6F14\u793A\u72EC\u7ACB\u89D2\u8272\u6838\u5F53\u524D\u8349\u7A3F"), /* @__PURE__ */ React2.createElement(Notice, { origin: "review" }), review && /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u8BFB\u53D6\u5F53\u524D\u672C\u5730\u590D\u6838\u8BB0\u5F55\u53CA\u5B8C\u6574\u53D1\u5E03\u610F\u56FE"), /* @__PURE__ */ React2.createElement("pre", { className: "employee-archive-review" }, JSON.stringify(s.permissions.evidenceRead ? review : { id: review.id, documents: null, restrictedOriginals: true }, null, 2)))), /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section", ref: historyRef, tabIndex: -1 }, /* @__PURE__ */ React2.createElement("h2", null, "\u6863\u6848\u539F\u5C1D\u8BD5\u4E0E\u539F\u7ED3\u679C"), s.attempts.map((a, i) => /* @__PURE__ */ React2.createElement("article", { className: "assignment-attempt", key: a.key, "data-employee-attempt-key": a.key }, /* @__PURE__ */ React2.createElement("h3", null, "\u6863\u6848\u7B2C", i + 1, "\u6B21 \xB7 ", employeeActionLabel(a.commandCode), " \xB7 ", a.status === "recorded" ? "\u5DF2\u6709\u539F\u7ED3\u679C" : "\u7ED3\u679C\u672A\u77E5"), /* @__PURE__ */ React2.createElement("p", null, "\u6B64\u5C1D\u8BD5\u4FDD\u539F\u8EAB\u4EFD\u4E0E\u539F\u7ED3\u679C\uFF0C\u6062\u590D\u53EA\u67E5\u539F\u56DE\u6267\u3002"), a.result && /* @__PURE__ */ React2.createElement("p", null, a.result.employeeId === null ? "\u5C1A\u672A\u4EA7\u751F\u5458\u5DE5\u8EAB\u4EFD\uFF1B\u53EA\u6709\u771F\u5B9E\u8349\u7A3F\u4E0E\u4FEE\u8BA2\u3002" : a.result.kind === "employee_archive_published" ? "\u672C\u6B21\u5DF2\u53D1\u5E03\u6863\u6848\u8EAB\u4EFD\uFF1B\u4EFB\u804C\u3001\u8D26\u53F7\u548C\u8D44\u683C\u4ECD\u7531\u5404\u6D41\u7A0B\u53E6\u529E\u3002" : "\u9488\u5BF9\u5DF2\u5B58\u5728\u5458\u5DE5\u7684\u8349\u7A3F\uFF1B\u539F\u5458\u5DE5\u7248\u672C\u5C1A\u672A\u53D8\u5316\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "button", disabled: busy, onClick: () => {
    try {
      const n = lookupEmployeeArchive(s, a.key);
      postActionFocus.current = { area: "history", key: a.key };
      set(n);
      setNotice({ origin: a.key, text: n.attempts.find((x) => x.key === a.key).status === "unknown" ? "\u5C1A\u672A\u67E5\u5F97\u539F\u7ED3\u679C\uFF0C\u4FDD\u539F\u952E\u672A\u77E5\uFF1B\u4E0D\u91CD\u529E\u6216\u4F2A\u9020\u8EAB\u4EFD\u3002" : "\u5DF2\u8BFB\u53D6\u8BE5\u6B21\u539F\u7ED3\u679C\uFF0C\u540E\u7B14\u5F85\u6838\u4FDD\u6301\u539F\u72B6\u6001\u3002" });
    } catch (e) {
      setNotice({ origin: a.key, error: true, text: e.message });
    }
  } }, "\u6CBF\u6B64\u6863\u6848\u539F\u8EAB\u4EFD\u539F\u952E\u8BFB\u53D6"), /* @__PURE__ */ React2.createElement(Notice, { origin: a.key }), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u8BFB\u53D6\u6863\u6848\u7B2C", i + 1, "\u6B21\u5B8C\u6574\u8F93\u5165\u4E0E\u7ED3\u679C"), /* @__PURE__ */ React2.createElement("pre", { className: "employee-archive-original" }, JSON.stringify(employeeArchiveOriginal(s, a.key), null, 2)))))), /* @__PURE__ */ React2.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React2.createElement("h2", null, "\u540E\u7EE7\u4EFB\u804C\u4E0E\u8D44\u683C\u53E6\u529E"), /* @__PURE__ */ React2.createElement("p", null, "\u53D1\u5E03\u53EA\u786E\u8BA4\u6863\u6848\u8EAB\u4EFD\u6216\u884C\u653F\u5F52\u53E3\u3002\u4EFB\u804C\u5C97\u4F4D\u6309\u771F\u5B9E\u5458\u5DE5\uFF0F\u96C7\u4E3B\uFF0Fscope\u767B\u8BB0\uFF1B\u8D44\u683C\u53CA\u8D44\u6E90\u6682\u505C\u53E6\u6838\u3002\u539F\u52B3\u52A8\u5DE5\u8D44\u4F7F\u7528\u5F53\u65F6\u51BB\u7ED3\u6765\u6E90\uFF0C\u4E0D\u968F\u672C\u6B21\u6863\u6848\u53D8\u5316\u91CD\u5199\u3002KB-D09\u3001KB-R20\u53CAAI\u53EA\u80FD\u89E3\u91CA\u83B7\u6743\u5DEE\u5F02\uFF0C\u4E0D\u4EE3\u72EC\u7ACB\u8D23\u4EFB\u6216\u6279\u51C6\u3002"), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u4FDD\u7559\u539F\u4EFB\u804C\u3001\u8D26\u53F7\u3001\u8D44\u683C\u548C\u5DE5\u8D44"), /* @__PURE__ */ React2.createElement("pre", { className: "employee-archive-history" }, JSON.stringify(s.preserved, null, 2))))));
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/PeopleFlowPanel.jsx
import React3, { useLayoutEffect as useLayoutEffect3, useRef as useRef3, useState as useState3, useSyncExternalStore } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/node_modules/react/index.js";

// audit:excluded-material-panel
function Excluded() {
  return null;
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/岗位呈现改稿源码与原件独审/原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/PeopleFlowPanel.jsx
var stateLabel = { known: "\u5F53\u524D\u5DF2\u77E5", unknown: "\u539F\u7ED3\u679C\u5F85\u6838", incomplete: "\u6765\u6E90\u672A\u9F50", unobserved: "\u5C1A\u672A\u8BFB\u53D6\u6B64\u6848\u4F8B", unavailable: "\u5F53\u524D\u4E0D\u53EF\u8BFB", observed: "\u5DF2\u8BFB\u53D6" };
var fieldLabel = { departmentId: "\u5B9E\u9645\u4EFB\u804C\u90E8\u95E8", positionId: "\u5C97\u4F4D", siteId: "\u5382\u533A", assignmentKind: "\u4E3B\u5C97\uFF0F\u517C\u5C97\uFF0F\u4E34\u5C97\u7C7B\u522B", validFrom: "\u771F\u5B9E\u751F\u6548\u65F6\u523B", legalEntityId: "\u771F\u5B9E\u96C7\u4E3B", employeeControl: "\u5F53\u524D\u4EFB\u804C\u63A7\u5236\u6216\u786E\u8BC1\u7F3A\u884C", bootstrapAuthority: "\u9996\u6B21\u767B\u8BB0\u6388\u6743", assignmentPolicy: "\u5F53\u524D\u4EFB\u804C\u653F\u7B56\u539F\u4EF6", completePriorAssignmentSet: "\u5B8C\u6574\u65E7\u4EFB\u804C\u96C6\u5408", impactSnapshotId: "\u5B8C\u6574\u5F71\u54CD\u5FEB\u7167" };
function PeopleFlowPanel({ onBusyChange = () => {
}, onRestrictedChange = () => {
}, onOpenCase = () => {
} }) {
  useSyncExternalStore(subscribePeopleCases, peopleCasesRevision, peopleCasesRevision);
  const [s, set] = useWorkspaceState("hr01-people-flow-v1", createPeopleFlow), [busy, setBusy] = useState3(false), [notice, setNotice] = useState3(""), [original, setOriginal] = useState3(null);
  const view = ownsPeopleFlow(s) ? peopleFlowView(s) : { kind: "unavailable", message: "\u672C\u5730\u63A5\u529Bowner\u4E0D\u53EF\u8FBE\uFF0C\u4FDD\u7559\u539F\u8D44\u6599\uFF0C\u4E0D\u4ECE\u5F52\u6863\u91CD\u5EFA" };
  useLayoutEffect3(() => {
    onRestrictedChange(s.context !== "desktop");
    setOriginal(null);
  }, [s.caseId, s.context, s.expired, s.online]);
  const casesRef = useRef3(null), packetsRef = useRef3(null), intakesRef = useRef3(null), readyEmployee = view.kind === "professional" && view.cases.some((c) => c.attempts?.some((a) => a.canHandoff && !view.packets.some((p) => p.kind === "current" && p.sourceSlot === c.slot && p.sourceProof?.key === a.key))), currentPackets = view.kind === "professional" && view.packets.some((p) => p.kind === "current"), currentIntakes = view.kind === "professional" && view.intakes.some((i) => i.kind === "current");
  function transition(action, value) {
    try {
      set(transitionPeopleFlow(s, action, value));
      setOriginal(null);
      setNotice("");
    } catch (e) {
      setNotice(e.message);
    }
  }
  async function perform(fn) {
    setBusy(true);
    onBusyChange(true);
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }
  return /* @__PURE__ */ React3.createElement("section", { className: "assignment-case people-flow", "aria-label": "\u4EBA\u4E8B\u4EFB\u52A1\u63A5\u529B\u4E0E\u7AEF\u5C97\u8BFB\u53D6" }, /* @__PURE__ */ React3.createElement("header", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("p", { className: "assignment-eyebrow" }, "HR-01 \xB7 \u672C\u5730\u5408\u6210\u6F14\u793A"), /* @__PURE__ */ React3.createElement("h1", null, "\u4ECE\u5DF2\u6838\u7684\u4EBA\u4E8B\u7ED3\u679C\uFF0C\u7EE7\u7EED\u4E0B\u4E00\u4F4D\u8D1F\u8D23\u4EBA\u7684\u4EFB\u52A1"), /* @__PURE__ */ React3.createElement("p", null, "\u6838\u5DF2\u53D1\u5E03\u8EAB\u4EFD \u2192 \u4EA4\u4EFB\u804C\u7ECF\u529E\u8865\u96C7\u4E3B\u4E0E\u5408\u540C \u2192 \u72EC\u7ACB\u590D\u6838\u540E\u529E\u7406\u3002\u6863\u6848\u53D1\u5E03\u4E0D\u81EA\u52A8\u6388\u4EFB\u804C\u6216\u5F00\u5DE5\u3002"), view.kind === "professional" && /* @__PURE__ */ React3.createElement("div", { className: "people-next-step" }, /* @__PURE__ */ React3.createElement("p", null, s.context === "desktop" ? readyEmployee ? "\u5F53\u524D\u5DF2\u6709\u5C1A\u672A\u4EA4\u63A5\u7684\u5458\u5DE5\u8EAB\u4EFD\u3002\u4E0B\u4E00\u6B65\u6838\u539F\u7ED3\u679C\uFF0C\u518D\u4EA4\u4EFB\u804C\u51C6\u5907\u3002" : currentIntakes ? "\u672C\u6B21\u8EAB\u4EFD\u5DF2\u53D7\u9886\u3002\u4E0B\u4E00\u6B65\u67E5\u770B\u4EFB\u804C\u529E\u7406\u8FDB\u5EA6\u4E0E\u5F53\u524D\u6750\u6599\u3002" : currentPackets ? "\u672C\u6B21\u8EAB\u4EFD\u5DF2\u4EA4\u51FA\u3002\u4E0B\u4E00\u8D23\u4EFB\uFF1AWeb\u534F\u540C\u5C97\u4F4D\u53D7\u9886\u4EFB\u804C\u8D44\u6599\u3002" : "\u5F53\u524D\u6B65\u9AA4\uFF1A\u8BFB\u53D6\u5458\u5DE5\u6863\u6848\u3002\u4E0B\u4E00\u6B65\u5148\u6838\u5DF2\u53D1\u5E03\u8EAB\u4EFD\uFF0C\u518D\u4EA4\u4EFB\u804C\u51C6\u5907\u3002" : view.intakes.length ? "\u5DF2\u6709\u53D7\u9886\u8BB0\u5F55\u3002\u4E0B\u4E00\u6B65\u67E5\u770B\u5F53\u524D\u4EFB\u804C\u529E\u7406\u8FDB\u5EA6\u53CA\u9700\u91CD\u6838\u7684\u6765\u6E90\u3002" : "\u5F53\u524D\u6B65\u9AA4\uFF1A\u53D7\u9886\u5458\u5DE5\u8EAB\u4EFD\u3002\u4E0B\u4E00\u6B65\u8865\u9F50\u672C\u6B21\u4EFB\u804C\u8D44\u6599\u3002"), /* @__PURE__ */ React3.createElement("button", { className: "button primary", "data-people-flow-employee-entry": s.context === "desktop" ? "true" : void 0, disabled: busy, onClick: () => s.context === "desktop" ? readyEmployee ? focusPeopleSection(casesRef) : currentIntakes ? focusPeopleSection(intakesRef) : currentPackets ? focusPeopleSection(packetsRef) : onOpenCase("employee", "employee:new") : focusPeopleSection(view.intakes.length ? intakesRef : packetsRef) }, s.context === "desktop" ? readyEmployee ? "\u67E5\u770B\u5F85\u63A5\u529B\u5458\u5DE5" : currentIntakes ? "\u67E5\u770B\u4EFB\u804C\u529E\u7406\u8FDB\u5EA6" : currentPackets ? "\u67E5\u770B\u5DF2\u4EA4\u8EAB\u4EFD\u8D44\u6599" : "\u8BFB\u53D6\u5458\u5DE5\u6863\u6848\uFF0C\u5F00\u59CB\u6838\u5BF9" : view.intakes.length ? "\u67E5\u770B\u4EFB\u804C\u529E\u7406\u8FDB\u5EA6" : "\u67E5\u770B\u5F85\u53D7\u9886\u8D44\u6599")), /* @__PURE__ */ React3.createElement("details", { className: "people-flow-context" }, /* @__PURE__ */ React3.createElement("summary", null, "\u7AEF\u5C97\u573A\u666F\u4E0E\u8BFB\u53D6\u804C\u8D23"), /* @__PURE__ */ React3.createElement("label", { className: "assignment-field" }, /* @__PURE__ */ React3.createElement("span", null, "\u672C\u4EFB\u52A1\u7684\u7AEF\u5C97\u573A\u666F"), /* @__PURE__ */ React3.createElement("select", { "aria-label": "\u4EBA\u4E8B\u7AEF\u5C97\u573A\u666F", value: s.context, disabled: busy, onChange: (e) => transition("context", e.target.value) }, contexts.map((x) => /* @__PURE__ */ React3.createElement("option", { key: x.id, value: x.id }, x.label)))), /* @__PURE__ */ React3.createElement("p", null, "\u672C\u9875\u6F14\u793A\u4E0D\u540C\u7AEF\u5C97\u53EF\u8BFB\u53D6\u7684\u8D44\u6599\uFF0C\u4E0D\u6539\u53D8\u771F\u5B9E\u8D26\u53F7\u6388\u6743\u3002\u8D44\u6599\u53D6\u81EA\u5F53\u524D\u539F\u4EFB\u52A1\uFF1B\u672A\u8BFB\u53D6\u3001\u4E0D\u53EF\u8BFB\u4E0E\u5DF2\u77E5\u7A7A\u96C6\u5206\u5F00\u3002")), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u8BFB\u53D6\u79DF\u7EA6\u4E0E\u8FDE\u63A5\u6F14\u793A"), /* @__PURE__ */ React3.createElement("div", { className: "assignment-actions" }, /* @__PURE__ */ React3.createElement("button", { className: "button", disabled: busy, onClick: () => transition(s.online ? "offline" : "online") }, s.online ? "\u6A21\u62DF\u672C\u4EFB\u52A1\u79BB\u7EBF" : "\u6062\u590D\u672C\u4EFB\u52A1\u5728\u7EBF"), /* @__PURE__ */ React3.createElement("button", { className: "button", disabled: busy, onClick: () => transition(s.expired ? "renew_local_lease" : "expire") }, s.expired ? "\u91CD\u65B0\u6838\u672C\u4F8B\u8BFB\u53D6\u79DF\u7EA6" : "\u6A21\u62DF\u672C\u4EFB\u52A1\u8BFB\u53D6\u79DF\u7EA6\u5230\u671F")))), !ownsPeopleFlow(s) && /* @__PURE__ */ React3.createElement("button", { className: "button", onClick: () => {
    set(createPeopleFlow());
    setOriginal(null);
    setNotice("\u53E6\u5F00\u72EC\u7ACB\u672C\u5730\u63A5\u529B\u6F14\u793A\uFF0C\u672A\u91CD\u5EFA\u4EFB\u4F55\u4E1A\u52A1owner\u6216\u539F\u7ED3\u679C\u3002");
  } }, "\u53E6\u5F00\u72EC\u7ACB\u63A5\u529B\u6F14\u793A"), notice && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section", role: "alert", "aria-live": "polite" }, notice), view.kind === "unavailable" && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("h2", null, "\u5F53\u524D\u8D44\u6599\u8BFB\u53D6\u5DF2\u505C\u6B62"), /* @__PURE__ */ React3.createElement("p", null, view.message)), view.kind === "professional" && /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section", ref: casesRef, tabIndex: -1 }, /* @__PURE__ */ React3.createElement("h2", null, s.context === "desktop" ? "\u6309\u5B9E\u9645\u6848\u4F8B\u7EE7\u7EED\u529E\u7406" : "\u53D7\u9886\u4EFB\u804C\u51C6\u5907\u8D44\u6599"), /* @__PURE__ */ React3.createElement("p", null, s.context === "desktop" ? "\u5404\u72EC\u7ACB\u6848\u4F8B\u4FDD\u7559\u81EA\u5DF1\u7684\u5458\u5DE5\u3001\u539F\u952E\u548C\u6765\u6E90\uFF0C\u4E0D\u6309\u540C\u540D\u5408\u5E76\u3002\u5DF2\u53D1\u5E03\u6863\u6848\u53EF\u4EA4\u4EFB\u804C\u51C6\u5907\uFF0C\u5176\u5B83\u4EFB\u52A1\u6CBF\u51C6\u786E\u5165\u53E3\u7EE7\u7EED\u6838\u3002" : "Web\u53D7\u9886\u76EE\u7684\u53EA\u63A5\u672C\u6B21\u5458\u5DE5\u8EAB\u4EFD\u8D44\u6599\uFF1B\u4E0D\u80FD\u501F\u6B64\u4FEE\u6539\u539F\u6863\u6848\u6216\u62FF\u5230\u5B8C\u6574\u8BA4\u8BC1\u6B63\u6587\u3002"), s.context === "desktop" && /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("h3", null, "\u5DF2\u53D1\u5E03\u5458\u5DE5\u4E0E\u4EA4\u63A5\u72B6\u6001"), !view.cases.some((c) => c.attempts?.some((a) => a.canHandoff)) && /* @__PURE__ */ React3.createElement("p", null, "\u8FD8\u672A\u8BFB\u53D6\u53EF\u7528\u4E8E\u5F53\u524D\u63A5\u529B\u7684\u5DF2\u53D1\u5E03\u5458\u5DE5\u6765\u6E90\uFF1B\u5148\u8FDB\u5165\u5458\u5DE5\u6863\u6848\u6838\u5B9E\u9645\u7ED3\u679C\u3002"), /* @__PURE__ */ React3.createElement("button", { className: "button", disabled: busy, onClick: () => onOpenCase("employee", "employee:new") }, "\u8BFB\u53D6\u5458\u5DE5\u6863\u6848\u4EFB\u52A1"), /* @__PURE__ */ React3.createElement("div", { className: "people-flow-cases" }, view.cases.flatMap((c) => (c.attempts ?? []).filter((a) => a.canHandoff).map((a) => /* @__PURE__ */ React3.createElement("article", { key: a.key }, /* @__PURE__ */ React3.createElement("h3", null, a.subjectName), /* @__PURE__ */ React3.createElement("p", null, "\u6863\u6848\u5DF2\u53D1\u5E03\uFF1B\u4E0B\u4E00\u8D23\u4EFB\uFF1A\u4EBA\u4E8B\u4EFB\u804C\u7ECF\u529E\u6838\u96C7\u4E3B\u4E0E\u5408\u540C\u3002"), /* @__PURE__ */ React3.createElement("button", { className: "button primary", disabled: busy || view.packets.some((p) => p.kind === "current" && p.sourceSlot === c.slot && p.sourceProof?.key === a.key), onClick: () => perform(async () => {
    set(await issueEmployeeAssignmentHandoff(s, c.slot, a.key));
    setNotice("\u5DF2\u5C01\u5B58\u5F53\u524D\u5458\u5DE5\u8EAB\u4EFD\u8D44\u6599\uFF1B\u8BF7\u7531Web\u534F\u540C\u5C97\u4F4D\u53D7\u9886\u4EFB\u804C\u51C6\u5907\uFF0C\u672A\u53D1\u4EFB\u804C\u547D\u4EE4\u3002");
  }) }, view.packets.some((p) => p.kind === "current" && p.sourceSlot === c.slot && p.sourceProof?.key === a.key) ? "\u6B64\u8EAB\u4EFD\u5DF2\u4EA4\u4EFB\u804C\u51C6\u5907" : "\u4EA4\u6B64\u5DF2\u53D1\u5E03\u5458\u5DE5\u5230\u4EFB\u804C\u51C6\u5907"))))), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u5F53\u524D\u6F14\u793A\u6765\u6E90\u4E0E\u9A8C\u8BC1\u8BFB\u53D6"), /* @__PURE__ */ React3.createElement("div", { className: "people-flow-cases" }, view.cases.map((c) => /* @__PURE__ */ React3.createElement("article", { key: c.slot }, /* @__PURE__ */ React3.createElement("h3", null, c.label.replace("\u539F\u5305", "")), /* @__PURE__ */ React3.createElement("p", null, stateLabel[c.currentState ?? c.sourceState]), /* @__PURE__ */ React3.createElement("button", { className: "button", disabled: busy, onClick: () => onOpenCase(c.view, c.slot) }, "\u7EE7\u7EED\u6B64\u6848\u4F8B\u7684\u4EFB\u52A1"), c.attempts?.map((a, i) => /* @__PURE__ */ React3.createElement("div", { className: "people-flow-attempt", key: a.key }, /* @__PURE__ */ React3.createElement("p", null, "\u539F\u5C1D\u8BD5", i + 1, " \xB7 ", a.status === "recorded" ? "\u5DF2\u6709\u539F\u7ED3\u679C" : "\u7ED3\u679C\u672A\u77E5\uFF0C\u4EC5\u539F\u952E\u67E5\u8BE2"), /* @__PURE__ */ React3.createElement("button", { className: "button", disabled: busy, onClick: () => {
    try {
      setOriginal(professionalOriginal(s, c.slot, a.key));
      setNotice("");
    } catch (e) {
      setOriginal(null);
      setNotice(e.message);
    }
  } }, "\u67E5\u9605\u8FD9\u6B21\u539F\u7ED3\u679C")))))))), original && s.context === "desktop" && /* @__PURE__ */ React3.createElement("details", { open: true }, /* @__PURE__ */ React3.createElement("summary", null, "\u5F53\u524D\u83B7\u6743\u7684\u5B8C\u6574\u539F\u5C1D\u8BD5\uFF08\u4F9D\u636E\u6B63\u6587\u53E6\u6838\uFF09"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-original" }, JSON.stringify(original, null, 2)))), /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section", ref: packetsRef, tabIndex: -1 }, /* @__PURE__ */ React3.createElement("h2", null, "\u5DF2\u4EA4\u51FA\u7684\u5458\u5DE5\u8EAB\u4EFD\u8D44\u6599"), !view.packets.length && /* @__PURE__ */ React3.createElement("p", null, "\u5C1A\u65E0\u672C\u9875\u4EA4\u63A5\u3002\u5148\u5728\u5458\u5DE5\u6863\u6848\u4EFB\u52A1\u8BFB\u53D6\u5B9E\u9645\u5DF2\u53D1\u5E03\u7ED3\u679C\uFF1B\u672A\u53D1\u5E03\u6216unknown\u4E0D\u751F\u6210\u4EA4\u63A5\u3002"), view.packets.map((p) => /* @__PURE__ */ React3.createElement("article", { className: "assignment-attempt", key: p.id }, /* @__PURE__ */ React3.createElement("h3", null, p.sourceProof?.currentEmployee.name ?? "\u539F\u8D44\u6599\u5F53\u524D\u4E0D\u53EF\u8BFB", " \xB7 ", p.kind === "current" ? "\u5F85\u4EFB\u804C\u8D44\u6599\u8865\u9F50" : p.kind === "stale" ? "\u6765\u6E90\u6216\u8BFB\u53D6\u4EE3\u6B21\u5DF2\u53D8" : "\u8BFB\u53D6\u505C\u6B62"), /* @__PURE__ */ React3.createElement("p", null, p.kind === "current" ? "\u672C\u6B21\u4EA4\u63A5\u63D0\u4F9B\u5DF2\u53D1\u5E03\u5458\u5DE5\u8EAB\u4EFD\uFF1B\u540E\u7EED\u4EFB\u804C\u529E\u7406\u8FDB\u5EA6\u89C1\u53D7\u9886\u4EFB\u52A1\u3002" : p.reason?.replaceAll("\u539Fowner", "\u539F\u4EFB\u52A1\u6765\u6E90")), p.kind === "current" && /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("p", null, "\u8EAB\u4EFD\u8D44\u6599\u5DF2\u4EA4\u63A5\u3002\u4E0B\u4E00\u8D23\u4EFB\uFF1A\u4EBA\u4E8B\u4EFB\u804C\u7ECF\u529E\uFF0F\u4E3B\u7BA1\u6838\u771F\u5B9E\u96C7\u4E3B\u3001\u5408\u540C\u548C\u5B8C\u6574\u65E7\u4EFB\u804C\u3002"), /* @__PURE__ */ React3.createElement("button", { className: "button primary", disabled: busy || s.context !== "web" || view.intakes.some((x) => x.packetId === p.id), onClick: () => perform(async () => {
    set(await acceptAssignmentPreparation(s, p.id));
    setNotice("\u8D44\u6599\u5DF2\u53D7\u9886\u5230\u4EFB\u804C\u8F93\u5165\u51C6\u5907\uFF1B\u5176\u4F59\u5FC5\u9700\u6765\u6E90\u672A\u9F50\uFF0C\u5C1A\u672A\u63D0\u4EA4\u4EFB\u804C\u52A8\u4F5C\u3002");
  }) }, "\u53D7\u9886\u5230\u4EFB\u804C\u8F93\u5165\u51C6\u5907")), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u6838\u539F\u7ED3\u679C\u6765\u6E90\u3001\u8BFB\u6743\u4EE3\u6B21\u53CA\u51C6\u786E\u540E\u7EE7"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-packet" }, JSON.stringify(p, null, 2)))))), /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section", ref: intakesRef, tabIndex: -1 }, /* @__PURE__ */ React3.createElement("h2", null, "\u4EFB\u804C\u51C6\u5907\u4E0E\u529E\u7406\u8FDB\u5EA6"), !view.intakes.length && /* @__PURE__ */ React3.createElement("p", null, "\u5C1A\u672A\u53D7\u9886\u3002\u8FD9\u91CC\u53EA\u6D88\u8D39\u524D\u6B65\u771F\u5B9E\u8EAB\u4EFD\uFF0C\u4E0D\u4EE5\u6863\u6848\u5F52\u53E3\u66FF\u4EFB\u804C\u8303\u56F4\uFF0C\u4E0D\u9884\u8BBEcontrol=NULL\u6216\u7248\u672C0\u3002"), view.intakes.map((i) => /* @__PURE__ */ React3.createElement("article", { className: "assignment-attempt", key: i.localTaskId }, /* @__PURE__ */ React3.createElement("h3", null, i.kind === "current" ? "\u5DF2\u53D7\u9886\u8EAB\u4EFD\uFF0C\u7EE7\u7EED\u4EFB\u804C\u529E\u7406" : "\u5F53\u524D\u51C6\u5907\u505C\u6B62"), i.kind === "current" ? /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("p", null, "\u5458\u5DE5\uFF1A", i.origin.currentEmployee.name, " \xB7 \u5DF2\u53D7\u9886\u672C\u6B21\u6863\u6848\u8EAB\u4EFD\u3002"), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u539F\u8EAB\u4EFD\u53D7\u9886\u65F6\u7684\u7F3A\u9879\u8BB0\u5F55"), /* @__PURE__ */ React3.createElement("ol", null, i.missingPayloadFields.map((k) => /* @__PURE__ */ React3.createElement("li", { key: k }, fieldLabel[k] ?? k, "\uFF1A\u5F85\u8D23\u4EFB\u5C97\u63D0\u4F9B\u51C6\u786E\u5F53\u524D\u539F\u4EF6\u3002"))), /* @__PURE__ */ React3.createElement("p", null, "\u539F\u8EAB\u4EFD\u8D44\u6599\u4E0D\u542B\u7ECF\u8425\u65E5\u548C\u529E\u7406\u539F\u56E0\uFF0C\u540E\u7EED\u6750\u6599\u4E0E\u529E\u7406\u8FDB\u5EA6\u89C1\u4E0B\u65B9\u3002")), s.context === "web" && /* @__PURE__ */ React3.createElement(Excluded, { flow: s, taskId: i.localTaskId, busy, perform })) : /* @__PURE__ */ React3.createElement("p", null, i.message?.replaceAll("\u539Fowner", "\u539F\u4EFB\u52A1\u6765\u6E90")), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u8BFB\u53D6\u5B9E\u9645\u63A5\u6D3B\u7684\u4EFB\u804C\u5B57\u6BB5\u548C\u539F\u7ED3\u679C\u8BC1\u660E"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-intake" }, JSON.stringify(i, null, 2))))))), view.kind === "personal" && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("h2", null, s.context === "mobile_self" ? "\u6211\u7684\u8D44\u683C\u767B\u8BB0\u5386\u53F2" : "\u53D7\u6258\u67E5\u770B\u7684\u8D44\u683C\u5386\u53F2\u6458\u8981"), /* @__PURE__ */ React3.createElement("p", null, view.purpose, "\u3002\u5F53\u524D\u6765\u6E90\uFF1A", stateLabel[view.currentState], "\u3002"), /* @__PURE__ */ React3.createElement("p", null, view.message), /* @__PURE__ */ React3.createElement("ul", null, view.history.map((q, i) => /* @__PURE__ */ React3.createElement("li", { key: i }, q.validFrom, " \u81F3 ", q.validTo ?? "\u660E\u786E\u65E0\u671F\u9650", " \xB7 \u7B49\u7EA7 ", q.qualificationLevel.length === 64 ? "\u53D7\u51C664\u5B57\u7B26\u7B49\u7EA7" : q.qualificationLevel, "\uFF1B", q.meaning))), /* @__PURE__ */ React3.createElement("p", null, "\u672C\u9875\u4E0D\u5C55\u793A\u5185\u90E8worker\u7ED3\u679C\u3001\u8BA4\u8BC1\u539F\u6587\u3001\u4ED6\u4EBA\u5408\u540C\u6216\u5DE5\u8D44\u3002\u540E\u7EE7\u95EE\u9898\u4EA4\u8BA4\u8BC1\u5C97\u4F4D\u6CBF\u539F\u5C1D\u8BD5\u6838\u5BF9\uFF0C\u4E0D\u80FD\u636E\u5386\u53F2\u767B\u8BB0\u76F4\u63A5\u5F00\u5DE5\u3002"), s.context === "mobile_proxy" && /* @__PURE__ */ React3.createElement("button", { className: "button", onClick: () => transition("revoke_proxy") }, "\u6A21\u62DF\u64A4\u56DE\u672C\u4F8B\u6709\u9650\u4EE3\u529E"), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u672C\u9875\u5B9E\u9645\u8FD4\u56DE\u7684\u83B7\u6743\u6458\u8981"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-purpose" }, JSON.stringify(view, null, 2)))), view.kind === "limited" && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("h2", null, "\u5F53\u524D\u76EE\u7684\u4E0B\u8D44\u6599\u4E0D\u53EF\u89C1"), /* @__PURE__ */ React3.createElement("p", null, view.message), s.context === "mobile_proxy" && /* @__PURE__ */ React3.createElement("button", { className: "button", onClick: () => transition("restore_local_proxy") }, "\u6F14\u793A\u91CD\u65B0\u6838\u672C\u4F8B\u6709\u9650\u4EE3\u529E")), view.kind === "touch" && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("h2", null, "\u5148\u6838\u5F53\u524D\u4EBA\uFF0C\u518D\u6838\u73B0\u573A\u4EFB\u52A1"), /* @__PURE__ */ React3.createElement("p", null, view.message), view.subjectPresent && /* @__PURE__ */ React3.createElement("p", null, "\u8D44\u683C\u8BFB\u53D6\uFF1A", stateLabel[view.qualificationState] ?? view.qualificationState, "\uFF1B\u5C1A\u672A\u6388\u5F00\u5DE5\u3002"), /* @__PURE__ */ React3.createElement("button", { className: "button people-touch-action", onClick: () => transition(view.subjectPresent ? "shared_swap" : "bind_local_subject") }, view.subjectPresent ? "\u7ED3\u675F\u5F53\u524D\u4EBA\u5E76\u6362\u4EBA" : "\u6F14\u793A\u91CD\u65B0\u6838\u5F53\u524D\u4EBA\u8EAB\u4EFD"), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u5171\u4EAB\u9875\u5B9E\u9645\u8FD4\u56DE\u5185\u5BB9"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-purpose" }, JSON.stringify(view, null, 2)))), view.kind === "management" && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("h2", null, "\u4EBA\u4E8B\u4EFB\u52A1\u89C2\u5BDF\u72B6\u6001"), /* @__PURE__ */ React3.createElement("p", null, view.meaning), /* @__PURE__ */ React3.createElement("dl", null, /* @__PURE__ */ React3.createElement("dt", null, "\u5DF2\u53EF\u8BFB\u53D6\u6848\u4F8B"), /* @__PURE__ */ React3.createElement("dd", null, view.observedCaseCount), /* @__PURE__ */ React3.createElement("dt", null, "\u5C1A\u672A\u89C2\u5BDF\u6848\u4F8B"), /* @__PURE__ */ React3.createElement("dd", null, view.unobservedCaseCount), /* @__PURE__ */ React3.createElement("dt", null, "\u5F53\u524D\u4E0D\u53EF\u8BFB\u6848\u4F8B"), /* @__PURE__ */ React3.createElement("dd", null, view.unavailableCaseCount)), /* @__PURE__ */ React3.createElement("p", null, view.hasUnknownCase ? "\u6709\u539F\u7ED3\u679C\u5F85\u6838\uFF0C\u9700\u7531\u83B7\u6743\u7ECF\u529E\u6CBF\u539F\u952E\u6838\u5BF9\u3002" : "\u5F53\u524D\u5DF2\u89C2\u5BDF\u6848\u4F8B\u672A\u53D1\u73B0unknown\uFF1B\u672A\u89C2\u5BDF\u548C\u4E0D\u53EF\u8BFB\u4ECD\u672A\u8BC1\u660E\u5B8C\u6210\u3002"), /* @__PURE__ */ React3.createElement("p", null, "\u4E0D\u5C55\u793A\u5458\u5DE5\u3001\u5DE5\u8D44\u3001\u5408\u540C\u539F\u4EF6\u6216\u5185\u90E8\u56DE\u6267\uFF0C\u4E5F\u4E0D\u636E\u6848\u4F8B\u8BA1\u6570\u63A8\u5728\u5C97\u4EBA\u6570\u3002"), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u7BA1\u7406\u76EE\u7684\u5B9E\u9645\u8FD4\u56DE\u5185\u5BB9"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-purpose" }, JSON.stringify(view, null, 2)))), view.kind === "sync" && /* @__PURE__ */ React3.createElement("section", { className: "surface assignment-section" }, /* @__PURE__ */ React3.createElement("h2", null, "\u4EBA\u4E8B\u4EFB\u52A1\u8FDE\u63A5\u4E0E\u6062\u590D"), /* @__PURE__ */ React3.createElement("p", null, view.message), /* @__PURE__ */ React3.createElement("p", null, "\u6B63\u5F0F\u4EBA\u4E8B\u79BB\u7EBF\u52A8\u4F5C\u672A\u5F00\u653E\u3002\u8BBE\u5907\u6536\u4EF6\u4E0D\u7B49\u4EFB\u804C\u3001\u8D44\u683C\u6216\u8D44\u6E90\u4E1A\u52A1\u6210\u529F\uFF1B\u56DE\u5230\u539F\u83B7\u6743\u5C97\u4F4D\u6838\u539Fattempt\uFF0C\u4E0D\u81EA\u52A8\u91CD\u653E\u3002"), /* @__PURE__ */ React3.createElement("details", null, /* @__PURE__ */ React3.createElement("summary", null, "\u540C\u6B65\u76EE\u7684\u5B9E\u9645\u8FD4\u56DE\u5185\u5BB9"), /* @__PURE__ */ React3.createElement("pre", { className: "people-flow-purpose" }, JSON.stringify(view, null, 2)))));
}
export {
  EmployeeArchiveCasePanel as Employee,
  PeopleFlowPanel as Flow,
  WorkspaceSessionProvider as P,
  peoplePresentation_exports as display,
  peopleFlowCase_exports as f,
  employeeArchiveCase_exports as m,
  peopleCaseSources_exports as sources
};
