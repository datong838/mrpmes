task: F11

# 2026-12-11 22:40 自查结案证据（A/B/C 三项）

前置：`client/renderer` vite 5173（`npm run dev -- --port 5173 --strictPort`）+ `cloud/server` 8080（`serve-local.sh 8080`）。

## C · F11「打不开」根因

```
$ node tasknet/scripts/render_click.mjs /page/session-preview --select "当前人员|翁紫依" --click "下一步" --wait 2500
  · 已选择：翁紫依 · 210219003
  · 已点击：BUTTON:下一步
  ❌ 页面出现错误面板：本页暂时打不开 ｜ 运行时异常：["Uncaught ReferenceError: groupRoles is not defined","Uncaught ReferenceError: groupRoles is not defined"]
```

根因：`client/renderer/src/pages/d/sessionPreviewVisual/SessionPreview.tsx:64` 调 `groupRoles(...)`，
文件头 import 只有 `roleViews` / `loginSession` / `react` / `WorkspaceSession`，
`groupRoles` 实际定义在 `client/renderer/src/components/visualShared/roleGroups.ts:19`，**未 import**。

对照：不点「下一步」时页面正常，`✅ 渲染正文 1214 字`，请求 20 条全 200（`employee-roster?limit=200` 等）。

## A · 群名规则与"改不动"证伪

```
$ python3 -c "import json;d=json.load(open('cloud/im/group/pilot-groups.json'));[print(g['key'],'|',g['name'],'|',g['enabled']) for g in d['groups']]"
finance | 财务协作群 | True     people | 人事薪资协作群 | True
sales | 销售协作群 | True       purchasing | 采购协作群 | True
quality | 质量协作群 | True     engineering | 工程协作群 | False
management | 经营协作群 | False  production | 生产协作群 | False
warehouse | 仓储协作群 | False   tooling | 模具协作群 | False
equipment | 设备能源协作群 | False  document | 文件协作群 | False
```

```
$ grep -n "export async function" cloud/im/group/provision.ts
204 createGroup   232 addGroupMembers   254 deleteGroupMembers
317 renameGroup   329 getGroupInfo
```
→ `renameGroup` 走 `group_open_http_svc/modify_group_base_info`，群名随时可改。

## B · 建群能力与凭据

```
$ python3 读 cloud/im/.env 只打键名
TENANT_ID=SET(len=4) IM_SDKAPPID=SET(len=10) IM_SECRETKEY=SET(len=64) IM_ADMIN_IDENTIFIER=SET(len=13)
```
已有 5 群 `groupId`（`group-map.json`）：`@TGS#1YUGY3GV5`(finance) `@TGS#1RWGY3GVY`(people)
`@TGS#1GYGY3GVP`(sales) `@TGS#1OZGY3GVY`(purchasing) `@TGS#1N4GY3GVQ`(quality)，均由 `provision-pilot.ts` 回写。

## H2 · 0574 无姓名源（③无解）

```
kind                            count
legacy.full.mjsyjl              1897   ← zdr（制单人）只有码
legacy.full.docFileDetails        22   ← publishPerson
legacy.full.cjAlPrice              2
```
`employee.code='0574'`=0；`regexp_replace(code,'^0+','')='574'`=0；`pubygxx.ygdm='0574'`=0。

## H7 · 明文密码行形态（不打印内容）

```
code       | len | has_pwd_word | bank_like
161004006  | 73  | t            | f
```
