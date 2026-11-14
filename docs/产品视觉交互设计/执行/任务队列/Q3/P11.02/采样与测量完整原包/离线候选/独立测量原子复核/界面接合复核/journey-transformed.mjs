import React, { useRef, useState } from "./mockReact.mjs";
import { useWorkspaceState } from "./mockSession.mjs";
import * as U from "./measurement-browser.bundle.mjs";
const A = U.reserveSource, js = (x) => JSON.stringify(x, null, 2), short = (x) => x ? x.slice(0, 8) + "\u2026" : "\u5C1A\u65E0";
const modes = { normal: "\u6B63\u5E38\u529E\u7406", lost: "\u8BB0\u5F55\u540E\u54CD\u5E94\u4E22\u5931", notfound: "\u539F\u952E\u6682\u672A\u67E5\u5230", offline: "\u79BB\u7EBF\u4FDD\u7559", revoked: "\u64A4\u56DE\u5F53\u524D\u8BFB\u53D6\u6743", noWrite: "\u4EC5\u4FDD\u8BFB\u53D6\u6743", stale: "\u5F53\u524D\u6765\u6E90\u53D8\u5316", expired: "\u529E\u7406\u653F\u7B56\u8FC7\u671F" };
const ends = { desktop: "\u4E13\u4E1A\u684C\u9762", web: "Web\u534F\u540C\u53EA\u8BFB", touch: "\u8F66\u95F4\u89E6\u6478\u53EA\u8BFB", mobile: "\u79FB\u52A8\u4EFB\u52A1\u53EA\u8BFB", management: "\u7ECF\u8425\u7BA1\u7406\u6458\u8981", deviceSync: "\u8BBE\u5907\u4E0E\u540C\u6B65\u89C2\u5BDF" };
const labels = { available: "\u53EF\u7528", reserved: "\u5DF2\u51C6\u5907\uFF0C\u672A\u786E\u8BA4\u5F00\u59CB", started: "\u5DF2\u8BB0\u5F55\u5B9E\u9645\u5F00\u59CB", unknown: "\u539F\u6548\u679C\u5F85\u6838", in_storage: "\u5DF2\u5728\u5E93\u4FDD\u7BA1" };
function Json({ title, value }) {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ React.createElement("details", { className: "qphysical-original", onToggle: (e) => setOpen(e.currentTarget.open) }, /* @__PURE__ */ React.createElement("summary", null, title), open && /* @__PURE__ */ React.createElement("pre", null, js(value)));
}
function initial() {
  const r = U.createLocalMeasurementRuntime();
  return { state: r.state, controller: r.controller, phase: "sampling", assets: [], active: null, frame: null, selected: "", error: "" };
}
function PhysicalMeasurementJourney() {
  const [session, setSession] = useWorkspaceState("quality.physical.measurement.actual.v2", initial), ref = useRef(session);
  ref.current = session;
  const [busy, setBusy] = useState(false), flight = useRef(false), s = U.localPhysicalBirthView(session.state), a = s.aggregate, phase = session.phase, history = s.history || [], selected = session.selected || history.at(-1)?.key;
  const commit = (patch) => {
    const next = { ...ref.current, ...patch };
    ref.current = next;
    setSession(next);
  };
  const work = async (fn) => {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      commit({ state: U.localPhysicalBirthView(ref.current.state), error: e.message || "\u672C\u6B21\u8BFB\u53D6\u672A\u5B8C\u6210\uFF0C\u4FDD\u7559\u539F\u4EFB\u52A1\u3002" });
    } finally {
      flight.current = false;
      setBusy(false);
    }
  };
  function observe(mode, end) {
    if (flight.current) return;
    let current = U.localPhysicalBirthView(ref.current.state);
    if (mode) {
      current = U.localPhysicalBirthReducer(current, { type: "set", key: "mode", value: mode });
      for (const asset of ref.current.assets) A.setBornReserveCurrent(asset.authority, { readAllowed: mode !== "revoked", issueAllowed: ["normal", "lost"].includes(mode) });
    }
    if (end) {
      current = U.localPhysicalBirthReducer(current, { type: "set", key: "end", value: end });
      for (const asset of ref.current.assets) A.setBornReserveCurrent(asset.authority, { end });
    }
    commit({ state: current, frame: null, error: "" });
  }
  function restore() {
    if (flight.current) return;
    let current = U.localPhysicalBirthReducer(ref.current.state, { type: "restoreRead" });
    for (const asset of ref.current.assets) A.setBornReserveCurrent(asset.authority, { readAllowed: true, issueAllowed: true });
    commit({ state: current, frame: null, error: "" });
  }
  function root(e) {
    if (flight.current) return;
    commit({ state: U.localPhysicalBirthReducer(U.localPhysicalBirthView(ref.current.state), e), error: "" });
  }
  async function saveSampling() {
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state), next = await U.executeLocalPhysicalBirth(current, { id: crypto.randomUUID(), at: current.at });
      commit({ state: next, phase: next.aggregate ? "reserve" : "sampling", error: "" });
    });
  }
  async function prepare() {
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state);
      if (current.pending) throw Error("\u539F\u7ED3\u679C\u4ECD\u5F85\u6838\uFF0C\u8BF7\u4FDD\u7559\u539F\u952E\u3002");
      const birth = current.history?.find((h) => h.kind === "record");
      if (!birth) throw Error("\u5148\u786E\u8BA4\u5B9E\u9645\u91C7\u6837\u767B\u8BB0\u7684\u539F\u7ED3\u679C\u3002");
      if (current.end !== "desktop" || !["normal", "lost"].includes(current.mode)) throw Error("\u5F53\u524D\u7AEF\u6216\u529E\u7406\u6761\u4EF6\u4EC5\u4FDD\u8BFB\u53D6\uFF0C\u8BF7\u7531\u4E13\u4E1A\u684C\u9762\u91C7\u6837\u6D4B\u91CF\u5C97\u51C6\u5907\u3002");
      if (current.aggregate?.attempt) throw Error("\u672C\u7EC4\u5DF2\u6709\u539F\u5C1D\u8BD5\uFF0C\u6309\u539F\u5206\u652F\u7EE7\u7EED\uFF0C\u4E0D\u91CD\u590D\u51C6\u5907\u3002");
      let asset = ref.current.active, frame;
      if (asset) {
        try {
          A.refreshBornReserveHead(asset.authority);
          frame = A.readBornReserveOriginFrameByKey(asset.owner, asset.key);
        } catch {
          frame = null;
        }
      }
      if (!frame) {
        const runtime = A.createBornReserveOriginRuntime(current, birth.key), suffix = crypto.randomUUID();
        A.declareBornReserveSchema(runtime.owner, { key: "schema/declare/" + suffix, expectedVersion: "0" });
        A.transitionBornReserveSchema(runtime.owner, { key: "schema/check/" + suffix, expectedVersion: "1", action: "check" });
        A.transitionBornReserveSchema(runtime.owner, { key: "schema/activate/" + suffix, expectedVersion: "2", action: "activate" });
        const key = "registered/reserve/" + suffix;
        A.registerBornReserveOrigin(runtime.owner, { key, expectedSchemaVersion: "3" });
        asset = { ...runtime, key };
        frame = A.readBornReserveOriginFrameByKey(asset.owner, key);
        commit({ assets: [...ref.current.assets, asset] });
      }
      commit({ state: U.localPhysicalBirthView(current), active: asset, frame, phase: "reserve", error: "" });
    });
  }
  async function acknowledge(value) {
    if (phase === "sampling") {
      root({ type: "ack", value });
      return;
    }
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state), next = await U.executeLocalMeasurementReserve(current, { type: "ack", value }, ref.current.active?.owner, ref.current.frame);
      commit({ state: next, error: "" });
    });
  }
  async function saveReserve() {
    await work(async () => {
      const current = U.localPhysicalBirthView(ref.current.state), frame = ref.current.frame;
      if (!frame) throw Error("\u5148\u8BFB\u53D6\u5B8C\u6574\u6D4B\u91CF\u51C6\u5907\u6765\u6E90\u3002");
      const next = await U.executeLocalMeasurementReserve(current, { id: crypto.randomUUID(), at: frame.context.observedAt }, ref.current.active.owner, frame);
      commit({ state: next, error: "" });
    });
  }
  function query() {
    if (flight.current) return;
    const next = U.localPhysicalBirthReducer(U.localPhysicalBirthView(ref.current.state), { type: "query" });
    commit({ state: next, phase: next.aggregate ? "reserve" : ref.current.phase, error: "" });
  }
  const read = selected ? U.readLocalPhysicalBirthOriginal(s, selected) : { status: "none" }, record = read.status === "completed" ? read.record : null;
  const canAct = s.readable && s.rawReadable && s.end === "desktop" && ["normal", "lost"].includes(s.mode) && !s.pending, prepared = !!session.frame, confirmed = phase === "sampling" ? !!s.confirmation : s.reserveConfirmation?.confirmed === true, alreadyReserved = !!a?.attempt;
  const rows = a?.pieces || s.payload?.pieces || [];
  return /* @__PURE__ */ React.createElement("div", { className: "qphysical-birth qmeasurement-journey", "aria-label": "\u91C7\u6837\u4EA4\u7ED9\u6D4B\u91CF\u7684\u5B8C\u6574\u4EFB\u52A1" }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("h3", null, "\u628A\u5DF2\u91C7\u5B9E\u6837\u4EA4\u7ED9\u6D4B\u91CF\u51C6\u5907"), /* @__PURE__ */ React.createElement("p", null, "\u672C\u4EFB\u52A1\u4ECE\u539F\u91C7\u6837\u767B\u8BB0\u5F00\u59CB\u3002\u4E24\u4E2A\u6765\u6E90\u5171\u7528\u4E94\u4EF6\u76F8\u5BB9\u5B9E\u7269\uFF0C\u4E03\u4E2A\u7528\u9014\u5206\u522B\u4FDD\u7559\uFF1B\u51C6\u5907\u5B8C\u6210\u540E\u4ECD\u987B\u53E6\u884C\u8BB0\u5F55\u5B9E\u9645\u5F00\u59CB\u548C\u9010\u4EF6\u6548\u679C\u3002"), /* @__PURE__ */ React.createElement("p", { className: "qphysical-footnote" }, "\u672C\u5730\u5408\u6210\u6F14\u7EC3\u3002\u5F53\u524D\u4E13\u4E1A\u684C\u9762\u53EF\u529E\u7406\uFF0C\u5176\u4ED6\u7AEF\u6309\u7528\u9014\u8BFB\u53D6\uFF1B\u672C\u9875\u4E0D\u542F\u52A8\u4EEA\u5668\u3001\u4E0D\u751F\u6210\u6D4B\u503C\u6216\u8D28\u91CF\u653E\u884C\u3002")), /* @__PURE__ */ React.createElement("div", { className: "qphysical-controls" }, /* @__PURE__ */ React.createElement("label", null, "\u7AEF\u89C6\u56FE", /* @__PURE__ */ React.createElement("select", { disabled: busy || !s.readable, value: s.end || "desktop", onChange: (e) => observe(null, e.target.value) }, Object.entries(ends).map(([k, v]) => /* @__PURE__ */ React.createElement("option", { value: k, key: k }, v)))), /* @__PURE__ */ React.createElement("label", null, "\u5F53\u524D\u529E\u7406\u6761\u4EF6", /* @__PURE__ */ React.createElement("select", { disabled: busy || !s.readable, value: s.mode || "revoked", onChange: (e) => observe(e.target.value) }, Object.entries(modes).map(([k, v]) => /* @__PURE__ */ React.createElement("option", { value: k, key: k }, v)))), /* @__PURE__ */ React.createElement("button", { className: "button", disabled: busy, onClick: () => {
    if (flight.current) return;
    const next = initial();
    ref.current = next;
    setSession(next);
  } }, "\u53E6\u5F00\u5B8C\u6574\u6F14\u7EC3")), !s.readable || s.currentReadable === false ? /* @__PURE__ */ React.createElement("aside", { className: "qphysical-note qphysical-warning" }, /* @__PURE__ */ React.createElement("p", null, s.error, " \u5F53\u524D\u5B8C\u6574\u6765\u6E90\u3001\u5F53\u524D\u5934\u548C\u5173\u8054\u539F\u5305\u5747\u4E0D\u5C55\u793A\uFF1B\u5386\u53F2\u8D44\u683C\u4E0E\u5F53\u524D\u8D44\u683C\u5206\u5F00\u6838\u5BF9\u3002"), s.pending && /* @__PURE__ */ React.createElement("p", null, "\u4FDD\u7559\u539F\u952E\uFF1A", /* @__PURE__ */ React.createElement("code", null, s.pending.key)), /* @__PURE__ */ React.createElement("button", { className: "button", disabled: busy, onClick: restore }, "\u91CD\u65B0\u89C2\u5BDF\u5F53\u524D\u8BFB\u53D6\u8D44\u683C")) : !s.rawReadable ? /* @__PURE__ */ React.createElement("aside", { className: "qphysical-note" }, /* @__PURE__ */ React.createElement("h4", null, "\u91C7\u6837\u6D4B\u91CF\u6458\u8981"), /* @__PURE__ */ React.createElement("p", null, "\u5DF2\u786E\u8BA4\u539F\u5305 ", s.summary.originalCount ?? "\u5F53\u524D\u4E0D\u53EF\u8BFB", " \u4EFD\u3002", s.summary.pending ? "\u6709\u4E00\u4EFD\u539F\u7ED3\u679C\u5F85\u6838\u3002" : "\u6CA1\u6709\u5F85\u6838\u539F\u7ED3\u679C\u3002"), /* @__PURE__ */ React.createElement("p", null, "\u672C\u7AEF\u4E0D\u63D0\u4F9B\u529E\u7406\u8F93\u5165\u6216\u9010\u4EF6\u539F\u4EF6\uFF0C\u4E0D\u6388\u4EBA\u5DE5\u64CD\u4F5C\u3002")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("ol", { className: "qmeasurement-steps" }, /* @__PURE__ */ React.createElement("li", { "aria-current": phase === "sampling" ? "step" : void 0 }, /* @__PURE__ */ React.createElement("strong", null, "1 \u6838\u539F\u91C7\u6837\u5E76\u767B\u8BB0"), /* @__PURE__ */ React.createElement("span", null, a ? "\u5DF2\u786E\u8BA4\u4E94\u4EF6\u91C7\u6837\u539F\u4EF6" : "\u539F\u4E8B\u5B9E\u5F85\u767B\u8BB0\u786E\u8BA4")), /* @__PURE__ */ React.createElement("li", { "aria-current": phase === "reserve" && !alreadyReserved ? "step" : void 0 }, /* @__PURE__ */ React.createElement("strong", null, "2 \u51C6\u5907\u672C\u7EC4\u6D4B\u91CF\u5C1D\u8BD5"), /* @__PURE__ */ React.createElement("span", null, alreadyReserved ? "\u5DF2\u786E\u8BA4\u51C6\u5907\uFF0C\u672A\u5B9E\u9645\u5F00\u59CB" : prepared ? "\u6765\u6E90\u5DF2\u8BFB\uFF0C\u5F85\u5B8C\u6574\u6838\u5BF9" : "\u5F85\u8BFB\u53D6\u672C\u7EC4\u5F53\u524D\u6765\u6E90")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, "3 \u4EA4\u5B9E\u9645\u5F00\u59CB\u4E0E\u6548\u679C\u8BB0\u5F55"), /* @__PURE__ */ React.createElement("span", null, "\u540E\u7EE7\u5DE5\u4F5C\u9762\u63A5\u7EED\uFF1B\u672C\u9875\u4E0D\u4EE3\u586B\u7269\u7406\u4E8B\u5B9E"))), /* @__PURE__ */ React.createElement("div", { className: "qphysical-heads" }, /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("small", null, s.pending ? "\u5DF2\u786E\u8BA4\u7684\u65E7\u96C6\u5408\u5934" : "\u5F53\u524D\u5DF2\u786E\u8BA4\u96C6\u5408"), /* @__PURE__ */ React.createElement("strong", null, a ? "\u6709\u6548 \xB7 " + short(a.collection.id) : "\u5C1A\u672A\u767B\u8BB0"), /* @__PURE__ */ React.createElement("span", null, a ? "\u63A7\u5236\u7248\u672C " + a.collection.control.version : "\u5C1A\u65E0\u5DF2\u786E\u8BA4\u96C6\u5408")), /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("small", null, s.pending ? "\u5DF2\u786E\u8BA4\u65E7\u5C1D\u8BD5" : "\u5F53\u524D\u672C\u7EC4\u5C1D\u8BD5"), /* @__PURE__ */ React.createElement("strong", null, a?.attempt ? labels[a.attempt.status] || a.attempt.status : "\u5C1A\u65E0\u5C1D\u8BD5"), /* @__PURE__ */ React.createElement("span", null, a?.attempt ? short(a.attempt.id) + " \xB7 \u63A7\u5236\u7248\u672C " + a.attempt.control.version : "\u91C7\u6837\u767B\u8BB0\u4E0D\u7B49\u4E8E\u6D4B\u91CF\u51C6\u5907"))), /* @__PURE__ */ React.createElement("div", { className: "qphysical-grid" }, /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h4", null, phase === "sampling" ? "\u767B\u8BB0\u5DF2\u7ECF\u91C7\u96C6\u7684\u4E94\u4EF6\u5B9E\u6837" : alreadyReserved ? "\u672C\u7EC4\u51C6\u5907\u5DF2\u8BB0\u5F55" : "\u51C6\u5907\u540C\u4E00\u7EC4\u7684\u4E94\u4EF6\u5B9E\u6837"), /* @__PURE__ */ React.createElement("p", null, phase === "sampling" ? "\u6838\u539F\u91C7\u6837\u4EBA\u3001\u65F6\u70B9\u3001\u4E24\u4E2A\u6765\u6E90\u548C\u4E94\u4EF6\u4EA4\u63A5\u89C2\u5BDF\u3002" : alreadyReserved ? "\u539F\u5C1D\u8BD5\u3001\u4E94\u4E2A\u6210\u5458\u3001\u4E03\u4E2A\u8986\u76D6\u548C\u9010\u4EF6\u5F53\u524D\u5934\u5DF2\u4FDD\u7559\u3002\u5B9E\u9645\u6D4B\u91CF\u6B21\u6570\u4ECD\u4E3A\u96F6\uFF0C\u540E\u7EED\u6309\u6B64\u539F\u5C1D\u8BD5\u8BB0\u5F55\u5F00\u59CB\u3002" : "\u8D23\u4EFB\u6D4B\u91CF\u5C97\u6838\u6BCF\u4EF6\u5F53\u524D\u63A7\u5236\u7248\u3001\u4E03\u4E2A\u7528\u9014\u3001\u5904\u7406\u653F\u7B56\u548C\u539F\u6D3E\u5DE5\u3002\u51C6\u5907\u53EA\u4FDD\u7559\u6210\u5458\uFF0C\u4E0D\u542F\u52A8\u8BBE\u5907\u3002"), phase === "reserve" && !alreadyReserved && /* @__PURE__ */ React.createElement("button", { className: "button", disabled: busy || !canAct, onClick: prepare }, prepared ? "\u6309\u5F53\u524D\u5934\u91CD\u8BFB\u51C6\u5907\u6765\u6E90" : "\u8BFB\u53D6\u672C\u7EC4\u5B8C\u6574\u51C6\u5907\u6765\u6E90"), /* @__PURE__ */ React.createElement("label", null, "\u672C\u6B21\u8BB0\u5F55\u539F\u56E0", /* @__PURE__ */ React.createElement("textarea", { rows: 3, maxLength: 2e3, value: s.reason || "", disabled: busy || !canAct || alreadyReserved, onChange: (e) => root({ type: "set", key: "reason", value: e.target.value }) })), !alreadyReserved && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "qphysical-check" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: confirmed, disabled: busy || !canAct || phase === "reserve" && !prepared, onChange: (e) => acknowledge(e.target.checked) }), "\u5DF2\u6838\u5B8C\u6574\u8F93\u5165\u3001\u9010\u4EF6\u4E8B\u5B9E\u3001\u5F53\u524D\u5934\u53CA\u672C\u4EBA\u804C\u8D23\uFF1B\u4E0D\u7B7E\u53D1\u8BBE\u5907\u542F\u52A8\u6216\u8D28\u91CF\u653E\u884C"), /* @__PURE__ */ React.createElement("button", { className: "button primary", disabled: busy || !canAct || !confirmed, onClick: phase === "sampling" ? saveSampling : saveReserve }, busy ? "\u6B63\u5728\u4FDD\u7559\u672C\u6B21\u539F\u5305\u2026" : phase === "sampling" ? "\u767B\u8BB0\u8FD9\u4E94\u4EF6\u5B9E\u6837" : "\u786E\u8BA4\u51C6\u5907\u672C\u7EC4\u6D4B\u91CF\u5C1D\u8BD5")), session.frame && /* @__PURE__ */ React.createElement("dl", { className: "qphysical-meta" }, /* @__PURE__ */ React.createElement("dt", null, "\u672C\u6B21\u8D23\u4EFB\u6D4B\u91CF\u5458\u5DE5"), /* @__PURE__ */ React.createElement("dd", null, session.frame.source.body.responsibleOperatorId), /* @__PURE__ */ React.createElement("dt", null, "\u72EC\u7ACB\u91C7\u6837\u4E49\u52A1"), /* @__PURE__ */ React.createElement("dd", null, "\u6765\u6E90A 2\u4EF6\u3001\u6765\u6E90B 5\u4EF6\uFF1B\u672C\u7EC45\u4EF6\u5B9E\u7269/7\u7528\u9014"), /* @__PURE__ */ React.createElement("dt", null, "\u5F53\u524D\u539F\u89C2\u5BDF\u65F6\u70B9\uFF08UTC\uFF09"), /* @__PURE__ */ React.createElement("dd", null, session.frame.context.observedAt))), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h4", null, "\u6BCF\u4EF6\u5B9E\u7269\u4E0E\u5DF2\u53D1\u751F\u6B21\u6570"), /* @__PURE__ */ React.createElement("div", { className: "qphysical-scroll" }, /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "\u5B9E\u6837"), /* @__PURE__ */ React.createElement("th", null, "\u7269\u7406\u4E0E\u4FDD\u7BA1"), /* @__PURE__ */ React.createElement("th", null, "\u5DF2\u786E\u8BA4\u5B9E\u9645\u6B21\u6570"))), /* @__PURE__ */ React.createElement("tbody", null, rows.map((p) => /* @__PURE__ */ React.createElement("tr", { key: p.id || p.clientPieceKey }, /* @__PURE__ */ React.createElement("td", null, p.sampleCode, /* @__PURE__ */ React.createElement("small", null, p.clientPieceKey)), /* @__PURE__ */ React.createElement("td", null, a ? labels[p.physicalStatus] || p.physicalStatus : "\u5C1A\u672A\u767B\u8BB0\u786E\u8BA4", /* @__PURE__ */ React.createElement("small", null, a ? labels[p.custodyStatus] || p.custodyStatus : "\u9010\u4EF6\u539F\u4EA4\u63A5\u5DF2\u786E\u8BA4")), /* @__PURE__ */ React.createElement("td", null, p.completedPhysicalAttempts ?? "\u5C1A\u672A\u51FA\u751F")))))), /* @__PURE__ */ React.createElement("p", null, "\u51C6\u5907\u4E0D\u8BA1\u5B9E\u9645\u53D1\u751F\u6B21\u6570\u3002\u8BB0\u5F55\u5F00\u59CB\u3001\u53D6\u6D88\u53CA\u9010\u4EF6\u7269\u7406\u6548\u679C\u8981\u5404\u6709\u539F\u8BC1\u636E\uFF1B\u6D88\u8017\u6216\u635F\u574F\u4EF6\u4E0D\u80FD\u56E0\u65B0\u8BB0\u5F55\u518D\u751F\u3002"))), s.pending && /* @__PURE__ */ React.createElement("aside", { className: "qphysical-pending" }, /* @__PURE__ */ React.createElement("h4", null, phase === "sampling" ? "\u91C7\u6837\u767B\u8BB0" : "\u6D4B\u91CF\u51C6\u5907", "\u539F\u7ED3\u679C\u5F85\u6838"), /* @__PURE__ */ React.createElement("p", null, "\u53EA\u4FDD\u672C\u6B21\u539F\u952E\uFF1A", /* @__PURE__ */ React.createElement("code", null, s.pending.key)), /* @__PURE__ */ React.createElement("p", null, "\u4ECD\u663E\u793A\u5DF2\u786E\u8BA4\u65E7\u5934\uFF0C\u672A\u786E\u8BA4\u7684\u54CD\u5E94\u548C\u65B0\u5934\u4FDD\u6301\u79C1\u6709\uFF1B\u6682\u672A\u67E5\u5230\u4E0D\u7B49\u5931\u8D25\uFF0C\u4E0D\u6362\u952E\u91CD\u63D0\u3002"), /* @__PURE__ */ React.createElement("button", { className: "button primary", disabled: busy, onClick: query }, "\u53EA\u6309\u5F53\u524D\u539F\u952E\u8BFB\u53D6\u539F\u7ED3\u679C")), (s.error || session.error || s.notice) && /* @__PURE__ */ React.createElement("p", { className: "qphysical-feedback " + (s.error || session.error ? "qphysical-error" : ""), role: s.error || session.error ? "alert" : "status" }, s.error || session.error || (s.notice?.includes("\u5B8C\u6574L/T/E/R") ? "\u540C\u4E00\u539F\u5305\u5DF2\u786E\u8BA4\uFF0C\u539F\u8F93\u5165\u4E0E\u539F\u54CD\u5E94\u6309\u539F\u5B57\u8282\u4FDD\u7559\u3002" : s.notice)), /* @__PURE__ */ React.createElement("details", { className: "qphysical-history" }, /* @__PURE__ */ React.createElement("summary", null, "\u5DF2\u786E\u8BA4\u539F\u5305\u4E0E\u72EC\u7ACB\u5F53\u524D\u5934"), /* @__PURE__ */ React.createElement("label", null, "\u672C\u4EFB\u52A1\u5386\u53F2\u539F\u5305", /* @__PURE__ */ React.createElement("select", { value: session.selected, onChange: (e) => commit({ selected: e.target.value }) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "\u6700\u8FD1\u5DF2\u786E\u8BA4\u539F\u5305"), history.map((h, i) => /* @__PURE__ */ React.createElement("option", { value: h.key, key: h.key }, i + 1, " \xB7 ", h.kind === "reserve" ? "\u6D4B\u91CF\u51C6\u5907" : "\u5B9E\u6837\u767B\u8BB0", " \xB7 ", h.at)))), record ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", null, "\u5386\u53F2\u539F\u4EF6\u53EA\u8BFB\uFF0C\u4E0D\u8986\u76D6\u5F53\u524D\u5934\uFF1B\u539F\u952E\u8BFB\u53D6\u4E0D\u91CD\u65B0\u6267\u884C\u539F\u547D\u4EE4\u3002"), /* @__PURE__ */ React.createElement(Json, { title: "\u5B8C\u6574\u539F\u903B\u8F91\u8F93\u5165 B", value: record.B }), /* @__PURE__ */ React.createElement(Json, { title: "\u5B8C\u6574\u539F\u54CD\u5E94 R", value: record.packet.R }), /* @__PURE__ */ React.createElement(Json, { title: "\u51C6\u786E\u539F\u4F20\u8F93\u89D2\u8272 transport", value: record.packet.transport }), /* @__PURE__ */ React.createElement(Json, { title: "\u51C6\u786E\u539F\u79C1\u6709\u6267\u884C\u89D2\u8272 private-execution", value: record.packet.privateExecution }), /* @__PURE__ */ React.createElement(Json, { title: "\u539F\u9886\u57DF\u4E8B\u4EF6\u4E0E\u4E8B\u52A1\u8BC1\u636E", value: { event: record.packet.event || record.packet.E, transactionEvidence: record.packet.transactionEvidence } }), record.packet.documents.map((d) => /* @__PURE__ */ React.createElement(Json, { key: d.id, title: "\u767B\u8BB0\u539F\u4EF6 \xB7 " + d.role, value: d })), /* @__PURE__ */ React.createElement(Json, { title: "\u539F\u547D\u4EE4\u4E0ESchema\u751F\u547D\u5468\u671F", value: { commandDefinition: record.packet.commandDefinition, schemas: record.packet.schemaRecords.map(({ closure, ...r }) => r) } }), /* @__PURE__ */ React.createElement(Json, { title: "\u672C\u5730\u5FEB\u7167\u4E0E\u7CBE\u786Eprovider\u8FB9\u754C", value: { localStorage: record.packet.localStorage, archive: record.packet.archive, boundary: record.packet.boundary, localCommit: record.packet.localCommit } })) : /* @__PURE__ */ React.createElement("p", null, "\u5F53\u524D\u6CA1\u6709\u6B64\u4EFB\u52A1\u4E0B\u6709\u6743\u53EF\u8BFB\u7684\u5DF2\u786E\u8BA4\u539F\u5305\u3002\u5F85\u6838\u5168\u6587\u4E0D\u516C\u5F00\uFF0C\u5386\u53F2\u548C\u53E6\u4E00\u4E2A\u4EFB\u52A1\u4E0D\u5BFC\u5165\u4E3A\u5F53\u524D\u3002"), /* @__PURE__ */ React.createElement(Json, { title: "\u72EC\u7ACB\u5F53\u524D\u96C6\u5408\u4E0E\u5C1D\u8BD5\u5934", value: { collection: a?.collection, attempt: a?.attempt, pieces: a?.pieces?.map((p) => ({ id: p.id, control: p.control, physicalStatus: p.physicalStatus, completedPhysicalAttempts: p.completedPhysicalAttempts })) } })), /* @__PURE__ */ React.createElement("details", { className: "qphysical-history" }, /* @__PURE__ */ React.createElement("summary", null, "\u529E\u7406\u6765\u6E90\u53CA\u5B8C\u6574\u8F93\u5165"), session.frame ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", null, "\u4EE5\u4E0B\u4FDD\u7559\u672C\u6B21\u529E\u7406\u524D\u8BFB\u53D6\u7684\u6765\u6E90\u4E0E\u8D44\u683C\u89C2\u5BDF\u3002\u63D0\u4EA4\u6216\u6761\u4EF6\u53D8\u5316\u540E\uFF0C\u5B83\u4EEC\u4F5C\u4E3A\u5386\u53F2\u539F\u4EF6\u4FDD\u7559\uFF1B\u540E\u7EED\u52A8\u4F5C\u987B\u53E6\u6309\u5F53\u524D\u5934\u8BFB\u53D6\uFF0C\u4E0D\u80FD\u6CBF\u7528\u4E3A\u5F53\u524D\u529E\u7406\u8D44\u683C\u3002"), /* @__PURE__ */ React.createElement(Json, { title: "\u51BB\u7ED3\u7684\u6D4B\u91CF\u51C6\u5907\u4E1A\u52A1\u8F93\u5165", value: session.frame.source.body }), /* @__PURE__ */ React.createElement(Json, { title: "\u539F\u6D3E\u5DE5\u8F93\u5165\u53CA\u6765\u4EF6\u539F\u53D7\u7406", value: session.frame.source.input }), /* @__PURE__ */ React.createElement(Json, { title: "\u672C\u6B21\u6765\u6E90\u767B\u8BB0\u4E0E\u51BB\u7ED3\u7684\u8BFB\u53D6\u89C2\u5BDF", value: { registration: session.frame.registration.registrationReceipt, inputSchema: session.frame.inputSchemaRecord, context: session.frame.context, currentGuard: session.frame.currentGuard, boundary: session.frame.boundary } })) : phase === "sampling" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Json, { title: "\u5F53\u524D\u91C7\u6837\u767B\u8BB0\u4E1A\u52A1\u8F93\u5165", value: s.payload }), /* @__PURE__ */ React.createElement(Json, { title: "\u9010\u4EF6\u4EA4\u63A5\u4E0E\u521D\u72B6\u6001\u89C2\u5BDF", value: s.source?.layerMapping })) : /* @__PURE__ */ React.createElement("p", null, "\u5C1A\u672A\u53D6\u5F97\u672C\u6B21\u52A8\u4F5C\u7684\u53EF\u6D88\u8D39\u6765\u6E90\uFF0C\u539F\u5305\u4E0E\u5F53\u524D\u5934\u4ECD\u5206\u522B\u4FDD\u7559\u3002"))));
}
export {
  PhysicalMeasurementJourney as default
};
