import React, { useRef, useState } from "./mockReact.mjs";
import { useWorkspaceState } from "./mockSession.mjs";
import * as U from "./measurement-start-browser.bundle.mjs";
const A = U.reserveSource, O = U.startOriginals, short = (x) => x ? x.slice(0, 8) + "\u2026" : "\u5C1A\u65E0";
const ends = { desktop: "\u4E13\u4E1A\u684C\u9762", web: "Web\u534F\u540C\u53EA\u8BFB", touch: "\u8F66\u95F4\u89E6\u6478\u53EA\u8BFB", mobile: "\u79FB\u52A8\u4EFB\u52A1\u53EA\u8BFB", management: "\u7ECF\u8425\u7BA1\u7406\u6458\u8981", deviceSync: "\u8BBE\u5907\u4E0E\u540C\u6B65\u89C2\u5BDF" };
const modes = { normal: "\u6B63\u5E38\u529E\u7406", lost: "\u8BB0\u5F55\u540E\u54CD\u5E94\u4E22\u5931", notfound: "\u539F\u952E\u6682\u672A\u67E5\u5230", offline: "\u79BB\u7EBF\u4FDD\u7559", revoked: "\u64A4\u56DE\u5F53\u524D\u8BFB\u53D6\u6743", noWrite: "\u4EC5\u4FDD\u8BFB\u53D6\u6743", stale: "\u5F53\u524D\u6765\u6E90\u53D8\u5316", expired: "\u529E\u7406\u653F\u7B56\u8FC7\u671F" };
const names = { record: "\u5B9E\u6837\u767B\u8BB0", reserve: "\u6D4B\u91CF\u51C6\u5907", start: "\u5B9E\u9645\u5F00\u59CB\u8BB0\u5F55" };
const later = (at, seconds) => new Date(Date.parse(at.slice(0, 23) + "Z") + seconds * 1e3).toISOString().slice(0, -1) + at.slice(23, 26) + "Z";
function Json({ title, value }) {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ React.createElement("details", { className: "qphysical-original", onToggle: (e) => {
    if (e.target === e.currentTarget) setOpen(e.currentTarget.open);
  } }, /* @__PURE__ */ React.createElement("summary", null, title), open && /* @__PURE__ */ React.createElement("pre", null, JSON.stringify(value, null, 2)));
}
function initial() {
  const r = U.createLocalMeasurementRuntime();
  return { state: r.state, controller: r.controller, reserve: null, start: null, frame: null, frameKind: null, selected: "", error: "" };
}
function PhysicalStartJourney() {
  const [session, setSession] = useWorkspaceState("quality.physical.actual-start.v3", initial), ref = useRef(session);
  ref.current = session;
  const [busy, setBusy] = useState(false), flight = useRef(false), [historyOpen, setHistoryOpen] = useState(false), s = U.localPhysicalBirthView(session.state), a = s.aggregate, history = s.history || [], phase = a?.attempt ? a.attempt.status === "started" ? "done" : "start" : a ? "reserve" : "record", readable = s.readable && s.rawReadable && s.currentReadable !== false, canAct = readable && s.end === "desktop" && ["normal", "lost"].includes(s.mode) && !s.pending && !busy;
  const commit = (patch) => {
    const next = { ...ref.current, ...patch };
    ref.current = next;
    setSession(next);
  };
  async function work(fn) {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      commit({ state: U.localPhysicalBirthView(ref.current.state), error: e.message || "\u672C\u6B21\u672A\u5B8C\u6210\uFF0C\u4FDD\u539F\u8F93\u5165\u3002" });
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  function root(event) {
    if (flight.current) return;
    commit({ state: U.localPhysicalBirthReducer(U.localPhysicalBirthView(ref.current.state), event), frame: null, frameKind: null, error: "" });
  }
  function observe(mode, end) {
    if (flight.current) return;
    let current = ref.current.state;
    if (mode) current = U.localPhysicalBirthReducer(current, { type: "set", key: "mode", value: mode });
    if (end) current = U.localPhysicalBirthReducer(current, { type: "set", key: "end", value: end });
    const patch = { ...mode ? { readAllowed: mode !== "revoked", issueAllowed: ["normal", "lost"].includes(mode) } : {}, ...end ? { end } : {} };
    if (ref.current.reserve) A.setBornReserveCurrent(ref.current.reserve.authority, patch);
    if (ref.current.start) O.setActualStartOriginalCurrent(ref.current.start.authority, patch);
    commit({ state: current, frame: null, frameKind: null, error: "" });
  }
  function restore() {
    if (flight.current) return;
    const current = U.localPhysicalBirthReducer(ref.current.state, { type: "restoreRead" });
    if (ref.current.reserve) A.setBornReserveCurrent(ref.current.reserve.authority, { readAllowed: true, issueAllowed: true });
    if (ref.current.start) O.setActualStartOriginalCurrent(ref.current.start.authority, { readAllowed: true, issueAllowed: true });
    commit({ state: U.localPhysicalBirthView(current), frame: null, frameKind: null, error: "" });
  }
  async function prepareReserve() {
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state);
      if (current.pending) throw Error("\u4FDD\u539F\u952E\uFF0C\u5148\u6838\u539F\u7ED3\u679C\u3002");
      let asset = ref.current.reserve;
      if (!asset) {
        asset = A.createBornReserveOriginRuntime(current, current.history.find((h) => h.kind === "record").key);
        A.declareBornReserveSchema(asset.owner, { key: "declare", expectedVersion: "0" });
        A.transitionBornReserveSchema(asset.owner, { key: "check", expectedVersion: "1", action: "check" });
        A.transitionBornReserveSchema(asset.owner, { key: "activate", expectedVersion: "2", action: "activate" });
        A.registerBornReserveOrigin(asset.owner, { key: "reserve/source", expectedSchemaVersion: "3" });
      } else A.refreshBornReserveHead(asset.authority);
      const frame = A.readBornReserveOriginFrameByKey(asset.owner, "reserve/source");
      commit({ reserve: asset, frame, frameKind: "reserve", state: U.localPhysicalBirthView(current), error: "" });
    });
  }
  async function registerManual() {
    await work(async () => {
      let current = U.localPhysicalBirthView(ref.current.state);
      if (current.pending || current.aggregate?.attempt?.status !== "reserved") throw Error("\u53EA\u6709\u5DF2\u786E\u8BA4\u7684\u539F\u51C6\u5907\u5C1D\u8BD5\u53EF\u767B\u8BB0\u672C\u6B21\u4EBA\u5DE5\u6D3E\u5DE5\u3002");
      if (ref.current.start) throw Error("\u672C\u6B21\u539F\u6D3E\u5DE5\u5DF2\u767B\u8BB0\uFF0C\u4FDD\u539F\u4EF6\u7EE7\u7EED\u3002");
      current = U.localPhysicalBirthReducer(current, { type: "set", key: "reason", value: "\u6838\u539F\u4EBA\u5DE5\u6D3E\u5DE5\u4E0E\u5DF2\u7ECF\u53D1\u751F\u7684\u5B9E\u9645\u5F00\u59CB\uFF1B\u4FDD\u539F\u5C1D\u8BD5\uFF0C\u4E0D\u53D1\u9001\u4EEA\u5668\u6307\u4EE4\u3002" });
      commit({ state: current });
      const asset = O.createActualStartOriginalRuntime(current, current.history.find((h) => h.kind === "record").key, current.history.find((h) => h.kind === "reserve").key);
      for (const [action, version] of [["declare", "0"], ["check", "1"], ["activate", "2"]]) O.transitionActualStartOriginalSchemas(asset.owner, { key: "schema/" + action, action, expectedVersion: version });
      const policy = O.inspectActualStartOriginalRegistry(asset.owner).issuerPolicy, employee = policy.body.grantees[0].employeeId, t = current.aggregate.attempt.reservedAt, preparedAt = later(t, 1), body = { schemaVersion: O.actualStartOriginalBoundary.version + "/manual", tenantId: current.aggregate.tenantId, attemptId: current.aggregate.attempt.id, executionKey: current.aggregate.attempt.executionKey, attemptPieceIds: current.aggregate.attemptPieces.map((x) => x.id), operatorEmployeeId: employee, actualDispatcherEmployeeId: employee, preparedAt, authorizedStartNotBefore: preparedAt, authorizedStartBefore: later(t, 60), dispatchFenceId: crypto.randomUUID(), reason: "\u672C\u5730\u6F14\u7EC3\u539F\u4EBA\u5DE5\u6D3E\u5DE5\uFF0C\u5148\u4E8E\u5B9E\u9645\u5F00\u59CB\u767B\u8BB0\uFF0C\u4E0D\u53D1\u9001\u8BBE\u5907\u6307\u4EE4\u3002" };
      O.setActualStartOriginalCurrent(asset.authority, { observedAt: preparedAt });
      const result = O.registerActualStartOriginal(asset.owner, { key: "manual/actual", role: "manual", expectedSchemaVersion: "3", body });
      commit({ start: { ...asset, manualId: result.originalId, manual: body, policy }, frame: null, frameKind: null, error: "" });
    });
  }
  async function registerHappened() {
    await work(async () => {
      const asset = ref.current.start;
      if (!asset || asset.happened) throw Error("\u5148\u6838\u539F\u4EBA\u5DE5\u6D3E\u5DE5\uFF0C\u5E76\u4FDD\u7559\u5DF2\u6709\u53D1\u751F\u539F\u4EF6\u3002");
      const m = asset.manual, startedAt = later(m.preparedAt, 1), observedAt = later(startedAt, 1), body = { schemaVersion: O.actualStartOriginalBoundary.version + "/started", tenantId: m.tenantId, attemptId: m.attemptId, executionKey: m.executionKey, attemptPieceIds: m.attemptPieceIds, manualAssignmentId: asset.manualId, startedAt, observedAt, actualStartedByEmployeeId: m.operatorEmployeeId, actualStateOperatorId: m.actualDispatcherEmployeeId, actualObserverEmployeeId: m.actualDispatcherEmployeeId, dispatchFenceId: m.dispatchFenceId, fenceState: "execution_observed", reason: "\u672C\u6F14\u7EC3\u5DF2\u53D1\u751F\u6574\u7EC4\u540C\u65F6\u5F00\u59CB\uFF0C\u7531\u5177\u540D\u5458\u5DE5\u89C2\u5BDF\u767B\u8BB0\uFF0C\u4E0D\u662F\u65B0\u547D\u4EE4\u53D1\u8D77\u542F\u52A8\u3002" };
      O.setActualStartOriginalCurrent(asset.authority, { observedAt });
      O.registerActualStartOriginal(asset.owner, { key: "started/actual", role: "started", expectedSchemaVersion: "3", body });
      commit({ start: { ...asset, happened: body }, frame: null, frameKind: null, error: "" });
    });
  }
  async function prepareStart() {
    await work(async () => {
      const asset = ref.current.start;
      if (!asset?.happened) throw Error("\u5148\u6838\u72EC\u7ACB\u7684\u5DF2\u53D1\u751F\u5F00\u59CB\u8BC1\u636E\u3002");
      O.refreshActualStartOriginalHead(asset.authority);
      const frame = O.readActualStartConsumerFrame(asset.owner, "started/actual");
      commit({ state: U.localPhysicalBirthView(ref.current.state), frame, frameKind: "start", error: "" });
    });
  }
  async function ack(value) {
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state);
      if (phase === "record") commit({ state: U.localPhysicalBirthReducer(current, { type: "ack", value }) });
      else {
        const asset = phase === "reserve" ? ref.current.reserve : ref.current.start;
        if (!ref.current.frame || ref.current.frameKind !== phase) throw Error("\u5148\u6309\u5F53\u524D\u5934\u8BFB\u53D6\u5B8C\u6574\u6765\u6E90\u3002");
        commit({ state: await U.executeLocalMeasurementAction(phase, current, { type: "ack", value }, asset.owner, ref.current.frame) });
      }
    });
  }
  async function execute() {
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state), frame = ref.current.frame;
      if (phase === "record") commit({ state: await U.executeLocalPhysicalBirth(current, { id: crypto.randomUUID(), at: current.at }), error: "" });
      else {
        const asset = phase === "reserve" ? ref.current.reserve : ref.current.start;
        commit({ state: await U.executeLocalMeasurementAction(phase, current, { id: crypto.randomUUID(), at: frame.context.observedAt }, asset.owner, frame), error: "" });
      }
    });
  }
  const confirmed = phase === "record" ? s.confirmation : phase === "reserve" ? s.reserveConfirmation?.confirmed : s.measurementConfirmations?.start?.confirmed, selected = session.selected || history.at(-1)?.key, original = historyOpen && selected ? U.readLocalPhysicalBirthOriginal(s, selected) : null, record = original?.status === "completed" ? original.record : null;
  return /* @__PURE__ */ React.createElement("div", { className: "qphysical-birth", "aria-label": "\u91C7\u6837\u5230\u5B9E\u9645\u5F00\u59CB\u7684\u540C\u4E00\u4EFB\u52A1" }, /* @__PURE__ */ React.createElement("h3", null, "\u628A\u5B9E\u6837\u4EA4\u5230\u539F\u5C1D\u8BD5\uFF0C\u8BB0\u5F55\u5DF2\u7ECF\u53D1\u751F\u7684\u5F00\u59CB"), /* @__PURE__ */ React.createElement("p", null, "\u672C\u5730\u5408\u6210\u6F14\u7EC3\uFF1A\u539F\u91C7\u6837\u3001\u6D4B\u91CF\u51C6\u5907\u3001\u4EBA\u5DE5\u6D3E\u5DE5\u3001\u5F00\u59CB\u89C2\u5BDF\u4E0E\u5F00\u59CB\u8BB0\u5F55\u9010\u6B65\u529E\u7406\u3002\u4E94\u4EF6\u76F8\u5BB9\u5B9E\u7269\u3001\u4E03\u4E2A\u7528\u9014\u4FDD\u6301\u539F\u6765\u6E90\uFF1B\u6B64\u9875\u4E0D\u542F\u52A8\u4EEA\u5668\u6216\u751F\u6210\u6D4B\u503C\u3002"), /* @__PURE__ */ React.createElement("div", { className: "qphysical-controls" }, /* @__PURE__ */ React.createElement("label", null, "\u7AEF\u89C6\u56FE", /* @__PURE__ */ React.createElement("select", { value: s.end || "desktop", disabled: busy || !s.readable, onChange: (e) => observe(null, e.target.value) }, Object.entries(ends).map(([k, v]) => /* @__PURE__ */ React.createElement("option", { value: k, key: k }, v)))), /* @__PURE__ */ React.createElement("label", null, "\u5F53\u524D\u529E\u7406\u6761\u4EF6", /* @__PURE__ */ React.createElement("select", { value: s.mode || "revoked", disabled: busy || !s.readable, onChange: (e) => observe(e.target.value) }, Object.entries(modes).map(([k, v]) => /* @__PURE__ */ React.createElement("option", { value: k, key: k }, v))))), !s.readable || s.currentReadable === false ? /* @__PURE__ */ React.createElement("aside", { className: "qphysical-note" }, /* @__PURE__ */ React.createElement("p", null, s.error, " \u5F53\u524D\u5934\u3001\u6765\u6E90\u548C\u5173\u8054\u539F\u5305\u5DF2\u906E\u853D\u3002"), s.pending && /* @__PURE__ */ React.createElement("code", null, s.pending.key), /* @__PURE__ */ React.createElement("button", { className: "button", onClick: restore, disabled: busy }, "\u91CD\u65B0\u89C2\u5BDF\u5F53\u524D\u8BFB\u53D6\u8D44\u683C")) : !s.rawReadable ? /* @__PURE__ */ React.createElement("aside", { className: "qphysical-note" }, /* @__PURE__ */ React.createElement("h4", null, "\u91C7\u6837\u6D4B\u91CF\u6458\u8981"), /* @__PURE__ */ React.createElement("p", null, "\u5DF2\u786E\u8BA4\u539F\u5305 ", s.summary.originalCount ?? "\u5F53\u524D\u4E0D\u53EF\u8BFB", " \u4EFD\uFF1B", s.summary.pending ? "\u4FDD\u539F\u952E\u5F85\u6838" : "\u65E0\u5F85\u6838\u539F\u7ED3\u679C", "\u3002")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("ol", { className: "qmeasurement-steps" }, /* @__PURE__ */ React.createElement("li", null, "1 \u5B9E\u6837\u767B\u8BB0", a ? " \xB7 \u5DF2\u786E\u8BA4" : ""), /* @__PURE__ */ React.createElement("li", null, "2 \u539F\u5C1D\u8BD5\u51C6\u5907", a?.attempt ? " \xB7 \u5DF2\u786E\u8BA4" : ""), /* @__PURE__ */ React.createElement("li", null, "3 \u5B9E\u9645\u5F00\u59CB", a?.attempt?.status === "started" ? " \xB7 \u539F\u8BB0\u5F55\u5DF2\u786E\u8BA4" : "")), /* @__PURE__ */ React.createElement("div", { className: "qphysical-heads" }, /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("small", null, "\u5DF2\u786E\u8BA4\u96C6\u5408"), /* @__PURE__ */ React.createElement("strong", null, short(a?.collection.id))), /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("small", null, s.pending ? "\u5DF2\u786E\u8BA4\u65E7\u5C1D\u8BD5" : "\u5F53\u524D\u539F\u5C1D\u8BD5"), /* @__PURE__ */ React.createElement("strong", null, a?.attempt?.status === "started" ? "\u5DF2\u8BB0\u5F55\u5B9E\u9645\u5F00\u59CB" : a?.attempt ? "\u5DF2\u51C6\u5907\uFF0C\u672A\u786E\u8BA4\u5F00\u59CB" : "\u5C1A\u65E0\u5C1D\u8BD5"), /* @__PURE__ */ React.createElement("span", null, short(a?.attempt?.id), " \xB7 \u63A7\u5236\u7248\u672C ", a?.attempt?.control.version || "\u5C1A\u65E0"))), phase === "start" && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h4", null, "\u5148\u6838\u539F\u6D3E\u5DE5\uFF0C\u518D\u6838\u72EC\u7ACB\u53D1\u751F\u8BC1\u636E"), /* @__PURE__ */ React.createElement("p", null, "\u672C\u6F14\u7EC3\u91C7\u7528\u5DF2\u5177\u540D\u7684\u65B0\u672C\u5730\u4EBA\u5DE5\u6D3E\u5DE5\u653F\u7B56\uFF1B\u4E0D\u628A\u539F\u6D4B\u91CF\u5C97\u8D44\u683C\u5192\u4F5C\u4F01\u4E1A\u6D3E\u5DE5\u6388\u6743\u3002\u6D3E\u5DE5\u4E0E\u5F00\u59CB\u5747\u7531\u5DF2\u77E5\u5458\u5DE5\u6309\u672C\u6F14\u7EC3\u539F\u4E8B\u5B9E\u767B\u8BB0\uFF0C\u5B9E\u9645\u5458\u5DE5\u4E0E\u529E\u7406\u8D26\u53F7\u5206\u5F00\u3002"), /* @__PURE__ */ React.createElement("button", { className: "button", disabled: !canAct || !!session.start, onClick: registerManual }, "\u767B\u8BB0\u672C\u6F14\u7EC3\u539F\u4EBA\u5DE5\u6D3E\u5DE5"), session.start && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("dl", { className: "qphysical-meta" }, /* @__PURE__ */ React.createElement("dt", null, "\u539F\u6D3E\u5DE5\u5458\u5DE5 / \u5B9E\u9645\u64CD\u4F5C\u5458\u5DE5"), /* @__PURE__ */ React.createElement("dd", null, short(session.start.manual.actualDispatcherEmployeeId), " / ", short(session.start.manual.operatorEmployeeId)), /* @__PURE__ */ React.createElement("dt", null, "\u4E8B\u524D\u6D3E\u5DE5\u65F6\u70B9\uFF08UTC\uFF09"), /* @__PURE__ */ React.createElement("dd", null, session.start.manual.preparedAt)), /* @__PURE__ */ React.createElement("button", { className: "button", disabled: !canAct || !!session.start.happened, onClick: registerHappened }, "\u767B\u8BB0\u672C\u6F14\u7EC3\u5DF2\u53D1\u751F\u7684\u6574\u7EC4\u5F00\u59CB\u89C2\u5BDF")), session.start?.happened && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", null, "\u5B9E\u9645\u5F00\u59CB\uFF1A", session.start.happened.startedAt, "\uFF1B\u89C2\u5BDF\uFF1A", session.start.happened.observedAt, "\u3002\u672C\u6F14\u7EC3\u660E\u786E\u4E3A\u4E94\u4EF6\u6574\u7EC4\u540C\u65F6\u5F00\u59CB\uFF0C\u5206\u6279\u5F00\u59CB\u4ECD\u5F85\u5B8C\u6574\u63A5\u7EED\u3002"), /* @__PURE__ */ React.createElement("button", { className: "button", disabled: !canAct, onClick: prepareStart }, "\u6309\u539F\u5C1D\u8BD5\u91CD\u8BFB\u5B8C\u6574\u5F00\u59CB\u8BB0\u5F55\u6765\u6E90"))), phase === "reserve" && /* @__PURE__ */ React.createElement("button", { className: "button", disabled: !canAct, onClick: prepareReserve }, "\u8BFB\u53D6\u672C\u7EC4\u5B8C\u6574\u51C6\u5907\u6765\u6E90"), phase !== "done" && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h4", null, names[phase]), /* @__PURE__ */ React.createElement("label", null, "\u672C\u6B21\u8BB0\u5F55\u539F\u56E0", /* @__PURE__ */ React.createElement("textarea", { rows: 3, value: s.reason || "", disabled: !canAct, onChange: (e) => root({ type: "set", key: "reason", value: e.target.value }) })), /* @__PURE__ */ React.createElement("label", { className: "qphysical-check" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: !!confirmed, disabled: !canAct || phase !== "record" && session.frameKind !== phase, onChange: (e) => ack(e.target.checked) }), "\u5DF2\u6838\u5B8C\u6574\u539F\u4EF6\u3001\u5F53\u524D\u5934\u548C\u672C\u4EBA\u804C\u8D23\uFF1B\u4E0D\u53D1\u8BBE\u5907\u6307\u4EE4"), /* @__PURE__ */ React.createElement("button", { className: "button primary", disabled: !canAct || !confirmed, onClick: execute }, busy ? "\u6B63\u5728\u4FDD\u7559\u539F\u5305\u2026" : phase === "record" ? "\u767B\u8BB0\u8FD9\u4E94\u4EF6\u5B9E\u6837" : phase === "reserve" ? "\u786E\u8BA4\u51C6\u5907\u672C\u7EC4\u6D4B\u91CF\u5C1D\u8BD5" : "\u786E\u8BA4\u8BB0\u5F55\u5DF2\u7ECF\u53D1\u751F\u7684\u5B9E\u9645\u5F00\u59CB")), phase === "done" && /* @__PURE__ */ React.createElement("aside", { className: "qphysical-note" }, /* @__PURE__ */ React.createElement("h4", null, "\u539F\u5C1D\u8BD5\u7684\u5B9E\u9645\u5F00\u59CB\u5DF2\u8BB0\u5F55"), /* @__PURE__ */ React.createElement("p", null, "\u5C1D\u8BD5\u63A7\u5236\u7248\u672C\u5DF2\u63A8\u8FDB\uFF0C\u4E94\u4EF6\u5B9E\u7269\u4ECD\u5360\u7528\u539F\u5C1D\u8BD5\uFF0C\u5B9E\u9645\u6D4B\u91CF\u5B8C\u6210\u6B21\u6570\u4E3A\u96F6\u3002\u540E\u7EED\u9010\u4EF6\u6548\u679C\u548C\u539F\u503C\u8BB0\u5F55\u987B\u4F7F\u7528\u8FD9\u4E2A\u539F\u5C1D\u8BD5\uFF0C\u4E0D\u80FD\u6362\u952E\u5192\u65B0\u6D4B\u91CF\u3002")), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h4", null, "\u5B9E\u7269\u4E0E\u5DF2\u786E\u8BA4\u5B9E\u9645\u6B21\u6570"), /* @__PURE__ */ React.createElement("div", { className: "qphysical-scroll" }, /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "\u5B9E\u6837"), /* @__PURE__ */ React.createElement("th", null, "\u5F53\u524D\u72B6\u6001 / \u63A7\u5236\u7248\u672C"), /* @__PURE__ */ React.createElement("th", null, "\u5B9E\u9645\u6D4B\u91CF\u6B21\u6570"))), /* @__PURE__ */ React.createElement("tbody", null, (a?.pieces || s.payload?.pieces || []).map((p) => /* @__PURE__ */ React.createElement("tr", { key: p.id || p.clientPieceKey }, /* @__PURE__ */ React.createElement("td", null, p.sampleCode), /* @__PURE__ */ React.createElement("td", null, p.physicalStatus === "reserved" ? "\u5360\u7528\u539F\u5C1D\u8BD5" : p.physicalStatus === "available" ? "\u53EF\u7528" : "\u5C1A\u672A\u767B\u8BB0", " / ", p.control?.version || "\u5C1A\u65E0"), /* @__PURE__ */ React.createElement("td", null, p.completedPhysicalAttempts ?? "\u5C1A\u672A\u51FA\u751F"))))))), s.pending && /* @__PURE__ */ React.createElement("aside", { className: "qphysical-pending" }, /* @__PURE__ */ React.createElement("h4", null, "\u539F\u7ED3\u679C\u5F85\u6838"), /* @__PURE__ */ React.createElement("code", null, s.pending.key), /* @__PURE__ */ React.createElement("p", null, "\u4ECD\u663E\u793A\u5DF2\u786E\u8BA4\u65E7\u5934\uFF0C\u5B8C\u6574\u5F85\u6838\u54CD\u5E94\u4E0D\u516C\u5F00\u3002\u6682\u672A\u67E5\u5230\u4E0D\u7B49\u5931\u8D25\uFF0C\u4E0D\u6362\u952E\u91CD\u63D0\u3002"), /* @__PURE__ */ React.createElement("button", { className: "button", disabled: busy, onClick: () => root({ type: "query" }) }, "\u53EA\u6309\u5F53\u524D\u539F\u952E\u8BFB\u53D6\u539F\u7ED3\u679C")), (s.error || session.error || s.notice) && /* @__PURE__ */ React.createElement("p", { role: s.error || session.error ? "alert" : "status" }, s.error || session.error || s.notice), /* @__PURE__ */ React.createElement("details", { className: "qphysical-history", onToggle: (e) => {
    if (e.target === e.currentTarget) setHistoryOpen(e.currentTarget.open);
  } }, /* @__PURE__ */ React.createElement("summary", null, "\u672C\u4EFB\u52A1\u5B8C\u6574\u539F\u5305\u4E0E\u72EC\u7ACB\u5F53\u524D\u5934"), /* @__PURE__ */ React.createElement("nav", { className: "qphysical-cases", "aria-label": "\u672C\u4EFB\u52A1\u5386\u53F2\u539F\u5305" }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": !session.selected, onClick: () => commit({ selected: "" }) }, "\u6700\u8FD1\u5DF2\u786E\u8BA4\u539F\u5305"), history.map((h, i) => /* @__PURE__ */ React.createElement("button", { type: "button", key: h.key, "aria-pressed": session.selected === h.key, onClick: () => commit({ selected: h.key }) }, i + 1, " \xB7 ", names[h.kind] || h.kind, " \xB7 ", h.at))), record ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Json, { title: "\u5B8C\u6574\u539F\u903B\u8F91\u8F93\u5165 B", value: record.B }), /* @__PURE__ */ React.createElement(Json, { title: "\u5B8C\u6574\u539F\u54CD\u5E94 R", value: record.packet.R }), /* @__PURE__ */ React.createElement(Json, { title: "\u51C6\u786E\u539F\u4F20\u8F93\u89D2\u8272 transport", value: record.packet.transport }), /* @__PURE__ */ React.createElement(Json, { title: "\u51C6\u786E\u539F\u79C1\u6709\u6267\u884C\u89D2\u8272 private-execution", value: record.packet.privateExecution }), /* @__PURE__ */ React.createElement(Json, { title: "\u539F\u9886\u57DF\u4E8B\u4EF6\u4E0E\u4E8B\u52A1\u8BC1\u636E", value: { event: record.packet.event || record.packet.E, transactionEvidence: record.packet.transactionEvidence } }), record.packet.documents.map((d) => /* @__PURE__ */ React.createElement(Json, { title: "\u767B\u8BB0\u539F\u4EF6 \xB7 " + d.role, key: d.id, value: d })), /* @__PURE__ */ React.createElement(Json, { title: "\u539FSchema\u4E0E\u672C\u5730\u5FEB\u7167\u7CBE\u786Eprovider", value: { schemas: record.packet.schemaRecords, localStorage: record.packet.localStorage, archive: record.packet.archive, localCommit: record.packet.localCommit } })) : /* @__PURE__ */ React.createElement("p", null, "\u4EC5\u5C55\u793A\u672C\u4EFB\u52A1\u5F53\u524D\u6709\u6743\u8BFB\u53D6\u7684\u5DF2\u786E\u8BA4\u539F\u5305\uFF1B\u5F85\u6838\u539F\u54CD\u5E94\u4E0D\u516C\u5F00\u3002"), /* @__PURE__ */ React.createElement(Json, { title: "\u72EC\u7ACB\u5F53\u524D\u5934", value: { collection: a?.collection, attempt: a?.attempt, pieces: a?.pieces } })), /* @__PURE__ */ React.createElement("details", { className: "qphysical-history" }, /* @__PURE__ */ React.createElement("summary", null, "\u672C\u6B21\u529E\u7406\u524D\u8BFB\u53D6\u7684\u51BB\u7ED3\u6765\u6E90"), /* @__PURE__ */ React.createElement("p", null, "\u4EE5\u4E0B\u662F\u672C\u6B21\u529E\u7406\u524D\u7684\u6765\u6E90\u89C2\u5BDF\u3002\u63D0\u4EA4\u6216\u6761\u4EF6\u53D8\u5316\u540E\u4EC5\u4F5C\u5386\u53F2\uFF0C\u540E\u7EE7\u52A8\u4F5C\u987B\u6309\u5F53\u524D\u5934\u91CD\u8BFB\u3002"), /* @__PURE__ */ React.createElement(Json, { title: "\u5B8C\u6574\u529E\u7406\u6765\u6E90\u4E0E\u539F\u4EF6", value: session.frame }), session.start && /* @__PURE__ */ React.createElement(Json, { title: "\u72EC\u7ACB\u4EBA\u5DE5\u6D3E\u5DE5\u4E0E\u5B9E\u9645\u5F00\u59CB\u539F\u4E8B\u5B9E", value: { manual: session.start.manual, happened: session.start.happened, issuerPolicy: session.start.policy } }))));
}
export {
  PhysicalStartJourney as default
};
