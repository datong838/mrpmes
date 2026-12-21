# M1 子方案问题核查与规避清单

> 评审对象：`M1-前端落地子方案.md`（09:24 起草）+ `落地方案评估与里程碑.md` 第一部分
> 评审时间：2026-11-29 ｜ 结论：**可以跑，但有 5 个必炸点 + 4 个隐性口径风险，按下面改完再动手，预计能省掉 1~2 轮返工**
> 证据说明：**我没有仓库读权限**，凡涉及你项目内部事实的（ws 的 vitest 配置、tsconfig 内容、verify_all 实现）一律标为〔待自查〕，并给出查法；工具/框架行为类结论已外部核实并标注来源。

---

## 零、一句话总判

方案的技术判断（依赖面窄、可逆、0 token）站得住，**五步顺序也对**。问题集中在三处：

1. **验收判据有洞**——`tsc 0 错 + vitest 全绿 + verify_all PASS` 三条全过，仍可能留下"382 页在真项目里根本没被真正编译/真正执行"的假绿；
2. **步骤内部漏了一个不可见动作**——搬进 pnpm workspace 而不建立包链接，`shared/api-client` 的引用会从"看起来能过"变成运行时才炸；
3. **把 M4 的雷往后再推了一层**——M1 落地的是"对 ws 契约写的前端"，一旦落地就具备"能跑起来"的错觉，M2/M3 极易被当成已验证基线。

另外有两条**明牌自相矛盾**，开跑前必须先纠正文档，否则执行到那一步会卡住并现场决策（这正是要避免的）。

---

## 一、必炸点（不修就会返工）

### 必炸 1 · vitest 的 `include` 写了两个 glob，但漏了 `.tsx` 之外的变体——且这条"经验"本身是半错的

方案步 4：`include: ['src/**/*.test.ts', 'src/**/*.test.tsx']`。

- 核实：vitest 1.x/2.x 的**默认 include 是 `['**/*.{test,spec}.?(c|m)[jt]s?(x)']`**，本身就同时覆盖 `.ts/.tsx/.js/.jsx/.mjs/.cjs`，且默认从 `process.cwd()` 递归全子目录搜索[citation:3][citation:4]。
- 含义一：你手写的两条 glob **比默认值还窄**——漏了 `.spec.ts/.spec.tsx`、`.jsx`、`.mjs`。如果 ws 里有任何一个 `*.spec.tsx`，落地后它会**静默消失**（不是报错，是不跑）。
- 含义二：方案里记的那条教训"漏 .tsx 曾让 6 个组件测试从未执行过"，真实根因大概率**不是漏写 .tsx**，而是当时配了 include 覆盖了默认行为、或 `environment`/`exclude` 把文件滤掉了。按现在的写法修，只修好了 6 个里的 4 个。

**规避**：步 4 **不要写 include**，直接用默认；或者写全 `['src/**/*.{test,spec}.?(c|m)[jt]s?(x)']`。并加一条硬对账：

```bash
# 落地前在 ws 侧、落地后在 mrpmes 侧各跑一次，两个数字必须相等
find ws/client/renderer/src -type f \( -name '*.test.*' -o -name '*.spec.*' \) | wc -l
find mrpmes/client/renderer/src -type f \( -name '*.test.*' -o -name '*.spec.*' \) | wc -l
```

再在 vitest 里加 `--reporter=json` 拿 `numTotalTestFiles`，与文件数对账。**只信"跑了多少文件"这个数，不信"全绿"这两个字。**

---

### 必炸 2 · `environment: node` 这个推断只被"全绿"验证过，而全绿可能来自"组件测试没跑"

方案的核心推断是"ws 未设 environment=jsdom ⇒ 全部测试在 node 下跑绿"。逻辑链有个缺口：

- 核实：Vitest **默认环境就是 `node`**，且 jsdom **不随 vitest 捆绑**，必须单独安装，否则 `document is not defined`[citation:5][citation:9]。
- 所以"没设 jsdom"只能推出"ws 里没有任何测试用到 `document`/`window`"，**或者**"用到了但从来没被执行"（与必炸 1 是同一个洞的两面）。
- 方案自己写了组件测试用 `renderToStaticMarkup`——这条能自洽，但它是**推断**，不是实测〔待自查〕。

**规避**（10 分钟，把推断升级成实测）：

```bash
# 在 ws/client 下
grep -rln "document\.\|window\.\|@vitest-environment jsdom\|jsdom" renderer/src --include=*.test.* --include=*.test.tsx | head
ls node_modules | grep -x jsdom        # jsdom 到底装没装
grep -rn "environment" vitest.config.* 2>/dev/null
```

- 若 `jsdom` 根本不在 node_modules 且无 `document.` 引用 ⇒ 推断成立，步 4 的 node 环境放心写；
- 若 grep 命中 ⇒ **必须**在 `devDependencies` 里显式加 `jsdom`（版本与 ws 锁文件一致），并保留 `// @vitest-environment jsdom` 单文件逃生口。方案风险表第 1 条只写了"照搬配置"，没写"装包"——这是真正的坑：照搬一个不存在的依赖，报错会指向你的代码而不是配置。

---

### 必炸 3 · 只把 `renderer` 声明成 workspace 包，`shared/api-client` 与 `packages/api-client` 会变成"幽灵依赖"

步 2 写的是"packages 增加 renderer、shared/api-client、packages/api-client"，但只给 `renderer` 新建了 `package.json`。这两件事是冲突的：

- 核实：pnpm 先用 glob 找目录，**再逐个检查有没有 `package.json`，只有有的才算 workspace 包**[citation:11]；匹配到 glob 却没有 `package.json` 的目录属于非法状态，工具链会直接报 `WORKSPACE_MISSING_PACKAGE_JSON`[citation:10]。
- 后果分两种，都难查：
  - 若 glob 写 `shared/*`：pnpm 在 install 阶段就报错或忽略该目录；
  - 若 glob 精确列到 `shared/api-client` 而它无 `package.json`：不被链接，`renderer` 里 `import ... from '../shared/api-client/index.js'` 靠**相对路径**仍能解析（tsc 过、vitest 过），但一旦 `packages/api-client` 再导出层走**包名**引用，就会去 npm registry 找这个不存在的包，报 `ERR_PNPM_*` 或装个同名野包[citation:18]。
- 这正是方案风险表第 2 条"相对路径跨包后断"的真实形态，只是方案把概率估成"低"、把对策写成"目录同级就没事"——**同级只解决相对路径，解决不了包解析**。

**规避**：三个目录**都要有 `package.json`**，且名字与 ws 里完全一致〔待自查 ws 里它们原本的 name 字段〕；`renderer/package.json` 用 `workspace:*` 显式声明对它们的依赖[citation:16]：

```json
"dependencies": {
  "react": "18.3.1",
  "react-dom": "18.3.1",
  "@mrpmes/api-client": "workspace:*"
}
```

**验收加一条**（比 `pnpm install` 成功更硬）：

```bash
ls -la mrpmes/client/renderer/node_modules/@mrpmes/   # 必须是软链，指向 ../../../shared/api-client
pnpm list --depth 1   # 三个包都在列表里
```

软链存在 = 真的连上了；只有 `pnpm install` 退出码 0，说明不了任何问题。

---

### 必炸 4 · `shared/` 整目录拷贝会把 `cloud` 相关的东西一起搬进前端 workspace

步 1 是 `cp -R ws/client/shared mrpmes/client/shared`——**整目录**，而方案自己在上位文档里说过 `zod`/`pg` 是 cloud 的依赖〔待自查 shared/ 下到底有几个子目录〕。

- 若 `shared/` 下除 `api-client` 还有别的子包（比如 `shared/types`、`shared/cloud-contract`），它们会被一起搬入并被 workspace glob 命中；哪个带 `zod`/`pg` 依赖，就会出现"前端 workspace 里装了 pg"的脏状态，还可能因缺 `package.json` 直接让 install 失败（同必炸 3）。
- 方案"不搬"清单写得很细（build/scripts/updater/desktop/node_modules），**唯独 shared 是整搬**，这是清单里唯一一处范围没定义清的。

**规避**：先把范围钉死再 cp：

```bash
ls ws/client/shared/            # 看清有几个子目录
du -sh ws/client/shared/*       # 有没有明显不该进前端的
```

只搬 `shared/api-client`（+ 它自己 import 的东西，用 grep 递归确认边界）。`packages/` 同理先 `ls`。**先列清单，再搬；不要先搬，再看报错。**

---

### 必炸 5 · `tsc -p .` 在 `client/` 根目录跑，不是"tsc 只检查 renderer"

步 3 把 tsconfig 搬到 `mrpmes/client/tsconfig.json`，验收命令写 `cd mrpmes/client && pnpm exec tsc -p .`。

- 这个文件是 **ws 的 client 级配置**，它的 `include` 原本只覆盖 `renderer/src`〔待自查〕。搬到真项目后，`client/` 下已经存在 `desktop/`、`plugins/`——**`tsc -p .` 会不会把它们一起纳入，取决于 include 怎么写，而不取决于你的意图**。
- 两种坏结果：① include 是相对路径 `renderer/src/**` ⇒ 还能只查 renderer，但 desktop 的 `@types` 可能通过 `types: ["node"]` 或 node_modules 上浮被卷进来（方案风险第 3 条摸到了边，但对策是"报错即改"，属于现场决策）；② include 写成 `**/*` 或被 desktop 污染 ⇒ 报一堆 desktop 的错，你会在"改 renderer 配置"和"改 desktop 代码"之间被迫做选择，M1 当场膨胀成跨平台重构。

**规避**：**别复用 client 级 tsconfig 的位置**，给 renderer 自己的 `client/renderer/tsconfig.json`，`include: ["src/**/*"]`、`types` 显式只列 `["node"]`，并用 `paths` 把 `@mrpmes/api-client` 指到 `../shared/api-client/src`（workspace 内源码解析不靠 paths 会指向 node_modules 里的构建产物，而那个产物不存在[citation:12]）。验收命令改成 `cd mrpmes/client/renderer && pnpm exec tsc -p . --noEmit`，并在跑之前先确认：**报错文件数里，`desktop/` 和 `plugins/` 的出现次数必须为 0**。

---

## 二、口径风险（不会当场炸，但会在 M2/M4 变成账）

### 风险 1 · 步 5 切源，让 `verify_all.py` 从"M0 基线"变成"移动靶"

方案把 `WS` 常量的 client 侧改指真项目、cloud 侧仍指 ws。后果：

- 从这一刻起，`verify_all.py` 全绿**不再等于 M0 基线全绿**——它验的是"ws 的 cloud + 真项目的 client"这个此前从未存在过的组合；
- 上位文档写的是"全量验收流水线（M0 基线，**每里程碑后重跑**）"。M1 一改，M2/M3/M4 重跑时你就没有基线可比了，"哪一步引入的回归"这个问题永久失去答案。这正是 A1 评审里那条教训的形状：**只追加、不覆盖，才留得住可回退性**。

**规避**（成本极低，价值极高）：**不改 `WS` 常量，新增一个 `TARGETS` 配置**，用 `--scope client-real|cloud-ws|all` 选；旧的 ws-client 目标保留可跑。验收输出里同时打两份数字：

```
client(ws)    tsc 0 / vitest 387 files PASS     ← 基线，不动
client(real)  tsc 0 / vitest 387 files PASS     ← M1 新增
```

两边文件数与用例数**逐项相等**才算落地成功。任何一边数字变了，都能一眼定位是哪边。

### 风险 2 · M1 的 Done 定义里没有"页面数量"这一项，而这是唯一能防 M4 爆雷的指标

六条完成判据全是**构建期判据**（文件数、tsc、vitest、流水线、链上事件）。但 M1 真正的产出物是"382 页可在真项目里被加载"。缺失的是：

- 382 个 `.tsx` 里，**有多少个是"路由可达页面"**？没有路由库（上位文档 1.3 已确认），那页面切换靠什么？`desktop` 壳怎么知道加载哪一个？〔待自查，这是 M1 里最大的未知〕
- 如果 M1 结束时没人能回答"打开壳能看到几个页面"，那么"壳里能打开一个页面"（上位文档 1.4 第 5 步）就会被执行成"打开一个空白页 + 控制台无报错"——**这条验收今天就会被判 PASS，然后在 M5 打包时变成"安装包能装，打开是空的"**。

**规避**：在 M1 里补一项**不通过就不算 Done** 的判据：

> 从 382 页中点 3 页（**必须含 1 个 quotation 页**——它是唯一走动态 `import()` 跨包引 `packages/api-client` 的页，必炸 3 的雷只在这一页上会响），在真项目里用壳加载，三页均渲染出非空 DOM，`renderToStaticMarkup` 输出长度 > 0。

同时把"页面清单 + 入口方式"写成一页 `renderer/PAGES.md`，**M4 联调时它就是契约差异对照表的输入**，能直接压缩 M4 那个"当前无法准确预估"的风险。

### 风险 3 · 动态 `import()` 在 tsc 与 vitest 下都会"合法地不报错"

`packages/api-client` 只被 quotation 页动态 import。动态 import 的解析发生在**运行时**，且失败形态是 Promise reject：

- `tsc` 对动态 import 的路径只做模块解析检查，**跨包 + workspace 链接后解析规则变了**，可能静默通过；
- vitest 里如果那个测试 mock 了 api-client 或没 await 到 reject，也会绿。

**规避**：给 quotation 页加**一条真调用测试**（不 mock，打本地 http mock server，bootstrap 里已有 `orderJourney.test.ts` 起真 server 的先例可直接抄）。这条测试的价值不在 M1，在于它是**M4 契约差异的第一只金丝雀**——两套 cloud 形状不同，第一个响的一定是这一条。

### 风险 4 · 版本"照抄 ws" 会把 ws 的锁文件语义一起抄过来

`react 18.3.1 / vitest 1.6.1 / typescript 5.6.3 / jsdom 24.x`——前三个写了精确版本，jsdom 写了 `24.x` 浮动。

- 真项目若已有 react（desktop 或将来 plugins），`dedupe: ["react","react-dom"]` 只能保证 vitest 单测进程内单实例，**保证不了 electron 运行时双实例**（双 react 的表现是 hooks 报 `invalid hook call`，且只在打包后复现）；
- 方案风险表第 4 条"desktop 无 deps，无冲突源"是**当前快照判断**，M5 一接 desktop 就失效。

**规避**：M1 就把 react/react-dom 的版本决策写进文档并锁死（`pnpm.overrides` 或 catalog），别留到 M5。jsdom 改成精确版本。

---

## 三、两处明牌矛盾（开跑前先改文档，否则必现场决策）

### 矛盾 1 · `cp -R shared` vs "零改写 / 可逆回退"

"失败回退：删除目标目录即回原点"这句对 `renderer/` 成立，对 **`shared/`、`packages/`、`client/tsconfig.json`、`pnpm-workspace.yaml` 都不成立**——后两者是**修改已有文件**，不是新增目录；而且真项目若已有 `client/shared`（大概率有），`cp -R ws/client/shared mrpmes/client/shared` 会**合并覆盖同名文件**，回退时你无法区分"哪个文件是我覆盖掉的"。

**规避**：
1. 开跑前先 `git status` 确认干净，并**在 client/ 下建一个 commit**（这是唯一真正的回退点）；
2. `cp -R` 一律改成 `cp -R --no-clobber`（或先 `ls mrpmes/client/shared` 确认不存在）；
3. 四个动作**分开提交**：`renderer`（纯新增）／`shared+packages`（需对账）／`tsconfig+workspace`（修改已有）。这样回退是 `git revert` 一个 commit，不是"回忆我改了哪行"。

### 矛盾 2 · 里程碑文档说 `node:net` 在 renderer、"浏览器端不该有"；M1 子方案说只在 1 个测试文件、无需处理

两处结论冲突，**必有一处错**。M1 是对的（实测 grep 过），里程碑文档 1.3/风险 3 的"2 处 import"是旧数。

**规避**：顺手把里程碑文档 1.3 与风险 3 改成 M1 的实测结论，并注明"已核实：仅 orderJourney.test.ts，node 环境原生支持，无需处置"。**留着矛盾不修的代价是：M5 打包时有人会拿里程碑文档当依据，去删一个不该删的测试。**

---

## 四、执行前 20 分钟自查脚本（全部跑完再动手）

```bash
cd swarmharness/sim/../..   # 仓库根

# Q1 vitest 环境真相（对应必炸 1、2）
cd ws/client
grep -rn "environment" vitest.config.* 2>/dev/null || echo "NO_ENV_CONFIG => 默认 node"
ls node_modules 2>/dev/null | grep -x jsdom || echo "JSDOM_NOT_INSTALLED"
grep -rln "document\.\|window\.\|@vitest-environment" renderer/src --include=*.test.* | head
find renderer/src -type f \( -name '*.test.*' -o -name '*.spec.*' \) | wc -l   # 记下这个数字 A

# Q2 搬运范围边界（对应必炸 4）
ls shared/ && ls packages/ && du -sh shared/* packages/*
grep -rho "from ['\"][^'\"]*" renderer/src | grep -o "shared/[a-z-]*\|packages/[a-z-]*" | sort -u

# Q3 三个包在 ws 里的身份（对应必炸 3）
for d in shared/api-client packages/api-client; do echo "== $d"; cat $d/package.json 2>/dev/null | head -20; done

# Q4 tsc 作用域（对应必炸 5）
cat client/tsconfig.json 2>/dev/null || cat tsconfig.json

# Q5 jsx / 运行时（对应风险 4、M5）
grep -rn "jsx\|jsxImportSource\|react-jsx" tsconfig*.json renderer/tsconfig*.json 2>/dev/null

# Q6 真项目侧现状（对应矛盾 1）
cd ../../mrpmes/client && git status --porcelain && ls && cat pnpm-workspace.yaml
```

**六项里 Q1 的 "JSDOM_NOT_INSTALLED" 与 Q3 的 package.json 内容是硬关卡**：Q3 若发现那两个目录没有 `package.json`，步 2 的方案必须重写（要补三个 package.json + workspace 协议），不能按原文执行。

---

## 五、修订后的六步（替换原五步）

| 步 | 动作 | 验收（全部机器可判） |
|---|---|---|
| 0 | `git commit` 干净基线；跑完上面 Q1~Q6 并留档 | 工作区干净；六个答案写进 M1 文档附录 |
| 1 | 建 `renderer/tsconfig.json`（自带 include，不复用 client 级）；只搬 renderer + shared/api-client（范围由 Q2 定） | 文件数对账；**测试文件数 == 数字 A** |
| 2 | 三个包各写 `package.json`（name 同 ws），`workspace:*` 互引；`pnpm install` | `ls renderer/node_modules/@mrpmes/` 是软链；`pnpm list` 含三包 |
| 3 | `cd renderer && tsc -p . --noEmit` | 0 错；**报错/纳入文件中 desktop、plugins 出现次数为 0** |
| 4 | `vitest.config.mts`：**不写 include**（用默认）；environment 由 Q1 决定；jsdom 精确版本（若需要）；保留 dedupe | `vitest run --reporter=json` 的 `numTotalTestFiles` == 数字 A；失败数 0 |
| 5 | `verify_all.py` **新增 scope 而非改常量**，双跑对账 | client(ws) 与 client(real) 两项数字逐项相等，四项全 PASS |
| 6 | 壳加载 3 页（含 quotation 1 页），落 `renderer/PAGES.md` + 链上 `m1.renderer-landed` | 3 页 `renderToStaticMarkup` 输出非空；PAGES.md 页数 == 路由可达页数 |

**中止线（任一命中即停，回滚到步 0 的 commit，不当场修）**：
1. 测试文件数 ≠ 数字 A；
2. tsc 纳入了 desktop/plugins 的文件；
3. 任一 `@mrpmes/*` 不是软链；
4. 需要在 renderer 里改一行 `.tsx` 源码才能让 tsc/vitest 过（**M1 的定义是零改写搬运，一旦要改源码，说明依赖面评估错了，这正是要上报而不是要硬修的信号**）；
5. quotation 页的动态 import 测试失败。

---

## 六、给你的一句判断

**M1 本身风险很低、值得今天做完**（纯新增、可逆、0 token，这个判断我认同）。真正需要提前避免的不是技术坑，是两个**认知坑**：

- **把"测试全绿"当成"382 页真的跑过了"**——M1 全部验收都是构建期的，页面从来没被人眼看过一次。加第 6 步（3 页真渲染）是这次评审里性价比最高的一条改动。
- **把 M1 的产物当作 M2/M3 的可信基线**——它只是"能在真项目里编译和测试的 ws 前端"，契约仍是 ws 的。建议就在 `renderer/PAGES.md` 首页写一行：**"本目录代码对 ws 契约编写，未经真项目 cloud 验证；M4 前不得作为接口依据。"** 这句话会在 M4 帮你省下最多时间。

---

## 附：本次核查用到的外部事实来源

- Vitest 默认 include 与递归搜索规则、默认 environment 为 node、jsdom 需单独安装：Vitest 官方文档[citation:3][citation:4][citation:5] 及社区实测记录[citation:9]
- pnpm workspace 仅识别含 `package.json` 的目录、glob 无 package.json 触发 `WORKSPACE_MISSING_PACKAGE_JSON`、`workspace:*` 协议语义：Vercel 规范文档[citation:10]、pnpm Package Map 解析说明[citation:11][citation:16]、常见安装失败原因[citation:18]
- tsconfig `extends` 相对路径与 `paths` 需对齐 workspace 源码解析：TypeScript 官方配置说明[citation:13] 及 monorepo 实践记录[citation:12][citation:14]
- electron-builder `files` / `extraResources` 语义（供 M5 提前参考）：electron-builder 配置实践[citation:6][citation:7][citation:15]
