import React, { useState } from "data:text/javascript;base64,ZXhwb3J0IGNvbnN0IHVzZVN0YXRlPShpbml0aWFsKT0+Z2xvYmFsVGhpcy5fX21hdGVyaWFsSG9va3MudXNlU3RhdGUoaW5pdGlhbCk7Y29uc3QgUmVhY3Q9e2NyZWF0ZUVsZW1lbnQ6KHR5cGUscHJvcHMsLi4uY2hpbGRyZW4pPT4oe3R5cGUscHJvcHM6ey4uLnByb3BzLGNoaWxkcmVufX0pfTtleHBvcnQgZGVmYXVsdCBSZWFjdDs=";
import { readPayrollReportDefinitionCandidateDeclarations as read } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/payrollReportDefinitionCandidateCase.mjs";
import { decodePayrollReportDefinitionCandidate as decode } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/payrollReportDefinitionCandidate.mjs";
function MaterialText({ value, label }) {
  const [page, setPage] = useState(0), text = JSON.stringify(value, null, 2), count = Math.max(1, Math.ceil(text.length / 5e3)), at = Math.min(page, count - 1);
  return /* @__PURE__ */ React.createElement("div", { "aria-label": label }, /* @__PURE__ */ React.createElement("p", null, "\u6750\u6599\u7B2C ", at + 1, " / ", count, " \u6BB5\uFF0C\u5171 ", text.length, " \u5B57\u7B26\u3002"), /* @__PURE__ */ React.createElement("div", { className: "definition-controls" }, /* @__PURE__ */ React.createElement("button", { disabled: !at, onClick: () => setPage(at - 1) }, "\u4E0A\u4E00\u6BB5\u6750\u6599"), /* @__PURE__ */ React.createElement("button", { disabled: at + 1 >= count, onClick: () => setPage(at + 1) }, "\u4E0B\u4E00\u6BB5\u6750\u6599")), /* @__PURE__ */ React.createElement("pre", { tabIndex: 0 }, text.slice(at * 5e3, (at + 1) * 5e3)));
}
export default function PayrollReportDefinitionMaterialEditor({ sourceFrame, busy, onReplace }) {
  const [editing, setEditing] = useState(null), [error, setError] = useState("");
  const available = sourceFrame.permissions.read && sourceFrame.permissions.sourceRead;
  const current = editing?.head === sourceFrame && available;
  const load = () => {
    try {
      const value = read(sourceFrame);
      setEditing({ head: sourceFrame, value });
      setError("");
    } catch (e) {
      setEditing(null);
      setError(e.message);
    }
  };
  const change = (kind, key, value) => setEditing((old) => ({ ...old, value: { ...old.value, [kind]: { ...old.value[kind], nativeRequest: { ...old.value[kind].nativeRequest, ...key === "name" ? { payload: { ...old.value[kind].nativeRequest.payload, name: value } } : { [key]: value } } } } }));
  const apply = () => {
    try {
      decode("dataset.createDraft", editing.value.datasetInput.nativeRequest);
      decode("template.createDraft", editing.value.templateInput.nativeRequest);
      onReplace(editing.head, editing.value);
      setEditing(null);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };
  return /* @__PURE__ */ React.createElement("section", { "aria-label": "\u5019\u9009\u58F0\u660E\u6838\u5BF9\u4E0E\u4FEE\u6539" }, /* @__PURE__ */ React.createElement("h3", null, "\u5148\u6838\u5BF9\u672C\u6B21\u58F0\u660E\u6750\u6599"), /* @__PURE__ */ React.createElement("p", null, "\u53EF\u4FEE\u6539\u540D\u79F0\u3001\u4E1A\u52A1\u65E5\u671F\u548C\u529E\u7406\u539F\u56E0\uFF1B\u7248\u672C\u4E0E\u5F15\u7528\u4FDD\u6301\u539F\u58F0\u660E\u3002\u91C7\u7528\u4FEE\u6539\u4F1A\u4F7F\u5DF2\u6709\u51C6\u5907\u5931\u6548\uFF0C\u5DF2\u4FDD\u5B58\u539F\u4EF6\u4FDD\u6301\u539F\u6587\u3002"), /* @__PURE__ */ React.createElement("p", null, "\u5F53\u524D\u58F0\u660E\u6837\u4F8B\u4EC5\u7528\u4E8E\u672C\u5730\u5185\u5BB9\u5173\u7CFB\u6F14\u7EC3\uFF0C\u53C2\u6570\u4E0E\u67E5\u8BE2\u5C1A\u672A\u63A5\u5408\u5B8C\u6574\u62A5\u8868\u5408\u540C\u3002\u6765\u6E90\u7248\u672C\u3001\u653F\u7B56\u7B7E\u53D1\u4E0E\u5B9E\u9645\u767B\u8BB0\u4ECD\u7531\u5BF9\u5E94\u7EF4\u62A4\u5C97\u4EA4\u4ED8\u3002"), /* @__PURE__ */ React.createElement("button", { disabled: busy || !available, onClick: load }, editing ? "\u91CD\u65B0\u8BFB\u53D6\u5F53\u524D\u58F0\u660E" : "\u8BFB\u53D6\u5F53\u524D\u58F0\u660E\u6750\u6599"), !available && /* @__PURE__ */ React.createElement("p", { role: "status" }, "\u58F0\u660E\u5168\u6587\u8BFB\u53D6\u672A\u83B7\u51C6\u3002\u8BF7\u5148\u6838\u5BF9\u5F53\u524D\u8BFB\u53D6\u804C\u8D23\u3002"), editing && !current && /* @__PURE__ */ React.createElement("p", { role: "status" }, "\u6750\u6599\u6765\u6E90\u6216\u8BFB\u53D6\u804C\u8D23\u5DF2\u53D8\u5316\u3002\u5148\u91CD\u65B0\u8BFB\u53D6\uFF0C\u518D\u6838\u5BF9\u4FEE\u6539\u3002"), error && /* @__PURE__ */ React.createElement("p", { role: "alert" }, error), current && /* @__PURE__ */ React.createElement("div", null, [["datasetInput", "\u6570\u636E\u96C6"], ["templateInput", "\u6A21\u677F"]].map(([kind, title]) => {
    const input = editing.value[kind], b = input.nativeRequest;
    return /* @__PURE__ */ React.createElement("fieldset", { key: kind, disabled: busy }, /* @__PURE__ */ React.createElement("legend", null, title, "\u58F0\u660E"), /* @__PURE__ */ React.createElement("label", null, title, "\u540D\u79F0", /* @__PURE__ */ React.createElement("input", { value: b.payload.name, onChange: (e) => change(kind, "name", e.target.value) })), /* @__PURE__ */ React.createElement("label", null, title, "\u4E1A\u52A1\u65E5\u671F", /* @__PURE__ */ React.createElement("input", { type: "date", value: b.businessDate, onInput: (e) => change(kind, "businessDate", e.currentTarget.value), onChange: (e) => change(kind, "businessDate", e.target.value) })), /* @__PURE__ */ React.createElement("label", null, title, "\u529E\u7406\u539F\u56E0", /* @__PURE__ */ React.createElement("textarea", { value: b.reason, onChange: (e) => change(kind, "reason", e.target.value) })), /* @__PURE__ */ React.createElement("dl", null, /* @__PURE__ */ React.createElement("dt", null, "\u4EE3\u7801"), /* @__PURE__ */ React.createElement("dd", null, b.payload.code), /* @__PURE__ */ React.createElement("dt", null, "\u58F0\u660E\u884C\u7248\u672C"), /* @__PURE__ */ React.createElement("dd", null, input.identity.version)), /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, title, "\u5B8C\u6574\u52A8\u4F5C\u8F93\u5165"), /* @__PURE__ */ React.createElement("p", null, "\u8FD9\u662F\u672C\u6B21\u58F0\u660E\u7684\u5B8C\u6574\u8F93\u5165\uFF1B\u5B9E\u9645\u51C6\u5907\u65F6\u751F\u6210\u72EC\u7ACB\u672C\u5730\u4FDD\u5B58\u952E\uFF0C\u4E0D\u4F5C\u4E3A\u6B63\u5F0F\u547D\u4EE4\u63D0\u4EA4\u3002"), /* @__PURE__ */ React.createElement(MaterialText, { value: b, label: title + "\u52A8\u4F5C\u5168\u6587" })), /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, title, "\u5F15\u7528\u4E0E\u5168\u6587\u6750\u6599"), /* @__PURE__ */ React.createElement("p", null, "\u4EE5\u4E0B\u4E3A\u5B8C\u6574\u58F0\u660E\u884C\u4E0E\u6587\u6863\uFF0C\u5B57\u6BB5\u5B58\u5728\u548C\u6458\u8981\u76F8\u7B26\u4ECD\u4E0D\u6388\u4E88\u767B\u8BB0\u3001\u653F\u7B56\u6216\u53D1\u5E03\u8D44\u683C\u3002"), /* @__PURE__ */ React.createElement(MaterialText, { value: input.parents, label: title + "\u5F15\u7528\u5168\u6587" })));
  }), /* @__PURE__ */ React.createElement("div", { className: "definition-controls" }, /* @__PURE__ */ React.createElement("button", { disabled: busy || !sourceFrame.permissions.localSave, onClick: apply }, "\u91C7\u7528\u672C\u5730\u58F0\u660E\u4FEE\u6539"), /* @__PURE__ */ React.createElement("button", { disabled: busy, onClick: () => {
    setEditing(null);
    setError("");
  } }, "\u653E\u5F03\u672A\u91C7\u7528\u4FEE\u6539")), !sourceFrame.permissions.localSave && /* @__PURE__ */ React.createElement("p", { role: "status" }, "\u5F53\u524D\u53EF\u6838\u5BF9\u6750\u6599\uFF0C\u4E0D\u80FD\u91C7\u7528\u4FEE\u6539\u3002\u4FDD\u5B58\u804C\u8D23\u987B\u5355\u72EC\u6062\u590D\u3002")));
}
