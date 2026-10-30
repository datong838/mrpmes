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
const canonical = (v) => v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(canonical).join(",") + "]" : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
const digest = (v) => sha256(canonical(v));
const readers$9 = /* @__PURE__ */ new WeakMap(), uid = () => crypto.randomUUID();
function createMethodStandardVisualExample() {
  const fixtureId = uid(), methodId = uid(), controlId = uid(), method = { id: uid(), stage: "received", simulation: true, runtimeRegistered: false, businessFactsWritten: false, body: { schemaVersion: "quality.sampling-method-draft.1", methodCode: "EXAMPLE-THICKNESS", methodName: "厚度检验方法 · 独立样例", baseMethodRevisionId: null, destructive: false, sharingAllowed: false, samplePieceUomId: uid(), applicableValueKinds: ["numeric"], windowPolicyCode: "example.fixed-window", requiresInstrument: true, sopDocumentRevisionId: uid(), instruments: [{ clientLineKey: "example-gauge-1", instrumentId: uid(), sortNo: 1 }] }, publication: { simulation: true, methodRevisionId: methodId, controlId, controlVersion: "1", status: "active" }, handoff: { simulation: true, methodRevisionId: methodId, controlId, controlVersion: "1", samplingAuthorized: false, calibrationAsserted: false } };
  method.sourceFingerprint = digest({ fixtureId, method });
  const source2 = { method, fingerprint: method.sourceFingerprint, sourceKind: "independent_visual_example", currentEnterpriseSourceVerified: false, unitLabel: "微米", sampleUnitLabel: "样件", characteristicLabel: "厚度（独立样例）", parentSource: { fixtureId, simulation: true, assumedUpstreamOnly: true, scope: "独立合成前提，不是原任务/企业来源/出生记录" } };
  const reader = Object.freeze({ kind: "method_standard_visual_example_reader" });
  readers$9.set(reader, source2);
  return { profile: "quality.method-standard.example.1", exampleReader: reader, method: structuredClone(method), simulation: true };
}
function readMethodStandardVisualExample(reader) {
  const value = readers$9.get(reader);
  return value ? structuredClone(value) : null;
}
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var _2020 = { exports: {} };
var core$1 = {};
var validate = {};
var boolSchema = {};
var errors = {};
var codegen = {};
var code$1 = {};
var hasRequiredCode$1;
function requireCode$1() {
  if (hasRequiredCode$1) return code$1;
  hasRequiredCode$1 = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.regexpCode = exports2.getEsmExportName = exports2.getProperty = exports2.safeStringify = exports2.stringify = exports2.strConcat = exports2.addCodeArg = exports2.str = exports2._ = exports2.nil = exports2._Code = exports2.Name = exports2.IDENTIFIER = exports2._CodeOrName = void 0;
    class _CodeOrName {
    }
    exports2._CodeOrName = _CodeOrName;
    exports2.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
    class Name extends _CodeOrName {
      constructor(s) {
        super();
        if (!exports2.IDENTIFIER.test(s))
          throw new Error("CodeGen: name must be a valid identifier");
        this.str = s;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        return false;
      }
      get names() {
        return { [this.str]: 1 };
      }
    }
    exports2.Name = Name;
    class _Code extends _CodeOrName {
      constructor(code2) {
        super();
        this._items = typeof code2 === "string" ? [code2] : code2;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        if (this._items.length > 1)
          return false;
        const item = this._items[0];
        return item === "" || item === '""';
      }
      get str() {
        var _a;
        return (_a = this._str) !== null && _a !== void 0 ? _a : this._str = this._items.reduce((s, c) => `${s}${c}`, "");
      }
      get names() {
        var _a;
        return (_a = this._names) !== null && _a !== void 0 ? _a : this._names = this._items.reduce((names2, c) => {
          if (c instanceof Name)
            names2[c.str] = (names2[c.str] || 0) + 1;
          return names2;
        }, {});
      }
    }
    exports2._Code = _Code;
    exports2.nil = new _Code("");
    function _(strs, ...args) {
      const code2 = [strs[0]];
      let i = 0;
      while (i < args.length) {
        addCodeArg(code2, args[i]);
        code2.push(strs[++i]);
      }
      return new _Code(code2);
    }
    exports2._ = _;
    const plus = new _Code("+");
    function str(strs, ...args) {
      const expr = [safeStringify(strs[0])];
      let i = 0;
      while (i < args.length) {
        expr.push(plus);
        addCodeArg(expr, args[i]);
        expr.push(plus, safeStringify(strs[++i]));
      }
      optimize(expr);
      return new _Code(expr);
    }
    exports2.str = str;
    function addCodeArg(code2, arg) {
      if (arg instanceof _Code)
        code2.push(...arg._items);
      else if (arg instanceof Name)
        code2.push(arg);
      else
        code2.push(interpolate(arg));
    }
    exports2.addCodeArg = addCodeArg;
    function optimize(expr) {
      let i = 1;
      while (i < expr.length - 1) {
        if (expr[i] === plus) {
          const res = mergeExprItems(expr[i - 1], expr[i + 1]);
          if (res !== void 0) {
            expr.splice(i - 1, 3, res);
            continue;
          }
          expr[i++] = "+";
        }
        i++;
      }
    }
    function mergeExprItems(a, b) {
      if (b === '""')
        return a;
      if (a === '""')
        return b;
      if (typeof a == "string") {
        if (b instanceof Name || a[a.length - 1] !== '"')
          return;
        if (typeof b != "string")
          return `${a.slice(0, -1)}${b}"`;
        if (b[0] === '"')
          return a.slice(0, -1) + b.slice(1);
        return;
      }
      if (typeof b == "string" && b[0] === '"' && !(a instanceof Name))
        return `"${a}${b.slice(1)}`;
      return;
    }
    function strConcat(c1, c2) {
      return c2.emptyStr() ? c1 : c1.emptyStr() ? c2 : str`${c1}${c2}`;
    }
    exports2.strConcat = strConcat;
    function interpolate(x) {
      return typeof x == "number" || typeof x == "boolean" || x === null ? x : safeStringify(Array.isArray(x) ? x.join(",") : x);
    }
    function stringify(x) {
      return new _Code(safeStringify(x));
    }
    exports2.stringify = stringify;
    function safeStringify(x) {
      return JSON.stringify(x).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    }
    exports2.safeStringify = safeStringify;
    function getProperty(key) {
      return typeof key == "string" && exports2.IDENTIFIER.test(key) ? new _Code(`.${key}`) : _`[${key}]`;
    }
    exports2.getProperty = getProperty;
    function getEsmExportName(key) {
      if (typeof key == "string" && exports2.IDENTIFIER.test(key)) {
        return new _Code(`${key}`);
      }
      throw new Error(`CodeGen: invalid export name: ${key}, use explicit $id name mapping`);
    }
    exports2.getEsmExportName = getEsmExportName;
    function regexpCode(rx) {
      return new _Code(rx.toString());
    }
    exports2.regexpCode = regexpCode;
  })(code$1);
  return code$1;
}
var scope = {};
var hasRequiredScope;
function requireScope() {
  if (hasRequiredScope) return scope;
  hasRequiredScope = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.ValueScope = exports2.ValueScopeName = exports2.Scope = exports2.varKinds = exports2.UsedValueState = void 0;
    const code_1 = /* @__PURE__ */ requireCode$1();
    class ValueError extends Error {
      constructor(name) {
        super(`CodeGen: "code" for ${name} not defined`);
        this.value = name.value;
      }
    }
    var UsedValueState;
    (function(UsedValueState2) {
      UsedValueState2[UsedValueState2["Started"] = 0] = "Started";
      UsedValueState2[UsedValueState2["Completed"] = 1] = "Completed";
    })(UsedValueState || (exports2.UsedValueState = UsedValueState = {}));
    exports2.varKinds = {
      const: new code_1.Name("const"),
      let: new code_1.Name("let"),
      var: new code_1.Name("var")
    };
    class Scope {
      constructor({ prefixes, parent } = {}) {
        this._names = {};
        this._prefixes = prefixes;
        this._parent = parent;
      }
      toName(nameOrPrefix) {
        return nameOrPrefix instanceof code_1.Name ? nameOrPrefix : this.name(nameOrPrefix);
      }
      name(prefix) {
        return new code_1.Name(this._newName(prefix));
      }
      _newName(prefix) {
        const ng = this._names[prefix] || this._nameGroup(prefix);
        return `${prefix}${ng.index++}`;
      }
      _nameGroup(prefix) {
        var _a, _b;
        if (((_b = (_a = this._parent) === null || _a === void 0 ? void 0 : _a._prefixes) === null || _b === void 0 ? void 0 : _b.has(prefix)) || this._prefixes && !this._prefixes.has(prefix)) {
          throw new Error(`CodeGen: prefix "${prefix}" is not allowed in this scope`);
        }
        return this._names[prefix] = { prefix, index: 0 };
      }
    }
    exports2.Scope = Scope;
    class ValueScopeName extends code_1.Name {
      constructor(prefix, nameStr) {
        super(nameStr);
        this.prefix = prefix;
      }
      setValue(value, { property, itemIndex }) {
        this.value = value;
        this.scopePath = (0, code_1._)`.${new code_1.Name(property)}[${itemIndex}]`;
      }
    }
    exports2.ValueScopeName = ValueScopeName;
    const line = (0, code_1._)`\n`;
    class ValueScope extends Scope {
      constructor(opts) {
        super(opts);
        this._values = {};
        this._scope = opts.scope;
        this.opts = { ...opts, _n: opts.lines ? line : code_1.nil };
      }
      get() {
        return this._scope;
      }
      name(prefix) {
        return new ValueScopeName(prefix, this._newName(prefix));
      }
      value(nameOrPrefix, value) {
        var _a;
        if (value.ref === void 0)
          throw new Error("CodeGen: ref must be passed in value");
        const name = this.toName(nameOrPrefix);
        const { prefix } = name;
        const valueKey = (_a = value.key) !== null && _a !== void 0 ? _a : value.ref;
        let vs = this._values[prefix];
        if (vs) {
          const _name = vs.get(valueKey);
          if (_name)
            return _name;
        } else {
          vs = this._values[prefix] = /* @__PURE__ */ new Map();
        }
        vs.set(valueKey, name);
        const s = this._scope[prefix] || (this._scope[prefix] = []);
        const itemIndex = s.length;
        s[itemIndex] = value.ref;
        name.setValue(value, { property: prefix, itemIndex });
        return name;
      }
      getValue(prefix, keyOrRef) {
        const vs = this._values[prefix];
        if (!vs)
          return;
        return vs.get(keyOrRef);
      }
      scopeRefs(scopeName, values = this._values) {
        return this._reduceValues(values, (name) => {
          if (name.scopePath === void 0)
            throw new Error(`CodeGen: name "${name}" has no value`);
          return (0, code_1._)`${scopeName}${name.scopePath}`;
        });
      }
      scopeCode(values = this._values, usedValues, getCode) {
        return this._reduceValues(values, (name) => {
          if (name.value === void 0)
            throw new Error(`CodeGen: name "${name}" has no value`);
          return name.value.code;
        }, usedValues, getCode);
      }
      _reduceValues(values, valueCode, usedValues = {}, getCode) {
        let code2 = code_1.nil;
        for (const prefix in values) {
          const vs = values[prefix];
          if (!vs)
            continue;
          const nameSet = usedValues[prefix] = usedValues[prefix] || /* @__PURE__ */ new Map();
          vs.forEach((name) => {
            if (nameSet.has(name))
              return;
            nameSet.set(name, UsedValueState.Started);
            let c = valueCode(name);
            if (c) {
              const def = this.opts.es5 ? exports2.varKinds.var : exports2.varKinds.const;
              code2 = (0, code_1._)`${code2}${def} ${name} = ${c};${this.opts._n}`;
            } else if (c = getCode === null || getCode === void 0 ? void 0 : getCode(name)) {
              code2 = (0, code_1._)`${code2}${c}${this.opts._n}`;
            } else {
              throw new ValueError(name);
            }
            nameSet.set(name, UsedValueState.Completed);
          });
        }
        return code2;
      }
    }
    exports2.ValueScope = ValueScope;
  })(scope);
  return scope;
}
var hasRequiredCodegen;
function requireCodegen() {
  if (hasRequiredCodegen) return codegen;
  hasRequiredCodegen = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.or = exports2.and = exports2.not = exports2.CodeGen = exports2.operators = exports2.varKinds = exports2.ValueScopeName = exports2.ValueScope = exports2.Scope = exports2.Name = exports2.regexpCode = exports2.stringify = exports2.getProperty = exports2.nil = exports2.strConcat = exports2.str = exports2._ = void 0;
    const code_1 = /* @__PURE__ */ requireCode$1();
    const scope_1 = /* @__PURE__ */ requireScope();
    var code_2 = /* @__PURE__ */ requireCode$1();
    Object.defineProperty(exports2, "_", { enumerable: true, get: function() {
      return code_2._;
    } });
    Object.defineProperty(exports2, "str", { enumerable: true, get: function() {
      return code_2.str;
    } });
    Object.defineProperty(exports2, "strConcat", { enumerable: true, get: function() {
      return code_2.strConcat;
    } });
    Object.defineProperty(exports2, "nil", { enumerable: true, get: function() {
      return code_2.nil;
    } });
    Object.defineProperty(exports2, "getProperty", { enumerable: true, get: function() {
      return code_2.getProperty;
    } });
    Object.defineProperty(exports2, "stringify", { enumerable: true, get: function() {
      return code_2.stringify;
    } });
    Object.defineProperty(exports2, "regexpCode", { enumerable: true, get: function() {
      return code_2.regexpCode;
    } });
    Object.defineProperty(exports2, "Name", { enumerable: true, get: function() {
      return code_2.Name;
    } });
    var scope_2 = /* @__PURE__ */ requireScope();
    Object.defineProperty(exports2, "Scope", { enumerable: true, get: function() {
      return scope_2.Scope;
    } });
    Object.defineProperty(exports2, "ValueScope", { enumerable: true, get: function() {
      return scope_2.ValueScope;
    } });
    Object.defineProperty(exports2, "ValueScopeName", { enumerable: true, get: function() {
      return scope_2.ValueScopeName;
    } });
    Object.defineProperty(exports2, "varKinds", { enumerable: true, get: function() {
      return scope_2.varKinds;
    } });
    exports2.operators = {
      GT: new code_1._Code(">"),
      GTE: new code_1._Code(">="),
      LT: new code_1._Code("<"),
      LTE: new code_1._Code("<="),
      EQ: new code_1._Code("==="),
      NEQ: new code_1._Code("!=="),
      NOT: new code_1._Code("!"),
      OR: new code_1._Code("||"),
      AND: new code_1._Code("&&"),
      ADD: new code_1._Code("+")
    };
    class Node {
      optimizeNodes() {
        return this;
      }
      optimizeNames(_names, _constants) {
        return this;
      }
    }
    class Def extends Node {
      constructor(varKind, name, rhs) {
        super();
        this.varKind = varKind;
        this.name = name;
        this.rhs = rhs;
      }
      render({ es5, _n }) {
        const varKind = es5 ? scope_1.varKinds.var : this.varKind;
        const rhs = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
        return `${varKind} ${this.name}${rhs};` + _n;
      }
      optimizeNames(names2, constants) {
        if (!names2[this.name.str])
          return;
        if (this.rhs)
          this.rhs = optimizeExpr(this.rhs, names2, constants);
        return this;
      }
      get names() {
        return this.rhs instanceof code_1._CodeOrName ? this.rhs.names : {};
      }
    }
    class Assign extends Node {
      constructor(lhs, rhs, sideEffects) {
        super();
        this.lhs = lhs;
        this.rhs = rhs;
        this.sideEffects = sideEffects;
      }
      render({ _n }) {
        return `${this.lhs} = ${this.rhs};` + _n;
      }
      optimizeNames(names2, constants) {
        if (this.lhs instanceof code_1.Name && !names2[this.lhs.str] && !this.sideEffects)
          return;
        this.rhs = optimizeExpr(this.rhs, names2, constants);
        return this;
      }
      get names() {
        const names2 = this.lhs instanceof code_1.Name ? {} : { ...this.lhs.names };
        return addExprNames(names2, this.rhs);
      }
    }
    class AssignOp extends Assign {
      constructor(lhs, op, rhs, sideEffects) {
        super(lhs, rhs, sideEffects);
        this.op = op;
      }
      render({ _n }) {
        return `${this.lhs} ${this.op}= ${this.rhs};` + _n;
      }
    }
    class Label extends Node {
      constructor(label) {
        super();
        this.label = label;
        this.names = {};
      }
      render({ _n }) {
        return `${this.label}:` + _n;
      }
    }
    class Break extends Node {
      constructor(label) {
        super();
        this.label = label;
        this.names = {};
      }
      render({ _n }) {
        const label = this.label ? ` ${this.label}` : "";
        return `break${label};` + _n;
      }
    }
    class Throw extends Node {
      constructor(error) {
        super();
        this.error = error;
      }
      render({ _n }) {
        return `throw ${this.error};` + _n;
      }
      get names() {
        return this.error.names;
      }
    }
    class AnyCode extends Node {
      constructor(code2) {
        super();
        this.code = code2;
      }
      render({ _n }) {
        return `${this.code};` + _n;
      }
      optimizeNodes() {
        return `${this.code}` ? this : void 0;
      }
      optimizeNames(names2, constants) {
        this.code = optimizeExpr(this.code, names2, constants);
        return this;
      }
      get names() {
        return this.code instanceof code_1._CodeOrName ? this.code.names : {};
      }
    }
    class ParentNode extends Node {
      constructor(nodes = []) {
        super();
        this.nodes = nodes;
      }
      render(opts) {
        return this.nodes.reduce((code2, n) => code2 + n.render(opts), "");
      }
      optimizeNodes() {
        const { nodes } = this;
        let i = nodes.length;
        while (i--) {
          const n = nodes[i].optimizeNodes();
          if (Array.isArray(n))
            nodes.splice(i, 1, ...n);
          else if (n)
            nodes[i] = n;
          else
            nodes.splice(i, 1);
        }
        return nodes.length > 0 ? this : void 0;
      }
      optimizeNames(names2, constants) {
        const { nodes } = this;
        let i = nodes.length;
        while (i--) {
          const n = nodes[i];
          if (n.optimizeNames(names2, constants))
            continue;
          subtractNames(names2, n.names);
          nodes.splice(i, 1);
        }
        return nodes.length > 0 ? this : void 0;
      }
      get names() {
        return this.nodes.reduce((names2, n) => addNames(names2, n.names), {});
      }
    }
    class BlockNode extends ParentNode {
      render(opts) {
        return "{" + opts._n + super.render(opts) + "}" + opts._n;
      }
    }
    class Root extends ParentNode {
    }
    class Else extends BlockNode {
    }
    Else.kind = "else";
    class If extends BlockNode {
      constructor(condition, nodes) {
        super(nodes);
        this.condition = condition;
      }
      render(opts) {
        let code2 = `if(${this.condition})` + super.render(opts);
        if (this.else)
          code2 += "else " + this.else.render(opts);
        return code2;
      }
      optimizeNodes() {
        super.optimizeNodes();
        const cond = this.condition;
        if (cond === true)
          return this.nodes;
        let e = this.else;
        if (e) {
          const ns = e.optimizeNodes();
          e = this.else = Array.isArray(ns) ? new Else(ns) : ns;
        }
        if (e) {
          if (cond === false)
            return e instanceof If ? e : e.nodes;
          if (this.nodes.length)
            return this;
          return new If(not2(cond), e instanceof If ? [e] : e.nodes);
        }
        if (cond === false || !this.nodes.length)
          return void 0;
        return this;
      }
      optimizeNames(names2, constants) {
        var _a;
        this.else = (_a = this.else) === null || _a === void 0 ? void 0 : _a.optimizeNames(names2, constants);
        if (!(super.optimizeNames(names2, constants) || this.else))
          return;
        this.condition = optimizeExpr(this.condition, names2, constants);
        return this;
      }
      get names() {
        const names2 = super.names;
        addExprNames(names2, this.condition);
        if (this.else)
          addNames(names2, this.else.names);
        return names2;
      }
    }
    If.kind = "if";
    class For extends BlockNode {
    }
    For.kind = "for";
    class ForLoop extends For {
      constructor(iteration) {
        super();
        this.iteration = iteration;
      }
      render(opts) {
        return `for(${this.iteration})` + super.render(opts);
      }
      optimizeNames(names2, constants) {
        if (!super.optimizeNames(names2, constants))
          return;
        this.iteration = optimizeExpr(this.iteration, names2, constants);
        return this;
      }
      get names() {
        return addNames(super.names, this.iteration.names);
      }
    }
    class ForRange extends For {
      constructor(varKind, name, from, to) {
        super();
        this.varKind = varKind;
        this.name = name;
        this.from = from;
        this.to = to;
      }
      render(opts) {
        const varKind = opts.es5 ? scope_1.varKinds.var : this.varKind;
        const { name, from, to } = this;
        return `for(${varKind} ${name}=${from}; ${name}<${to}; ${name}++)` + super.render(opts);
      }
      get names() {
        const names2 = addExprNames(super.names, this.from);
        return addExprNames(names2, this.to);
      }
    }
    class ForIter extends For {
      constructor(loop, varKind, name, iterable) {
        super();
        this.loop = loop;
        this.varKind = varKind;
        this.name = name;
        this.iterable = iterable;
      }
      render(opts) {
        return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(opts);
      }
      optimizeNames(names2, constants) {
        if (!super.optimizeNames(names2, constants))
          return;
        this.iterable = optimizeExpr(this.iterable, names2, constants);
        return this;
      }
      get names() {
        return addNames(super.names, this.iterable.names);
      }
    }
    class Func extends BlockNode {
      constructor(name, args, async) {
        super();
        this.name = name;
        this.args = args;
        this.async = async;
      }
      render(opts) {
        const _async = this.async ? "async " : "";
        return `${_async}function ${this.name}(${this.args})` + super.render(opts);
      }
    }
    Func.kind = "func";
    class Return extends ParentNode {
      render(opts) {
        return "return " + super.render(opts);
      }
    }
    Return.kind = "return";
    class Try extends BlockNode {
      render(opts) {
        let code2 = "try" + super.render(opts);
        if (this.catch)
          code2 += this.catch.render(opts);
        if (this.finally)
          code2 += this.finally.render(opts);
        return code2;
      }
      optimizeNodes() {
        var _a, _b;
        super.optimizeNodes();
        (_a = this.catch) === null || _a === void 0 ? void 0 : _a.optimizeNodes();
        (_b = this.finally) === null || _b === void 0 ? void 0 : _b.optimizeNodes();
        return this;
      }
      optimizeNames(names2, constants) {
        var _a, _b;
        super.optimizeNames(names2, constants);
        (_a = this.catch) === null || _a === void 0 ? void 0 : _a.optimizeNames(names2, constants);
        (_b = this.finally) === null || _b === void 0 ? void 0 : _b.optimizeNames(names2, constants);
        return this;
      }
      get names() {
        const names2 = super.names;
        if (this.catch)
          addNames(names2, this.catch.names);
        if (this.finally)
          addNames(names2, this.finally.names);
        return names2;
      }
    }
    class Catch extends BlockNode {
      constructor(error) {
        super();
        this.error = error;
      }
      render(opts) {
        return `catch(${this.error})` + super.render(opts);
      }
    }
    Catch.kind = "catch";
    class Finally extends BlockNode {
      render(opts) {
        return "finally" + super.render(opts);
      }
    }
    Finally.kind = "finally";
    class CodeGen {
      constructor(extScope, opts = {}) {
        this._values = {};
        this._blockStarts = [];
        this._constants = {};
        this.opts = { ...opts, _n: opts.lines ? "\n" : "" };
        this._extScope = extScope;
        this._scope = new scope_1.Scope({ parent: extScope });
        this._nodes = [new Root()];
      }
      toString() {
        return this._root.render(this.opts);
      }
      // returns unique name in the internal scope
      name(prefix) {
        return this._scope.name(prefix);
      }
      // reserves unique name in the external scope
      scopeName(prefix) {
        return this._extScope.name(prefix);
      }
      // reserves unique name in the external scope and assigns value to it
      scopeValue(prefixOrName, value) {
        const name = this._extScope.value(prefixOrName, value);
        const vs = this._values[name.prefix] || (this._values[name.prefix] = /* @__PURE__ */ new Set());
        vs.add(name);
        return name;
      }
      getScopeValue(prefix, keyOrRef) {
        return this._extScope.getValue(prefix, keyOrRef);
      }
      // return code that assigns values in the external scope to the names that are used internally
      // (same names that were returned by gen.scopeName or gen.scopeValue)
      scopeRefs(scopeName) {
        return this._extScope.scopeRefs(scopeName, this._values);
      }
      scopeCode() {
        return this._extScope.scopeCode(this._values);
      }
      _def(varKind, nameOrPrefix, rhs, constant) {
        const name = this._scope.toName(nameOrPrefix);
        if (rhs !== void 0 && constant)
          this._constants[name.str] = rhs;
        this._leafNode(new Def(varKind, name, rhs));
        return name;
      }
      // `const` declaration (`var` in es5 mode)
      const(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.const, nameOrPrefix, rhs, _constant);
      }
      // `let` declaration with optional assignment (`var` in es5 mode)
      let(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.let, nameOrPrefix, rhs, _constant);
      }
      // `var` declaration with optional assignment
      var(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.var, nameOrPrefix, rhs, _constant);
      }
      // assignment code
      assign(lhs, rhs, sideEffects) {
        return this._leafNode(new Assign(lhs, rhs, sideEffects));
      }
      // `+=` code
      add(lhs, rhs) {
        return this._leafNode(new AssignOp(lhs, exports2.operators.ADD, rhs));
      }
      // appends passed SafeExpr to code or executes Block
      code(c) {
        if (typeof c == "function")
          c();
        else if (c !== code_1.nil)
          this._leafNode(new AnyCode(c));
        return this;
      }
      // returns code for object literal for the passed argument list of key-value pairs
      object(...keyValues) {
        const code2 = ["{"];
        for (const [key, value] of keyValues) {
          if (code2.length > 1)
            code2.push(",");
          code2.push(key);
          if (key !== value || this.opts.es5) {
            code2.push(":");
            (0, code_1.addCodeArg)(code2, value);
          }
        }
        code2.push("}");
        return new code_1._Code(code2);
      }
      // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
      if(condition, thenBody, elseBody) {
        this._blockNode(new If(condition));
        if (thenBody && elseBody) {
          this.code(thenBody).else().code(elseBody).endIf();
        } else if (thenBody) {
          this.code(thenBody).endIf();
        } else if (elseBody) {
          throw new Error('CodeGen: "else" body without "then" body');
        }
        return this;
      }
      // `else if` clause - invalid without `if` or after `else` clauses
      elseIf(condition) {
        return this._elseNode(new If(condition));
      }
      // `else` clause - only valid after `if` or `else if` clauses
      else() {
        return this._elseNode(new Else());
      }
      // end `if` statement (needed if gen.if was used only with condition)
      endIf() {
        return this._endBlockNode(If, Else);
      }
      _for(node, forBody) {
        this._blockNode(node);
        if (forBody)
          this.code(forBody).endFor();
        return this;
      }
      // a generic `for` clause (or statement if `forBody` is passed)
      for(iteration, forBody) {
        return this._for(new ForLoop(iteration), forBody);
      }
      // `for` statement for a range of values
      forRange(nameOrPrefix, from, to, forBody, varKind = this.opts.es5 ? scope_1.varKinds.var : scope_1.varKinds.let) {
        const name = this._scope.toName(nameOrPrefix);
        return this._for(new ForRange(varKind, name, from, to), () => forBody(name));
      }
      // `for-of` statement (in es5 mode replace with a normal for loop)
      forOf(nameOrPrefix, iterable, forBody, varKind = scope_1.varKinds.const) {
        const name = this._scope.toName(nameOrPrefix);
        if (this.opts.es5) {
          const arr = iterable instanceof code_1.Name ? iterable : this.var("_arr", iterable);
          return this.forRange("_i", 0, (0, code_1._)`${arr}.length`, (i) => {
            this.var(name, (0, code_1._)`${arr}[${i}]`);
            forBody(name);
          });
        }
        return this._for(new ForIter("of", varKind, name, iterable), () => forBody(name));
      }
      // `for-in` statement.
      // With option `ownProperties` replaced with a `for-of` loop for object keys
      forIn(nameOrPrefix, obj2, forBody, varKind = this.opts.es5 ? scope_1.varKinds.var : scope_1.varKinds.const) {
        if (this.opts.ownProperties) {
          return this.forOf(nameOrPrefix, (0, code_1._)`Object.keys(${obj2})`, forBody);
        }
        const name = this._scope.toName(nameOrPrefix);
        return this._for(new ForIter("in", varKind, name, obj2), () => forBody(name));
      }
      // end `for` loop
      endFor() {
        return this._endBlockNode(For);
      }
      // `label` statement
      label(label) {
        return this._leafNode(new Label(label));
      }
      // `break` statement
      break(label) {
        return this._leafNode(new Break(label));
      }
      // `return` statement
      return(value) {
        const node = new Return();
        this._blockNode(node);
        this.code(value);
        if (node.nodes.length !== 1)
          throw new Error('CodeGen: "return" should have one node');
        return this._endBlockNode(Return);
      }
      // `try` statement
      try(tryBody, catchCode, finallyCode) {
        if (!catchCode && !finallyCode)
          throw new Error('CodeGen: "try" without "catch" and "finally"');
        const node = new Try();
        this._blockNode(node);
        this.code(tryBody);
        if (catchCode) {
          const error = this.name("e");
          this._currNode = node.catch = new Catch(error);
          catchCode(error);
        }
        if (finallyCode) {
          this._currNode = node.finally = new Finally();
          this.code(finallyCode);
        }
        return this._endBlockNode(Catch, Finally);
      }
      // `throw` statement
      throw(error) {
        return this._leafNode(new Throw(error));
      }
      // start self-balancing block
      block(body, nodeCount) {
        this._blockStarts.push(this._nodes.length);
        if (body)
          this.code(body).endBlock(nodeCount);
        return this;
      }
      // end the current self-balancing block
      endBlock(nodeCount) {
        const len = this._blockStarts.pop();
        if (len === void 0)
          throw new Error("CodeGen: not in self-balancing block");
        const toClose = this._nodes.length - len;
        if (toClose < 0 || nodeCount !== void 0 && toClose !== nodeCount) {
          throw new Error(`CodeGen: wrong number of nodes: ${toClose} vs ${nodeCount} expected`);
        }
        this._nodes.length = len;
        return this;
      }
      // `function` heading (or definition if funcBody is passed)
      func(name, args = code_1.nil, async, funcBody) {
        this._blockNode(new Func(name, args, async));
        if (funcBody)
          this.code(funcBody).endFunc();
        return this;
      }
      // end function definition
      endFunc() {
        return this._endBlockNode(Func);
      }
      optimize(n = 1) {
        while (n-- > 0) {
          this._root.optimizeNodes();
          this._root.optimizeNames(this._root.names, this._constants);
        }
      }
      _leafNode(node) {
        this._currNode.nodes.push(node);
        return this;
      }
      _blockNode(node) {
        this._currNode.nodes.push(node);
        this._nodes.push(node);
      }
      _endBlockNode(N1, N2) {
        const n = this._currNode;
        if (n instanceof N1 || N2 && n instanceof N2) {
          this._nodes.pop();
          return this;
        }
        throw new Error(`CodeGen: not in block "${N2 ? `${N1.kind}/${N2.kind}` : N1.kind}"`);
      }
      _elseNode(node) {
        const n = this._currNode;
        if (!(n instanceof If)) {
          throw new Error('CodeGen: "else" without "if"');
        }
        this._currNode = n.else = node;
        return this;
      }
      get _root() {
        return this._nodes[0];
      }
      get _currNode() {
        const ns = this._nodes;
        return ns[ns.length - 1];
      }
      set _currNode(node) {
        const ns = this._nodes;
        ns[ns.length - 1] = node;
      }
    }
    exports2.CodeGen = CodeGen;
    function addNames(names2, from) {
      for (const n in from)
        names2[n] = (names2[n] || 0) + (from[n] || 0);
      return names2;
    }
    function addExprNames(names2, from) {
      return from instanceof code_1._CodeOrName ? addNames(names2, from.names) : names2;
    }
    function optimizeExpr(expr, names2, constants) {
      if (expr instanceof code_1.Name)
        return replaceName(expr);
      if (!canOptimize(expr))
        return expr;
      return new code_1._Code(expr._items.reduce((items2, c) => {
        if (c instanceof code_1.Name)
          c = replaceName(c);
        if (c instanceof code_1._Code)
          items2.push(...c._items);
        else
          items2.push(c);
        return items2;
      }, []));
      function replaceName(n) {
        const c = constants[n.str];
        if (c === void 0 || names2[n.str] !== 1)
          return n;
        delete names2[n.str];
        return c;
      }
      function canOptimize(e) {
        return e instanceof code_1._Code && e._items.some((c) => c instanceof code_1.Name && names2[c.str] === 1 && constants[c.str] !== void 0);
      }
    }
    function subtractNames(names2, from) {
      for (const n in from)
        names2[n] = (names2[n] || 0) - (from[n] || 0);
    }
    function not2(x) {
      return typeof x == "boolean" || typeof x == "number" || x === null ? !x : (0, code_1._)`!${par(x)}`;
    }
    exports2.not = not2;
    const andCode = mappend(exports2.operators.AND);
    function and(...args) {
      return args.reduce(andCode);
    }
    exports2.and = and;
    const orCode = mappend(exports2.operators.OR);
    function or(...args) {
      return args.reduce(orCode);
    }
    exports2.or = or;
    function mappend(op) {
      return (x, y) => x === code_1.nil ? y : y === code_1.nil ? x : (0, code_1._)`${par(x)} ${op} ${par(y)}`;
    }
    function par(x) {
      return x instanceof code_1.Name ? x : (0, code_1._)`(${x})`;
    }
  })(codegen);
  return codegen;
}
var util = {};
var hasRequiredUtil;
function requireUtil() {
  if (hasRequiredUtil) return util;
  hasRequiredUtil = 1;
  Object.defineProperty(util, "__esModule", { value: true });
  util.checkStrictMode = util.getErrorPath = util.Type = util.useFunc = util.setEvaluated = util.evaluatedPropsToName = util.mergeEvaluated = util.eachItem = util.unescapeJsonPointer = util.escapeJsonPointer = util.escapeFragment = util.unescapeFragment = util.schemaRefOrVal = util.schemaHasRulesButRef = util.schemaHasRules = util.checkUnknownRules = util.alwaysValidSchema = util.toHash = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const code_1 = /* @__PURE__ */ requireCode$1();
  function toHash(arr) {
    const hash2 = {};
    for (const item of arr)
      hash2[item] = true;
    return hash2;
  }
  util.toHash = toHash;
  function alwaysValidSchema(it, schema) {
    if (typeof schema == "boolean")
      return schema;
    if (Object.keys(schema).length === 0)
      return true;
    checkUnknownRules(it, schema);
    return !schemaHasRules(schema, it.self.RULES.all);
  }
  util.alwaysValidSchema = alwaysValidSchema;
  function checkUnknownRules(it, schema = it.schema) {
    const { opts, self } = it;
    if (!opts.strictSchema)
      return;
    if (typeof schema === "boolean")
      return;
    const rules2 = self.RULES.keywords;
    for (const key in schema) {
      if (!rules2[key])
        checkStrictMode(it, `unknown keyword: "${key}"`);
    }
  }
  util.checkUnknownRules = checkUnknownRules;
  function schemaHasRules(schema, rules2) {
    if (typeof schema == "boolean")
      return !schema;
    for (const key in schema)
      if (rules2[key])
        return true;
    return false;
  }
  util.schemaHasRules = schemaHasRules;
  function schemaHasRulesButRef(schema, RULES) {
    if (typeof schema == "boolean")
      return !schema;
    for (const key in schema)
      if (key !== "$ref" && RULES.all[key])
        return true;
    return false;
  }
  util.schemaHasRulesButRef = schemaHasRulesButRef;
  function schemaRefOrVal({ topSchemaRef, schemaPath }, schema, keyword2, $data) {
    if (!$data) {
      if (typeof schema == "number" || typeof schema == "boolean")
        return schema;
      if (typeof schema == "string")
        return (0, codegen_1._)`${schema}`;
    }
    return (0, codegen_1._)`${topSchemaRef}${schemaPath}${(0, codegen_1.getProperty)(keyword2)}`;
  }
  util.schemaRefOrVal = schemaRefOrVal;
  function unescapeFragment(str) {
    return unescapeJsonPointer(decodeURIComponent(str));
  }
  util.unescapeFragment = unescapeFragment;
  function escapeFragment(str) {
    return encodeURIComponent(escapeJsonPointer(str));
  }
  util.escapeFragment = escapeFragment;
  function escapeJsonPointer(str) {
    if (typeof str == "number")
      return `${str}`;
    return str.replace(/~/g, "~0").replace(/\//g, "~1");
  }
  util.escapeJsonPointer = escapeJsonPointer;
  function unescapeJsonPointer(str) {
    return str.replace(/~1/g, "/").replace(/~0/g, "~");
  }
  util.unescapeJsonPointer = unescapeJsonPointer;
  function eachItem(xs, f) {
    if (Array.isArray(xs)) {
      for (const x of xs)
        f(x);
    } else {
      f(xs);
    }
  }
  util.eachItem = eachItem;
  function makeMergeEvaluated({ mergeNames, mergeToName, mergeValues, resultToName }) {
    return (gen, from, to, toName) => {
      const res = to === void 0 ? from : to instanceof codegen_1.Name ? (from instanceof codegen_1.Name ? mergeNames(gen, from, to) : mergeToName(gen, from, to), to) : from instanceof codegen_1.Name ? (mergeToName(gen, to, from), from) : mergeValues(from, to);
      return toName === codegen_1.Name && !(res instanceof codegen_1.Name) ? resultToName(gen, res) : res;
    };
  }
  util.mergeEvaluated = {
    props: makeMergeEvaluated({
      mergeNames: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true && ${from} !== undefined`, () => {
        gen.if((0, codegen_1._)`${from} === true`, () => gen.assign(to, true), () => gen.assign(to, (0, codegen_1._)`${to} || {}`).code((0, codegen_1._)`Object.assign(${to}, ${from})`));
      }),
      mergeToName: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true`, () => {
        if (from === true) {
          gen.assign(to, true);
        } else {
          gen.assign(to, (0, codegen_1._)`${to} || {}`);
          setEvaluated(gen, to, from);
        }
      }),
      mergeValues: (from, to) => from === true ? true : { ...from, ...to },
      resultToName: evaluatedPropsToName
    }),
    items: makeMergeEvaluated({
      mergeNames: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true && ${from} !== undefined`, () => gen.assign(to, (0, codegen_1._)`${from} === true ? true : ${to} > ${from} ? ${to} : ${from}`)),
      mergeToName: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true`, () => gen.assign(to, from === true ? true : (0, codegen_1._)`${to} > ${from} ? ${to} : ${from}`)),
      mergeValues: (from, to) => from === true ? true : Math.max(from, to),
      resultToName: (gen, items2) => gen.var("items", items2)
    })
  };
  function evaluatedPropsToName(gen, ps) {
    if (ps === true)
      return gen.var("props", true);
    const props = gen.var("props", (0, codegen_1._)`{}`);
    if (ps !== void 0)
      setEvaluated(gen, props, ps);
    return props;
  }
  util.evaluatedPropsToName = evaluatedPropsToName;
  function setEvaluated(gen, props, ps) {
    Object.keys(ps).forEach((p) => gen.assign((0, codegen_1._)`${props}${(0, codegen_1.getProperty)(p)}`, true));
  }
  util.setEvaluated = setEvaluated;
  const snippets = {};
  function useFunc(gen, f) {
    return gen.scopeValue("func", {
      ref: f,
      code: snippets[f.code] || (snippets[f.code] = new code_1._Code(f.code))
    });
  }
  util.useFunc = useFunc;
  var Type;
  (function(Type2) {
    Type2[Type2["Num"] = 0] = "Num";
    Type2[Type2["Str"] = 1] = "Str";
  })(Type || (util.Type = Type = {}));
  function getErrorPath(dataProp, dataPropType, jsPropertySyntax) {
    if (dataProp instanceof codegen_1.Name) {
      const isNumber = dataPropType === Type.Num;
      return jsPropertySyntax ? isNumber ? (0, codegen_1._)`"[" + ${dataProp} + "]"` : (0, codegen_1._)`"['" + ${dataProp} + "']"` : isNumber ? (0, codegen_1._)`"/" + ${dataProp}` : (0, codegen_1._)`"/" + ${dataProp}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
    }
    return jsPropertySyntax ? (0, codegen_1.getProperty)(dataProp).toString() : "/" + escapeJsonPointer(dataProp);
  }
  util.getErrorPath = getErrorPath;
  function checkStrictMode(it, msg, mode = it.opts.strictSchema) {
    if (!mode)
      return;
    msg = `strict mode: ${msg}`;
    if (mode === true)
      throw new Error(msg);
    it.self.logger.warn(msg);
  }
  util.checkStrictMode = checkStrictMode;
  return util;
}
var names = {};
var hasRequiredNames;
function requireNames() {
  if (hasRequiredNames) return names;
  hasRequiredNames = 1;
  Object.defineProperty(names, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names$1 = {
    // validation function arguments
    data: new codegen_1.Name("data"),
    // data passed to validation function
    // args passed from referencing schema
    valCxt: new codegen_1.Name("valCxt"),
    // validation/data context - should not be used directly, it is destructured to the names below
    instancePath: new codegen_1.Name("instancePath"),
    parentData: new codegen_1.Name("parentData"),
    parentDataProperty: new codegen_1.Name("parentDataProperty"),
    rootData: new codegen_1.Name("rootData"),
    // root data - same as the data passed to the first/top validation function
    dynamicAnchors: new codegen_1.Name("dynamicAnchors"),
    // used to support recursiveRef and dynamicRef
    // function scoped variables
    vErrors: new codegen_1.Name("vErrors"),
    // null or array of validation errors
    errors: new codegen_1.Name("errors"),
    // counter of validation errors
    this: new codegen_1.Name("this"),
    // "globals"
    self: new codegen_1.Name("self"),
    scope: new codegen_1.Name("scope"),
    // JTD serialize/parse name for JSON string and position
    json: new codegen_1.Name("json"),
    jsonPos: new codegen_1.Name("jsonPos"),
    jsonLen: new codegen_1.Name("jsonLen"),
    jsonPart: new codegen_1.Name("jsonPart")
  };
  names.default = names$1;
  return names;
}
var hasRequiredErrors;
function requireErrors() {
  if (hasRequiredErrors) return errors;
  hasRequiredErrors = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.extendErrors = exports2.resetErrorsCount = exports2.reportExtraError = exports2.reportError = exports2.keyword$DataError = exports2.keywordError = void 0;
    const codegen_1 = /* @__PURE__ */ requireCodegen();
    const util_1 = /* @__PURE__ */ requireUtil();
    const names_1 = /* @__PURE__ */ requireNames();
    exports2.keywordError = {
      message: ({ keyword: keyword2 }) => (0, codegen_1.str)`must pass "${keyword2}" keyword validation`
    };
    exports2.keyword$DataError = {
      message: ({ keyword: keyword2, schemaType }) => schemaType ? (0, codegen_1.str)`"${keyword2}" keyword must be ${schemaType} ($data)` : (0, codegen_1.str)`"${keyword2}" keyword is invalid ($data)`
    };
    function reportError(cxt, error = exports2.keywordError, errorPaths, overrideAllErrors) {
      const { it } = cxt;
      const { gen, compositeRule, allErrors } = it;
      const errObj = errorObjectCode(cxt, error, errorPaths);
      if (overrideAllErrors !== null && overrideAllErrors !== void 0 ? overrideAllErrors : compositeRule || allErrors) {
        addError(gen, errObj);
      } else {
        returnErrors(it, (0, codegen_1._)`[${errObj}]`);
      }
    }
    exports2.reportError = reportError;
    function reportExtraError(cxt, error = exports2.keywordError, errorPaths) {
      const { it } = cxt;
      const { gen, compositeRule, allErrors } = it;
      const errObj = errorObjectCode(cxt, error, errorPaths);
      addError(gen, errObj);
      if (!(compositeRule || allErrors)) {
        returnErrors(it, names_1.default.vErrors);
      }
    }
    exports2.reportExtraError = reportExtraError;
    function resetErrorsCount(gen, errsCount) {
      gen.assign(names_1.default.errors, errsCount);
      gen.if((0, codegen_1._)`${names_1.default.vErrors} !== null`, () => gen.if(errsCount, () => gen.assign((0, codegen_1._)`${names_1.default.vErrors}.length`, errsCount), () => gen.assign(names_1.default.vErrors, null)));
    }
    exports2.resetErrorsCount = resetErrorsCount;
    function extendErrors({ gen, keyword: keyword2, schemaValue, data, errsCount, it }) {
      if (errsCount === void 0)
        throw new Error("ajv implementation error");
      const err = gen.name("err");
      gen.forRange("i", errsCount, names_1.default.errors, (i) => {
        gen.const(err, (0, codegen_1._)`${names_1.default.vErrors}[${i}]`);
        gen.if((0, codegen_1._)`${err}.instancePath === undefined`, () => gen.assign((0, codegen_1._)`${err}.instancePath`, (0, codegen_1.strConcat)(names_1.default.instancePath, it.errorPath)));
        gen.assign((0, codegen_1._)`${err}.schemaPath`, (0, codegen_1.str)`${it.errSchemaPath}/${keyword2}`);
        if (it.opts.verbose) {
          gen.assign((0, codegen_1._)`${err}.schema`, schemaValue);
          gen.assign((0, codegen_1._)`${err}.data`, data);
        }
      });
    }
    exports2.extendErrors = extendErrors;
    function addError(gen, errObj) {
      const err = gen.const("err", errObj);
      gen.if((0, codegen_1._)`${names_1.default.vErrors} === null`, () => gen.assign(names_1.default.vErrors, (0, codegen_1._)`[${err}]`), (0, codegen_1._)`${names_1.default.vErrors}.push(${err})`);
      gen.code((0, codegen_1._)`${names_1.default.errors}++`);
    }
    function returnErrors(it, errs) {
      const { gen, validateName, schemaEnv } = it;
      if (schemaEnv.$async) {
        gen.throw((0, codegen_1._)`new ${it.ValidationError}(${errs})`);
      } else {
        gen.assign((0, codegen_1._)`${validateName}.errors`, errs);
        gen.return(false);
      }
    }
    const E = {
      keyword: new codegen_1.Name("keyword"),
      schemaPath: new codegen_1.Name("schemaPath"),
      // also used in JTD errors
      params: new codegen_1.Name("params"),
      propertyName: new codegen_1.Name("propertyName"),
      message: new codegen_1.Name("message"),
      schema: new codegen_1.Name("schema"),
      parentSchema: new codegen_1.Name("parentSchema")
    };
    function errorObjectCode(cxt, error, errorPaths) {
      const { createErrors } = cxt.it;
      if (createErrors === false)
        return (0, codegen_1._)`{}`;
      return errorObject(cxt, error, errorPaths);
    }
    function errorObject(cxt, error, errorPaths = {}) {
      const { gen, it } = cxt;
      const keyValues = [
        errorInstancePath(it, errorPaths),
        errorSchemaPath(cxt, errorPaths)
      ];
      extraErrorProps(cxt, error, keyValues);
      return gen.object(...keyValues);
    }
    function errorInstancePath({ errorPath }, { instancePath }) {
      const instPath = instancePath ? (0, codegen_1.str)`${errorPath}${(0, util_1.getErrorPath)(instancePath, util_1.Type.Str)}` : errorPath;
      return [names_1.default.instancePath, (0, codegen_1.strConcat)(names_1.default.instancePath, instPath)];
    }
    function errorSchemaPath({ keyword: keyword2, it: { errSchemaPath } }, { schemaPath, parentSchema }) {
      let schPath = parentSchema ? errSchemaPath : (0, codegen_1.str)`${errSchemaPath}/${keyword2}`;
      if (schemaPath) {
        schPath = (0, codegen_1.str)`${schPath}${(0, util_1.getErrorPath)(schemaPath, util_1.Type.Str)}`;
      }
      return [E.schemaPath, schPath];
    }
    function extraErrorProps(cxt, { params, message }, keyValues) {
      const { keyword: keyword2, data, schemaValue, it } = cxt;
      const { opts, propertyName, topSchemaRef, schemaPath } = it;
      keyValues.push([E.keyword, keyword2], [E.params, typeof params == "function" ? params(cxt) : params || (0, codegen_1._)`{}`]);
      if (opts.messages) {
        keyValues.push([E.message, typeof message == "function" ? message(cxt) : message]);
      }
      if (opts.verbose) {
        keyValues.push([E.schema, schemaValue], [E.parentSchema, (0, codegen_1._)`${topSchemaRef}${schemaPath}`], [names_1.default.data, data]);
      }
      if (propertyName)
        keyValues.push([E.propertyName, propertyName]);
    }
  })(errors);
  return errors;
}
var hasRequiredBoolSchema;
function requireBoolSchema() {
  if (hasRequiredBoolSchema) return boolSchema;
  hasRequiredBoolSchema = 1;
  Object.defineProperty(boolSchema, "__esModule", { value: true });
  boolSchema.boolOrEmptySchema = boolSchema.topBoolOrEmptySchema = void 0;
  const errors_1 = /* @__PURE__ */ requireErrors();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const boolError = {
    message: "boolean schema is false"
  };
  function topBoolOrEmptySchema(it) {
    const { gen, schema, validateName } = it;
    if (schema === false) {
      falseSchemaError(it, false);
    } else if (typeof schema == "object" && schema.$async === true) {
      gen.return(names_1.default.data);
    } else {
      gen.assign((0, codegen_1._)`${validateName}.errors`, null);
      gen.return(true);
    }
  }
  boolSchema.topBoolOrEmptySchema = topBoolOrEmptySchema;
  function boolOrEmptySchema(it, valid) {
    const { gen, schema } = it;
    if (schema === false) {
      gen.var(valid, false);
      falseSchemaError(it);
    } else {
      gen.var(valid, true);
    }
  }
  boolSchema.boolOrEmptySchema = boolOrEmptySchema;
  function falseSchemaError(it, overrideAllErrors) {
    const { gen, data } = it;
    const cxt = {
      gen,
      keyword: "false schema",
      data,
      schema: false,
      schemaCode: false,
      schemaValue: false,
      params: {},
      it
    };
    (0, errors_1.reportError)(cxt, boolError, void 0, overrideAllErrors);
  }
  return boolSchema;
}
var dataType = {};
var rules = {};
var hasRequiredRules;
function requireRules() {
  if (hasRequiredRules) return rules;
  hasRequiredRules = 1;
  Object.defineProperty(rules, "__esModule", { value: true });
  rules.getRules = rules.isJSONType = void 0;
  const _jsonTypes = ["string", "number", "integer", "boolean", "null", "object", "array"];
  const jsonTypes = new Set(_jsonTypes);
  function isJSONType(x) {
    return typeof x == "string" && jsonTypes.has(x);
  }
  rules.isJSONType = isJSONType;
  function getRules() {
    const groups = {
      number: { type: "number", rules: [] },
      string: { type: "string", rules: [] },
      array: { type: "array", rules: [] },
      object: { type: "object", rules: [] }
    };
    return {
      types: { ...groups, integer: true, boolean: true, null: true },
      rules: [{ rules: [] }, groups.number, groups.string, groups.array, groups.object],
      post: { rules: [] },
      all: {},
      keywords: {}
    };
  }
  rules.getRules = getRules;
  return rules;
}
var applicability = {};
var hasRequiredApplicability;
function requireApplicability() {
  if (hasRequiredApplicability) return applicability;
  hasRequiredApplicability = 1;
  Object.defineProperty(applicability, "__esModule", { value: true });
  applicability.shouldUseRule = applicability.shouldUseGroup = applicability.schemaHasRulesForType = void 0;
  function schemaHasRulesForType({ schema, self }, type2) {
    const group = self.RULES.types[type2];
    return group && group !== true && shouldUseGroup(schema, group);
  }
  applicability.schemaHasRulesForType = schemaHasRulesForType;
  function shouldUseGroup(schema, group) {
    return group.rules.some((rule) => shouldUseRule(schema, rule));
  }
  applicability.shouldUseGroup = shouldUseGroup;
  function shouldUseRule(schema, rule) {
    var _a;
    return schema[rule.keyword] !== void 0 || ((_a = rule.definition.implements) === null || _a === void 0 ? void 0 : _a.some((kwd) => schema[kwd] !== void 0));
  }
  applicability.shouldUseRule = shouldUseRule;
  return applicability;
}
var hasRequiredDataType;
function requireDataType() {
  if (hasRequiredDataType) return dataType;
  hasRequiredDataType = 1;
  Object.defineProperty(dataType, "__esModule", { value: true });
  dataType.reportTypeError = dataType.checkDataTypes = dataType.checkDataType = dataType.coerceAndCheckDataType = dataType.getJSONTypes = dataType.getSchemaTypes = dataType.DataType = void 0;
  const rules_1 = /* @__PURE__ */ requireRules();
  const applicability_1 = /* @__PURE__ */ requireApplicability();
  const errors_1 = /* @__PURE__ */ requireErrors();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  var DataType;
  (function(DataType2) {
    DataType2[DataType2["Correct"] = 0] = "Correct";
    DataType2[DataType2["Wrong"] = 1] = "Wrong";
  })(DataType || (dataType.DataType = DataType = {}));
  function getSchemaTypes(schema) {
    const types2 = getJSONTypes(schema.type);
    const hasNull = types2.includes("null");
    if (hasNull) {
      if (schema.nullable === false)
        throw new Error("type: null contradicts nullable: false");
    } else {
      if (!types2.length && schema.nullable !== void 0) {
        throw new Error('"nullable" cannot be used without "type"');
      }
      if (schema.nullable === true)
        types2.push("null");
    }
    return types2;
  }
  dataType.getSchemaTypes = getSchemaTypes;
  function getJSONTypes(ts) {
    const types2 = Array.isArray(ts) ? ts : ts ? [ts] : [];
    if (types2.every(rules_1.isJSONType))
      return types2;
    throw new Error("type must be JSONType or JSONType[]: " + types2.join(","));
  }
  dataType.getJSONTypes = getJSONTypes;
  function coerceAndCheckDataType(it, types2) {
    const { gen, data, opts } = it;
    const coerceTo = coerceToTypes(types2, opts.coerceTypes);
    const checkTypes = types2.length > 0 && !(coerceTo.length === 0 && types2.length === 1 && (0, applicability_1.schemaHasRulesForType)(it, types2[0]));
    if (checkTypes) {
      const wrongType = checkDataTypes(types2, data, opts.strictNumbers, DataType.Wrong);
      gen.if(wrongType, () => {
        if (coerceTo.length)
          coerceData(it, types2, coerceTo);
        else
          reportTypeError(it);
      });
    }
    return checkTypes;
  }
  dataType.coerceAndCheckDataType = coerceAndCheckDataType;
  const COERCIBLE = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
  function coerceToTypes(types2, coerceTypes) {
    return coerceTypes ? types2.filter((t) => COERCIBLE.has(t) || coerceTypes === "array" && t === "array") : [];
  }
  function coerceData(it, types2, coerceTo) {
    const { gen, data, opts } = it;
    const dataType2 = gen.let("dataType", (0, codegen_1._)`typeof ${data}`);
    const coerced = gen.let("coerced", (0, codegen_1._)`undefined`);
    if (opts.coerceTypes === "array") {
      gen.if((0, codegen_1._)`${dataType2} == 'object' && Array.isArray(${data}) && ${data}.length == 1`, () => gen.assign(data, (0, codegen_1._)`${data}[0]`).assign(dataType2, (0, codegen_1._)`typeof ${data}`).if(checkDataTypes(types2, data, opts.strictNumbers), () => gen.assign(coerced, data)));
    }
    gen.if((0, codegen_1._)`${coerced} !== undefined`);
    for (const t of coerceTo) {
      if (COERCIBLE.has(t) || t === "array" && opts.coerceTypes === "array") {
        coerceSpecificType(t);
      }
    }
    gen.else();
    reportTypeError(it);
    gen.endIf();
    gen.if((0, codegen_1._)`${coerced} !== undefined`, () => {
      gen.assign(data, coerced);
      assignParentData(it, coerced);
    });
    function coerceSpecificType(t) {
      switch (t) {
        case "string":
          gen.elseIf((0, codegen_1._)`${dataType2} == "number" || ${dataType2} == "boolean"`).assign(coerced, (0, codegen_1._)`"" + ${data}`).elseIf((0, codegen_1._)`${data} === null`).assign(coerced, (0, codegen_1._)`""`);
          return;
        case "number":
          gen.elseIf((0, codegen_1._)`${dataType2} == "boolean" || ${data} === null
              || (${dataType2} == "string" && ${data} && ${data} == +${data})`).assign(coerced, (0, codegen_1._)`+${data}`);
          return;
        case "integer":
          gen.elseIf((0, codegen_1._)`${dataType2} === "boolean" || ${data} === null
              || (${dataType2} === "string" && ${data} && ${data} == +${data} && !(${data} % 1))`).assign(coerced, (0, codegen_1._)`+${data}`);
          return;
        case "boolean":
          gen.elseIf((0, codegen_1._)`${data} === "false" || ${data} === 0 || ${data} === null`).assign(coerced, false).elseIf((0, codegen_1._)`${data} === "true" || ${data} === 1`).assign(coerced, true);
          return;
        case "null":
          gen.elseIf((0, codegen_1._)`${data} === "" || ${data} === 0 || ${data} === false`);
          gen.assign(coerced, null);
          return;
        case "array":
          gen.elseIf((0, codegen_1._)`${dataType2} === "string" || ${dataType2} === "number"
              || ${dataType2} === "boolean" || ${data} === null`).assign(coerced, (0, codegen_1._)`[${data}]`);
      }
    }
  }
  function assignParentData({ gen, parentData, parentDataProperty }, expr) {
    gen.if((0, codegen_1._)`${parentData} !== undefined`, () => gen.assign((0, codegen_1._)`${parentData}[${parentDataProperty}]`, expr));
  }
  function checkDataType(dataType2, data, strictNums, correct = DataType.Correct) {
    const EQ = correct === DataType.Correct ? codegen_1.operators.EQ : codegen_1.operators.NEQ;
    let cond;
    switch (dataType2) {
      case "null":
        return (0, codegen_1._)`${data} ${EQ} null`;
      case "array":
        cond = (0, codegen_1._)`Array.isArray(${data})`;
        break;
      case "object":
        cond = (0, codegen_1._)`${data} && typeof ${data} == "object" && !Array.isArray(${data})`;
        break;
      case "integer":
        cond = numCond((0, codegen_1._)`!(${data} % 1) && !isNaN(${data})`);
        break;
      case "number":
        cond = numCond();
        break;
      default:
        return (0, codegen_1._)`typeof ${data} ${EQ} ${dataType2}`;
    }
    return correct === DataType.Correct ? cond : (0, codegen_1.not)(cond);
    function numCond(_cond = codegen_1.nil) {
      return (0, codegen_1.and)((0, codegen_1._)`typeof ${data} == "number"`, _cond, strictNums ? (0, codegen_1._)`isFinite(${data})` : codegen_1.nil);
    }
  }
  dataType.checkDataType = checkDataType;
  function checkDataTypes(dataTypes, data, strictNums, correct) {
    if (dataTypes.length === 1) {
      return checkDataType(dataTypes[0], data, strictNums, correct);
    }
    let cond;
    const types2 = (0, util_1.toHash)(dataTypes);
    if (types2.array && types2.object) {
      const notObj = (0, codegen_1._)`typeof ${data} != "object"`;
      cond = types2.null ? notObj : (0, codegen_1._)`!${data} || ${notObj}`;
      delete types2.null;
      delete types2.array;
      delete types2.object;
    } else {
      cond = codegen_1.nil;
    }
    if (types2.number)
      delete types2.integer;
    for (const t in types2)
      cond = (0, codegen_1.and)(cond, checkDataType(t, data, strictNums, correct));
    return cond;
  }
  dataType.checkDataTypes = checkDataTypes;
  const typeError = {
    message: ({ schema }) => `must be ${schema}`,
    params: ({ schema, schemaValue }) => typeof schema == "string" ? (0, codegen_1._)`{type: ${schema}}` : (0, codegen_1._)`{type: ${schemaValue}}`
  };
  function reportTypeError(it) {
    const cxt = getTypeErrorContext(it);
    (0, errors_1.reportError)(cxt, typeError);
  }
  dataType.reportTypeError = reportTypeError;
  function getTypeErrorContext(it) {
    const { gen, data, schema } = it;
    const schemaCode = (0, util_1.schemaRefOrVal)(it, schema, "type");
    return {
      gen,
      keyword: "type",
      data,
      schema: schema.type,
      schemaCode,
      schemaValue: schemaCode,
      parentSchema: schema,
      params: {},
      it
    };
  }
  return dataType;
}
var defaults = {};
var hasRequiredDefaults;
function requireDefaults() {
  if (hasRequiredDefaults) return defaults;
  hasRequiredDefaults = 1;
  Object.defineProperty(defaults, "__esModule", { value: true });
  defaults.assignDefaults = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  function assignDefaults(it, ty) {
    const { properties: properties2, items: items2 } = it.schema;
    if (ty === "object" && properties2) {
      for (const key in properties2) {
        assignDefault(it, key, properties2[key].default);
      }
    } else if (ty === "array" && Array.isArray(items2)) {
      items2.forEach((sch, i) => assignDefault(it, i, sch.default));
    }
  }
  defaults.assignDefaults = assignDefaults;
  function assignDefault(it, prop, defaultValue) {
    const { gen, compositeRule, data, opts } = it;
    if (defaultValue === void 0)
      return;
    const childData = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(prop)}`;
    if (compositeRule) {
      (0, util_1.checkStrictMode)(it, `default is ignored for: ${childData}`);
      return;
    }
    let condition = (0, codegen_1._)`${childData} === undefined`;
    if (opts.useDefaults === "empty") {
      condition = (0, codegen_1._)`${condition} || ${childData} === null || ${childData} === ""`;
    }
    gen.if(condition, (0, codegen_1._)`${childData} = ${(0, codegen_1.stringify)(defaultValue)}`);
  }
  return defaults;
}
var keyword = {};
var code = {};
var hasRequiredCode;
function requireCode() {
  if (hasRequiredCode) return code;
  hasRequiredCode = 1;
  Object.defineProperty(code, "__esModule", { value: true });
  code.validateUnion = code.validateArray = code.usePattern = code.callValidateCode = code.schemaProperties = code.allSchemaProperties = code.noPropertyInData = code.propertyInData = code.isOwnProperty = code.hasPropFunc = code.reportMissingProp = code.checkMissingProp = code.checkReportMissingProp = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const names_1 = /* @__PURE__ */ requireNames();
  const util_2 = /* @__PURE__ */ requireUtil();
  function checkReportMissingProp(cxt, prop) {
    const { gen, data, it } = cxt;
    gen.if(noPropertyInData(gen, data, prop, it.opts.ownProperties), () => {
      cxt.setParams({ missingProperty: (0, codegen_1._)`${prop}` }, true);
      cxt.error();
    });
  }
  code.checkReportMissingProp = checkReportMissingProp;
  function checkMissingProp({ gen, data, it: { opts } }, properties2, missing) {
    return (0, codegen_1.or)(...properties2.map((prop) => (0, codegen_1.and)(noPropertyInData(gen, data, prop, opts.ownProperties), (0, codegen_1._)`${missing} = ${prop}`)));
  }
  code.checkMissingProp = checkMissingProp;
  function reportMissingProp(cxt, missing) {
    cxt.setParams({ missingProperty: missing }, true);
    cxt.error();
  }
  code.reportMissingProp = reportMissingProp;
  function hasPropFunc(gen) {
    return gen.scopeValue("func", {
      // eslint-disable-next-line @typescript-eslint/unbound-method
      ref: Object.prototype.hasOwnProperty,
      code: (0, codegen_1._)`Object.prototype.hasOwnProperty`
    });
  }
  code.hasPropFunc = hasPropFunc;
  function isOwnProperty(gen, data, property) {
    return (0, codegen_1._)`${hasPropFunc(gen)}.call(${data}, ${property})`;
  }
  code.isOwnProperty = isOwnProperty;
  function propertyInData(gen, data, property, ownProperties) {
    const cond = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(property)} !== undefined`;
    return ownProperties ? (0, codegen_1._)`${cond} && ${isOwnProperty(gen, data, property)}` : cond;
  }
  code.propertyInData = propertyInData;
  function noPropertyInData(gen, data, property, ownProperties) {
    const cond = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(property)} === undefined`;
    return ownProperties ? (0, codegen_1.or)(cond, (0, codegen_1.not)(isOwnProperty(gen, data, property))) : cond;
  }
  code.noPropertyInData = noPropertyInData;
  function allSchemaProperties(schemaMap) {
    return schemaMap ? Object.keys(schemaMap).filter((p) => p !== "__proto__") : [];
  }
  code.allSchemaProperties = allSchemaProperties;
  function schemaProperties(it, schemaMap) {
    return allSchemaProperties(schemaMap).filter((p) => !(0, util_1.alwaysValidSchema)(it, schemaMap[p]));
  }
  code.schemaProperties = schemaProperties;
  function callValidateCode({ schemaCode, data, it: { gen, topSchemaRef, schemaPath, errorPath }, it }, func, context, passSchema) {
    const dataAndSchema = passSchema ? (0, codegen_1._)`${schemaCode}, ${data}, ${topSchemaRef}${schemaPath}` : data;
    const valCxt = [
      [names_1.default.instancePath, (0, codegen_1.strConcat)(names_1.default.instancePath, errorPath)],
      [names_1.default.parentData, it.parentData],
      [names_1.default.parentDataProperty, it.parentDataProperty],
      [names_1.default.rootData, names_1.default.rootData]
    ];
    if (it.opts.dynamicRef)
      valCxt.push([names_1.default.dynamicAnchors, names_1.default.dynamicAnchors]);
    const args = (0, codegen_1._)`${dataAndSchema}, ${gen.object(...valCxt)}`;
    return context !== codegen_1.nil ? (0, codegen_1._)`${func}.call(${context}, ${args})` : (0, codegen_1._)`${func}(${args})`;
  }
  code.callValidateCode = callValidateCode;
  const newRegExp = (0, codegen_1._)`new RegExp`;
  function usePattern({ gen, it: { opts } }, pattern2) {
    const u = opts.unicodeRegExp ? "u" : "";
    const { regExp } = opts.code;
    const rx = regExp(pattern2, u);
    return gen.scopeValue("pattern", {
      key: rx.toString(),
      ref: rx,
      code: (0, codegen_1._)`${regExp.code === "new RegExp" ? newRegExp : (0, util_2.useFunc)(gen, regExp)}(${pattern2}, ${u})`
    });
  }
  code.usePattern = usePattern;
  function validateArray(cxt) {
    const { gen, data, keyword: keyword2, it } = cxt;
    const valid = gen.name("valid");
    if (it.allErrors) {
      const validArr = gen.let("valid", true);
      validateItems(() => gen.assign(validArr, false));
      return validArr;
    }
    gen.var(valid, true);
    validateItems(() => gen.break());
    return valid;
    function validateItems(notValid) {
      const len = gen.const("len", (0, codegen_1._)`${data}.length`);
      gen.forRange("i", 0, len, (i) => {
        cxt.subschema({
          keyword: keyword2,
          dataProp: i,
          dataPropType: util_1.Type.Num
        }, valid);
        gen.if((0, codegen_1.not)(valid), notValid);
      });
    }
  }
  code.validateArray = validateArray;
  function validateUnion(cxt) {
    const { gen, schema, keyword: keyword2, it } = cxt;
    if (!Array.isArray(schema))
      throw new Error("ajv implementation error");
    const alwaysValid = schema.some((sch) => (0, util_1.alwaysValidSchema)(it, sch));
    if (alwaysValid && !it.opts.unevaluated)
      return;
    const valid = gen.let("valid", false);
    const schValid = gen.name("_valid");
    gen.block(() => schema.forEach((_sch, i) => {
      const schCxt = cxt.subschema({
        keyword: keyword2,
        schemaProp: i,
        compositeRule: true
      }, schValid);
      gen.assign(valid, (0, codegen_1._)`${valid} || ${schValid}`);
      const merged = cxt.mergeValidEvaluated(schCxt, schValid);
      if (!merged)
        gen.if((0, codegen_1.not)(valid));
    }));
    cxt.result(valid, () => cxt.reset(), () => cxt.error(true));
  }
  code.validateUnion = validateUnion;
  return code;
}
var hasRequiredKeyword;
function requireKeyword() {
  if (hasRequiredKeyword) return keyword;
  hasRequiredKeyword = 1;
  Object.defineProperty(keyword, "__esModule", { value: true });
  keyword.validateKeywordUsage = keyword.validSchemaType = keyword.funcKeywordCode = keyword.macroKeywordCode = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const code_1 = /* @__PURE__ */ requireCode();
  const errors_1 = /* @__PURE__ */ requireErrors();
  function macroKeywordCode(cxt, def) {
    const { gen, keyword: keyword2, schema, parentSchema, it } = cxt;
    const macroSchema = def.macro.call(it.self, schema, parentSchema, it);
    const schemaRef = useKeyword(gen, keyword2, macroSchema);
    if (it.opts.validateSchema !== false)
      it.self.validateSchema(macroSchema, true);
    const valid = gen.name("valid");
    cxt.subschema({
      schema: macroSchema,
      schemaPath: codegen_1.nil,
      errSchemaPath: `${it.errSchemaPath}/${keyword2}`,
      topSchemaRef: schemaRef,
      compositeRule: true
    }, valid);
    cxt.pass(valid, () => cxt.error(true));
  }
  keyword.macroKeywordCode = macroKeywordCode;
  function funcKeywordCode(cxt, def) {
    var _a;
    const { gen, keyword: keyword2, schema, parentSchema, $data, it } = cxt;
    checkAsyncKeyword(it, def);
    const validate2 = !$data && def.compile ? def.compile.call(it.self, schema, parentSchema, it) : def.validate;
    const validateRef = useKeyword(gen, keyword2, validate2);
    const valid = gen.let("valid");
    cxt.block$data(valid, validateKeyword);
    cxt.ok((_a = def.valid) !== null && _a !== void 0 ? _a : valid);
    function validateKeyword() {
      if (def.errors === false) {
        assignValid();
        if (def.modifying)
          modifyData(cxt);
        reportErrs(() => cxt.error());
      } else {
        const ruleErrs = def.async ? validateAsync() : validateSync();
        if (def.modifying)
          modifyData(cxt);
        reportErrs(() => addErrs(cxt, ruleErrs));
      }
    }
    function validateAsync() {
      const ruleErrs = gen.let("ruleErrs", null);
      gen.try(() => assignValid((0, codegen_1._)`await `), (e) => gen.assign(valid, false).if((0, codegen_1._)`${e} instanceof ${it.ValidationError}`, () => gen.assign(ruleErrs, (0, codegen_1._)`${e}.errors`), () => gen.throw(e)));
      return ruleErrs;
    }
    function validateSync() {
      const validateErrs = (0, codegen_1._)`${validateRef}.errors`;
      gen.assign(validateErrs, null);
      assignValid(codegen_1.nil);
      return validateErrs;
    }
    function assignValid(_await = def.async ? (0, codegen_1._)`await ` : codegen_1.nil) {
      const passCxt = it.opts.passContext ? names_1.default.this : names_1.default.self;
      const passSchema = !("compile" in def && !$data || def.schema === false);
      gen.assign(valid, (0, codegen_1._)`${_await}${(0, code_1.callValidateCode)(cxt, validateRef, passCxt, passSchema)}`, def.modifying);
    }
    function reportErrs(errors2) {
      var _a2;
      gen.if((0, codegen_1.not)((_a2 = def.valid) !== null && _a2 !== void 0 ? _a2 : valid), errors2);
    }
  }
  keyword.funcKeywordCode = funcKeywordCode;
  function modifyData(cxt) {
    const { gen, data, it } = cxt;
    gen.if(it.parentData, () => gen.assign(data, (0, codegen_1._)`${it.parentData}[${it.parentDataProperty}]`));
  }
  function addErrs(cxt, errs) {
    const { gen } = cxt;
    gen.if((0, codegen_1._)`Array.isArray(${errs})`, () => {
      gen.assign(names_1.default.vErrors, (0, codegen_1._)`${names_1.default.vErrors} === null ? ${errs} : ${names_1.default.vErrors}.concat(${errs})`).assign(names_1.default.errors, (0, codegen_1._)`${names_1.default.vErrors}.length`);
      (0, errors_1.extendErrors)(cxt);
    }, () => cxt.error());
  }
  function checkAsyncKeyword({ schemaEnv }, def) {
    if (def.async && !schemaEnv.$async)
      throw new Error("async keyword in sync schema");
  }
  function useKeyword(gen, keyword2, result) {
    if (result === void 0)
      throw new Error(`keyword "${keyword2}" failed to compile`);
    return gen.scopeValue("keyword", typeof result == "function" ? { ref: result } : { ref: result, code: (0, codegen_1.stringify)(result) });
  }
  function validSchemaType(schema, schemaType, allowUndefined = false) {
    return !schemaType.length || schemaType.some((st) => st === "array" ? Array.isArray(schema) : st === "object" ? schema && typeof schema == "object" && !Array.isArray(schema) : typeof schema == st || allowUndefined && typeof schema == "undefined");
  }
  keyword.validSchemaType = validSchemaType;
  function validateKeywordUsage({ schema, opts, self, errSchemaPath }, def, keyword2) {
    if (Array.isArray(def.keyword) ? !def.keyword.includes(keyword2) : def.keyword !== keyword2) {
      throw new Error("ajv implementation error");
    }
    const deps = def.dependencies;
    if (deps === null || deps === void 0 ? void 0 : deps.some((kwd) => !Object.prototype.hasOwnProperty.call(schema, kwd))) {
      throw new Error(`parent schema must have dependencies of ${keyword2}: ${deps.join(",")}`);
    }
    if (def.validateSchema) {
      const valid = def.validateSchema(schema[keyword2]);
      if (!valid) {
        const msg = `keyword "${keyword2}" value is invalid at path "${errSchemaPath}": ` + self.errorsText(def.validateSchema.errors);
        if (opts.validateSchema === "log")
          self.logger.error(msg);
        else
          throw new Error(msg);
      }
    }
  }
  keyword.validateKeywordUsage = validateKeywordUsage;
  return keyword;
}
var subschema = {};
var hasRequiredSubschema;
function requireSubschema() {
  if (hasRequiredSubschema) return subschema;
  hasRequiredSubschema = 1;
  Object.defineProperty(subschema, "__esModule", { value: true });
  subschema.extendSubschemaMode = subschema.extendSubschemaData = subschema.getSubschema = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  function getSubschema(it, { keyword: keyword2, schemaProp, schema, schemaPath, errSchemaPath, topSchemaRef }) {
    if (keyword2 !== void 0 && schema !== void 0) {
      throw new Error('both "keyword" and "schema" passed, only one allowed');
    }
    if (keyword2 !== void 0) {
      const sch = it.schema[keyword2];
      return schemaProp === void 0 ? {
        schema: sch,
        schemaPath: (0, codegen_1._)`${it.schemaPath}${(0, codegen_1.getProperty)(keyword2)}`,
        errSchemaPath: `${it.errSchemaPath}/${keyword2}`
      } : {
        schema: sch[schemaProp],
        schemaPath: (0, codegen_1._)`${it.schemaPath}${(0, codegen_1.getProperty)(keyword2)}${(0, codegen_1.getProperty)(schemaProp)}`,
        errSchemaPath: `${it.errSchemaPath}/${keyword2}/${(0, util_1.escapeFragment)(schemaProp)}`
      };
    }
    if (schema !== void 0) {
      if (schemaPath === void 0 || errSchemaPath === void 0 || topSchemaRef === void 0) {
        throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
      }
      return {
        schema,
        schemaPath,
        topSchemaRef,
        errSchemaPath
      };
    }
    throw new Error('either "keyword" or "schema" must be passed');
  }
  subschema.getSubschema = getSubschema;
  function extendSubschemaData(subschema2, it, { dataProp, dataPropType: dpType, data, dataTypes, propertyName }) {
    if (data !== void 0 && dataProp !== void 0) {
      throw new Error('both "data" and "dataProp" passed, only one allowed');
    }
    const { gen } = it;
    if (dataProp !== void 0) {
      const { errorPath, dataPathArr, opts } = it;
      const nextData = gen.let("data", (0, codegen_1._)`${it.data}${(0, codegen_1.getProperty)(dataProp)}`, true);
      dataContextProps(nextData);
      subschema2.errorPath = (0, codegen_1.str)`${errorPath}${(0, util_1.getErrorPath)(dataProp, dpType, opts.jsPropertySyntax)}`;
      subschema2.parentDataProperty = (0, codegen_1._)`${dataProp}`;
      subschema2.dataPathArr = [...dataPathArr, subschema2.parentDataProperty];
    }
    if (data !== void 0) {
      const nextData = data instanceof codegen_1.Name ? data : gen.let("data", data, true);
      dataContextProps(nextData);
      if (propertyName !== void 0)
        subschema2.propertyName = propertyName;
    }
    if (dataTypes)
      subschema2.dataTypes = dataTypes;
    function dataContextProps(_nextData) {
      subschema2.data = _nextData;
      subschema2.dataLevel = it.dataLevel + 1;
      subschema2.dataTypes = [];
      it.definedProperties = /* @__PURE__ */ new Set();
      subschema2.parentData = it.data;
      subschema2.dataNames = [...it.dataNames, _nextData];
    }
  }
  subschema.extendSubschemaData = extendSubschemaData;
  function extendSubschemaMode(subschema2, { jtdDiscriminator, jtdMetadata, compositeRule, createErrors, allErrors }) {
    if (compositeRule !== void 0)
      subschema2.compositeRule = compositeRule;
    if (createErrors !== void 0)
      subschema2.createErrors = createErrors;
    if (allErrors !== void 0)
      subschema2.allErrors = allErrors;
    subschema2.jtdDiscriminator = jtdDiscriminator;
    subschema2.jtdMetadata = jtdMetadata;
  }
  subschema.extendSubschemaMode = extendSubschemaMode;
  return subschema;
}
var resolve = {};
var fastDeepEqual;
var hasRequiredFastDeepEqual;
function requireFastDeepEqual() {
  if (hasRequiredFastDeepEqual) return fastDeepEqual;
  hasRequiredFastDeepEqual = 1;
  fastDeepEqual = function equal2(a, b) {
    if (a === b) return true;
    if (a && b && typeof a == "object" && typeof b == "object") {
      if (a.constructor !== b.constructor) return false;
      var length, i, keys;
      if (Array.isArray(a)) {
        length = a.length;
        if (length != b.length) return false;
        for (i = length; i-- !== 0; )
          if (!equal2(a[i], b[i])) return false;
        return true;
      }
      if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
      if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf();
      if (a.toString !== Object.prototype.toString) return a.toString() === b.toString();
      keys = Object.keys(a);
      length = keys.length;
      if (length !== Object.keys(b).length) return false;
      for (i = length; i-- !== 0; )
        if (!Object.prototype.hasOwnProperty.call(b, keys[i])) return false;
      for (i = length; i-- !== 0; ) {
        var key = keys[i];
        if (!equal2(a[key], b[key])) return false;
      }
      return true;
    }
    return a !== a && b !== b;
  };
  return fastDeepEqual;
}
var jsonSchemaTraverse = { exports: {} };
var hasRequiredJsonSchemaTraverse;
function requireJsonSchemaTraverse() {
  if (hasRequiredJsonSchemaTraverse) return jsonSchemaTraverse.exports;
  hasRequiredJsonSchemaTraverse = 1;
  var traverse = jsonSchemaTraverse.exports = function(schema, opts, cb) {
    if (typeof opts == "function") {
      cb = opts;
      opts = {};
    }
    cb = opts.cb || cb;
    var pre = typeof cb == "function" ? cb : cb.pre || function() {
    };
    var post = cb.post || function() {
    };
    _traverse(opts, pre, post, schema, "", schema);
  };
  traverse.keywords = {
    additionalItems: true,
    items: true,
    contains: true,
    additionalProperties: true,
    propertyNames: true,
    not: true,
    if: true,
    then: true,
    else: true
  };
  traverse.arrayKeywords = {
    items: true,
    allOf: true,
    anyOf: true,
    oneOf: true
  };
  traverse.propsKeywords = {
    $defs: true,
    definitions: true,
    properties: true,
    patternProperties: true,
    dependencies: true
  };
  traverse.skipKeywords = {
    default: true,
    enum: true,
    const: true,
    required: true,
    maximum: true,
    minimum: true,
    exclusiveMaximum: true,
    exclusiveMinimum: true,
    multipleOf: true,
    maxLength: true,
    minLength: true,
    pattern: true,
    format: true,
    maxItems: true,
    minItems: true,
    uniqueItems: true,
    maxProperties: true,
    minProperties: true
  };
  function _traverse(opts, pre, post, schema, jsonPtr, rootSchema, parentJsonPtr, parentKeyword, parentSchema, keyIndex) {
    if (schema && typeof schema == "object" && !Array.isArray(schema)) {
      pre(schema, jsonPtr, rootSchema, parentJsonPtr, parentKeyword, parentSchema, keyIndex);
      for (var key in schema) {
        var sch = schema[key];
        if (Array.isArray(sch)) {
          if (key in traverse.arrayKeywords) {
            for (var i = 0; i < sch.length; i++)
              _traverse(opts, pre, post, sch[i], jsonPtr + "/" + key + "/" + i, rootSchema, jsonPtr, key, schema, i);
          }
        } else if (key in traverse.propsKeywords) {
          if (sch && typeof sch == "object") {
            for (var prop in sch)
              _traverse(opts, pre, post, sch[prop], jsonPtr + "/" + key + "/" + escapeJsonPtr(prop), rootSchema, jsonPtr, key, schema, prop);
          }
        } else if (key in traverse.keywords || opts.allKeys && !(key in traverse.skipKeywords)) {
          _traverse(opts, pre, post, sch, jsonPtr + "/" + key, rootSchema, jsonPtr, key, schema);
        }
      }
      post(schema, jsonPtr, rootSchema, parentJsonPtr, parentKeyword, parentSchema, keyIndex);
    }
  }
  function escapeJsonPtr(str) {
    return str.replace(/~/g, "~0").replace(/\//g, "~1");
  }
  return jsonSchemaTraverse.exports;
}
var hasRequiredResolve;
function requireResolve() {
  if (hasRequiredResolve) return resolve;
  hasRequiredResolve = 1;
  Object.defineProperty(resolve, "__esModule", { value: true });
  resolve.getSchemaRefs = resolve.resolveUrl = resolve.normalizeId = resolve._getFullPath = resolve.getFullPath = resolve.inlineRef = void 0;
  const util_1 = /* @__PURE__ */ requireUtil();
  const equal2 = requireFastDeepEqual();
  const traverse = requireJsonSchemaTraverse();
  const SIMPLE_INLINED = /* @__PURE__ */ new Set([
    "type",
    "format",
    "pattern",
    "maxLength",
    "minLength",
    "maxProperties",
    "minProperties",
    "maxItems",
    "minItems",
    "maximum",
    "minimum",
    "uniqueItems",
    "multipleOf",
    "required",
    "enum",
    "const"
  ]);
  function inlineRef(schema, limit2 = true) {
    if (typeof schema == "boolean")
      return true;
    if (limit2 === true)
      return !hasRef(schema);
    if (!limit2)
      return false;
    return countKeys(schema) <= limit2;
  }
  resolve.inlineRef = inlineRef;
  const REF_KEYWORDS = /* @__PURE__ */ new Set([
    "$ref",
    "$recursiveRef",
    "$recursiveAnchor",
    "$dynamicRef",
    "$dynamicAnchor"
  ]);
  function hasRef(schema) {
    for (const key in schema) {
      if (REF_KEYWORDS.has(key))
        return true;
      const sch = schema[key];
      if (Array.isArray(sch) && sch.some(hasRef))
        return true;
      if (typeof sch == "object" && hasRef(sch))
        return true;
    }
    return false;
  }
  function countKeys(schema) {
    let count = 0;
    for (const key in schema) {
      if (key === "$ref")
        return Infinity;
      count++;
      if (SIMPLE_INLINED.has(key))
        continue;
      if (typeof schema[key] == "object") {
        (0, util_1.eachItem)(schema[key], (sch) => count += countKeys(sch));
      }
      if (count === Infinity)
        return Infinity;
    }
    return count;
  }
  function getFullPath(resolver, id2 = "", normalize) {
    if (normalize !== false)
      id2 = normalizeId(id2);
    const p = resolver.parse(id2);
    return _getFullPath(resolver, p);
  }
  resolve.getFullPath = getFullPath;
  function _getFullPath(resolver, p) {
    const serialized = resolver.serialize(p);
    return serialized.split("#")[0] + "#";
  }
  resolve._getFullPath = _getFullPath;
  const TRAILING_SLASH_HASH = /#\/?$/;
  function normalizeId(id2) {
    return id2 ? id2.replace(TRAILING_SLASH_HASH, "") : "";
  }
  resolve.normalizeId = normalizeId;
  function resolveUrl(resolver, baseId, id2) {
    id2 = normalizeId(id2);
    return resolver.resolve(baseId, id2);
  }
  resolve.resolveUrl = resolveUrl;
  const ANCHOR = /^[a-z_][-a-z0-9._]*$/i;
  function getSchemaRefs(schema, baseId) {
    if (typeof schema == "boolean")
      return {};
    const { schemaId, uriResolver } = this.opts;
    const schId = normalizeId(schema[schemaId] || baseId);
    const baseIds = { "": schId };
    const pathPrefix = getFullPath(uriResolver, schId, false);
    const localRefs = {};
    const schemaRefs = /* @__PURE__ */ new Set();
    traverse(schema, { allKeys: true }, (sch, jsonPtr, _, parentJsonPtr) => {
      if (parentJsonPtr === void 0)
        return;
      const fullPath = pathPrefix + jsonPtr;
      let innerBaseId = baseIds[parentJsonPtr];
      if (typeof sch[schemaId] == "string")
        innerBaseId = addRef.call(this, sch[schemaId]);
      addAnchor.call(this, sch.$anchor);
      addAnchor.call(this, sch.$dynamicAnchor);
      baseIds[jsonPtr] = innerBaseId;
      function addRef(ref2) {
        const _resolve = this.opts.uriResolver.resolve;
        ref2 = normalizeId(innerBaseId ? _resolve(innerBaseId, ref2) : ref2);
        if (schemaRefs.has(ref2))
          throw ambiguos(ref2);
        schemaRefs.add(ref2);
        let schOrRef = this.refs[ref2];
        if (typeof schOrRef == "string")
          schOrRef = this.refs[schOrRef];
        if (typeof schOrRef == "object") {
          checkAmbiguosRef(sch, schOrRef.schema, ref2);
        } else if (ref2 !== normalizeId(fullPath)) {
          if (ref2[0] === "#") {
            checkAmbiguosRef(sch, localRefs[ref2], ref2);
            localRefs[ref2] = sch;
          } else {
            this.refs[ref2] = fullPath;
          }
        }
        return ref2;
      }
      function addAnchor(anchor) {
        if (typeof anchor == "string") {
          if (!ANCHOR.test(anchor))
            throw new Error(`invalid anchor "${anchor}"`);
          addRef.call(this, `#${anchor}`);
        }
      }
    });
    return localRefs;
    function checkAmbiguosRef(sch1, sch2, ref2) {
      if (sch2 !== void 0 && !equal2(sch1, sch2))
        throw ambiguos(ref2);
    }
    function ambiguos(ref2) {
      return new Error(`reference "${ref2}" resolves to more than one schema`);
    }
  }
  resolve.getSchemaRefs = getSchemaRefs;
  return resolve;
}
var hasRequiredValidate;
function requireValidate() {
  if (hasRequiredValidate) return validate;
  hasRequiredValidate = 1;
  Object.defineProperty(validate, "__esModule", { value: true });
  validate.getData = validate.KeywordCxt = validate.validateFunctionCode = void 0;
  const boolSchema_1 = /* @__PURE__ */ requireBoolSchema();
  const dataType_1 = /* @__PURE__ */ requireDataType();
  const applicability_1 = /* @__PURE__ */ requireApplicability();
  const dataType_2 = /* @__PURE__ */ requireDataType();
  const defaults_1 = /* @__PURE__ */ requireDefaults();
  const keyword_1 = /* @__PURE__ */ requireKeyword();
  const subschema_1 = /* @__PURE__ */ requireSubschema();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const resolve_1 = /* @__PURE__ */ requireResolve();
  const util_1 = /* @__PURE__ */ requireUtil();
  const errors_1 = /* @__PURE__ */ requireErrors();
  function validateFunctionCode(it) {
    if (isSchemaObj(it)) {
      checkKeywords(it);
      if (schemaCxtHasRules(it)) {
        topSchemaObjCode(it);
        return;
      }
    }
    validateFunction(it, () => (0, boolSchema_1.topBoolOrEmptySchema)(it));
  }
  validate.validateFunctionCode = validateFunctionCode;
  function validateFunction({ gen, validateName, schema, schemaEnv, opts }, body) {
    if (opts.code.es5) {
      gen.func(validateName, (0, codegen_1._)`${names_1.default.data}, ${names_1.default.valCxt}`, schemaEnv.$async, () => {
        gen.code((0, codegen_1._)`"use strict"; ${funcSourceUrl(schema, opts)}`);
        destructureValCxtES5(gen, opts);
        gen.code(body);
      });
    } else {
      gen.func(validateName, (0, codegen_1._)`${names_1.default.data}, ${destructureValCxt(opts)}`, schemaEnv.$async, () => gen.code(funcSourceUrl(schema, opts)).code(body));
    }
  }
  function destructureValCxt(opts) {
    return (0, codegen_1._)`{${names_1.default.instancePath}="", ${names_1.default.parentData}, ${names_1.default.parentDataProperty}, ${names_1.default.rootData}=${names_1.default.data}${opts.dynamicRef ? (0, codegen_1._)`, ${names_1.default.dynamicAnchors}={}` : codegen_1.nil}}={}`;
  }
  function destructureValCxtES5(gen, opts) {
    gen.if(names_1.default.valCxt, () => {
      gen.var(names_1.default.instancePath, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.instancePath}`);
      gen.var(names_1.default.parentData, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.parentData}`);
      gen.var(names_1.default.parentDataProperty, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.parentDataProperty}`);
      gen.var(names_1.default.rootData, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.rootData}`);
      if (opts.dynamicRef)
        gen.var(names_1.default.dynamicAnchors, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.dynamicAnchors}`);
    }, () => {
      gen.var(names_1.default.instancePath, (0, codegen_1._)`""`);
      gen.var(names_1.default.parentData, (0, codegen_1._)`undefined`);
      gen.var(names_1.default.parentDataProperty, (0, codegen_1._)`undefined`);
      gen.var(names_1.default.rootData, names_1.default.data);
      if (opts.dynamicRef)
        gen.var(names_1.default.dynamicAnchors, (0, codegen_1._)`{}`);
    });
  }
  function topSchemaObjCode(it) {
    const { schema, opts, gen } = it;
    validateFunction(it, () => {
      if (opts.$comment && schema.$comment)
        commentKeyword(it);
      checkNoDefault(it);
      gen.let(names_1.default.vErrors, null);
      gen.let(names_1.default.errors, 0);
      if (opts.unevaluated)
        resetEvaluated(it);
      typeAndKeywords(it);
      returnResults(it);
    });
    return;
  }
  function resetEvaluated(it) {
    const { gen, validateName } = it;
    it.evaluated = gen.const("evaluated", (0, codegen_1._)`${validateName}.evaluated`);
    gen.if((0, codegen_1._)`${it.evaluated}.dynamicProps`, () => gen.assign((0, codegen_1._)`${it.evaluated}.props`, (0, codegen_1._)`undefined`));
    gen.if((0, codegen_1._)`${it.evaluated}.dynamicItems`, () => gen.assign((0, codegen_1._)`${it.evaluated}.items`, (0, codegen_1._)`undefined`));
  }
  function funcSourceUrl(schema, opts) {
    const schId = typeof schema == "object" && schema[opts.schemaId];
    return schId && (opts.code.source || opts.code.process) ? (0, codegen_1._)`/*# sourceURL=${schId} */` : codegen_1.nil;
  }
  function subschemaCode(it, valid) {
    if (isSchemaObj(it)) {
      checkKeywords(it);
      if (schemaCxtHasRules(it)) {
        subSchemaObjCode(it, valid);
        return;
      }
    }
    (0, boolSchema_1.boolOrEmptySchema)(it, valid);
  }
  function schemaCxtHasRules({ schema, self }) {
    if (typeof schema == "boolean")
      return !schema;
    for (const key in schema)
      if (self.RULES.all[key])
        return true;
    return false;
  }
  function isSchemaObj(it) {
    return typeof it.schema != "boolean";
  }
  function subSchemaObjCode(it, valid) {
    const { schema, gen, opts } = it;
    if (opts.$comment && schema.$comment)
      commentKeyword(it);
    updateContext(it);
    checkAsyncSchema(it);
    const errsCount = gen.const("_errs", names_1.default.errors);
    typeAndKeywords(it, errsCount);
    gen.var(valid, (0, codegen_1._)`${errsCount} === ${names_1.default.errors}`);
  }
  function checkKeywords(it) {
    (0, util_1.checkUnknownRules)(it);
    checkRefsAndKeywords(it);
  }
  function typeAndKeywords(it, errsCount) {
    if (it.opts.jtd)
      return schemaKeywords(it, [], false, errsCount);
    const types2 = (0, dataType_1.getSchemaTypes)(it.schema);
    const checkedTypes = (0, dataType_1.coerceAndCheckDataType)(it, types2);
    schemaKeywords(it, types2, !checkedTypes, errsCount);
  }
  function checkRefsAndKeywords(it) {
    const { schema, errSchemaPath, opts, self } = it;
    if (schema.$ref && opts.ignoreKeywordsWithRef && (0, util_1.schemaHasRulesButRef)(schema, self.RULES)) {
      self.logger.warn(`$ref: keywords ignored in schema at path "${errSchemaPath}"`);
    }
  }
  function checkNoDefault(it) {
    const { schema, opts } = it;
    if (schema.default !== void 0 && opts.useDefaults && opts.strictSchema) {
      (0, util_1.checkStrictMode)(it, "default is ignored in the schema root");
    }
  }
  function updateContext(it) {
    const schId = it.schema[it.opts.schemaId];
    if (schId)
      it.baseId = (0, resolve_1.resolveUrl)(it.opts.uriResolver, it.baseId, schId);
  }
  function checkAsyncSchema(it) {
    if (it.schema.$async && !it.schemaEnv.$async)
      throw new Error("async schema in sync schema");
  }
  function commentKeyword({ gen, schemaEnv, schema, errSchemaPath, opts }) {
    const msg = schema.$comment;
    if (opts.$comment === true) {
      gen.code((0, codegen_1._)`${names_1.default.self}.logger.log(${msg})`);
    } else if (typeof opts.$comment == "function") {
      const schemaPath = (0, codegen_1.str)`${errSchemaPath}/$comment`;
      const rootName = gen.scopeValue("root", { ref: schemaEnv.root });
      gen.code((0, codegen_1._)`${names_1.default.self}.opts.$comment(${msg}, ${schemaPath}, ${rootName}.schema)`);
    }
  }
  function returnResults(it) {
    const { gen, schemaEnv, validateName, ValidationError, opts } = it;
    if (schemaEnv.$async) {
      gen.if((0, codegen_1._)`${names_1.default.errors} === 0`, () => gen.return(names_1.default.data), () => gen.throw((0, codegen_1._)`new ${ValidationError}(${names_1.default.vErrors})`));
    } else {
      gen.assign((0, codegen_1._)`${validateName}.errors`, names_1.default.vErrors);
      if (opts.unevaluated)
        assignEvaluated(it);
      gen.return((0, codegen_1._)`${names_1.default.errors} === 0`);
    }
  }
  function assignEvaluated({ gen, evaluated, props, items: items2 }) {
    if (props instanceof codegen_1.Name)
      gen.assign((0, codegen_1._)`${evaluated}.props`, props);
    if (items2 instanceof codegen_1.Name)
      gen.assign((0, codegen_1._)`${evaluated}.items`, items2);
  }
  function schemaKeywords(it, types2, typeErrors, errsCount) {
    const { gen, schema, data, allErrors, opts, self } = it;
    const { RULES } = self;
    if (schema.$ref && (opts.ignoreKeywordsWithRef || !(0, util_1.schemaHasRulesButRef)(schema, RULES))) {
      gen.block(() => keywordCode(it, "$ref", RULES.all.$ref.definition));
      return;
    }
    if (!opts.jtd)
      checkStrictTypes(it, types2);
    gen.block(() => {
      for (const group of RULES.rules)
        groupKeywords(group);
      groupKeywords(RULES.post);
    });
    function groupKeywords(group) {
      if (!(0, applicability_1.shouldUseGroup)(schema, group))
        return;
      if (group.type) {
        gen.if((0, dataType_2.checkDataType)(group.type, data, opts.strictNumbers));
        iterateKeywords(it, group);
        if (types2.length === 1 && types2[0] === group.type && typeErrors) {
          gen.else();
          (0, dataType_2.reportTypeError)(it);
        }
        gen.endIf();
      } else {
        iterateKeywords(it, group);
      }
      if (!allErrors)
        gen.if((0, codegen_1._)`${names_1.default.errors} === ${errsCount || 0}`);
    }
  }
  function iterateKeywords(it, group) {
    const { gen, schema, opts: { useDefaults } } = it;
    if (useDefaults)
      (0, defaults_1.assignDefaults)(it, group.type);
    gen.block(() => {
      for (const rule of group.rules) {
        if ((0, applicability_1.shouldUseRule)(schema, rule)) {
          keywordCode(it, rule.keyword, rule.definition, group.type);
        }
      }
    });
  }
  function checkStrictTypes(it, types2) {
    if (it.schemaEnv.meta || !it.opts.strictTypes)
      return;
    checkContextTypes(it, types2);
    if (!it.opts.allowUnionTypes)
      checkMultipleTypes(it, types2);
    checkKeywordTypes(it, it.dataTypes);
  }
  function checkContextTypes(it, types2) {
    if (!types2.length)
      return;
    if (!it.dataTypes.length) {
      it.dataTypes = types2;
      return;
    }
    types2.forEach((t) => {
      if (!includesType(it.dataTypes, t)) {
        strictTypesError(it, `type "${t}" not allowed by context "${it.dataTypes.join(",")}"`);
      }
    });
    narrowSchemaTypes(it, types2);
  }
  function checkMultipleTypes(it, ts) {
    if (ts.length > 1 && !(ts.length === 2 && ts.includes("null"))) {
      strictTypesError(it, "use allowUnionTypes to allow union type keyword");
    }
  }
  function checkKeywordTypes(it, ts) {
    const rules2 = it.self.RULES.all;
    for (const keyword2 in rules2) {
      const rule = rules2[keyword2];
      if (typeof rule == "object" && (0, applicability_1.shouldUseRule)(it.schema, rule)) {
        const { type: type2 } = rule.definition;
        if (type2.length && !type2.some((t) => hasApplicableType(ts, t))) {
          strictTypesError(it, `missing type "${type2.join(",")}" for keyword "${keyword2}"`);
        }
      }
    }
  }
  function hasApplicableType(schTs, kwdT) {
    return schTs.includes(kwdT) || kwdT === "number" && schTs.includes("integer");
  }
  function includesType(ts, t) {
    return ts.includes(t) || t === "integer" && ts.includes("number");
  }
  function narrowSchemaTypes(it, withTypes) {
    const ts = [];
    for (const t of it.dataTypes) {
      if (includesType(withTypes, t))
        ts.push(t);
      else if (withTypes.includes("integer") && t === "number")
        ts.push("integer");
    }
    it.dataTypes = ts;
  }
  function strictTypesError(it, msg) {
    const schemaPath = it.schemaEnv.baseId + it.errSchemaPath;
    msg += ` at "${schemaPath}" (strictTypes)`;
    (0, util_1.checkStrictMode)(it, msg, it.opts.strictTypes);
  }
  class KeywordCxt {
    constructor(it, def, keyword2) {
      (0, keyword_1.validateKeywordUsage)(it, def, keyword2);
      this.gen = it.gen;
      this.allErrors = it.allErrors;
      this.keyword = keyword2;
      this.data = it.data;
      this.schema = it.schema[keyword2];
      this.$data = def.$data && it.opts.$data && this.schema && this.schema.$data;
      this.schemaValue = (0, util_1.schemaRefOrVal)(it, this.schema, keyword2, this.$data);
      this.schemaType = def.schemaType;
      this.parentSchema = it.schema;
      this.params = {};
      this.it = it;
      this.def = def;
      if (this.$data) {
        this.schemaCode = it.gen.const("vSchema", getData(this.$data, it));
      } else {
        this.schemaCode = this.schemaValue;
        if (!(0, keyword_1.validSchemaType)(this.schema, def.schemaType, def.allowUndefined)) {
          throw new Error(`${keyword2} value must be ${JSON.stringify(def.schemaType)}`);
        }
      }
      if ("code" in def ? def.trackErrors : def.errors !== false) {
        this.errsCount = it.gen.const("_errs", names_1.default.errors);
      }
    }
    result(condition, successAction, failAction) {
      this.failResult((0, codegen_1.not)(condition), successAction, failAction);
    }
    failResult(condition, successAction, failAction) {
      this.gen.if(condition);
      if (failAction)
        failAction();
      else
        this.error();
      if (successAction) {
        this.gen.else();
        successAction();
        if (this.allErrors)
          this.gen.endIf();
      } else {
        if (this.allErrors)
          this.gen.endIf();
        else
          this.gen.else();
      }
    }
    pass(condition, failAction) {
      this.failResult((0, codegen_1.not)(condition), void 0, failAction);
    }
    fail(condition) {
      if (condition === void 0) {
        this.error();
        if (!this.allErrors)
          this.gen.if(false);
        return;
      }
      this.gen.if(condition);
      this.error();
      if (this.allErrors)
        this.gen.endIf();
      else
        this.gen.else();
    }
    fail$data(condition) {
      if (!this.$data)
        return this.fail(condition);
      const { schemaCode } = this;
      this.fail((0, codegen_1._)`${schemaCode} !== undefined && (${(0, codegen_1.or)(this.invalid$data(), condition)})`);
    }
    error(append, errorParams, errorPaths) {
      if (errorParams) {
        this.setParams(errorParams);
        this._error(append, errorPaths);
        this.setParams({});
        return;
      }
      this._error(append, errorPaths);
    }
    _error(append, errorPaths) {
      (append ? errors_1.reportExtraError : errors_1.reportError)(this, this.def.error, errorPaths);
    }
    $dataError() {
      (0, errors_1.reportError)(this, this.def.$dataError || errors_1.keyword$DataError);
    }
    reset() {
      if (this.errsCount === void 0)
        throw new Error('add "trackErrors" to keyword definition');
      (0, errors_1.resetErrorsCount)(this.gen, this.errsCount);
    }
    ok(cond) {
      if (!this.allErrors)
        this.gen.if(cond);
    }
    setParams(obj2, assign) {
      if (assign)
        Object.assign(this.params, obj2);
      else
        this.params = obj2;
    }
    block$data(valid, codeBlock, $dataValid = codegen_1.nil) {
      this.gen.block(() => {
        this.check$data(valid, $dataValid);
        codeBlock();
      });
    }
    check$data(valid = codegen_1.nil, $dataValid = codegen_1.nil) {
      if (!this.$data)
        return;
      const { gen, schemaCode, schemaType, def } = this;
      gen.if((0, codegen_1.or)((0, codegen_1._)`${schemaCode} === undefined`, $dataValid));
      if (valid !== codegen_1.nil)
        gen.assign(valid, true);
      if (schemaType.length || def.validateSchema) {
        gen.elseIf(this.invalid$data());
        this.$dataError();
        if (valid !== codegen_1.nil)
          gen.assign(valid, false);
      }
      gen.else();
    }
    invalid$data() {
      const { gen, schemaCode, schemaType, def, it } = this;
      return (0, codegen_1.or)(wrong$DataType(), invalid$DataSchema());
      function wrong$DataType() {
        if (schemaType.length) {
          if (!(schemaCode instanceof codegen_1.Name))
            throw new Error("ajv implementation error");
          const st = Array.isArray(schemaType) ? schemaType : [schemaType];
          return (0, codegen_1._)`${(0, dataType_2.checkDataTypes)(st, schemaCode, it.opts.strictNumbers, dataType_2.DataType.Wrong)}`;
        }
        return codegen_1.nil;
      }
      function invalid$DataSchema() {
        if (def.validateSchema) {
          const validateSchemaRef = gen.scopeValue("validate$data", { ref: def.validateSchema });
          return (0, codegen_1._)`!${validateSchemaRef}(${schemaCode})`;
        }
        return codegen_1.nil;
      }
    }
    subschema(appl, valid) {
      const subschema2 = (0, subschema_1.getSubschema)(this.it, appl);
      (0, subschema_1.extendSubschemaData)(subschema2, this.it, appl);
      (0, subschema_1.extendSubschemaMode)(subschema2, appl);
      const nextContext = { ...this.it, ...subschema2, items: void 0, props: void 0 };
      subschemaCode(nextContext, valid);
      return nextContext;
    }
    mergeEvaluated(schemaCxt, toName) {
      const { it, gen } = this;
      if (!it.opts.unevaluated)
        return;
      if (it.props !== true && schemaCxt.props !== void 0) {
        it.props = util_1.mergeEvaluated.props(gen, schemaCxt.props, it.props, toName);
      }
      if (it.items !== true && schemaCxt.items !== void 0) {
        it.items = util_1.mergeEvaluated.items(gen, schemaCxt.items, it.items, toName);
      }
    }
    mergeValidEvaluated(schemaCxt, valid) {
      const { it, gen } = this;
      if (it.opts.unevaluated && (it.props !== true || it.items !== true)) {
        gen.if(valid, () => this.mergeEvaluated(schemaCxt, codegen_1.Name));
        return true;
      }
    }
  }
  validate.KeywordCxt = KeywordCxt;
  function keywordCode(it, keyword2, def, ruleType) {
    const cxt = new KeywordCxt(it, def, keyword2);
    if ("code" in def) {
      def.code(cxt, ruleType);
    } else if (cxt.$data && def.validate) {
      (0, keyword_1.funcKeywordCode)(cxt, def);
    } else if ("macro" in def) {
      (0, keyword_1.macroKeywordCode)(cxt, def);
    } else if (def.compile || def.validate) {
      (0, keyword_1.funcKeywordCode)(cxt, def);
    }
  }
  const JSON_POINTER = /^\/(?:[^~]|~0|~1)*$/;
  const RELATIVE_JSON_POINTER = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
  function getData($data, { dataLevel, dataNames, dataPathArr }) {
    let jsonPointer;
    let data;
    if ($data === "")
      return names_1.default.rootData;
    if ($data[0] === "/") {
      if (!JSON_POINTER.test($data))
        throw new Error(`Invalid JSON-pointer: ${$data}`);
      jsonPointer = $data;
      data = names_1.default.rootData;
    } else {
      const matches = RELATIVE_JSON_POINTER.exec($data);
      if (!matches)
        throw new Error(`Invalid JSON-pointer: ${$data}`);
      const up = +matches[1];
      jsonPointer = matches[2];
      if (jsonPointer === "#") {
        if (up >= dataLevel)
          throw new Error(errorMsg("property/index", up));
        return dataPathArr[dataLevel - up];
      }
      if (up > dataLevel)
        throw new Error(errorMsg("data", up));
      data = dataNames[dataLevel - up];
      if (!jsonPointer)
        return data;
    }
    let expr = data;
    const segments = jsonPointer.split("/");
    for (const segment of segments) {
      if (segment) {
        data = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)((0, util_1.unescapeJsonPointer)(segment))}`;
        expr = (0, codegen_1._)`${expr} && ${data}`;
      }
    }
    return expr;
    function errorMsg(pointerType, up) {
      return `Cannot access ${pointerType} ${up} levels up, current level is ${dataLevel}`;
    }
  }
  validate.getData = getData;
  return validate;
}
var validation_error = {};
var hasRequiredValidation_error;
function requireValidation_error() {
  if (hasRequiredValidation_error) return validation_error;
  hasRequiredValidation_error = 1;
  Object.defineProperty(validation_error, "__esModule", { value: true });
  class ValidationError extends Error {
    constructor(errors2) {
      super("validation failed");
      this.errors = errors2;
      this.ajv = this.validation = true;
    }
  }
  validation_error.default = ValidationError;
  return validation_error;
}
var ref_error = {};
var hasRequiredRef_error;
function requireRef_error() {
  if (hasRequiredRef_error) return ref_error;
  hasRequiredRef_error = 1;
  Object.defineProperty(ref_error, "__esModule", { value: true });
  const resolve_1 = /* @__PURE__ */ requireResolve();
  class MissingRefError extends Error {
    constructor(resolver, baseId, ref2, msg) {
      super(msg || `can't resolve reference ${ref2} from id ${baseId}`);
      this.missingRef = (0, resolve_1.resolveUrl)(resolver, baseId, ref2);
      this.missingSchema = (0, resolve_1.normalizeId)((0, resolve_1.getFullPath)(resolver, this.missingRef));
    }
  }
  ref_error.default = MissingRefError;
  return ref_error;
}
var compile = {};
var hasRequiredCompile;
function requireCompile() {
  if (hasRequiredCompile) return compile;
  hasRequiredCompile = 1;
  Object.defineProperty(compile, "__esModule", { value: true });
  compile.resolveSchema = compile.getCompilingSchema = compile.resolveRef = compile.compileSchema = compile.SchemaEnv = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const validation_error_1 = /* @__PURE__ */ requireValidation_error();
  const names_1 = /* @__PURE__ */ requireNames();
  const resolve_1 = /* @__PURE__ */ requireResolve();
  const util_1 = /* @__PURE__ */ requireUtil();
  const validate_1 = /* @__PURE__ */ requireValidate();
  class SchemaEnv {
    constructor(env) {
      var _a;
      this.refs = {};
      this.dynamicAnchors = {};
      let schema;
      if (typeof env.schema == "object")
        schema = env.schema;
      this.schema = env.schema;
      this.schemaId = env.schemaId;
      this.root = env.root || this;
      this.baseId = (_a = env.baseId) !== null && _a !== void 0 ? _a : (0, resolve_1.normalizeId)(schema === null || schema === void 0 ? void 0 : schema[env.schemaId || "$id"]);
      this.schemaPath = env.schemaPath;
      this.localRefs = env.localRefs;
      this.meta = env.meta;
      this.$async = schema === null || schema === void 0 ? void 0 : schema.$async;
      this.refs = {};
    }
  }
  compile.SchemaEnv = SchemaEnv;
  function compileSchema(sch) {
    const _sch = getCompilingSchema.call(this, sch);
    if (_sch)
      return _sch;
    const rootId = (0, resolve_1.getFullPath)(this.opts.uriResolver, sch.root.baseId);
    const { es5, lines } = this.opts.code;
    const { ownProperties } = this.opts;
    const gen = new codegen_1.CodeGen(this.scope, { es5, lines, ownProperties });
    let _ValidationError;
    if (sch.$async) {
      _ValidationError = gen.scopeValue("Error", {
        ref: validation_error_1.default,
        code: (0, codegen_1._)`require("ajv/dist/runtime/validation_error").default`
      });
    }
    const validateName = gen.scopeName("validate");
    sch.validateName = validateName;
    const schemaCxt = {
      gen,
      allErrors: this.opts.allErrors,
      data: names_1.default.data,
      parentData: names_1.default.parentData,
      parentDataProperty: names_1.default.parentDataProperty,
      dataNames: [names_1.default.data],
      dataPathArr: [codegen_1.nil],
      // TODO can its length be used as dataLevel if nil is removed?
      dataLevel: 0,
      dataTypes: [],
      definedProperties: /* @__PURE__ */ new Set(),
      topSchemaRef: gen.scopeValue("schema", this.opts.code.source === true ? { ref: sch.schema, code: (0, codegen_1.stringify)(sch.schema) } : { ref: sch.schema }),
      validateName,
      ValidationError: _ValidationError,
      schema: sch.schema,
      schemaEnv: sch,
      rootId,
      baseId: sch.baseId || rootId,
      schemaPath: codegen_1.nil,
      errSchemaPath: sch.schemaPath || (this.opts.jtd ? "" : "#"),
      errorPath: (0, codegen_1._)`""`,
      opts: this.opts,
      self: this
    };
    let sourceCode;
    try {
      this._compilations.add(sch);
      (0, validate_1.validateFunctionCode)(schemaCxt);
      gen.optimize(this.opts.code.optimize);
      const validateCode = gen.toString();
      sourceCode = `${gen.scopeRefs(names_1.default.scope)}return ${validateCode}`;
      if (this.opts.code.process)
        sourceCode = this.opts.code.process(sourceCode, sch);
      const makeValidate = new Function(`${names_1.default.self}`, `${names_1.default.scope}`, sourceCode);
      const validate2 = makeValidate(this, this.scope.get());
      this.scope.value(validateName, { ref: validate2 });
      validate2.errors = null;
      validate2.schema = sch.schema;
      validate2.schemaEnv = sch;
      if (sch.$async)
        validate2.$async = true;
      if (this.opts.code.source === true) {
        validate2.source = { validateName, validateCode, scopeValues: gen._values };
      }
      if (this.opts.unevaluated) {
        const { props, items: items2 } = schemaCxt;
        validate2.evaluated = {
          props: props instanceof codegen_1.Name ? void 0 : props,
          items: items2 instanceof codegen_1.Name ? void 0 : items2,
          dynamicProps: props instanceof codegen_1.Name,
          dynamicItems: items2 instanceof codegen_1.Name
        };
        if (validate2.source)
          validate2.source.evaluated = (0, codegen_1.stringify)(validate2.evaluated);
      }
      sch.validate = validate2;
      return sch;
    } catch (e) {
      delete sch.validate;
      delete sch.validateName;
      if (sourceCode)
        this.logger.error("Error compiling schema, function code:", sourceCode);
      throw e;
    } finally {
      this._compilations.delete(sch);
    }
  }
  compile.compileSchema = compileSchema;
  function resolveRef(root, baseId, ref2) {
    var _a;
    ref2 = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, ref2);
    const schOrFunc = root.refs[ref2];
    if (schOrFunc)
      return schOrFunc;
    let _sch = resolve2.call(this, root, ref2);
    if (_sch === void 0) {
      const schema = (_a = root.localRefs) === null || _a === void 0 ? void 0 : _a[ref2];
      const { schemaId } = this.opts;
      if (schema)
        _sch = new SchemaEnv({ schema, schemaId, root, baseId });
    }
    if (_sch === void 0)
      return;
    return root.refs[ref2] = inlineOrCompile.call(this, _sch);
  }
  compile.resolveRef = resolveRef;
  function inlineOrCompile(sch) {
    if ((0, resolve_1.inlineRef)(sch.schema, this.opts.inlineRefs))
      return sch.schema;
    return sch.validate ? sch : compileSchema.call(this, sch);
  }
  function getCompilingSchema(schEnv) {
    for (const sch of this._compilations) {
      if (sameSchemaEnv(sch, schEnv))
        return sch;
    }
  }
  compile.getCompilingSchema = getCompilingSchema;
  function sameSchemaEnv(s1, s2) {
    return s1.schema === s2.schema && s1.root === s2.root && s1.baseId === s2.baseId;
  }
  function resolve2(root, ref2) {
    let sch;
    while (typeof (sch = this.refs[ref2]) == "string")
      ref2 = sch;
    return sch || this.schemas[ref2] || resolveSchema.call(this, root, ref2);
  }
  function resolveSchema(root, ref2) {
    const p = this.opts.uriResolver.parse(ref2);
    const refPath = (0, resolve_1._getFullPath)(this.opts.uriResolver, p);
    let baseId = (0, resolve_1.getFullPath)(this.opts.uriResolver, root.baseId, void 0);
    if (Object.keys(root.schema).length > 0 && refPath === baseId) {
      return getJsonPointer.call(this, p, root);
    }
    const id2 = (0, resolve_1.normalizeId)(refPath);
    const schOrRef = this.refs[id2] || this.schemas[id2];
    if (typeof schOrRef == "string") {
      const sch = resolveSchema.call(this, root, schOrRef);
      if (typeof (sch === null || sch === void 0 ? void 0 : sch.schema) !== "object")
        return;
      return getJsonPointer.call(this, p, sch);
    }
    if (typeof (schOrRef === null || schOrRef === void 0 ? void 0 : schOrRef.schema) !== "object")
      return;
    if (!schOrRef.validate)
      compileSchema.call(this, schOrRef);
    if (id2 === (0, resolve_1.normalizeId)(ref2)) {
      const { schema } = schOrRef;
      const { schemaId } = this.opts;
      const schId = schema[schemaId];
      if (schId)
        baseId = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, schId);
      return new SchemaEnv({ schema, schemaId, root, baseId });
    }
    return getJsonPointer.call(this, p, schOrRef);
  }
  compile.resolveSchema = resolveSchema;
  const PREVENT_SCOPE_CHANGE = /* @__PURE__ */ new Set([
    "properties",
    "patternProperties",
    "enum",
    "dependencies",
    "definitions"
  ]);
  function getJsonPointer(parsedRef, { baseId, schema, root }) {
    var _a;
    if (((_a = parsedRef.fragment) === null || _a === void 0 ? void 0 : _a[0]) !== "/")
      return;
    for (const part of parsedRef.fragment.slice(1).split("/")) {
      if (typeof schema === "boolean")
        return;
      const partSchema = schema[(0, util_1.unescapeFragment)(part)];
      if (partSchema === void 0)
        return;
      schema = partSchema;
      const schId = typeof schema === "object" && schema[this.opts.schemaId];
      if (!PREVENT_SCOPE_CHANGE.has(part) && schId) {
        baseId = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, schId);
      }
    }
    let env;
    if (typeof schema != "boolean" && schema.$ref && !(0, util_1.schemaHasRulesButRef)(schema, this.RULES)) {
      const $ref = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, schema.$ref);
      env = resolveSchema.call(this, root, $ref);
    }
    const { schemaId } = this.opts;
    env = env || new SchemaEnv({ schema, schemaId, root, baseId });
    if (env.schema !== env.root.schema)
      return env;
    return void 0;
  }
  return compile;
}
const $id$f = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#";
const description$4 = "Meta-schema for $data reference (JSON AnySchema extension proposal)";
const type$f = "object";
const required$7 = ["$data"];
const properties$g = { "$data": { "type": "string", "anyOf": [{ "format": "relative-json-pointer" }, { "format": "json-pointer" }] } };
const additionalProperties$7 = false;
const require$$9 = {
  $id: $id$f,
  description: description$4,
  type: type$f,
  required: required$7,
  properties: properties$g,
  additionalProperties: additionalProperties$7
};
var uri = {};
var fastUri = { exports: {} };
var utils;
var hasRequiredUtils;
function requireUtils() {
  if (hasRequiredUtils) return utils;
  hasRequiredUtils = 1;
  const isUUID = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu);
  const isIPv4 = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u);
  const isPort = RegExp.prototype.test.bind(/^\d*$/u);
  const isHexPair = RegExp.prototype.test.bind(/^[\da-f]{2}$/iu);
  const isUnreserved = RegExp.prototype.test.bind(/^[\da-z\-._~]$/iu);
  const isPathCharacter = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:@/]$/u);
  const isQueryFragmentCharacter = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:@/?]$/u);
  const isUserinfoCharacter = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:]$/u);
  const BYTE_HEX = new Array(256);
  {
    const HEX_DIGITS = "0123456789ABCDEF";
    for (let i = 0; i < 256; i++) {
      BYTE_HEX[i] = "%" + HEX_DIGITS[i >> 4] + HEX_DIGITS[i & 15];
    }
  }
  function percentEncodeNonAscii(cp) {
    if (cp < 2048) {
      return BYTE_HEX[192 | cp >> 6] + BYTE_HEX[128 | cp & 63];
    }
    if (cp < 65536) {
      return BYTE_HEX[224 | cp >> 12] + BYTE_HEX[128 | cp >> 6 & 63] + BYTE_HEX[128 | cp & 63];
    }
    return BYTE_HEX[240 | cp >> 18] + BYTE_HEX[128 | cp >> 12 & 63] + BYTE_HEX[128 | cp >> 6 & 63] + BYTE_HEX[128 | cp & 63];
  }
  function stringArrayToHexStripped(input) {
    let acc = "";
    let code2 = 0;
    let i = 0;
    for (i = 0; i < input.length; i++) {
      code2 = input[i].charCodeAt(0);
      if (code2 === 48) {
        continue;
      }
      if (!(code2 >= 48 && code2 <= 57 || code2 >= 65 && code2 <= 70 || code2 >= 97 && code2 <= 102)) {
        return "";
      }
      acc += input[i];
      break;
    }
    for (i += 1; i < input.length; i++) {
      code2 = input[i].charCodeAt(0);
      if (!(code2 >= 48 && code2 <= 57 || code2 >= 65 && code2 <= 70 || code2 >= 97 && code2 <= 102)) {
        return "";
      }
      acc += input[i];
    }
    return acc;
  }
  const isHextet = RegExp.prototype.test.bind(/^[\dA-Fa-f]{1,4}$/);
  const isIPvFuture = RegExp.prototype.test.bind(/^[vV][\dA-Fa-f]+\.[A-Za-z\d\-._~!$&'()*+,;=:]+$/);
  const isZoneCharacter = RegExp.prototype.test.bind(/^[A-Za-z\d\-._~]$/);
  const nonSimpleDomain = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
  function isZoneIdentifier(zone) {
    if (zone.length === 0) return false;
    for (let i = 0; i < zone.length; i++) {
      if (isZoneCharacter(zone[i])) continue;
      if (zone[i] === "%" && i + 2 < zone.length && isHexPair(zone.slice(i + 1, i + 3))) {
        i += 2;
        continue;
      }
      return false;
    }
    return true;
  }
  function compressIPv6ZeroRun(hextets) {
    let bestStart = -1;
    let bestLength = 0;
    let runStart = -1;
    let runLength = 0;
    for (let i = 0; i < hextets.length; i++) {
      if (hextets[i] === "0") {
        if (runStart === -1) runStart = i;
        runLength++;
        if (runLength > bestLength) {
          bestLength = runLength;
          bestStart = runStart;
        }
      } else {
        runStart = -1;
        runLength = 0;
      }
    }
    if (bestLength < 2) return hextets.join(":");
    const head = hextets.slice(0, bestStart).join(":");
    const tail = hextets.slice(bestStart + bestLength).join(":");
    return head + "::" + tail;
  }
  function normalizeIPv6Address(input) {
    const compression = input.indexOf("::");
    if (compression !== -1 && input.indexOf("::", compression + 1) !== -1) return void 0;
    const left = compression === -1 ? input.split(":") : input.slice(0, compression).split(":");
    const right = compression === -1 ? [] : input.slice(compression + 2).split(":");
    if (compression !== -1) {
      if (left.length === 1 && left[0] === "") left.length = 0;
      if (right.length === 1 && right[0] === "") right.length = 0;
    }
    const parts = left.concat(right);
    let hextetCount = 0;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part === "") return void 0;
      if (part.indexOf(".") !== -1) {
        if (i !== parts.length - 1 || compression !== -1 && right.length === 0 || !isIPv4(part)) return void 0;
        hextetCount += 2;
        continue;
      }
      if (!isHextet(part)) return void 0;
      parts[i] = parseInt(part, 16).toString(16);
      hextetCount++;
    }
    if (compression === -1) {
      if (hextetCount !== 8) return void 0;
      return compressIPv6ZeroRun(parts);
    }
    if (hextetCount >= 8) return void 0;
    const expanded = parts.slice(0, left.length);
    for (let i = hextetCount; i < 8; i++) expanded.push("0");
    for (let i = left.length; i < parts.length; i++) expanded.push(parts[i]);
    return compressIPv6ZeroRun(expanded);
  }
  function normalizeIPv6(host) {
    const bracketed = host[0] === "[" && host[host.length - 1] === "]";
    const hasBracket = host[0] === "[" || host[host.length - 1] === "]";
    if (hasBracket && !bracketed) return { host, isIPV6: false, error: true };
    let input = bracketed ? host.slice(1, -1) : host;
    if (bracketed && isIPvFuture(input)) {
      input = input.toLowerCase();
      return { host: `[${input}]`, escapedHost: input, isIPV6: false, isIPVFuture: true };
    }
    if (findToken(input, ":") < 2) {
      return { host, isIPV6: false, error: bracketed };
    }
    let zoneIdentifier = "";
    const zoneSeparator = input.indexOf("%");
    if (zoneSeparator !== -1) {
      const separatorLength = input.slice(zoneSeparator, zoneSeparator + 3).toLowerCase() === "%25" ? 3 : 1;
      zoneIdentifier = input.slice(zoneSeparator + separatorLength);
      if (!isZoneIdentifier(zoneIdentifier)) return { host, isIPV6: false, error: true };
      input = input.slice(0, zoneSeparator);
    }
    const address = normalizeIPv6Address(input);
    if (address === void 0) return { host, isIPV6: false, error: true };
    return {
      host: address + (zoneIdentifier ? "%" + zoneIdentifier : ""),
      escapedHost: address + (zoneIdentifier ? "%25" + zoneIdentifier : ""),
      isIPV6: true
    };
  }
  function findToken(str, token) {
    let ind = 0;
    for (let i = 0; i < str.length; i++) {
      if (str[i] === token) ind++;
    }
    return ind;
  }
  function removeDotSegments(path) {
    let input = path;
    const output = [];
    let nextSlash = -1;
    let len = 0;
    while (len = input.length) {
      if (len === 1) {
        if (input === ".") {
          break;
        } else if (input === "/") {
          output.push("/");
          break;
        } else {
          output.push(input);
          break;
        }
      } else if (len === 2) {
        if (input[0] === ".") {
          if (input[1] === ".") {
            break;
          } else if (input[1] === "/") {
            input = input.slice(2);
            continue;
          }
        } else if (input[0] === "/") {
          if (input[1] === "." || input[1] === "/") {
            output.push("/");
            break;
          }
        }
      } else if (len === 3) {
        if (input === "/..") {
          if (output.length !== 0) {
            output.pop();
          }
          output.push("/");
          break;
        }
      }
      if (input[0] === ".") {
        if (input[1] === ".") {
          if (input[2] === "/") {
            input = input.slice(3);
            continue;
          }
        } else if (input[1] === "/") {
          input = input.slice(2);
          continue;
        }
      } else if (input[0] === "/") {
        if (input[1] === ".") {
          if (input[2] === "/") {
            input = input.slice(2);
            continue;
          } else if (input[2] === ".") {
            if (input[3] === "/") {
              input = input.slice(3);
              if (output.length !== 0) {
                output.pop();
              }
              continue;
            }
          }
        }
      }
      if ((nextSlash = input.indexOf("/", 1)) === -1) {
        output.push(input);
        break;
      } else {
        output.push(input.slice(0, nextSlash));
        input = input.slice(nextSlash);
      }
    }
    return output.join("");
  }
  function removeDotSegmentsRelative(path) {
    if (path === "" || path[0] === "/") {
      return removeDotSegments(path);
    }
    const segments = path.split("/");
    const last = segments.length - 1;
    const output = [];
    let trailingDirectory = false;
    for (let i = 0; i <= last; i++) {
      const segment = segments[i];
      if (segment === "." || segment === "..") {
        if (segment === "..") {
          if (output.length !== 0 && output[output.length - 1] !== "..") {
            output.pop();
          } else {
            output.push("..");
          }
        }
        trailingDirectory = i === last;
      } else {
        output.push(segment);
      }
    }
    if (trailingDirectory && output[output.length - 1] !== "..") {
      output.push("");
    }
    if (output.length === 0 || output[0] === "" || output[0].includes(":")) {
      output.unshift(".");
    }
    return output.join("/");
  }
  const HOST_DELIMS = { "@": "%40", "/": "%2F", "?": "%3F", "#": "%23", ":": "%3A" };
  const HOST_DELIM_RE = /[@/?#:]/g;
  const HOST_DELIM_NO_COLON_RE = /[@/?#]/g;
  function reescapeHostDelimiters(host, isIP) {
    const re = isIP ? HOST_DELIM_NO_COLON_RE : HOST_DELIM_RE;
    re.lastIndex = 0;
    return host.replace(re, (ch) => HOST_DELIMS[ch]);
  }
  function normalizePercentEncoding(input, decodeUnreserved = false) {
    if (input.indexOf("%") === -1) {
      return input;
    }
    let output = "";
    for (let i = 0; i < input.length; i++) {
      if (input[i] === "%" && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3);
        if (isHexPair(hex)) {
          const normalizedHex = hex.toUpperCase();
          const decoded = String.fromCharCode(parseInt(normalizedHex, 16));
          if (decodeUnreserved && isUnreserved(decoded)) {
            output += decoded;
          } else {
            output += "%" + normalizedHex;
          }
          i += 2;
          continue;
        }
      }
      output += input[i];
    }
    return output;
  }
  function normalizePathEncoding(input) {
    let output = "";
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === "%" && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3);
        if (isHexPair(hex)) {
          const normalizedHex = hex.toUpperCase();
          const decoded = String.fromCharCode(parseInt(normalizedHex, 16));
          if (decoded !== "." && isUnreserved(decoded)) {
            output += decoded;
          } else {
            output += "%" + normalizedHex;
          }
          i += 2;
          continue;
        }
      }
      if (isPathCharacter(ch)) {
        output += ch;
      } else {
        const code2 = input.charCodeAt(i);
        if (code2 < 128) {
          output += isEscapeSafe(code2) ? ch : BYTE_HEX[code2];
        } else if (code2 < 55296 || code2 > 57343) {
          output += percentEncodeNonAscii(code2);
        } else if (code2 <= 56319 && i + 1 < input.length) {
          const low = input.charCodeAt(i + 1);
          if (low >= 56320 && low <= 57343) {
            output += percentEncodeNonAscii(65536 + (code2 - 55296 << 10) + (low - 56320));
            i++;
          } else {
            output += percentEncodeNonAscii(65533);
          }
        } else {
          output += percentEncodeNonAscii(65533);
        }
      }
    }
    return output;
  }
  function serializePathEncoding(input, pathNoScheme = false) {
    let output = "";
    let firstSegment = pathNoScheme && input[0] !== "/";
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === "%" && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3);
        if (isHexPair(hex)) {
          output += "%" + hex.toUpperCase();
          i += 2;
          continue;
        }
      }
      if (ch === "/") {
        firstSegment = false;
      }
      if (isPathCharacter(ch) && (ch !== ":" || !firstSegment)) {
        output += ch;
      } else {
        const code2 = input.charCodeAt(i);
        if (code2 < 128) {
          output += BYTE_HEX[code2];
        } else if (code2 < 55296 || code2 > 57343) {
          output += percentEncodeNonAscii(code2);
        } else if (code2 <= 56319 && i + 1 < input.length) {
          const low = input.charCodeAt(i + 1);
          if (low >= 56320 && low <= 57343) {
            output += percentEncodeNonAscii(65536 + (code2 - 55296 << 10) + (low - 56320));
            i++;
          } else {
            output += percentEncodeNonAscii(65533);
          }
        } else {
          output += percentEncodeNonAscii(65533);
        }
      }
    }
    return output;
  }
  function encodeComponent(input, isAllowed) {
    let output = "";
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === "%" && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3);
        if (isHexPair(hex)) {
          output += "%" + hex.toUpperCase();
          i += 2;
          continue;
        }
      }
      if (isAllowed(ch)) {
        output += ch;
      } else {
        const code2 = input.charCodeAt(i);
        if (code2 < 128) {
          output += BYTE_HEX[code2];
        } else if (code2 < 55296 || code2 > 57343) {
          output += percentEncodeNonAscii(code2);
        } else if (code2 <= 56319 && i + 1 < input.length) {
          const low = input.charCodeAt(i + 1);
          if (low >= 56320 && low <= 57343) {
            output += percentEncodeNonAscii(65536 + (code2 - 55296 << 10) + (low - 56320));
            i++;
          } else {
            output += percentEncodeNonAscii(65533);
          }
        } else {
          output += percentEncodeNonAscii(65533);
        }
      }
    }
    return output;
  }
  function encodeUserinfo(input) {
    return encodeComponent(input, isUserinfoCharacter);
  }
  function encodeQuery(input) {
    return encodeComponent(input, isQueryFragmentCharacter);
  }
  function encodeFragment(input) {
    return encodeComponent(input, isQueryFragmentCharacter);
  }
  function isEscapeSafe(cp) {
    return cp >= 48 && cp <= 57 || cp >= 65 && cp <= 90 || cp >= 97 && cp <= 122 || cp === 42 || cp === 43 || cp === 45 || cp === 46 || cp === 47 || cp === 64 || cp === 95;
  }
  function normalizeQueryFragmentEncoding(input) {
    let output = "";
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === "%" && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3);
        if (isHexPair(hex)) {
          const normalizedHex = hex.toUpperCase();
          const decoded = String.fromCharCode(parseInt(normalizedHex, 16));
          if (isUnreserved(decoded)) {
            output += decoded;
          } else {
            output += "%" + normalizedHex;
          }
          i += 2;
          continue;
        }
      }
      if (isQueryFragmentCharacter(ch)) {
        output += ch;
      } else {
        const code2 = input.charCodeAt(i);
        if (code2 < 128) {
          output += isEscapeSafe(code2) ? ch : BYTE_HEX[code2];
        } else if (code2 < 55296 || code2 > 57343) {
          output += percentEncodeNonAscii(code2);
        } else if (code2 <= 56319 && i + 1 < input.length) {
          const low = input.charCodeAt(i + 1);
          if (low >= 56320 && low <= 57343) {
            output += percentEncodeNonAscii(65536 + (code2 - 55296 << 10) + (low - 56320));
            i++;
          } else {
            output += percentEncodeNonAscii(65533);
          }
        } else {
          output += percentEncodeNonAscii(65533);
        }
      }
    }
    return output;
  }
  function escapePreservingEscapes(input) {
    let output = "";
    for (let i = 0; i < input.length; i++) {
      if (input[i] === "%" && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3);
        if (isHexPair(hex)) {
          output += "%" + hex.toUpperCase();
          i += 2;
          continue;
        }
      }
      output += escape(input[i]);
    }
    return output;
  }
  function recomposeAuthority(component) {
    const uriTokens = [];
    if (component.userinfo !== void 0) {
      uriTokens.push(encodeUserinfo(component.userinfo));
      uriTokens.push("@");
    }
    if (component.host !== void 0) {
      let host = component.host;
      if (!isIPv4(host)) {
        let ipV6res = normalizeIPv6(host);
        if (ipV6res.isIPV6 !== true && ipV6res.isIPVFuture !== true) {
          host = normalizePercentEncoding(host, true);
          ipV6res = normalizeIPv6(host);
        }
        if (ipV6res.isIPV6 === true || ipV6res.isIPVFuture === true) {
          host = `[${ipV6res.escapedHost}]`;
        } else {
          host = reescapeHostDelimiters(host, false);
        }
      }
      uriTokens.push(host);
    }
    if (typeof component.port === "number" || typeof component.port === "string") {
      const port = String(component.port);
      if (!isPort(port)) {
        throw new TypeError("URI port is malformed.");
      }
      uriTokens.push(":");
      uriTokens.push(port);
    }
    return uriTokens.length ? uriTokens.join("") : void 0;
  }
  utils = {
    nonSimpleDomain,
    recomposeAuthority,
    reescapeHostDelimiters,
    normalizePercentEncoding,
    normalizePathEncoding,
    serializePathEncoding,
    normalizeQueryFragmentEncoding,
    encodeUserinfo,
    encodeQuery,
    encodeFragment,
    escapePreservingEscapes,
    removeDotSegments,
    removeDotSegmentsRelative,
    isIPv4,
    isUUID,
    normalizeIPv6,
    stringArrayToHexStripped
  };
  return utils;
}
var schemes;
var hasRequiredSchemes;
function requireSchemes() {
  if (hasRequiredSchemes) return schemes;
  hasRequiredSchemes = 1;
  const { isUUID } = requireUtils();
  const URN_REG = /^([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-./:;=@]|%[\da-f]{2})+)$/iu;
  const supportedSchemeNames = (
    /** @type {const} */
    [
      "http",
      "https",
      "ws",
      "wss",
      "urn",
      "urn:uuid"
    ]
  );
  function isValidSchemeName(name) {
    return supportedSchemeNames.indexOf(
      /** @type {*} */
      name
    ) !== -1;
  }
  function wsIsSecure(wsComponent) {
    if (wsComponent.secure === true) {
      return true;
    } else if (wsComponent.secure === false) {
      return false;
    } else if (wsComponent.scheme) {
      return wsComponent.scheme.length === 3 && (wsComponent.scheme[0] === "w" || wsComponent.scheme[0] === "W") && (wsComponent.scheme[1] === "s" || wsComponent.scheme[1] === "S") && (wsComponent.scheme[2] === "s" || wsComponent.scheme[2] === "S");
    } else {
      return false;
    }
  }
  function httpParse(component) {
    if (!component.host) {
      component.error = component.error || "HTTP URIs must have a host.";
    }
    return component;
  }
  function httpSerialize(component) {
    const secure = String(component.scheme).toLowerCase() === "https";
    if (component.port === (secure ? 443 : 80) || component.port === "") {
      component.port = void 0;
    }
    if (!component.path) {
      component.path = "/";
    }
    return component;
  }
  function wsParse(wsComponent) {
    wsComponent.secure = wsIsSecure(wsComponent);
    wsComponent.resourceName = (wsComponent.path || "/") + (wsComponent.query ? "?" + wsComponent.query : "");
    wsComponent.path = void 0;
    wsComponent.query = void 0;
    return wsComponent;
  }
  function wsSerialize(wsComponent) {
    if (wsComponent.port === (wsIsSecure(wsComponent) ? 443 : 80) || wsComponent.port === "") {
      wsComponent.port = void 0;
    }
    if (typeof wsComponent.secure === "boolean") {
      wsComponent.scheme = wsComponent.secure ? "wss" : "ws";
      wsComponent.secure = void 0;
    }
    if (wsComponent.resourceName) {
      const queryIndex = wsComponent.resourceName.indexOf("?");
      const path = queryIndex === -1 ? wsComponent.resourceName : wsComponent.resourceName.slice(0, queryIndex);
      wsComponent.path = path && path !== "/" ? path : void 0;
      wsComponent.query = queryIndex === -1 ? void 0 : wsComponent.resourceName.slice(queryIndex + 1);
      wsComponent.resourceName = void 0;
    }
    wsComponent.fragment = void 0;
    return wsComponent;
  }
  function urnParse(urnComponent, options) {
    if (!urnComponent.path) {
      urnComponent.error = "URN can not be parsed";
      return urnComponent;
    }
    const matches = urnComponent.path.match(URN_REG);
    if (matches && matches[0] === urnComponent.path) {
      const scheme = options.scheme || urnComponent.scheme || "urn";
      urnComponent.nid = matches[1].toLowerCase();
      urnComponent.nss = matches[2];
      const urnScheme = `${scheme}:${options.nid || urnComponent.nid}`;
      const schemeHandler = getSchemeHandler(urnScheme);
      urnComponent.path = void 0;
      if (schemeHandler) {
        urnComponent = schemeHandler.parse(urnComponent, options);
      }
    } else {
      urnComponent.error = urnComponent.error || "URN can not be parsed.";
    }
    return urnComponent;
  }
  function urnSerialize(urnComponent, options) {
    if (urnComponent.nid === void 0) {
      throw new Error("URN without nid cannot be serialized");
    }
    const scheme = options.scheme || urnComponent.scheme || "urn";
    const nid = urnComponent.nid.toLowerCase();
    const urnScheme = `${scheme}:${options.nid || nid}`;
    const schemeHandler = getSchemeHandler(urnScheme);
    if (schemeHandler) {
      urnComponent = schemeHandler.serialize(urnComponent, options);
    }
    const uriComponent = urnComponent;
    const nss = urnComponent.nss;
    uriComponent.path = `${nid || options.nid}:${nss}`;
    options.skipEscape = true;
    return uriComponent;
  }
  function urnuuidParse(urnComponent, options) {
    const uuidComponent = urnComponent;
    uuidComponent.uuid = uuidComponent.nss;
    uuidComponent.nss = void 0;
    if (!options.tolerant && (!uuidComponent.uuid || !isUUID(uuidComponent.uuid))) {
      uuidComponent.error = uuidComponent.error || "UUID is not valid.";
    }
    return uuidComponent;
  }
  function urnuuidSerialize(uuidComponent) {
    const urnComponent = uuidComponent;
    urnComponent.nss = (uuidComponent.uuid || "").toLowerCase();
    return urnComponent;
  }
  const http = (
    /** @type {SchemeHandler} */
    {
      scheme: "http",
      domainHost: true,
      parse: httpParse,
      serialize: httpSerialize
    }
  );
  const https = (
    /** @type {SchemeHandler} */
    {
      scheme: "https",
      domainHost: http.domainHost,
      parse: httpParse,
      serialize: httpSerialize
    }
  );
  const ws = (
    /** @type {SchemeHandler} */
    {
      scheme: "ws",
      domainHost: true,
      parse: wsParse,
      serialize: wsSerialize
    }
  );
  const wss = (
    /** @type {SchemeHandler} */
    {
      scheme: "wss",
      domainHost: ws.domainHost,
      parse: ws.parse,
      serialize: ws.serialize
    }
  );
  const urn = (
    /** @type {SchemeHandler} */
    {
      scheme: "urn",
      parse: urnParse,
      serialize: urnSerialize,
      skipNormalize: true
    }
  );
  const urnuuid = (
    /** @type {SchemeHandler} */
    {
      scheme: "urn:uuid",
      parse: urnuuidParse,
      serialize: urnuuidSerialize,
      skipNormalize: true
    }
  );
  const SCHEMES = (
    /** @type {Record<SchemeName, SchemeHandler>} */
    {
      http,
      https,
      ws,
      wss,
      urn,
      "urn:uuid": urnuuid
    }
  );
  Object.setPrototypeOf(SCHEMES, null);
  function getSchemeHandler(scheme) {
    return scheme && (SCHEMES[
      /** @type {SchemeName} */
      scheme
    ] || SCHEMES[
      /** @type {SchemeName} */
      scheme.toLowerCase()
    ]) || void 0;
  }
  schemes = {
    wsIsSecure,
    SCHEMES,
    isValidSchemeName,
    getSchemeHandler
  };
  return schemes;
}
var hasRequiredFastUri;
function requireFastUri() {
  if (hasRequiredFastUri) return fastUri.exports;
  hasRequiredFastUri = 1;
  const { normalizeIPv6, removeDotSegments, removeDotSegmentsRelative, recomposeAuthority, normalizePercentEncoding, normalizePathEncoding, serializePathEncoding, normalizeQueryFragmentEncoding, encodeQuery, encodeFragment, reescapeHostDelimiters, isIPv4, nonSimpleDomain } = requireUtils();
  const { SCHEMES, getSchemeHandler } = requireSchemes();
  const VALID_SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*$/u;
  const MALFORMED_SCHEME_ERROR = "URI scheme is malformed.";
  const MALFORMED_HOST_ERROR = "URI host is malformed.";
  const FORBIDDEN_DOMAIN_HOST_CHARACTER = /[\0-\x20"#/:<>?@[\\\]^`{|}\x7F]/u;
  function validateScheme(scheme) {
    const stringScheme = String(scheme);
    if (!VALID_SCHEME.test(stringScheme)) {
      throw new TypeError(MALFORMED_SCHEME_ERROR);
    }
    return stringScheme;
  }
  function normalize(uri2, options) {
    if (typeof uri2 === "string") {
      uri2 = /** @type {T} */
      normalizeString(uri2, options);
    } else if (typeof uri2 === "object") {
      uri2 = /** @type {T} */
      parse(serialize(uri2, options), options);
    }
    return uri2;
  }
  function resolve2(baseURI, relativeURI, options) {
    const schemelessOptions = options ? Object.assign({ scheme: "null" }, options) : { scheme: "null" };
    const {
      parsed: baseParsed,
      malformedAuthorityOrPort: baseMalformed,
      malformedPercentEncoding: baseMalformedPercentEncoding,
      malformedSchemeSpecific: baseMalformedSchemeSpecific,
      malformedHost: baseMalformedHost,
      malformedScheme: baseMalformedScheme
    } = parseWithStatus(baseURI, schemelessOptions);
    const {
      parsed: relativeParsed,
      malformedAuthorityOrPort: relativeMalformed,
      malformedPercentEncoding: relativeMalformedPercentEncoding,
      malformedSchemeSpecific: relativeMalformedSchemeSpecific,
      malformedHost: relativeMalformedHost,
      malformedScheme: relativeMalformedScheme
    } = parseWithStatus(relativeURI, schemelessOptions);
    if (baseMalformed || relativeMalformed || baseMalformedPercentEncoding || relativeMalformedPercentEncoding || baseMalformedSchemeSpecific || relativeMalformedSchemeSpecific || baseMalformedHost || relativeMalformedHost || baseMalformedScheme || relativeMalformedScheme) {
      throw new Error(baseParsed.error || relativeParsed.error || "URI is malformed.");
    }
    const resolved = resolveComponent(baseParsed, relativeParsed, schemelessOptions, true);
    const resolvedSchemeHandler = getSchemeHandler(options && options.scheme || resolved.scheme);
    const resolvedHost = resolved.host;
    const resolvedHostIsIP = resolvedHost !== void 0 && resolvedHost !== "" && (isIPv4(resolvedHost) || normalizeIPv6(resolvedHost).isIPV6);
    if (hasForbiddenDomainHost(resolved, options || {}, resolvedSchemeHandler, resolvedHostIsIP)) {
      throw new Error(MALFORMED_HOST_ERROR);
    }
    canonicalizeHost(resolved, options || {}, resolvedSchemeHandler, resolvedHostIsIP);
    const encodedASCIIHost = resolvedHost && resolvedHost.indexOf("%") !== -1 && !new RegExp("\\P{ASCII}", "u").test(resolvedHost);
    if (resolved.error && !encodedASCIIHost) {
      throw new Error(resolved.error);
    }
    schemelessOptions.skipEscape = true;
    return serialize(resolved, schemelessOptions);
  }
  function resolveComponent(base, relative, options, skipNormalization) {
    const target = {};
    if (!skipNormalization) {
      base = parse(serialize(base, options), options);
      relative = parse(serialize(relative, options), options);
    }
    options = options || {};
    if (!options.tolerant && relative.scheme) {
      target.scheme = relative.scheme;
      target.userinfo = relative.userinfo;
      target.host = relative.host;
      target.port = relative.port;
      target.path = removeDotSegments(relative.path || "");
      target.query = relative.query;
    } else {
      if (relative.userinfo !== void 0 || relative.host !== void 0 || relative.port !== void 0) {
        target.userinfo = relative.userinfo;
        target.host = relative.host;
        target.port = relative.port;
        target.path = removeDotSegments(relative.path || "");
        target.query = relative.query;
      } else {
        if (!relative.path) {
          target.path = base.path;
          if (relative.query !== void 0) {
            target.query = relative.query;
          } else {
            target.query = base.query;
          }
        } else {
          if (relative.path[0] === "/") {
            target.path = removeDotSegments(relative.path);
          } else {
            const baseHasAuthority = base.userinfo !== void 0 || base.host !== void 0 || base.port !== void 0;
            if (baseHasAuthority && !base.path) {
              target.path = "/" + relative.path;
            } else if (!base.path) {
              target.path = relative.path;
            } else {
              target.path = base.path.slice(0, base.path.lastIndexOf("/") + 1) + relative.path;
            }
            target.path = base.scheme === void 0 && !baseHasAuthority && target.path[0] !== "/" ? removeDotSegmentsRelative(target.path) : removeDotSegments(target.path);
          }
          target.query = relative.query;
        }
        target.userinfo = base.userinfo;
        target.host = base.host;
        target.port = base.port;
      }
      target.scheme = base.scheme;
    }
    target.fragment = relative.fragment;
    return target;
  }
  function equal2(uriA, uriB, options) {
    const normalizedA = normalizeComparableURI(uriA, options);
    const normalizedB = normalizeComparableURI(uriB, options);
    return normalizedA !== void 0 && normalizedB !== void 0 && normalizedA === normalizedB;
  }
  function serialize(cmpts, opts) {
    const component = {
      host: cmpts.host,
      scheme: cmpts.scheme,
      userinfo: cmpts.userinfo,
      port: cmpts.port,
      path: cmpts.path,
      query: cmpts.query,
      nid: cmpts.nid,
      nss: cmpts.nss,
      uuid: cmpts.uuid,
      fragment: cmpts.fragment,
      reference: cmpts.reference,
      resourceName: cmpts.resourceName,
      secure: cmpts.secure,
      error: ""
    };
    const options = Object.assign({}, opts);
    const uriTokens = [];
    if (component.scheme) {
      component.scheme = validateScheme(component.scheme);
    }
    const schemeHandler = getSchemeHandler(options.scheme || component.scheme);
    if (schemeHandler && schemeHandler.serialize) schemeHandler.serialize(component, options);
    const hasAuthority = component.userinfo !== void 0 || component.host !== void 0 || component.port !== void 0;
    const schemelessReference = (component.scheme === void 0 || options.reference === "suffix") && !hasAuthority;
    const pathNoScheme = !options.skipEscape && schemelessReference;
    if (component.path !== void 0) {
      if (!options.skipEscape) {
        component.path = serializePathEncoding(component.path, pathNoScheme);
      } else {
        component.path = normalizePercentEncoding(component.path);
      }
    }
    if (options.reference !== "suffix" && component.scheme) {
      component.scheme = validateScheme(component.scheme);
      uriTokens.push(component.scheme, ":");
    }
    const authority = recomposeAuthority(component);
    if (authority !== void 0) {
      if (options.reference !== "suffix") {
        uriTokens.push("//");
      }
      uriTokens.push(authority);
      if (component.path && component.path[0] !== "/") {
        uriTokens.push("/");
      }
    }
    if (component.path !== void 0) {
      let s = component.path;
      if (!options.absolutePath && (!schemeHandler || !schemeHandler.absolutePath)) {
        s = schemelessReference && s[0] !== "/" ? removeDotSegmentsRelative(s) : removeDotSegments(s);
      }
      if (schemelessReference) {
        s = serializePathEncoding(s, true);
      }
      if (authority === void 0 && s[0] === "/" && s[1] === "/") {
        s = "/%2F" + s.slice(2);
      }
      uriTokens.push(s);
    }
    if (component.query !== void 0) {
      uriTokens.push("?", encodeQuery(component.query));
    }
    if (component.fragment !== void 0) {
      uriTokens.push("#", encodeFragment(component.fragment));
    }
    return uriTokens.join("");
  }
  const URI_PARSE = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u;
  const AUTHORITY_PREFIX = /^(?:[^#/:?]+:)?\/\/([^/?#]*)/;
  const AUTHORITY_INTRODUCER_REGION = /^(?:[^#/:?]+:)?([/\\\t\n\r]*)/;
  function getParseError(parsed, matches) {
    if (matches[2] !== void 0 && parsed.path && parsed.path[0] !== "/") {
      return 'URI path must start with "/" when authority is present.';
    }
    if (typeof parsed.port === "number" && (parsed.port < 0 || parsed.port > 65535)) {
      return "URI port is malformed.";
    }
    return void 0;
  }
  function hasMalformedPercentEncoding(component) {
    if (component === void 0) return false;
    let percent = component.indexOf("%");
    while (percent !== -1) {
      if (percent + 2 >= component.length || !/^[\da-f]{2}$/iu.test(component.slice(percent + 1, percent + 3))) {
        return true;
      }
      percent = component.indexOf("%", percent + 3);
    }
    return false;
  }
  function isIPLiteral(host) {
    return host[0] === "[" && host[host.length - 1] === "]";
  }
  function hasMalformedComponentPercentEncoding(matches) {
    const host = matches[4];
    return hasMalformedPercentEncoding(matches[3]) || host !== void 0 && !isIPLiteral(host) && hasMalformedPercentEncoding(host) || hasMalformedPercentEncoding(matches[6]) || hasMalformedPercentEncoding(matches[7]) || hasMalformedPercentEncoding(matches[8]);
  }
  function canonicalizeHost(parsed, options, schemeHandler, isIP) {
    if (hasForbiddenDomainHost(parsed, options, schemeHandler, isIP)) {
      parsed.error = parsed.error || MALFORMED_HOST_ERROR;
      return true;
    }
    if (!options.unicodeSupport && (!schemeHandler || !schemeHandler.unicodeSupport) && parsed.host && !isIPLiteral(parsed.host) && (options.domainHost || schemeHandler && schemeHandler.domainHost) && isIP === false && nonSimpleDomain(parsed.host)) {
      let url;
      try {
        url = new URL("http://" + parsed.host);
      } catch (e) {
        parsed.error = parsed.error || "Host's domain name can not be converted to ASCII: " + e;
        return true;
      }
      if (!isHostOnlyURL(url)) {
        parsed.error = parsed.error || MALFORMED_HOST_ERROR;
        return true;
      }
      parsed.host = url.hostname;
    }
    return false;
  }
  function hasForbiddenDomainHost(parsed, options, schemeHandler, isIP) {
    return Boolean(
      parsed.host && isIP === false && !isIPLiteral(parsed.host) && (options.domainHost || schemeHandler && schemeHandler.domainHost) && FORBIDDEN_DOMAIN_HOST_CHARACTER.test(parsed.host)
    );
  }
  function isHostOnlyURL(url) {
    return url.username === "" && url.password === "" && url.port === "" && url.pathname === "/" && url.search === "" && url.hash === "" && url.hostname !== "";
  }
  function parseWithStatus(uri2, opts) {
    const options = Object.assign({}, opts);
    const parsed = {
      scheme: void 0,
      userinfo: void 0,
      host: "",
      port: void 0,
      path: "",
      query: void 0,
      fragment: void 0
    };
    let malformedAuthorityOrPort = false;
    let malformedPercentEncoding = false;
    let malformedSchemeSpecific = false;
    let malformedHost = false;
    let malformedIPLiteral = false;
    let malformedScheme = false;
    let isIP = false;
    if (options.reference === "suffix") {
      if (options.scheme) {
        uri2 = options.scheme + ":" + uri2;
      } else {
        uri2 = "//" + uri2;
      }
    }
    const authorityMatch = uri2.match(AUTHORITY_PREFIX);
    if (authorityMatch !== null && authorityMatch[1].indexOf("\\") !== -1) {
      parsed.error = "URI authority must not contain a literal backslash.";
      malformedAuthorityOrPort = true;
    }
    const introducerMatch = uri2.match(AUTHORITY_INTRODUCER_REGION);
    if (introducerMatch !== null) {
      const region = introducerMatch[1];
      const normalizedRegion = region.replace(/[\t\n\r]/g, "");
      if (normalizedRegion.length >= 2) {
        if (normalizedRegion.slice(0, 2) !== "//") {
          parsed.error = parsed.error || "URI authority must not contain a literal backslash.";
          malformedAuthorityOrPort = true;
        } else if (region.length !== normalizedRegion.length) {
          parsed.error = parsed.error || "URI authority introducer must not contain whitespace.";
          malformedAuthorityOrPort = true;
        }
      }
    }
    const matches = uri2.match(URI_PARSE);
    if (matches) {
      parsed.scheme = matches[1];
      parsed.userinfo = matches[3];
      parsed.host = matches[4];
      parsed.port = parseInt(matches[5], 10);
      parsed.path = matches[6] || "";
      parsed.query = matches[7];
      parsed.fragment = matches[8];
      if (parsed.scheme !== void 0) {
        if (VALID_SCHEME.test(parsed.scheme)) {
          parsed.scheme = parsed.scheme.toLowerCase();
        } else {
          parsed.error = parsed.error || MALFORMED_SCHEME_ERROR;
          malformedScheme = true;
        }
      }
      malformedPercentEncoding = hasMalformedComponentPercentEncoding(matches);
      if (malformedPercentEncoding) {
        parsed.error = parsed.error || "URI contains malformed percent-encoding.";
      }
      if (isNaN(parsed.port)) {
        parsed.port = matches[5];
      }
      const parseError = getParseError(parsed, matches);
      if (parseError !== void 0) {
        parsed.error = parsed.error || parseError;
        malformedAuthorityOrPort = true;
      }
      if (parsed.host) {
        const ipv4result = isIPv4(parsed.host);
        if (ipv4result === false) {
          const bracketedIPLiteral = isIPLiteral(parsed.host);
          const hasIPLiteralBracket = parsed.host.indexOf("[") !== -1 || parsed.host.indexOf("]") !== -1;
          const ipv6result = normalizeIPv6(parsed.host);
          isIP = ipv6result.isIPV6 || ipv6result.isIPVFuture === true;
          malformedIPLiteral = hasIPLiteralBracket && (!bracketedIPLiteral || ipv6result.error === true);
          parsed.host = isIP ? ipv6result.host : ipv6result.host.toLowerCase();
          if (malformedIPLiteral) {
            parsed.error = parsed.error || MALFORMED_HOST_ERROR;
            malformedAuthorityOrPort = true;
          }
        } else {
          isIP = true;
        }
      }
      if (parsed.scheme === void 0 && parsed.userinfo === void 0 && parsed.host === void 0 && parsed.port === void 0 && parsed.query === void 0 && !parsed.path) {
        parsed.reference = "same-document";
      } else if (parsed.scheme === void 0) {
        parsed.reference = "relative";
      } else if (parsed.fragment === void 0) {
        parsed.reference = "absolute";
      } else {
        parsed.reference = "uri";
      }
      if (options.reference && options.reference !== "suffix" && options.reference !== parsed.reference) {
        parsed.error = parsed.error || "URI is not a " + options.reference + " reference.";
      }
      const schemeHandler = getSchemeHandler(options.scheme || parsed.scheme);
      if (!malformedIPLiteral) {
        malformedHost = canonicalizeHost(parsed, options, schemeHandler, isIP);
      }
      if (uri2.indexOf("%") !== -1 && parsed.host !== void 0 && !malformedIPLiteral) {
        let host = isIP ? parsed.host : normalizePercentEncoding(parsed.host, true);
        if (!isIP) {
          host = normalizePercentEncoding(host.toLowerCase());
        }
        parsed.host = isIP || options.scheme !== "null" ? reescapeHostDelimiters(host, isIP) : host;
      }
      if (!schemeHandler || schemeHandler && !schemeHandler.skipNormalize) {
        if (parsed.path) {
          parsed.path = normalizePathEncoding(parsed.path);
        }
        if (parsed.query) {
          parsed.query = normalizeQueryFragmentEncoding(parsed.query);
        }
        if (parsed.fragment) {
          parsed.fragment = normalizeQueryFragmentEncoding(parsed.fragment);
        }
      }
      if (schemeHandler && schemeHandler.parse) {
        schemeHandler.parse(parsed, options);
        if (schemeHandler === SCHEMES.urn && parsed.nid === void 0) {
          malformedSchemeSpecific = true;
        }
      }
    } else {
      parsed.error = parsed.error || "URI can not be parsed.";
    }
    return { parsed, malformedAuthorityOrPort, malformedPercentEncoding, malformedSchemeSpecific, malformedHost, malformedScheme };
  }
  function parse(uri2, opts) {
    return parseWithStatus(uri2, opts).parsed;
  }
  function normalizeString(uri2, opts) {
    return normalizeStringWithStatus(uri2, opts).normalized;
  }
  function normalizeStringWithStatus(uri2, opts) {
    const { parsed, malformedAuthorityOrPort, malformedPercentEncoding, malformedSchemeSpecific, malformedHost, malformedScheme } = parseWithStatus(uri2, opts);
    return {
      normalized: malformedAuthorityOrPort || malformedPercentEncoding || malformedSchemeSpecific || malformedHost || malformedScheme ? uri2 : serialize(parsed, opts),
      malformedAuthorityOrPort,
      malformedPercentEncoding,
      malformedSchemeSpecific,
      malformedHost,
      malformedScheme
    };
  }
  function normalizeComparableURI(uri2, opts) {
    if (typeof uri2 !== "string" && typeof uri2 !== "object") {
      return void 0;
    }
    let value;
    try {
      value = typeof uri2 === "string" ? uri2 : serialize(uri2, opts);
    } catch {
      return void 0;
    }
    const { normalized, malformedAuthorityOrPort, malformedPercentEncoding, malformedSchemeSpecific, malformedHost, malformedScheme } = normalizeStringWithStatus(value, opts);
    return malformedAuthorityOrPort || malformedPercentEncoding || malformedSchemeSpecific || malformedHost || malformedScheme ? void 0 : normalized;
  }
  const fastUri$1 = {
    SCHEMES,
    normalize,
    resolve: resolve2,
    resolveComponent,
    equal: equal2,
    serialize,
    parse
  };
  fastUri.exports = fastUri$1;
  fastUri.exports.default = fastUri$1;
  fastUri.exports.fastUri = fastUri$1;
  return fastUri.exports;
}
var hasRequiredUri;
function requireUri() {
  if (hasRequiredUri) return uri;
  hasRequiredUri = 1;
  Object.defineProperty(uri, "__esModule", { value: true });
  const uri$1 = requireFastUri();
  uri$1.code = 'require("ajv/dist/runtime/uri").default';
  uri.default = uri$1;
  return uri;
}
var hasRequiredCore$1;
function requireCore$1() {
  if (hasRequiredCore$1) return core$1;
  hasRequiredCore$1 = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.CodeGen = exports2.Name = exports2.nil = exports2.stringify = exports2.str = exports2._ = exports2.KeywordCxt = void 0;
    var validate_1 = /* @__PURE__ */ requireValidate();
    Object.defineProperty(exports2, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = /* @__PURE__ */ requireCodegen();
    Object.defineProperty(exports2, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports2, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports2, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports2, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports2, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports2, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    const validation_error_1 = /* @__PURE__ */ requireValidation_error();
    const ref_error_1 = /* @__PURE__ */ requireRef_error();
    const rules_1 = /* @__PURE__ */ requireRules();
    const compile_1 = /* @__PURE__ */ requireCompile();
    const codegen_2 = /* @__PURE__ */ requireCodegen();
    const resolve_1 = /* @__PURE__ */ requireResolve();
    const dataType_1 = /* @__PURE__ */ requireDataType();
    const util_1 = /* @__PURE__ */ requireUtil();
    const $dataRefSchema = require$$9;
    const uri_1 = /* @__PURE__ */ requireUri();
    const defaultRegExp = (str, flags) => new RegExp(str, flags);
    defaultRegExp.code = "new RegExp";
    const META_IGNORE_OPTIONS = ["removeAdditional", "useDefaults", "coerceTypes"];
    const EXT_SCOPE_NAMES = /* @__PURE__ */ new Set([
      "validate",
      "serialize",
      "parse",
      "wrapper",
      "root",
      "schema",
      "keyword",
      "pattern",
      "formats",
      "validate$data",
      "func",
      "obj",
      "Error"
    ]);
    const removedOptions = {
      errorDataPath: "",
      format: "`validateFormats: false` can be used instead.",
      nullable: '"nullable" keyword is supported by default.',
      jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
      extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
      missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
      processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
      sourceCode: "Use option `code: {source: true}`",
      strictDefaults: "It is default now, see option `strict`.",
      strictKeywords: "It is default now, see option `strict`.",
      uniqueItems: '"uniqueItems" keyword is always validated.',
      unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
      cache: "Map is used as cache, schema object as key.",
      serialize: "Map is used as cache, schema object as key.",
      ajvErrors: "It is default now."
    };
    const deprecatedOptions = {
      ignoreKeywordsWithRef: "",
      jsPropertySyntax: "",
      unicode: '"minLength"/"maxLength" account for unicode characters by default.'
    };
    const MAX_EXPRESSION = 200;
    function requiredOptions(o) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0;
      const s = o.strict;
      const _optz = (_a = o.code) === null || _a === void 0 ? void 0 : _a.optimize;
      const optimize = _optz === true || _optz === void 0 ? 1 : _optz || 0;
      const regExp = (_c = (_b = o.code) === null || _b === void 0 ? void 0 : _b.regExp) !== null && _c !== void 0 ? _c : defaultRegExp;
      const uriResolver = (_d = o.uriResolver) !== null && _d !== void 0 ? _d : uri_1.default;
      return {
        strictSchema: (_f = (_e = o.strictSchema) !== null && _e !== void 0 ? _e : s) !== null && _f !== void 0 ? _f : true,
        strictNumbers: (_h = (_g = o.strictNumbers) !== null && _g !== void 0 ? _g : s) !== null && _h !== void 0 ? _h : true,
        strictTypes: (_k = (_j = o.strictTypes) !== null && _j !== void 0 ? _j : s) !== null && _k !== void 0 ? _k : "log",
        strictTuples: (_m = (_l = o.strictTuples) !== null && _l !== void 0 ? _l : s) !== null && _m !== void 0 ? _m : "log",
        strictRequired: (_p = (_o = o.strictRequired) !== null && _o !== void 0 ? _o : s) !== null && _p !== void 0 ? _p : false,
        code: o.code ? { ...o.code, optimize, regExp } : { optimize, regExp },
        loopRequired: (_q = o.loopRequired) !== null && _q !== void 0 ? _q : MAX_EXPRESSION,
        loopEnum: (_r = o.loopEnum) !== null && _r !== void 0 ? _r : MAX_EXPRESSION,
        meta: (_s = o.meta) !== null && _s !== void 0 ? _s : true,
        messages: (_t = o.messages) !== null && _t !== void 0 ? _t : true,
        inlineRefs: (_u = o.inlineRefs) !== null && _u !== void 0 ? _u : true,
        schemaId: (_v = o.schemaId) !== null && _v !== void 0 ? _v : "$id",
        addUsedSchema: (_w = o.addUsedSchema) !== null && _w !== void 0 ? _w : true,
        validateSchema: (_x = o.validateSchema) !== null && _x !== void 0 ? _x : true,
        validateFormats: (_y = o.validateFormats) !== null && _y !== void 0 ? _y : true,
        unicodeRegExp: (_z = o.unicodeRegExp) !== null && _z !== void 0 ? _z : true,
        int32range: (_0 = o.int32range) !== null && _0 !== void 0 ? _0 : true,
        uriResolver
      };
    }
    class Ajv2 {
      constructor(opts = {}) {
        this.schemas = {};
        this.refs = {};
        this.formats = /* @__PURE__ */ Object.create(null);
        this._compilations = /* @__PURE__ */ new Set();
        this._loading = {};
        this._cache = /* @__PURE__ */ new Map();
        opts = this.opts = { ...opts, ...requiredOptions(opts) };
        const { es5, lines } = this.opts.code;
        this.scope = new codegen_2.ValueScope({ scope: {}, prefixes: EXT_SCOPE_NAMES, es5, lines });
        this.logger = getLogger(opts.logger);
        const formatOpt = opts.validateFormats;
        opts.validateFormats = false;
        this.RULES = (0, rules_1.getRules)();
        checkOptions.call(this, removedOptions, opts, "NOT SUPPORTED");
        checkOptions.call(this, deprecatedOptions, opts, "DEPRECATED", "warn");
        this._metaOpts = getMetaSchemaOptions.call(this);
        if (opts.formats)
          addInitialFormats.call(this);
        this._addVocabularies();
        this._addDefaultMetaSchema();
        if (opts.keywords)
          addInitialKeywords.call(this, opts.keywords);
        if (typeof opts.meta == "object")
          this.addMetaSchema(opts.meta);
        addInitialSchemas.call(this);
        opts.validateFormats = formatOpt;
      }
      _addVocabularies() {
        this.addKeyword("$async");
      }
      _addDefaultMetaSchema() {
        const { $data, meta, schemaId } = this.opts;
        let _dataRefSchema = $dataRefSchema;
        if (schemaId === "id") {
          _dataRefSchema = { ...$dataRefSchema };
          _dataRefSchema.id = _dataRefSchema.$id;
          delete _dataRefSchema.$id;
        }
        if (meta && $data)
          this.addMetaSchema(_dataRefSchema, _dataRefSchema[schemaId], false);
      }
      defaultMeta() {
        const { meta, schemaId } = this.opts;
        return this.opts.defaultMeta = typeof meta == "object" ? meta[schemaId] || meta : void 0;
      }
      validate(schemaKeyRef, data) {
        let v;
        if (typeof schemaKeyRef == "string") {
          v = this.getSchema(schemaKeyRef);
          if (!v)
            throw new Error(`no schema with key or ref "${schemaKeyRef}"`);
        } else {
          v = this.compile(schemaKeyRef);
        }
        const valid = v(data);
        if (!("$async" in v))
          this.errors = v.errors;
        return valid;
      }
      compile(schema, _meta) {
        const sch = this._addSchema(schema, _meta);
        return sch.validate || this._compileSchemaEnv(sch);
      }
      compileAsync(schema, meta) {
        if (typeof this.opts.loadSchema != "function") {
          throw new Error("options.loadSchema should be a function");
        }
        const { loadSchema } = this.opts;
        return runCompileAsync.call(this, schema, meta);
        async function runCompileAsync(_schema, _meta) {
          await loadMetaSchema.call(this, _schema.$schema);
          const sch = this._addSchema(_schema, _meta);
          return sch.validate || _compileAsync.call(this, sch);
        }
        async function loadMetaSchema($ref) {
          if ($ref && !this.getSchema($ref)) {
            await runCompileAsync.call(this, { $ref }, true);
          }
        }
        async function _compileAsync(sch) {
          try {
            return this._compileSchemaEnv(sch);
          } catch (e) {
            if (!(e instanceof ref_error_1.default))
              throw e;
            checkLoaded.call(this, e);
            await loadMissingSchema.call(this, e.missingSchema);
            return _compileAsync.call(this, sch);
          }
        }
        function checkLoaded({ missingSchema: ref2, missingRef }) {
          if (this.refs[ref2]) {
            throw new Error(`AnySchema ${ref2} is loaded but ${missingRef} cannot be resolved`);
          }
        }
        async function loadMissingSchema(ref2) {
          const _schema = await _loadSchema.call(this, ref2);
          if (!this.refs[ref2])
            await loadMetaSchema.call(this, _schema.$schema);
          if (!this.refs[ref2])
            this.addSchema(_schema, ref2, meta);
        }
        async function _loadSchema(ref2) {
          const p = this._loading[ref2];
          if (p)
            return p;
          try {
            return await (this._loading[ref2] = loadSchema(ref2));
          } finally {
            delete this._loading[ref2];
          }
        }
      }
      // Adds schema to the instance
      addSchema(schema, key, _meta, _validateSchema = this.opts.validateSchema) {
        if (Array.isArray(schema)) {
          for (const sch of schema)
            this.addSchema(sch, void 0, _meta, _validateSchema);
          return this;
        }
        let id2;
        if (typeof schema === "object") {
          const { schemaId } = this.opts;
          id2 = schema[schemaId];
          if (id2 !== void 0 && typeof id2 != "string") {
            throw new Error(`schema ${schemaId} must be string`);
          }
        }
        key = (0, resolve_1.normalizeId)(key || id2);
        this._checkUnique(key);
        this.schemas[key] = this._addSchema(schema, _meta, key, _validateSchema, true);
        return this;
      }
      // Add schema that will be used to validate other schemas
      // options in META_IGNORE_OPTIONS are alway set to false
      addMetaSchema(schema, key, _validateSchema = this.opts.validateSchema) {
        this.addSchema(schema, key, true, _validateSchema);
        return this;
      }
      //  Validate schema against its meta-schema
      validateSchema(schema, throwOrLogError) {
        if (typeof schema == "boolean")
          return true;
        let $schema2;
        $schema2 = schema.$schema;
        if ($schema2 !== void 0 && typeof $schema2 != "string") {
          throw new Error("$schema must be a string");
        }
        $schema2 = $schema2 || this.opts.defaultMeta || this.defaultMeta();
        if (!$schema2) {
          this.logger.warn("meta-schema not available");
          this.errors = null;
          return true;
        }
        const valid = this.validate($schema2, schema);
        if (!valid && throwOrLogError) {
          const message = "schema is invalid: " + this.errorsText();
          if (this.opts.validateSchema === "log")
            this.logger.error(message);
          else
            throw new Error(message);
        }
        return valid;
      }
      // Get compiled schema by `key` or `ref`.
      // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
      getSchema(keyRef) {
        let sch;
        while (typeof (sch = getSchEnv.call(this, keyRef)) == "string")
          keyRef = sch;
        if (sch === void 0) {
          const { schemaId } = this.opts;
          const root = new compile_1.SchemaEnv({ schema: {}, schemaId });
          sch = compile_1.resolveSchema.call(this, root, keyRef);
          if (!sch)
            return;
          this.refs[keyRef] = sch;
        }
        return sch.validate || this._compileSchemaEnv(sch);
      }
      // Remove cached schema(s).
      // If no parameter is passed all schemas but meta-schemas are removed.
      // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
      // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
      removeSchema(schemaKeyRef) {
        if (schemaKeyRef instanceof RegExp) {
          this._removeAllSchemas(this.schemas, schemaKeyRef);
          this._removeAllSchemas(this.refs, schemaKeyRef);
          return this;
        }
        switch (typeof schemaKeyRef) {
          case "undefined":
            this._removeAllSchemas(this.schemas);
            this._removeAllSchemas(this.refs);
            this._cache.clear();
            return this;
          case "string": {
            const sch = getSchEnv.call(this, schemaKeyRef);
            if (typeof sch == "object")
              this._cache.delete(sch.schema);
            delete this.schemas[schemaKeyRef];
            delete this.refs[schemaKeyRef];
            return this;
          }
          case "object": {
            const cacheKey = schemaKeyRef;
            this._cache.delete(cacheKey);
            let id2 = schemaKeyRef[this.opts.schemaId];
            if (id2) {
              id2 = (0, resolve_1.normalizeId)(id2);
              delete this.schemas[id2];
              delete this.refs[id2];
            }
            return this;
          }
          default:
            throw new Error("ajv.removeSchema: invalid parameter");
        }
      }
      // add "vocabulary" - a collection of keywords
      addVocabulary(definitions2) {
        for (const def of definitions2)
          this.addKeyword(def);
        return this;
      }
      addKeyword(kwdOrDef, def) {
        let keyword2;
        if (typeof kwdOrDef == "string") {
          keyword2 = kwdOrDef;
          if (typeof def == "object") {
            this.logger.warn("these parameters are deprecated, see docs for addKeyword");
            def.keyword = keyword2;
          }
        } else if (typeof kwdOrDef == "object" && def === void 0) {
          def = kwdOrDef;
          keyword2 = def.keyword;
          if (Array.isArray(keyword2) && !keyword2.length) {
            throw new Error("addKeywords: keyword must be string or non-empty array");
          }
        } else {
          throw new Error("invalid addKeywords parameters");
        }
        checkKeyword.call(this, keyword2, def);
        if (!def) {
          (0, util_1.eachItem)(keyword2, (kwd) => addRule.call(this, kwd));
          return this;
        }
        keywordMetaschema.call(this, def);
        const definition = {
          ...def,
          type: (0, dataType_1.getJSONTypes)(def.type),
          schemaType: (0, dataType_1.getJSONTypes)(def.schemaType)
        };
        (0, util_1.eachItem)(keyword2, definition.type.length === 0 ? (k) => addRule.call(this, k, definition) : (k) => definition.type.forEach((t) => addRule.call(this, k, definition, t)));
        return this;
      }
      getKeyword(keyword2) {
        const rule = this.RULES.all[keyword2];
        return typeof rule == "object" ? rule.definition : !!rule;
      }
      // Remove keyword
      removeKeyword(keyword2) {
        const { RULES } = this;
        delete RULES.keywords[keyword2];
        delete RULES.all[keyword2];
        for (const group of RULES.rules) {
          const i = group.rules.findIndex((rule) => rule.keyword === keyword2);
          if (i >= 0)
            group.rules.splice(i, 1);
        }
        return this;
      }
      // Add format
      addFormat(name, format2) {
        if (typeof format2 == "string")
          format2 = new RegExp(format2);
        this.formats[name] = format2;
        return this;
      }
      errorsText(errors2 = this.errors, { separator = ", ", dataVar = "data" } = {}) {
        if (!errors2 || errors2.length === 0)
          return "No errors";
        return errors2.map((e) => `${dataVar}${e.instancePath} ${e.message}`).reduce((text, msg) => text + separator + msg);
      }
      $dataMetaSchema(metaSchema, keywordsJsonPointers) {
        const rules2 = this.RULES.all;
        metaSchema = JSON.parse(JSON.stringify(metaSchema));
        for (const jsonPointer of keywordsJsonPointers) {
          const segments = jsonPointer.split("/").slice(1);
          let keywords = metaSchema;
          for (const seg of segments)
            keywords = keywords[seg];
          for (const key in rules2) {
            const rule = rules2[key];
            if (typeof rule != "object")
              continue;
            const { $data } = rule.definition;
            const schema = keywords[key];
            if ($data && schema)
              keywords[key] = schemaOrData(schema);
          }
        }
        return metaSchema;
      }
      _removeAllSchemas(schemas, regex) {
        for (const keyRef in schemas) {
          const sch = schemas[keyRef];
          if (!regex || regex.test(keyRef)) {
            if (typeof sch == "string") {
              delete schemas[keyRef];
            } else if (sch && !sch.meta) {
              this._cache.delete(sch.schema);
              delete schemas[keyRef];
            }
          }
        }
      }
      _addSchema(schema, meta, baseId, validateSchema = this.opts.validateSchema, addSchema = this.opts.addUsedSchema) {
        let id2;
        const { schemaId } = this.opts;
        if (typeof schema == "object") {
          id2 = schema[schemaId];
        } else {
          if (this.opts.jtd)
            throw new Error("schema must be object");
          else if (typeof schema != "boolean")
            throw new Error("schema must be object or boolean");
        }
        let sch = this._cache.get(schema);
        if (sch !== void 0)
          return sch;
        baseId = (0, resolve_1.normalizeId)(id2 || baseId);
        const localRefs = resolve_1.getSchemaRefs.call(this, schema, baseId);
        sch = new compile_1.SchemaEnv({ schema, schemaId, meta, baseId, localRefs });
        this._cache.set(sch.schema, sch);
        if (addSchema && !baseId.startsWith("#")) {
          if (baseId)
            this._checkUnique(baseId);
          this.refs[baseId] = sch;
        }
        if (validateSchema)
          this.validateSchema(schema, true);
        return sch;
      }
      _checkUnique(id2) {
        if (this.schemas[id2] || this.refs[id2]) {
          throw new Error(`schema with key or id "${id2}" already exists`);
        }
      }
      _compileSchemaEnv(sch) {
        if (sch.meta)
          this._compileMetaSchema(sch);
        else
          compile_1.compileSchema.call(this, sch);
        if (!sch.validate)
          throw new Error("ajv implementation error");
        return sch.validate;
      }
      _compileMetaSchema(sch) {
        const currentOpts = this.opts;
        this.opts = this._metaOpts;
        try {
          compile_1.compileSchema.call(this, sch);
        } finally {
          this.opts = currentOpts;
        }
      }
    }
    Ajv2.ValidationError = validation_error_1.default;
    Ajv2.MissingRefError = ref_error_1.default;
    exports2.default = Ajv2;
    function checkOptions(checkOpts, options, msg, log = "error") {
      for (const key in checkOpts) {
        const opt = key;
        if (opt in options)
          this.logger[log](`${msg}: option ${key}. ${checkOpts[opt]}`);
      }
    }
    function getSchEnv(keyRef) {
      keyRef = (0, resolve_1.normalizeId)(keyRef);
      return this.schemas[keyRef] || this.refs[keyRef];
    }
    function addInitialSchemas() {
      const optsSchemas = this.opts.schemas;
      if (!optsSchemas)
        return;
      if (Array.isArray(optsSchemas))
        this.addSchema(optsSchemas);
      else
        for (const key in optsSchemas)
          this.addSchema(optsSchemas[key], key);
    }
    function addInitialFormats() {
      for (const name in this.opts.formats) {
        const format2 = this.opts.formats[name];
        if (format2)
          this.addFormat(name, format2);
      }
    }
    function addInitialKeywords(defs) {
      if (Array.isArray(defs)) {
        this.addVocabulary(defs);
        return;
      }
      this.logger.warn("keywords option as map is deprecated, pass array");
      for (const keyword2 in defs) {
        const def = defs[keyword2];
        if (!def.keyword)
          def.keyword = keyword2;
        this.addKeyword(def);
      }
    }
    function getMetaSchemaOptions() {
      const metaOpts = { ...this.opts };
      for (const opt of META_IGNORE_OPTIONS)
        delete metaOpts[opt];
      return metaOpts;
    }
    const noLogs = { log() {
    }, warn() {
    }, error() {
    } };
    function getLogger(logger) {
      if (logger === false)
        return noLogs;
      if (logger === void 0)
        return console;
      if (logger.log && logger.warn && logger.error)
        return logger;
      throw new Error("logger must implement log, warn and error methods");
    }
    const KEYWORD_NAME = /^[a-z_$][a-z0-9_$:-]*$/i;
    function checkKeyword(keyword2, def) {
      const { RULES } = this;
      (0, util_1.eachItem)(keyword2, (kwd) => {
        if (RULES.keywords[kwd])
          throw new Error(`Keyword ${kwd} is already defined`);
        if (!KEYWORD_NAME.test(kwd))
          throw new Error(`Keyword ${kwd} has invalid name`);
      });
      if (!def)
        return;
      if (def.$data && !("code" in def || "validate" in def)) {
        throw new Error('$data keyword must have "code" or "validate" function');
      }
    }
    function addRule(keyword2, definition, dataType2) {
      var _a;
      const post = definition === null || definition === void 0 ? void 0 : definition.post;
      if (dataType2 && post)
        throw new Error('keyword with "post" flag cannot have "type"');
      const { RULES } = this;
      let ruleGroup = post ? RULES.post : RULES.rules.find(({ type: t }) => t === dataType2);
      if (!ruleGroup) {
        ruleGroup = { type: dataType2, rules: [] };
        RULES.rules.push(ruleGroup);
      }
      RULES.keywords[keyword2] = true;
      if (!definition)
        return;
      const rule = {
        keyword: keyword2,
        definition: {
          ...definition,
          type: (0, dataType_1.getJSONTypes)(definition.type),
          schemaType: (0, dataType_1.getJSONTypes)(definition.schemaType)
        }
      };
      if (definition.before)
        addBeforeRule.call(this, ruleGroup, rule, definition.before);
      else
        ruleGroup.rules.push(rule);
      RULES.all[keyword2] = rule;
      (_a = definition.implements) === null || _a === void 0 ? void 0 : _a.forEach((kwd) => this.addKeyword(kwd));
    }
    function addBeforeRule(ruleGroup, rule, before) {
      const i = ruleGroup.rules.findIndex((_rule) => _rule.keyword === before);
      if (i >= 0) {
        ruleGroup.rules.splice(i, 0, rule);
      } else {
        ruleGroup.rules.push(rule);
        this.logger.warn(`rule ${before} is not defined`);
      }
    }
    function keywordMetaschema(def) {
      let { metaSchema } = def;
      if (metaSchema === void 0)
        return;
      if (def.$data && this.opts.$data)
        metaSchema = schemaOrData(metaSchema);
      def.validateSchema = this.compile(metaSchema, true);
    }
    const $dataRef = {
      $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
    };
    function schemaOrData(schema) {
      return { anyOf: [schema, $dataRef] };
    }
  })(core$1);
  return core$1;
}
var draft2020 = {};
var core = {};
var id = {};
var hasRequiredId;
function requireId() {
  if (hasRequiredId) return id;
  hasRequiredId = 1;
  Object.defineProperty(id, "__esModule", { value: true });
  const def = {
    keyword: "id",
    code() {
      throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
    }
  };
  id.default = def;
  return id;
}
var ref = {};
var hasRequiredRef;
function requireRef() {
  if (hasRequiredRef) return ref;
  hasRequiredRef = 1;
  Object.defineProperty(ref, "__esModule", { value: true });
  ref.callRef = ref.getValidate = void 0;
  const ref_error_1 = /* @__PURE__ */ requireRef_error();
  const code_1 = /* @__PURE__ */ requireCode();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const compile_1 = /* @__PURE__ */ requireCompile();
  const util_1 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: "$ref",
    schemaType: "string",
    code(cxt) {
      const { gen, schema: $ref, it } = cxt;
      const { baseId, schemaEnv: env, validateName, opts, self } = it;
      const { root } = env;
      if (($ref === "#" || $ref === "#/") && baseId === root.baseId)
        return callRootRef();
      const schOrEnv = compile_1.resolveRef.call(self, root, baseId, $ref);
      if (schOrEnv === void 0)
        throw new ref_error_1.default(it.opts.uriResolver, baseId, $ref);
      if (schOrEnv instanceof compile_1.SchemaEnv)
        return callValidate(schOrEnv);
      return inlineRefSchema(schOrEnv);
      function callRootRef() {
        if (env === root)
          return callRef(cxt, validateName, env, env.$async);
        const rootName = gen.scopeValue("root", { ref: root });
        return callRef(cxt, (0, codegen_1._)`${rootName}.validate`, root, root.$async);
      }
      function callValidate(sch) {
        const v = getValidate(cxt, sch);
        callRef(cxt, v, sch, sch.$async);
      }
      function inlineRefSchema(sch) {
        const schName = gen.scopeValue("schema", opts.code.source === true ? { ref: sch, code: (0, codegen_1.stringify)(sch) } : { ref: sch });
        const valid = gen.name("valid");
        const schCxt = cxt.subschema({
          schema: sch,
          dataTypes: [],
          schemaPath: codegen_1.nil,
          topSchemaRef: schName,
          errSchemaPath: $ref
        }, valid);
        cxt.mergeEvaluated(schCxt);
        cxt.ok(valid);
      }
    }
  };
  function getValidate(cxt, sch) {
    const { gen } = cxt;
    return sch.validate ? gen.scopeValue("validate", { ref: sch.validate }) : (0, codegen_1._)`${gen.scopeValue("wrapper", { ref: sch })}.validate`;
  }
  ref.getValidate = getValidate;
  function callRef(cxt, v, sch, $async) {
    const { gen, it } = cxt;
    const { allErrors, schemaEnv: env, opts } = it;
    const passCxt = opts.passContext ? names_1.default.this : codegen_1.nil;
    if ($async)
      callAsyncRef();
    else
      callSyncRef();
    function callAsyncRef() {
      if (!env.$async)
        throw new Error("async schema referenced by sync schema");
      const valid = gen.let("valid");
      gen.try(() => {
        gen.code((0, codegen_1._)`await ${(0, code_1.callValidateCode)(cxt, v, passCxt)}`);
        addEvaluatedFrom(v);
        if (!allErrors)
          gen.assign(valid, true);
      }, (e) => {
        gen.if((0, codegen_1._)`!(${e} instanceof ${it.ValidationError})`, () => gen.throw(e));
        addErrorsFrom(e);
        if (!allErrors)
          gen.assign(valid, false);
      });
      cxt.ok(valid);
    }
    function callSyncRef() {
      cxt.result((0, code_1.callValidateCode)(cxt, v, passCxt), () => addEvaluatedFrom(v), () => addErrorsFrom(v));
    }
    function addErrorsFrom(source2) {
      const errs = (0, codegen_1._)`${source2}.errors`;
      gen.assign(names_1.default.vErrors, (0, codegen_1._)`${names_1.default.vErrors} === null ? ${errs} : ${names_1.default.vErrors}.concat(${errs})`);
      gen.assign(names_1.default.errors, (0, codegen_1._)`${names_1.default.vErrors}.length`);
    }
    function addEvaluatedFrom(source2) {
      var _a;
      if (!it.opts.unevaluated)
        return;
      const schEvaluated = (_a = sch === null || sch === void 0 ? void 0 : sch.validate) === null || _a === void 0 ? void 0 : _a.evaluated;
      if (it.props !== true) {
        if (schEvaluated && !schEvaluated.dynamicProps) {
          if (schEvaluated.props !== void 0) {
            it.props = util_1.mergeEvaluated.props(gen, schEvaluated.props, it.props);
          }
        } else {
          const props = gen.var("props", (0, codegen_1._)`${source2}.evaluated.props`);
          it.props = util_1.mergeEvaluated.props(gen, props, it.props, codegen_1.Name);
        }
      }
      if (it.items !== true) {
        if (schEvaluated && !schEvaluated.dynamicItems) {
          if (schEvaluated.items !== void 0) {
            it.items = util_1.mergeEvaluated.items(gen, schEvaluated.items, it.items);
          }
        } else {
          const items2 = gen.var("items", (0, codegen_1._)`${source2}.evaluated.items`);
          it.items = util_1.mergeEvaluated.items(gen, items2, it.items, codegen_1.Name);
        }
      }
    }
  }
  ref.callRef = callRef;
  ref.default = def;
  return ref;
}
var hasRequiredCore;
function requireCore() {
  if (hasRequiredCore) return core;
  hasRequiredCore = 1;
  Object.defineProperty(core, "__esModule", { value: true });
  const id_1 = /* @__PURE__ */ requireId();
  const ref_1 = /* @__PURE__ */ requireRef();
  const core$12 = [
    "$schema",
    "$id",
    "$defs",
    "$vocabulary",
    { keyword: "$comment" },
    "definitions",
    id_1.default,
    ref_1.default
  ];
  core.default = core$12;
  return core;
}
var validation = {};
var limitNumber = {};
var hasRequiredLimitNumber;
function requireLimitNumber() {
  if (hasRequiredLimitNumber) return limitNumber;
  hasRequiredLimitNumber = 1;
  Object.defineProperty(limitNumber, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const ops = codegen_1.operators;
  const KWDs = {
    maximum: { okStr: "<=", ok: ops.LTE, fail: ops.GT },
    minimum: { okStr: ">=", ok: ops.GTE, fail: ops.LT },
    exclusiveMaximum: { okStr: "<", ok: ops.LT, fail: ops.GTE },
    exclusiveMinimum: { okStr: ">", ok: ops.GT, fail: ops.LTE }
  };
  const error = {
    message: ({ keyword: keyword2, schemaCode }) => (0, codegen_1.str)`must be ${KWDs[keyword2].okStr} ${schemaCode}`,
    params: ({ keyword: keyword2, schemaCode }) => (0, codegen_1._)`{comparison: ${KWDs[keyword2].okStr}, limit: ${schemaCode}}`
  };
  const def = {
    keyword: Object.keys(KWDs),
    type: "number",
    schemaType: "number",
    $data: true,
    error,
    code(cxt) {
      const { keyword: keyword2, data, schemaCode } = cxt;
      cxt.fail$data((0, codegen_1._)`${data} ${KWDs[keyword2].fail} ${schemaCode} || isNaN(${data})`);
    }
  };
  limitNumber.default = def;
  return limitNumber;
}
var multipleOf = {};
var hasRequiredMultipleOf;
function requireMultipleOf() {
  if (hasRequiredMultipleOf) return multipleOf;
  hasRequiredMultipleOf = 1;
  Object.defineProperty(multipleOf, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const error = {
    message: ({ schemaCode }) => (0, codegen_1.str)`must be multiple of ${schemaCode}`,
    params: ({ schemaCode }) => (0, codegen_1._)`{multipleOf: ${schemaCode}}`
  };
  const def = {
    keyword: "multipleOf",
    type: "number",
    schemaType: "number",
    $data: true,
    error,
    code(cxt) {
      const { gen, data, schemaCode, it } = cxt;
      const prec = it.opts.multipleOfPrecision;
      const res = gen.let("res");
      const invalid = prec ? (0, codegen_1._)`Math.abs(Math.round(${res}) - ${res}) > 1e-${prec}` : (0, codegen_1._)`${res} !== parseInt(${res})`;
      cxt.fail$data((0, codegen_1._)`(${schemaCode} === 0 || (${res} = ${data}/${schemaCode}, ${invalid}))`);
    }
  };
  multipleOf.default = def;
  return multipleOf;
}
var limitLength = {};
var ucs2length = {};
var hasRequiredUcs2length;
function requireUcs2length() {
  if (hasRequiredUcs2length) return ucs2length;
  hasRequiredUcs2length = 1;
  Object.defineProperty(ucs2length, "__esModule", { value: true });
  function ucs2length$1(str) {
    const len = str.length;
    let length = 0;
    let pos = 0;
    let value;
    while (pos < len) {
      length++;
      value = str.charCodeAt(pos++);
      if (value >= 55296 && value <= 56319 && pos < len) {
        value = str.charCodeAt(pos);
        if ((value & 64512) === 56320)
          pos++;
      }
    }
    return length;
  }
  ucs2length.default = ucs2length$1;
  ucs2length$1.code = 'require("ajv/dist/runtime/ucs2length").default';
  return ucs2length;
}
var hasRequiredLimitLength;
function requireLimitLength() {
  if (hasRequiredLimitLength) return limitLength;
  hasRequiredLimitLength = 1;
  Object.defineProperty(limitLength, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const ucs2length_1 = /* @__PURE__ */ requireUcs2length();
  const error = {
    message({ keyword: keyword2, schemaCode }) {
      const comp = keyword2 === "maxLength" ? "more" : "fewer";
      return (0, codegen_1.str)`must NOT have ${comp} than ${schemaCode} characters`;
    },
    params: ({ schemaCode }) => (0, codegen_1._)`{limit: ${schemaCode}}`
  };
  const def = {
    keyword: ["maxLength", "minLength"],
    type: "string",
    schemaType: "number",
    $data: true,
    error,
    code(cxt) {
      const { keyword: keyword2, data, schemaCode, it } = cxt;
      const op = keyword2 === "maxLength" ? codegen_1.operators.GT : codegen_1.operators.LT;
      const len = it.opts.unicode === false ? (0, codegen_1._)`${data}.length` : (0, codegen_1._)`${(0, util_1.useFunc)(cxt.gen, ucs2length_1.default)}(${data})`;
      cxt.fail$data((0, codegen_1._)`${len} ${op} ${schemaCode}`);
    }
  };
  limitLength.default = def;
  return limitLength;
}
var pattern = {};
var hasRequiredPattern;
function requirePattern() {
  if (hasRequiredPattern) return pattern;
  hasRequiredPattern = 1;
  Object.defineProperty(pattern, "__esModule", { value: true });
  const code_1 = /* @__PURE__ */ requireCode();
  const util_1 = /* @__PURE__ */ requireUtil();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const error = {
    message: ({ schemaCode }) => (0, codegen_1.str)`must match pattern "${schemaCode}"`,
    params: ({ schemaCode }) => (0, codegen_1._)`{pattern: ${schemaCode}}`
  };
  const def = {
    keyword: "pattern",
    type: "string",
    schemaType: "string",
    $data: true,
    error,
    code(cxt) {
      const { gen, data, $data, schema, schemaCode, it } = cxt;
      const u = it.opts.unicodeRegExp ? "u" : "";
      if ($data) {
        const { regExp } = it.opts.code;
        const regExpCode = regExp.code === "new RegExp" ? (0, codegen_1._)`new RegExp` : (0, util_1.useFunc)(gen, regExp);
        const valid = gen.let("valid");
        gen.try(() => gen.assign(valid, (0, codegen_1._)`${regExpCode}(${schemaCode}, ${u}).test(${data})`), () => gen.assign(valid, false));
        cxt.fail$data((0, codegen_1._)`!${valid}`);
      } else {
        const regExp = (0, code_1.usePattern)(cxt, schema);
        cxt.fail$data((0, codegen_1._)`!${regExp}.test(${data})`);
      }
    }
  };
  pattern.default = def;
  return pattern;
}
var limitProperties = {};
var hasRequiredLimitProperties;
function requireLimitProperties() {
  if (hasRequiredLimitProperties) return limitProperties;
  hasRequiredLimitProperties = 1;
  Object.defineProperty(limitProperties, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const error = {
    message({ keyword: keyword2, schemaCode }) {
      const comp = keyword2 === "maxProperties" ? "more" : "fewer";
      return (0, codegen_1.str)`must NOT have ${comp} than ${schemaCode} properties`;
    },
    params: ({ schemaCode }) => (0, codegen_1._)`{limit: ${schemaCode}}`
  };
  const def = {
    keyword: ["maxProperties", "minProperties"],
    type: "object",
    schemaType: "number",
    $data: true,
    error,
    code(cxt) {
      const { keyword: keyword2, data, schemaCode } = cxt;
      const op = keyword2 === "maxProperties" ? codegen_1.operators.GT : codegen_1.operators.LT;
      cxt.fail$data((0, codegen_1._)`Object.keys(${data}).length ${op} ${schemaCode}`);
    }
  };
  limitProperties.default = def;
  return limitProperties;
}
var required$6 = {};
var hasRequiredRequired;
function requireRequired() {
  if (hasRequiredRequired) return required$6;
  hasRequiredRequired = 1;
  Object.defineProperty(required$6, "__esModule", { value: true });
  const code_1 = /* @__PURE__ */ requireCode();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: ({ params: { missingProperty } }) => (0, codegen_1.str)`must have required property '${missingProperty}'`,
    params: ({ params: { missingProperty } }) => (0, codegen_1._)`{missingProperty: ${missingProperty}}`
  };
  const def = {
    keyword: "required",
    type: "object",
    schemaType: "array",
    $data: true,
    error,
    code(cxt) {
      const { gen, schema, schemaCode, data, $data, it } = cxt;
      const { opts } = it;
      if (!$data && schema.length === 0)
        return;
      const useLoop = schema.length >= opts.loopRequired;
      if (it.allErrors)
        allErrorsMode();
      else
        exitOnErrorMode();
      if (opts.strictRequired) {
        const props = cxt.parentSchema.properties;
        const { definedProperties } = cxt.it;
        for (const requiredKey of schema) {
          if ((props === null || props === void 0 ? void 0 : props[requiredKey]) === void 0 && !definedProperties.has(requiredKey)) {
            const schemaPath = it.schemaEnv.baseId + it.errSchemaPath;
            const msg = `required property "${requiredKey}" is not defined at "${schemaPath}" (strictRequired)`;
            (0, util_1.checkStrictMode)(it, msg, it.opts.strictRequired);
          }
        }
      }
      function allErrorsMode() {
        if (useLoop || $data) {
          cxt.block$data(codegen_1.nil, loopAllRequired);
        } else {
          for (const prop of schema) {
            (0, code_1.checkReportMissingProp)(cxt, prop);
          }
        }
      }
      function exitOnErrorMode() {
        const missing = gen.let("missing");
        if (useLoop || $data) {
          const valid = gen.let("valid", true);
          cxt.block$data(valid, () => loopUntilMissing(missing, valid));
          cxt.ok(valid);
        } else {
          gen.if((0, code_1.checkMissingProp)(cxt, schema, missing));
          (0, code_1.reportMissingProp)(cxt, missing);
          gen.else();
        }
      }
      function loopAllRequired() {
        gen.forOf("prop", schemaCode, (prop) => {
          cxt.setParams({ missingProperty: prop });
          gen.if((0, code_1.noPropertyInData)(gen, data, prop, opts.ownProperties), () => cxt.error());
        });
      }
      function loopUntilMissing(missing, valid) {
        cxt.setParams({ missingProperty: missing });
        gen.forOf(missing, schemaCode, () => {
          gen.assign(valid, (0, code_1.propertyInData)(gen, data, missing, opts.ownProperties));
          gen.if((0, codegen_1.not)(valid), () => {
            cxt.error();
            gen.break();
          });
        }, codegen_1.nil);
      }
    }
  };
  required$6.default = def;
  return required$6;
}
var limitItems = {};
var hasRequiredLimitItems;
function requireLimitItems() {
  if (hasRequiredLimitItems) return limitItems;
  hasRequiredLimitItems = 1;
  Object.defineProperty(limitItems, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const error = {
    message({ keyword: keyword2, schemaCode }) {
      const comp = keyword2 === "maxItems" ? "more" : "fewer";
      return (0, codegen_1.str)`must NOT have ${comp} than ${schemaCode} items`;
    },
    params: ({ schemaCode }) => (0, codegen_1._)`{limit: ${schemaCode}}`
  };
  const def = {
    keyword: ["maxItems", "minItems"],
    type: "array",
    schemaType: "number",
    $data: true,
    error,
    code(cxt) {
      const { keyword: keyword2, data, schemaCode } = cxt;
      const op = keyword2 === "maxItems" ? codegen_1.operators.GT : codegen_1.operators.LT;
      cxt.fail$data((0, codegen_1._)`${data}.length ${op} ${schemaCode}`);
    }
  };
  limitItems.default = def;
  return limitItems;
}
var uniqueItems = {};
var equal$1 = {};
var hasRequiredEqual;
function requireEqual() {
  if (hasRequiredEqual) return equal$1;
  hasRequiredEqual = 1;
  Object.defineProperty(equal$1, "__esModule", { value: true });
  const equal2 = requireFastDeepEqual();
  equal2.code = 'require("ajv/dist/runtime/equal").default';
  equal$1.default = equal2;
  return equal$1;
}
var hasRequiredUniqueItems;
function requireUniqueItems() {
  if (hasRequiredUniqueItems) return uniqueItems;
  hasRequiredUniqueItems = 1;
  Object.defineProperty(uniqueItems, "__esModule", { value: true });
  const dataType_1 = /* @__PURE__ */ requireDataType();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const equal_1 = /* @__PURE__ */ requireEqual();
  const error = {
    message: ({ params: { i, j } }) => (0, codegen_1.str)`must NOT have duplicate items (items ## ${j} and ${i} are identical)`,
    params: ({ params: { i, j } }) => (0, codegen_1._)`{i: ${i}, j: ${j}}`
  };
  const def = {
    keyword: "uniqueItems",
    type: "array",
    schemaType: "boolean",
    $data: true,
    error,
    code(cxt) {
      const { gen, data, $data, schema, parentSchema, schemaCode, it } = cxt;
      if (!$data && !schema)
        return;
      const valid = gen.let("valid");
      const itemTypes = parentSchema.items ? (0, dataType_1.getSchemaTypes)(parentSchema.items) : [];
      cxt.block$data(valid, validateUniqueItems, (0, codegen_1._)`${schemaCode} === false`);
      cxt.ok(valid);
      function validateUniqueItems() {
        const i = gen.let("i", (0, codegen_1._)`${data}.length`);
        const j = gen.let("j");
        cxt.setParams({ i, j });
        gen.assign(valid, true);
        gen.if((0, codegen_1._)`${i} > 1`, () => (canOptimize() ? loopN : loopN2)(i, j));
      }
      function canOptimize() {
        return itemTypes.length > 0 && !itemTypes.some((t) => t === "object" || t === "array");
      }
      function loopN(i, j) {
        const item = gen.name("item");
        const wrongType = (0, dataType_1.checkDataTypes)(itemTypes, item, it.opts.strictNumbers, dataType_1.DataType.Wrong);
        const indices = gen.const("indices", (0, codegen_1._)`{}`);
        gen.for((0, codegen_1._)`;${i}--;`, () => {
          gen.let(item, (0, codegen_1._)`${data}[${i}]`);
          gen.if(wrongType, (0, codegen_1._)`continue`);
          if (itemTypes.length > 1)
            gen.if((0, codegen_1._)`typeof ${item} == "string"`, (0, codegen_1._)`${item} += "_"`);
          gen.if((0, codegen_1._)`typeof ${indices}[${item}] == "number"`, () => {
            gen.assign(j, (0, codegen_1._)`${indices}[${item}]`);
            cxt.error();
            gen.assign(valid, false).break();
          }).code((0, codegen_1._)`${indices}[${item}] = ${i}`);
        });
      }
      function loopN2(i, j) {
        const eql = (0, util_1.useFunc)(gen, equal_1.default);
        const outer = gen.name("outer");
        gen.label(outer).for((0, codegen_1._)`;${i}--;`, () => gen.for((0, codegen_1._)`${j} = ${i}; ${j}--;`, () => gen.if((0, codegen_1._)`${eql}(${data}[${i}], ${data}[${j}])`, () => {
          cxt.error();
          gen.assign(valid, false).break(outer);
        })));
      }
    }
  };
  uniqueItems.default = def;
  return uniqueItems;
}
var _const = {};
var hasRequired_const;
function require_const() {
  if (hasRequired_const) return _const;
  hasRequired_const = 1;
  Object.defineProperty(_const, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const equal_1 = /* @__PURE__ */ requireEqual();
  const error = {
    message: "must be equal to constant",
    params: ({ schemaCode }) => (0, codegen_1._)`{allowedValue: ${schemaCode}}`
  };
  const def = {
    keyword: "const",
    $data: true,
    error,
    code(cxt) {
      const { gen, data, $data, schemaCode, schema } = cxt;
      if ($data || schema && typeof schema == "object") {
        cxt.fail$data((0, codegen_1._)`!${(0, util_1.useFunc)(gen, equal_1.default)}(${data}, ${schemaCode})`);
      } else {
        cxt.fail((0, codegen_1._)`${schema} !== ${data}`);
      }
    }
  };
  _const.default = def;
  return _const;
}
var _enum = {};
var hasRequired_enum;
function require_enum() {
  if (hasRequired_enum) return _enum;
  hasRequired_enum = 1;
  Object.defineProperty(_enum, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const equal_1 = /* @__PURE__ */ requireEqual();
  const error = {
    message: "must be equal to one of the allowed values",
    params: ({ schemaCode }) => (0, codegen_1._)`{allowedValues: ${schemaCode}}`
  };
  const def = {
    keyword: "enum",
    schemaType: "array",
    $data: true,
    error,
    code(cxt) {
      const { gen, data, $data, schema, schemaCode, it } = cxt;
      if (!$data && schema.length === 0)
        throw new Error("enum must have non-empty array");
      const useLoop = schema.length >= it.opts.loopEnum;
      let eql;
      const getEql = () => eql !== null && eql !== void 0 ? eql : eql = (0, util_1.useFunc)(gen, equal_1.default);
      let valid;
      if (useLoop || $data) {
        valid = gen.let("valid");
        cxt.block$data(valid, loopEnum);
      } else {
        if (!Array.isArray(schema))
          throw new Error("ajv implementation error");
        const vSchema = gen.const("vSchema", schemaCode);
        valid = (0, codegen_1.or)(...schema.map((_x, i) => equalCode(vSchema, i)));
      }
      cxt.pass(valid);
      function loopEnum() {
        gen.assign(valid, false);
        gen.forOf("v", schemaCode, (v) => gen.if((0, codegen_1._)`${getEql()}(${data}, ${v})`, () => gen.assign(valid, true).break()));
      }
      function equalCode(vSchema, i) {
        const sch = schema[i];
        return typeof sch === "object" && sch !== null ? (0, codegen_1._)`${getEql()}(${data}, ${vSchema}[${i}])` : (0, codegen_1._)`${data} === ${sch}`;
      }
    }
  };
  _enum.default = def;
  return _enum;
}
var hasRequiredValidation;
function requireValidation() {
  if (hasRequiredValidation) return validation;
  hasRequiredValidation = 1;
  Object.defineProperty(validation, "__esModule", { value: true });
  const limitNumber_1 = /* @__PURE__ */ requireLimitNumber();
  const multipleOf_1 = /* @__PURE__ */ requireMultipleOf();
  const limitLength_1 = /* @__PURE__ */ requireLimitLength();
  const pattern_1 = /* @__PURE__ */ requirePattern();
  const limitProperties_1 = /* @__PURE__ */ requireLimitProperties();
  const required_1 = /* @__PURE__ */ requireRequired();
  const limitItems_1 = /* @__PURE__ */ requireLimitItems();
  const uniqueItems_1 = /* @__PURE__ */ requireUniqueItems();
  const const_1 = /* @__PURE__ */ require_const();
  const enum_1 = /* @__PURE__ */ require_enum();
  const validation$1 = [
    // number
    limitNumber_1.default,
    multipleOf_1.default,
    // string
    limitLength_1.default,
    pattern_1.default,
    // object
    limitProperties_1.default,
    required_1.default,
    // array
    limitItems_1.default,
    uniqueItems_1.default,
    // any
    { keyword: "type", schemaType: ["string", "array"] },
    { keyword: "nullable", schemaType: "boolean" },
    const_1.default,
    enum_1.default
  ];
  validation.default = validation$1;
  return validation;
}
var applicator = {};
var additionalItems = {};
var hasRequiredAdditionalItems;
function requireAdditionalItems() {
  if (hasRequiredAdditionalItems) return additionalItems;
  hasRequiredAdditionalItems = 1;
  Object.defineProperty(additionalItems, "__esModule", { value: true });
  additionalItems.validateAdditionalItems = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: ({ params: { len } }) => (0, codegen_1.str)`must NOT have more than ${len} items`,
    params: ({ params: { len } }) => (0, codegen_1._)`{limit: ${len}}`
  };
  const def = {
    keyword: "additionalItems",
    type: "array",
    schemaType: ["boolean", "object"],
    before: "uniqueItems",
    error,
    code(cxt) {
      const { parentSchema, it } = cxt;
      const { items: items2 } = parentSchema;
      if (!Array.isArray(items2)) {
        (0, util_1.checkStrictMode)(it, '"additionalItems" is ignored when "items" is not an array of schemas');
        return;
      }
      validateAdditionalItems(cxt, items2);
    }
  };
  function validateAdditionalItems(cxt, items2) {
    const { gen, schema, data, keyword: keyword2, it } = cxt;
    it.items = true;
    const len = gen.const("len", (0, codegen_1._)`${data}.length`);
    if (schema === false) {
      cxt.setParams({ len: items2.length });
      cxt.pass((0, codegen_1._)`${len} <= ${items2.length}`);
    } else if (typeof schema == "object" && !(0, util_1.alwaysValidSchema)(it, schema)) {
      const valid = gen.var("valid", (0, codegen_1._)`${len} <= ${items2.length}`);
      gen.if((0, codegen_1.not)(valid), () => validateItems(valid));
      cxt.ok(valid);
    }
    function validateItems(valid) {
      gen.forRange("i", items2.length, len, (i) => {
        cxt.subschema({ keyword: keyword2, dataProp: i, dataPropType: util_1.Type.Num }, valid);
        if (!it.allErrors)
          gen.if((0, codegen_1.not)(valid), () => gen.break());
      });
    }
  }
  additionalItems.validateAdditionalItems = validateAdditionalItems;
  additionalItems.default = def;
  return additionalItems;
}
var prefixItems = {};
var items = {};
var hasRequiredItems;
function requireItems() {
  if (hasRequiredItems) return items;
  hasRequiredItems = 1;
  Object.defineProperty(items, "__esModule", { value: true });
  items.validateTuple = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const code_1 = /* @__PURE__ */ requireCode();
  const def = {
    keyword: "items",
    type: "array",
    schemaType: ["object", "array", "boolean"],
    before: "uniqueItems",
    code(cxt) {
      const { schema, it } = cxt;
      if (Array.isArray(schema))
        return validateTuple(cxt, "additionalItems", schema);
      it.items = true;
      if ((0, util_1.alwaysValidSchema)(it, schema))
        return;
      cxt.ok((0, code_1.validateArray)(cxt));
    }
  };
  function validateTuple(cxt, extraItems, schArr = cxt.schema) {
    const { gen, parentSchema, data, keyword: keyword2, it } = cxt;
    checkStrictTuple(parentSchema);
    if (it.opts.unevaluated && schArr.length && it.items !== true) {
      it.items = util_1.mergeEvaluated.items(gen, schArr.length, it.items);
    }
    const valid = gen.name("valid");
    const len = gen.const("len", (0, codegen_1._)`${data}.length`);
    schArr.forEach((sch, i) => {
      if ((0, util_1.alwaysValidSchema)(it, sch))
        return;
      gen.if((0, codegen_1._)`${len} > ${i}`, () => cxt.subschema({
        keyword: keyword2,
        schemaProp: i,
        dataProp: i
      }, valid));
      cxt.ok(valid);
    });
    function checkStrictTuple(sch) {
      const { opts, errSchemaPath } = it;
      const l = schArr.length;
      const fullTuple = l === sch.minItems && (l === sch.maxItems || sch[extraItems] === false);
      if (opts.strictTuples && !fullTuple) {
        const msg = `"${keyword2}" is ${l}-tuple, but minItems or maxItems/${extraItems} are not specified or different at path "${errSchemaPath}"`;
        (0, util_1.checkStrictMode)(it, msg, opts.strictTuples);
      }
    }
  }
  items.validateTuple = validateTuple;
  items.default = def;
  return items;
}
var hasRequiredPrefixItems;
function requirePrefixItems() {
  if (hasRequiredPrefixItems) return prefixItems;
  hasRequiredPrefixItems = 1;
  Object.defineProperty(prefixItems, "__esModule", { value: true });
  const items_1 = /* @__PURE__ */ requireItems();
  const def = {
    keyword: "prefixItems",
    type: "array",
    schemaType: ["array"],
    before: "uniqueItems",
    code: (cxt) => (0, items_1.validateTuple)(cxt, "items")
  };
  prefixItems.default = def;
  return prefixItems;
}
var items2020 = {};
var hasRequiredItems2020;
function requireItems2020() {
  if (hasRequiredItems2020) return items2020;
  hasRequiredItems2020 = 1;
  Object.defineProperty(items2020, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const code_1 = /* @__PURE__ */ requireCode();
  const additionalItems_1 = /* @__PURE__ */ requireAdditionalItems();
  const error = {
    message: ({ params: { len } }) => (0, codegen_1.str)`must NOT have more than ${len} items`,
    params: ({ params: { len } }) => (0, codegen_1._)`{limit: ${len}}`
  };
  const def = {
    keyword: "items",
    type: "array",
    schemaType: ["object", "boolean"],
    before: "uniqueItems",
    error,
    code(cxt) {
      const { schema, parentSchema, it } = cxt;
      const { prefixItems: prefixItems2 } = parentSchema;
      it.items = true;
      if ((0, util_1.alwaysValidSchema)(it, schema))
        return;
      if (prefixItems2)
        (0, additionalItems_1.validateAdditionalItems)(cxt, prefixItems2);
      else
        cxt.ok((0, code_1.validateArray)(cxt));
    }
  };
  items2020.default = def;
  return items2020;
}
var contains = {};
var hasRequiredContains;
function requireContains() {
  if (hasRequiredContains) return contains;
  hasRequiredContains = 1;
  Object.defineProperty(contains, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: ({ params: { min, max } }) => max === void 0 ? (0, codegen_1.str)`must contain at least ${min} valid item(s)` : (0, codegen_1.str)`must contain at least ${min} and no more than ${max} valid item(s)`,
    params: ({ params: { min, max } }) => max === void 0 ? (0, codegen_1._)`{minContains: ${min}}` : (0, codegen_1._)`{minContains: ${min}, maxContains: ${max}}`
  };
  const def = {
    keyword: "contains",
    type: "array",
    schemaType: ["object", "boolean"],
    before: "uniqueItems",
    trackErrors: true,
    error,
    code(cxt) {
      const { gen, schema, parentSchema, data, it } = cxt;
      let min;
      let max;
      const { minContains, maxContains } = parentSchema;
      if (it.opts.next) {
        min = minContains === void 0 ? 1 : minContains;
        max = maxContains;
      } else {
        min = 1;
      }
      const len = gen.const("len", (0, codegen_1._)`${data}.length`);
      cxt.setParams({ min, max });
      if (max === void 0 && min === 0) {
        (0, util_1.checkStrictMode)(it, `"minContains" == 0 without "maxContains": "contains" keyword ignored`);
        return;
      }
      if (max !== void 0 && min > max) {
        (0, util_1.checkStrictMode)(it, `"minContains" > "maxContains" is always invalid`);
        cxt.fail();
        return;
      }
      if ((0, util_1.alwaysValidSchema)(it, schema)) {
        let cond = (0, codegen_1._)`${len} >= ${min}`;
        if (max !== void 0)
          cond = (0, codegen_1._)`${cond} && ${len} <= ${max}`;
        cxt.pass(cond);
        return;
      }
      it.items = true;
      const valid = gen.name("valid");
      if (max === void 0 && min === 1) {
        validateItems(valid, () => gen.if(valid, () => gen.break()));
      } else if (min === 0) {
        gen.let(valid, true);
        if (max !== void 0)
          gen.if((0, codegen_1._)`${data}.length > 0`, validateItemsWithCount);
      } else {
        gen.let(valid, false);
        validateItemsWithCount();
      }
      cxt.result(valid, () => cxt.reset());
      function validateItemsWithCount() {
        const schValid = gen.name("_valid");
        const count = gen.let("count", 0);
        validateItems(schValid, () => gen.if(schValid, () => checkLimits(count)));
      }
      function validateItems(_valid, block) {
        gen.forRange("i", 0, len, (i) => {
          cxt.subschema({
            keyword: "contains",
            dataProp: i,
            dataPropType: util_1.Type.Num,
            compositeRule: true
          }, _valid);
          block();
        });
      }
      function checkLimits(count) {
        gen.code((0, codegen_1._)`${count}++`);
        if (max === void 0) {
          gen.if((0, codegen_1._)`${count} >= ${min}`, () => gen.assign(valid, true).break());
        } else {
          gen.if((0, codegen_1._)`${count} > ${max}`, () => gen.assign(valid, false).break());
          if (min === 1)
            gen.assign(valid, true);
          else
            gen.if((0, codegen_1._)`${count} >= ${min}`, () => gen.assign(valid, true));
        }
      }
    }
  };
  contains.default = def;
  return contains;
}
var dependencies = {};
var hasRequiredDependencies;
function requireDependencies() {
  if (hasRequiredDependencies) return dependencies;
  hasRequiredDependencies = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.validateSchemaDeps = exports2.validatePropertyDeps = exports2.error = void 0;
    const codegen_1 = /* @__PURE__ */ requireCodegen();
    const util_1 = /* @__PURE__ */ requireUtil();
    const code_1 = /* @__PURE__ */ requireCode();
    exports2.error = {
      message: ({ params: { property, depsCount, deps } }) => {
        const property_ies = depsCount === 1 ? "property" : "properties";
        return (0, codegen_1.str)`must have ${property_ies} ${deps} when property ${property} is present`;
      },
      params: ({ params: { property, depsCount, deps, missingProperty } }) => (0, codegen_1._)`{property: ${property},
    missingProperty: ${missingProperty},
    depsCount: ${depsCount},
    deps: ${deps}}`
      // TODO change to reference
    };
    const def = {
      keyword: "dependencies",
      type: "object",
      schemaType: "object",
      error: exports2.error,
      code(cxt) {
        const [propDeps, schDeps] = splitDependencies(cxt);
        validatePropertyDeps(cxt, propDeps);
        validateSchemaDeps(cxt, schDeps);
      }
    };
    function splitDependencies({ schema }) {
      const propertyDeps = {};
      const schemaDeps = {};
      for (const key in schema) {
        if (key === "__proto__")
          continue;
        const deps = Array.isArray(schema[key]) ? propertyDeps : schemaDeps;
        deps[key] = schema[key];
      }
      return [propertyDeps, schemaDeps];
    }
    function validatePropertyDeps(cxt, propertyDeps = cxt.schema) {
      const { gen, data, it } = cxt;
      if (Object.keys(propertyDeps).length === 0)
        return;
      const missing = gen.let("missing");
      for (const prop in propertyDeps) {
        const deps = propertyDeps[prop];
        if (deps.length === 0)
          continue;
        const hasProperty = (0, code_1.propertyInData)(gen, data, prop, it.opts.ownProperties);
        cxt.setParams({
          property: prop,
          depsCount: deps.length,
          deps: deps.join(", ")
        });
        if (it.allErrors) {
          gen.if(hasProperty, () => {
            for (const depProp of deps) {
              (0, code_1.checkReportMissingProp)(cxt, depProp);
            }
          });
        } else {
          gen.if((0, codegen_1._)`${hasProperty} && (${(0, code_1.checkMissingProp)(cxt, deps, missing)})`);
          (0, code_1.reportMissingProp)(cxt, missing);
          gen.else();
        }
      }
    }
    exports2.validatePropertyDeps = validatePropertyDeps;
    function validateSchemaDeps(cxt, schemaDeps = cxt.schema) {
      const { gen, data, keyword: keyword2, it } = cxt;
      const valid = gen.name("valid");
      for (const prop in schemaDeps) {
        if ((0, util_1.alwaysValidSchema)(it, schemaDeps[prop]))
          continue;
        gen.if(
          (0, code_1.propertyInData)(gen, data, prop, it.opts.ownProperties),
          () => {
            const schCxt = cxt.subschema({ keyword: keyword2, schemaProp: prop }, valid);
            cxt.mergeValidEvaluated(schCxt, valid);
          },
          () => gen.var(valid, true)
          // TODO var
        );
        cxt.ok(valid);
      }
    }
    exports2.validateSchemaDeps = validateSchemaDeps;
    exports2.default = def;
  })(dependencies);
  return dependencies;
}
var propertyNames = {};
var hasRequiredPropertyNames;
function requirePropertyNames() {
  if (hasRequiredPropertyNames) return propertyNames;
  hasRequiredPropertyNames = 1;
  Object.defineProperty(propertyNames, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: "property name must be valid",
    params: ({ params }) => (0, codegen_1._)`{propertyName: ${params.propertyName}}`
  };
  const def = {
    keyword: "propertyNames",
    type: "object",
    schemaType: ["object", "boolean"],
    error,
    code(cxt) {
      const { gen, schema, data, it } = cxt;
      if ((0, util_1.alwaysValidSchema)(it, schema))
        return;
      const valid = gen.name("valid");
      gen.forIn("key", data, (key) => {
        cxt.setParams({ propertyName: key });
        cxt.subschema({
          keyword: "propertyNames",
          data: key,
          dataTypes: ["string"],
          propertyName: key,
          compositeRule: true
        }, valid);
        gen.if((0, codegen_1.not)(valid), () => {
          cxt.error(true);
          if (!it.allErrors)
            gen.break();
        });
      });
      cxt.ok(valid);
    }
  };
  propertyNames.default = def;
  return propertyNames;
}
var additionalProperties$6 = {};
var hasRequiredAdditionalProperties;
function requireAdditionalProperties() {
  if (hasRequiredAdditionalProperties) return additionalProperties$6;
  hasRequiredAdditionalProperties = 1;
  Object.defineProperty(additionalProperties$6, "__esModule", { value: true });
  const code_1 = /* @__PURE__ */ requireCode();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: "must NOT have additional properties",
    params: ({ params }) => (0, codegen_1._)`{additionalProperty: ${params.additionalProperty}}`
  };
  const def = {
    keyword: "additionalProperties",
    type: ["object"],
    schemaType: ["boolean", "object"],
    allowUndefined: true,
    trackErrors: true,
    error,
    code(cxt) {
      const { gen, schema, parentSchema, data, errsCount, it } = cxt;
      if (!errsCount)
        throw new Error("ajv implementation error");
      const { allErrors, opts } = it;
      it.props = true;
      if (opts.removeAdditional !== "all" && (0, util_1.alwaysValidSchema)(it, schema))
        return;
      const props = (0, code_1.allSchemaProperties)(parentSchema.properties);
      const patProps = (0, code_1.allSchemaProperties)(parentSchema.patternProperties);
      checkAdditionalProperties();
      cxt.ok((0, codegen_1._)`${errsCount} === ${names_1.default.errors}`);
      function checkAdditionalProperties() {
        gen.forIn("key", data, (key) => {
          if (!props.length && !patProps.length)
            additionalPropertyCode(key);
          else
            gen.if(isAdditional(key), () => additionalPropertyCode(key));
        });
      }
      function isAdditional(key) {
        let definedProp;
        if (props.length > 8) {
          const propsSchema = (0, util_1.schemaRefOrVal)(it, parentSchema.properties, "properties");
          definedProp = (0, code_1.isOwnProperty)(gen, propsSchema, key);
        } else if (props.length) {
          definedProp = (0, codegen_1.or)(...props.map((p) => (0, codegen_1._)`${key} === ${p}`));
        } else {
          definedProp = codegen_1.nil;
        }
        if (patProps.length) {
          definedProp = (0, codegen_1.or)(definedProp, ...patProps.map((p) => (0, codegen_1._)`${(0, code_1.usePattern)(cxt, p)}.test(${key})`));
        }
        return (0, codegen_1.not)(definedProp);
      }
      function deleteAdditional(key) {
        gen.code((0, codegen_1._)`delete ${data}[${key}]`);
      }
      function additionalPropertyCode(key) {
        if (opts.removeAdditional === "all" || opts.removeAdditional && schema === false) {
          deleteAdditional(key);
          return;
        }
        if (schema === false) {
          cxt.setParams({ additionalProperty: key });
          cxt.error();
          if (!allErrors)
            gen.break();
          return;
        }
        if (typeof schema == "object" && !(0, util_1.alwaysValidSchema)(it, schema)) {
          const valid = gen.name("valid");
          if (opts.removeAdditional === "failing") {
            applyAdditionalSchema(key, valid, false);
            gen.if((0, codegen_1.not)(valid), () => {
              cxt.reset();
              deleteAdditional(key);
            });
          } else {
            applyAdditionalSchema(key, valid);
            if (!allErrors)
              gen.if((0, codegen_1.not)(valid), () => gen.break());
          }
        }
      }
      function applyAdditionalSchema(key, valid, errors2) {
        const subschema2 = {
          keyword: "additionalProperties",
          dataProp: key,
          dataPropType: util_1.Type.Str
        };
        if (errors2 === false) {
          Object.assign(subschema2, {
            compositeRule: true,
            createErrors: false,
            allErrors: false
          });
        }
        cxt.subschema(subschema2, valid);
      }
    }
  };
  additionalProperties$6.default = def;
  return additionalProperties$6;
}
var properties$f = {};
var hasRequiredProperties;
function requireProperties() {
  if (hasRequiredProperties) return properties$f;
  hasRequiredProperties = 1;
  Object.defineProperty(properties$f, "__esModule", { value: true });
  const validate_1 = /* @__PURE__ */ requireValidate();
  const code_1 = /* @__PURE__ */ requireCode();
  const util_1 = /* @__PURE__ */ requireUtil();
  const additionalProperties_1 = /* @__PURE__ */ requireAdditionalProperties();
  const def = {
    keyword: "properties",
    type: "object",
    schemaType: "object",
    code(cxt) {
      const { gen, schema, parentSchema, data, it } = cxt;
      if (it.opts.removeAdditional === "all" && parentSchema.additionalProperties === void 0) {
        additionalProperties_1.default.code(new validate_1.KeywordCxt(it, additionalProperties_1.default, "additionalProperties"));
      }
      const allProps = (0, code_1.allSchemaProperties)(schema);
      for (const prop of allProps) {
        it.definedProperties.add(prop);
      }
      if (it.opts.unevaluated && allProps.length && it.props !== true) {
        it.props = util_1.mergeEvaluated.props(gen, (0, util_1.toHash)(allProps), it.props);
      }
      const properties2 = allProps.filter((p) => !(0, util_1.alwaysValidSchema)(it, schema[p]));
      if (properties2.length === 0)
        return;
      const valid = gen.name("valid");
      for (const prop of properties2) {
        if (hasDefault(prop)) {
          applyPropertySchema(prop);
        } else {
          gen.if((0, code_1.propertyInData)(gen, data, prop, it.opts.ownProperties));
          applyPropertySchema(prop);
          if (!it.allErrors)
            gen.else().var(valid, true);
          gen.endIf();
        }
        cxt.it.definedProperties.add(prop);
        cxt.ok(valid);
      }
      function hasDefault(prop) {
        return it.opts.useDefaults && !it.compositeRule && schema[prop].default !== void 0;
      }
      function applyPropertySchema(prop) {
        cxt.subschema({
          keyword: "properties",
          schemaProp: prop,
          dataProp: prop
        }, valid);
      }
    }
  };
  properties$f.default = def;
  return properties$f;
}
var patternProperties = {};
var hasRequiredPatternProperties;
function requirePatternProperties() {
  if (hasRequiredPatternProperties) return patternProperties;
  hasRequiredPatternProperties = 1;
  Object.defineProperty(patternProperties, "__esModule", { value: true });
  const code_1 = /* @__PURE__ */ requireCode();
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const util_2 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: "patternProperties",
    type: "object",
    schemaType: "object",
    code(cxt) {
      const { gen, schema, data, parentSchema, it } = cxt;
      const { opts } = it;
      const patterns = (0, code_1.allSchemaProperties)(schema);
      const alwaysValidPatterns = patterns.filter((p) => (0, util_1.alwaysValidSchema)(it, schema[p]));
      if (patterns.length === 0 || alwaysValidPatterns.length === patterns.length && (!it.opts.unevaluated || it.props === true)) {
        return;
      }
      const checkProperties = opts.strictSchema && !opts.allowMatchingProperties && parentSchema.properties;
      const valid = gen.name("valid");
      if (it.props !== true && !(it.props instanceof codegen_1.Name)) {
        it.props = (0, util_2.evaluatedPropsToName)(gen, it.props);
      }
      const { props } = it;
      validatePatternProperties();
      function validatePatternProperties() {
        for (const pat of patterns) {
          if (checkProperties)
            checkMatchingProperties(pat);
          if (it.allErrors) {
            validateProperties(pat);
          } else {
            gen.var(valid, true);
            validateProperties(pat);
            gen.if(valid);
          }
        }
      }
      function checkMatchingProperties(pat) {
        for (const prop in checkProperties) {
          if (new RegExp(pat).test(prop)) {
            (0, util_1.checkStrictMode)(it, `property ${prop} matches pattern ${pat} (use allowMatchingProperties)`);
          }
        }
      }
      function validateProperties(pat) {
        gen.forIn("key", data, (key) => {
          gen.if((0, codegen_1._)`${(0, code_1.usePattern)(cxt, pat)}.test(${key})`, () => {
            const alwaysValid = alwaysValidPatterns.includes(pat);
            if (!alwaysValid) {
              cxt.subschema({
                keyword: "patternProperties",
                schemaProp: pat,
                dataProp: key,
                dataPropType: util_2.Type.Str
              }, valid);
            }
            if (it.opts.unevaluated && props !== true) {
              gen.assign((0, codegen_1._)`${props}[${key}]`, true);
            } else if (!alwaysValid && !it.allErrors) {
              gen.if((0, codegen_1.not)(valid), () => gen.break());
            }
          });
        });
      }
    }
  };
  patternProperties.default = def;
  return patternProperties;
}
var not = {};
var hasRequiredNot;
function requireNot() {
  if (hasRequiredNot) return not;
  hasRequiredNot = 1;
  Object.defineProperty(not, "__esModule", { value: true });
  const util_1 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: "not",
    schemaType: ["object", "boolean"],
    trackErrors: true,
    code(cxt) {
      const { gen, schema, it } = cxt;
      if ((0, util_1.alwaysValidSchema)(it, schema)) {
        cxt.fail();
        return;
      }
      const valid = gen.name("valid");
      cxt.subschema({
        keyword: "not",
        compositeRule: true,
        createErrors: false,
        allErrors: false
      }, valid);
      cxt.failResult(valid, () => cxt.reset(), () => cxt.error());
    },
    error: { message: "must NOT be valid" }
  };
  not.default = def;
  return not;
}
var anyOf = {};
var hasRequiredAnyOf;
function requireAnyOf() {
  if (hasRequiredAnyOf) return anyOf;
  hasRequiredAnyOf = 1;
  Object.defineProperty(anyOf, "__esModule", { value: true });
  const code_1 = /* @__PURE__ */ requireCode();
  const def = {
    keyword: "anyOf",
    schemaType: "array",
    trackErrors: true,
    code: code_1.validateUnion,
    error: { message: "must match a schema in anyOf" }
  };
  anyOf.default = def;
  return anyOf;
}
var oneOf = {};
var hasRequiredOneOf;
function requireOneOf() {
  if (hasRequiredOneOf) return oneOf;
  hasRequiredOneOf = 1;
  Object.defineProperty(oneOf, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: "must match exactly one schema in oneOf",
    params: ({ params }) => (0, codegen_1._)`{passingSchemas: ${params.passing}}`
  };
  const def = {
    keyword: "oneOf",
    schemaType: "array",
    trackErrors: true,
    error,
    code(cxt) {
      const { gen, schema, parentSchema, it } = cxt;
      if (!Array.isArray(schema))
        throw new Error("ajv implementation error");
      if (it.opts.discriminator && parentSchema.discriminator)
        return;
      const schArr = schema;
      const valid = gen.let("valid", false);
      const passing = gen.let("passing", null);
      const schValid = gen.name("_valid");
      cxt.setParams({ passing });
      gen.block(validateOneOf);
      cxt.result(valid, () => cxt.reset(), () => cxt.error(true));
      function validateOneOf() {
        schArr.forEach((sch, i) => {
          let schCxt;
          if ((0, util_1.alwaysValidSchema)(it, sch)) {
            gen.var(schValid, true);
          } else {
            schCxt = cxt.subschema({
              keyword: "oneOf",
              schemaProp: i,
              compositeRule: true
            }, schValid);
          }
          if (i > 0) {
            gen.if((0, codegen_1._)`${schValid} && ${valid}`).assign(valid, false).assign(passing, (0, codegen_1._)`[${passing}, ${i}]`).else();
          }
          gen.if(schValid, () => {
            gen.assign(valid, true);
            gen.assign(passing, i);
            if (schCxt)
              cxt.mergeEvaluated(schCxt, codegen_1.Name);
          });
        });
      }
    }
  };
  oneOf.default = def;
  return oneOf;
}
var allOf$1 = {};
var hasRequiredAllOf;
function requireAllOf() {
  if (hasRequiredAllOf) return allOf$1;
  hasRequiredAllOf = 1;
  Object.defineProperty(allOf$1, "__esModule", { value: true });
  const util_1 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: "allOf",
    schemaType: "array",
    code(cxt) {
      const { gen, schema, it } = cxt;
      if (!Array.isArray(schema))
        throw new Error("ajv implementation error");
      const valid = gen.name("valid");
      schema.forEach((sch, i) => {
        if ((0, util_1.alwaysValidSchema)(it, sch))
          return;
        const schCxt = cxt.subschema({ keyword: "allOf", schemaProp: i }, valid);
        cxt.ok(valid);
        cxt.mergeEvaluated(schCxt);
      });
    }
  };
  allOf$1.default = def;
  return allOf$1;
}
var _if = {};
var hasRequired_if;
function require_if() {
  if (hasRequired_if) return _if;
  hasRequired_if = 1;
  Object.defineProperty(_if, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: ({ params }) => (0, codegen_1.str)`must match "${params.ifClause}" schema`,
    params: ({ params }) => (0, codegen_1._)`{failingKeyword: ${params.ifClause}}`
  };
  const def = {
    keyword: "if",
    schemaType: ["object", "boolean"],
    trackErrors: true,
    error,
    code(cxt) {
      const { gen, parentSchema, it } = cxt;
      if (parentSchema.then === void 0 && parentSchema.else === void 0) {
        (0, util_1.checkStrictMode)(it, '"if" without "then" and "else" is ignored');
      }
      const hasThen = hasSchema(it, "then");
      const hasElse = hasSchema(it, "else");
      if (!hasThen && !hasElse)
        return;
      const valid = gen.let("valid", true);
      const schValid = gen.name("_valid");
      validateIf();
      cxt.reset();
      if (hasThen && hasElse) {
        const ifClause = gen.let("ifClause");
        cxt.setParams({ ifClause });
        gen.if(schValid, validateClause("then", ifClause), validateClause("else", ifClause));
      } else if (hasThen) {
        gen.if(schValid, validateClause("then"));
      } else {
        gen.if((0, codegen_1.not)(schValid), validateClause("else"));
      }
      cxt.pass(valid, () => cxt.error(true));
      function validateIf() {
        const schCxt = cxt.subschema({
          keyword: "if",
          compositeRule: true,
          createErrors: false,
          allErrors: false
        }, schValid);
        cxt.mergeEvaluated(schCxt);
      }
      function validateClause(keyword2, ifClause) {
        return () => {
          const schCxt = cxt.subschema({ keyword: keyword2 }, schValid);
          gen.assign(valid, schValid);
          cxt.mergeValidEvaluated(schCxt, valid);
          if (ifClause)
            gen.assign(ifClause, (0, codegen_1._)`${keyword2}`);
          else
            cxt.setParams({ ifClause: keyword2 });
        };
      }
    }
  };
  function hasSchema(it, keyword2) {
    const schema = it.schema[keyword2];
    return schema !== void 0 && !(0, util_1.alwaysValidSchema)(it, schema);
  }
  _if.default = def;
  return _if;
}
var thenElse = {};
var hasRequiredThenElse;
function requireThenElse() {
  if (hasRequiredThenElse) return thenElse;
  hasRequiredThenElse = 1;
  Object.defineProperty(thenElse, "__esModule", { value: true });
  const util_1 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: ["then", "else"],
    schemaType: ["object", "boolean"],
    code({ keyword: keyword2, parentSchema, it }) {
      if (parentSchema.if === void 0)
        (0, util_1.checkStrictMode)(it, `"${keyword2}" without "if" is ignored`);
    }
  };
  thenElse.default = def;
  return thenElse;
}
var hasRequiredApplicator;
function requireApplicator() {
  if (hasRequiredApplicator) return applicator;
  hasRequiredApplicator = 1;
  Object.defineProperty(applicator, "__esModule", { value: true });
  const additionalItems_1 = /* @__PURE__ */ requireAdditionalItems();
  const prefixItems_1 = /* @__PURE__ */ requirePrefixItems();
  const items_1 = /* @__PURE__ */ requireItems();
  const items2020_1 = /* @__PURE__ */ requireItems2020();
  const contains_1 = /* @__PURE__ */ requireContains();
  const dependencies_1 = /* @__PURE__ */ requireDependencies();
  const propertyNames_1 = /* @__PURE__ */ requirePropertyNames();
  const additionalProperties_1 = /* @__PURE__ */ requireAdditionalProperties();
  const properties_1 = /* @__PURE__ */ requireProperties();
  const patternProperties_1 = /* @__PURE__ */ requirePatternProperties();
  const not_1 = /* @__PURE__ */ requireNot();
  const anyOf_1 = /* @__PURE__ */ requireAnyOf();
  const oneOf_1 = /* @__PURE__ */ requireOneOf();
  const allOf_1 = /* @__PURE__ */ requireAllOf();
  const if_1 = /* @__PURE__ */ require_if();
  const thenElse_1 = /* @__PURE__ */ requireThenElse();
  function getApplicator(draft20202 = false) {
    const applicator2 = [
      // any
      not_1.default,
      anyOf_1.default,
      oneOf_1.default,
      allOf_1.default,
      if_1.default,
      thenElse_1.default,
      // object
      propertyNames_1.default,
      additionalProperties_1.default,
      dependencies_1.default,
      properties_1.default,
      patternProperties_1.default
    ];
    if (draft20202)
      applicator2.push(prefixItems_1.default, items2020_1.default);
    else
      applicator2.push(additionalItems_1.default, items_1.default);
    applicator2.push(contains_1.default);
    return applicator2;
  }
  applicator.default = getApplicator;
  return applicator;
}
var dynamic = {};
var dynamicAnchor = {};
var hasRequiredDynamicAnchor;
function requireDynamicAnchor() {
  if (hasRequiredDynamicAnchor) return dynamicAnchor;
  hasRequiredDynamicAnchor = 1;
  Object.defineProperty(dynamicAnchor, "__esModule", { value: true });
  dynamicAnchor.dynamicAnchor = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const compile_1 = /* @__PURE__ */ requireCompile();
  const ref_1 = /* @__PURE__ */ requireRef();
  const def = {
    keyword: "$dynamicAnchor",
    schemaType: "string",
    code: (cxt) => dynamicAnchor$1(cxt, cxt.schema)
  };
  function dynamicAnchor$1(cxt, anchor) {
    const { gen, it } = cxt;
    it.schemaEnv.root.dynamicAnchors[anchor] = true;
    const v = (0, codegen_1._)`${names_1.default.dynamicAnchors}${(0, codegen_1.getProperty)(anchor)}`;
    const validate2 = it.errSchemaPath === "#" ? it.validateName : _getValidate(cxt);
    gen.if((0, codegen_1._)`!${v}`, () => gen.assign(v, validate2));
  }
  dynamicAnchor.dynamicAnchor = dynamicAnchor$1;
  function _getValidate(cxt) {
    const { schemaEnv, schema, self } = cxt.it;
    const { root, baseId, localRefs, meta } = schemaEnv.root;
    const { schemaId } = self.opts;
    const sch = new compile_1.SchemaEnv({ schema, schemaId, root, baseId, localRefs, meta });
    compile_1.compileSchema.call(self, sch);
    return (0, ref_1.getValidate)(cxt, sch);
  }
  dynamicAnchor.default = def;
  return dynamicAnchor;
}
var dynamicRef = {};
var hasRequiredDynamicRef;
function requireDynamicRef() {
  if (hasRequiredDynamicRef) return dynamicRef;
  hasRequiredDynamicRef = 1;
  Object.defineProperty(dynamicRef, "__esModule", { value: true });
  dynamicRef.dynamicRef = void 0;
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const names_1 = /* @__PURE__ */ requireNames();
  const ref_1 = /* @__PURE__ */ requireRef();
  const def = {
    keyword: "$dynamicRef",
    schemaType: "string",
    code: (cxt) => dynamicRef$1(cxt, cxt.schema)
  };
  function dynamicRef$1(cxt, ref2) {
    const { gen, keyword: keyword2, it } = cxt;
    if (ref2[0] !== "#")
      throw new Error(`"${keyword2}" only supports hash fragment reference`);
    const anchor = ref2.slice(1);
    if (it.allErrors) {
      _dynamicRef();
    } else {
      const valid = gen.let("valid", false);
      _dynamicRef(valid);
      cxt.ok(valid);
    }
    function _dynamicRef(valid) {
      if (it.schemaEnv.root.dynamicAnchors[anchor]) {
        const v = gen.let("_v", (0, codegen_1._)`${names_1.default.dynamicAnchors}${(0, codegen_1.getProperty)(anchor)}`);
        gen.if(v, _callRef(v, valid), _callRef(it.validateName, valid));
      } else {
        _callRef(it.validateName, valid)();
      }
    }
    function _callRef(validate2, valid) {
      return valid ? () => gen.block(() => {
        (0, ref_1.callRef)(cxt, validate2);
        gen.let(valid, true);
      }) : () => (0, ref_1.callRef)(cxt, validate2);
    }
  }
  dynamicRef.dynamicRef = dynamicRef$1;
  dynamicRef.default = def;
  return dynamicRef;
}
var recursiveAnchor = {};
var hasRequiredRecursiveAnchor;
function requireRecursiveAnchor() {
  if (hasRequiredRecursiveAnchor) return recursiveAnchor;
  hasRequiredRecursiveAnchor = 1;
  Object.defineProperty(recursiveAnchor, "__esModule", { value: true });
  const dynamicAnchor_1 = /* @__PURE__ */ requireDynamicAnchor();
  const util_1 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: "$recursiveAnchor",
    schemaType: "boolean",
    code(cxt) {
      if (cxt.schema)
        (0, dynamicAnchor_1.dynamicAnchor)(cxt, "");
      else
        (0, util_1.checkStrictMode)(cxt.it, "$recursiveAnchor: false is ignored");
    }
  };
  recursiveAnchor.default = def;
  return recursiveAnchor;
}
var recursiveRef = {};
var hasRequiredRecursiveRef;
function requireRecursiveRef() {
  if (hasRequiredRecursiveRef) return recursiveRef;
  hasRequiredRecursiveRef = 1;
  Object.defineProperty(recursiveRef, "__esModule", { value: true });
  const dynamicRef_1 = /* @__PURE__ */ requireDynamicRef();
  const def = {
    keyword: "$recursiveRef",
    schemaType: "string",
    code: (cxt) => (0, dynamicRef_1.dynamicRef)(cxt, cxt.schema)
  };
  recursiveRef.default = def;
  return recursiveRef;
}
var hasRequiredDynamic;
function requireDynamic() {
  if (hasRequiredDynamic) return dynamic;
  hasRequiredDynamic = 1;
  Object.defineProperty(dynamic, "__esModule", { value: true });
  const dynamicAnchor_1 = /* @__PURE__ */ requireDynamicAnchor();
  const dynamicRef_1 = /* @__PURE__ */ requireDynamicRef();
  const recursiveAnchor_1 = /* @__PURE__ */ requireRecursiveAnchor();
  const recursiveRef_1 = /* @__PURE__ */ requireRecursiveRef();
  const dynamic$1 = [dynamicAnchor_1.default, dynamicRef_1.default, recursiveAnchor_1.default, recursiveRef_1.default];
  dynamic.default = dynamic$1;
  return dynamic;
}
var next = {};
var dependentRequired = {};
var hasRequiredDependentRequired;
function requireDependentRequired() {
  if (hasRequiredDependentRequired) return dependentRequired;
  hasRequiredDependentRequired = 1;
  Object.defineProperty(dependentRequired, "__esModule", { value: true });
  const dependencies_1 = /* @__PURE__ */ requireDependencies();
  const def = {
    keyword: "dependentRequired",
    type: "object",
    schemaType: "object",
    error: dependencies_1.error,
    code: (cxt) => (0, dependencies_1.validatePropertyDeps)(cxt)
  };
  dependentRequired.default = def;
  return dependentRequired;
}
var dependentSchemas = {};
var hasRequiredDependentSchemas;
function requireDependentSchemas() {
  if (hasRequiredDependentSchemas) return dependentSchemas;
  hasRequiredDependentSchemas = 1;
  Object.defineProperty(dependentSchemas, "__esModule", { value: true });
  const dependencies_1 = /* @__PURE__ */ requireDependencies();
  const def = {
    keyword: "dependentSchemas",
    type: "object",
    schemaType: "object",
    code: (cxt) => (0, dependencies_1.validateSchemaDeps)(cxt)
  };
  dependentSchemas.default = def;
  return dependentSchemas;
}
var limitContains = {};
var hasRequiredLimitContains;
function requireLimitContains() {
  if (hasRequiredLimitContains) return limitContains;
  hasRequiredLimitContains = 1;
  Object.defineProperty(limitContains, "__esModule", { value: true });
  const util_1 = /* @__PURE__ */ requireUtil();
  const def = {
    keyword: ["maxContains", "minContains"],
    type: "array",
    schemaType: "number",
    code({ keyword: keyword2, parentSchema, it }) {
      if (parentSchema.contains === void 0) {
        (0, util_1.checkStrictMode)(it, `"${keyword2}" without "contains" is ignored`);
      }
    }
  };
  limitContains.default = def;
  return limitContains;
}
var hasRequiredNext;
function requireNext() {
  if (hasRequiredNext) return next;
  hasRequiredNext = 1;
  Object.defineProperty(next, "__esModule", { value: true });
  const dependentRequired_1 = /* @__PURE__ */ requireDependentRequired();
  const dependentSchemas_1 = /* @__PURE__ */ requireDependentSchemas();
  const limitContains_1 = /* @__PURE__ */ requireLimitContains();
  const next$1 = [dependentRequired_1.default, dependentSchemas_1.default, limitContains_1.default];
  next.default = next$1;
  return next;
}
var unevaluated = {};
var unevaluatedProperties = {};
var hasRequiredUnevaluatedProperties;
function requireUnevaluatedProperties() {
  if (hasRequiredUnevaluatedProperties) return unevaluatedProperties;
  hasRequiredUnevaluatedProperties = 1;
  Object.defineProperty(unevaluatedProperties, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const names_1 = /* @__PURE__ */ requireNames();
  const error = {
    message: "must NOT have unevaluated properties",
    params: ({ params }) => (0, codegen_1._)`{unevaluatedProperty: ${params.unevaluatedProperty}}`
  };
  const def = {
    keyword: "unevaluatedProperties",
    type: "object",
    schemaType: ["boolean", "object"],
    trackErrors: true,
    error,
    code(cxt) {
      const { gen, schema, data, errsCount, it } = cxt;
      if (!errsCount)
        throw new Error("ajv implementation error");
      const { allErrors, props } = it;
      if (props instanceof codegen_1.Name) {
        gen.if((0, codegen_1._)`${props} !== true`, () => gen.forIn("key", data, (key) => gen.if(unevaluatedDynamic(props, key), () => unevaluatedPropCode(key))));
      } else if (props !== true) {
        gen.forIn("key", data, (key) => props === void 0 ? unevaluatedPropCode(key) : gen.if(unevaluatedStatic(props, key), () => unevaluatedPropCode(key)));
      }
      it.props = true;
      cxt.ok((0, codegen_1._)`${errsCount} === ${names_1.default.errors}`);
      function unevaluatedPropCode(key) {
        if (schema === false) {
          cxt.setParams({ unevaluatedProperty: key });
          cxt.error();
          if (!allErrors)
            gen.break();
          return;
        }
        if (!(0, util_1.alwaysValidSchema)(it, schema)) {
          const valid = gen.name("valid");
          cxt.subschema({
            keyword: "unevaluatedProperties",
            dataProp: key,
            dataPropType: util_1.Type.Str
          }, valid);
          if (!allErrors)
            gen.if((0, codegen_1.not)(valid), () => gen.break());
        }
      }
      function unevaluatedDynamic(evaluatedProps, key) {
        return (0, codegen_1._)`!${evaluatedProps} || !${evaluatedProps}[${key}]`;
      }
      function unevaluatedStatic(evaluatedProps, key) {
        const ps = [];
        for (const p in evaluatedProps) {
          if (evaluatedProps[p] === true)
            ps.push((0, codegen_1._)`${key} !== ${p}`);
        }
        return (0, codegen_1.and)(...ps);
      }
    }
  };
  unevaluatedProperties.default = def;
  return unevaluatedProperties;
}
var unevaluatedItems = {};
var hasRequiredUnevaluatedItems;
function requireUnevaluatedItems() {
  if (hasRequiredUnevaluatedItems) return unevaluatedItems;
  hasRequiredUnevaluatedItems = 1;
  Object.defineProperty(unevaluatedItems, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: ({ params: { len } }) => (0, codegen_1.str)`must NOT have more than ${len} items`,
    params: ({ params: { len } }) => (0, codegen_1._)`{limit: ${len}}`
  };
  const def = {
    keyword: "unevaluatedItems",
    type: "array",
    schemaType: ["boolean", "object"],
    error,
    code(cxt) {
      const { gen, schema, data, it } = cxt;
      const items2 = it.items || 0;
      if (items2 === true)
        return;
      const len = gen.const("len", (0, codegen_1._)`${data}.length`);
      if (schema === false) {
        cxt.setParams({ len: items2 });
        cxt.fail((0, codegen_1._)`${len} > ${items2}`);
      } else if (typeof schema == "object" && !(0, util_1.alwaysValidSchema)(it, schema)) {
        const valid = gen.var("valid", (0, codegen_1._)`${len} <= ${items2}`);
        gen.if((0, codegen_1.not)(valid), () => validateItems(valid, items2));
        cxt.ok(valid);
      }
      it.items = true;
      function validateItems(valid, from) {
        gen.forRange("i", from, len, (i) => {
          cxt.subschema({ keyword: "unevaluatedItems", dataProp: i, dataPropType: util_1.Type.Num }, valid);
          if (!it.allErrors)
            gen.if((0, codegen_1.not)(valid), () => gen.break());
        });
      }
    }
  };
  unevaluatedItems.default = def;
  return unevaluatedItems;
}
var hasRequiredUnevaluated;
function requireUnevaluated() {
  if (hasRequiredUnevaluated) return unevaluated;
  hasRequiredUnevaluated = 1;
  Object.defineProperty(unevaluated, "__esModule", { value: true });
  const unevaluatedProperties_1 = /* @__PURE__ */ requireUnevaluatedProperties();
  const unevaluatedItems_1 = /* @__PURE__ */ requireUnevaluatedItems();
  const unevaluated$1 = [unevaluatedProperties_1.default, unevaluatedItems_1.default];
  unevaluated.default = unevaluated$1;
  return unevaluated;
}
var format$1 = {};
var format = {};
var hasRequiredFormat$1;
function requireFormat$1() {
  if (hasRequiredFormat$1) return format;
  hasRequiredFormat$1 = 1;
  Object.defineProperty(format, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const error = {
    message: ({ schemaCode }) => (0, codegen_1.str)`must match format "${schemaCode}"`,
    params: ({ schemaCode }) => (0, codegen_1._)`{format: ${schemaCode}}`
  };
  const def = {
    keyword: "format",
    type: ["number", "string"],
    schemaType: "string",
    $data: true,
    error,
    code(cxt, ruleType) {
      const { gen, data, $data, schema, schemaCode, it } = cxt;
      const { opts, errSchemaPath, schemaEnv, self } = it;
      if (!opts.validateFormats)
        return;
      if ($data)
        validate$DataFormat();
      else
        validateFormat();
      function validate$DataFormat() {
        const fmts = gen.scopeValue("formats", {
          ref: self.formats,
          code: opts.code.formats
        });
        const fDef = gen.const("fDef", (0, codegen_1._)`${fmts}[${schemaCode}]`);
        const fType = gen.let("fType");
        const format2 = gen.let("format");
        gen.if((0, codegen_1._)`typeof ${fDef} == "object" && !(${fDef} instanceof RegExp)`, () => gen.assign(fType, (0, codegen_1._)`${fDef}.type || "string"`).assign(format2, (0, codegen_1._)`${fDef}.validate`), () => gen.assign(fType, (0, codegen_1._)`"string"`).assign(format2, fDef));
        cxt.fail$data((0, codegen_1.or)(unknownFmt(), invalidFmt()));
        function unknownFmt() {
          if (opts.strictSchema === false)
            return codegen_1.nil;
          return (0, codegen_1._)`${schemaCode} && !${format2}`;
        }
        function invalidFmt() {
          const callFormat = schemaEnv.$async ? (0, codegen_1._)`(${fDef}.async ? await ${format2}(${data}) : ${format2}(${data}))` : (0, codegen_1._)`${format2}(${data})`;
          const validData = (0, codegen_1._)`(typeof ${format2} == "function" ? ${callFormat} : ${format2}.test(${data}))`;
          return (0, codegen_1._)`${format2} && ${format2} !== true && ${fType} === ${ruleType} && !${validData}`;
        }
      }
      function validateFormat() {
        const formatDef = self.formats[schema];
        if (!formatDef) {
          unknownFormat();
          return;
        }
        if (formatDef === true)
          return;
        const [fmtType, format2, fmtRef] = getFormat(formatDef);
        if (fmtType === ruleType)
          cxt.pass(validCondition());
        function unknownFormat() {
          if (opts.strictSchema === false) {
            self.logger.warn(unknownMsg());
            return;
          }
          throw new Error(unknownMsg());
          function unknownMsg() {
            return `unknown format "${schema}" ignored in schema at path "${errSchemaPath}"`;
          }
        }
        function getFormat(fmtDef) {
          const code2 = fmtDef instanceof RegExp ? (0, codegen_1.regexpCode)(fmtDef) : opts.code.formats ? (0, codegen_1._)`${opts.code.formats}${(0, codegen_1.getProperty)(schema)}` : void 0;
          const fmt = gen.scopeValue("formats", { key: schema, ref: fmtDef, code: code2 });
          if (typeof fmtDef == "object" && !(fmtDef instanceof RegExp)) {
            return [fmtDef.type || "string", fmtDef.validate, (0, codegen_1._)`${fmt}.validate`];
          }
          return ["string", fmtDef, fmt];
        }
        function validCondition() {
          if (typeof formatDef == "object" && !(formatDef instanceof RegExp) && formatDef.async) {
            if (!schemaEnv.$async)
              throw new Error("async format in sync schema");
            return (0, codegen_1._)`await ${fmtRef}(${data})`;
          }
          return typeof format2 == "function" ? (0, codegen_1._)`${fmtRef}(${data})` : (0, codegen_1._)`${fmtRef}.test(${data})`;
        }
      }
    }
  };
  format.default = def;
  return format;
}
var hasRequiredFormat;
function requireFormat() {
  if (hasRequiredFormat) return format$1;
  hasRequiredFormat = 1;
  Object.defineProperty(format$1, "__esModule", { value: true });
  const format_1 = /* @__PURE__ */ requireFormat$1();
  const format2 = [format_1.default];
  format$1.default = format2;
  return format$1;
}
var metadata = {};
var hasRequiredMetadata;
function requireMetadata() {
  if (hasRequiredMetadata) return metadata;
  hasRequiredMetadata = 1;
  Object.defineProperty(metadata, "__esModule", { value: true });
  metadata.contentVocabulary = metadata.metadataVocabulary = void 0;
  metadata.metadataVocabulary = [
    "title",
    "description",
    "default",
    "deprecated",
    "readOnly",
    "writeOnly",
    "examples"
  ];
  metadata.contentVocabulary = [
    "contentMediaType",
    "contentEncoding",
    "contentSchema"
  ];
  return metadata;
}
var hasRequiredDraft2020;
function requireDraft2020() {
  if (hasRequiredDraft2020) return draft2020;
  hasRequiredDraft2020 = 1;
  Object.defineProperty(draft2020, "__esModule", { value: true });
  const core_1 = /* @__PURE__ */ requireCore();
  const validation_1 = /* @__PURE__ */ requireValidation();
  const applicator_1 = /* @__PURE__ */ requireApplicator();
  const dynamic_1 = /* @__PURE__ */ requireDynamic();
  const next_1 = /* @__PURE__ */ requireNext();
  const unevaluated_1 = /* @__PURE__ */ requireUnevaluated();
  const format_1 = /* @__PURE__ */ requireFormat();
  const metadata_1 = /* @__PURE__ */ requireMetadata();
  const draft2020Vocabularies = [
    dynamic_1.default,
    core_1.default,
    validation_1.default,
    (0, applicator_1.default)(true),
    format_1.default,
    metadata_1.metadataVocabulary,
    metadata_1.contentVocabulary,
    next_1.default,
    unevaluated_1.default
  ];
  draft2020.default = draft2020Vocabularies;
  return draft2020;
}
var discriminator = {};
var types = {};
var hasRequiredTypes;
function requireTypes() {
  if (hasRequiredTypes) return types;
  hasRequiredTypes = 1;
  Object.defineProperty(types, "__esModule", { value: true });
  types.DiscrError = void 0;
  var DiscrError;
  (function(DiscrError2) {
    DiscrError2["Tag"] = "tag";
    DiscrError2["Mapping"] = "mapping";
  })(DiscrError || (types.DiscrError = DiscrError = {}));
  return types;
}
var hasRequiredDiscriminator;
function requireDiscriminator() {
  if (hasRequiredDiscriminator) return discriminator;
  hasRequiredDiscriminator = 1;
  Object.defineProperty(discriminator, "__esModule", { value: true });
  const codegen_1 = /* @__PURE__ */ requireCodegen();
  const types_1 = /* @__PURE__ */ requireTypes();
  const compile_1 = /* @__PURE__ */ requireCompile();
  const ref_error_1 = /* @__PURE__ */ requireRef_error();
  const util_1 = /* @__PURE__ */ requireUtil();
  const error = {
    message: ({ params: { discrError, tagName } }) => discrError === types_1.DiscrError.Tag ? `tag "${tagName}" must be string` : `value of tag "${tagName}" must be in oneOf`,
    params: ({ params: { discrError, tag, tagName } }) => (0, codegen_1._)`{error: ${discrError}, tag: ${tagName}, tagValue: ${tag}}`
  };
  const def = {
    keyword: "discriminator",
    type: "object",
    schemaType: "object",
    error,
    code(cxt) {
      const { gen, data, schema, parentSchema, it } = cxt;
      const { oneOf: oneOf2 } = parentSchema;
      if (!it.opts.discriminator) {
        throw new Error("discriminator: requires discriminator option");
      }
      const tagName = schema.propertyName;
      if (typeof tagName != "string")
        throw new Error("discriminator: requires propertyName");
      if (schema.mapping)
        throw new Error("discriminator: mapping is not supported");
      if (!oneOf2)
        throw new Error("discriminator: requires oneOf keyword");
      const valid = gen.let("valid", false);
      const tag = gen.const("tag", (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(tagName)}`);
      gen.if((0, codegen_1._)`typeof ${tag} == "string"`, () => validateMapping(), () => cxt.error(false, { discrError: types_1.DiscrError.Tag, tag, tagName }));
      cxt.ok(valid);
      function validateMapping() {
        const mapping = getMapping();
        gen.if(false);
        for (const tagValue in mapping) {
          gen.elseIf((0, codegen_1._)`${tag} === ${tagValue}`);
          gen.assign(valid, applyTagSchema(mapping[tagValue]));
        }
        gen.else();
        cxt.error(false, { discrError: types_1.DiscrError.Mapping, tag, tagName });
        gen.endIf();
      }
      function applyTagSchema(schemaProp) {
        const _valid = gen.name("valid");
        const schCxt = cxt.subschema({ keyword: "oneOf", schemaProp }, _valid);
        cxt.mergeEvaluated(schCxt, codegen_1.Name);
        return _valid;
      }
      function getMapping() {
        var _a;
        const oneOfMapping = {};
        const topRequired = hasRequired(parentSchema);
        let tagRequired = true;
        for (let i = 0; i < oneOf2.length; i++) {
          let sch = oneOf2[i];
          if ((sch === null || sch === void 0 ? void 0 : sch.$ref) && !(0, util_1.schemaHasRulesButRef)(sch, it.self.RULES)) {
            const ref2 = sch.$ref;
            sch = compile_1.resolveRef.call(it.self, it.schemaEnv.root, it.baseId, ref2);
            if (sch instanceof compile_1.SchemaEnv)
              sch = sch.schema;
            if (sch === void 0)
              throw new ref_error_1.default(it.opts.uriResolver, it.baseId, ref2);
          }
          const propSch = (_a = sch === null || sch === void 0 ? void 0 : sch.properties) === null || _a === void 0 ? void 0 : _a[tagName];
          if (typeof propSch != "object") {
            throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${tagName}"`);
          }
          tagRequired = tagRequired && (topRequired || hasRequired(sch));
          addMappings(propSch, i);
        }
        if (!tagRequired)
          throw new Error(`discriminator: "${tagName}" must be required`);
        return oneOfMapping;
        function hasRequired({ required: required2 }) {
          return Array.isArray(required2) && required2.includes(tagName);
        }
        function addMappings(sch, i) {
          if (sch.const) {
            addMapping(sch.const, i);
          } else if (sch.enum) {
            for (const tagValue of sch.enum) {
              addMapping(tagValue, i);
            }
          } else {
            throw new Error(`discriminator: "properties/${tagName}" must have "const" or "enum"`);
          }
        }
        function addMapping(tagValue, i) {
          if (typeof tagValue != "string" || tagValue in oneOfMapping) {
            throw new Error(`discriminator: "${tagName}" values must be unique strings`);
          }
          oneOfMapping[tagValue] = i;
        }
      }
    }
  };
  discriminator.default = def;
  return discriminator;
}
var jsonSchema202012 = {};
const $schema$e = "https://json-schema.org/draft/2020-12/schema";
const $id$e = "https://json-schema.org/draft/2020-12/schema";
const $vocabulary$7 = { "https://json-schema.org/draft/2020-12/vocab/core": true, "https://json-schema.org/draft/2020-12/vocab/applicator": true, "https://json-schema.org/draft/2020-12/vocab/unevaluated": true, "https://json-schema.org/draft/2020-12/vocab/validation": true, "https://json-schema.org/draft/2020-12/vocab/meta-data": true, "https://json-schema.org/draft/2020-12/vocab/format-annotation": true, "https://json-schema.org/draft/2020-12/vocab/content": true };
const $dynamicAnchor$7 = "meta";
const title$c = "Core and Validation specifications meta-schema";
const allOf = [{ "$ref": "meta/core" }, { "$ref": "meta/applicator" }, { "$ref": "meta/unevaluated" }, { "$ref": "meta/validation" }, { "$ref": "meta/meta-data" }, { "$ref": "meta/format-annotation" }, { "$ref": "meta/content" }];
const type$e = ["object", "boolean"];
const $comment = "This meta-schema also defines keywords that have appeared in previous drafts in order to prevent incompatible extensions as they remain in common use.";
const properties$e = { "definitions": { "$comment": '"definitions" has been replaced by "$defs".', "type": "object", "additionalProperties": { "$dynamicRef": "#meta" }, "deprecated": true, "default": {} }, "dependencies": { "$comment": '"dependencies" has been split and replaced by "dependentSchemas" and "dependentRequired" in order to serve their differing semantics.', "type": "object", "additionalProperties": { "anyOf": [{ "$dynamicRef": "#meta" }, { "$ref": "meta/validation#/$defs/stringArray" }] }, "deprecated": true, "default": {} }, "$recursiveAnchor": { "$comment": '"$recursiveAnchor" has been replaced by "$dynamicAnchor".', "$ref": "meta/core#/$defs/anchorString", "deprecated": true }, "$recursiveRef": { "$comment": '"$recursiveRef" has been replaced by "$dynamicRef".', "$ref": "meta/core#/$defs/uriReferenceString", "deprecated": true } };
const require$$0 = {
  $schema: $schema$e,
  $id: $id$e,
  $vocabulary: $vocabulary$7,
  $dynamicAnchor: $dynamicAnchor$7,
  title: title$c,
  allOf,
  type: type$e,
  $comment,
  properties: properties$e
};
const $schema$d = "https://json-schema.org/draft/2020-12/schema";
const $id$d = "https://json-schema.org/draft/2020-12/meta/applicator";
const $vocabulary$6 = { "https://json-schema.org/draft/2020-12/vocab/applicator": true };
const $dynamicAnchor$6 = "meta";
const title$b = "Applicator vocabulary meta-schema";
const type$d = ["object", "boolean"];
const properties$d = { "prefixItems": { "$ref": "#/$defs/schemaArray" }, "items": { "$dynamicRef": "#meta" }, "contains": { "$dynamicRef": "#meta" }, "additionalProperties": { "$dynamicRef": "#meta" }, "properties": { "type": "object", "additionalProperties": { "$dynamicRef": "#meta" }, "default": {} }, "patternProperties": { "type": "object", "additionalProperties": { "$dynamicRef": "#meta" }, "propertyNames": { "format": "regex" }, "default": {} }, "dependentSchemas": { "type": "object", "additionalProperties": { "$dynamicRef": "#meta" }, "default": {} }, "propertyNames": { "$dynamicRef": "#meta" }, "if": { "$dynamicRef": "#meta" }, "then": { "$dynamicRef": "#meta" }, "else": { "$dynamicRef": "#meta" }, "allOf": { "$ref": "#/$defs/schemaArray" }, "anyOf": { "$ref": "#/$defs/schemaArray" }, "oneOf": { "$ref": "#/$defs/schemaArray" }, "not": { "$dynamicRef": "#meta" } };
const $defs$2 = { "schemaArray": { "type": "array", "minItems": 1, "items": { "$dynamicRef": "#meta" } } };
const require$$1 = {
  $schema: $schema$d,
  $id: $id$d,
  $vocabulary: $vocabulary$6,
  $dynamicAnchor: $dynamicAnchor$6,
  title: title$b,
  type: type$d,
  properties: properties$d,
  $defs: $defs$2
};
const $schema$c = "https://json-schema.org/draft/2020-12/schema";
const $id$c = "https://json-schema.org/draft/2020-12/meta/unevaluated";
const $vocabulary$5 = { "https://json-schema.org/draft/2020-12/vocab/unevaluated": true };
const $dynamicAnchor$5 = "meta";
const title$a = "Unevaluated applicator vocabulary meta-schema";
const type$c = ["object", "boolean"];
const properties$c = { "unevaluatedItems": { "$dynamicRef": "#meta" }, "unevaluatedProperties": { "$dynamicRef": "#meta" } };
const require$$2 = {
  $schema: $schema$c,
  $id: $id$c,
  $vocabulary: $vocabulary$5,
  $dynamicAnchor: $dynamicAnchor$5,
  title: title$a,
  type: type$c,
  properties: properties$c
};
const $schema$b = "https://json-schema.org/draft/2020-12/schema";
const $id$b = "https://json-schema.org/draft/2020-12/meta/content";
const $vocabulary$4 = { "https://json-schema.org/draft/2020-12/vocab/content": true };
const $dynamicAnchor$4 = "meta";
const title$9 = "Content vocabulary meta-schema";
const type$b = ["object", "boolean"];
const properties$b = { "contentEncoding": { "type": "string" }, "contentMediaType": { "type": "string" }, "contentSchema": { "$dynamicRef": "#meta" } };
const require$$3$1 = {
  $schema: $schema$b,
  $id: $id$b,
  $vocabulary: $vocabulary$4,
  $dynamicAnchor: $dynamicAnchor$4,
  title: title$9,
  type: type$b,
  properties: properties$b
};
const $schema$a = "https://json-schema.org/draft/2020-12/schema";
const $id$a = "https://json-schema.org/draft/2020-12/meta/core";
const $vocabulary$3 = { "https://json-schema.org/draft/2020-12/vocab/core": true };
const $dynamicAnchor$3 = "meta";
const title$8 = "Core vocabulary meta-schema";
const type$a = ["object", "boolean"];
const properties$a = { "$id": { "$ref": "#/$defs/uriReferenceString", "$comment": "Non-empty fragments not allowed.", "pattern": "^[^#]*#?$" }, "$schema": { "$ref": "#/$defs/uriString" }, "$ref": { "$ref": "#/$defs/uriReferenceString" }, "$anchor": { "$ref": "#/$defs/anchorString" }, "$dynamicRef": { "$ref": "#/$defs/uriReferenceString" }, "$dynamicAnchor": { "$ref": "#/$defs/anchorString" }, "$vocabulary": { "type": "object", "propertyNames": { "$ref": "#/$defs/uriString" }, "additionalProperties": { "type": "boolean" } }, "$comment": { "type": "string" }, "$defs": { "type": "object", "additionalProperties": { "$dynamicRef": "#meta" } } };
const $defs$1 = { "anchorString": { "type": "string", "pattern": "^[A-Za-z_][-A-Za-z0-9._]*$" }, "uriString": { "type": "string", "format": "uri" }, "uriReferenceString": { "type": "string", "format": "uri-reference" } };
const require$$4 = {
  $schema: $schema$a,
  $id: $id$a,
  $vocabulary: $vocabulary$3,
  $dynamicAnchor: $dynamicAnchor$3,
  title: title$8,
  type: type$a,
  properties: properties$a,
  $defs: $defs$1
};
const $schema$9 = "https://json-schema.org/draft/2020-12/schema";
const $id$9 = "https://json-schema.org/draft/2020-12/meta/format-annotation";
const $vocabulary$2 = { "https://json-schema.org/draft/2020-12/vocab/format-annotation": true };
const $dynamicAnchor$2 = "meta";
const title$7 = "Format vocabulary meta-schema for annotation results";
const type$9 = ["object", "boolean"];
const properties$9 = { "format": { "type": "string" } };
const require$$5 = {
  $schema: $schema$9,
  $id: $id$9,
  $vocabulary: $vocabulary$2,
  $dynamicAnchor: $dynamicAnchor$2,
  title: title$7,
  type: type$9,
  properties: properties$9
};
const $schema$8 = "https://json-schema.org/draft/2020-12/schema";
const $id$8 = "https://json-schema.org/draft/2020-12/meta/meta-data";
const $vocabulary$1 = { "https://json-schema.org/draft/2020-12/vocab/meta-data": true };
const $dynamicAnchor$1 = "meta";
const title$6 = "Meta-data vocabulary meta-schema";
const type$8 = ["object", "boolean"];
const properties$8 = { "title": { "type": "string" }, "description": { "type": "string" }, "default": true, "deprecated": { "type": "boolean", "default": false }, "readOnly": { "type": "boolean", "default": false }, "writeOnly": { "type": "boolean", "default": false }, "examples": { "type": "array", "items": true } };
const require$$6 = {
  $schema: $schema$8,
  $id: $id$8,
  $vocabulary: $vocabulary$1,
  $dynamicAnchor: $dynamicAnchor$1,
  title: title$6,
  type: type$8,
  properties: properties$8
};
const $schema$7 = "https://json-schema.org/draft/2020-12/schema";
const $id$7 = "https://json-schema.org/draft/2020-12/meta/validation";
const $vocabulary = { "https://json-schema.org/draft/2020-12/vocab/validation": true };
const $dynamicAnchor = "meta";
const title$5 = "Validation vocabulary meta-schema";
const type$7 = ["object", "boolean"];
const properties$7 = { "type": { "anyOf": [{ "$ref": "#/$defs/simpleTypes" }, { "type": "array", "items": { "$ref": "#/$defs/simpleTypes" }, "minItems": 1, "uniqueItems": true }] }, "const": true, "enum": { "type": "array", "items": true }, "multipleOf": { "type": "number", "exclusiveMinimum": 0 }, "maximum": { "type": "number" }, "exclusiveMaximum": { "type": "number" }, "minimum": { "type": "number" }, "exclusiveMinimum": { "type": "number" }, "maxLength": { "$ref": "#/$defs/nonNegativeInteger" }, "minLength": { "$ref": "#/$defs/nonNegativeIntegerDefault0" }, "pattern": { "type": "string", "format": "regex" }, "maxItems": { "$ref": "#/$defs/nonNegativeInteger" }, "minItems": { "$ref": "#/$defs/nonNegativeIntegerDefault0" }, "uniqueItems": { "type": "boolean", "default": false }, "maxContains": { "$ref": "#/$defs/nonNegativeInteger" }, "minContains": { "$ref": "#/$defs/nonNegativeInteger", "default": 1 }, "maxProperties": { "$ref": "#/$defs/nonNegativeInteger" }, "minProperties": { "$ref": "#/$defs/nonNegativeIntegerDefault0" }, "required": { "$ref": "#/$defs/stringArray" }, "dependentRequired": { "type": "object", "additionalProperties": { "$ref": "#/$defs/stringArray" } } };
const $defs = { "nonNegativeInteger": { "type": "integer", "minimum": 0 }, "nonNegativeIntegerDefault0": { "$ref": "#/$defs/nonNegativeInteger", "default": 0 }, "simpleTypes": { "enum": ["array", "boolean", "integer", "null", "number", "object", "string"] }, "stringArray": { "type": "array", "items": { "type": "string" }, "uniqueItems": true, "default": [] } };
const require$$7 = {
  $schema: $schema$7,
  $id: $id$7,
  $vocabulary,
  $dynamicAnchor,
  title: title$5,
  type: type$7,
  properties: properties$7,
  $defs
};
var hasRequiredJsonSchema202012;
function requireJsonSchema202012() {
  if (hasRequiredJsonSchema202012) return jsonSchema202012;
  hasRequiredJsonSchema202012 = 1;
  Object.defineProperty(jsonSchema202012, "__esModule", { value: true });
  const metaSchema = require$$0;
  const applicator2 = require$$1;
  const unevaluated2 = require$$2;
  const content = require$$3$1;
  const core2 = require$$4;
  const format2 = require$$5;
  const metadata2 = require$$6;
  const validation2 = require$$7;
  const META_SUPPORT_DATA = ["/properties"];
  function addMetaSchema2020($data) {
    [
      metaSchema,
      applicator2,
      unevaluated2,
      content,
      core2,
      with$data(this, format2),
      metadata2,
      with$data(this, validation2)
    ].forEach((sch) => this.addMetaSchema(sch, void 0, false));
    return this;
    function with$data(ajv2, sch) {
      return $data ? ajv2.$dataMetaSchema(sch, META_SUPPORT_DATA) : sch;
    }
  }
  jsonSchema202012.default = addMetaSchema2020;
  return jsonSchema202012;
}
var hasRequired_2020;
function require_2020() {
  if (hasRequired_2020) return _2020.exports;
  hasRequired_2020 = 1;
  (function(module2, exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.MissingRefError = exports2.ValidationError = exports2.CodeGen = exports2.Name = exports2.nil = exports2.stringify = exports2.str = exports2._ = exports2.KeywordCxt = exports2.Ajv2020 = void 0;
    const core_1 = /* @__PURE__ */ requireCore$1();
    const draft2020_1 = /* @__PURE__ */ requireDraft2020();
    const discriminator_1 = /* @__PURE__ */ requireDiscriminator();
    const json_schema_2020_12_1 = /* @__PURE__ */ requireJsonSchema202012();
    const META_SCHEMA_ID = "https://json-schema.org/draft/2020-12/schema";
    class Ajv2020 extends core_1.default {
      constructor(opts = {}) {
        super({
          ...opts,
          dynamicRef: true,
          next: true,
          unevaluated: true
        });
      }
      _addVocabularies() {
        super._addVocabularies();
        draft2020_1.default.forEach((v) => this.addVocabulary(v));
        if (this.opts.discriminator)
          this.addKeyword(discriminator_1.default);
      }
      _addDefaultMetaSchema() {
        super._addDefaultMetaSchema();
        const { $data, meta } = this.opts;
        if (!meta)
          return;
        json_schema_2020_12_1.default.call(this, $data);
        this.refs["http://json-schema.org/schema"] = META_SCHEMA_ID;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(META_SCHEMA_ID) ? META_SCHEMA_ID : void 0);
      }
    }
    exports2.Ajv2020 = Ajv2020;
    module2.exports = exports2 = Ajv2020;
    module2.exports.Ajv2020 = Ajv2020;
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.default = Ajv2020;
    var validate_1 = /* @__PURE__ */ requireValidate();
    Object.defineProperty(exports2, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = /* @__PURE__ */ requireCodegen();
    Object.defineProperty(exports2, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports2, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports2, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports2, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports2, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports2, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = /* @__PURE__ */ requireValidation_error();
    Object.defineProperty(exports2, "ValidationError", { enumerable: true, get: function() {
      return validation_error_1.default;
    } });
    var ref_error_1 = /* @__PURE__ */ requireRef_error();
    Object.defineProperty(exports2, "MissingRefError", { enumerable: true, get: function() {
      return ref_error_1.default;
    } });
  })(_2020, _2020.exports);
  return _2020.exports;
}
var _2020Exports = /* @__PURE__ */ require_2020();
const Ajv = /* @__PURE__ */ getDefaultExportFromCjs(_2020Exports);
var dist = { exports: {} };
var formats = {};
var hasRequiredFormats;
function requireFormats() {
  if (hasRequiredFormats) return formats;
  hasRequiredFormats = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.formatNames = exports2.fastFormats = exports2.fullFormats = void 0;
    function fmtDef(validate2, compare) {
      return { validate: validate2, compare };
    }
    exports2.fullFormats = {
      // date: http://tools.ietf.org/html/rfc3339#section-5.6
      date: fmtDef(date, compareDate),
      // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
      time: fmtDef(getTime(true), compareTime),
      "date-time": fmtDef(getDateTime(true), compareDateTime),
      "iso-time": fmtDef(getTime(), compareIsoTime),
      "iso-date-time": fmtDef(getDateTime(), compareIsoDateTime),
      // duration: https://tools.ietf.org/html/rfc3339#appendix-A
      duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
      uri: uri2,
      "uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
      // uri-template: https://tools.ietf.org/html/rfc6570
      "uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
      // For the source: https://gist.github.com/dperini/729294
      // For test cases: https://mathiasbynens.be/demo/url-regex
      url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
      email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
      hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
      // optimized https://www.safaribooksonline.com/library/view/regular-expressions-cookbook/9780596802837/ch07s16.html
      ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
      ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
      regex,
      // uuid: http://tools.ietf.org/html/rfc4122
      uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
      // JSON-pointer: https://tools.ietf.org/html/rfc6901
      // uri fragment: https://tools.ietf.org/html/rfc3986#appendix-A
      "json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
      "json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
      // relative JSON-pointer: http://tools.ietf.org/html/draft-luff-relative-json-pointer-00
      "relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
      // the following formats are used by the openapi specification: https://spec.openapis.org/oas/v3.0.0#data-types
      // byte: https://github.com/miguelmota/is-base64
      byte,
      // signed 32 bit integer
      int32: { type: "number", validate: validateInt32 },
      // signed 64 bit integer
      int64: { type: "number", validate: validateInt64 },
      // C-type float
      float: { type: "number", validate: validateNumber },
      // C-type double
      double: { type: "number", validate: validateNumber },
      // hint to the UI to hide input strings
      password: true,
      // unchecked string payload
      binary: true
    };
    exports2.fastFormats = {
      ...exports2.fullFormats,
      date: fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, compareDate),
      time: fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareTime),
      "date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareDateTime),
      "iso-time": fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoTime),
      "iso-date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoDateTime),
      // uri: https://github.com/mafintosh/is-my-json-valid/blob/master/formats.js
      uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
      "uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
      // email (sources from jsen validator):
      // http://stackoverflow.com/questions/201323/using-a-regular-expression-to-validate-an-email-address#answer-8829363
      // http://www.w3.org/TR/html5/forms.html#valid-e-mail-address (search for 'wilful violation')
      email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
    };
    exports2.formatNames = Object.keys(exports2.fullFormats);
    function isLeapYear(year) {
      return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }
    const DATE = /^(\d\d\d\d)-(\d\d)-(\d\d)$/;
    const DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function date(str) {
      const matches = DATE.exec(str);
      if (!matches)
        return false;
      const year = +matches[1];
      const month = +matches[2];
      const day = +matches[3];
      return month >= 1 && month <= 12 && day >= 1 && day <= (month === 2 && isLeapYear(year) ? 29 : DAYS[month]);
    }
    function compareDate(d1, d2) {
      if (!(d1 && d2))
        return void 0;
      if (d1 > d2)
        return 1;
      if (d1 < d2)
        return -1;
      return 0;
    }
    const TIME = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
    function getTime(strictTimeZone) {
      return function time(str) {
        const matches = TIME.exec(str);
        if (!matches)
          return false;
        const hr = +matches[1];
        const min = +matches[2];
        const sec = +matches[3];
        const tz = matches[4];
        const tzSign = matches[5] === "-" ? -1 : 1;
        const tzH = +(matches[6] || 0);
        const tzM = +(matches[7] || 0);
        if (tzH > 23 || tzM > 59 || strictTimeZone && !tz)
          return false;
        if (hr <= 23 && min <= 59 && sec < 60)
          return true;
        const utcMin = min - tzM * tzSign;
        const utcHr = hr - tzH * tzSign - (utcMin < 0 ? 1 : 0);
        return (utcHr === 23 || utcHr === -1) && (utcMin === 59 || utcMin === -1) && sec < 61;
      };
    }
    function compareTime(s1, s2) {
      if (!(s1 && s2))
        return void 0;
      const t1 = (/* @__PURE__ */ new Date("2020-01-01T" + s1)).valueOf();
      const t2 = (/* @__PURE__ */ new Date("2020-01-01T" + s2)).valueOf();
      if (!(t1 && t2))
        return void 0;
      return t1 - t2;
    }
    function compareIsoTime(t1, t2) {
      if (!(t1 && t2))
        return void 0;
      const a1 = TIME.exec(t1);
      const a2 = TIME.exec(t2);
      if (!(a1 && a2))
        return void 0;
      t1 = a1[1] + a1[2] + a1[3];
      t2 = a2[1] + a2[2] + a2[3];
      if (t1 > t2)
        return 1;
      if (t1 < t2)
        return -1;
      return 0;
    }
    const DATE_TIME_SEPARATOR = /t|\s/i;
    function getDateTime(strictTimeZone) {
      const time = getTime(strictTimeZone);
      return function date_time(str) {
        const dateTime = str.split(DATE_TIME_SEPARATOR);
        return dateTime.length === 2 && date(dateTime[0]) && time(dateTime[1]);
      };
    }
    function compareDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const d1 = new Date(dt1).valueOf();
      const d2 = new Date(dt2).valueOf();
      if (!(d1 && d2))
        return void 0;
      return d1 - d2;
    }
    function compareIsoDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const [d1, t1] = dt1.split(DATE_TIME_SEPARATOR);
      const [d2, t2] = dt2.split(DATE_TIME_SEPARATOR);
      const res = compareDate(d1, d2);
      if (res === void 0)
        return void 0;
      return res || compareTime(t1, t2);
    }
    const NOT_URI_FRAGMENT = /\/|:/;
    const URI = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
    function uri2(str) {
      return NOT_URI_FRAGMENT.test(str) && URI.test(str);
    }
    const BYTE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
    function byte(str) {
      BYTE.lastIndex = 0;
      return BYTE.test(str);
    }
    const MIN_INT32 = -2147483648;
    const MAX_INT32 = 2 ** 31 - 1;
    function validateInt32(value) {
      return Number.isInteger(value) && value <= MAX_INT32 && value >= MIN_INT32;
    }
    function validateInt64(value) {
      return Number.isInteger(value);
    }
    function validateNumber() {
      return true;
    }
    const Z_ANCHOR = /[^\\]\\Z/;
    function regex(str) {
      if (Z_ANCHOR.test(str))
        return false;
      try {
        new RegExp(str);
        return true;
      } catch (e) {
        return false;
      }
    }
  })(formats);
  return formats;
}
var limit = {};
var ajv$2 = { exports: {} };
var draft7 = {};
var hasRequiredDraft7;
function requireDraft7() {
  if (hasRequiredDraft7) return draft7;
  hasRequiredDraft7 = 1;
  Object.defineProperty(draft7, "__esModule", { value: true });
  const core_1 = /* @__PURE__ */ requireCore();
  const validation_1 = /* @__PURE__ */ requireValidation();
  const applicator_1 = /* @__PURE__ */ requireApplicator();
  const format_1 = /* @__PURE__ */ requireFormat();
  const metadata_1 = /* @__PURE__ */ requireMetadata();
  const draft7Vocabularies = [
    core_1.default,
    validation_1.default,
    (0, applicator_1.default)(),
    format_1.default,
    metadata_1.metadataVocabulary,
    metadata_1.contentVocabulary
  ];
  draft7.default = draft7Vocabularies;
  return draft7;
}
const $schema$6 = "http://json-schema.org/draft-07/schema#";
const $id$6 = "http://json-schema.org/draft-07/schema#";
const title$4 = "Core schema meta-schema";
const definitions = { "schemaArray": { "type": "array", "minItems": 1, "items": { "$ref": "#" } }, "nonNegativeInteger": { "type": "integer", "minimum": 0 }, "nonNegativeIntegerDefault0": { "allOf": [{ "$ref": "#/definitions/nonNegativeInteger" }, { "default": 0 }] }, "simpleTypes": { "enum": ["array", "boolean", "integer", "null", "number", "object", "string"] }, "stringArray": { "type": "array", "items": { "type": "string" }, "uniqueItems": true, "default": [] } };
const type$6 = ["object", "boolean"];
const properties$6 = { "$id": { "type": "string", "format": "uri-reference" }, "$schema": { "type": "string", "format": "uri" }, "$ref": { "type": "string", "format": "uri-reference" }, "$comment": { "type": "string" }, "title": { "type": "string" }, "description": { "type": "string" }, "default": true, "readOnly": { "type": "boolean", "default": false }, "examples": { "type": "array", "items": true }, "multipleOf": { "type": "number", "exclusiveMinimum": 0 }, "maximum": { "type": "number" }, "exclusiveMaximum": { "type": "number" }, "minimum": { "type": "number" }, "exclusiveMinimum": { "type": "number" }, "maxLength": { "$ref": "#/definitions/nonNegativeInteger" }, "minLength": { "$ref": "#/definitions/nonNegativeIntegerDefault0" }, "pattern": { "type": "string", "format": "regex" }, "additionalItems": { "$ref": "#" }, "items": { "anyOf": [{ "$ref": "#" }, { "$ref": "#/definitions/schemaArray" }], "default": true }, "maxItems": { "$ref": "#/definitions/nonNegativeInteger" }, "minItems": { "$ref": "#/definitions/nonNegativeIntegerDefault0" }, "uniqueItems": { "type": "boolean", "default": false }, "contains": { "$ref": "#" }, "maxProperties": { "$ref": "#/definitions/nonNegativeInteger" }, "minProperties": { "$ref": "#/definitions/nonNegativeIntegerDefault0" }, "required": { "$ref": "#/definitions/stringArray" }, "additionalProperties": { "$ref": "#" }, "definitions": { "type": "object", "additionalProperties": { "$ref": "#" }, "default": {} }, "properties": { "type": "object", "additionalProperties": { "$ref": "#" }, "default": {} }, "patternProperties": { "type": "object", "additionalProperties": { "$ref": "#" }, "propertyNames": { "format": "regex" }, "default": {} }, "dependencies": { "type": "object", "additionalProperties": { "anyOf": [{ "$ref": "#" }, { "$ref": "#/definitions/stringArray" }] } }, "propertyNames": { "$ref": "#" }, "const": true, "enum": { "type": "array", "items": true, "minItems": 1, "uniqueItems": true }, "type": { "anyOf": [{ "$ref": "#/definitions/simpleTypes" }, { "type": "array", "items": { "$ref": "#/definitions/simpleTypes" }, "minItems": 1, "uniqueItems": true }] }, "format": { "type": "string" }, "contentMediaType": { "type": "string" }, "contentEncoding": { "type": "string" }, "if": { "$ref": "#" }, "then": { "$ref": "#" }, "else": { "$ref": "#" }, "allOf": { "$ref": "#/definitions/schemaArray" }, "anyOf": { "$ref": "#/definitions/schemaArray" }, "oneOf": { "$ref": "#/definitions/schemaArray" }, "not": { "$ref": "#" } };
const require$$3 = {
  $schema: $schema$6,
  $id: $id$6,
  title: title$4,
  definitions,
  type: type$6,
  properties: properties$6,
  "default": true
};
var hasRequiredAjv;
function requireAjv() {
  if (hasRequiredAjv) return ajv$2.exports;
  hasRequiredAjv = 1;
  (function(module2, exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.MissingRefError = exports2.ValidationError = exports2.CodeGen = exports2.Name = exports2.nil = exports2.stringify = exports2.str = exports2._ = exports2.KeywordCxt = exports2.Ajv = void 0;
    const core_1 = /* @__PURE__ */ requireCore$1();
    const draft7_1 = /* @__PURE__ */ requireDraft7();
    const discriminator_1 = /* @__PURE__ */ requireDiscriminator();
    const draft7MetaSchema = require$$3;
    const META_SUPPORT_DATA = ["/properties"];
    const META_SCHEMA_ID = "http://json-schema.org/draft-07/schema";
    class Ajv2 extends core_1.default {
      _addVocabularies() {
        super._addVocabularies();
        draft7_1.default.forEach((v) => this.addVocabulary(v));
        if (this.opts.discriminator)
          this.addKeyword(discriminator_1.default);
      }
      _addDefaultMetaSchema() {
        super._addDefaultMetaSchema();
        if (!this.opts.meta)
          return;
        const metaSchema = this.opts.$data ? this.$dataMetaSchema(draft7MetaSchema, META_SUPPORT_DATA) : draft7MetaSchema;
        this.addMetaSchema(metaSchema, META_SCHEMA_ID, false);
        this.refs["http://json-schema.org/schema"] = META_SCHEMA_ID;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(META_SCHEMA_ID) ? META_SCHEMA_ID : void 0);
      }
    }
    exports2.Ajv = Ajv2;
    module2.exports = exports2 = Ajv2;
    module2.exports.Ajv = Ajv2;
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.default = Ajv2;
    var validate_1 = /* @__PURE__ */ requireValidate();
    Object.defineProperty(exports2, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = /* @__PURE__ */ requireCodegen();
    Object.defineProperty(exports2, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports2, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports2, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports2, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports2, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports2, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = /* @__PURE__ */ requireValidation_error();
    Object.defineProperty(exports2, "ValidationError", { enumerable: true, get: function() {
      return validation_error_1.default;
    } });
    var ref_error_1 = /* @__PURE__ */ requireRef_error();
    Object.defineProperty(exports2, "MissingRefError", { enumerable: true, get: function() {
      return ref_error_1.default;
    } });
  })(ajv$2, ajv$2.exports);
  return ajv$2.exports;
}
var hasRequiredLimit;
function requireLimit() {
  if (hasRequiredLimit) return limit;
  hasRequiredLimit = 1;
  (function(exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.formatLimitDefinition = void 0;
    const ajv_1 = /* @__PURE__ */ requireAjv();
    const codegen_1 = /* @__PURE__ */ requireCodegen();
    const ops = codegen_1.operators;
    const KWDs = {
      formatMaximum: { okStr: "<=", ok: ops.LTE, fail: ops.GT },
      formatMinimum: { okStr: ">=", ok: ops.GTE, fail: ops.LT },
      formatExclusiveMaximum: { okStr: "<", ok: ops.LT, fail: ops.GTE },
      formatExclusiveMinimum: { okStr: ">", ok: ops.GT, fail: ops.LTE }
    };
    const error = {
      message: ({ keyword: keyword2, schemaCode }) => (0, codegen_1.str)`should be ${KWDs[keyword2].okStr} ${schemaCode}`,
      params: ({ keyword: keyword2, schemaCode }) => (0, codegen_1._)`{comparison: ${KWDs[keyword2].okStr}, limit: ${schemaCode}}`
    };
    exports2.formatLimitDefinition = {
      keyword: Object.keys(KWDs),
      type: "string",
      schemaType: "string",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, schemaCode, keyword: keyword2, it } = cxt;
        const { opts, self } = it;
        if (!opts.validateFormats)
          return;
        const fCxt = new ajv_1.KeywordCxt(it, self.RULES.all.format.definition, "format");
        if (fCxt.$data)
          validate$DataFormat();
        else
          validateFormat();
        function validate$DataFormat() {
          const fmts = gen.scopeValue("formats", {
            ref: self.formats,
            code: opts.code.formats
          });
          const fmt = gen.const("fmt", (0, codegen_1._)`${fmts}[${fCxt.schemaCode}]`);
          cxt.fail$data((0, codegen_1.or)((0, codegen_1._)`typeof ${fmt} != "object"`, (0, codegen_1._)`${fmt} instanceof RegExp`, (0, codegen_1._)`typeof ${fmt}.compare != "function"`, compareCode(fmt)));
        }
        function validateFormat() {
          const format2 = fCxt.schema;
          const fmtDef = self.formats[format2];
          if (!fmtDef || fmtDef === true)
            return;
          if (typeof fmtDef != "object" || fmtDef instanceof RegExp || typeof fmtDef.compare != "function") {
            throw new Error(`"${keyword2}": format "${format2}" does not define "compare" function`);
          }
          const fmt = gen.scopeValue("formats", {
            key: format2,
            ref: fmtDef,
            code: opts.code.formats ? (0, codegen_1._)`${opts.code.formats}${(0, codegen_1.getProperty)(format2)}` : void 0
          });
          cxt.fail$data(compareCode(fmt));
        }
        function compareCode(fmt) {
          return (0, codegen_1._)`${fmt}.compare(${data}, ${schemaCode}) ${KWDs[keyword2].fail} 0`;
        }
      },
      dependencies: ["format"]
    };
    const formatLimitPlugin = (ajv2) => {
      ajv2.addKeyword(exports2.formatLimitDefinition);
      return ajv2;
    };
    exports2.default = formatLimitPlugin;
  })(limit);
  return limit;
}
var hasRequiredDist;
function requireDist() {
  if (hasRequiredDist) return dist.exports;
  hasRequiredDist = 1;
  (function(module2, exports2) {
    Object.defineProperty(exports2, "__esModule", { value: true });
    const formats_1 = requireFormats();
    const limit_1 = requireLimit();
    const codegen_1 = /* @__PURE__ */ requireCodegen();
    const fullName = new codegen_1.Name("fullFormats");
    const fastName = new codegen_1.Name("fastFormats");
    const formatsPlugin = (ajv2, opts = { keywords: true }) => {
      if (Array.isArray(opts)) {
        addFormats2(ajv2, opts, formats_1.fullFormats, fullName);
        return ajv2;
      }
      const [formats2, exportName] = opts.mode === "fast" ? [formats_1.fastFormats, fastName] : [formats_1.fullFormats, fullName];
      const list = opts.formats || formats_1.formatNames;
      addFormats2(ajv2, list, formats2, exportName);
      if (opts.keywords)
        (0, limit_1.default)(ajv2);
      return ajv2;
    };
    formatsPlugin.get = (name, mode = "full") => {
      const formats2 = mode === "fast" ? formats_1.fastFormats : formats_1.fullFormats;
      const f = formats2[name];
      if (!f)
        throw new Error(`Unknown format "${name}"`);
      return f;
    };
    function addFormats2(ajv2, list, fs, exportName) {
      var _a;
      var _b;
      (_a = (_b = ajv2.opts.code).formats) !== null && _a !== void 0 ? _a : _b.formats = (0, codegen_1._)`require("ajv-formats/dist/formats").${exportName}`;
      for (const f of list)
        ajv2.addFormat(f, fs[f]);
    }
    module2.exports = exports2 = formatsPlugin;
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.default = formatsPlugin;
  })(dist, dist.exports);
  return dist.exports;
}
var distExports = requireDist();
const addFormats = /* @__PURE__ */ getDefaultExportFromCjs(distExports);
const type$5 = "object";
const additionalProperties$5 = false;
const properties$5 = { "schemaVersion": { "const": "operations437-business.1" }, "tenantId": { "type": "string", "format": "uuid" }, "actorId": { "type": "string", "format": "uuid" }, "entryCode": { "const": "quality.samplingMethod.createDraft" }, "profileCode": { "const": "quality.samplingMethod.createDraft--de0577f7" }, "wireVersion": { "const": "u22-operations437.de0577f7.1" }, "business": { "type": "object", "additionalProperties": false, "properties": { "businessDate": { "type": "string", "format": "date", "description": "主体经营日历业务日；不会决定created_at分区" }, "reason": { "type": "string", "minLength": 1, "maxLength": 2e3, "description": "原因；审批和审计用途" }, "payload": { "type": "object", "additionalProperties": false, "properties": { "body": { "type": "object", "additionalProperties": false, "properties": { "schemaVersion": { "const": "quality.sampling-method-draft.1" }, "methodCode": { "type": "string", "minLength": 1, "maxLength": 64 }, "methodName": { "type": "string", "minLength": 1, "maxLength": 200 }, "baseMethodRevisionId": { "anyOf": [{ "type": "string", "format": "uuid" }, { "type": "null" }] }, "destructive": { "type": "boolean" }, "sharingAllowed": { "type": "boolean" }, "samplePieceUomId": { "type": "string", "format": "uuid" }, "applicableValueKinds": { "type": "array", "minItems": 1, "maxItems": 4, "uniqueItems": true, "items": { "enum": ["numeric", "text", "boolean", "evidence"] } }, "windowPolicyCode": { "type": "string", "minLength": 1, "maxLength": 64 }, "requiresInstrument": { "type": "boolean" }, "sopDocumentRevisionId": { "type": "string", "format": "uuid" }, "instruments": { "type": "array", "minItems": 0, "maxItems": 1e3, "items": { "type": "object", "additionalProperties": false, "properties": { "clientLineKey": { "type": "string", "minLength": 1, "maxLength": 128 }, "instrumentId": { "type": "string", "format": "uuid" }, "sortNo": { "type": "integer", "minimum": 1, "maximum": 2147483647 } }, "required": ["clientLineKey", "instrumentId", "sortNo"] } } }, "required": ["schemaVersion", "methodCode", "methodName", "baseMethodRevisionId", "destructive", "sharingAllowed", "samplePieceUomId", "applicableValueKinds", "windowPolicyCode", "requiresInstrument", "sopDocumentRevisionId", "instruments"], "allOf": [{ "if": { "properties": { "destructive": { "const": true } } }, "then": { "properties": { "sharingAllowed": { "const": false } } } }, { "if": { "properties": { "applicableValueKinds": { "contains": { "const": "numeric" } } } }, "then": { "properties": { "requiresInstrument": { "const": true } } } }, { "if": { "properties": { "requiresInstrument": { "const": true } } }, "then": { "properties": { "instruments": { "minItems": 1 } } } }] } }, "required": ["body"] } }, "required": ["businessDate", "reason", "payload"], "title": "quality.samplingMethod.createDraft.request.schema.json", "description": "254采样方法专用结构候选，来源与专用checker下一闭合；非运行许可" }, "captureDependentProofsAllowed": { "const": false } };
const required$5 = ["schemaVersion", "tenantId", "actorId", "entryCode", "profileCode", "wireVersion", "business", "captureDependentProofsAllowed"];
const $id$5 = "urn:mrpmes:operations437:business.quality.samplingMethod.createDraft--de0577f7";
const $schema$5 = "https://json-schema.org/draft/2020-12/schema";
const createB = {
  type: type$5,
  additionalProperties: additionalProperties$5,
  properties: properties$5,
  required: required$5,
  $id: $id$5,
  $schema: $schema$5
};
const type$4 = "object";
const additionalProperties$4 = false;
const properties$4 = { "schemaVersion": { "const": "operations437-business.1" }, "tenantId": { "type": "string", "format": "uuid" }, "actorId": { "type": "string", "format": "uuid" }, "entryCode": { "const": "quality.samplingMethod.reviseDraft" }, "profileCode": { "const": "quality.samplingMethod.reviseDraft--de0577f7" }, "wireVersion": { "const": "u22-operations437.de0577f7.1" }, "business": { "type": "object", "additionalProperties": false, "properties": { "businessDate": { "type": "string", "format": "date", "description": "主体经营日历业务日；不会决定created_at分区" }, "reason": { "type": "string", "minLength": 1, "maxLength": 2e3, "description": "原因；审批和审计用途" }, "payload": { "type": "object", "additionalProperties": false, "properties": { "body": { "type": "object", "additionalProperties": false, "properties": { "schemaVersion": { "const": "quality.sampling-method-draft.1" }, "methodCode": { "type": "string", "minLength": 1, "maxLength": 64 }, "methodName": { "type": "string", "minLength": 1, "maxLength": 200 }, "baseMethodRevisionId": { "anyOf": [{ "type": "string", "format": "uuid" }, { "type": "null" }] }, "destructive": { "type": "boolean" }, "sharingAllowed": { "type": "boolean" }, "samplePieceUomId": { "type": "string", "format": "uuid" }, "applicableValueKinds": { "type": "array", "minItems": 1, "maxItems": 4, "uniqueItems": true, "items": { "enum": ["numeric", "text", "boolean", "evidence"] } }, "windowPolicyCode": { "type": "string", "minLength": 1, "maxLength": 64 }, "requiresInstrument": { "type": "boolean" }, "sopDocumentRevisionId": { "type": "string", "format": "uuid" }, "instruments": { "type": "array", "minItems": 0, "maxItems": 1e3, "items": { "type": "object", "additionalProperties": false, "properties": { "clientLineKey": { "type": "string", "minLength": 1, "maxLength": 128 }, "instrumentId": { "type": "string", "format": "uuid" }, "sortNo": { "type": "integer", "minimum": 1, "maximum": 2147483647 } }, "required": ["clientLineKey", "instrumentId", "sortNo"] } } }, "required": ["schemaVersion", "methodCode", "methodName", "baseMethodRevisionId", "destructive", "sharingAllowed", "samplePieceUomId", "applicableValueKinds", "windowPolicyCode", "requiresInstrument", "sopDocumentRevisionId", "instruments"], "allOf": [{ "if": { "properties": { "destructive": { "const": true } } }, "then": { "properties": { "sharingAllowed": { "const": false } } } }, { "if": { "properties": { "applicableValueKinds": { "contains": { "const": "numeric" } } } }, "then": { "properties": { "requiresInstrument": { "const": true } } } }, { "if": { "properties": { "requiresInstrument": { "const": true } } }, "then": { "properties": { "instruments": { "minItems": 1 } } } }] }, "draft": { "type": "object", "additionalProperties": false, "properties": { "id": { "type": "string", "format": "uuid" }, "expectedVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" } }, "required": ["id", "expectedVersion"] } }, "required": ["body", "draft"] } }, "required": ["businessDate", "reason", "payload"], "title": "quality.samplingMethod.reviseDraft.request.schema.json", "description": "254采样方法专用结构候选，来源与专用checker下一闭合；非运行许可" }, "captureDependentProofsAllowed": { "const": false } };
const required$4 = ["schemaVersion", "tenantId", "actorId", "entryCode", "profileCode", "wireVersion", "business", "captureDependentProofsAllowed"];
const $id$4 = "urn:mrpmes:operations437:business.quality.samplingMethod.reviseDraft--de0577f7";
const $schema$4 = "https://json-schema.org/draft/2020-12/schema";
const reviseB = {
  type: type$4,
  additionalProperties: additionalProperties$4,
  properties: properties$4,
  required: required$4,
  $id: $id$4,
  $schema: $schema$4
};
const type$3 = "object";
const additionalProperties$3 = false;
const properties$3 = { "status": { "const": "completed" }, "receipt": { "type": "object", "additionalProperties": false, "properties": { "receiptId": { "type": "string", "format": "uuid", "description": "全时间稳定命令回执ID" }, "commandCode": { "const": "quality.samplingMethod.createDraft" }, "idempotencyKey": { "type": "string", "minLength": 1, "maxLength": 128, "description": "原始命令键" }, "resultKind": { "const": "draft" }, "completedAt": { "type": "string", "format": "date-time", "pattern": "(?:Z|[+-][0-9]{2}:[0-9]{2})$", "description": "服务端完成时间" }, "replayed": { "type": "boolean" }, "affectedObjects": { "type": "array", "minItems": 1, "maxItems": 1, "items": { "type": "object", "additionalProperties": false, "properties": { "objectType": { "const": "domain_draft" }, "objectId": { "type": "string", "format": "uuid" }, "revisionRef": { "type": "object", "additionalProperties": false, "properties": { "kind": { "const": "cas" }, "committedVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" } }, "required": ["kind", "committedVersion"] } }, "required": ["objectType", "objectId", "revisionRef"] } } }, "required": ["receiptId", "commandCode", "idempotencyKey", "resultKind", "completedAt", "replayed", "affectedObjects"] }, "result": { "type": "object", "additionalProperties": false, "properties": { "draftId": { "type": "string", "format": "uuid" }, "draftVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" }, "draftRevisionId": { "type": "string", "format": "uuid" }, "contentDigest": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "draftType": { "const": "quality.samplingMethod" }, "state": { "const": "draft" }, "instrumentCount": { "type": "integer", "minimum": 0, "maximum": 1e3 }, "instrumentSources": { "type": "array", "minItems": 0, "maxItems": 1e3, "items": { "type": "object", "additionalProperties": false, "properties": { "clientLineKey": { "type": "string", "minLength": 1, "maxLength": 128 }, "draftLineId": { "type": "string", "format": "uuid" } }, "required": ["clientLineKey", "draftLineId"] } } }, "required": ["draftId", "draftVersion", "draftRevisionId", "contentDigest", "draftType", "state", "instrumentCount", "instrumentSources"] } };
const required$3 = ["status", "receipt", "result"];
const $schema$3 = "https://json-schema.org/draft/2020-12/schema";
const title$3 = "quality.samplingMethod.createDraft.response.schema.json";
const description$3 = "254采样方法专用结构候选，来源与专用checker下一闭合；非运行许可";
const $id$3 = "urn:mrpmes:operations437:native:27443aea7b3a9356d333";
const createR = {
  type: type$3,
  additionalProperties: additionalProperties$3,
  properties: properties$3,
  required: required$3,
  $schema: $schema$3,
  title: title$3,
  description: description$3,
  $id: $id$3
};
const type$2 = "object";
const additionalProperties$2 = false;
const properties$2 = { "status": { "const": "completed" }, "receipt": { "type": "object", "additionalProperties": false, "properties": { "receiptId": { "type": "string", "format": "uuid", "description": "全时间稳定命令回执ID" }, "commandCode": { "const": "quality.samplingMethod.reviseDraft" }, "idempotencyKey": { "type": "string", "minLength": 1, "maxLength": 128, "description": "原始命令键" }, "resultKind": { "const": "draft" }, "completedAt": { "type": "string", "format": "date-time", "pattern": "(?:Z|[+-][0-9]{2}:[0-9]{2})$", "description": "服务端完成时间" }, "replayed": { "type": "boolean" }, "affectedObjects": { "type": "array", "minItems": 1, "maxItems": 1, "items": { "type": "object", "additionalProperties": false, "properties": { "objectType": { "const": "domain_draft" }, "objectId": { "type": "string", "format": "uuid" }, "revisionRef": { "type": "object", "additionalProperties": false, "properties": { "kind": { "const": "cas" }, "committedVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" } }, "required": ["kind", "committedVersion"] } }, "required": ["objectType", "objectId", "revisionRef"] } } }, "required": ["receiptId", "commandCode", "idempotencyKey", "resultKind", "completedAt", "replayed", "affectedObjects"] }, "result": { "type": "object", "additionalProperties": false, "properties": { "draftId": { "type": "string", "format": "uuid" }, "draftVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" }, "draftRevisionId": { "type": "string", "format": "uuid" }, "contentDigest": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "draftType": { "const": "quality.samplingMethod" }, "state": { "const": "draft" }, "instrumentCount": { "type": "integer", "minimum": 0, "maximum": 1e3 }, "instrumentSources": { "type": "array", "minItems": 0, "maxItems": 1e3, "items": { "type": "object", "additionalProperties": false, "properties": { "clientLineKey": { "type": "string", "minLength": 1, "maxLength": 128 }, "draftLineId": { "type": "string", "format": "uuid" } }, "required": ["clientLineKey", "draftLineId"] } } }, "required": ["draftId", "draftVersion", "draftRevisionId", "contentDigest", "draftType", "state", "instrumentCount", "instrumentSources"] } };
const required$2 = ["status", "receipt", "result"];
const $schema$2 = "https://json-schema.org/draft/2020-12/schema";
const title$2 = "quality.samplingMethod.reviseDraft.response.schema.json";
const description$2 = "254采样方法专用结构候选，来源与专用checker下一闭合；非运行许可";
const $id$2 = "urn:mrpmes:operations437:native:e890dab00f64acd2ba92";
const reviseR = {
  type: type$2,
  additionalProperties: additionalProperties$2,
  properties: properties$2,
  required: required$2,
  $schema: $schema$2,
  title: title$2,
  description: description$2,
  $id: $id$2
};
const type$1 = "object";
const additionalProperties$1 = false;
const properties$1 = { "eventId": { "type": "string", "format": "uuid", "description": "稳定事件ID" }, "eventType": { "const": "quality.samplingMethod.createDraft.completed" }, "schemaVersion": { "const": "u22-operations437-native.design.1" }, "receiptId": { "type": "string", "format": "uuid", "description": "原命令回执" }, "sequence": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" }, "occurredAt": { "type": "string", "format": "date-time", "pattern": "(?:Z|[+-][0-9]{2}:[0-9]{2})$", "description": "服务器提交事件时刻" }, "result": { "type": "object", "additionalProperties": false, "properties": { "draftId": { "type": "string", "format": "uuid" }, "draftVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" }, "draftRevisionId": { "type": "string", "format": "uuid" }, "contentDigest": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "draftType": { "const": "quality.samplingMethod" }, "state": { "const": "draft" }, "instrumentCount": { "type": "integer", "minimum": 0, "maximum": 1e3 }, "instrumentSources": { "type": "array", "minItems": 0, "maxItems": 1e3, "items": { "type": "object", "additionalProperties": false, "properties": { "clientLineKey": { "type": "string", "minLength": 1, "maxLength": 128 }, "draftLineId": { "type": "string", "format": "uuid" } }, "required": ["clientLineKey", "draftLineId"] } } }, "required": ["draftId", "draftVersion", "draftRevisionId", "contentDigest", "draftType", "state", "instrumentCount", "instrumentSources"] } };
const required$1 = ["eventId", "eventType", "schemaVersion", "receiptId", "sequence", "occurredAt", "result"];
const $schema$1 = "https://json-schema.org/draft/2020-12/schema";
const title$1 = "quality.samplingMethod.createDraft.event.schema.json";
const description$1 = "254采样方法专用结构候选，来源与专用checker下一闭合；非运行许可";
const $id$1 = "urn:mrpmes:operations437:native:3afcb30f3414b8cdc53b";
const createE = {
  type: type$1,
  additionalProperties: additionalProperties$1,
  properties: properties$1,
  required: required$1,
  $schema: $schema$1,
  title: title$1,
  description: description$1,
  $id: $id$1
};
const type = "object";
const additionalProperties = false;
const properties = { "eventId": { "type": "string", "format": "uuid", "description": "稳定事件ID" }, "eventType": { "const": "quality.samplingMethod.reviseDraft.completed" }, "schemaVersion": { "const": "u22-operations437-native.design.1" }, "receiptId": { "type": "string", "format": "uuid", "description": "原命令回执" }, "sequence": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" }, "occurredAt": { "type": "string", "format": "date-time", "pattern": "(?:Z|[+-][0-9]{2}:[0-9]{2})$", "description": "服务器提交事件时刻" }, "result": { "type": "object", "additionalProperties": false, "properties": { "draftId": { "type": "string", "format": "uuid" }, "draftVersion": { "type": "string", "minLength": 1, "maxLength": 19, "pattern": "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$", "description": "实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确范围字符串" }, "draftRevisionId": { "type": "string", "format": "uuid" }, "contentDigest": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "draftType": { "const": "quality.samplingMethod" }, "state": { "const": "draft" }, "instrumentCount": { "type": "integer", "minimum": 0, "maximum": 1e3 }, "instrumentSources": { "type": "array", "minItems": 0, "maxItems": 1e3, "items": { "type": "object", "additionalProperties": false, "properties": { "clientLineKey": { "type": "string", "minLength": 1, "maxLength": 128 }, "draftLineId": { "type": "string", "format": "uuid" } }, "required": ["clientLineKey", "draftLineId"] } } }, "required": ["draftId", "draftVersion", "draftRevisionId", "contentDigest", "draftType", "state", "instrumentCount", "instrumentSources"] } };
const required = ["eventId", "eventType", "schemaVersion", "receiptId", "sequence", "occurredAt", "result"];
const $schema = "https://json-schema.org/draft/2020-12/schema";
const title = "quality.samplingMethod.reviseDraft.event.schema.json";
const description = "254采样方法专用结构候选，来源与专用checker下一闭合；非运行许可";
const $id = "urn:mrpmes:operations437:native:b6682566b971534e5f81";
const reviseE = {
  type,
  additionalProperties,
  properties,
  required,
  $schema,
  title,
  description,
  $id
};
const identities$1 = /* @__PURE__ */ JSON.parse('{"create":{"command":"engineering.spec.createDraft","unit":"UNIT515-82fa978c06bb4ca7fb4a3e92","av":"AV458-0a1628776a9a78b5dc64","selection":{"path":"docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json","pointer":"/entries/30","sha256":"85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee"},"selectedBusinessReview":"typed参数与定义版、真实单位/图纸和specPolicy；数量/重量/长度不混。","schemas":{"pureBusiness":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"chain436-business.1"},"tenantId":{"type":"string","format":"uuid"},"actorId":{"type":"string","format":"uuid"},"entryCode":{"const":"engineering.spec.createDraft"},"wireVersion":{"const":"u22-sales-engineering-plan.design.1"},"business":{"type":"object","additionalProperties":false,"properties":{"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","engineeringSpecPolicyRevisionId"]}},"required":["businessDate","reason","payload"],"title":"工程规格修订建立草稿请求"},"captureDependentProofsAllowed":{"const":false}},"required":["schemaVersion","tenantId","actorId","entryCode","wireVersion","business","captureDependentProofsAllowed"],"$id":"urn:mrpmes:chain436:business.engineering.spec.createDraft","$schema":"https://json-schema.org/draft/2020-12/schema"},"logical":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"mes.logical-replay.design.428.1"},"actionVariantKey":{"const":"AV458-0a1628776a9a78b5dc64"},"commandCode":{"const":"engineering.spec.createDraft"},"business":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"chain436-business.1"},"tenantId":{"type":"string","format":"uuid"},"actorId":{"type":"string","format":"uuid"},"entryCode":{"const":"engineering.spec.createDraft"},"wireVersion":{"const":"u22-sales-engineering-plan.design.1"},"business":{"type":"object","additionalProperties":false,"properties":{"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","engineeringSpecPolicyRevisionId"]}},"required":["businessDate","reason","payload"],"title":"工程规格修订建立草稿请求"},"captureDependentProofsAllowed":{"const":false}},"required":["schemaVersion","tenantId","actorId","entryCode","wireVersion","business","captureDependentProofsAllowed"],"$id":"urn:mrpmes:chain436:business.engineering.spec.createDraft","$schema":"https://json-schema.org/draft/2020-12/schema"},"idempotencyKey":{"type":"string","minLength":1,"maxLength":128}},"required":["schemaVersion","actionVariantKey","commandCode","business","idempotencyKey"],"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:mrpmes:envelope428:logical-AV458-0a1628776a9a78b5dc64"},"currentLogical509":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"mes.logical-business.design.509.1"},"actionVariantKey":{"const":"AV458-0a1628776a9a78b5dc64"},"commandCode":{"const":"engineering.spec.createDraft"},"business":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"chain436-business.1"},"tenantId":{"type":"string","format":"uuid"},"actorId":{"type":"string","format":"uuid"},"entryCode":{"const":"engineering.spec.createDraft"},"wireVersion":{"const":"u22-sales-engineering-plan.design.1"},"business":{"type":"object","additionalProperties":false,"properties":{"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","engineeringSpecPolicyRevisionId"]}},"required":["businessDate","reason","payload"],"title":"工程规格修订建立草稿请求"},"captureDependentProofsAllowed":{"const":false}},"required":["schemaVersion","tenantId","actorId","entryCode","wireVersion","business","captureDependentProofsAllowed"],"$id":"urn:mrpmes:chain436:business.engineering.spec.createDraft","$schema":"https://json-schema.org/draft/2020-12/schema"}},"required":["schemaVersion","actionVariantKey","commandCode","business"],"$id":"urn:mrpmes:boundary509:logical-AV458-0a1628776a9a78b5dc64","$schema":"https://json-schema.org/draft/2020-12/schema"},"nativeRequest":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"u22-chain436-native.design.1.native464"},"idempotencyKey":{"type":"string","minLength":1,"maxLength":128},"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"approvalRef":{"type":"string","format":"uuid","description":"服务端核验的批准身份"},"dependencySnapshotId":{"type":"string","format":"uuid","description":"跨对象读取快照身份"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","engineeringSpecPolicyRevisionId"]}},"required":["schemaVersion","idempotencyKey","businessDate","reason","payload"],"title":"工程规格修订建立草稿请求"},"nativeResponse":{"type":"object","additionalProperties":false,"properties":{"status":{"const":"completed"},"receipt":{"type":"object","additionalProperties":false,"properties":{"receiptId":{"type":"string","format":"uuid","description":"全时间稳定命令回执ID"},"commandCode":{"const":"engineering.spec.createDraft"},"idempotencyKey":{"type":"string","minLength":1,"maxLength":128,"description":"原始命令键"},"resultKind":{"const":"draft"},"completedAt":{"type":"string","format":"date-time","pattern":"(?:Z|[+-][0-9]{2}:[0-9]{2})$","description":"服务端完成时间"},"replayed":{"type":"boolean"},"affectedObjects":{"type":"array","minItems":1,"maxItems":1,"items":{"type":"object","additionalProperties":false,"properties":{"objectType":{"const":"domain_draft"},"objectId":{"type":"string","format":"uuid"},"revisionRef":{"type":"object","additionalProperties":false,"properties":{"kind":{"const":"cas"},"committedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["kind","committedVersion"]}},"required":["objectType","objectId","revisionRef"]}}},"required":["receiptId","commandCode","idempotencyKey","resultKind","completedAt","replayed","affectedObjects"]},"result":{"type":"object","additionalProperties":false,"properties":{"draftId":{"type":"string","format":"uuid"},"draftVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"},"draftRevisionId":{"type":"string","format":"uuid","description":"本次新写固定正文身份"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid"},"state":{"const":"draft"}},"required":["draftId","draftVersion","draftRevisionId","contentDigest","engineeringSpecPolicyRevisionId","state"]}},"required":["status","receipt","result"],"title":"工程规格修订建立草稿响应"}}},"revise":{"command":"engineering.spec.reviseDraft","unit":"UNIT515-2525375fc9810e2d52c36060","av":"AV458-28d3be8ec5610f14cb5a","selection":{"path":"docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json","pointer":"/entries/31","sha256":"85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee"},"selectedBusinessReview":"保原digest/CAS，改字段使旧验证/批准重新判断，已发布固定spec不覆写。","schemas":{"pureBusiness":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"chain436-business.1"},"tenantId":{"type":"string","format":"uuid"},"actorId":{"type":"string","format":"uuid"},"entryCode":{"const":"engineering.spec.reviseDraft"},"wireVersion":{"const":"u22-sales-engineering-plan.design.1"},"business":{"type":"object","additionalProperties":false,"properties":{"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"draft":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$","description":"替代完整正文摘要"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","draft","contentDigest","engineeringSpecPolicyRevisionId"]}},"required":["businessDate","reason","payload"],"title":"工程规格修订完整修改草稿请求"},"captureDependentProofsAllowed":{"const":false}},"required":["schemaVersion","tenantId","actorId","entryCode","wireVersion","business","captureDependentProofsAllowed"],"$id":"urn:mrpmes:chain436:business.engineering.spec.reviseDraft","$schema":"https://json-schema.org/draft/2020-12/schema"},"logical":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"mes.logical-replay.design.428.1"},"actionVariantKey":{"const":"AV458-28d3be8ec5610f14cb5a"},"commandCode":{"const":"engineering.spec.reviseDraft"},"business":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"chain436-business.1"},"tenantId":{"type":"string","format":"uuid"},"actorId":{"type":"string","format":"uuid"},"entryCode":{"const":"engineering.spec.reviseDraft"},"wireVersion":{"const":"u22-sales-engineering-plan.design.1"},"business":{"type":"object","additionalProperties":false,"properties":{"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"draft":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$","description":"替代完整正文摘要"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","draft","contentDigest","engineeringSpecPolicyRevisionId"]}},"required":["businessDate","reason","payload"],"title":"工程规格修订完整修改草稿请求"},"captureDependentProofsAllowed":{"const":false}},"required":["schemaVersion","tenantId","actorId","entryCode","wireVersion","business","captureDependentProofsAllowed"],"$id":"urn:mrpmes:chain436:business.engineering.spec.reviseDraft","$schema":"https://json-schema.org/draft/2020-12/schema"},"idempotencyKey":{"type":"string","minLength":1,"maxLength":128}},"required":["schemaVersion","actionVariantKey","commandCode","business","idempotencyKey"],"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:mrpmes:envelope428:logical-AV458-28d3be8ec5610f14cb5a"},"currentLogical509":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"mes.logical-business.design.509.1"},"actionVariantKey":{"const":"AV458-28d3be8ec5610f14cb5a"},"commandCode":{"const":"engineering.spec.reviseDraft"},"business":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"chain436-business.1"},"tenantId":{"type":"string","format":"uuid"},"actorId":{"type":"string","format":"uuid"},"entryCode":{"const":"engineering.spec.reviseDraft"},"wireVersion":{"const":"u22-sales-engineering-plan.design.1"},"business":{"type":"object","additionalProperties":false,"properties":{"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"draft":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$","description":"替代完整正文摘要"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","draft","contentDigest","engineeringSpecPolicyRevisionId"]}},"required":["businessDate","reason","payload"],"title":"工程规格修订完整修改草稿请求"},"captureDependentProofsAllowed":{"const":false}},"required":["schemaVersion","tenantId","actorId","entryCode","wireVersion","business","captureDependentProofsAllowed"],"$id":"urn:mrpmes:chain436:business.engineering.spec.reviseDraft","$schema":"https://json-schema.org/draft/2020-12/schema"}},"required":["schemaVersion","actionVariantKey","commandCode","business"],"$id":"urn:mrpmes:boundary509:logical-AV458-28d3be8ec5610f14cb5a","$schema":"https://json-schema.org/draft/2020-12/schema"},"nativeRequest":{"type":"object","additionalProperties":false,"properties":{"schemaVersion":{"const":"u22-chain436-native.design.1.native464"},"idempotencyKey":{"type":"string","minLength":1,"maxLength":128},"businessDate":{"type":"string","format":"date","description":"主体经营日历业务日；不会决定created_at分区"},"reason":{"type":"string","minLength":1,"maxLength":2000,"description":"原因；审批和审计用途"},"approvalRef":{"type":"string","format":"uuid","description":"服务端核验的批准身份"},"dependencySnapshotId":{"type":"string","format":"uuid","description":"跨对象读取快照身份"},"payload":{"type":"object","additionalProperties":false,"properties":{"spec":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"alloyGrade":{"type":"string","minLength":1,"maxLength":64,"description":"合金牌号"},"temper":{"type":"string","minLength":1,"maxLength":64,"description":"状态"},"surfaceCode":{"type":"string","minLength":1,"maxLength":64,"description":"表面处理定义"},"colorCode":{"type":"string","minLength":1,"maxLength":64,"description":"颜色定义"},"lengthMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"长度mm；领域守卫要求严格大于0"},"lengthToleranceMm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"公差绝对值mm；非负，上限numeric(20,6)"},"linearMassKgM":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选米重kg/m；非负，上限numeric(20,6)"},"pieceMassKg":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"候选单件重kg；非负，上限numeric(20,6)"},"coatingUm":{"type":"string","pattern":"^(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$","description":"涂层厚度μm；非负，上限numeric(20,6)"},"hardnessRequirement":{"type":"string","minLength":1,"maxLength":2000,"description":"受控硬度要求"},"piecesPerPack":{"type":"integer","minimum":1,"description":"包装件数","maximum":2147483647},"parameters":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"object","additionalProperties":false,"properties":{"definitionId":{"type":"string","format":"uuid","description":"受控工程参数定义"},"valueKind":{"type":"string","enum":["numeric","text","boolean"],"description":"定义的参数类型"},"numberValue":{"type":"string","pattern":"^-?(?:0|[1-9][0-9]{0,13})(?:\\\\.[0-9]{1,6})?$"},"uomId":{"type":"string","format":"uuid","description":"数值参数单位"},"textValue":{"type":"string","minLength":1,"maxLength":2000,"description":"枚举/文本值"},"booleanValue":{"type":"boolean"},"definitionRevisionId":{"type":"string","format":"uuid","description":"同definition的固定已发布类型/单位/范围修订；不按当前头解释历史"}},"required":["definitionId","valueKind","definitionRevisionId"],"oneOf":[{"properties":{"valueKind":{"const":"numeric"}},"required":["numberValue","uomId"],"not":{"anyOf":[{"required":["textValue"]},{"required":["booleanValue"]}]}},{"properties":{"valueKind":{"const":"text"}},"required":["textValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["booleanValue"]},{"required":["uomId"]}]}},{"properties":{"valueKind":{"const":"boolean"}},"required":["booleanValue"],"not":{"anyOf":[{"required":["numberValue"]},{"required":["textValue"]},{"required":["uomId"]}]}}]},"description":"类型化工程参数，不开放任意requirements JSON"},"drawingRevisionIds":{"type":"array","minItems":0,"maxItems":500,"items":{"type":"string","format":"uuid","description":"受权已检疫图纸版"},"description":"受权已检疫图纸版","uniqueItems":true},"draftPolicyRevisionId":{"type":"string","format":"uuid","description":"本域草稿结构及验证政策"},"draft":{"type":"object","additionalProperties":false,"properties":{"id":{"type":"string","format":"uuid","description":"业务对象ID"},"expectedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["id","expectedVersion"]},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$","description":"替代完整正文摘要"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid","description":"真实已发布适用工程规格政策修订，服务器唯一选定核对，不由caller挑宽松profile"}},"required":["spec","parameters","drawingRevisionIds","draftPolicyRevisionId","draft","contentDigest","engineeringSpecPolicyRevisionId"]}},"required":["schemaVersion","idempotencyKey","businessDate","reason","payload"],"title":"工程规格修订完整修改草稿请求"},"nativeResponse":{"type":"object","additionalProperties":false,"properties":{"status":{"const":"completed"},"receipt":{"type":"object","additionalProperties":false,"properties":{"receiptId":{"type":"string","format":"uuid","description":"全时间稳定命令回执ID"},"commandCode":{"const":"engineering.spec.reviseDraft"},"idempotencyKey":{"type":"string","minLength":1,"maxLength":128,"description":"原始命令键"},"resultKind":{"const":"draft"},"completedAt":{"type":"string","format":"date-time","pattern":"(?:Z|[+-][0-9]{2}:[0-9]{2})$","description":"服务端完成时间"},"replayed":{"type":"boolean"},"affectedObjects":{"type":"array","minItems":1,"maxItems":1,"items":{"type":"object","additionalProperties":false,"properties":{"objectType":{"const":"domain_draft"},"objectId":{"type":"string","format":"uuid"},"revisionRef":{"type":"object","additionalProperties":false,"properties":{"kind":{"const":"cas"},"committedVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"}},"required":["kind","committedVersion"]}},"required":["objectType","objectId","revisionRef"]}}},"required":["receiptId","commandCode","idempotencyKey","resultKind","completedAt","replayed","affectedObjects"]},"result":{"type":"object","additionalProperties":false,"properties":{"draftId":{"type":"string","format":"uuid"},"draftVersion":{"type":"string","minLength":1,"maxLength":19,"pattern":"^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$","description":"实际正BIGINT业务CAS的十进制字符串，不JS number；新协议精确BIGINT字符串"},"draftRevisionId":{"type":"string","format":"uuid","description":"本次新写固定正文身份"},"contentDigest":{"type":"string","pattern":"^[0-9a-f]{64}$"},"engineeringSpecPolicyRevisionId":{"type":"string","format":"uuid"},"state":{"const":"draft"}},"required":["draftId","draftVersion","draftRevisionId","contentDigest","engineeringSpecPolicyRevisionId","state"]}},"required":["status","receipt","result"],"title":"工程规格修订完整修改草稿响应"}}}}');
const catalog$2 = {
  identities: identities$1
};
const clone$3 = (x) => structuredClone(x);
function freeze$a(v) {
  if (v && typeof v === "object") {
    Object.freeze(v);
    Object.values(v).forEach(freeze$a);
  }
  return v;
}
freeze$a(Object.fromEntries(Object.entries(catalog$2.identities).map(([a, x]) => [a, { unit: x.unit, av: x.av, command: x.command }])));
const owners$8 = /* @__PURE__ */ new Map();
const engineeringReaders = /* @__PURE__ */ new WeakMap();
function readSpecEngineeringSource(handle, { revisionId = null } = {}) {
  const ownerId = handle && engineeringReaders.get(handle), o = ownerId && owners$8.get(ownerId);
  if (!o) return freeze$a({ state: "missing_owner_or_reader", head: null, record: null });
  if (!o.authority.reader) return freeze$a({ state: "denied", head: null, record: null });
  const observation = { authorityRevision: o.authority.revision, sourceRevision: o.source.revision, sourceState: o.source.state };
  const common = { owner: ownerId, tenantId: o.tenantId, actorId: o.actorId, itemId: o.sources.spec.original.itemId, customerId: o.sources.spec.original.customerId, specId: o.sources.spec.original.id, specObservedVersion: o.sources.spec.original.expectedVersion, observation };
  if (revisionId !== null) {
    const record2 = [...o.delivered].map((k) => o.originals.get(k)).find((r) => r.head.revision === revisionId);
    return freeze$a(clone$3({ ...common, state: record2 ? "fixed_received" : "not_received", head: (record2 == null ? void 0 : record2.head) || null, record: record2 || null, pending: !!o.pending }));
  }
  if (o.pending) return freeze$a(clone$3({ ...common, state: "pending_original", head: null, record: null }));
  if (o.source.state !== "current") return freeze$a(clone$3({ ...common, state: "source_changed", head: null, record: null }));
  if (!o.head) return freeze$a(clone$3({ ...common, state: "unsaved", head: null, record: null }));
  const record = [...o.delivered].map((k) => o.originals.get(k)).find((r) => r.head.revision === o.head.revision);
  if (!record) return freeze$a(clone$3({ ...common, state: "not_received", head: null, record: null }));
  return freeze$a(clone$3({ ...common, state: "current_received", head: o.head, record, sources: o.sources }));
}
function captureSpecEngineeringSourceFence(handle) {
  const ownerId = engineeringReaders.get(handle), o = ownerId && owners$8.get(ownerId);
  if (!o || !o.authority.reader) return null;
  const authority = o.authority, authorityRevision = authority.revision, reader = authority.reader, author = authority.author, source2 = o.source, sourceRevision = source2.revision, sourceState = source2.state, head = o.head, sequence = o.sequence, pending = o.pending, sources = o.sources, delivered = [...o.delivered], originals = [...o.originals];
  return () => engineeringReaders.get(handle) === ownerId && owners$8.get(ownerId) === o && o.authority === authority && authority.revision === authorityRevision && authority.reader === reader && authority.author === author && o.source === source2 && source2.revision === sourceRevision && source2.state === sourceState && o.head === head && o.sequence === sequence && o.pending === pending && o.sources === sources && o.delivered.size === delivered.length && delivered.every((k) => o.delivered.has(k)) && o.originals.size === originals.length && originals.every(([k, v]) => o.originals.get(k) === v);
}
function captureEngineeringPassiveState(p) {
  if (!p) return null;
  const shallow = (x) => x && typeof x === "object" ? Object.entries(x) : null, entries = Object.entries(p).map(([key, value]) => ({ key, value, kind: value instanceof Map ? "map" : value instanceof Set ? "set" : "value", items: value instanceof Map ? [...value].map(([k, v]) => [k, v, shallow(v)]) : value instanceof Set ? [...value] : shallow(value) }));
  const same2 = (v, items2) => items2 === null || Object.keys(v).length === items2.length && items2.every(([k, x]) => v[k] === x);
  return () => {
    if (Object.keys(p).length !== entries.length) return false;
    for (const x of entries) {
      const v = p[x.key];
      if (v !== x.value) return false;
      if (x.kind === "map") {
        if (v.size !== x.items.length) return false;
        for (const [k, value, fields] of x.items) if (v.get(k) !== value || !same2(value, fields)) return false;
      } else if (x.kind === "set") {
        if (v.size !== x.items.length || x.items.some((k) => !v.has(k))) return false;
      } else if (!same2(v, x.items)) return false;
    }
    return true;
  };
}
const ownDescriptor = Object.getOwnPropertyDescriptor, prototypeOf = Object.getPrototypeOf, cloneSession = globalThis.structuredClone.bind(globalThis);
function captureEngineeringSessionReadMask(session) {
  if (!session || typeof session !== "object") return null;
  const keys = ["owner", "reader", "author", "authorityRevision", "source"], chain = [], seen = /* @__PURE__ */ new Set();
  let node = session;
  while (node !== null) {
    if (seen.has(node)) return null;
    seen.add(node);
    const descriptors = keys.map((k) => [k, ownDescriptor(node, k)]);
    if (descriptors.some(([, d]) => d && (!Object.hasOwn(d, "value") || d.get || d.set))) return null;
    try {
      cloneSession(node);
    } catch {
      return null;
    }
    const parent = prototypeOf(node);
    chain.push({ node, parent, descriptors });
    node = parent;
  }
  return () => {
    for (const { node: node2, parent, descriptors } of chain) {
      if (prototypeOf(node2) !== parent) return false;
      for (const [k, before] of descriptors) {
        const after = ownDescriptor(node2, k);
        if (!before) {
          if (after) return false;
        } else if (!after || !Object.hasOwn(after, "value") || after.get || after.set || after.value !== before.value || after.writable !== before.writable || after.enumerable !== before.enumerable || after.configurable !== before.configurable) return false;
      }
    }
    return true;
  };
}
const clone$2 = (x) => structuredClone(x);
freeze$9({
  create: { unit: "UNIT515-4aa8cc194af07a6ac2b45917", av: "AV458-3e016a2fc4176a72cddc", command: "engineering.route.createDraft" },
  revise: { unit: "UNIT515-0018ee87f77aae540287cecd", av: "AV458-8867ea25977c3c5a381c", command: "engineering.route.reviseDraft" }
});
function freeze$9(v) {
  if (v && typeof v === "object") {
    Object.freeze(v);
    Object.values(v).forEach(freeze$9);
  }
  return v;
}
const owners$7 = /* @__PURE__ */ new Map();
function owner(s) {
  return owners$7.get(s.owner);
}
function observeAuthority(s) {
  const o = owner(s);
  if (!o) return null;
  let changed = false;
  if ((s.authorityRevision ?? 0) === o.authority.revision) {
    for (const key of ["reader", "author"]) if (s[key] === false && o.authority[key]) {
      o.authority[key] = false;
      changed = true;
    }
  }
  if (changed) o.authority.revision++;
  return o.authority;
}
function routeAuthority(s) {
  const a = observeAuthority(s), o = owner(s);
  return a ? { ...clone$2(a), reader: a.reader && linkedSpecReadable(o) } : { reader: false, author: false, revision: null };
}
function canRead(s) {
  const a = observeAuthority(s);
  return !!(s.reader && (a == null ? void 0 : a.reader) && linkedSpecReadable(owner(s)));
}
function linkedSpecReadable(o) {
  return !(o == null ? void 0 : o.specReader) || readSpecEngineeringSource(o.specReader, { revisionId: o.specBinding.revision }).state === "fixed_received";
}
function linkedSpecCurrent(o) {
  if (!(o == null ? void 0 : o.specReader)) return { state: "ordinary_independent_source" };
  const source2 = readSpecEngineeringSource(o.specReader);
  if (source2.state !== "current_received" || source2.head.revision !== o.specBinding.revision || source2.tenantId !== o.tenantId || source2.itemId !== o.cohort.itemId || source2.customerId !== o.cohort.customerId) return { state: "linked_spec_changed_or_unavailable" };
  return { state: "linked_spec_current", observation: source2.observation, head: { id: source2.head.id, version: source2.head.version, revision: source2.head.revision, digest: source2.head.digest } };
}
function localRouteSources(s) {
  return canRead(s) && owner(s) ? clone$2(owner(s).sources) : [];
}
function readRouteMaterial(s, { revisionId = null } = {}) {
  const o = owner(s);
  if (!o) return freeze$9({ state: "owner_ended", current: null, fixed: null, records: [] });
  if (!canRead(s)) return freeze$9({ state: "denied", current: null, fixed: null, records: [] });
  const records = [...o.delivered].map((k) => clone$2(o.originals.get(k))), fixed = revisionId ? records.find((r) => r.head.revision === revisionId) || null : null;
  const current2 = !o.pending && o.head && records.find((r) => r.head.revision === o.head.revision) || null;
  return freeze$9(clone$2({ state: o.pending ? "pending_original" : current2 ? "current_received" : "unsaved", owner: s.owner, tenantId: o.tenantId, cohort: o.cohort || null, sourceObservation: linkedSpecCurrent(o), authority: routeAuthority(s), pending: o.pending ? o.locators.get(o.pending) : null, current: current2, fixed, records, latestReceived: records.at(-1) || null }));
}
function captureLocalRouteMaterialFence(session, expectedDraftId = null) {
  const mask = captureEngineeringSessionReadMask(session);
  if (!mask) return null;
  const id2 = session.owner, o = owners$7.get(id2);
  if (!o || !o.authority.reader || expectedDraftId && ![...o.originals.values()].some((r) => r.head.id === expectedDraftId)) return null;
  const local = captureEngineeringPassiveState(o), spec = o.specReader ? captureSpecEngineeringSourceFence(o.specReader) : () => true;
  if (!spec) return null;
  return () => mask() && owners$7.get(id2) === o && local() && spec();
}
const clone$1 = (x) => structuredClone(x);
const owners$6 = /* @__PURE__ */ new Map();
const identities = { create: { unit: "UNIT515-4ca5247b116041255e6d181f", av: "AV458-b26a08feefb058665217", command: "engineering.bom.createDraft" }, revise: { unit: "UNIT515-0943646a0f707b0cfc9ee7f9", av: "AV458-8cc0892a1e312ae581f4", command: "engineering.bom.reviseDraft" } };
const freeze$8 = (x) => {
  if (x && typeof x === "object") {
    Object.freeze(x);
    Object.values(x).forEach(freeze$8);
  }
  return x;
};
freeze$8(identities);
function observeBomAuthority(s) {
  const o = owners$6.get(s.owner);
  if (!o) return null;
  let changed = false;
  if ((s.authorityRevision ?? 0) === o.authority.revision) {
    for (const k of ["reader", "author"]) if (s[k] === false && o.authority[k]) {
      o.authority[k] = false;
      changed = true;
    }
  }
  if (changed) o.authority.revision++;
  return o.authority;
}
function bomAuthority(s) {
  const a = observeBomAuthority(s);
  return a ? clone$1(a) : { reader: false, author: false, revision: null };
}
function canReadBom(s) {
  const a = observeBomAuthority(s);
  return !!(s.reader && (a == null ? void 0 : a.reader));
}
function bomSources(s) {
  return canReadBom(s) && owners$6.has(s.owner) ? clone$1(owners$6.get(s.owner).sources) : null;
}
function readableOriginal(o, record) {
  const out = clone$1(record);
  const sourceAuthority = routeAuthority({ owner: o.routeOwner, reader: true, author: true });
  if (!sourceAuthority.reader) {
    out.routeSource = null;
    out.routeSourceAccess = { state: "denied", reason: "路线原文当前读取权限不足；本BOM自身原输入与回执仍保留。" };
  }
  return out;
}
function readBomMaterial(s, { revisionId = null } = {}) {
  const o = owners$6.get(s == null ? void 0 : s.owner);
  if (!o) return freeze$8({ state: "owner_ended", current: null, fixed: null, records: [] });
  if (!canReadBom(s)) return freeze$8({ state: "denied", current: null, fixed: null, records: [] });
  const records = [...o.delivered].map((k) => readableOriginal(o, o.originals.get(k))), fixed = revisionId ? records.find((r) => r.head.revision === revisionId) || null : null;
  const current2 = !o.pending && o.head && records.find((r) => r.head.revision === o.head.revision) || null;
  const route = readRouteMaterial({ owner: o.routeOwner, reader: true, author: true });
  return freeze$8(clone$1({ state: o.pending ? "pending_original" : current2 ? "current_received" : "unsaved", owner: s.owner, authority: bomAuthority(s), routeOwner: o.routeOwner, routeAccess: route.state, cohort: route.cohort || null, pending: o.pending ? o.locators.get(o.pending) : null, current: current2, fixed, records, latestReceived: records.at(-1) || null }));
}
function captureLocalBomMaterialFence(session, expectedDraftId = null) {
  const mask = captureEngineeringSessionReadMask(session);
  if (!mask) return null;
  const id2 = session.owner, o = owners$6.get(id2);
  if (!o || !o.authority.reader || expectedDraftId && ![...o.originals.values()].some((r) => r.head.id === expectedDraftId)) return null;
  const local = captureEngineeringPassiveState(o), route = captureLocalRouteMaterialFence({ owner: o.routeOwner }, o.routeHead.id);
  if (!route) return null;
  return () => mask() && owners$6.get(id2) === o && local() && route();
}
const engineeringCanonical = (x) => x === null || typeof x !== "object" ? JSON.stringify(x) : Array.isArray(x) ? "[" + x.map(engineeringCanonical).join(",") + "]" : "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + engineeringCanonical(x[k])).join(",") + "}";
const engineeringDigest = (x) => sha256(engineeringCanonical(x));
const canon = (x) => x === null || typeof x !== "object" ? JSON.stringify(x) : Array.isArray(x) ? "[" + x.map(canon).join(",") + "]" : "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canon(x[k])).join(",") + "}";
const eq = (a, b) => canon(a) === canon(b), obj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function localEngineeringSchemaErrors(schema, value, path = "$") {
  const e = [], test = (s, v) => localEngineeringSchemaErrors(s, v, path).length === 0;
  if (schema === false) return [path + ": false schema"];
  if (schema === true) return [];
  const allowed = /* @__PURE__ */ new Set(["$id", "$schema", "title", "description", "type", "const", "enum", "required", "properties", "additionalProperties", "items", "minItems", "maxItems", "minLength", "maxLength", "minimum", "maximum", "pattern", "format", "allOf", "anyOf", "oneOf", "not", "if", "then", "else", "uniqueItems", "contains", "minContains", "maxContains"]);
  if (Object.keys(schema).some((k) => !allowed.has(k))) return [path + ": unsupported schema vocabulary"];
  if ("const" in schema && !eq(schema.const, value)) e.push(path + ": const");
  if (schema.enum && !schema.enum.some((v) => eq(v, value))) e.push(path + ": enum");
  if (schema.type) {
    const t = schema.type, ok = t === "object" ? obj(value) : t === "array" ? Array.isArray(value) : t === "integer" ? Number.isSafeInteger(value) : t === "null" ? value === null : typeof value === t;
    if (!ok) return [...e, path + ": " + t];
  }
  if (typeof value === "string") {
    const len = [...value].length;
    if (schema.minLength !== void 0 && len < schema.minLength || schema.maxLength !== void 0 && len > schema.maxLength) e.push(path + ": length");
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) e.push(path + ": pattern");
    if (schema.format === "uuid" && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) e.push(path + ": uuid");
    if (schema.format === "date" && !isCalendarDate(value) || schema.format === "date-time" && !isOffsetDateTime(value)) e.push(path + ": calendar/time");
  }
  if (typeof value === "number" && schema.minimum !== void 0 && value < schema.minimum) e.push(path + ": minimum");
  if (typeof value === "number" && schema.maximum !== void 0 && value > schema.maximum) e.push(path + ": maximum");
  if (obj(value)) {
    for (const k of schema.required || []) if (!Object.hasOwn(value, k)) e.push(path + "." + k + ": required");
    for (const [k, v] of Object.entries(value)) {
      if (schema.properties && Object.hasOwn(schema.properties, k)) e.push(...localEngineeringSchemaErrors(schema.properties[k], v, path + "." + k));
      else if (schema.additionalProperties === false) e.push(path + "." + k + ": additional");
    }
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== void 0 && value.length < schema.minItems || schema.maxItems !== void 0 && value.length > schema.maxItems) e.push(path + ": items count");
    if (schema.uniqueItems && value.some((v, i) => value.slice(0, i).some((x) => eq(x, v)))) e.push(path + ": uniqueItems");
    if (schema.contains) {
      const n = value.filter((v) => test(schema.contains, v)).length;
      if (n < (schema.minContains ?? 1) || schema.maxContains !== void 0 && n > schema.maxContains) e.push(path + ": contains count");
    }
    for (let i = 0; i < value.length; i++) {
      if (!Object.hasOwn(value, i)) e.push(path + "[" + i + "]: missing array position");
      else if (schema.items) e.push(...localEngineeringSchemaErrors(schema.items, value[i], path + "[" + i + "]"));
    }
  }
  if (schema.allOf) for (const s of schema.allOf) e.push(...localEngineeringSchemaErrors(s, value, path));
  if (schema.anyOf && !schema.anyOf.some((s) => test(s, value))) e.push(path + ": anyOf");
  if (schema.oneOf && schema.oneOf.filter((s) => test(s, value)).length !== 1) e.push(path + ": oneOf");
  if (schema.not && test(schema.not, value)) e.push(path + ": not");
  if (schema.if) {
    const branch = test(schema.if, value) ? schema.then : schema.else;
    if (branch) e.push(...localEngineeringSchemaErrors(branch, value, path));
  }
  return e;
}
const owners$5 = /* @__PURE__ */ new WeakMap(), revisions = /* @__PURE__ */ new WeakMap(), readers$8 = /* @__PURE__ */ new WeakMap(), domainWriters = /* @__PURE__ */ new WeakMap();
const clone = (x) => structuredClone(x);
const equal = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const sameSource = (a, b) => equal(a.spec, b.spec) && equal(a.route, b.route) && equal(a.bom, b.bom);
const freeze$7 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$7);
    Object.freeze(x);
  }
  return x;
};
function source(p) {
  var _a, _b, _c, _d, _e, _f, _g;
  const spec = readSpecEngineeringSource(p.specReader), route = readRouteMaterial(p.routeSession), fixedSpec = p.fixedSpecRevision ? readSpecEngineeringSource(p.specReader, { revisionId: p.fixedSpecRevision }) : spec, fixedRoute = p.fixedRouteRevision ? readRouteMaterial(p.routeSession, { revisionId: p.fixedRouteRevision }).fixed : route == null ? void 0 : route.current, bom = p.bomSession ? readBomMaterial(p.bomSession) : null, fixedBom = p.fixedBomRevision ? readBomMaterial(p.bomSession, { revisionId: p.fixedBomRevision }).fixed : bom == null ? void 0 : bom.current;
  const readable = (spec == null ? void 0 : spec.state) !== "denied" && (spec == null ? void 0 : spec.state) !== "owner_ended" && (route == null ? void 0 : route.state) !== "denied" && (route == null ? void 0 : route.state) !== "owner_ended" && !!(fixedSpec == null ? void 0 : fixedSpec.head) && !!fixedRoute && (!p.bomSession || !!fixedBom);
  const frame2 = { spec: spec ? { state: spec.state, head: spec.head, observation: spec.observation, tenantId: spec.tenantId } : null, route: route ? { state: route.state, current: route.current, authority: route.authority, sourceObservation: route.sourceObservation, pending: route.pending } : null, fixedSpec, fixedRoute, bom, fixedBom: fixedBom || null, authorityEpoch: p.authorityEpoch, roleEpoch: p.roleEpoch };
  if (!readable || !p.reader) return { readable: false, current: false, frame: frame2 };
  const r = (_a = route.current) == null ? void 0 : _a.head.body;
  const cohort = route.cohort && route.cohort.specOwner === spec.owner && route.cohort.specId === spec.specId && route.cohort.itemId === spec.itemId && route.cohort.customerId === spec.customerId && ((_b = route.sourceObservation) == null ? void 0 : _b.state) === "linked_spec_current";
  const bomCurrent = !p.bomSession || (bom == null ? void 0 : bom.state) === "current_received" && bom.routeAccess === "current_received" && bom.current.head.body.routeDraft.id === ((_c = route.current) == null ? void 0 : _c.head.id) && bom.current.head.body.routeDraft.expectedVersion === ((_d = route.current) == null ? void 0 : _d.head.version) && bom.current.input.pureBusiness.tenantId === spec.tenantId && equal(bom.cohort, route.cohort);
  const bound = !p.origin || !!spec.head && !!route.current && equal(p.origin.specDraft, { id: spec.head.id, expectedVersion: spec.head.version }) && equal(p.origin.routeDraft, { id: route.current.head.id, expectedVersion: route.current.head.version }) && (!p.bomSession || !!(bom == null ? void 0 : bom.current) && equal(p.origin.bomDraft, { id: bom.current.head.id, expectedVersion: bom.current.head.version }));
  const current2 = !!bound && !!cohort && !!bomCurrent && spec.state === "current_received" && route.state === "current_received" && ((_e = route.authority) == null ? void 0 : _e.author) === true && ((_f = route.authority) == null ? void 0 : _f.reader) === true && ((_g = r == null ? void 0 : r.specDraft) == null ? void 0 : _g.id) === spec.head.id && r.specDraft.expectedVersion === spec.head.version && route.tenantId === spec.tenantId;
  return { readable: true, current: current2, frame: frame2, spec, route, bom, routeOriginals: localRouteSources(p.routeSession), bomOriginals: p.bomSession ? bomSources(p.bomSession) : null };
}
function ready(p, role) {
  const s = source(p);
  return { s, ok: s.current && p.writer && p.role === role };
}
function readLocalEngineeringMaterial(handle, revision) {
  const p = owners$5.get(handle), v = revisions.get(revision);
  if (!p || !v || v.owner !== handle) return null;
  const sequence = p.sequence, before = source(p);
  if (!before.readable) return null;
  const result = { profile: p.catalog.profile, kind: v.kind, state: v.state, revisionId: v.revisionId, draftId: v.draftId, body: v.body, contentDigest: v.contentDigest, record: v.record, review: v.review, issuance: v.issuance, control: v.control || null, origin: p.origin, current: before.current && sameSource(before.frame, v.sourceFrame), registry: p.registry, issuer: p.issuer };
  const snapshot = clone(result), after = source(p);
  if (!after.readable || p.sequence !== sequence || !equal(before.frame, after.frame)) return null;
  return freeze$7(snapshot);
}
function inspectLocalEngineeringMaterials(handle) {
  const p = owners$5.get(handle);
  if (!p) return { state: "owner_ended" };
  const s = source(p);
  if (!s.readable) return { state: "denied" };
  return freeze$7(clone({ state: s.current ? "current" : "historical", role: p.role, authorityEpoch: p.authorityEpoch, roleEpoch: p.roleEpoch, origin: p.origin, registry: p.registry, issuer: p.issuer, materials: [...p.drafts.values()].map((h) => {
    const v = revisions.get(h);
    return { draftId: v.draftId, revisionId: v.revisionId, kind: v.kind, state: v.state, contentDigest: v.contentDigest };
  }), history: p.history, sequence: p.sequence, enterpriseIssued: false }));
}
function readLocalEngineeringIssuedMaterials(reader) {
  const handle = readers$8.get(reader), p = handle && owners$5.get(handle);
  if (!p) return null;
  const sequence = p.sequence, before = source(p);
  if (!before.readable) return null;
  const documents = [...p.byRevision.values()].map((h) => revisions.get(h)).filter((v) => v.state === "issued").map((v) => readLocalEngineeringMaterial(handle, v.handle));
  if (documents.some((x) => !x)) return null;
  const snapshot = clone({ profile: p.catalog.profile, origin: p.origin, documents, current: before.current, frame: before.frame, authorityEpoch: p.authorityEpoch, roleEpoch: p.roleEpoch, registry: p.registry, issuer: p.issuer }), after = source(p);
  if (!after.readable || p.sequence !== sequence || !equal(before.frame, after.frame)) return null;
  return freeze$7(snapshot);
}
function readLocalEngineeringMaterialDomainWriter(writer, reader) {
  const w = domainWriters.get(writer), p = w && owners$5.get(w.handle);
  if (!p || w.reader !== reader || readers$8.get(reader) !== w.handle || w.authorityEpoch !== p.authorityEpoch) return null;
  const sequence = p.sequence, before = ready(p, "issuer");
  if (!before.ok) return null;
  const snapshot = clone({ tenantId: p.tenantId, roles: p.roles, issuerId: p.issuer.id, origin: p.origin, authorityEpoch: p.authorityEpoch, roleEpoch: p.roleEpoch, materialSequence: p.sequence, sourceFrameDigest: engineeringDigest(before.s.frame), enterpriseIssued: false }), after = ready(p, "issuer");
  if (!after.ok || w.authorityEpoch !== p.authorityEpoch || p.sequence !== sequence || !equal(before.s.frame, after.s.frame)) return null;
  return freeze$7(snapshot);
}
const sourceAuthorities = /* @__PURE__ */ new WeakMap();
function readLocalEngineeringMaterialSourceAuthority(authority, reader) {
  const w = sourceAuthorities.get(authority), p = w && owners$5.get(w.handle);
  if (!p || w.reader !== reader || readers$8.get(reader) !== w.handle || w.authorityEpoch !== p.authorityEpoch || !["author", "reviewer", "issuer"].includes(p.role)) return null;
  const sequence = p.sequence, before = source(p);
  if (!before.readable || !p.writer) return null;
  const snapshot = clone({ sourceCurrent: before.current, tenantId: p.tenantId, roles: p.roles, role: p.role, actorId: p.roles[p.role], issuerId: p.issuer.id, origin: p.origin, authorityEpoch: p.authorityEpoch, roleEpoch: p.roleEpoch, materialSequence: p.sequence, sourceFrameDigest: engineeringDigest(before.frame), enterpriseIssued: false }), after = source(p);
  if (!after.readable || !p.writer || w.authorityEpoch !== p.authorityEpoch || p.sequence !== sequence || !equal(before.frame, after.frame)) return null;
  return freeze$7(snapshot);
}
function captureLocalEngineeringMaterialFence(reader) {
  const handle = readers$8.get(reader), p = handle && owners$5.get(handle);
  if (!p || !p.reader) return null;
  const upstream = [captureSpecEngineeringSourceFence(p.specReader), captureLocalRouteMaterialFence(p.routeSession, p.origin.routeDraft.id), p.bomSession ? captureLocalBomMaterialFence(p.bomSession, p.origin.bomDraft.id) : () => true];
  if (upstream.some((f) => typeof f !== "function")) return null;
  const sequence = p.sequence, authorityEpoch = p.authorityEpoch, roleEpoch = p.roleEpoch, role = p.role, writer = p.writer;
  return () => upstream.every((f) => f()) && readers$8.get(reader) === handle && owners$5.get(handle) === p && p.reader && p.writer === writer && p.sequence === sequence && p.authorityEpoch === authorityEpoch && p.roleEpoch === roleEpoch && p.role === role;
}
function captureEngineeringProviderFence(p, extra = []) {
  if (!p) return null;
  const material = captureLocalEngineeringMaterialFence(p.materialReader), local = captureEngineeringPassiveState(p);
  if (!material || !local || extra.some((f) => typeof f !== "function")) return null;
  return () => material() && local() && extra.every((f) => f());
}
const owners$4 = /* @__PURE__ */ new WeakMap(), readers$7 = /* @__PURE__ */ new WeakMap();
const copy$9 = (x) => structuredClone(x), same$8 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const freeze$6 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$6);
    Object.freeze(x);
  }
  return x;
};
const commands$1 = Object.fromEntries(["draft", "revise", "review", "publish", "changeState"].map((x) => [x, "local.engineering.instrument-source." + x]));
function capture$2(p) {
  const material = readLocalEngineeringIssuedMaterials(p.materialReader), authority = readLocalEngineeringMaterialSourceAuthority(p.authority, p.materialReader);
  return { material, authority, readable: !!material, current: !!(material == null ? void 0 : material.current) && !!(authority == null ? void 0 : authority.sourceCurrent) };
}
function readLocalEngineeringInstrumentSources(reader) {
  var _a;
  const handle = readers$7.get(reader), p = handle && owners$4.get(handle);
  if (!p) return null;
  const before = capture$2(p), sequence = p.sequence, epoch = p.viewEpoch;
  if (!before.readable) return null;
  const siteRows = [...p.visibleSites.values()].map((row2) => ({ row: copy$9(row2), currentObservation: !!before.material.current && same$8(row2, p.siteRows.get(row2.id)) })), instrumentRows = [...p.visibleInstruments.values()].map((row2) => {
    const site = siteRows.find((x) => x.row.id === row2.site_id), currentObservation = !!before.material.current && same$8(row2, p.instrumentRows.get(row2.id)) && !!(site == null ? void 0 : site.currentObservation);
    return { row: copy$9(row2), currentObservation, available: currentObservation && row2.status === "active" && site.row.status === "active", calibrationQualification: null };
  }), out = copy$9({ profile: "engineering.instrument-source.local.1", sites: siteRows, instruments: instrumentRows, draft: ((_a = p.visibleHead) == null ? void 0 : _a.head) || null, pending: p.pending, current: !!before.material.current && !p.pending && siteRows.every((x) => x.currentObservation) && instrumentRows.every((x) => x.currentObservation), sequence, viewEpoch: epoch, enterpriseIssued: false, calibrationFactsProduced: false, measurementFactsProduced: false, sqlExecuted: false }), after = capture$2(p);
  if (!after.readable || !same$8(before.material, after.material) || p.sequence !== sequence || p.viewEpoch !== epoch) return null;
  return freeze$6(out);
}
function readLocalEngineeringInstrumentSourceSetProof(reader, instrumentIds) {
  const handle = readers$7.get(reader), p = handle && owners$4.get(handle);
  if (!p || !Array.isArray(instrumentIds) || instrumentIds.length > 1e3 || Array.from({ length: instrumentIds.length }, (_, i) => !Object.hasOwn(instrumentIds, i) || typeof instrumentIds[i] !== "string").some(Boolean) || new Set(instrumentIds).size !== instrumentIds.length) return null;
  const ids = [...instrumentIds], guard = captureEngineeringProviderFence(p, []);
  if (!guard) return null;
  const before = capture$2(p), sequence = p.sequence, epoch = p.viewEpoch;
  if (!before.readable) return null;
  const selected2 = new Set(ids), origins = /* @__PURE__ */ new Map(), historyById = new Map(ids.map((id2) => [id2, []]));
  let scannedRecords = 0;
  for (const [locator, r] of p.records) {
    if (++scannedRecords > 16384) return null;
    if (!p.received.has(locator)) continue;
    const matching = r.effect.instruments.filter((row2) => selected2.has(row2.id));
    if (!matching.length) continue;
    const { registry, ...record } = r, originId = r.receiptRow.id;
    if (origins.size >= 4096 && !origins.has(originId)) return null;
    const value = { originId, registryDigest: engineeringDigest(registry), recordDigest: engineeringDigest(r), record };
    if (origins.has(originId) && !same$8(origins.get(originId), value)) return null;
    origins.set(originId, value);
    for (const row2 of matching) historyById.get(row2.id).push(originId);
  }
  const material = copy$9(before.material);
  delete material.roleEpoch;
  delete material.frame.roleEpoch;
  const sourceDataDigest = engineeringDigest(material), sourceGrantEpoch = before.material.authorityEpoch;
  const proofs = ids.map((instrumentId) => {
    if (!p.visibleInstruments.has(instrumentId)) return null;
    const historyOrigins = historyById.get(instrumentId), birthOrigin = historyOrigins.find((id2) => origins.get(id2).record.command === commands$1.publish);
    if (!birthOrigin) return null;
    const visible = p.visibleInstruments.get(instrumentId), actual2 = p.instrumentRows.get(instrumentId), site = p.visibleSites.get(visible.site_id);
    if (!site) return null;
    const current2 = !!before.material.current && !p.pending && same$8(visible, actual2) && same$8(site, p.siteRows.get(site.id)), consumption2 = { profile: "engineering.instrument-consumption.local.2", instrumentId, current: current2, sourceDataDigest, sourceGrantEpoch, currentRowDigest: engineeringDigest(visible), siteRowDigest: engineeringDigest(site), ownerSequence: sequence, viewEpoch: epoch, birthOriginDigest: origins.get(birthOrigin).recordDigest, historyOriginsDigest: engineeringDigest(historyOrigins.map((id2) => origins.get(id2).recordDigest)) };
    consumption2.digest = engineeringDigest(consumption2);
    return { profile: "engineering.instrument-set-member.local.1", instrumentId, currentRow: visible, siteRow: site, current: current2, available: current2 && visible.status === "active" && site.status === "active", birthOrigin, historyOrigins, consumption: consumption2, writeCapabilityIncluded: false, calibrationQualification: null };
  });
  const consumption = { profile: "engineering.instrument-selected-set-consumption.local.1", requestedIds: ids, members: proofs.map((x) => (x == null ? void 0 : x.consumption.digest) || null), origins: [...origins].map(([id2, x]) => ({ id: id2, digest: x.recordDigest })), registryDigest: engineeringDigest(p.registry), sourceDataDigest, sourceGrantEpoch, ownerSequence: sequence, viewEpoch: epoch };
  consumption.digest = engineeringDigest(consumption);
  const out = copy$9({ profile: "engineering.instrument-selected-set-proof.local.1", state: proofs.every(Boolean) ? "complete" : "incomplete", requestedIds: ids, proofs, origins: [...origins.values()], registry: p.registry, consumption, limits: { requestedInstrumentCount: 1e3, originRecordCount: 4096, scannedOwnerRecordBudget: 16384, utf8ByteBudget: 16777216 }, ownerRestored: false, writeCapabilityIncluded: false, scope: "selected received LOCAL instrument/site/original receipt closure only; no calibration, sample, SQL or enterprise qualification" });
  if (new TextEncoder().encode(engineeringCanonical(out)).length > out.limits.utf8ByteBudget) return null;
  const after = capture$2(p);
  if (!after.readable || !same$8(before.material, after.material) || p.sequence !== sequence || p.viewEpoch !== epoch || !guard()) return null;
  return freeze$6(out);
}
const owners$3 = /* @__PURE__ */ new WeakMap(), readers$6 = /* @__PURE__ */ new WeakMap(), copy$8 = (x) => structuredClone(x), same$7 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const freeze$5 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$5);
    Object.freeze(x);
  }
  return x;
};
function observe$4(p) {
  const material = readLocalEngineeringIssuedMaterials(p.materialReader), writer = readLocalEngineeringMaterialDomainWriter(p.writer, p.materialReader);
  return { material, writer, readable: !!material, current: !!(material == null ? void 0 : material.current) && !!writer };
}
function readLocalEngineeringUnitRoots(reader) {
  const h = readers$6.get(reader), p = h && owners$3.get(h);
  if (!p) return null;
  const before = observe$4(p);
  if (!before.readable) return null;
  const values = [...p.roots.values()].filter((x) => p.received.has(engineeringCanonical([x.record.command, x.record.key]))).map((root) => {
    const x = { record: root.record, qualification: root.visibleQualification };
    const d = before.material.documents.find((d2) => d2.revisionId === x.qualification.sourceRevisionId);
    return { row: copy$8(x.record.row), sourceDefinitionRevisionId: x.qualification.sourceRevisionId, qualification: copy$8(x.qualification), current: !!before.material.current && !!d && d.control.state === "active" && same$7(d.control, x.qualification.sourceControl) && d.contentDigest === x.qualification.sourceContentDigest, originalReceiptId: x.record.response.receipt.id };
  }), after = observe$4(p);
  if (!after.readable || !same$7(before.material, after.material)) return null;
  return freeze$5({ profile: "engineering.uom-root.local.1", roots: values, current: values.length > 0 && values.every((x) => x.current), pending: p.pending ? copy$8(p.pending) : null, enterpriseIssued: false, sqlExecuted: false });
}
function readLocalEngineeringUnitRootProof(reader, uomId) {
  const handle = readers$6.get(reader), p = handle && owners$3.get(handle);
  if (!p || typeof uomId !== "string") return null;
  const before = observe$4(p);
  if (!before.readable) return null;
  const root = p.roots.get(uomId);
  if (!root || !p.received.has(engineeringCanonical([root.record.command, root.record.key]))) return null;
  const records = p.records.size, roots = p.roots.size, received = p.received.size, pending = p.pending, visibleQualification = root.visibleQualification, actualQualification = root.qualification, d = before.material.documents.find((x) => x.revisionId === visibleQualification.sourceRevisionId), current2 = !!before.material.current && !pending && !!d && d.control.state === "active" && same$7(d.control, visibleQualification.sourceControl) && d.contentDigest === visibleQualification.sourceContentDigest;
  const material = copy$8(before.material);
  delete material.roleEpoch;
  delete material.frame.roleEpoch;
  const consumption = { profile: "engineering.uom-consumption.local.1", uomId, current: current2, sourceDataDigest: engineeringDigest(material), sourceGrantEpoch: before.material.authorityEpoch, rowDigest: engineeringDigest(root.record.row), qualificationId: visibleQualification.id, recordCount: records, rootCount: roots, receivedCount: received };
  consumption.digest = engineeringDigest(consumption);
  const history = [...p.records.values()].filter((r) => r.row.id === uomId && p.received.has(engineeringCanonical([r.command, r.key]))), out = copy$8({ profile: "engineering.uom-source.proof.local.1", uomId, row: root.record.row, birth: root.record, qualification: visibleQualification, history, current: current2, pending, consumption, writeCapabilityIncluded: false, enterpriseIssued: false, sqlExecuted: false }), after = observe$4(p);
  if (!after.readable || !same$7(before.material, after.material) || p.records.size !== records || p.roots.size !== roots || p.received.size !== received || p.pending !== pending || p.roots.get(uomId) !== root || root.visibleQualification !== visibleQualification || root.qualification !== actualQualification) return null;
  return freeze$5(out);
}
const owners$2 = /* @__PURE__ */ new WeakMap(), readers$5 = /* @__PURE__ */ new WeakMap(), copy$7 = (x) => structuredClone(x), same$6 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const freeze$4 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$4);
    Object.freeze(x);
  }
  return x;
};
function capture$1(p) {
  const materials = readLocalEngineeringIssuedMaterials(p.materialReader), units = p.unitReader ? readLocalEngineeringUnitRoots(p.unitReader) : null, writer = readLocalEngineeringMaterialDomainWriter(p.writer, p.materialReader);
  return { materials, units, writer, readable: !!materials && (!p.unitReader || !!units), current: !!(materials == null ? void 0 : materials.current) && !!writer && (!p.unitReader || !!units) };
}
function readLocalEngineeringCharacteristicRoots(reader) {
  const owner2 = readers$5.get(reader), p = owner2 && owners$2.get(owner2);
  if (!p) return null;
  const before = capture$1(p);
  if (!before.readable) return null;
  const roots = [...p.roots.values()].filter((r) => p.received.has(engineeringCanonical([r.command, r.key]))).map((r) => {
    var _a;
    const d = before.materials.documents.find((x) => x.revisionId === r.qualification.sourceRevisionId), unit = r.qualification.measurementUnit, currentUnit = !unit || ((_a = before.units) == null ? void 0 : _a.roots.some((x) => x.current && same$6(x, unit)));
    return { row: copy$7(r.row), sourceDefinitionRevisionId: r.qualification.sourceRevisionId, qualification: copy$7(r.qualification), current: !!before.materials.current && !!d && d.control.state === "active" && same$6(d.control, r.qualification.sourceControl) && d.contentDigest === r.qualification.sourceContentDigest && !!currentUnit, originalReceiptId: r.response.receipt.id };
  }), after = capture$1(p);
  if (!after.readable || !same$6(before.materials, after.materials) || !same$6(before.units, after.units)) return null;
  return freeze$4({ profile: "engineering.characteristic-root.local.1", roots, current: roots.length > 0 && roots.every((x) => x.current), pending: p.pending ? copy$7(p.pending) : null, enterpriseIssued: false, sqlExecuted: false });
}
const owners$1 = /* @__PURE__ */ new WeakMap(), readers$4 = /* @__PURE__ */ new WeakMap();
const copy$6 = (x) => structuredClone(x), same$5 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const freeze$3 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$3);
    Object.freeze(x);
  }
  return x;
};
const roles$1 = { draft: "author", submit: "author", review: "reviewer", adopt: "issuer" }, commands = Object.fromEntries(Object.keys(roles$1).map((x) => [x, "local.engineering.source.adoption." + x]));
function capture(p) {
  const materials = readLocalEngineeringIssuedMaterials(p.materialReader), characters = p.characteristicReader ? readLocalEngineeringCharacteristicRoots(p.characteristicReader) : null, authority = readLocalEngineeringMaterialSourceAuthority(p.authority, p.materialReader);
  return { materials, characters, authority, readable: !!materials && (!p.characteristicReader || !!characters), current: !!(materials == null ? void 0 : materials.current) && (!p.characteristicReader || !!characters) && !!(authority == null ? void 0 : authority.sourceCurrent) };
}
function selected(s, target, revisionId, masterId) {
  var _a, _b;
  const d = (_a = s.materials) == null ? void 0 : _a.documents.find((x) => x.revisionId === revisionId && x.kind === (target === "characteristic_revision" ? "characteristic" : "sampling_method"));
  if (!d) return null;
  const master = target === "characteristic_revision" ? (_b = s.characters) == null ? void 0 : _b.roots.find((x) => x.row.id === masterId && x.sourceDefinitionRevisionId === revisionId) : null;
  if (target === "characteristic_revision" && !master) return null;
  return { definition: d, master: master || null, signature: engineeringDigest({ target, sourceDefinitionRevisionId: d.revisionId, sourceControl: d.control, sourceContentDigest: d.contentDigest, master: master ? { row: master.row, qualification: master.qualification } : null }), current: !!s.materials.current && d.state === "issued" && d.current && d.control.state === "active" && d.contentDigest === engineeringDigest(d.body) && (target !== "characteristic_revision" || !!master.current) };
}
function readLocalEngineeringSourceAdoptions(reader) {
  const handle = readers$4.get(reader), p = handle && owners$1.get(handle);
  if (!p) return null;
  const before = capture(p);
  if (!before.readable) return null;
  const values = [...p.visible.values()].map((r) => {
    const source2 = selected(before, r.head.target, r.head.sourceDefinitionRevisionId, r.head.masterId);
    return { draft: copy$6(r.head.draft), revision: copy$6(r.head.revision), approval: copy$6(r.head.approval), step: copy$6(r.head.step), qualification: r.head.qualification ? copy$6(r.head.qualification) : null, formal: r.formal ? copy$6(r.formal) : null, current: !!r.formal && !!(source2 == null ? void 0 : source2.current) && source2.signature === r.head.sourceSignature, originalReceiptId: r.response.receipt.id };
  }), out = copy$6({ profile: "engineering.source-adoption.local.1", values, pending: p.pending, enterpriseIssued: false, ordinaryConversionsProduced: false, sqlExecuted: false }), after = capture(p);
  if (!after.readable || !same$5(before.materials, after.materials) || !same$5(before.characters, after.characters)) return null;
  return freeze$3(out);
}
function readLocalEngineeringSourceAdoptionProof(reader, formalId) {
  const handle = readers$4.get(reader), p = handle && owners$1.get(handle);
  if (!p || typeof formalId !== "string" || !formalId) return null;
  const sequence = p.sequence, viewEpoch = p.viewEpoch, before = capture(p);
  if (!before.readable) return null;
  const record = [...p.records.values()].find((r) => r.command === commands.adopt && r.response.result.formalId === formalId && p.received.has(engineeringCanonical([r.command, r.key])));
  if (!(record == null ? void 0 : record.formal)) return null;
  const history = [...p.records.values()].filter((r) => r.head.draft.id === record.head.draft.id && p.received.has(engineeringCanonical([r.command, r.key]))).sort((a, b) => a.sequence - b.sequence), source2 = selected(before, record.head.target, record.head.sourceDefinitionRevisionId, record.head.masterId), current2 = !!(source2 == null ? void 0 : source2.current) && source2.signature === record.head.sourceSignature;
  const observation = { sourceSignature: (source2 == null ? void 0 : source2.signature) || null, capturedSourceSignature: record.head.sourceSignature, sourceFrameDigest: engineeringDigest({ materials: before.materials, characters: before.characters }), ownerSequence: sequence, viewEpoch };
  observation.digest = engineeringDigest(observation);
  const consumptionMaterial = copy$6(before.materials);
  delete consumptionMaterial.roleEpoch;
  delete consumptionMaterial.frame.roleEpoch;
  const consumption = { profile: "engineering.source-consumption.local.1", formalId, formalKind: record.formal.kind, current: current2, sourceDataDigest: engineeringDigest({ materials: consumptionMaterial, characters: before.characters }), sourceGrantEpoch: before.materials.authorityEpoch, ownerSequence: sequence, viewEpoch };
  consumption.digest = engineeringDigest(consumption);
  const out = copy$6({ profile: "engineering.source-adoption.proof.local.1", formalId, formalKind: record.formal.kind, state: current2 ? "current_received" : "historical_received", current: current2, record, history, observation, consumption, enterpriseIssued: false, ordinaryConversionsProduced: false, sqlExecuted: false }), after = capture(p);
  if (!after.readable || p.sequence !== sequence || p.viewEpoch !== viewEpoch || !same$5(before.materials, after.materials) || !same$5(before.characters, after.characters)) return null;
  return freeze$3(out);
}
const readers$3 = /* @__PURE__ */ new WeakMap(), copy$5 = (x) => structuredClone(x), same$4 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const freeze$2 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$2);
    Object.freeze(x);
  }
  return x;
};
function observe$3(p) {
  const material = readLocalEngineeringIssuedMaterials(p.materialReader), authority = readLocalEngineeringMaterialSourceAuthority(p.authority, p.materialReader);
  return { material, authority, readable: !!material, current: !!(material == null ? void 0 : material.current) && !!(authority == null ? void 0 : authority.sourceCurrent) };
}
function readLocalEngineeringMethodRegistry(reader) {
  const p = readers$3.get(reader);
  if (!p) return null;
  const before = observe$3(p);
  if (!before.readable) return null;
  const stableMaterial = copy$5(before.material);
  delete stableMaterial.roleEpoch;
  delete stableMaterial.frame.roleEpoch;
  const consumption = { profile: "engineering.method-registry-consumption.local.1", registryDigest: engineeringDigest(p.registered), sourceDataDigest: engineeringDigest(stableMaterial), sourceGrantEpoch: before.material.authorityEpoch };
  consumption.digest = engineeringDigest(consumption);
  const out = copy$5({ profile: "engineering.method-registry.local.1", registry: p.registered, current: !!before.material.current, consumption, enterpriseIssued: false, sqlExecuted: false }), after = observe$3(p);
  if (!after.readable || !same$4(before.material, after.material)) return null;
  return freeze$2(out);
}
const tables$1 = /* @__PURE__ */ JSON.parse(`{"approval_instance":{"modelPointer":"/tables/107","name":"approval_instance","domain":"文档平台","title":"审批实例","grain":"一个对象版本的一次审批","legacy_tables":["docAuditDetails","docAuditPerson"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"requester_id","type":"uuid","nullable":false,"default_sql":null,"description":"发起人","ref":"user_account"},{"name":"workflow_code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"流程码","ref":""},{"name":"workflow_version","type":"integer","nullable":false,"default_sql":null,"description":"流程版本","ref":""},{"name":"status","type":"varchar(64)","nullable":false,"default_sql":"'pending'","description":"pending/approved/rejected/cancelled","ref":""},{"name":"route_rule_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"实际执行审批路线的公共版本；手工路线为空并记录依据","ref":"business_rule_revision"},{"name":"command_code","type":"varchar(128)","nullable":true,"default_sql":null,"description":"业务批准必需；纯文档审批可空","ref":""},{"name":"payload_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"动作批准必需；保证批准载荷不漂移","ref":""},{"name":"dependency_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"有资源/在制依赖时必需","ref":""},{"name":"subject_id","type":"uuid","nullable":false,"default_sql":null,"description":"批准绑定实际对象与版本","ref":"business_subject"}],"primary_key":["id"],"unique":[["tenant_id","id"]],"rules":"五类对象恰好一个；其他对象后续显式加外键而非任意字符串对象；审批绑定row_version快照另见规则。 受控配置审批必须引用已发布approval规则版本，实际节点按该版本实例化，历史审批不随路线配置变化。","indexes":[["tenant_id","requester_id"],["tenant_id","route_rule_revision_id"],["tenant_id","subject_id"]],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["status"],"expression":"status IN ('pending', 'approved', 'rejected', 'cancelled')","meaning":"受限状态或类别值"},{"columns":["command_code","payload_digest"],"expression":"(command_code IS NULL AND payload_digest IS NULL) OR (command_code IS NOT NULL AND payload_digest IS NOT NULL)","meaning":"动作批准同时绑定命令及载荷"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"业务单据或关系","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","requester_id"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","route_rule_revision_id"],"target":"business_rule_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","subject_id"],"target":"business_subject","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"approval_step":{"modelPointer":"/tables/108","name":"approval_step","domain":"文档平台","title":"审批步骤","grain":"审批实例一个审批人步骤","legacy_tables":["docAuditDetails","docAuditPerson"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"instance_id","type":"uuid","nullable":false,"default_sql":null,"description":"实例","ref":"approval_instance"},{"name":"step_no","type":"integer","nullable":false,"default_sql":null,"description":"步骤","ref":""},{"name":"assignee_id","type":"uuid","nullable":false,"default_sql":null,"description":"审批人","ref":"user_account"},{"name":"decision","type":"varchar(64)","nullable":false,"default_sql":"'pending'","description":"pending/approved/rejected/skipped","ref":""},{"name":"decided_at","type":"timestamptz","nullable":true,"default_sql":null,"description":"时间","ref":""},{"name":"comment","type":"text","nullable":true,"default_sql":null,"description":"意见","ref":""},{"name":"subject_row_version","type":"bigint","nullable":false,"default_sql":null,"description":"被审批对象版本","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","instance_id","step_no","assignee_id"],["tenant_id","instance_id","id"]],"rules":"对象变化使审批失效；发起人自批策略必须由业务确认。","indexes":[["tenant_id","assignee_id"]],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["step_no"],"expression":"step_no > 0","meaning":"序号正数"},{"columns":["decision"],"expression":"decision IN ('pending', 'approved', 'rejected', 'skipped')","meaning":"受限状态或类别值"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"业务单据或关系","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","instance_id"],"target":"approval_instance","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","assignee_id"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"business_rule_definition":{"modelPointer":"/tables/153","name":"business_rule_definition","domain":"文档平台","title":"业务规则定义","grain":"企业内一种受支持规则契约","legacy_tables":["pubdmxx"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"规则业务码","ref":""},{"name":"name","type":"varchar(200)","nullable":false,"default_sql":null,"description":"名称","ref":""},{"name":"rule_kind","type":"varchar(64)","nullable":false,"default_sql":null,"description":"cutting/wage/price/receivable_interest/commission/progress_allocation/approval/inventory/procurement/quality/cost/energy_allocation；新增account_security受控语义，原签发/采纳与当前权限另核。","ref":""},{"name":"engine_version","type":"varchar(64)","nullable":false,"default_sql":null,"description":"确定性规则引擎版本","ref":""},{"name":"input_schema","type":"jsonb","nullable":false,"default_sql":null,"description":"允许输入及量纲Schema","ref":"","json_contract":{"schema_key":"business_rule_definition.input_schema.v1","validation":"服务端类型化schema；关键身份/量/金额不靠JSON唯一约束；完整接口schema在U21收敛"}},{"name":"output_schema","type":"jsonb","nullable":false,"default_sql":null,"description":"结果及量纲Schema","ref":"","json_contract":{"schema_key":"business_rule_definition.output_schema.v1","validation":"服务端类型化schema；关键身份/量/金额不靠JSON唯一约束；完整接口schema在U21收敛"}},{"name":"parameter_schema","type":"jsonb","nullable":false,"default_sql":null,"description":"参数验证Schema","ref":"","json_contract":{"schema_key":"business_rule_definition.parameter_schema.v1","validation":"服务端类型化schema；关键身份/量/金额不靠JSON唯一约束；完整接口schema在U21收敛"}},{"name":"matching_date_basis","type":"varchar(64)","nullable":false,"default_sql":null,"description":"order_confirmed/order_released/event_date/payroll_period；新增security_admission_at受控语义，原签发/采纳与当前权限另核。","ref":""},{"name":"required_review_kinds","type":"jsonb","nullable":false,"default_sql":null,"description":"平台约束下必需评审类型","ref":"","json_contract":{"schema_key":"business_rule_definition.required_review_kinds.v1","validation":"服务端类型化schema；关键身份/量/金额不靠JSON唯一约束；完整接口schema在U21收敛"}},{"name":"status","type":"varchar(64)","nullable":false,"default_sql":"'active'","description":"active/inactive","ref":""},{"name":"current_profile_adoption_id","type":"uuid","nullable":true,"default_sql":null,"description":"当前指针同definition；旧未知NULL","ref":"rule_definition_profile_adoption"},{"name":"current_simulation_adoption_id","type":"uuid","nullable":true,"default_sql":null,"description":"新增可空当前导航；同definition复合父链；旧NULL不补造","ref":"rule_definition_simulation_adoption"}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","code"]],"rules":"业务可建立规则实例，不能自行修改平台允许的引擎/输入契约/必需评审以绕过基础不变量；规则定义停用不删除历史。 143 engineering_spec参数是签发封闭规格需求profile；engineering_effective_at按版本声明时间选实际范围，不命令时间或browser语言。","indexes":[["tenant_id","id","current_profile_adoption_id"]],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["rule_kind"],"expression":"rule_kind IN ('cutting', 'wage', 'price', 'receivable_interest', 'commission', 'progress_allocation', 'approval', 'inventory', 'procurement', 'quality', 'cost', 'energy_allocation', 'engineering_spec', 'quality_obligation', 'quality_exemption_scope', 'exposure_risk', 'account_security', 'cash_account')","meaning":"保全部旧值，精确增加独立现金族/可信本次准入时基；不代实际签发；仅存储描述许可，完整参数作者/Schema/profile/算法IO/签发/采纳及准确consumer未自动建立","design_constraint_id":"CASH511-rule_kind"},{"columns":["matching_date_basis"],"expression":"matching_date_basis IN ('order_confirmed', 'order_released', 'event_date', 'payroll_period', 'engineering_effective_at', 'security_admission_at', 'cash_admission_at')","meaning":"保全部旧值，精确增加独立现金族/可信本次准入时基；不代实际签发；仅存储描述许可，完整参数作者/Schema/profile/算法IO/签发/采纳及准确consumer未自动建立","design_constraint_id":"CASH511-matching_date_basis"},{"columns":["status"],"expression":"status IN ('active', 'inactive')","meaning":"受限状态或类别值"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"业务单据或关系","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","id","current_profile_adoption_id"],"target":"rule_definition_profile_adoption","target_columns":["tenant_id","definition_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","current_simulation_adoption_id"],"target":"rule_definition_simulation_adoption","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":false,"initially_deferred":false},{"columns":["tenant_id","id","current_simulation_adoption_id"],"target":"rule_definition_simulation_adoption","target_columns":["tenant_id","definition_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":false,"initially_deferred":false,"meaning":"定义导航不得指另一规则"}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"business_rule_revision":{"modelPointer":"/tables/154","name":"business_rule_revision","domain":"文档平台","title":"业务规则修订","grain":"一种规则的不可变修订","legacy_tables":["pubdmxx"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"definition_id","type":"uuid","nullable":false,"default_sql":null,"description":"规则定义","ref":"business_rule_definition"},{"name":"revision_no","type":"integer","nullable":false,"default_sql":null,"description":"版本","ref":""},{"name":"engine_version","type":"varchar(64)","nullable":false,"default_sql":null,"description":"实际采用引擎版本","ref":""},{"name":"contract_snapshot","type":"jsonb","nullable":false,"default_sql":null,"description":"输入输出/Schema/匹配日期/必需评审的冻结契约","ref":"","json_contract":{"schema_key":"business_rule_revision.contract_snapshot.v1","validation":"服务端类型化schema；关键身份/量/金额不靠JSON唯一约束；完整接口schema在U21收敛"}},{"name":"baseline_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"克隆基线版本","ref":"business_rule_revision"},{"name":"parameter_payload","type":"jsonb","nullable":true,"default_sql":null,"description":"仅无专用正文的规则类型使用Schema参数","ref":"","json_contract":{"schema_key":"business_rule_revision.parameter_payload.v1","validation":"服务端类型化schema；关键身份/量/金额不靠JSON唯一约束；完整接口schema在U21收敛"}},{"name":"change_reason","type":"text","nullable":false,"default_sql":null,"description":"变更理由","ref":""},{"name":"status","type":"varchar(64)","nullable":false,"default_sql":"'draft'","description":"draft/validated/approved/released/retired","ref":""},{"name":"validated_at","type":"timestamptz","nullable":true,"default_sql":null,"description":"校验时间","ref":""},{"name":"approved_by","type":"uuid","nullable":true,"default_sql":null,"description":"业务批准人","ref":"user_account"},{"name":"approved_at","type":"timestamptz","nullable":true,"default_sql":null,"description":"批准时间","ref":""},{"name":"released_at","type":"timestamptz","nullable":true,"default_sql":null,"description":"发布时刻","ref":""},{"name":"content_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"契约/引擎及参数正文摘要","ref":""},{"name":"profile_adoption_id","type":"uuid","nullable":true,"default_sql":null,"description":"固定原采纳，不从今日当前指针回填","ref":"rule_definition_profile_adoption"},{"name":"simulation_adoption_id","type":"uuid","nullable":true,"default_sql":null,"description":"新增可空固定采纳；新模拟/发版必须有效，旧档案NULL按原版本解释","ref":"rule_definition_simulation_adoption"}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","definition_id","revision_no"],["tenant_id","definition_id","id"],["tenant_id","definition_id","profile_adoption_id","id"]],"rules":"五类专用参数版本必须恰好有一份相应typed正文且parameter_payload为空，由批准事务检查；基线同definition且禁止环；validated后改内容使评审失效，released内容不可编辑。","indexes":[["tenant_id","baseline_revision_id"],["tenant_id","approved_by"],["tenant_id","definition_id","profile_adoption_id"]],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["revision_no"],"expression":"revision_no > 0","meaning":"序号正数"},{"columns":["status"],"expression":"status IN ('draft', 'validated', 'approved', 'released', 'retired')","meaning":"受限状态或类别值"},{"columns":["status","validated_at"],"expression":"status = 'draft' OR validated_at IS NOT NULL","meaning":"非草稿须已有校验时刻"},{"columns":["status","approved_by","approved_at","content_digest"],"expression":"status IN ('draft', 'validated') OR (approved_by IS NOT NULL AND approved_at IS NOT NULL AND content_digest IS NOT NULL)","meaning":"批准后须有批准主体和摘要"},{"columns":["status","released_at"],"expression":"status IN ('draft', 'validated', 'approved') OR released_at IS NOT NULL","meaning":"发布后须有发布时刻"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"发布版本","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","definition_id"],"target":"business_rule_definition","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","baseline_revision_id"],"target":"business_rule_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","approved_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","definition_id","profile_adoption_id"],"target":"rule_definition_profile_adoption","target_columns":["tenant_id","definition_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","simulation_adoption_id"],"target":"rule_definition_simulation_adoption","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":false,"initially_deferred":false},{"columns":["tenant_id","definition_id","simulation_adoption_id"],"target":"rule_definition_simulation_adoption","target_columns":["tenant_id","definition_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":false,"initially_deferred":false,"meaning":"规则固定模拟采纳同定义"}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"草稿可改，发布后参数不可改；新版本替代；允许受控撤销生效/归档状态并追加历史。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"command_receipt":{"modelPointer":"/tables/221","name":"command_receipt","title":"语义命令幂等回执","domain":"平台","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定ID，无业务含义","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"创建时刻","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":null,"description":"可修改工作对象并发版本，发布事实不再改写","ref":""},{"name":"command_code","type":"varchar(128)","nullable":false,"default_sql":null,"description":"白名单动作","ref":""},{"name":"idempotency_key","type":"varchar(128)","nullable":false,"default_sql":null,"description":"调用防重键","ref":""},{"name":"payload_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"同键同载荷判定","ref":""},{"name":"actor_id","type":"uuid","nullable":false,"default_sql":null,"description":"执行主体","ref":"user_account"},{"name":"outcome","type":"varchar(64)","nullable":false,"default_sql":null,"description":"succeeded/rejected/pending/unknown","ref":""},{"name":"completed_at","type":"timestamptz","nullable":true,"default_sql":null,"description":"终结时刻","ref":""}],"primary_key":["id"],"tenant_identity_unique":["tenant_id","id"],"origin":"v0.5","grain":"一条语义命令幂等回执记录；详细拆分见27与本表关系","legacy_tables":[],"unique":[["tenant_id","id"],["tenant_id","command_code","idempotency_key"],["tenant_id","id","command_code","idempotency_key","payload_digest"],["tenant_id","id","command_code","idempotency_key","payload_digest","actor_id","outcome","completed_at"],["tenant_id","id","actor_id"],["tenant_id","id","actor_id","payload_digest"],["tenant_id","id","command_code"]],"indexes":[["tenant_id","actor_id"]],"check_constraints":[{"columns":["row_version"],"expression":"row_version>0","meaning":"版本/序号正数"},{"columns":["outcome","completed_at"],"expression":"outcome NOT IN ('posted','rejected') OR completed_at IS NOT NULL","meaning":"确定终态有完成时刻；未知不伪造完成"}],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"rules":"UNIQUE(tenant_id,command_code,idempotency_key)；本对象不默认时间分区；同载荷复用原结果，异载荷拒绝","record_kind":"业务单据或关系","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","actor_id"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"business_subject":{"modelPointer":"/tables/233","name":"business_subject","title":"受控类型化对象目录","domain":"文档平台","grain":"一真实领域对象的稳定身份目录，一tenant/kind/object全时间一行","legacy_tables":[],"record_kind":"对象身份","origin":"U19新增","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定UUID；领域服务生成，不依赖数据库默认","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务端登记时刻","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"目录身份记录实际正版本；仅保真实观察及归档语义，正式身份不重定向、不授业务可推进CAS；本方案不增加状态转移。","ref":""},{"name":"subject_kind","type":"varchar(64)","nullable":false,"default_sql":null,"description":"固定产品类型码，varchar(64)；受准领域writer按静态kind→实际领域repo映射核真实性；格式CHECK不证明类型已注册或目标存在。","ref":""},{"name":"object_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实领域对象主键值；同tenant与subject_kind构成全时间自然身份。不是表名/任意JSON/未来ID；目标存在与类型由真实领域writer同事务核。","ref":""}],"primary_key":["tenant_id","id"],"unique":[["tenant_id","subject_kind","object_id"],["tenant_id","id","subject_kind"],["tenant_id","id","subject_kind","object_id"]],"indexes":[],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version>0","meaning":"真实正版本仅作身份观察；业务当前CAS回实际领域根"},{"columns":["subject_kind"],"expression":"subject_kind ~ '^[a-z][a-z0-9_]{0,63}$'","meaning":"类型码格式；合法产品类型与真实目标存在不靠此CHECK证明"}],"foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"rules":"只由实际领域writer与真实对象同一事务创建/复用；用户、AI、导入、通用PATCH均无任意目录注册权。目录不是事实账本或权限许可。","mutation_policy":"tenant/id/subject_kind/object_id/created_at登记后不变；不能retarget或按目标状态推进目录版本。实际业务状态和CAS沿真实领域对象/控制头。","deletion_policy":"普通业务角色不DELETE目录和已注册领域对象；领域正式对象保持原不删/停用/反向政策。目录被引用DB仍限制删除；真实目标删除防孤儿由现有受控领域清理writer及同父锁核验，不谎称动态FK。"},"contract_schema_revision":{"modelPointer":"/tables/264","name":"contract_schema_revision","domain":"U21共性合同与草稿读取","title":"受控契约Schema本地镜像","grain":"一个签发结构的不可变修订","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"schema_code","type":"varchar(200)","nullable":false,"default_sql":null,"description":"产品注册Schema身份，非用户任意路径","ref":""},{"name":"schema_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"服务验证规范Schema摘要","ref":""},{"name":"dialect","type":"varchar(64)","nullable":false,"default_sql":null,"description":"固定JSON Schema2020-12","ref":""},{"name":"schema_document","type":"jsonb","nullable":false,"default_sql":null,"description":"可信严格结构，非待执行代码","ref":""},{"name":"publisher_manifest_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"产品签发Manifest摘要，本地受控验证","ref":""},{"name":"validation_status","type":"varchar(32)","nullable":false,"default_sql":null,"description":"validated/revoked","ref":""},{"name":"published_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"受控签发时间","ref":""},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":"1","description":"134本对象真实生命周期/受控状态CAS；非路由代际/授权捕获epoch或算法签发版","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","schema_code","schema_digest"],["tenant_id","id","schema_code","schema_digest"],["tenant_id","id","schema_digest"]],"check_constraints":[{"columns":["dialect"],"expression":"dialect='json-schema-2020-12'","meaning":"固定结构方言"},{"columns":["validation_status"],"expression":"validation_status IN ('validated','revoked')","meaning":"吊销不删历史"},{"columns":["schema_digest"],"expression":"schema_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["schema_document"],"expression":"jsonb_typeof(schema_document)='object'","meaning":"严格对象快照；完整Shape由受控Schema守卫，不代表PG运行JSON Schema"},{"columns":["publisher_manifest_digest"],"expression":"publisher_manifest_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实生命周期正CAS，成功状态变更进版；不冒旧历史当时版"}],"indexes":[["tenant_id"],["tenant_id","created_by"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"产品发布镜像与普通业务输入分离；不能运行Schema内任意网络ref/代码；所有引用先受控解析并封闭打包。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT；134已登记受控状态/允许运行期结果写入必须同事务核lifecycle_version并推进，固定内容不因撤销覆盖。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"contract_command_revision":{"modelPointer":"/tables/265","name":"contract_command_revision","domain":"U21共性合同与草稿读取","title":"注册动作合同修订","grain":"一个动作/结构发布版","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"command_code","type":"varchar(128)","nullable":false,"default_sql":null,"description":"注册动作代码","ref":""},{"name":"request_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"本地严格请求","ref":"contract_schema_revision"},{"name":"response_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"本地严格成功响应","ref":"contract_schema_revision"},{"name":"event_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"本地严格提交事件","ref":"contract_schema_revision"},{"name":"manifest_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"产品版本签发摘要","ref":""},{"name":"request_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"冻结请求Schema摘要","ref":""},{"name":"status","type":"varchar(32)","nullable":false,"default_sql":null,"description":"active/retired/revoked","ref":""},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":"1","description":"134本对象真实生命周期/受控状态CAS；非路由代际/授权捕获epoch或算法签发版","ref":""},{"name":"transport_schema_id","type":"uuid","nullable":true,"default_sql":null,"description":"新信封Schema；旧合同NULL，不冒原请求Schema","ref":""},{"name":"execution_schema_id","type":"uuid","nullable":true,"default_sql":null,"description":"服务端私有执行上下文Schema；旧合同NULL","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","command_code","manifest_digest"],["tenant_id","request_schema_id","id"],["tenant_id","id","command_code","request_schema_id","request_digest"],["tenant_id","id","command_code"],["tenant_id","id","command_code","request_schema_id","response_schema_id"],["tenant_id","id","request_schema_id"],["tenant_id","id","transport_schema_id","execution_schema_id"]],"check_constraints":[{"columns":["status"],"expression":"status IN ('active','retired','revoked')","meaning":"历史可对账不等执行可用"},{"columns":["status"],"expression":"status IN ('active','retired','revoked')","meaning":"受控注册状态，不接受自由值"},{"columns":["manifest_digest"],"expression":"manifest_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["request_digest"],"expression":"request_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实生命周期正CAS，成功状态变更进版；不冒旧历史当时版"},{"columns":["transport_schema_id","execution_schema_id"],"expression":"(transport_schema_id IS NULL) = (execution_schema_id IS NULL)","meaning":"旧合同两者为空；新绑定协议两者成对登记"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","request_schema_id"],["tenant_id","response_schema_id"],["tenant_id","event_schema_id"],["tenant_id","transport_schema_id"],["tenant_id","execution_schema_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"299目录候选签发前不可称运行启用；权限/导入许可独立收窄，不由注册合同授予效力。；468候选新协议仅追加固定两种Schema身份，同一合同修订发行后不改；旧两列NULL，原request/response/event不改。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT；134已登记受控状态/允许运行期结果写入必须同事务核lifecycle_version并推进，固定内容不因撤销覆盖。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","request_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","response_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","event_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","transport_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","execution_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"domain_draft":{"modelPointer":"/tables/276","name":"domain_draft","domain":"U21共性合同与草稿读取","title":"领域草稿全时间身份","grain":"一份独立待编辑/转换意图","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_kind","type":"varchar(64)","nullable":false,"default_sql":null,"description":"注册类型，非任意表","ref":""},{"name":"create_key","type":"varchar(128)","nullable":false,"default_sql":null,"description":"原创建来源键","ref":""},{"name":"creator_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信草稿创建者","ref":"user_account"},{"name":"current_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"本草稿当前不可变版","ref":"domain_draft_revision"},{"name":"version","type":"bigint","nullable":false,"default_sql":null,"description":"身份状态乐观版本","ref":""},{"name":"state","type":"varchar(32)","nullable":false,"default_sql":null,"description":"draft/submitted/approved/rejected/withdrawn/cancelled/converted","ref":""},{"name":"converted_receipt_id","type":"uuid","nullable":true,"default_sql":null,"description":"真实正式转换命令回执","ref":"command_receipt"}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","creator_id","draft_kind","create_key"]],"check_constraints":[{"columns":["version"],"expression":"version>0","meaning":"草稿身份正版本"},{"columns":["state"],"expression":"state IN ('draft','submitted','approved','rejected','withdrawn','cancelled','converted')","meaning":"受控注册状态，不接受自由值"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","creator_id"],["tenant_id","current_revision_id"],["tenant_id","converted_receipt_id"],["tenant_id","id","current_revision_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"状态归草稿领域；JSON正文不是正式余额/状态。当前版必须属于本draft；所有引用同tenant。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","creator_id"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","converted_receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","id","current_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","draft_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true}]},"domain_draft_revision":{"modelPointer":"/tables/277","name":"domain_draft_revision","domain":"U21共性合同与草稿读取","title":"领域草稿不可变正文","grain":"一个草稿一次完整编辑修订","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实草稿身份","ref":"domain_draft"},{"name":"revision_no","type":"integer","nullable":false,"default_sql":null,"description":"本草稿递增版","ref":""},{"name":"command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"创建/修改专用合同","ref":"contract_command_revision"},{"name":"schema_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"领域严格正文Schema","ref":"contract_schema_revision"},{"name":"previous_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"同草稿原版","ref":"domain_draft_revision"},{"name":"payload","type":"jsonb","nullable":false,"default_sql":null,"description":"完整typed正文快照，不是JSON patch/自由属性","ref":""},{"name":"content_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"规范正文/行/引用摘要","ref":""},{"name":"legal_entity_id","type":"uuid","nullable":true,"default_sql":null,"description":"财务类主体，其他类可不适用","ref":"legal_entity"},{"name":"business_date","type":"date","nullable":true,"default_sql":null,"description":"真实经营日，不决定分区","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","draft_id","revision_no"],["tenant_id","draft_id","id"],["tenant_id","draft_id","command_revision_id","schema_revision_id","content_digest","id"],["tenant_id","id","schema_revision_id","content_digest"],["tenant_id","id","legal_entity_id"],["tenant_id","id","draft_id"]],"check_constraints":[{"columns":["revision_no"],"expression":"revision_no>0","meaning":"修订正数"},{"columns":["previous_revision_id","id"],"expression":"previous_revision_id IS NULL OR previous_revision_id<>id","meaning":"禁止自替代"},{"columns":["payload"],"expression":"jsonb_typeof(payload)='object'","meaning":"严格对象快照；完整Shape由受控Schema守卫，不代表PG运行JSON Schema"},{"columns":["content_digest"],"expression":"content_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","draft_id"],["tenant_id","command_revision_id"],["tenant_id","schema_revision_id"],["tenant_id","previous_revision_id"],["tenant_id","legal_entity_id"],["tenant_id","draft_id","previous_revision_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"关系引用和稳定行键必须解析到下方明确关系，不只藏payload；正文不可覆盖，角色只能在限定版本上提交。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id"],"target":"domain_draft","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","schema_revision_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","legal_entity_id"],"target":"legal_entity","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id","previous_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","draft_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true}]},"draft_dependency_snapshot":{"modelPointer":"/tables/280","name":"draft_dependency_snapshot","domain":"U21共性合同与草稿读取","title":"提交依赖冻结","grain":"一个不可变草稿版一次来源/权责冻结","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"冻结正文版","ref":"domain_draft_revision"},{"name":"schema_manifest_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"严格合同/算法冻结摘要","ref":""},{"name":"scope_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"权限与批准范围","ref":""},{"name":"content_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"草稿规范摘要","ref":""},{"name":"input_watermark","type":"varchar(64)","nullable":false,"default_sql":null,"description":"全部来源与期间水位","ref":""},{"name":"status","type":"varchar(32)","nullable":false,"default_sql":null,"description":"valid/stale/revoked","ref":""},{"name":"expires_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"复核有效期","ref":""},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":"1","description":"134本对象真实生命周期/受控状态CAS；非路由代际/授权捕获epoch或算法签发版","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","draft_revision_id","id"],["tenant_id","draft_revision_id","content_digest","scope_digest","schema_manifest_digest","id"]],"check_constraints":[{"columns":["status"],"expression":"status IN ('valid','stale','revoked')","meaning":"受控注册状态，不接受自由值"},{"columns":["schema_manifest_digest"],"expression":"schema_manifest_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["scope_digest"],"expression":"scope_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["content_digest"],"expression":"content_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["input_watermark"],"expression":"input_watermark ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实生命周期正CAS，成功状态变更进版；不冒旧历史当时版"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","draft_revision_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"冻结非授权永久有效，每执行重核政策/来源/期间/route_epoch；不是105只读快照。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT；134已登记受控状态/允许运行期结果写入必须同事务核lifecycle_version并推进，固定内容不因撤销覆盖。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_dependency_snapshot_item":{"modelPointer":"/tables/281","name":"draft_dependency_snapshot_item","domain":"U21共性合同与草稿读取","title":"依赖对象冻结项","grain":"依赖快照一个真实主体","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"snapshot_id","type":"uuid","nullable":false,"default_sql":null,"description":"完整依赖冻结","ref":"draft_dependency_snapshot"},{"name":"subject_id","type":"uuid","nullable":false,"default_sql":null,"description":"受控真实主体","ref":"business_subject"},{"name":"subject_version","type":"bigint","nullable":false,"default_sql":null,"description":"真实来源版","ref":""},{"name":"purpose","type":"varchar(128)","nullable":false,"default_sql":null,"description":"额度/权责/标准/期间/来源","ref":""},{"name":"source_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"需复核的来源摘要","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","snapshot_id","subject_id","purpose"]],"check_constraints":[{"columns":["subject_version"],"expression":"subject_version>0","meaning":"版本正数"},{"columns":["source_digest"],"expression":"source_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","snapshot_id"],["tenant_id","subject_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"所有来源集合与额度闭包由专用领域规范，不能只列几个对象称全部依赖。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"135正式登记后本行正文、关系身份/原值固定；修改追加新修订/原反向/新事实，由所属父源和实际额度事务保护，不物理覆写历史。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","snapshot_id"],"target":"draft_dependency_snapshot","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","subject_id"],"target":"business_subject","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"approval_command_binding":{"modelPointer":"/tables/282","name":"approval_command_binding","domain":"U21共性合同与草稿读取","title":"批准动作与正文范围","grain":"一个批准实例限定一个动作与依赖","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"approval_id","type":"uuid","nullable":false,"default_sql":null,"description":"既有批准实例","ref":"approval_instance"},{"name":"command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"允许执行合同","ref":"contract_command_revision"},{"name":"draft_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"需要批准的真实不可变草稿","ref":"domain_draft_revision"},{"name":"dependency_snapshot_id","type":"uuid","nullable":true,"default_sql":null,"description":"真实依赖冻结","ref":"draft_dependency_snapshot"},{"name":"content_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"获准正文摘要","ref":""},{"name":"scope_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"对象/数量/用途范围","ref":""},{"name":"starts_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"批准适用起点","ref":""},{"name":"expires_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"批准效期","ref":""},{"name":"state","type":"varchar(32)","nullable":false,"default_sql":null,"description":"active/consumed/revoked/expired","ref":""},{"name":"validation_report_id","type":"uuid","nullable":true,"default_sql":null,"description":"同草稿/目标/依赖真实报告；当前通过性及批准政策另核","ref":"draft_validation_report"},{"name":"validation_outcome","type":"varchar(16)","nullable":true,"default_sql":null,"description":"仅passed常量，组合FK排除错误引用failed/incomplete；当前依赖再核仍另做","ref":""},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":"1","description":"134本对象真实生命周期/受控状态CAS；非路由代际/授权捕获epoch或算法签发版","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","approval_id","command_revision_id"],["tenant_id","draft_revision_id","id"],["tenant_id","draft_revision_id","approval_id","command_revision_id","id"],["tenant_id","draft_revision_id","approval_id","command_revision_id","dependency_snapshot_id","validation_report_id","content_digest","scope_digest","id"],["tenant_id","id","draft_revision_id","approval_id"],["tenant_id","id","draft_revision_id","approval_id","content_digest"],["tenant_id","id","draft_revision_id","command_revision_id"],["tenant_id","id","command_revision_id"],["tenant_id","approval_id","draft_revision_id","command_revision_id","dependency_snapshot_id","validation_report_id","id"],["tenant_id","id","approval_id"],["tenant_id","id","approval_id","draft_revision_id"],["tenant_id","id","approval_id","command_revision_id"]],"check_constraints":[{"columns":["starts_at","expires_at"],"expression":"expires_at>starts_at","meaning":"有限效期"},{"columns":["state"],"expression":"state IN ('active','consumed','revoked','expired')","meaning":"受控注册状态，不接受自由值"},{"columns":["content_digest"],"expression":"content_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["scope_digest"],"expression":"scope_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["validation_report_id","validation_outcome"],"expression":"(validation_report_id IS NULL AND validation_outcome IS NULL) OR (validation_report_id IS NOT NULL AND validation_outcome IS NOT NULL AND validation_outcome='passed')","meaning":"引用的真实报告必须历史passed，不由客户端自证"},{"columns":["validation_report_id","draft_revision_id","dependency_snapshot_id"],"expression":"validation_report_id IS NULL OR (draft_revision_id IS NOT NULL AND dependency_snapshot_id IS NOT NULL)","meaning":"引用校验报告不能NULL草稿/依赖绕过同父组合FK"},{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实生命周期正CAS，成功状态变更进版；不冒旧历史当时版"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","approval_id"],["tenant_id","command_revision_id"],["tenant_id","draft_revision_id"],["tenant_id","dependency_snapshot_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"批准未必一次性：命令定义限范围消费，累计使用额度另有实际关系；代理不能自批。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT；134已登记受控状态/允许运行期结果写入必须同事务核lifecycle_version并推进，固定内容不因撤销覆盖。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","approval_id"],"target":"approval_instance","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","dependency_snapshot_id"],"target":"draft_dependency_snapshot","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","validation_outcome","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","outcome","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","content_digest","scope_digest","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","content_digest","scope_digest","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_conversion":{"modelPointer":"/tables/283","name":"draft_conversion","domain":"U21共性合同与草稿读取","title":"草稿到正式事实转换","grain":"一个意图一次正式转换防重","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间草稿身份","ref":"domain_draft"},{"name":"draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"已准版","ref":"domain_draft_revision"},{"name":"command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实正式转换合同","ref":"contract_command_revision"},{"name":"approval_binding_id","type":"uuid","nullable":false,"default_sql":null,"description":"限定批准","ref":"approval_command_binding"},{"name":"dependency_snapshot_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际复核冻结","ref":"draft_dependency_snapshot"},{"name":"formal_subject_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实正式头/包主体","ref":"business_subject"},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"同事务完成回执","ref":"command_receipt"},{"name":"converted_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"正式提交时间","ref":""},{"name":"validation_report_id","type":"uuid","nullable":false,"default_sql":null,"description":"同草稿/目标/依赖真实报告；当前通过性及批准政策另核","ref":"draft_validation_report"},{"name":"validation_outcome","type":"varchar(16)","nullable":false,"default_sql":null,"description":"仅passed常量，组合FK排除错误引用failed/incomplete；当前依赖再核仍另做","ref":""},{"name":"materialization_claim_id","type":"uuid","nullable":false,"default_sql":null,"description":"同本次普通转换的永久全时间消费身份","ref":"draft_materialization_claim"}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","draft_id"],["tenant_id","receipt_id"],["tenant_id","id","draft_revision_id"],["tenant_id","id","draft_id","draft_revision_id","formal_subject_id","receipt_id"],["tenant_id","draft_revision_id","approval_binding_id","command_revision_id","formal_subject_id","id"],["tenant_id","draft_revision_id","approval_binding_id","command_revision_id","formal_subject_id","receipt_id","id"],["tenant_id","draft_id","draft_revision_id","formal_subject_id","receipt_id","id"],["tenant_id","draft_id","draft_revision_id","command_revision_id","approval_binding_id","dependency_snapshot_id","validation_report_id","formal_subject_id","receipt_id","id"],["tenant_id","id","draft_id","draft_revision_id","approval_binding_id","formal_subject_id","receipt_id"],["tenant_id","id","draft_revision_id","formal_subject_id","approval_binding_id","receipt_id","command_revision_id"],["tenant_id","formal_subject_id","draft_revision_id","id"]],"check_constraints":[{"columns":["validation_report_id","validation_outcome"],"expression":"validation_outcome='passed' AND validation_report_id IS NOT NULL","meaning":"引用的真实报告必须历史passed，不由客户端自证"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","draft_id"],["tenant_id","draft_revision_id"],["tenant_id","command_revision_id"],["tenant_id","approval_binding_id"],["tenant_id","dependency_snapshot_id"],["tenant_id","formal_subject_id"],["tenant_id","receipt_id"],["tenant_id","draft_id","draft_revision_id"],["tenant_id","draft_revision_id","dependency_snapshot_id"],["tenant_id","draft_revision_id","approval_binding_id"],["tenant_id","materialization_claim_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"同draft全时间只转换一次，关闭取消不释放键；FormalSubject须对应命令目标真FK，multi头工程包有明确成员表下一批补。 138普通转换同事务必须有统一永久claim互指；整包不插四普通转换而用整包根及四claim；tenant/receipt唯一保留。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"135正式登记后本行正文、关系身份/原值固定；修改追加新修订/原反向/新事实，由所属父源和实际额度事务保护，不物理覆写历史。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id"],"target":"domain_draft","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","formal_subject_id"],"target":"business_subject","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","draft_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","draft_revision_id","dependency_snapshot_id"],"target":"draft_dependency_snapshot","target_columns":["tenant_id","draft_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","draft_revision_id","approval_binding_id"],"target":"approval_command_binding","target_columns":["tenant_id","draft_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","validation_outcome","validation_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","outcome","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","id","draft_id","draft_revision_id","formal_subject_id","receipt_id","materialization_claim_id"],"target":"draft_materialization_claim","target_columns":["tenant_id","ordinary_conversion_id","draft_id","draft_revision_id","formal_subject_id","receipt_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true}]},"product_algorithm_revision":{"modelPointer":"/tables/300","name":"product_algorithm_revision","domain":"质量判定处置与放行","title":"产品算法受控本地镜像","grain":"产品签发算法一个不可变版","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"algorithm_code","type":"varchar(128)","nullable":false,"default_sql":null,"description":"产品注册算法","ref":""},{"name":"version","type":"varchar(64)","nullable":false,"default_sql":null,"description":"签发版本","ref":""},{"name":"input_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"严格输入结构","ref":"contract_schema_revision"},{"name":"output_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"严格输出结构","ref":"contract_schema_revision"},{"name":"implementation_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"签发实现摘要","ref":""},{"name":"manifest_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"产品签发Manifest摘要","ref":""},{"name":"status","type":"varchar(16)","nullable":false,"default_sql":null,"description":"validated/revoked","ref":""},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":"1","description":"134本对象真实生命周期/受控状态CAS；非路由代际/授权捕获epoch或算法签发版","ref":""}],"origin":"U21整合工作稿.3","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","algorithm_code","version"],["tenant_id","input_schema_id","id"],["tenant_id","output_schema_id","id"],["tenant_id","input_schema_id","output_schema_id","id"]],"check_constraints":[{"columns":["status"],"expression":"status IN ('validated','revoked')","meaning":"受控签发状态"},{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实生命周期正CAS，成功状态变更进版；不冒旧历史当时版"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","input_schema_id"],["tenant_id","output_schema_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"只存签发镜像与摘要，不存任意企业执行代码，真实运行实现验证另有验收。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT；134已登记受控状态/允许运行期结果写入必须同事务核lifecycle_version并推进，固定内容不因撤销覆盖。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","input_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","output_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_validation_checker_revision":{"modelPointer":"/tables/500","name":"draft_validation_checker_revision","domain":"U21共性合同与草稿读取","title":"固定校验器注册版本","grain":"一个产品签发校验器/目标命令版","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"checker_code","type":"varchar(128)","nullable":false,"default_sql":null,"description":"产品固定检查器，非用户SQL","ref":""},{"name":"revision_code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"固定校验器修订","ref":""},{"name":"command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际目标动作版","ref":"contract_command_revision"},{"name":"algorithm_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际产品签发算法","ref":"product_algorithm_revision"},{"name":"parameter_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"固定封闭参数Schema","ref":"contract_schema_revision"},{"name":"source_manifest_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"全来源与谓词固定签发清单摘要","ref":""},{"name":"content_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"该固定注册版完整摘要","ref":""},{"name":"state","type":"varchar(16)","nullable":false,"default_sql":null,"description":"active/revoked","ref":""},{"name":"version","type":"bigint","nullable":false,"default_sql":null,"description":"注册可用状态真实CAS","ref":""},{"name":"capture_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"完整可信捕获输入Schema，同实际算法input_schema_id","ref":"contract_schema_revision"},{"name":"result_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"固定校验器结果Schema，同实际算法output_schema_id","ref":"contract_schema_revision"},{"name":"comparison_schema_id","type":"uuid","nullable":true,"default_sql":null,"description":"稳定业务比较投影的签发Schema；旧注册未知NULL不造摘要","ref":"contract_schema_revision"}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","checker_code","revision_code","command_revision_id"],["tenant_id","command_revision_id","parameter_schema_id","id"],["tenant_id","capture_schema_id","id"],["tenant_id","comparison_schema_id","id"],["tenant_id","result_schema_id","id"]],"check_constraints":[{"columns":["state","version"],"expression":"state IN ('active','revoked') AND version>0","meaning":"注册内容不可变；状态真实版本，不凭code任意执行"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","command_revision_id"],["tenant_id","algorithm_revision_id"],["tenant_id","parameter_schema_id"],["tenant_id","comparison_schema_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"可信产品发布注册；实际算法/source谓词/schema受控发布，全源未知或缺叶阻断passed。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","algorithm_revision_id"],"target":"product_algorithm_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","parameter_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","capture_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","result_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","capture_schema_id","algorithm_revision_id"],"target":"product_algorithm_revision","target_columns":["tenant_id","input_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","result_schema_id","algorithm_revision_id"],"target":"product_algorithm_revision","target_columns":["tenant_id","output_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","comparison_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_validation_report":{"modelPointer":"/tables/501","name":"draft_validation_report","domain":"U21共性合同与草稿读取","title":"领域草稿一次校验报告","grain":"一个已结束且历史不可变的校验","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_id","type":"uuid","nullable":false,"default_sql":null,"description":"同真实草稿","ref":"domain_draft"},{"name":"draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"同草稿不可变修订","ref":"domain_draft_revision"},{"name":"command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际拟执行的正式目标合同版，不等草稿创建/修改合同","ref":"contract_command_revision"},{"name":"schema_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"同修订内容Schema版","ref":"contract_schema_revision"},{"name":"policy_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实校验和期限政策","ref":"business_rule_revision"},{"name":"dependency_snapshot_id","type":"uuid","nullable":false,"default_sql":null,"description":"同修订/内容/范围依赖快照","ref":"draft_dependency_snapshot"},{"name":"content_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"同已读草稿修订摘要","ref":""},{"name":"scope_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"同可信当时scope","ref":""},{"name":"schema_manifest_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"当时完整Schema签发摘要","ref":""},{"name":"input_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"全部真实集合/成员规范摘要","ref":""},{"name":"outcome","type":"varchar(16)","nullable":false,"default_sql":null,"description":"passed/failed/incomplete；历史不因后来stale改写","ref":""},{"name":"started_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"本次服务校验真实开始","ref":""},{"name":"completed_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"本次已完成时间","ref":""},{"name":"expires_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"已准有限截止","ref":""},{"name":"executor_actor_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信服务或具名执行者","ref":"user_account"},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"原校验命令回执","ref":"command_receipt"},{"name":"source_command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"同草稿修订创建/修改合同，和正式目标command_revision_id不同","ref":"contract_command_revision"},{"name":"target_schema_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"正式目标完整request Schema，同目标合同request_schema_id；不是草稿正文Schema","ref":"contract_schema_revision"}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","receipt_id"],["tenant_id","command_revision_id","id"],["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","id"],["tenant_id","outcome","id"],["tenant_id","draft_revision_id","command_revision_id","dependency_snapshot_id","content_digest","scope_digest","id"],["tenant_id","scope_digest","id"],["tenant_id","draft_id","draft_revision_id","command_revision_id","id"],["tenant_id","receipt_id","id"]],"check_constraints":[{"columns":["outcome","started_at","completed_at","expires_at"],"expression":"outcome IN ('passed','failed','incomplete') AND started_at<=completed_at AND completed_at<expires_at","meaning":"真实校验有限时间，当前可用另派生"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","draft_id"],["tenant_id","draft_revision_id"],["tenant_id","command_revision_id"],["tenant_id","schema_revision_id"],["tenant_id","policy_revision_id"],["tenant_id","dependency_snapshot_id"],["tenant_id","executor_actor_id"],["tenant_id","receipt_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"校验不正式提交；passed要求全部必需集合完整无blocking，跨行服务再核；当前stale不修改历史结果。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id"],"target":"domain_draft","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","schema_revision_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","policy_revision_id"],"target":"business_rule_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","dependency_snapshot_id"],"target":"draft_dependency_snapshot","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","executor_actor_id"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id","source_command_revision_id","schema_revision_id","content_digest","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","draft_id","command_revision_id","schema_revision_id","content_digest","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id","content_digest","scope_digest","schema_manifest_digest","dependency_snapshot_id"],"target":"draft_dependency_snapshot","target_columns":["tenant_id","draft_revision_id","content_digest","scope_digest","schema_manifest_digest","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","source_command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","target_schema_revision_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","target_schema_revision_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","request_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_validation_dependency_set":{"modelPointer":"/tables/502","name":"draft_validation_dependency_set","domain":"U21共性合同与草稿读取","title":"校验完整依赖集合","grain":"一报告一固定校验器/封闭参数实际源集合","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"report_id","type":"uuid","nullable":false,"default_sql":null,"description":"同真实报告","ref":"draft_validation_report"},{"name":"checker_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实固定检查器版","ref":"draft_validation_checker_revision"},{"name":"command_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"同报告与检查器目标版","ref":"contract_command_revision"},{"name":"parameter_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"同检查器封闭参数版","ref":"contract_schema_revision"},{"name":"parameters","type":"jsonb","nullable":false,"default_sql":null,"description":"服务从真实草稿/可信scope导出的封闭参数，非任意SQL","ref":""},{"name":"parameter_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"规范固定参数摘要","ref":""},{"name":"scope_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"实际捕获范围摘要","ref":""},{"name":"completeness","type":"varchar(16)","nullable":false,"default_sql":null,"description":"complete/incomplete/not_applicable","ref":""},{"name":"not_applicable_policy_id","type":"uuid","nullable":true,"default_sql":null,"description":"明确不适用的已准政策","ref":"business_rule_revision"},{"name":"member_count","type":"bigint","nullable":true,"default_sql":null,"description":"完整实际成员数；未知NULL，不把失败当空","ref":""},{"name":"set_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"同规范成员全集合摘要；不完整可NULL","ref":""},{"name":"captured_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"真实集合捕获时间","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","report_id","checker_revision_id","parameter_digest"],["tenant_id","report_id","id"],["tenant_id","report_id","checker_revision_id","id"]],"check_constraints":[{"columns":["completeness","not_applicable_policy_id","member_count","set_digest"],"expression":"(completeness='complete' AND not_applicable_policy_id IS NULL AND member_count IS NOT NULL AND member_count>=0 AND set_digest IS NOT NULL) OR (completeness='incomplete' AND not_applicable_policy_id IS NULL AND (member_count IS NULL OR member_count>=0)) OR (completeness='not_applicable' AND not_applicable_policy_id IS NOT NULL AND member_count=0 AND set_digest IS NOT NULL)","meaning":"未知不填0；不适用有真政策而非少源"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","report_id"],["tenant_id","checker_revision_id"],["tenant_id","command_revision_id"],["tenant_id","parameter_schema_id"],["tenant_id","not_applicable_policy_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"正式消费时完整同谓词再捕获，新增/消失/改变均stale；摘要比较不替代数据库隔离/额度原子性。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id"],"target":"contract_command_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","parameter_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","not_applicable_policy_id"],"target":"business_rule_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id","report_id"],"target":"draft_validation_report","target_columns":["tenant_id","command_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","command_revision_id","parameter_schema_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","command_revision_id","parameter_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","scope_digest","report_id"],"target":"draft_validation_report","target_columns":["tenant_id","scope_digest","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_validation_dependency_member":{"modelPointer":"/tables/503","name":"draft_validation_dependency_member","domain":"U21共性合同与草稿读取","title":"校验依赖实际成员","grain":"同集合一个真实业务对象","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"report_id","type":"uuid","nullable":false,"default_sql":null,"description":"同集合报告","ref":"draft_validation_report"},{"name":"dependency_set_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实完整谓词集合","ref":"draft_validation_dependency_set"},{"name":"subject_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实对象桥，非任意表名","ref":"business_subject"},{"name":"source_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"当时真实内部源投影Schema","ref":"contract_schema_revision"},{"name":"version_mode","type":"varchar(16)","nullable":false,"default_sql":null,"description":"mutable/immutable/unknown","ref":""},{"name":"observed_version","type":"bigint","nullable":true,"default_sql":null,"description":"真实源当前CAS；immutable/未知NULL","ref":""},{"name":"observed_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"真实规范投影摘要，原完整源受权归档","ref":""},{"name":"observed_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"实际读取时刻","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","dependency_set_id","subject_id"]],"check_constraints":[{"columns":["version_mode","observed_version","observed_digest"],"expression":"(version_mode='mutable' AND observed_version IS NOT NULL AND observed_version>0 AND observed_digest IS NOT NULL) OR (version_mode='immutable' AND observed_version IS NULL AND observed_digest IS NOT NULL) OR (version_mode='unknown' AND observed_version IS NULL)","meaning":"未知版使报告incomplete；不可变不造1版"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","report_id"],["tenant_id","dependency_set_id"],["tenant_id","subject_id"],["tenant_id","source_schema_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"实际source mutable/immutable注册规范待全U21统一；source版不可由客户端设置。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","subject_id"],"target":"business_subject","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","source_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","report_id","dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","report_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_validation_issue":{"modelPointer":"/tables/504","name":"draft_validation_issue","domain":"U21共性合同与草稿读取","title":"校验规则结果","grain":"一报告一固定检查器结果条目","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"report_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实报告","ref":"draft_validation_report"},{"name":"checker_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际检查器版","ref":"draft_validation_checker_revision"},{"name":"dependency_set_id","type":"uuid","nullable":true,"default_sql":null,"description":"同报告集合；形状校验可无集合","ref":"draft_validation_dependency_set"},{"name":"issue_no","type":"integer","nullable":false,"default_sql":null,"description":"报告稳定序号","ref":""},{"name":"rule_code","type":"varchar(128)","nullable":false,"default_sql":null,"description":"真实注册规则code","ref":""},{"name":"severity","type":"varchar(16)","nullable":false,"default_sql":null,"description":"blocking/warning/info","ref":""},{"name":"field_path","type":"varchar(512)","nullable":true,"default_sql":null,"description":"专用Schema稳定路径，不含隐值","ref":""},{"name":"source_line_key","type":"varchar(128)","nullable":true,"default_sql":null,"description":"原业务稳定行别名，不造正式ID","ref":""},{"name":"reason_code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"检查器注册有限原因码","ref":""},{"name":"message","type":"text","nullable":false,"default_sql":null,"description":"受控受权说明，无SQL/秘密/无权源原值","ref":""}],"origin":"U21整合工作稿.1","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","report_id","issue_no"]],"check_constraints":[{"columns":["severity","issue_no"],"expression":"severity IN ('blocking','warning','info') AND issue_no>0","meaning":"固定检查结果，客户端不改阻断级别"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","report_id"],["tenant_id","checker_revision_id"],["tenant_id","dependency_set_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","report_id","dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","report_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","report_id","checker_revision_id","dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","report_id","checker_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"draft_materialization_claim":{"modelPointer":"/tables/517","name":"draft_materialization_claim","domain":"U21工程包完整校验批准","title":"跨单草稿和整包永久消费身份","grain":"一个草稿全时间一次正式消费","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_id","type":"uuid","nullable":false,"default_sql":null,"description":"普通和整包同一全时间草稿身份","ref":"domain_draft"},{"name":"draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际已转换固定正文","ref":"domain_draft_revision"},{"name":"formal_subject_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际角色正式对象，不仅字符串","ref":"business_subject"},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实完成回执，整包四claim共享","ref":"command_receipt"},{"name":"converted_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"实际转换时间","ref":""},{"name":"conversion_kind","type":"varchar(16)","nullable":false,"default_sql":null,"description":"ordinary/bundle","ref":""},{"name":"ordinary_conversion_id","type":"uuid","nullable":true,"default_sql":null,"description":"普通真实转换","ref":"draft_conversion"},{"name":"bundle_conversion_id","type":"uuid","nullable":true,"default_sql":null,"description":"完整工程根","ref":"engineering_bundle_conversion"},{"name":"bundle_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"同完整工程包","ref":"engineering_bundle_revision"},{"name":"bundle_member_id","type":"uuid","nullable":true,"default_sql":null,"description":"同包实际被消费成员","ref":"engineering_bundle_member"}],"origin":"U21整合工作稿.36","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","draft_id"],["tenant_id","ordinary_conversion_id","draft_id","draft_revision_id","formal_subject_id","receipt_id","id"]],"check_constraints":[{"columns":["conversion_kind","ordinary_conversion_id","bundle_conversion_id","bundle_revision_id","bundle_member_id"],"expression":"(conversion_kind='ordinary' AND ordinary_conversion_id IS NOT NULL AND bundle_conversion_id IS NULL AND bundle_revision_id IS NULL AND bundle_member_id IS NULL) OR (conversion_kind='bundle' AND ordinary_conversion_id IS NULL AND bundle_conversion_id IS NOT NULL AND bundle_revision_id IS NOT NULL AND bundle_member_id IS NOT NULL)","meaning":"全部NULL分支明确，不能UNKNOWN绕过"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","draft_id"],["tenant_id","draft_revision_id"],["tenant_id","formal_subject_id"],["tenant_id","receipt_id"],["tenant_id","ordinary_conversion_id"],["tenant_id","bundle_conversion_id"],["tenant_id","bundle_revision_id"],["tenant_id","bundle_member_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加事实","rules":"一draft永久唯一；关闭取消不释放身份；同receipt允许四不同成员，role对应实际formal subject由领域全量核。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id"],"target":"domain_draft","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","formal_subject_id"],"target":"business_subject","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","ordinary_conversion_id"],"target":"draft_conversion","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","bundle_conversion_id"],"target":"engineering_bundle_conversion","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_revision_id"],"target":"engineering_bundle_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_member_id"],"target":"engineering_bundle_member","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","draft_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","ordinary_conversion_id","draft_id","draft_revision_id","formal_subject_id","receipt_id"],"target":"draft_conversion","target_columns":["tenant_id","id","draft_id","draft_revision_id","formal_subject_id","receipt_id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","bundle_revision_id","receipt_id","bundle_conversion_id"],"target":"engineering_bundle_conversion","target_columns":["tenant_id","bundle_revision_id","receipt_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_revision_id","draft_id","draft_revision_id","bundle_member_id"],"target":"engineering_bundle_member","target_columns":["tenant_id","bundle_revision_id","draft_id","draft_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"validation_checker_capture":{"modelPointer":"/tables/521","name":"validation_checker_capture","domain":"U21真实校验输入归档","title":"校验原输入真实私有归档","grain":"一实际报告/检查器依赖集一次不可变捕获","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"report_kind","type":"varchar(16)","nullable":false,"default_sql":null,"description":"draft/bundle真实父分支","ref":""},{"name":"draft_report_id","type":"uuid","nullable":true,"default_sql":null,"description":"普通真实报告","ref":"draft_validation_report"},{"name":"bundle_report_id","type":"uuid","nullable":true,"default_sql":null,"description":"整包真实报告","ref":"engineering_bundle_validation_report"},{"name":"draft_dependency_set_id","type":"uuid","nullable":true,"default_sql":null,"description":"普通同报告实际集合","ref":"draft_validation_dependency_set"},{"name":"bundle_dependency_set_id","type":"uuid","nullable":true,"default_sql":null,"description":"整包同报告实际集合","ref":"engineering_bundle_validation_dependency_set"},{"name":"checker_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"签发固定检查器","ref":"draft_validation_checker_revision"},{"name":"capture_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"同检查器真实完整输入Schema","ref":"contract_schema_revision"},{"name":"comparison_schema_id","type":"uuid","nullable":true,"default_sql":null,"description":"同检查器稳定比较投影；未知可NULL但不complete","ref":"contract_schema_revision"},{"name":"capture_state","type":"varchar(16)","nullable":false,"default_sql":null,"description":"complete/incomplete，不用partial冒可用","ref":""},{"name":"capture_body","type":"jsonb","nullable":false,"default_sql":null,"description":"实际私有规范树含真实原源/解析结构/选择闭包/授权观察，不是public JSON写入口","ref":""},{"name":"capture_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"完整已观察归档规范摘要，含当时上下文","ref":""},{"name":"comparison_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"完整业务比较摘要，未知/不完整可NULL","ref":""},{"name":"codec_version","type":"varchar(64)","nullable":false,"default_sql":null,"description":"产品签发规范codec，按原版重建验证不PG随意jsonb文本","ref":""},{"name":"byte_size","type":"bigint","nullable":false,"default_sql":null,"description":"该codec规范UTF8实际字节数","ref":""},{"name":"captured_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"真实捕获完成时刻","ref":""}],"origin":"U21整合工作稿.41","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","draft_dependency_set_id"],["tenant_id","bundle_dependency_set_id"],["tenant_id","draft_report_id","checker_revision_id","id"],["tenant_id","bundle_report_id","checker_revision_id","id"],["tenant_id","checker_revision_id","comparison_schema_id","comparison_digest","id"]],"check_constraints":[{"columns":["report_kind","draft_report_id","bundle_report_id","draft_dependency_set_id","bundle_dependency_set_id"],"expression":"(report_kind='draft' AND draft_report_id IS NOT NULL AND draft_dependency_set_id IS NOT NULL AND bundle_report_id IS NULL AND bundle_dependency_set_id IS NULL) OR (report_kind='bundle' AND bundle_report_id IS NOT NULL AND bundle_dependency_set_id IS NOT NULL AND draft_report_id IS NULL AND draft_dependency_set_id IS NULL)","meaning":"真实两父分支，NULL显式不绕过"},{"columns":["capture_state","comparison_schema_id","comparison_digest"],"expression":"(capture_state='complete' AND comparison_schema_id IS NOT NULL AND comparison_digest IS NOT NULL) OR (capture_state='incomplete' AND (comparison_digest IS NULL OR comparison_schema_id IS NOT NULL))","meaning":"完整须真比较profile，未知不能假hash"},{"columns":["capture_body","byte_size","capture_digest"],"expression":"jsonb_typeof(capture_body)='object' AND byte_size>0 AND capture_digest ~ '^[0-9a-f]{64}$'","meaning":"完整观察规范树/真实字节，JSON数据不执行"},{"columns":["comparison_digest"],"expression":"comparison_digest IS NULL OR comparison_digest ~ '^[0-9a-f]{64}$'","meaning":"真比较摘要或未知"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","draft_report_id"],["tenant_id","bundle_report_id"],["tenant_id","draft_dependency_set_id"],["tenant_id","bundle_dependency_set_id"],["tenant_id","checker_revision_id"],["tenant_id","capture_schema_id"],["tenant_id","comparison_schema_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加事实","rules":"142只可信collector写，原源变化/人员切换不以今天值补历史；完整capture与稳定comparison分开，report汇总必需checks，priv源不入AI/普通响应。","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_report_id"],"target":"engineering_bundle_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_dependency_set_id"],"target":"engineering_bundle_validation_dependency_set","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","capture_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","comparison_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_report_id","checker_revision_id","draft_dependency_set_id"],"target":"draft_validation_dependency_set","target_columns":["tenant_id","report_id","checker_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_report_id","checker_revision_id","bundle_dependency_set_id"],"target":"engineering_bundle_validation_dependency_set","target_columns":["tenant_id","report_id","checker_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","capture_schema_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","capture_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","comparison_schema_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","comparison_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"validation_checker_outcome":{"modelPointer":"/tables/540","name":"validation_checker_outcome","domain":"原校验输入输出归档","title":"检查器完整比较与结果固定归档","grain":"一个实际capture一个不可变检查结果","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"固定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际企业","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"真实记录时点","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"具名服务执行人","ref":"user_account"},{"name":"capture_id","type":"uuid","nullable":false,"default_sql":null,"description":"确切原捕获","ref":"validation_checker_capture"},{"name":"checker_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"同捕获原检查器","ref":"draft_validation_checker_revision"},{"name":"report_kind","type":"varchar(16)","nullable":false,"default_sql":null,"description":"draft/bundle两个原父分支","ref":""},{"name":"draft_report_id","type":"uuid","nullable":true,"default_sql":null,"description":"实际draft报告","ref":"draft_validation_report"},{"name":"bundle_report_id","type":"uuid","nullable":true,"default_sql":null,"description":"实际bundle报告","ref":"engineering_bundle_validation_report"},{"name":"comparison_schema_id","type":"uuid","nullable":true,"default_sql":null,"description":"完整比较Shape，incomplete未知NULL","ref":"contract_schema_revision"},{"name":"result_schema_id","type":"uuid","nullable":false,"default_sql":null,"description":"固定原结果Shape","ref":"contract_schema_revision"},{"name":"comparison_body","type":"jsonb","nullable":true,"default_sql":null,"description":"原完整比较，未知NULL","ref":"","json_contract":{"schema_key":"validation_checker_outcome.comparison_body.v1","validation":"原确切Schema二次校验；数据不执行，未知SQLNULL明确"}},{"name":"comparison_digest","type":"varchar(64)","nullable":true,"default_sql":null,"description":"原完整比较摘要，未知NULL","ref":""},{"name":"result_body","type":"jsonb","nullable":false,"default_sql":null,"description":"原完整实际结果","ref":"","json_contract":{"schema_key":"validation_checker_outcome.result_body.v1","validation":"原确切Schema二次校验；数据不执行，未知SQLNULL明确"}},{"name":"result_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"原实际结果摘要","ref":""},{"name":"outcome","type":"varchar(16)","nullable":false,"default_sql":null,"description":"passed/failed/incomplete","ref":""},{"name":"started_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"实际开始","ref":""},{"name":"completed_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"实际完成","ref":""},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"同报告原命令回执","ref":"command_receipt"}],"origin":"U21整合工作稿.52","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","capture_id"]],"check_constraints":[{"columns":["report_kind","draft_report_id","bundle_report_id"],"expression":"(report_kind='draft' AND draft_report_id IS NOT NULL AND bundle_report_id IS NULL) OR (report_kind='bundle' AND bundle_report_id IS NOT NULL AND draft_report_id IS NULL)","meaning":"原两父分支恰一"},{"columns":["comparison_schema_id","comparison_body","comparison_digest"],"expression":"num_nonnulls(comparison_schema_id,comparison_body,comparison_digest) IN (0,3)","meaning":"比较完整或真未知"},{"columns":["outcome","comparison_body"],"expression":"outcome IN ('passed','failed','incomplete') AND (outcome='incomplete' OR comparison_body IS NOT NULL)","meaning":"非incomplete必须原完整比较"},{"columns":["comparison_body","result_body"],"expression":"(comparison_body IS NULL OR jsonb_typeof(comparison_body)='object') AND jsonb_typeof(result_body)='object'","meaning":"固定结构树"},{"columns":["comparison_digest","result_digest"],"expression":"(comparison_digest IS NULL OR comparison_digest ~ '^[0-9a-f]{64}$') AND result_digest ~ '^[0-9a-f]{64}$'","meaning":"原规范摘要"},{"columns":["started_at","completed_at"],"expression":"started_at<=completed_at","meaning":"实际开始完成"}],"indexes":[["tenant_id","draft_report_id","checker_revision_id","capture_id"],["tenant_id","bundle_report_id","checker_revision_id","capture_id"],["tenant_id","checker_revision_id","comparison_schema_id","comparison_digest","capture_id"],["tenant_id","result_schema_id","checker_revision_id"],["tenant_id","receipt_id","draft_report_id"],["tenant_id","receipt_id","bundle_report_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"不可变最终检查结果","rules":"原比较与结果完整归档，不仅digest；同capture/checker/report/receipt；未实施运行","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","capture_id"],"target":"validation_checker_capture","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_report_id"],"target":"engineering_bundle_validation_report","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","comparison_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","result_schema_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_report_id","checker_revision_id","capture_id"],"target":"validation_checker_capture","target_columns":["tenant_id","draft_report_id","checker_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","bundle_report_id","checker_revision_id","capture_id"],"target":"validation_checker_capture","target_columns":["tenant_id","bundle_report_id","checker_revision_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","checker_revision_id","comparison_schema_id","comparison_digest","capture_id"],"target":"validation_checker_capture","target_columns":["tenant_id","checker_revision_id","comparison_schema_id","comparison_digest","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","result_schema_id","checker_revision_id"],"target":"draft_validation_checker_revision","target_columns":["tenant_id","result_schema_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","receipt_id","draft_report_id"],"target":"draft_validation_report","target_columns":["tenant_id","receipt_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","receipt_id","bundle_report_id"],"target":"engineering_bundle_validation_report","target_columns":["tenant_id","receipt_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"quality_sampling_method_revision":{"modelPointer":"/tables/582","name":"quality_sampling_method_revision","domain":"质量采样方法与实物来源","title":"quality_sampling_method_revision","grain":"250 quality_sampling_method_revision","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"同租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器首次登记审计，不是采样时点","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"真实应用执行身份","ref":"user_account"},{"name":"method_code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"企业方法码","ref":""},{"name":"revision_no","type":"integer","nullable":false,"default_sql":null,"description":"固定语义修订，不是CAS","ref":""},{"name":"method_name","type":"varchar(200)","nullable":false,"default_sql":null,"description":"方法名称","ref":""},{"name":"destructive","type":"boolean","nullable":false,"default_sql":null,"description":"固定方法是否破坏样本","ref":""},{"name":"sharing_allowed","type":"boolean","nullable":false,"default_sql":null,"description":"固定许可，当前版破坏样强制false","ref":""},{"name":"sample_piece_uom_id","type":"uuid","nullable":false,"default_sql":null,"description":"物理样件计数单位，非检测结果单位","ref":"uom"},{"name":"applicable_value_kinds","type":"jsonb","nullable":false,"default_sql":null,"description":"封闭numeric/text/boolean/evidence非空集合，严格Role解析","ref":""},{"name":"window_policy_code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"同inspection/lot/window的固定计算协议码","ref":""},{"name":"requires_instrument","type":"boolean","nullable":false,"default_sql":null,"description":"是否必须指定受控器具","ref":""},{"name":"sop_document_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实固定SOP文件修订/sha256，不从PDF名字猜许可","ref":"document_revision"},{"name":"source_schema_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"方法内容镜像","ref":"contract_schema_revision"},{"name":"previous_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"同method_code原固定修订，初版null","ref":"quality_sampling_method_revision"},{"name":"source_draft_id","type":"uuid","nullable":false,"default_sql":null,"description":"原已准方法草稿","ref":"domain_draft"},{"name":"source_draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"原冻结正文","ref":"domain_draft_revision"},{"name":"approval_id","type":"uuid","nullable":false,"default_sql":null,"description":"原审批实例","ref":"approval_instance"},{"name":"approval_binding_id","type":"uuid","nullable":false,"default_sql":null,"description":"原方法publish限定批准","ref":"approval_command_binding"},{"name":"conversion_id","type":"uuid","nullable":false,"default_sql":null,"description":"原ordinary转换","ref":"draft_conversion"},{"name":"formal_subject_id","type":"uuid","nullable":false,"default_sql":null,"description":"方法真实业务主体槽，整合时新增","ref":"business_subject"},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"原出生回执","ref":"command_receipt"},{"name":"content_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"原规范内容，不含自身hash或审批审计","ref":""},{"name":"formal_subject_kind","type":"varchar(64)","nullable":false,"default_sql":null,"description":"该准确subject引用的固定产品类型；数据库生成不可输入。固定目标为常量，多结果治理由原operation有限CASE派生；不是租户可配置政策。","ref":"","generated":"STORED","generation_expression":"'quality_sampling_method_revision'","input_writable":false}],"origin":"U21-working.80","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","method_code","revision_no"],["tenant_id","receipt_id"],["tenant_id","id","method_code"],["tenant_id","id","formal_subject_id"],["tenant_id","id","sample_piece_uom_id","destructive"]],"check_constraints":[{"columns":["revision_no"],"expression":"revision_no>0","meaning":"真实正数 revision_no"},{"columns":["content_digest"],"expression":"content_digest ~ '^[0-9a-f]{64}$'","meaning":"规范sha256 content_digest"},{"columns":["destructive","sharing_allowed"],"expression":"NOT destructive OR NOT sharing_allowed","meaning":"破坏样本版不能共享"},{"columns":["previous_revision_id","id"],"expression":"previous_revision_id IS NULL OR previous_revision_id<>id","meaning":"方法前版不指自己"},{"columns":["applicable_value_kinds","requires_instrument"],"expression":"jsonb_typeof(applicable_value_kinds)='array' AND jsonb_array_length(applicable_value_kinds)>0 AND (NOT (applicable_value_kinds ? 'numeric') OR requires_instrument)","meaning":"允许值种数组非空，numeric保仪器义务；具体enum/成员全集服务核"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","sample_piece_uom_id"],["tenant_id","sop_document_revision_id"],["tenant_id","source_schema_revision_id"],["tenant_id","previous_revision_id"],["tenant_id","source_draft_id"],["tenant_id","source_draft_revision_id"],["tenant_id","approval_id"],["tenant_id","approval_binding_id"],["tenant_id","conversion_id"],["tenant_id","formal_subject_id"],["tenant_id","receipt_id"],["tenant_id","source_draft_id","source_draft_revision_id"],["tenant_id","approval_binding_id","source_draft_revision_id","approval_id"],["tenant_id","conversion_id","source_draft_id","source_draft_revision_id","approval_binding_id","formal_subject_id","receipt_id"],["tenant_id","previous_revision_id","method_code"],["tenant_id","formal_subject_id","id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"不可变采样方法/实际来源事实","rules":"250真实来源/同父/NULL强守卫；当前权限和全源数量/单位/窗口/批准需事务服务核","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"固定成员/源行/原回执被引用RESTRICT","mutation_policy":"出生/原处置后固定，改正追加新事实不覆写","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","sample_piece_uom_id"],"target":"uom","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","sop_document_revision_id"],"target":"document_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","source_schema_revision_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","previous_revision_id"],"target":"quality_sampling_method_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","source_draft_id"],"target":"domain_draft","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","source_draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","approval_id"],"target":"approval_instance","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","approval_binding_id"],"target":"approval_command_binding","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","conversion_id"],"target":"draft_conversion","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","formal_subject_id"],"target":"business_subject","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","source_draft_id","source_draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","draft_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","approval_binding_id","source_draft_revision_id","approval_id"],"target":"approval_command_binding","target_columns":["tenant_id","id","draft_revision_id","approval_id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","conversion_id","source_draft_id","source_draft_revision_id","approval_binding_id","formal_subject_id","receipt_id"],"target":"draft_conversion","target_columns":["tenant_id","id","draft_id","draft_revision_id","approval_binding_id","formal_subject_id","receipt_id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","previous_revision_id","method_code"],"target":"quality_sampling_method_revision","target_columns":["tenant_id","id","method_code"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","formal_subject_id","formal_subject_kind","id"],"target":"business_subject","target_columns":["tenant_id","id","subject_kind","object_id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true}]},"quality_sampling_method_instrument":{"modelPointer":"/tables/583","name":"quality_sampling_method_instrument","domain":"质量采样方法与实物来源","title":"quality_sampling_method_instrument","grain":"250 quality_sampling_method_instrument","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"同租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器首次登记审计，不是采样时点","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"真实应用执行身份","ref":"user_account"},{"name":"method_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"固定方法","ref":"quality_sampling_method_revision"},{"name":"instrument_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际measurement_instrument成员","ref":"measurement_instrument"},{"name":"sort_no","type":"integer","nullable":false,"default_sql":null,"description":"显示序号，唯一正整数","ref":""}],"origin":"U21-working.80","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","method_revision_id","instrument_id"],["tenant_id","method_revision_id","sort_no"]],"check_constraints":[{"columns":["sort_no"],"expression":"sort_no>0","meaning":"真实正数 sort_no"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","method_revision_id"],["tenant_id","instrument_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"不可变采样方法/实际来源事实","rules":"250真实来源/同父/NULL强守卫；当前权限和全源数量/单位/窗口/批准需事务服务核","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"固定成员/源行/原回执被引用RESTRICT","mutation_policy":"出生/原处置后固定，改正追加新事实不覆写","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","method_revision_id"],"target":"quality_sampling_method_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","instrument_id"],"target":"measurement_instrument","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"quality_sampling_method_control":{"modelPointer":"/tables/584","name":"quality_sampling_method_control","domain":"质量采样方法与实物来源","title":"quality_sampling_method_control","grain":"250 quality_sampling_method_control","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"同租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器首次登记审计，不是采样时点","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"真实应用执行身份","ref":"user_account"},{"name":"method_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"一修订一控制","ref":"quality_sampling_method_revision"},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":null,"description":"真实流程CAS","ref":""},{"name":"status","type":"varchar(16)","nullable":false,"default_sql":null,"description":"active/suspended/retired","ref":""},{"name":"current_resolution_id","type":"uuid","nullable":true,"default_sql":null,"description":"最新真实可用性处置；出生无处置可null","ref":"quality_sampling_method_resolution"}],"origin":"U21-working.80","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","method_revision_id"],["tenant_id","id","method_revision_id"]],"check_constraints":[{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实正数 lifecycle_version"},{"columns":["status"],"expression":"status IN ('active','suspended','retired')","meaning":"方法可用性有限状态"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","method_revision_id"],["tenant_id","current_resolution_id"],["tenant_id","current_resolution_id","method_revision_id","id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"真实可用性CAS控制","rules":"250真实来源/同父/NULL强守卫；当前权限和全源数量/单位/窗口/批准需事务服务核","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"固定成员/源行/原回执被引用RESTRICT","mutation_policy":"受控lifecycle_version CAS进版","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","method_revision_id"],"target":"quality_sampling_method_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","current_resolution_id"],"target":"quality_sampling_method_resolution","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true},{"columns":["tenant_id","current_resolution_id","method_revision_id","id"],"target":"quality_sampling_method_resolution","target_columns":["tenant_id","id","method_revision_id","control_id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":true,"initially_deferred":true}]},"site":{"modelPointer":"/tables/1","name":"site","domain":"基础","title":"工厂","grain":"一个生产工厂","legacy_tables":["pubAccset","pubbmxx"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"工厂代码","ref":""},{"name":"name","type":"varchar(200)","nullable":false,"default_sql":null,"description":"名称","ref":""},{"name":"timezone","type":"varchar(64)","nullable":false,"default_sql":null,"description":"工厂时区","ref":""},{"name":"status","type":"varchar(64)","nullable":false,"default_sql":"'active'","description":"active/inactive","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","code"]],"rules":"保留历史引用；停用不删除；业务写入统一由服务事务执行。","indexes":[],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["status"],"expression":"status IN ('active', 'inactive')","meaning":"受限状态或类别值"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"主数据","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"uom":{"modelPointer":"/tables/12","name":"uom","domain":"基础","title":"计量单位","grain":"企业内一种单位","legacy_tables":["pubzcdw"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"单位代码","ref":""},{"name":"name","type":"varchar(200)","nullable":false,"default_sql":null,"description":"名称","ref":""},{"name":"dimension","type":"varchar(64)","nullable":false,"default_sql":null,"description":"mass/length/count/volume/time/energy","ref":""},{"name":"scale_digits","type":"integer","nullable":false,"default_sql":null,"description":"录入精度","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","code"],["tenant_id","id","dimension"]],"rules":"精度0至6；不同维度不可通用换算。","indexes":[],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["dimension"],"expression":"dimension IN ('mass', 'length', 'count', 'volume', 'time', 'energy')","meaning":"受限状态或类别值"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"主数据","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"document":{"modelPointer":"/tables/104","name":"document","domain":"文档平台","title":"文档对象","grain":"一份逻辑文档","legacy_tables":["docCata","pubzjd"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"code","type":"varchar(64)","nullable":false,"default_sql":null,"description":"文档码","ref":""},{"name":"title","type":"varchar(200)","nullable":false,"default_sql":null,"description":"标题","ref":""},{"name":"document_kind","type":"varchar(64)","nullable":false,"default_sql":null,"description":"drawing/spec/sop/contract/hr/other","ref":""},{"name":"department_id","type":"uuid","nullable":true,"default_sql":null,"description":"归属部门","ref":"department"},{"name":"visibility","type":"varchar(64)","nullable":false,"default_sql":"'restricted'","description":"restricted/internal","ref":""},{"name":"status","type":"varchar(64)","nullable":false,"default_sql":"'draft'","description":"draft/published/retired","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","code"]],"rules":"保留历史引用；停用不删除；业务写入统一由服务事务执行。","indexes":[["tenant_id","department_id"]],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["document_kind"],"expression":"document_kind IN ('drawing', 'spec', 'sop', 'contract', 'hr', 'other')","meaning":"受限状态或类别值"},{"columns":["visibility"],"expression":"visibility IN ('restricted', 'internal')","meaning":"受限状态或类别值"},{"columns":["status"],"expression":"status IN ('draft', 'published', 'retired')","meaning":"受限状态或类别值"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"业务单据或关系","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","department_id"],"target":"department","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"通过所属领域事务与乐观版本控制；投影由事实重建不接受人工改余额。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"document_revision":{"modelPointer":"/tables/105","name":"document_revision","domain":"文档平台","title":"文档版本","grain":"文档一份文件版本","legacy_tables":["docFileDetails","wlPmNo","wlmz"],"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定技术主键","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"所属企业/租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"创建时间","ref":""},{"name":"updated_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"最近更新时间；不可变记录不更新","ref":""},{"name":"row_version","type":"bigint","nullable":false,"default_sql":"1","description":"并发版本，修改时加一","ref":""},{"name":"document_id","type":"uuid","nullable":false,"default_sql":null,"description":"文档","ref":"document"},{"name":"revision_no","type":"integer","nullable":false,"default_sql":null,"description":"版本","ref":""},{"name":"object_key","type":"text","nullable":false,"default_sql":null,"description":"对象存储键，不是公网URL","ref":""},{"name":"sha256","type":"varchar(64)","nullable":false,"default_sql":null,"description":"内容摘要","ref":""},{"name":"mime_type","type":"varchar(64)","nullable":false,"default_sql":null,"description":"类型","ref":""},{"name":"byte_size","type":"bigint","nullable":false,"default_sql":null,"description":"字节数","ref":""},{"name":"status","type":"varchar(64)","nullable":false,"default_sql":"'draft'","description":"draft/reviewing/approved/published/retired","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","document_id","revision_no"],["tenant_id","id","sha256"],["tenant_id","id","sha256","byte_size"]],"rules":"文件不在关系库存image大字段；对象访问须鉴权；历史图纸版本不可覆盖。","indexes":[],"nulls_not_distinct_uniques":[],"check_constraints":[{"columns":["row_version"],"expression":"row_version >= 1","meaning":"并发版本正数"},{"columns":["revision_no"],"expression":"revision_no > 0","meaning":"序号正数"},{"columns":["status"],"expression":"status IN ('draft', 'reviewing', 'approved', 'published', 'retired')","meaning":"受限状态或类别值"}],"partial_unique_indexes":[],"origin":"v0.3","record_kind":"发布版本","storage_owner":"租户业务分片PostgreSQL","partition_status":"保持普通表；已明确created_at用途，未来改变须完整键与引用修订","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","document_id"],"target":"document","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"deletion_policy":"被引用RESTRICT；已发布版本/已过账事实不业务删除；主数据停用；草稿/技术缓存按保留政策清理且先查引用","mutation_policy":"草稿可改，发布后参数不可改；新版本替代；允许受控撤销生效/归档状态并追加历史。","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null},"measurement_instrument":{"modelPointer":"/tables/289","name":"measurement_instrument","domain":"质量原始事实与责任","title":"计量仪器全时间身份","grain":"真实仪器而非任意字符串","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"instrument_code","type":"varchar(128)","nullable":false,"default_sql":null,"description":"租户仪器代码","ref":""},{"name":"site_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际所属厂区","ref":"site"},{"name":"instrument_name","type":"varchar(256)","nullable":false,"default_sql":null,"description":"名称","ref":""},{"name":"status","type":"varchar(16)","nullable":false,"default_sql":null,"description":"active/retired/blocked","ref":""},{"name":"lifecycle_version","type":"bigint","nullable":false,"default_sql":"1","description":"134本对象真实生命周期/受控状态CAS；非路由代际/授权捕获epoch或算法签发版","ref":""}],"origin":"U21整合工作稿.2","primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","instrument_code"]],"check_constraints":[{"columns":["status"],"expression":"status IN ('active','retired','blocked')","meaning":"仪器受控状态"},{"columns":["lifecycle_version"],"expression":"lifecycle_version>0","meaning":"真实生命周期正CAS，成功状态变更进版；不冒旧历史当时版"}],"indexes":[["tenant_id"],["tenant_id","created_by"],["tenant_id","site_id"]],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"record_kind":"追加版本/受控关系","rules":"","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","routing_unit":"tenant_id；租户全域同一业务分片","partition":null,"partition_status":"普通全时间对象；created_at留存/排序用途已明确；未来分区须同时身份锚/全引用设计","deletion_policy":"业务有效版/引用/防重身份保留；仅有界投影字节可清，正式与受限签收不随缓存清理","mutation_policy":"正文与来源摘要不可覆盖；仅受控状态/版本链与失效事件，正式引用RESTRICT；134已登记受控状态/允许运行期结果写入必须同事务核lifecycle_version并推进，固定内容不因撤销覆盖。","foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","site_id"],"target":"site","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}]},"domain_draft_line":{"columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"全时间稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"可信本地租户","ref":"tenant"},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":"CURRENT_TIMESTAMP","description":"服务器初次登记时间，不是业务日","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"可信执行者或具名服务身份","ref":"user_account"},{"name":"draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"不可变正文版","ref":"domain_draft_revision"},{"name":"client_line_key","type":"varchar(128)","nullable":false,"default_sql":null,"description":"同草稿稳定行键，不能改键冒新来源","ref":""},{"name":"line_no","type":"integer","nullable":false,"default_sql":null,"description":"展示顺序，非真实身份","ref":""},{"name":"schema_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"该类型行严格结构","ref":"contract_schema_revision"},{"name":"line_payload","type":"jsonb","nullable":false,"default_sql":null,"description":"原合同单一类型行，不容未注册键","ref":""},{"name":"line_digest","type":"varchar(64)","nullable":false,"default_sql":null,"description":"规范行摘要","ref":""},{"name":"line_kind","type":"varchar(32)","nullable":false,"default_sql":"'flat'","description":"flat/quality_group/quality_standard，由正文类型服务派生","ref":""},{"name":"parent_line_id","type":"uuid","nullable":true,"default_sql":null,"description":"quality_standard同修订真实组父","ref":"domain_draft_line"},{"name":"parent_line_kind","type":"varchar(32)","nullable":true,"default_sql":null,"description":"真实父kind固定quality_group","ref":""}],"check_constraints":[{"columns":["line_no"],"expression":"line_no>0","meaning":"展示行号正数"},{"columns":["line_payload"],"expression":"jsonb_typeof(line_payload)='object'","meaning":"严格对象快照；完整Shape由受控Schema守卫，不代表PG运行JSON Schema"},{"columns":["line_digest"],"expression":"line_digest ~ '^[0-9a-f]{64}$'","meaning":"固定规范sha256摘要，不接收表达式"},{"columns":["line_kind","parent_line_id","parent_line_kind"],"expression":"(line_kind IN ('flat','quality_group','profile_member') AND parent_line_id IS NULL AND parent_line_kind IS NULL) OR (line_kind='quality_standard' AND parent_line_id IS NOT NULL AND parent_line_kind IS NOT NULL AND parent_line_kind='quality_group')","meaning":"原flat/quality_group及新profile_member为根；quality_standard保真实同修订quality_group父"}],"unique":[["tenant_id","id"],["tenant_id","draft_revision_id","id"],["tenant_id","draft_revision_id","parent_line_id","client_line_key"],["tenant_id","id","draft_revision_id","line_kind"],["tenant_id","id","draft_revision_id","parent_line_id"],["tenant_id","id","draft_revision_id","parent_line_id","line_kind"],["tenant_id","id","draft_revision_id","client_line_key","schema_revision_id","line_digest"],["tenant_id","id","draft_revision_id"]],"foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","schema_revision_id"],"target":"contract_schema_revision","target_columns":["tenant_id","id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","parent_line_id","draft_revision_id","parent_line_kind"],"target":"domain_draft_line","target_columns":["tenant_id","id","draft_revision_id","line_kind"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false}],"modelPointer":"/tables/278"}}`);
const catalog$1 = {
  tables: tables$1
};
const readers$2 = /* @__PURE__ */ new WeakMap();
const copy$4 = (x) => structuredClone(x), same$3 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const frozen$1 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(frozen$1);
    Object.freeze(x);
  }
  return x;
};
const kinds = { validation: "quality", workflow: "approval" };
function observe$2(p) {
  const material = readLocalEngineeringIssuedMaterials(p.materialReader), authority = readLocalEngineeringMaterialSourceAuthority(p.authority, p.materialReader), registry = readLocalEngineeringMethodRegistry(p.registryReader);
  return { material, authority, registry, readable: !!material && !!registry, current: !!(material == null ? void 0 : material.current) && !!(registry == null ? void 0 : registry.current) && !!(authority == null ? void 0 : authority.sourceCurrent) };
}
function sourceData(o) {
  if (!o.material || !o.registry) return null;
  const m = copy$4(o.material);
  delete m.roleEpoch;
  if (m.frame) delete m.frame.roleEpoch;
  return { material: m, registry: o.registry.consumption };
}
function visibleState(p) {
  return [...p.received].map((k) => p.records.get(k)).sort((a, b) => a.sequence - b.sequence);
}
function readFrame(p, o) {
  return { material: o.material, registry: o.registry, sequence: p.sequence, viewEpoch: p.viewEpoch };
}
function readLocalEngineeringMethodPolicies(reader) {
  const p = readers$2.get(reader);
  if (!p) return null;
  const before = observe$2(p), frame2 = readFrame(p, before);
  if (!before.readable) return null;
  const history = visibleState(p), released = {};
  for (const r of history) if (r.response.result.revision.status === "released") released[r.response.result.kind] = r;
  const consumption = { profile: "engineering.method-policies-consumption.local.1", sourceDigest: engineeringDigest(sourceData(before)), sequence: p.sequence, viewEpoch: p.viewEpoch, registryDigest: engineeringDigest(p.registry), releasedDigests: Object.fromEntries(Object.entries(released).map(([k, r]) => [k, r.response.result.revision.content_digest])) };
  consumption.digest = engineeringDigest(consumption);
  const out = copy$4({ profile: p.registry.manifest.profile, registry: p.registry, policies: Object.fromEntries(Object.keys(kinds).map((k) => [k, released[k] ? { ...released[k].response.result, record: released[k] } : null])), history, pending: p.pending ? { command: p.pending.command, key: p.pending.rawKey, requestDigest: p.pending.requestDigest } : null, current: before.material.current && before.registry.current && !p.pending && Object.keys(released).length === 2 && Object.values(released).every((r) => {
    var _a, _b;
    return r.sourceDigest === consumption.sourceDigest && ((_a = p.slots[r.response.result.kind]) == null ? void 0 : _a.revision.id) === r.response.result.revision.id && ((_b = p.slots[r.response.result.kind]) == null ? void 0 : _b.revision.status) === "released";
  }), consumption, enterpriseIssued: false, sqlExecuted: false }), after = observe$2(p);
  if (!after.readable || !same$3(frame2, readFrame(p, after))) return null;
  return frozen$1(out);
}
const readers$1 = /* @__PURE__ */ new WeakMap(), copy$3 = (x) => structuredClone(x), same$2 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b), freeze$1 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze$1);
    Object.freeze(x);
  }
  return x;
};
function matchingPolicy(registry, policy) {
  var _a;
  const r = registry == null ? void 0 : registry.registry, m = r == null ? void 0 : r.manifest, p = (_a = policy == null ? void 0 : policy.registry) == null ? void 0 : _a.manifest;
  return !!m && !!p && p.tenantId === m.tenantId && p.issuerId === m.issuerId && same$2(p.roles, m.roles) && same$2(p.origin, m.origin) && p.targetCommandRevisionId === r.commands.publish.id && p.targetCommandCode === r.commands.publish.command_code;
}
function accessible(p) {
  const registry = readLocalEngineeringMethodRegistry(p.registryReader), policy = readLocalEngineeringMethodPolicies(p.policyReader);
  return !!registry && !!policy && matchingPolicy(registry, policy) && !!readLocalEngineeringUnitRoots(p.unitReader) && !!readLocalEngineeringSourceAdoptions(p.sopReader) && !!readLocalEngineeringInstrumentSources(p.instrumentReader);
}
function collect(p, input) {
  const instrumentSet = readLocalEngineeringInstrumentSourceSetProof(p.instrumentReader, input.instruments.map((x) => x.id));
  return { registry: readLocalEngineeringMethodRegistry(p.registryReader), policy: readLocalEngineeringMethodPolicies(p.policyReader), unit: readLocalEngineeringUnitRootProof(p.unitReader, input.samplePieceUom.id), sop: readLocalEngineeringSourceAdoptionProof(p.sopReader, input.sop.id), instruments: instrumentSet ? instrumentSet.proofs : input.instruments.map(() => null), instrumentSet, previousMethod: null };
}
function vector(data) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  return { registry: ((_b = (_a = data.registry) == null ? void 0 : _a.consumption) == null ? void 0 : _b.digest) || null, policy: ((_d = (_c = data.policy) == null ? void 0 : _c.consumption) == null ? void 0 : _d.digest) || null, unit: ((_f = (_e = data.unit) == null ? void 0 : _e.consumption) == null ? void 0 : _f.digest) || null, sop: ((_h = (_g = data.sop) == null ? void 0 : _g.consumption) == null ? void 0 : _h.digest) || null, instruments: data.instruments.map((x) => {
    var _a2;
    return ((_a2 = x == null ? void 0 : x.consumption) == null ? void 0 : _a2.digest) || null;
  }), instrumentSourceSet: ((_j = (_i = data.instrumentSet) == null ? void 0 : _i.consumption) == null ? void 0 : _j.digest) || null, previousMethod: null };
}
function readLocalEngineeringMethodSources(reader, input) {
  const p = readers$1.get(reader);
  if (!p || !input || !input.samplePieceUom || !input.sop || !Array.isArray(input.instruments)) return null;
  let captured;
  try {
    captured = copy$3(input);
  } catch {
    return null;
  }
  if (!accessible(p)) return null;
  const registry = readLocalEngineeringMethodRegistry(p.registryReader);
  if (!registry || localEngineeringSchemaErrors(registry.registry.methodInputSchema, captured).length) return null;
  const before = collect(p, captured), beforeVector = vector(before), out = copy$3({ profile: "engineering.method.sources.local.1", input: captured, data: before, consumption: beforeVector, consumptionDigest: engineeringDigest(beforeVector), sourceScope: "exact selected typed source identities and actual reader grants; not enterprise SQL or physical measurement" });
  if (!accessible(p)) return null;
  const after = collect(p, captured);
  if (!same$2(beforeVector, vector(after))) return null;
  return freeze$1(out);
}
const object = (properties2) => ({ type: "object", additionalProperties: false, properties: properties2, required: Object.keys(properties2) }), uuid$1 = { type: "string", format: "uuid" }, hash = { type: "string", pattern: "^[0-9a-f]{64}$" };
function rowSchema(table) {
  return object(Object.fromEntries(catalog$1.tables[table].columns.map((c) => {
    let s = c.type === "uuid" ? uuid$1 : c.type === "bigint" ? { type: "string", pattern: "^-?(0|[1-9][0-9]*)$" } : c.type === "integer" ? { type: "integer" } : c.type === "boolean" ? { type: "boolean" } : c.type === "timestamptz" ? { type: "string", format: "date-time" } : c.type === "date" ? { type: "string", format: "date" } : c.type === "jsonb" ? true : { type: "string", ...c.type.startsWith("varchar(") ? { maxLength: Number(c.type.match(/\d+/)[0]) } : {} };
    return [c.name, c.nullable ? { anyOf: [s, { type: "null" }] } : s];
  })));
}
const sourceTables = Object.keys(catalog$1.tables);
({ items: { oneOf: sourceTables.map((table) => object({ table: { const: table }, row: rowSchema(table), evidenceDigest: hash })) } });
const readers = /* @__PURE__ */ new WeakMap(), methodCodes = /* @__PURE__ */ new Map(), copy$2 = (x) => structuredClone(x), same$1 = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
const frozen = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(frozen);
    Object.freeze(x);
  }
  return x;
};
function identity(a) {
  return a && { tenantId: a.tenantId, issuerId: a.issuerId, roles: a.roles, origin: a.origin };
}
function observe$1(p) {
  const material = readLocalEngineeringIssuedMaterials(p.materialReader), authority = readLocalEngineeringMaterialSourceAuthority(p.authority, p.materialReader), registry = readLocalEngineeringMethodRegistry(p.registryReader);
  return { material, authority, registry };
}
function current(p, o) {
  var _a, _b, _c;
  return !!((_a = o.material) == null ? void 0 : _a.current) && !!((_b = o.authority) == null ? void 0 : _b.sourceCurrent) && !!((_c = o.registry) == null ? void 0 : _c.current) && same$1(identity(o.authority), p.identity);
}
function frame(p, o) {
  return { observation: o, sequence: p.sequence, view: p.view };
}
function comparableMethodSources(source2) {
  const out = copy$2(source2);
  if (out == null ? void 0 : out.data.previousMethod) delete out.data.previousMethod.observedAt;
  return out;
}
function captureMethodSources(p, input, head) {
  const base = readLocalEngineeringMethodSources(p.sourceReader, input);
  if (!base || !head) return null;
  const out = copy$2(base);
  out.data.draftInstrumentSources = { draftRevisionId: head.revision.id, schema: p.registry.lineSchema, lines: head.instrumentSources };
  out.consumption.draftInstrumentSources = engineeringDigest(out.data.draftInstrumentSources);
  if (input.previousRevisionId !== null) {
    const previous = p.previousMethodReader ? readLocalEngineeringMethodProof(p.previousMethodReader, input.previousRevisionId) : null;
    out.data.previousMethod = previous;
    out.consumption.previousMethod = (previous == null ? void 0 : previous.consumption.digest) || null;
    out.sourceScope += "; actual previous fixed root selected by private lifecycle reader binding";
  }
  out.consumptionDigest = engineeringDigest(out.consumption);
  return frozen(out);
}
function readLocalEngineeringMethods(reader) {
  const p = readers.get(reader);
  if (!p || p.inflight) return null;
  const before = observe$1(p);
  if (!before.material || !before.registry) return null;
  const initial = frame(p, before), latest = /* @__PURE__ */ new Map();
  for (const k of p.received) {
    const r = p.records.get(k), prior = latest.get(r.head.draft.id);
    if (!prior || prior.sequence < r.sequence) latest.set(r.head.draft.id, r);
  }
  const captures = [], values = [...latest.values()].map((r) => {
    const headCurrent = current(p, before) && same$1(p.heads.get(r.head.draft.id), r.head), source2 = r.head.validation ? captureMethodSources(p, r.head.revision.payload, r.head) : null;
    captures.push({ head: r.head, source: source2 });
    return { head: r.head, record: r, current: headCurrent, headCurrent, validationCurrent: false, validationPassed: false, pending: !!p.pending };
  });
  const out = copy$2({ profile: "engineering.methods.local.1", registry: p.registry, checker: p.checker, values, pending: !!p.pending, currentMeaning: "current private method head only; validationCurrent and validationPassed separately capture real sources and finite report window", implementedActions: ["draft", "revise", "validate", "submit", "review", "publish"], remainingActions: [], formalRegistry: p.formalRegistry, formalMethodCount: values.filter((x) => !!x.head.formal).length });
  const now = Date.now(), qualificationObservedAt = new Date(now).toISOString();
  out.qualificationObservedAt = qualificationObservedAt;
  for (const capture2 of captures) {
    if (!capture2.source) continue;
    const afterSource = captureMethodSources(p, capture2.head.revision.payload, capture2.head);
    if (!afterSource || !same$1(comparableMethodSources(capture2.source), comparableMethodSources(afterSource))) return null;
  }
  if (!same$1(initial, frame(p, observe$1(p)))) return null;
  for (let i = 0; i < out.values.length; i++) {
    const value = out.values[i], v = value.head.validation, source2 = captures[i].source;
    value.validationCurrent = !!(value.headCurrent && !p.pending && v && source2 && v.sourceConsumptionDigest === source2.consumptionDigest && now >= Date.parse(v.report.completed_at) && now < Date.parse(v.report.expires_at));
    value.validationPassed = value.validationCurrent && v.report.outcome === "passed" && v.diagnostic.outcome === "passed";
  }
  return frozen(out);
}
function captureLocalEngineeringMethodProofFence(reader) {
  const p = readers.get(reader);
  if (!p) return null;
  const local = captureEngineeringProviderFence(p);
  if (!local) return null;
  const prefix = '["' + p.identity.tenantId + '",', codes = [...methodCodes].filter(([k]) => k.startsWith(prefix));
  return () => local() && [...methodCodes].filter(([k]) => k.startsWith(prefix)).length === codes.length && codes.every(([k, v]) => methodCodes.get(k) === v);
}
function readLocalEngineeringMethodProof(reader, methodId) {
  var _a, _b;
  const p = readers.get(reader);
  if (!p || typeof methodId !== "string") return null;
  const guard = captureLocalEngineeringMethodProofFence(reader);
  if (!guard) return null;
  const before = observe$1(p);
  if (!before.material || !before.registry) return null;
  const initial = frame(p, before);
  let birth = null;
  for (const key of p.received) {
    const record = p.records.get(key);
    if (record.command === p.registry.commands.publish.command_code && ((_a = record.head.formal) == null ? void 0 : _a.method.id) === methodId && (!birth || record.sequence < birth.sequence)) birth = record;
  }
  if (!birth) return null;
  const actual2 = p.heads.get(birth.head.draft.id), formal = actual2 == null ? void 0 : actual2.formal;
  if (!formal || formal.method.id !== methodId) return null;
  const code2 = methodCodes.get(engineeringCanonical([p.identity.tenantId, formal.method.method_code])), material = copy$2(before.material);
  delete material.roleEpoch;
  delete material.frame.roleEpoch;
  const pendingRecord = p.pending ? p.records.get(p.pending) : null, pendingForMethod = ((_b = pendingRecord == null ? void 0 : pendingRecord.head.formal) == null ? void 0 : _b.method.id) === methodId, observationCurrent = !!before.material.current && !!before.registry.current && !pendingForMethod, available = observationCurrent && formal.control.status === "active", consumption = { profile: "engineering.method-root-consumption.local.2", methodId, methodRowDigest: engineeringDigest(formal.method), memberSetDigest: engineeringDigest(formal.instruments), controlDigest: engineeringDigest(formal.control), fixedContentDigest: formal.method.content_digest, sourceGrantEpoch: before.material.authorityEpoch, sourceDataDigest: engineeringDigest(material), registryDigest: before.registry.consumption.digest, latestCode: code2 ? { revisionNo: code2.revisionNo, isThisRevision: code2.methodId === methodId } : null, observationCurrent, available };
  consumption.digest = engineeringDigest(consumption);
  const observedAt = new Date(Date.now()).toISOString(), history = [...p.received].map((k) => p.records.get(k)).filter((r) => {
    var _a2;
    return ((_a2 = r.head.formal) == null ? void 0 : _a2.method.id) === methodId;
  }).sort((a, b) => a.sequence - b.sequence), out = copy$2({ profile: "engineering.method-root-proof.local.1", methodId, row: formal.method, instruments: formal.instruments, control: formal.control, subject: formal.subject, formalRegistry: p.formalRegistry, fixedContent: formal.fixedContent, formalSource: formal.formalSource, birth, history, current: observationCurrent, available, latestForCode: (code2 == null ? void 0 : code2.methodId) === methodId, pending: pendingForMethod, observedAt, consumption, writeCapabilityIncluded: false, ownerRestored: false, scope: "actual received LOCAL fixed method root; report expiry does not erase birth; not physical sampling, calibration, measurement or enterprise qualification" });
  const after = observe$1(p);
  if (!same$1(initial, frame(p, after)) || !guard()) return null;
  return frozen(out);
}
const ajv$1 = new Ajv({ strict: false, allErrors: true });
addFormats(ajv$1);
const bodySchema = createB.properties.business.properties.payload.properties.body;
ajv$1.compile(bodySchema);
const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);
const contracts = { create: { B: createB, R: createR, E: createE }, revise: { B: reviseB, R: reviseR, E: reviseE } };
for (const c of Object.values(contracts)) c.validators = { B: ajv.compile(c.B), R: ajv.compile(c.R), E: ajv.compile(c.E) };
const owners = /* @__PURE__ */ new WeakMap(), copy$1 = (x) => structuredClone(x), same = (a, b) => engineeringCanonical(a) === engineeringCanonical(b);
function observe(p) {
  const material = readLocalEngineeringIssuedMaterials(p.materialReader), authority = readLocalEngineeringMaterialSourceAuthority(p.authority, p.materialReader), proof = readLocalEngineeringMethodProof(p.methodReader, p.methodId);
  if (!material || !proof) return null;
  return { material, authority, proof, frame: engineeringDigest({ source: proof.consumption.digest, material: material.frame, authority }) };
}
function sameIdentity(p, o) {
  return o && o.material.issuer.tenantId === p.identity.tenantId && o.material.issuer.id === p.identity.issuerId && same(o.material.issuer.roles, p.identity.roles);
}
function readExactSamplingMethodDraft(owner2) {
  const p = owners.get(owner2);
  if (!p || p.inflight) return null;
  const o = observe(p);
  if (!sameIdentity(p, o)) return null;
  return copy$1({ head: p.pending ? null : p.head, sequence: p.sequence, pending: p.pending, registry: p.registry, history: [...p.received].map((k) => ({ key: p.records.get(k).key, command: p.records.get(k).request.entryCode, receiptId: p.records.get(k).receiptRow.id })), sourceMethodId: p.methodId, readOnlyOriginalMethod: true, publicationCreated: false, remaining: ["validateCurrent", "submitForApproval", "reviewApproval", "publishDraft"] });
}
const tasks = /* @__PURE__ */ new WeakMap(), copy = (x) => structuredClone(x);
function actual(p) {
  return inspectLocalEngineeringMaterials(p.materialOwner);
}
function demand(p) {
  const state = actual(p);
  if (state.state === "denied" || state.state === "owner_ended") throw Error("actual_source_read_required");
  return state;
}
function adopted(p, target) {
  var _a;
  return p.adoptionReader ? (_a = readLocalEngineeringSourceAdoptions(p.adoptionReader)) == null ? void 0 : _a.values.find((x) => x.draft.id === p.adoptionDrafts[target]) : null;
}
function currentMethod(p) {
  var _a;
  return p.methodReader ? (_a = readLocalEngineeringMethods(p.methodReader)) == null ? void 0 : _a.values.find((x) => x.head.draft.id === p.methodDraftId) : null;
}
function readLocalEngineeringMethodTask(task) {
  const p = tasks.get(task);
  if (!p) return { state: "owner_ended" };
  const state = actual(p);
  if (state.state === "denied" || state.state === "owner_ended") return { state: state.state, role: p.role, readAllowed: false };
  const definitions2 = Object.fromEntries(Object.entries(p.materials).map(([key, x]) => [key, readLocalEngineeringMaterial(p.materialOwner, x.revision)])), inventoryView = p.inventoryReader ? readLocalEngineeringInstrumentSources(p.inventoryReader) : null, policyView = p.policyReader ? readLocalEngineeringMethodPolicies(p.policyReader) : null, value = currentMethod(p);
  return { state: state.state, role: p.role, readAllowed: true, origin: state.origin, definitions: definitions2, units: copy(p.unitRows), characteristic: p.characteristicRow ? copy(p.characteristicRow) : null, adoptionReady: !!p.adoptionOwner, inventoryReady: !!p.inventoryOwner, adoptions: Object.fromEntries(["characteristic_revision", "sop_document"].map((target) => [target, adopted(p, target)])), inventory: inventoryView, registryReady: !!p.registryReader, policies: policyView, methodReady: !!p.methodOwner, method: value, pending: p.pending ? copy(p.pending) : null, ledger: copy(p.ledger), notice: p.notice, error: p.error };
}
function readLocalEngineeringExactMethodDraft(task) {
  const p = tasks.get(task);
  if (!p) return null;
  try {
    demand(p);
    return p.exactMethodOwner ? readExactSamplingMethodDraft(p.exactMethodOwner) : null;
  } catch {
    return null;
  }
}
const profile = "quality.method-source-columns.current161.local.1";
const model = { "path": "docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json", "sha256": "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63" };
const historicalCapture = { "path": "docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/method-checkers/SAMPLING-METHOD-PUBLISH-CHECK.capture.schema.json", "sha256": "d14598bfe98e4fce0fed0f86ca8fcac333b1c77f46d1880aa0a0f33e5fc3bb42" };
const selectionRule = { "path": "docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/三组必要字段来源及协议差异516.json", "sha256": "c98b5ebe181c51da55e076602a8b142cd794e95a924dda518fe91eeebfbf74ed" };
const tableCount = 49;
const columnCount = 702;
const tables = /* @__PURE__ */ JSON.parse('{"domain_draft":{"modelPointer":"/tables/276","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_kind","type":"varchar(64)","nullable":false},{"name":"create_key","type":"varchar(128)","nullable":false},{"name":"creator_id","type":"uuid","nullable":false},{"name":"current_revision_id","type":"uuid","nullable":false},{"name":"version","type":"bigint","nullable":false},{"name":"state","type":"varchar(32)","nullable":false},{"name":"converted_receipt_id","type":"uuid","nullable":true}]},"domain_draft_revision":{"modelPointer":"/tables/277","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_id","type":"uuid","nullable":false},{"name":"revision_no","type":"integer","nullable":false},{"name":"command_revision_id","type":"uuid","nullable":false},{"name":"schema_revision_id","type":"uuid","nullable":false},{"name":"previous_revision_id","type":"uuid","nullable":true},{"name":"payload","type":"jsonb","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"legal_entity_id","type":"uuid","nullable":true},{"name":"business_date","type":"date","nullable":true}]},"domain_draft_line":{"modelPointer":"/tables/278","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":false},{"name":"client_line_key","type":"varchar(128)","nullable":false},{"name":"line_no","type":"integer","nullable":false},{"name":"schema_revision_id","type":"uuid","nullable":false},{"name":"line_payload","type":"jsonb","nullable":false},{"name":"line_digest","type":"varchar(64)","nullable":false},{"name":"line_kind","type":"varchar(32)","nullable":false},{"name":"parent_line_id","type":"uuid","nullable":true},{"name":"parent_line_kind","type":"varchar(32)","nullable":true}]},"domain_draft_reference":{"modelPointer":"/tables/279","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":false},{"name":"draft_line_id","type":"uuid","nullable":true},{"name":"reference_path","type":"varchar(256)","nullable":false},{"name":"reference_kind","type":"varchar(128)","nullable":false},{"name":"subject_id","type":"uuid","nullable":false},{"name":"expected_version","type":"bigint","nullable":true},{"name":"purpose","type":"varchar(128)","nullable":false},{"name":"target_kind","type":"varchar(64)","nullable":false},{"name":"reference_mode","type":"varchar(24)","nullable":false},{"name":"content_schema_revision_id","type":"uuid","nullable":true},{"name":"content_digest","type":"varchar(64)","nullable":true}]},"business_subject":{"modelPointer":"/tables/233","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"subject_kind","type":"varchar(64)","nullable":false},{"name":"object_id","type":"uuid","nullable":false}]},"quality_sampling_method_revision":{"modelPointer":"/tables/582","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"method_code","type":"varchar(64)","nullable":false},{"name":"revision_no","type":"integer","nullable":false},{"name":"method_name","type":"varchar(200)","nullable":false},{"name":"destructive","type":"boolean","nullable":false},{"name":"sharing_allowed","type":"boolean","nullable":false},{"name":"sample_piece_uom_id","type":"uuid","nullable":false},{"name":"applicable_value_kinds","type":"jsonb","nullable":false},{"name":"window_policy_code","type":"varchar(64)","nullable":false},{"name":"requires_instrument","type":"boolean","nullable":false},{"name":"sop_document_revision_id","type":"uuid","nullable":false},{"name":"source_schema_revision_id","type":"uuid","nullable":false},{"name":"previous_revision_id","type":"uuid","nullable":true},{"name":"source_draft_id","type":"uuid","nullable":false},{"name":"source_draft_revision_id","type":"uuid","nullable":false},{"name":"approval_id","type":"uuid","nullable":false},{"name":"approval_binding_id","type":"uuid","nullable":false},{"name":"conversion_id","type":"uuid","nullable":false},{"name":"formal_subject_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"formal_subject_kind","type":"varchar(64)","nullable":false}]},"quality_sampling_method_instrument":{"modelPointer":"/tables/583","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"method_revision_id","type":"uuid","nullable":false},{"name":"instrument_id","type":"uuid","nullable":false},{"name":"sort_no","type":"integer","nullable":false}]},"quality_sampling_method_control":{"modelPointer":"/tables/584","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"method_revision_id","type":"uuid","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"status","type":"varchar(16)","nullable":false},{"name":"current_resolution_id","type":"uuid","nullable":true}]},"quality_sampling_method_resolution":{"modelPointer":"/tables/585","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"method_revision_id","type":"uuid","nullable":false},{"name":"control_id","type":"uuid","nullable":false},{"name":"action_code","type":"varchar(24)","nullable":false},{"name":"before_version","type":"bigint","nullable":false},{"name":"after_version","type":"bigint","nullable":false},{"name":"before_status","type":"varchar(16)","nullable":false},{"name":"after_status","type":"varchar(16)","nullable":false},{"name":"reason","type":"text","nullable":false},{"name":"source_draft_id","type":"uuid","nullable":false},{"name":"source_draft_revision_id","type":"uuid","nullable":false},{"name":"approval_binding_id","type":"uuid","nullable":false},{"name":"conversion_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"resolved_at","type":"timestamptz","nullable":false},{"name":"formal_subject_id","type":"uuid","nullable":false}]},"document":{"modelPointer":"/tables/104","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"code","type":"varchar(64)","nullable":false},{"name":"title","type":"varchar(200)","nullable":false},{"name":"document_kind","type":"varchar(64)","nullable":false},{"name":"department_id","type":"uuid","nullable":true},{"name":"visibility","type":"varchar(64)","nullable":false},{"name":"status","type":"varchar(64)","nullable":false}]},"document_revision":{"modelPointer":"/tables/105","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"document_id","type":"uuid","nullable":false},{"name":"revision_no","type":"integer","nullable":false},{"name":"object_key","type":"text","nullable":false},{"name":"sha256","type":"varchar(64)","nullable":false},{"name":"mime_type","type":"varchar(64)","nullable":false},{"name":"byte_size","type":"bigint","nullable":false},{"name":"status","type":"varchar(64)","nullable":false}]},"document_business_link":{"modelPointer":"/tables/159","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"revision_id","type":"uuid","nullable":false},{"name":"purpose","type":"varchar(64)","nullable":false},{"name":"linked_by","type":"uuid","nullable":false},{"name":"linked_at","type":"timestamptz","nullable":false},{"name":"subject_id","type":"uuid","nullable":false}]},"document_access":{"modelPointer":"/tables/106","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"document_id","type":"uuid","nullable":false},{"name":"user_id","type":"uuid","nullable":true},{"name":"role_id","type":"uuid","nullable":true},{"name":"permission","type":"varchar(64)","nullable":false}]},"measurement_instrument":{"modelPointer":"/tables/289","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"instrument_code","type":"varchar(128)","nullable":false},{"name":"site_id","type":"uuid","nullable":false},{"name":"instrument_name","type":"varchar(256)","nullable":false},{"name":"status","type":"varchar(16)","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false}]},"uom":{"modelPointer":"/tables/12","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"code","type":"varchar(64)","nullable":false},{"name":"name","type":"varchar(200)","nullable":false},{"name":"dimension","type":"varchar(64)","nullable":false},{"name":"scale_digits","type":"integer","nullable":false}]},"business_rule_revision":{"modelPointer":"/tables/154","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"definition_id","type":"uuid","nullable":false},{"name":"revision_no","type":"integer","nullable":false},{"name":"engine_version","type":"varchar(64)","nullable":false},{"name":"contract_snapshot","type":"jsonb","nullable":false},{"name":"baseline_revision_id","type":"uuid","nullable":true},{"name":"parameter_payload","type":"jsonb","nullable":true},{"name":"change_reason","type":"text","nullable":false},{"name":"status","type":"varchar(64)","nullable":false},{"name":"validated_at","type":"timestamptz","nullable":true},{"name":"approved_by","type":"uuid","nullable":true},{"name":"approved_at","type":"timestamptz","nullable":true},{"name":"released_at","type":"timestamptz","nullable":true},{"name":"content_digest","type":"varchar(64)","nullable":true},{"name":"profile_adoption_id","type":"uuid","nullable":true},{"name":"simulation_adoption_id","type":"uuid","nullable":true}]},"business_rule_definition":{"modelPointer":"/tables/153","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"code","type":"varchar(64)","nullable":false},{"name":"name","type":"varchar(200)","nullable":false},{"name":"rule_kind","type":"varchar(64)","nullable":false},{"name":"engine_version","type":"varchar(64)","nullable":false},{"name":"input_schema","type":"jsonb","nullable":false},{"name":"output_schema","type":"jsonb","nullable":false},{"name":"parameter_schema","type":"jsonb","nullable":false},{"name":"matching_date_basis","type":"varchar(64)","nullable":false},{"name":"required_review_kinds","type":"jsonb","nullable":false},{"name":"status","type":"varchar(64)","nullable":false},{"name":"current_profile_adoption_id","type":"uuid","nullable":true},{"name":"current_simulation_adoption_id","type":"uuid","nullable":true}]},"business_rule_binding":{"modelPointer":"/tables/155","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"revision_id","type":"uuid","nullable":false},{"name":"site_id","type":"uuid","nullable":true},{"name":"operation_type_id","type":"uuid","nullable":true},{"name":"item_id","type":"uuid","nullable":true},{"name":"spec_revision_id","type":"uuid","nullable":true},{"name":"partner_id","type":"uuid","nullable":true},{"name":"employee_id","type":"uuid","nullable":true},{"name":"team_id","type":"uuid","nullable":true},{"name":"priority","type":"integer","nullable":false},{"name":"starts_at","type":"timestamptz","nullable":false},{"name":"ends_at","type":"timestamptz","nullable":true},{"name":"supersedes_binding_id","type":"uuid","nullable":true},{"name":"status","type":"varchar(64)","nullable":false},{"name":"activated_by","type":"uuid","nullable":true},{"name":"activated_at","type":"timestamptz","nullable":true},{"name":"legal_entity_id","type":"uuid","nullable":true},{"name":"purpose_code","type":"varchar(64)","nullable":true}]},"rule_revision_control":{"modelPointer":"/tables/523","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"rule_revision_id","type":"uuid","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"phase","type":"varchar(32)","nullable":false},{"name":"current_submission_id","type":"uuid","nullable":true},{"name":"current_retirement_resolution_id","type":"uuid","nullable":true},{"name":"current_retirement_action","type":"varchar(32)","nullable":true}]},"rule_submission":{"modelPointer":"/tables/528","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"rule_revision_id","type":"uuid","nullable":false},{"name":"control_id","type":"uuid","nullable":false},{"name":"approval_id","type":"uuid","nullable":false},{"name":"observed_rule_version","type":"bigint","nullable":false},{"name":"validation_run_id","type":"uuid","nullable":false},{"name":"validation_kind","type":"varchar(32)","nullable":false},{"name":"simulation_run_id","type":"uuid","nullable":false},{"name":"simulation_kind","type":"varchar(32)","nullable":false},{"name":"conflict_run_id","type":"uuid","nullable":false},{"name":"conflict_kind","type":"varchar(32)","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"approved_input_digest","type":"varchar(64)","nullable":false},{"name":"target_command_revision_id","type":"uuid","nullable":false},{"name":"workflow_policy_revision_id","type":"uuid","nullable":false},{"name":"submitted_at","type":"timestamptz","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false}]},"rule_approval_binding":{"modelPointer":"/tables/529","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"rule_revision_id","type":"uuid","nullable":false},{"name":"control_id","type":"uuid","nullable":false},{"name":"submission_id","type":"uuid","nullable":false},{"name":"approval_id","type":"uuid","nullable":false},{"name":"target_command_revision_id","type":"uuid","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"approved_input_digest","type":"varchar(64)","nullable":false},{"name":"starts_at","type":"timestamptz","nullable":false},{"name":"expires_at","type":"timestamptz","nullable":false},{"name":"state","type":"varchar(16)","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false}]},"rule_resolution":{"modelPointer":"/tables/530","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"rule_revision_id","type":"uuid","nullable":false},{"name":"control_id","type":"uuid","nullable":false},{"name":"submission_id","type":"uuid","nullable":true},{"name":"action","type":"varchar(32)","nullable":false},{"name":"from_phase","type":"varchar(32)","nullable":false},{"name":"to_phase","type":"varchar(32)","nullable":false},{"name":"from_version","type":"bigint","nullable":false},{"name":"to_version","type":"bigint","nullable":false},{"name":"approval_id","type":"uuid","nullable":true},{"name":"approval_step_id","type":"uuid","nullable":true},{"name":"approval_binding_id","type":"uuid","nullable":true},{"name":"governing_approval_id","type":"uuid","nullable":true},{"name":"retire_at","type":"timestamptz","nullable":true},{"name":"reason","type":"text","nullable":false},{"name":"occurred_at","type":"timestamptz","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"retirement_impact_run_id","type":"uuid","nullable":true},{"name":"retirement_impact_kind","type":"varchar(32)","nullable":true},{"name":"previous_retirement_resolution_id","type":"uuid","nullable":true},{"name":"previous_retirement_action","type":"varchar(32)","nullable":true},{"name":"previous_retire_at","type":"timestamptz","nullable":true}]},"rule_resolution_binding_transition":{"modelPointer":"/tables/532","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"resolution_id","type":"uuid","nullable":false},{"name":"rule_revision_id","type":"uuid","nullable":false},{"name":"business_binding_id","type":"uuid","nullable":false},{"name":"change_kind","type":"varchar(16)","nullable":false},{"name":"before_binding_version","type":"bigint","nullable":true},{"name":"after_binding_version","type":"bigint","nullable":false},{"name":"before_status","type":"varchar(64)","nullable":true},{"name":"after_status","type":"varchar(64)","nullable":false},{"name":"before_starts_at","type":"timestamptz","nullable":true},{"name":"before_ends_at","type":"timestamptz","nullable":true},{"name":"after_starts_at","type":"timestamptz","nullable":false},{"name":"after_ends_at","type":"timestamptz","nullable":true},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"scope_source_schema_id","type":"uuid","nullable":false},{"name":"scope_source_body","type":"jsonb","nullable":false}]},"rule_definition_profile_adoption":{"modelPointer":"/tables/538","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"definition_id","type":"uuid","nullable":false},{"name":"profile_revision_id","type":"uuid","nullable":false},{"name":"adoption_no","type":"integer","nullable":false},{"name":"previous_adoption_id","type":"uuid","nullable":true},{"name":"source_draft_revision_id","type":"uuid","nullable":false},{"name":"approval_id","type":"uuid","nullable":false},{"name":"approval_binding_id","type":"uuid","nullable":false},{"name":"conversion_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"source_draft_id","type":"uuid","nullable":false},{"name":"publish_command_revision_id","type":"uuid","nullable":false},{"name":"formal_subject_id","type":"uuid","nullable":false},{"name":"formal_subject_kind","type":"varchar(64)","nullable":false}]},"rule_capability_profile_revision":{"modelPointer":"/tables/535","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"profile_code","type":"varchar(128)","nullable":false},{"name":"revision_no","type":"integer","nullable":false},{"name":"parameter_family","type":"varchar(64)","nullable":false},{"name":"allowed_rule_kinds","type":"jsonb","nullable":false},{"name":"purpose","type":"varchar(16)","nullable":false},{"name":"parameter_schema_id","type":"uuid","nullable":false},{"name":"case_input_schema_id","type":"uuid","nullable":false},{"name":"case_result_schema_id","type":"uuid","nullable":false},{"name":"validator_algorithm_revision_id","type":"uuid","nullable":false},{"name":"publisher_key_revision_id","type":"uuid","nullable":false},{"name":"source_document_revision_id","type":"uuid","nullable":false},{"name":"source_byte_digest","type":"varchar(64)","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"signed_payload_digest","type":"varchar(64)","nullable":false},{"name":"signature_bytes","type":"bytea","nullable":false},{"name":"profile_body","type":"jsonb","nullable":false},{"name":"required_case_count","type":"integer","nullable":false},{"name":"required_template_set_digest","type":"varchar(64)","nullable":false},{"name":"published_at","type":"timestamptz","nullable":false},{"name":"previous_profile_revision_id","type":"uuid","nullable":true},{"name":"governance_execution_id","type":"uuid","nullable":true},{"name":"approval_id","type":"uuid","nullable":true},{"name":"receipt_id","type":"uuid","nullable":true}]},"rule_capability_profile_control":{"modelPointer":"/tables/536","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"profile_revision_id","type":"uuid","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"status","type":"varchar(16)","nullable":false},{"name":"current_resolution_id","type":"uuid","nullable":true}]},"rule_publisher_key_revision":{"modelPointer":"/tables/533","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"publisher_code","type":"varchar(128)","nullable":false},{"name":"key_code","type":"varchar(128)","nullable":false},{"name":"revision_no","type":"integer","nullable":false},{"name":"signature_algorithm_code","type":"varchar(64)","nullable":false},{"name":"public_key_bytes","type":"bytea","nullable":false},{"name":"public_key_digest","type":"varchar(64)","nullable":false},{"name":"source_document_revision_id","type":"uuid","nullable":false},{"name":"bootstrap_authority_code","type":"varchar(128)","nullable":false},{"name":"approval_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"valid_from","type":"timestamptz","nullable":false},{"name":"valid_until","type":"timestamptz","nullable":false},{"name":"previous_key_revision_id","type":"uuid","nullable":true},{"name":"governance_execution_id","type":"uuid","nullable":true}]},"rule_publisher_key_control":{"modelPointer":"/tables/534","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"key_revision_id","type":"uuid","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"status","type":"varchar(16)","nullable":false},{"name":"current_resolution_id","type":"uuid","nullable":true}]},"contract_schema_revision":{"modelPointer":"/tables/264","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"schema_code","type":"varchar(200)","nullable":false},{"name":"schema_digest","type":"varchar(64)","nullable":false},{"name":"dialect","type":"varchar(64)","nullable":false},{"name":"schema_document","type":"jsonb","nullable":false},{"name":"publisher_manifest_digest","type":"varchar(64)","nullable":false},{"name":"validation_status","type":"varchar(32)","nullable":false},{"name":"published_at","type":"timestamptz","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false}]},"contract_command_revision":{"modelPointer":"/tables/265","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"command_code","type":"varchar(128)","nullable":false},{"name":"request_schema_id","type":"uuid","nullable":false},{"name":"response_schema_id","type":"uuid","nullable":false},{"name":"event_schema_id","type":"uuid","nullable":false},{"name":"manifest_digest","type":"varchar(64)","nullable":false},{"name":"request_digest","type":"varchar(64)","nullable":false},{"name":"status","type":"varchar(32)","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"transport_schema_id","type":"uuid","nullable":true},{"name":"execution_schema_id","type":"uuid","nullable":true}]},"product_algorithm_revision":{"modelPointer":"/tables/300","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"algorithm_code","type":"varchar(128)","nullable":false},{"name":"version","type":"varchar(64)","nullable":false},{"name":"input_schema_id","type":"uuid","nullable":false},{"name":"output_schema_id","type":"uuid","nullable":false},{"name":"implementation_digest","type":"varchar(64)","nullable":false},{"name":"manifest_digest","type":"varchar(64)","nullable":false},{"name":"status","type":"varchar(16)","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false}]},"draft_validation_checker_revision":{"modelPointer":"/tables/500","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"checker_code","type":"varchar(128)","nullable":false},{"name":"revision_code","type":"varchar(64)","nullable":false},{"name":"command_revision_id","type":"uuid","nullable":false},{"name":"algorithm_revision_id","type":"uuid","nullable":false},{"name":"parameter_schema_id","type":"uuid","nullable":false},{"name":"source_manifest_digest","type":"varchar(64)","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"state","type":"varchar(16)","nullable":false},{"name":"version","type":"bigint","nullable":false},{"name":"capture_schema_id","type":"uuid","nullable":false},{"name":"result_schema_id","type":"uuid","nullable":false},{"name":"comparison_schema_id","type":"uuid","nullable":true}]},"draft_conversion":{"modelPointer":"/tables/283","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_id","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":false},{"name":"command_revision_id","type":"uuid","nullable":false},{"name":"approval_binding_id","type":"uuid","nullable":false},{"name":"dependency_snapshot_id","type":"uuid","nullable":false},{"name":"formal_subject_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"converted_at","type":"timestamptz","nullable":false},{"name":"validation_report_id","type":"uuid","nullable":false},{"name":"validation_outcome","type":"varchar(16)","nullable":false},{"name":"materialization_claim_id","type":"uuid","nullable":false}]},"draft_materialization_claim":{"modelPointer":"/tables/517","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_id","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":false},{"name":"formal_subject_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"converted_at","type":"timestamptz","nullable":false},{"name":"conversion_kind","type":"varchar(16)","nullable":false},{"name":"ordinary_conversion_id","type":"uuid","nullable":true},{"name":"bundle_conversion_id","type":"uuid","nullable":true},{"name":"bundle_revision_id","type":"uuid","nullable":true},{"name":"bundle_member_id","type":"uuid","nullable":true}]},"draft_validation_report":{"modelPointer":"/tables/501","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_id","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":false},{"name":"command_revision_id","type":"uuid","nullable":false},{"name":"schema_revision_id","type":"uuid","nullable":false},{"name":"policy_revision_id","type":"uuid","nullable":false},{"name":"dependency_snapshot_id","type":"uuid","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"schema_manifest_digest","type":"varchar(64)","nullable":false},{"name":"input_digest","type":"varchar(64)","nullable":false},{"name":"outcome","type":"varchar(16)","nullable":false},{"name":"started_at","type":"timestamptz","nullable":false},{"name":"completed_at","type":"timestamptz","nullable":false},{"name":"expires_at","type":"timestamptz","nullable":false},{"name":"executor_actor_id","type":"uuid","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"source_command_revision_id","type":"uuid","nullable":false},{"name":"target_schema_revision_id","type":"uuid","nullable":false}]},"draft_dependency_snapshot":{"modelPointer":"/tables/280","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":false},{"name":"schema_manifest_digest","type":"varchar(64)","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"input_watermark","type":"varchar(64)","nullable":false},{"name":"status","type":"varchar(32)","nullable":false},{"name":"expires_at","type":"timestamptz","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false}]},"draft_dependency_snapshot_item":{"modelPointer":"/tables/281","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"snapshot_id","type":"uuid","nullable":false},{"name":"subject_id","type":"uuid","nullable":false},{"name":"subject_version","type":"bigint","nullable":false},{"name":"purpose","type":"varchar(128)","nullable":false},{"name":"source_digest","type":"varchar(64)","nullable":false}]},"draft_validation_dependency_set":{"modelPointer":"/tables/502","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"report_id","type":"uuid","nullable":false},{"name":"checker_revision_id","type":"uuid","nullable":false},{"name":"command_revision_id","type":"uuid","nullable":false},{"name":"parameter_schema_id","type":"uuid","nullable":false},{"name":"parameters","type":"jsonb","nullable":false},{"name":"parameter_digest","type":"varchar(64)","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"completeness","type":"varchar(16)","nullable":false},{"name":"not_applicable_policy_id","type":"uuid","nullable":true},{"name":"member_count","type":"bigint","nullable":true},{"name":"set_digest","type":"varchar(64)","nullable":true},{"name":"captured_at","type":"timestamptz","nullable":false}]},"draft_validation_dependency_member":{"modelPointer":"/tables/503","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"report_id","type":"uuid","nullable":false},{"name":"dependency_set_id","type":"uuid","nullable":false},{"name":"subject_id","type":"uuid","nullable":false},{"name":"source_schema_id","type":"uuid","nullable":false},{"name":"version_mode","type":"varchar(16)","nullable":false},{"name":"observed_version","type":"bigint","nullable":true},{"name":"observed_digest","type":"varchar(64)","nullable":true},{"name":"observed_at","type":"timestamptz","nullable":false}]},"validation_checker_capture":{"modelPointer":"/tables/521","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"report_kind","type":"varchar(16)","nullable":false},{"name":"draft_report_id","type":"uuid","nullable":true},{"name":"bundle_report_id","type":"uuid","nullable":true},{"name":"draft_dependency_set_id","type":"uuid","nullable":true},{"name":"bundle_dependency_set_id","type":"uuid","nullable":true},{"name":"checker_revision_id","type":"uuid","nullable":false},{"name":"capture_schema_id","type":"uuid","nullable":false},{"name":"comparison_schema_id","type":"uuid","nullable":true},{"name":"capture_state","type":"varchar(16)","nullable":false},{"name":"capture_body","type":"jsonb","nullable":false},{"name":"capture_digest","type":"varchar(64)","nullable":false},{"name":"comparison_digest","type":"varchar(64)","nullable":true},{"name":"codec_version","type":"varchar(64)","nullable":false},{"name":"byte_size","type":"bigint","nullable":false},{"name":"captured_at","type":"timestamptz","nullable":false}]},"validation_checker_outcome":{"modelPointer":"/tables/540","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"capture_id","type":"uuid","nullable":false},{"name":"checker_revision_id","type":"uuid","nullable":false},{"name":"report_kind","type":"varchar(16)","nullable":false},{"name":"draft_report_id","type":"uuid","nullable":true},{"name":"bundle_report_id","type":"uuid","nullable":true},{"name":"comparison_schema_id","type":"uuid","nullable":true},{"name":"result_schema_id","type":"uuid","nullable":false},{"name":"comparison_body","type":"jsonb","nullable":true},{"name":"comparison_digest","type":"varchar(64)","nullable":true},{"name":"result_body","type":"jsonb","nullable":false},{"name":"result_digest","type":"varchar(64)","nullable":false},{"name":"outcome","type":"varchar(16)","nullable":false},{"name":"started_at","type":"timestamptz","nullable":false},{"name":"completed_at","type":"timestamptz","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false}]},"approval_instance":{"modelPointer":"/tables/107","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"requester_id","type":"uuid","nullable":false},{"name":"workflow_code","type":"varchar(64)","nullable":false},{"name":"workflow_version","type":"integer","nullable":false},{"name":"status","type":"varchar(64)","nullable":false},{"name":"route_rule_revision_id","type":"uuid","nullable":true},{"name":"command_code","type":"varchar(128)","nullable":true},{"name":"payload_digest","type":"varchar(64)","nullable":true},{"name":"dependency_digest","type":"varchar(64)","nullable":true},{"name":"subject_id","type":"uuid","nullable":false}]},"approval_step":{"modelPointer":"/tables/108","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"instance_id","type":"uuid","nullable":false},{"name":"step_no","type":"integer","nullable":false},{"name":"assignee_id","type":"uuid","nullable":false},{"name":"decision","type":"varchar(64)","nullable":false},{"name":"decided_at","type":"timestamptz","nullable":true},{"name":"comment","type":"text","nullable":true},{"name":"subject_row_version","type":"bigint","nullable":false}]},"approval_command_binding":{"modelPointer":"/tables/282","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"approval_id","type":"uuid","nullable":false},{"name":"command_revision_id","type":"uuid","nullable":false},{"name":"draft_revision_id","type":"uuid","nullable":true},{"name":"dependency_snapshot_id","type":"uuid","nullable":true},{"name":"content_digest","type":"varchar(64)","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"starts_at","type":"timestamptz","nullable":false},{"name":"expires_at","type":"timestamptz","nullable":false},{"name":"state","type":"varchar(32)","nullable":false},{"name":"validation_report_id","type":"uuid","nullable":true},{"name":"validation_outcome","type":"varchar(16)","nullable":true},{"name":"lifecycle_version","type":"bigint","nullable":false}]},"command_receipt":{"modelPointer":"/tables/221","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"command_code","type":"varchar(128)","nullable":false},{"name":"idempotency_key","type":"varchar(128)","nullable":false},{"name":"payload_digest","type":"varchar(64)","nullable":false},{"name":"actor_id","type":"uuid","nullable":false},{"name":"outcome","type":"varchar(64)","nullable":false},{"name":"completed_at","type":"timestamptz","nullable":true}]},"command_receipt_fact":{"modelPointer":"/tables/242","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"receipt_id","type":"uuid","nullable":false},{"name":"subject_id","type":"uuid","nullable":false},{"name":"relation_kind","type":"varchar(32)","nullable":false},{"name":"revision_kind","type":"varchar(24)","nullable":false},{"name":"committed_version","type":"bigint","nullable":true},{"name":"committed_content_digest","type":"varchar(64)","nullable":true},{"name":"revision_schema_id","type":"uuid","nullable":true},{"name":"target_created_at","type":"timestamptz","nullable":true}]},"access_policy_revision":{"modelPointer":"/tables/188","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"version","type":"bigint","nullable":false},{"name":"status","type":"text","nullable":false},{"name":"code","type":"text","nullable":false},{"name":"subject_role_id","type":"uuid","nullable":true},{"name":"resource_kind","type":"text","nullable":false},{"name":"action_code","type":"text","nullable":false},{"name":"field_purpose","type":"text","nullable":false},{"name":"scope_schema","type":"jsonb","nullable":false},{"name":"valid_from","type":"timestamptz","nullable":false},{"name":"valid_to","type":"timestamptz","nullable":true},{"name":"body_schema_revision_id","type":"uuid","nullable":true},{"name":"body_document_revision_id","type":"uuid","nullable":true},{"name":"body_digest","type":"varchar(64)","nullable":true}]},"read_context_scope_snapshot":{"modelPointer":"/tables/270","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"created_by","type":"uuid","nullable":false},{"name":"actor_id","type":"uuid","nullable":false},{"name":"policy_revision_id","type":"uuid","nullable":false},{"name":"scope_digest","type":"varchar(64)","nullable":false},{"name":"authorization_epoch","type":"bigint","nullable":false},{"name":"purpose","type":"varchar(128)","nullable":false},{"name":"status","type":"varchar(32)","nullable":false},{"name":"lifecycle_version","type":"bigint","nullable":false},{"name":"authorization_vector_revision_id","type":"uuid","nullable":true},{"name":"authorization_vector_digest","type":"varchar(64)","nullable":true}]},"user_role":{"modelPointer":"/tables/8","columns":[{"name":"id","type":"uuid","nullable":false},{"name":"tenant_id","type":"uuid","nullable":false},{"name":"created_at","type":"timestamptz","nullable":false},{"name":"updated_at","type":"timestamptz","nullable":false},{"name":"row_version","type":"bigint","nullable":false},{"name":"user_id","type":"uuid","nullable":false},{"name":"role_id","type":"uuid","nullable":false},{"name":"site_id","type":"uuid","nullable":true},{"name":"site_scope_key","type":"text","nullable":false}]}}');
const layoutChanges = /* @__PURE__ */ JSON.parse('[{"table":"business_subject","currentOnly":["object_id"],"historicalOnly":["access_policy_revision_id","accounting_period_id","allocation_valuation_snapshot_id","approval_command_binding_id","approval_instance_id","approval_step_id","assignment_completion_projection_id","auxiliary_return_source_id","billing_acceptance_allocation_id","billing_acceptance_release_id","billing_acceptance_release_proof_id","billing_credit_release_capacity_id","billing_price_snapshot_id","billing_rounding_adjustment_id","billing_source_id","bom_component_resolution_id","bom_revision_id","business_correction_plan_id","business_impact_snapshot_id","business_impact_snapshot_item_id","business_partner_id","business_rule_binding_id","business_rule_definition_id","business_rule_revision_id","commercial_allowance_evidence_id","commercial_allowance_id","commercial_bill_id","commercial_bill_split_id","commodity_trade_id","correction_application_id","correction_payload_revision_id","correction_scope_id","credit_policy_revision_id","customer_quote_id","customer_quote_line_id","customer_quote_revision_id","data_exchange_batch_id","debt_valuation_evidence_id","debt_valuation_snapshot_id","delivery_direct_fulfillment_id","delivery_direct_scope_id","delivery_id","delivery_line_id","delivery_notice_fulfillment_id","delivery_notice_id","delivery_notice_line_id","delivery_pick_scope_balance_id","delivery_pick_scope_id","delivery_shipment_evidence_id","demand_request_id","department_id","document_revision_id","domain_draft_id","draft_validation_checker_revision_id","draft_validation_dependency_member_id","draft_validation_dependency_set_id","draft_validation_issue_id","draft_validation_report_id","employee_id","energy_meter_id","energy_meter_revision_id","energy_reading_id","engineering_bundle_control_id","engineering_change_plan_id","engineering_parameter_definition_id","engineering_parameter_definition_revision_id","engineering_parameter_value_id","equipment_id","expense_document_id","financial_document_id","financial_document_line_id","formula_revision_id","fund_plan_allocation_id","fund_plan_line_id","fund_plan_revision_id","fx_rate_evidence_id","fx_rate_revision_id","goods_receipt_id","goods_receipt_line_id","inspection_id","instrument_calibration_revision_id","inventory_balance_id","inventory_dimension_availability_resolution_id","inventory_dimension_availability_state_id","inventory_dimension_balance_id","inventory_dimension_classification_id","inventory_dimension_classified_flow_id","inventory_dimension_hold_transfer_id","inventory_dimension_native_resolution_id","inventory_dimension_reservation_id","inventory_dimension_reservation_resolution_id","inventory_dimension_scope_evidence_id","inventory_dimension_txn_allocation_id","inventory_reservation_id","inventory_txn_id","inventory_txn_line_id","item_id","journal_entry_id","journal_line_id","kb_article_id","kb_article_revision_id","labor_correction_cost_impact_id","labor_correction_payroll_impact_id","labor_entry_id","labor_entry_resolution_id","labor_entry_state_id","legal_entity_id","location_id","lot_genealogy_id","maintenance_order_id","master_retirement_request_id","material_classified_use_event_id","material_consumption_id","material_custody_event_id","material_dimension_group_id","material_lot_id","material_native_use_event_id","material_return_source_id","material_use_cost_reallocation_id","measurement_instrument_id","mold_acceptance_id","mold_custody_event_id","mold_id","mold_maintenance_id","nonconformance_id","operation_completion_projection_id","operation_output_plan_line_id","operation_output_plan_revision_id","operation_type_id","operator_qualification_id","order_change_application_id","order_change_application_line_id","order_change_evidence_id","order_change_line_id","order_change_request_id","order_commercial_terms_revision_id","order_commitment_id","partner_address_revision_id","payment_id","payment_valuation_evidence_id","payment_valuation_snapshot_id","payroll_adjustment_id","payroll_line_id","payroll_run_id","period_close_run_id","period_close_scope_binding_id","period_command_scope_requirement_id","period_precheck_blocker_id","period_precheck_run_id","period_precheck_subject_id","period_reopen_command_id","period_reopen_grant_id","period_reopen_report_definition_id","period_reopen_resolution_id","period_reopen_subject_id","period_reopen_use_id","period_scope_state_id","period_write_fence_use_id","process_commercial_price_id","process_commercial_price_revision_id","process_price_piece_surcharge_id","process_price_sync_id","process_price_sync_item_id","product_spec_id","product_spec_revision_id","production_order_id","production_report_exception_id","production_report_id","production_report_line_id","production_resource_id","purchase_commercial_revision_id","purchase_order_id","purchase_order_line_id","purchase_request_id","purchase_return_id","purchase_return_line_id","quality_case_id","quality_characteristic_id","quality_characteristic_revision_id","quality_criterion_resolution_id","quality_disposition_decision_id","quality_evidence_policy_revision_id","quality_input_evidence_revision_id","quality_observation_id","quality_plan_item_criterion_source_id","quality_plan_item_id","quality_plan_revision_id","quality_plan_set_member_id","quality_plan_set_revision_id","quality_release_dimension_allocation_id","quality_release_id","quality_release_reversal_id","quality_result_decision_id","quality_result_set_revision_id","quality_sampling_method_revision_id","quality_set_decision_id","quantity_conversion_result_id","quote_acceptance_billing_capacity_id","quote_acceptance_capacity_id","quote_acceptance_price_snapshot_id","quote_acceptance_reversal_id","quote_acceptance_reversal_proof_id","quote_customer_condition_id","quote_lifecycle_event_id","quote_line_identity_id","quote_market_source_id","quote_order_acceptance_id","quote_price_component_id","quote_process_scope_id","quote_reprice_batch_id","quote_reprice_batch_item_id","quote_reprice_group_id","quote_reprice_instruction_id","quote_reprice_market_input_id","quote_revision_scope_state_id","receipt_commercial_evidence_id","receipt_commercial_revision_id","receipt_confirmation_evidence_id","receipt_confirmation_id","receipt_source_binding_id","receipt_source_evidence_id","report_birth_capture_id","report_completion_component_id","report_completion_reversal_id","report_control_state_id","report_execution_binding_id","report_execution_context_id","report_labor_correction_id","report_labor_state_id","report_output_allocation_id","report_output_profile_id","report_physical_correction_event_id","report_source_event_link_id","resource_actual_observation_id","resource_actual_state_id","resource_booking_id","resource_booking_resolution_id","resource_calendar_interval_id","resource_calendar_interval_source_id","resource_calendar_revision_id","resource_capability_revision_id","resource_capacity_pool_id","resource_capacity_revision_id","resource_constraint_impact_id","resource_execution_end_id","resource_execution_id","resource_execution_phase_end_id","resource_execution_phase_id","resource_hold_phase_booking_id","resource_hold_phase_fact_id","resource_live_hold_booking_id","resource_live_hold_id","resource_live_hold_resolution_id","resource_observation_hold_detail_id","resource_operator_qualification_snapshot_id","resource_team_member_id","resource_team_member_resolution_id","return_authorization_evidence_id","return_authorization_id","return_authorization_line_id","return_disposition_application_id","return_fulfillment_evidence_id","return_fulfillment_id","role_id","route_parameter_profile_revision_id","rule_capability_profile_control_id","rule_capability_profile_revision_id","rule_definition_profile_adoption_id","rule_profile_required_case_id","rule_profile_status_resolution_id","rule_publisher_key_control_id","rule_publisher_key_revision_id","rule_scenario_case_id","rule_scenario_suite_revision_id","rule_trust_governance_execution_id","sales_order_action_id","sales_order_action_line_id","sales_order_id","sales_order_line_id","sales_return_id","sales_return_line_id","schedule_action_assignment_id","schedule_action_snapshot_id","schedule_assignment_id","schedule_assignment_material_id","schedule_assignment_resource_id","schedule_booking_disposition_id","schedule_candidate_assignment_id","schedule_candidate_material_id","schedule_candidate_resource_id","schedule_change_allocation_id","schedule_change_id","schedule_closure_capacity_id","schedule_closure_id","schedule_closure_item_id","schedule_input_material_id","schedule_input_predicate_id","schedule_input_reopen_id","schedule_input_resource_capability_id","schedule_input_resource_id","schedule_input_snapshot_id","schedule_input_source_id","schedule_input_task_id","schedule_material_disposition_id","schedule_release_id","schedule_release_item_id","schedule_remaining_balance_id","schedule_reopen_capacity_id","schedule_reopen_consumption_id","schedule_reopen_id","schedule_reopen_line_id","schedule_revision_id","schedule_simulation_blocker_id","schedule_simulation_id","schedule_simulation_score_id","schedule_start_condition_id","settlement_allocation_id","settlement_allocation_reversal_id","shared_labor_allocation_id","shared_labor_group_id","shared_labor_state_id","site_id","source_binding_scope_id","source_device_binding_id","source_device_identity_id","source_event_capture_id","source_event_consumption_id","source_event_identity_id","source_identity_verification_id","stock_count_adjustment_id","stock_count_dimension_adjustment_id","stock_count_dimension_cutoff_id","stock_count_dimension_observation_id","stock_count_id","stock_count_line_id","stock_count_observation_evidence_id","stock_count_observation_id","stock_count_review_id","stock_count_revision_id","stock_count_scope_location_id","stock_count_source_capture_id","subcontract_aux_material_id","subcontract_dispatch_line_id","subcontract_order_id","subcontract_receipt_id","subcontract_source_allocation_id","tax_credit_allocation_id","tax_debt_allocation_id","tax_document_evidence_id","tax_document_id","tax_document_line_id","tax_void_evidence_id","tax_void_record_id","terminal_identity_id","uom_id","user_account_id","user_role_id","warehouse_id","work_operation_id"]},{"table":"quality_sampling_method_revision","currentOnly":["formal_subject_kind"],"historicalOnly":[]},{"table":"business_rule_revision","currentOnly":["simulation_adoption_id"],"historicalOnly":[]},{"table":"business_rule_definition","currentOnly":["current_simulation_adoption_id"],"historicalOnly":[]},{"table":"rule_definition_profile_adoption","currentOnly":["formal_subject_kind"],"historicalOnly":[]},{"table":"contract_command_revision","currentOnly":["execution_schema_id","transport_schema_id"],"historicalOnly":[]},{"table":"access_policy_revision","currentOnly":["body_digest","body_document_revision_id","body_schema_revision_id"],"historicalOnly":[]},{"table":"read_context_scope_snapshot","currentOnly":["authorization_vector_digest","authorization_vector_revision_id"],"historicalOnly":[]},{"table":"user_role","currentOnly":["site_scope_key"],"historicalOnly":[]}]');
const boundary = "current source codec only; historical schema by original ID; no schema issuance/checker approval/runtime authorization";
const catalog = {
  profile,
  model,
  historicalCapture,
  selectionRule,
  tableCount,
  columnCount,
  tables,
  layoutChanges,
  boundary
};
function freeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
freeze(catalog);
const need$2 = (ok, message) => {
  if (!ok) throw Error(message);
}, own = (x) => x !== null && typeof x === "object" && !Array.isArray(x), uuid = (x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
function unicode(text) {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    count++;
    const c = text.charCodeAt(i);
    if (c >= 55296 && c <= 56319) {
      const n = text.charCodeAt(++i);
      need$2(n >= 56320 && n <= 57343, "JSON存在孤立高代理字符");
    } else need$2(c < 56320 || c > 57343, "JSON存在孤立低代理字符");
  }
  return count;
}
function decimalKey(token) {
  var _a;
  let s = token.toLowerCase(), negative = s[0] === "-";
  if (negative) s = s.slice(1);
  let [value, exponent = "0"] = s.split("e");
  const [whole, part = ""] = value.split(".");
  let digits = (whole + part).replace(/^0+/, "");
  if (!digits) return "0";
  let exp = BigInt(exponent) - BigInt(part.length);
  const trailing = ((_a = /0+$/.exec(digits)) == null ? void 0 : _a[0].length) || 0;
  if (trailing) {
    digits = digits.slice(0, -trailing);
    exp += BigInt(trailing);
  }
  return (negative ? "-" : "") + digits + "e" + exp;
}
function parseSamplingSourceJson(text, { maxBytes = 8388608, maxDepth = 64 } = {}) {
  need$2(typeof text === "string", "serializedJson须保原字符串");
  need$2(Number.isSafeInteger(maxBytes) && maxBytes > 0 && maxBytes <= 8388608 && Number.isSafeInteger(maxDepth) && maxDepth > 0 && maxDepth <= 256, "JSON预算不合法");
  need$2(unicode(text) <= 2097152, "serializedJson超过2097152个码点");
  need$2(new TextEncoder().encode(text).length <= maxBytes, "serializedJson超过字节预算");
  let i = 0;
  const ws = () => {
    while (/[\x20\x09\x0a\x0d]/.test(text[i] || "!")) i++;
  };
  function string() {
    need$2(text[i] === '"', "JSON字符串起点不符");
    const start = i++;
    let escaped = false;
    while (i < text.length) {
      const c = text.charCodeAt(i);
      need$2(c >= 32, "JSON字符串含未转义控制字符");
      if (!escaped && text[i] === '"') {
        i++;
        const out2 = JSON.parse(text.slice(start, i));
        unicode(out2);
        return out2;
      }
      if (!escaped && text[i] === "\\") escaped = true;
      else escaped = false;
      i++;
    }
    throw Error("JSON字符串未闭合");
  }
  function value(depth) {
    need$2(depth <= maxDepth, "JSON超过嵌套预算");
    ws();
    const c = text[i];
    if (c === '"') return string();
    if (c === "{") {
      i++;
      const out2 = {}, seen = /* @__PURE__ */ new Set();
      ws();
      if (text[i] === "}") {
        i++;
        return out2;
      }
      while (true) {
        ws();
        const key = string();
        need$2(!seen.has(key), "JSON存在重复键：" + key);
        seen.add(key);
        ws();
        need$2(text[i++] === ":", "JSON缺冒号");
        const v = value(depth + 1);
        Object.defineProperty(out2, key, { value: v, enumerable: true, writable: true, configurable: true });
        ws();
        const end = text[i++];
        if (end === "}") return out2;
        need$2(end === ",", "JSON对象分隔符不符");
      }
    }
    if (c === "[") {
      i++;
      const out2 = [];
      ws();
      if (text[i] === "]") {
        i++;
        return out2;
      }
      while (true) {
        out2.push(value(depth + 1));
        ws();
        const end = text[i++];
        if (end === "]") return out2;
        need$2(end === ",", "JSON数组分隔符不符");
      }
    }
    for (const [word, v] of [["true", true], ["false", false], ["null", null]]) if (text.slice(i, i + word.length) === word) {
      i += word.length;
      return v;
    }
    const m = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(i));
    need$2(m, "JSON值不是合法标量");
    i += m[0].length;
    const n = Number(m[0]);
    need$2(Number.isFinite(n) && (!Number.isInteger(n) || Number.isSafeInteger(n)), "JSON数值越界或会丢失整数精度，应使用原契约字符串");
    need$2(decimalKey(m[0]) === decimalKey(JSON.stringify(n)), "JSON数值会发生隐式舍入");
    return n;
  }
  const out = value(0);
  ws();
  need$2(i === text.length, "JSON存在尾随内容");
  return out;
}
const samplingMethodSqlJsonNull161 = Object.freeze({ profile: "quality.sql-jsonb-null-literal.local.1" });
const samplingMethodJsonValue161 = (value) => value === samplingMethodSqlJsonNull161 ? null : value;
function jsonValue(value, active = /* @__PURE__ */ new Set(), depth = 0) {
  need$2(depth <= 256, "JSON值超过编码嵌套预算");
  if (value === null || typeof value === "boolean") return;
  if (typeof value === "string") {
    unicode(value);
    return;
  }
  if (typeof value === "number") {
    need$2(Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value)), "JSON编码不接受NaN/Infinity或不精确整数");
    return;
  }
  need$2(value && typeof value === "object" && !active.has(value), "JSON编码不接受非JSON值或循环");
  const proto = Object.getPrototypeOf(value);
  need$2(Array.isArray(value) ? proto === Array.prototype : proto === Object.prototype || proto === null, "JSON编码不接受类实例/非JSON原型");
  active.add(value);
  const ds = Object.getOwnPropertyDescriptors(value), keys = Reflect.ownKeys(ds);
  if (Array.isArray(value)) {
    need$2(keys.length === value.length + 1 && keys.every((k) => k === "length" || typeof k === "string" && /^(?:0|[1-9][0-9]*)$/.test(k)), "JSON数组不可稀疏或带附加字段");
    for (let i = 0; i < value.length; i++) {
      const d = ds[i];
      need$2(d && Object.hasOwn(d, "value") && d.enumerable, "JSON数组不可含getter或空洞");
      jsonValue(d.value, active, depth + 1);
    }
  } else for (const key of keys) {
    const d = ds[key];
    need$2(typeof key === "string" && Object.hasOwn(d, "value") && d.enumerable, "JSON对象不可含symbol/getter/隐藏字段");
    unicode(key);
    jsonValue(d.value, active, depth + 1);
  }
  active.delete(value);
}
function base64(text) {
  need$2(typeof text === "string" && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text), "bytea不是完整规范base64");
  need$2(btoa(atob(text)) === text, "bytea含非规范填充位");
  return text;
}
function timestamp(value, encode) {
  need$2(typeof value === "string", "timestamptz须保字符串");
  if (encode && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) value = value.slice(0, -1) + "000Z";
  need$2(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.test(value) && isOffsetDateTime(value), "来源时间须为合法六位微秒UTC，不截断或猜时区");
  return value;
}
function scalar(column, value, encode, options) {
  if (value === null) {
    need$2(column.nullable, column.name + "不可空");
    return null;
  }
  const t = column.type;
  if (t === "jsonb") {
    if (encode && value === samplingMethodSqlJsonNull161) return "null";
    if (encode) jsonValue(value);
    const wire = encode ? engineeringCanonical(value) : value;
    const parsed = parseSamplingSourceJson(wire, options);
    return encode ? wire : parsed === null ? samplingMethodSqlJsonNull161 : parsed;
  }
  if (t === "uuid") {
    need$2(uuid(value), column.name + "须UUID");
    return value;
  }
  if (t === "bigint") {
    need$2(typeof value === "string" && /^-?(?:0|[1-9][0-9]*)$/.test(value) && BigInt(value) >= -9223372036854775808n && BigInt(value) <= 9223372036854775807n, column.name + "须SQL signed64原字符串");
    return value;
  }
  if (t === "integer") {
    need$2(Number.isSafeInteger(value) && value >= -2147483648 && value <= 2147483647, column.name + "须int32");
    return value;
  }
  if (t === "boolean") {
    need$2(typeof value === "boolean", column.name + "须真实boolean");
    return value;
  }
  if (t === "timestamptz") return timestamp(value, encode);
  if (t === "date") {
    need$2(isCalendarDate(value), column.name + "不是有效日期");
    return value;
  }
  if (t === "bytea") return base64(value);
  if (t === "text" || /^varchar\(\d+\)$/.test(t)) {
    need$2(typeof value === "string", column.name + "须原字符串");
    unicode(value);
    if (t !== "text") need$2([...value].length <= Number(t.match(/\d+/)[0]), column.name + "超过SQL码点长度");
    return value;
  }
  throw Error("未实现的真实SQL类型：" + t);
}
function row(table, value, encode, options) {
  var _a;
  const columns = (_a = catalog.tables[table]) == null ? void 0 : _a.columns;
  need$2(columns && own(value), "未知来源表或非完整来源行");
  need$2(Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null, "来源行不可用类实例");
  const descriptors = Object.getOwnPropertyDescriptors(value);
  need$2(Reflect.ownKeys(descriptors).every((k) => typeof k === "string" && descriptors[k].enumerable && Object.hasOwn(descriptors[k], "value")), "来源行不可含getter/symbol/隐藏字段");
  need$2(Object.keys(value).length === columns.length && columns.every((c) => Object.hasOwn(value, c.name)), "当前161来源须完整列，不补NULL或删新增列");
  const out = {};
  for (const c of columns) out[c.name] = scalar(c, value[c.name], encode, options);
  return out;
}
const encodeSamplingMethodSourceRow161 = (table, value, options) => row(table, value, true, options);
const decodeSamplingMethodSourceRow161 = (table, value, options) => row(table, value, false, options);
function decodeSamplingMethodSourceSet161(table, rows, { maxRows = 1e5, maxBytes = 33554432, maxDepth = 64 } = {}) {
  need$2(Array.isArray(rows) && Number.isSafeInteger(maxRows) && maxRows >= 0 && maxRows <= 1e5 && rows.length <= maxRows, "来源行数预算不满足");
  need$2(Object.getPrototypeOf(rows) === Array.prototype && Object.keys(rows).length === rows.length && Array.from({ length: rows.length }, (_, i) => {
    const d = Object.getOwnPropertyDescriptor(rows, String(i));
    return d && d.enumerable && Object.hasOwn(d, "value");
  }).every(Boolean), "来源集合不可稀疏或含getter/附加字段");
  need$2(Number.isSafeInteger(maxBytes) && maxBytes > 0 && maxBytes <= 33554432, "来源字节预算不合法");
  const byteSize = new TextEncoder().encode(engineeringCanonical(rows)).length;
  need$2(byteSize <= maxBytes, "来源集合超过字节预算");
  const ids = /* @__PURE__ */ new Set(), decoded = rows.map((x) => {
    const result = decodeSamplingMethodSourceRow161(table, x, { maxBytes: Math.min(8388608, maxBytes), maxDepth });
    need$2(!ids.has(result.id), "同来源集合有重复原行身份");
    ids.add(result.id);
    return result;
  });
  return { profile: catalog.profile, table, rows: decoded, observedRowCount: rows.length, byteSize, wireDigest: engineeringDigest(rows), sourceCompletenessAsserted: false, checkerPassed: false };
}
Object.freeze({ profile: catalog.profile, model: catalog.model, tableCount: catalog.tableCount, columnCount: catalog.columnCount, changedTableCount: catalog.layoutChanges.length, historicalRoleRewritten: false });
const roles = Object.freeze({
  domain_draft_revision: [["payload", "schema_revision_id", "content_digest"]],
  domain_draft_line: [["line_payload", "schema_revision_id", "line_digest"]],
  draft_validation_dependency_set: [["parameters", "parameter_schema_id", "parameter_digest"]],
  validation_checker_capture: [["capture_body", "capture_schema_id", "capture_digest"]],
  validation_checker_outcome: [["comparison_body", "comparison_schema_id", "comparison_digest"], ["result_body", "result_schema_id", "result_digest"]],
  rule_resolution_binding_transition: [["scope_source_body", "scope_source_schema_id", null]]
});
const need$1 = (value, message) => {
  if (!value) throw Error(message);
};
function validateSamplingMethodJsonRoles161({ table, wireRows, schemaWireRows, limits = {} }) {
  need$1(Object.hasOwn(roles, table), "该来源没有明确的原Schema角色映射");
  const source2 = decodeSamplingMethodSourceSet161(table, wireRows, limits), registry = decodeSamplingMethodSourceSet161("contract_schema_revision", schemaWireRows, limits);
  const byId = new Map(registry.rows.map((row2) => [row2.id, row2])), checks = [], compiled = /* @__PURE__ */ new Map();
  function validator(schemaId, tenantId) {
    const key = tenantId + ":" + schemaId;
    if (compiled.has(key)) return compiled.get(key);
    const root = byId.get(schemaId);
    need$1(root && root.tenant_id === tenantId, "原Schema身份缺失或跨租户");
    const ajv2 = new Ajv({ strict: false, allErrors: true, coerceTypes: false, useDefaults: false, removeAdditional: false });
    addFormats(ajv2);
    const uris = /* @__PURE__ */ new Map(), rootDocument = samplingMethodJsonValue161(root.schema_document);
    for (const row2 of registry.rows.filter((row3) => row3.tenant_id === tenantId)) {
      need$1(row2.validation_status === "validated" && row2.published_at !== null, "原Schema尚未验证或发布");
      need$1(row2.dialect === "json-schema-2020-12", "原Schema方言不支持");
      const doc = samplingMethodJsonValue161(row2.schema_document);
      need$1(doc !== null && (typeof doc === "object" || typeof doc === "boolean"), "原Schema文档无效");
      need$1(engineeringDigest(doc) === row2.schema_digest, "原Schema原文摘要不符");
      need$1(ajv2.validateSchema(doc), "原Schema不符合2020-12元Schema");
      if (doc == null ? void 0 : doc.$id) {
        if (doc.$id === (rootDocument == null ? void 0 : rootDocument.$id) && row2.id !== root.id) continue;
        const previous = uris.get(doc.$id);
        need$1(!previous || engineeringCanonical(previous) === engineeringCanonical(doc), "同URI存在冲突原Schema");
        if (!previous) uris.set(doc.$id, doc);
      }
    }
    for (const [uri2, doc] of uris) ajv2.addSchema(doc, uri2);
    const document = samplingMethodJsonValue161(root.schema_document), check = (document == null ? void 0 : document.$id) ? ajv2.getSchema(document.$id) : ajv2.compile(document);
    need$1(check, "原Schema闭包未能编译");
    compiled.set(key, check);
    return check;
  }
  for (const row2 of source2.rows) for (const [field, schemaField, digestField] of roles[table]) {
    const value = samplingMethodJsonValue161(row2[field]);
    if (row2[field] === null) {
      need$1(row2[schemaField] === null, "存在原Schema但缺JSON正文");
      continue;
    }
    need$1(row2[schemaField] !== null, "JSON正文缺原Schema身份");
    const check = validator(row2[schemaField], row2.tenant_id);
    need$1(check(value), field + "不符合原Schema：" + JSON.stringify(check.errors));
    if (digestField) need$1(engineeringDigest(value) === row2[digestField], field + "原文摘要不符");
    checks.push({ rowId: row2.id, field, schemaRevisionId: row2[schemaField], contentDigest: engineeringDigest(value) });
  }
  return { profile: "quality.method-json-original-roles.current161.local.1", table, observedRowCount: source2.observedRowCount, checks, wireDigest: source2.wireDigest, registryWireDigest: registry.wireDigest, contentValidated: true, sourceCompletenessAsserted: false, authorizationEstablished: false, checkerPassed: false, publicationCreated: false };
}
const need = (value, message) => {
  if (!value) throw Error(message);
};
function samplingMethodDraftReadFingerprint161(state) {
  var _a, _b;
  if (!(state == null ? void 0 : state.head) || state.pending || !state.registry) return null;
  return engineeringDigest({ head: state.head, schemas: state.registry.schemas, bodyId: (_a = state.registry.body) == null ? void 0 : _a.id, lineId: (_b = state.registry.line) == null ? void 0 : _b.id });
}
function checkSavedSamplingMethodDraft161(state) {
  const fingerprint = samplingMethodDraftReadFingerprint161(state);
  need(fingerprint, "须先取得当前已保存的方法草稿，待核保存结果不可代当前稿");
  const { draft, revision, instrumentSources: lines } = state.head, { registry } = state;
  const schemaWireRows = registry.schemas.map((row2) => encodeSamplingMethodSourceRow161("contract_schema_revision", row2));
  const draftWire = encodeSamplingMethodSourceRow161("domain_draft", draft);
  need(draftWire.state === "draft" && draftWire.draft_kind === "quality_sampling_method_revision", "当前不是方法编制草稿");
  need(draft.current_revision_id === revision.id && revision.draft_id === draft.id && draft.tenant_id === revision.tenant_id, "当前草稿与正文版本不一致");
  need(revision.schema_revision_id === registry.body.id, "方法正文没有沿本任务登记的原格式");
  const bodyCheck = validateSamplingMethodJsonRoles161({ table: "domain_draft_revision", wireRows: [encodeSamplingMethodSourceRow161("domain_draft_revision", revision)], schemaWireRows });
  need(Array.isArray(lines) && lines.length === revision.payload.instruments.length, "许可器具正文与保存行数量不一致");
  const keys = /* @__PURE__ */ new Set(), instrumentIds = /* @__PURE__ */ new Set(), orders = /* @__PURE__ */ new Set();
  for (const line of lines) {
    need(line.tenant_id === draft.tenant_id && line.draft_revision_id === revision.id && line.schema_revision_id === registry.line.id && line.line_kind === "flat" && line.parent_line_id === null && line.parent_line_kind === null, "许可器具保存行不属于本稿或原格式");
    const item = revision.payload.instruments.find((item2) => item2.clientLineKey === line.client_line_key);
    need(item && item.instrumentId === line.line_payload.instrumentId && item.sortNo === line.line_payload.sortNo, "许可器具保存行与完整正文不一致");
    need(!keys.has(line.client_line_key) && !instrumentIds.has(item.instrumentId) && !orders.has(item.sortNo), "许可器具行键、器具或顺序重复");
    keys.add(line.client_line_key);
    instrumentIds.add(item.instrumentId);
    orders.add(item.sortNo);
  }
  const lineCheck = validateSamplingMethodJsonRoles161({ table: "domain_draft_line", wireRows: lines.map((row2) => encodeSamplingMethodSourceRow161("domain_draft_line", row2)), schemaWireRows });
  return { profile: "quality.method-saved-draft-content-check.current161.local.1", fingerprint, draftId: draft.id, draftVersion: draft.version, revisionId: revision.id, methodName: revision.payload.methodName, instrumentCount: lines.length, checkedSchemas: [...bodyCheck.checks, ...lineCheck.checks], contentValidated: true, sourceCompletenessAsserted: false, authorizationEstablished: false, checkerPassed: false, approvalCreated: false, publicationCreated: false };
}
function readMethodStandardVisualSource(handoff) {
  var _a, _b, _c, _d, _e, _f, _g;
  if ((handoff == null ? void 0 : handoff.profile) === "quality.method-standard.example.1") {
    const value = readMethodStandardVisualExample(handoff.exampleReader);
    if (!value) throw Error("本独立样例会话不可达，不能从归档复生");
    return value;
  }
  if (!(handoff == null ? void 0 : handoff.task) || !((_a = handoff.method) == null ? void 0 : _a.simulation)) throw Error("尚未收到本次合成固定方法");
  const state = readLocalEngineeringExactMethodDraft(handoff.task), check = checkSavedSamplingMethodDraft161(state);
  if (check.fingerprint !== handoff.method.sourceFingerprint) throw Error("原方法草稿已经变化，请保留标准并重核方法来源");
  const original = readLocalEngineeringMethodTask(handoff.task);
  if (!(original == null ? void 0 : original.readAllowed)) throw Error("当前方法与原计量资料读取受限");
  const unitLabel = (_d = (_c = (_b = original.definitions) == null ? void 0 : _b.measure) == null ? void 0 : _c.body) == null ? void 0 : _d.label, characteristicLabel = (_g = (_f = (_e = original.definitions) == null ? void 0 : _e.characteristic) == null ? void 0 : _f.body) == null ? void 0 : _g.label;
  if (!unitLabel || !characteristicLabel || !original.units.measure || !original.characteristic) throw Error("计量单位或检验特性原件未齐");
  return { method: handoff.method, fingerprint: check.fingerprint, unitLabel, characteristicLabel, parentSource: { origin: original.origin, characteristic: original.characteristic, unit: original.units.measure, methodSourceRevisionId: state.head.revision.id } };
}
exports.createMethodStandardVisualExample = createMethodStandardVisualExample;
exports.readMethodStandardVisualExample = readMethodStandardVisualExample;
exports.readMethodStandardVisualSource = readMethodStandardVisualSource;
