import React, { useState } from "/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u4EA4\u4E92\u539F\u578B/node_modules/react/index.js";
import { presentationCAS, preserveLatePresentation } from "/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u4EA4\u4E92\u539F\u578B/src/domains/payrollSettlement/reconciliationPresentationCommit.mjs";
export default function LatePresentationResults({ current, getCurrent, setNative, late, setLate, view, lookup, original, busy = false }) {
  const [record, setRecord] = useState(globalThis.__lateRecord ?? null), [notice, setNotice] = useState("");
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
      const next = lookup(before, key);
      if (getCurrent?.() === before) setNative(presentationCAS(before, next));
      setLate((list) => preserveLatePresentation(list, before, next));
      const body = original(next, key, false);
      setRecord({ dto: next, body });
      setNotice("\u5DF2\u6309\u539F\u4EFB\u52A1\u539F\u952E\u8BFB\u53D6\uFF1B\u6CA1\u6709\u518D\u529E\u7406\uFF0C\u4E5F\u6CA1\u6709\u66FF\u6362\u5F53\u524D\u65B0\u4EFB\u52A1\u3002");
    } catch (e) {
      setNotice(e.message);
    }
  }
  if (!visible.length) return null;
  return /* @__PURE__ */ React.createElement("section", { className: "surface", "aria-label": "\u539F\u4EFB\u52A1\u665A\u5230\u72B6\u6001\u4E0E\u56DE\u6267" }, /* @__PURE__ */ React.createElement("h2", null, "\u539F\u4EFB\u52A1\u665A\u5230\u72B6\u6001\u5DF2\u4FDD\u7559"), /* @__PURE__ */ React.createElement("p", null, "\u5F53\u524D\u4EFB\u52A1\u6CA1\u6709\u88AB\u65E7\u56DE\u8C03\u8986\u76D6\u3002\u8FD9\u91CC\u4EC5\u6309\u539F\u4EFB\u52A1\u539F\u952E\u6838\u5B9E\uFF0C\u4E0D\u80FD\u636E\u56DE\u5199\u88AB\u62D2\u5224\u65AD\u4E1A\u52A1\u672A\u529E\u7406\u6216\u91CD\u65B0\u63D0\u4EA4\u3002"), visible.map((item) => /* @__PURE__ */ React.createElement("article", { key: item.caseId }, /* @__PURE__ */ React.createElement("h3", null, "\u53E6\u4E00\u539F\u4EFB\u52A1\u7684\u53D7\u63A7\u56DE\u6267"), item.dto.attempts.length ? item.dto.attempts.map((a, i) => /* @__PURE__ */ React.createElement("button", { className: "button", key: a.key, disabled: busy, onClick: () => inspect(item, a.key) }, "\u67E5\u8BE2\u539F\u4EFB\u52A1\u7B2C", i + 1, "\u6B21\u539F\u56DE\u6267")) : /* @__PURE__ */ React.createElement("p", null, "\u8BE5\u539F\u72B6\u6001\u5C1A\u672A\u5E26\u53EF\u67E5\u8BE2\u7684\u5C1D\u8BD5\u952E\uFF1B\u539F\u4E0A\u4E0B\u6587\u5DF2\u4FDD\u7559\uFF0C\u5F53\u524D\u4EFB\u52A1\u672A\u56DE\u9000\u3002"))), notice && /* @__PURE__ */ React.createElement("p", { role: "status" }, notice), record && sameContext(record.dto) && readable(record.dto) && /* @__PURE__ */ React.createElement("pre", { tabIndex: 0, "aria-label": "\u665A\u5230\u539F\u4EFB\u52A1\u53D7\u63A7\u539F\u7ED3\u679C" }, JSON.stringify(record.body, null, 2)));
}
