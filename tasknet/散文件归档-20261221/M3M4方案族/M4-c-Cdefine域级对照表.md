# M4-c `C-define` 域级归属对照表

> 机器生成：`python3 scripts/gen_m4c_cdefine.py --write`（只读，不改代码）
> 对象：`M4-c-域级决策表` 里 125 条 `C-define`——页面要保留、但同域零契约零实体，必须定归属。

## 一、证据与建议口径

| 证据 | 来源 | 为什么信它 |
|---|---|---|
| 页面自述 | 页面文件头注释 `D.page.xxx` / `W.page.xxx` | 前端自己写的 API 归属，比外部猜测可靠 |
| 契约近邻 | 域名去复数后做前缀/后缀包含（≥4 字符） | 不做模糊相似度：实测 `conversations`~`materialConversion`=0.65 是噪声 |
| 业务含义 | `端型分类表.md` 中文名 | 判断是不是新业务 |

| 建议 | 判据 | 要做的事 |
|---|---|---|
| `A-page-move` | 归入 page 聚合层（页面自述 X.page.<name>，M4-2 模式） | 在 page 层加聚合（照 M4-2），路径规范为 `page/<name>/<action>` |
| `B-merge` | 并入已有契约域（域名前缀/后缀包含） | 并入近邻契约域，补该域下的动作或前端改调 |
| `A-new` | 按新域补契约（无 page 自述、无近邻域） | 按新域补契约 + handler |
| `U-manual` | 人工核（页面文件缺失） | 人工核 |

## 二、总览

| 建议 | 条数 | 占比 |
|---|---|---|
| `A-page-move` | 79 | 63.2% |
| `A-new` | 29 | 23.2% |
| `B-merge` | 17 | 13.6% |
| **合计** | **125** | 100% |

按端：D:77 / W:22 / H:9 / M:9 / N:2 / U:6

## 三、逐域对照

### `admin`（4 条：读 1 / 写 3）

- 页面：`adminTaskRoute`（账号、资料与终端管理）
- 页面自述：`D.page.adminTaskRoute`
- 契约近邻：无
- 建议：`A-page-move`×4

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/admin/task-routes` | 1 | pages/d/adminTaskRoute/adminTaskRoute.tsx:143 | `A-page-move` | 页面头自述 `D.page.adminTaskRoute` → API 归属是 page 聚合层 |
| POST | `/api/tnet/admin/task-routes` | 1 | pages/d/adminTaskRoute/adminTaskRoute.tsx:170 | `A-page-move` | 页面头自述 `D.page.adminTaskRoute` → API 归属是 page 聚合层 |
| ANY | `/api/tnet/admin/task-routes/{}` | 1 | pages/d/adminTaskRoute/adminTaskRoute.tsx:208 | `A-page-move` | 页面头自述 `D.page.adminTaskRoute` → API 归属是 page 聚合层 |
| PUT | `/api/tnet/admin/task-routes/{}` | 1 | pages/d/adminTaskRoute/adminTaskRoute.tsx:193 | `A-page-move` | 页面头自述 `D.page.adminTaskRoute` → API 归属是 page 聚合层 |

### `mobile`（4 条：读 2 / 写 2）

- 页面：`mobileApprovals`（—）、`mobileTasks`（—）
- 页面自述：`M.page.mobileApprovals`
- 契约近邻：无
- 建议：`A-page-move`×2 / `A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/mobile/tasks` | 1 | pages/m/mobileTasks/mobileTasks.tsx:39 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/mobile/tasks/{}/complete` | 1 | pages/m/mobileTasks/mobileTasks.tsx:54 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| GET | `/api/tnet/mobile/approvals` | 1 | pages/m/mobileApprovals/mobileApprovals.tsx:108 | `A-page-move` | 页面头自述 `M.page.mobileApprovals` → API 归属是 page 聚合层 |
| POST | `/api/tnet/mobile/approvals/action` | 1 | pages/m/mobileApprovals/mobileApprovals.tsx:158 | `A-page-move` | 页面头自述 `M.page.mobileApprovals` → API 归属是 page 聚合层 |

### `conversations`（3 条：读 2 / 写 1）

- 页面：`collaborationConversationWorkspace`（协作对话）
- 页面自述：`W.page.collaborationConversationWorkspace`
- 契约近邻：无
- 建议：`A-page-move`×3

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/conversations` | 1 | pages/w/collaborationConversationWorkspace/collaborationConversationWorkspace.tsx:102 | `A-page-move` | 页面头自述 `W.page.collaborationConversationWorkspace` → API 归属是 page 聚合层 |
| GET | `/api/tnet/conversations/{}/messages` | 1 | pages/w/collaborationConversationWorkspace/collaborationConversationWorkspace.tsx:127 | `A-page-move` | 页面头自述 `W.page.collaborationConversationWorkspace` → API 归属是 page 聚合层 |
| POST | `/api/tnet/conversations/{}/messages` | 1 | pages/w/collaborationConversationWorkspace/collaborationConversationWorkspace.tsx:171 | `A-page-move` | 页面头自述 `W.page.collaborationConversationWorkspace` → API 归属是 page 聚合层 |

### `improvementProgress`（3 条：读 1 / 写 2）

- 页面：`mobileImprovementProgress`（填写措施进展草稿）
- 页面自述：`M.page.mobileImprovementProgress`
- 契约近邻：`improvement`
- 建议：`A-page-move`×3

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/improvement-progress/{}` | 1 | pages/m/mobileImprovementProgress/mobileImprovementProgress.tsx:130 | `A-page-move` | 页面头自述 `M.page.mobileImprovementProgress` → API 归属是 page 聚合层 |
| PUT | `/api/tnet/improvement-progress/{}` | 1 | pages/m/mobileImprovementProgress/mobileImprovementProgress.tsx:135 | `A-page-move` | 页面头自述 `M.page.mobileImprovementProgress` → API 归属是 page 聚合层 |
| POST | `/api/tnet/improvement-progress/{}/submit` | 1 | pages/m/mobileImprovementProgress/mobileImprovementProgress.tsx:138 | `A-page-move` | 页面头自述 `M.page.mobileImprovementProgress` → API 归属是 page 聚合层 |

### `invoiceMatch`（3 条：读 0 / 写 3）

- 页面：`invoiceMatch`（发票与结算单核对）
- 页面自述：`D.page.invoiceMatch`
- 契约近邻：`invoice`
- 建议：`A-page-move`×3

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| ANY | `/api/tnet/invoice-match/invoices?period={}` | 1 | pages/d/invoiceMatch/invoiceMatch.tsx:74 | `A-page-move` | 页面头自述 `D.page.invoiceMatch` → API 归属是 page 聚合层 |
| POST | `/api/tnet/invoice-match/match` | 1 | pages/d/invoiceMatch/invoiceMatch.tsx:80 | `A-page-move` | 页面头自述 `D.page.invoiceMatch` → API 归属是 page 聚合层 |
| ANY | `/api/tnet/invoice-match/settlements?period={}` | 1 | pages/d/invoiceMatch/invoiceMatch.tsx:68 | `A-page-move` | 页面头自述 `D.page.invoiceMatch` → API 归属是 page 聚合层 |

### `quotation`（3 条：读 2 / 写 1）

- 页面：`quotation`（报价单）、`taxComparison`（报价价税构成核对）
- 页面自述：`D.page.quotation`
- 契约近邻：无
- 建议：`A-page-move`×2 / `A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/quotation/tax-comparison` | 1 | pages/d/taxComparison/taxComparison.tsx:115 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在；拼写近似域 quote（需人核是否同一业务） |
| GET | `/api/tnet/quotation` | 1 | pages/d/quotation/quotation.tsx:159 | `A-page-move` | 页面头自述 `D.page.quotation` → API 归属是 page 聚合层 |
| POST | `/api/tnet/quotation/submit` | 1 | pages/d/quotation/quotation.tsx:182 | `A-page-move` | 页面头自述 `D.page.quotation` → API 归属是 page 聚合层 |

### `review`（3 条：读 2 / 写 1）

- 页面：`reviewBusinessBrowse`（按业务浏览）、`reviewPortal`（产品界面浏览）
- 页面自述：`W.page.reviewBusinessBrowse`、`W.page.reviewPortal`
- 契约近邻：无
- 建议：`A-page-move`×3

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/review/business-browse` | 1 | pages/w/reviewBusinessBrowse/reviewBusinessBrowse.tsx:85 | `A-page-move` | 页面头自述 `W.page.reviewBusinessBrowse` → API 归属是 page 聚合层 |
| POST | `/api/tnet/review/decision` | 1 | pages/w/reviewPortal/reviewPortal.tsx:142 | `A-page-move` | 页面头自述 `W.page.reviewPortal` → API 归属是 page 聚合层 |
| GET | `/api/tnet/review/items` | 1 | pages/w/reviewPortal/reviewPortal.tsx:123 | `A-page-move` | 页面头自述 `W.page.reviewPortal` → API 归属是 page 聚合层 |

### `shopMaterialPickDrafts`（3 条：读 1 / 写 2）

- 页面：`shopMaterialPickDraft`（现场领料草稿）
- 页面自述：`H.page.shopMaterialPickDraft`
- 契约近邻：`draft`
- 建议：`A-page-move`×3

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/shop-material-pick-drafts` | 1 | pages/h/shopMaterialPickDraft/shopMaterialPickDraft.tsx:118 | `A-page-move` | 页面头自述 `H.page.shopMaterialPickDraft` → API 归属是 page 聚合层 |
| POST | `/api/tnet/shop-material-pick-drafts/submit` | 1 | pages/h/shopMaterialPickDraft/shopMaterialPickDraft.tsx:121 | `A-page-move` | 页面头自述 `H.page.shopMaterialPickDraft` → API 归属是 page 聚合层 |
| GET | `/api/tnet/shop-material-pick-drafts/{}` | 1 | pages/h/shopMaterialPickDraft/shopMaterialPickDraft.tsx:115 | `A-page-move` | 页面头自述 `H.page.shopMaterialPickDraft` → API 归属是 page 聚合层 |

### `shopObservations`（3 条：读 1 / 写 2）

- 页面：`shopObservation`（现场观察事项）
- 页面自述：`H.page.shopObservation`
- 契约近邻：无
- 建议：`A-page-move`×3

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/shop-observations` | 1 | pages/h/shopObservation/shopObservation.tsx:143 | `A-page-move` | 页面头自述 `H.page.shopObservation` → API 归属是 page 聚合层 |
| POST | `/api/tnet/shop-observations` | 1 | pages/h/shopObservation/shopObservation.tsx:158 | `A-page-move` | 页面头自述 `H.page.shopObservation` → API 归属是 page 聚合层 |
| PATCH | `/api/tnet/shop-observations/{}` | 1 | pages/h/shopObservation/shopObservation.tsx:161 | `A-page-move` | 页面头自述 `H.page.shopObservation` → API 归属是 page 聚合层 |

### `actualObservation`（2 条：读 1 / 写 1）

- 页面：`actualObservation`（现场观察与班次交接）
- 页面自述：`D.page.actualObservation`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/actual-observation/create` | 1 | pages/d/actualObservation/actualObservation.tsx:152 | `A-page-move` | 页面头自述 `D.page.actualObservation` → API 归属是 page 聚合层 |
| GET | `/api/tnet/actual-observation/list` | 1 | pages/d/actualObservation/actualObservation.tsx:148 | `A-page-move` | 页面头自述 `D.page.actualObservation` → API 归属是 page 聚合层 |

### `calendar`（2 条：读 1 / 写 1）

- 页面：`calendar`（材质与色质日历）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/d/calendar/events` | 1 | pages/d/calendar/calendar.tsx:244 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| GET | `/api/d/calendar/events?month={}` | 1 | pages/d/calendar/calendar.tsx:196 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `complaintMeasures`（2 条：读 1 / 写 1）

- 页面：`complaintMeasures`（查看客户问题与改进措施）
- 页面自述：`D.page.complaintMeasures`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/complaint-measures` | 1 | pages/d/complaintMeasures/complaintMeasures.tsx:129 | `A-page-move` | 页面头自述 `D.page.complaintMeasures` → API 归属是 page 聚合层 |
| POST | `/api/tnet/complaint-measures` | 1 | pages/d/complaintMeasures/complaintMeasures.tsx:137 | `A-page-move` | 页面头自述 `D.page.complaintMeasures` → API 归属是 page 聚合层 |

### `controlledOutputs`（2 条：读 1 / 写 1）

- 页面：`controlledOutput`（报表模板与受控输出）
- 页面自述：`D.page.controlledOutput`
- 契约近邻：`output`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/controlled-outputs` | 1 | pages/d/controlledOutput/controlledOutput.tsx:144 | `A-page-move` | 页面头自述 `D.page.controlledOutput` → API 归属是 page 聚合层 |
| POST | `/api/tnet/controlled-outputs` | 1 | pages/d/controlledOutput/controlledOutput.tsx:155 | `A-page-move` | 页面头自述 `D.page.controlledOutput` → API 归属是 page 聚合层 |

### `customerCredit`（2 条：读 1 / 写 1）

- 页面：`customerCredit`（客户信用审核）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/customer-credit/list` | 1 | pages/d/customerCredit/customerCredit.tsx:120 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在；拼写近似域 customerAuthority, customerConfirmation（需人核是否同一业务） |
| POST | `/api/tnet/customer-credit/review` | 1 | pages/d/customerCredit/customerCredit.tsx:124 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在；拼写近似域 customerAuthority, customerConfirmation（需人核是否同一业务） |

### `customerEngineering`（2 条：读 1 / 写 1）

- 页面：`customerEngineering`（客户工程确认协同）
- 页面自述：无
- 契约近邻：`engineering`
- 建议：`B-merge`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/customer-engineering/confirm` | 1 | pages/d/customerEngineering/customerEngineering.tsx:175 | `B-merge` | 无 page 自述；契约近邻域名 engineering |
| GET | `/api/tnet/customer-engineering/list` | 1 | pages/d/customerEngineering/customerEngineering.tsx:165 | `B-merge` | 无 page 自述；契约近邻域名 engineering |

### `demandConversion`（2 条：读 1 / 写 1）

- 页面：`demandConversion`（预测需求转订单准备）
- 页面自述：`D.page.demandConversion`
- 契约近邻：`demand`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/demand-conversion/convert` | 1 | pages/d/demandConversion/demandConversion.tsx:179 | `A-page-move` | 页面头自述 `D.page.demandConversion` → API 归属是 page 聚合层 |
| GET | `/api/tnet/demand-conversion/list` | 1 | pages/d/demandConversion/demandConversion.tsx:170 | `A-page-move` | 页面头自述 `D.page.demandConversion` → API 归属是 page 聚合层 |

### `deviceSync`（2 条：读 1 / 写 1）

- 页面：`deviceSync`（同步队列与回执）
- 页面自述：`U.page.deviceSync`
- 契约近邻：`device`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/device-sync/queue` | 1 | pages/u/deviceSync/deviceSync.tsx:185 | `A-page-move` | 页面头自述 `U.page.deviceSync` → API 归属是 page 聚合层 |
| POST | `/api/tnet/device-sync/submit` | 1 | pages/u/deviceSync/deviceSync.tsx:199 | `A-page-move` | 页面头自述 `U.page.deviceSync` → API 归属是 page 聚合层 |

### `dispatchCommitments`（2 条：读 1 / 写 1）

- 页面：`dispatchCommitments`（派工与资源承诺）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/dispatch-commitments` | 1 | pages/d/dispatchCommitments/dispatchCommitments.tsx:123 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/dispatch-commitments` | 1 | pages/d/dispatchCommitments/dispatchCommitments.tsx:135 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `drafts`（2 条：读 1 / 写 1）

- 页面：`sharedDraftHandoff`（换人前核对草稿）
- 页面自述：无
- 契约近邻：`draft`
- 建议：`B-merge`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/drafts/handoff` | 1 | pages/d/sharedDraftHandoff/sharedDraftHandoff.tsx:174 | `B-merge` | 无 page 自述；契约近邻域名 draft |
| GET | `/api/tnet/drafts/{}` | 1 | pages/d/sharedDraftHandoff/sharedDraftHandoff.tsx:171 | `B-merge` | 无 page 自述；契约近邻域名 draft |

### `endpoints`（2 条：读 1 / 写 1）

- 页面：`endpointOverview`（六端工作体验 · 终端清单）
- 页面自述：`D.page.endpointOverview`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/endpoints` | 1 | pages/d/endpointOverview/endpointOverview.tsx:110 | `A-page-move` | 页面头自述 `D.page.endpointOverview` → API 归属是 page 聚合层 |
| POST | `/api/tnet/endpoints/refresh` | 1 | pages/d/endpointOverview/endpointOverview.tsx:133 | `A-page-move` | 页面头自述 `D.page.endpointOverview` → API 归属是 page 聚合层 |

### `energySharing`（2 条：读 1 / 写 1）

- 页面：`energySharing`（—）
- 页面自述：`D.page.energySharing`
- 契约近邻：`energy`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/energy-sharing/shares` | 1 | pages/d/energySharing/energySharing.tsx:88 | `A-page-move` | 页面头自述 `D.page.energySharing` → API 归属是 page 聚合层 |
| POST | `/api/tnet/energy-sharing/shares` | 1 | pages/d/energySharing/energySharing.tsx:95 | `A-page-move` | 页面头自述 `D.page.energySharing` → API 归属是 page 聚合层 |

### `factories`（2 条：读 1 / 写 1）

- 页面：`factorySelectorReview`（选择工厂）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/factories` | 1 | pages/w/factorySelectorReview/factorySelectorReview.tsx:94 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/factories/review` | 1 | pages/w/factorySelectorReview/factorySelectorReview.tsx:131 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `freightHandoff`（2 条：读 1 / 写 1）

- 页面：`freightHandoff`（运输费用资料交接）
- 页面自述：`D.page.freightHandoff`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/freight-handoff` | 1 | pages/d/freightHandoff/freightHandoff.tsx:109 | `A-page-move` | 页面头自述 `D.page.freightHandoff` → API 归属是 page 聚合层 |
| POST | `/api/tnet/freight-handoff` | 1 | pages/d/freightHandoff/freightHandoff.tsx:112 | `A-page-move` | 页面头自述 `D.page.freightHandoff` → API 归属是 page 聚合层 |

### `incomingHandoff`（2 条：读 1 / 写 1）

- 页面：`incomingHandoffRoute`（来料跨岗交接）
- 页面自述：`D.page.incomingHandoffRoute`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/incoming-handoff` | 1 | pages/d/incomingHandoffRoute/incomingHandoffRoute.tsx:118 | `A-page-move` | 页面头自述 `D.page.incomingHandoffRoute` → API 归属是 page 聚合层 |
| POST | `/api/tnet/incoming-handoff/{}/{}` | 1 | pages/d/incomingHandoffRoute/incomingHandoffRoute.tsx:150 | `A-page-move` | 页面头自述 `D.page.incomingHandoffRoute` → API 归属是 page 聚合层 |

### `jobSystem`（2 条：读 1 / 写 1）

- 页面：`jobSystem`（职务体系）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/job-system` | 1 | pages/d/jobSystem/jobSystem.tsx:161 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/job-system` | 1 | pages/d/jobSystem/jobSystem.tsx:182 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `laborEntry`（2 条：读 1 / 写 1）

- 页面：`laborEntry`（登记作业工时）
- 页面自述：`D.page.laborEntry`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/labor-entry/create` | 1 | pages/d/laborEntry/laborEntry.tsx:200 | `A-page-move` | 页面头自述 `D.page.laborEntry` → API 归属是 page 聚合层 |
| GET | `/api/tnet/labor-entry/list` | 1 | pages/d/laborEntry/laborEntry.tsx:159 | `A-page-move` | 页面头自述 `D.page.laborEntry` → API 归属是 page 聚合层 |

### `laborQuota`（2 条：读 1 / 写 1）

- 页面：`laborQuota`（员工定额）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/labor-quota/list` | 1 | pages/d/laborQuota/laborQuota.tsx:205 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/labor-quota/submit` | 1 | pages/d/laborQuota/laborQuota.tsx:224 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `mobileCashHandoff`（2 条：读 1 / 写 1）

- 页面：`mobileCashHandoff`（现金交接）
- 页面自述：`M.page.mobileCashHandoff`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/mobile-cash-handoff` | 1 | pages/m/mobileCashHandoff/mobileCashHandoff.tsx:126 | `A-page-move` | 页面头自述 `M.page.mobileCashHandoff` → API 归属是 page 聚合层 |
| POST | `/api/tnet/mobile-cash-handoff` | 1 | pages/m/mobileCashHandoff/mobileCashHandoff.tsx:134 | `A-page-move` | 页面头自述 `M.page.mobileCashHandoff` → API 归属是 page 聚合层 |

### `moldRetirement`（2 条：读 1 / 写 1）

- 页面：`moldRetirement`（查看模具退役与再评估）
- 页面自述：`D.page.moldRetirement`
- 契约近邻：`mold`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/mold-retirement/list` | 1 | pages/d/moldRetirement/moldRetirement.tsx:139 | `A-page-move` | 页面头自述 `D.page.moldRetirement` → API 归属是 page 聚合层 |
| POST | `/api/tnet/mold-retirement/re-evaluate` | 1 | pages/d/moldRetirement/moldRetirement.tsx:157 | `A-page-move` | 页面头自述 `D.page.moldRetirement` → API 归属是 page 聚合层 |

### `nonconformingDispositionDrafts`（2 条：读 1 / 写 1）

- 页面：`nonconformingDispositionDraft`（填写处置数量草稿）
- 页面自述：无
- 契约近邻：`draft`
- 建议：`B-merge`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/nonconforming-disposition-drafts` | 1 | pages/d/nonconformingDispositionDraft/nonconformingDispositionDraft.tsx:181 | `B-merge` | 无 page 自述；契约近邻域名 draft |
| POST | `/api/tnet/nonconforming-disposition-drafts` | 1 | pages/d/nonconformingDispositionDraft/nonconformingDispositionDraft.tsx:205 | `B-merge` | 无 page 自述；契约近邻域名 draft |

### `offlineQueue`（2 条：读 1 / 写 1）

- 页面：`offlineQueue`（查看弱网记录队列）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/offline-queue` | 1 | pages/d/offlineQueue/offlineQueue.tsx:106 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/offline-queue/{}/retry` | 1 | pages/d/offlineQueue/offlineQueue.tsx:115 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `openingBalance`（2 条：读 1 / 写 1）

- 页面：`openingBalance`（客户期初应付）
- 页面自述：无
- 契约近邻：`opening`
- 建议：`B-merge`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/opening-balance` | 1 | pages/d/openingBalance/openingBalance.tsx:164 | `B-merge` | 无 page 自述；契约近邻域名 opening |
| POST | `/api/tnet/opening-balance` | 1 | pages/d/openingBalance/openingBalance.tsx:184 | `B-merge` | 无 page 自述；契约近邻域名 opening |

### `orders`（2 条：读 1 / 写 1）

- 页面：`reviewOrderWalkthrough`（订单交付浏览路线）
- 页面自述：`D.page.reviewOrderWalkthrough`
- 契约近邻：`order`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/orders/{}/walkthrough` | 1 | pages/d/reviewOrderWalkthrough/reviewOrderWalkthrough.tsx:111 | `A-page-move` | 页面头自述 `D.page.reviewOrderWalkthrough` → API 归属是 page 聚合层 |
| POST | `/api/tnet/orders/{}/walkthrough/steps/{}/visit` | 1 | pages/d/reviewOrderWalkthrough/reviewOrderWalkthrough.tsx:138 | `A-page-move` | 页面头自述 `D.page.reviewOrderWalkthrough` → API 归属是 page 聚合层 |

### `shiftHandoff`（2 条：读 1 / 写 1）

- 页面：`shiftHandoff`（生产任务交接）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/shift-handoff` | 1 | pages/h/shiftHandoff/shiftHandoff.tsx:169 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/shift-handoff` | 1 | pages/h/shiftHandoff/shiftHandoff.tsx:221 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `specEntry`（2 条：读 1 / 写 1）

- 页面：`specEntry`（填写产品规格）
- 页面自述：`D.page.specEntry`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/spec-entry` | 1 | pages/d/specEntry/specEntry.tsx:94 | `A-page-move` | 页面头自述 `D.page.specEntry` → API 归属是 page 聚合层 |
| GET | `/api/tnet/spec-entry?productId={}` | 1 | pages/d/specEntry/specEntry.tsx:108 | `A-page-move` | 页面头自述 `D.page.specEntry` → API 归属是 page 聚合层 |

### `syncReview`（2 条：读 1 / 写 1）

- 页面：`syncReview`（同步记录查看 · 待办）
- 页面自述：`U.page.syncReview`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/sync-review/records` | 1 | pages/u/syncReview/syncReview.tsx:165 | `A-page-move` | 页面头自述 `U.page.syncReview` → API 归属是 page 聚合层 |
| POST | `/api/tnet/sync-review/records/retry` | 1 | pages/u/syncReview/syncReview.tsx:198 | `A-page-move` | 页面头自述 `U.page.syncReview` → API 归属是 page 聚合层 |

### `terminalGovernance`（2 条：读 1 / 写 1）

- 页面：`terminalGovernance`（终端、设备来源与通知治理）
- 页面自述：`U.page.terminalGovernance`
- 契约近邻：`terminal`
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/terminal-governance/terminals` | 1 | pages/u/terminalGovernance/terminalGovernance.tsx:139 | `A-page-move` | 页面头自述 `U.page.terminalGovernance` → API 归属是 page 聚合层 |
| POST | `/api/tnet/terminal-governance/terminals/notify` | 1 | pages/u/terminalGovernance/terminalGovernance.tsx:160 | `A-page-move` | 页面头自述 `U.page.terminalGovernance` → API 归属是 page 聚合层 |

### `tooling`（2 条：读 1 / 写 1）

- 页面：`toolingJourney`（模具交接与维护跟进）
- 页面自述：`D.page.toolingJourney`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/tooling/handovers` | 1 | pages/d/toolingJourney/toolingJourney.tsx:230 | `A-page-move` | 页面头自述 `D.page.toolingJourney` → API 归属是 page 聚合层 |
| GET | `/api/tnet/tooling/journey` | 1 | pages/d/toolingJourney/toolingJourney.tsx:180 | `A-page-move` | 页面头自述 `D.page.toolingJourney` → API 归属是 page 聚合层 |

### `toolingTaskRoute`（2 条：读 1 / 写 1）

- 页面：`toolingTaskRoute`（模具资料、借还与维护）
- 页面自述：`D.page.toolingTaskRoute`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/tooling-task-route` | 1 | pages/d/toolingTaskRoute/toolingTaskRoute.tsx:275 | `A-page-move` | 页面头自述 `D.page.toolingTaskRoute` → API 归属是 page 聚合层 |
| POST | `/api/tnet/tooling-task-route/tasks` | 1 | pages/d/toolingTaskRoute/toolingTaskRoute.tsx:257 | `A-page-move` | 页面头自述 `D.page.toolingTaskRoute` → API 归属是 page 聚合层 |

### `walkthrough`（2 条：读 1 / 写 1）

- 页面：`reviewFactoryWalkthrough`（从来料到现场与交付）
- 页面自述：`W.page.reviewFactoryWalkthrough`
- 契约近邻：无
- 建议：`A-page-move`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/walkthrough/items` | 1 | pages/w/reviewFactoryWalkthrough/reviewFactoryWalkthrough.tsx:211 | `A-page-move` | 页面头自述 `W.page.reviewFactoryWalkthrough` → API 归属是 page 聚合层 |
| POST | `/api/tnet/walkthrough/review` | 1 | pages/w/reviewFactoryWalkthrough/reviewFactoryWalkthrough.tsx:221 | `A-page-move` | 页面头自述 `W.page.reviewFactoryWalkthrough` → API 归属是 page 聚合层 |

### `warehouse`（2 条：读 1 / 写 1）

- 页面：`warehouseSelectorReview`（选择仓库或待检区）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/warehouse/options` | 1 | pages/w/warehouseSelectorReview/warehouseSelectorReview.tsx:141 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| POST | `/api/tnet/warehouse/review` | 1 | pages/w/warehouseSelectorReview/warehouseSelectorReview.tsx:148 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `yieldException`（2 条：读 1 / 写 1）

- 页面：`yieldException`（异常成品率）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×2

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/yield-exception` | 1 | pages/d/yieldException/yieldException.tsx:151 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |
| GET | `/api/tnet/yield-exception/page` | 1 | pages/d/yieldException/yieldException.tsx:134 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `aluminiumExposure`（1 条：读 1 / 写 0）

- 页面：`aluminiumExposure`（查看采购需求与覆盖）
- 页面自述：`D.page.aluminiumExposure`
- 契约近邻：`exposure`
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/aluminium-exposure` | 1 | pages/d/aluminiumExposure/aluminiumExposure.tsx:165 | `A-page-move` | 页面头自述 `D.page.aluminiumExposure` → API 归属是 page 聚合层 |

### `customerQuotes`（1 条：读 1 / 写 0）

- 页面：`customerSelectorReview`（选择报价客户）
- 页面自述：无
- 契约近邻：`quote`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/customer-quotes` | 1 | pages/w/customerSelectorReview/customerSelectorReview.tsx:96 | `B-merge` | 无 page 自述；契约近邻域名 quote |

### `cuttingPlans`（1 条：读 1 / 写 0）

- 页面：`cuttingPreview`（切割方案）
- 页面自述：`W.page.cuttingPreview`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/cutting-plans/preview` | 1 | pages/w/cuttingPreview/cuttingPreview.tsx:114 | `A-page-move` | 页面头自述 `W.page.cuttingPreview` → API 归属是 page 聚合层 |

### `finance`（1 条：读 1 / 写 0）

- 页面：`finance`（资金流水与债务核对）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/finance?{}` | 1 | pages/d/finance/finance.tsx:130 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `managementMetrics`（1 条：读 1 / 写 0）

- 页面：`managementMetrics`（经营指标概览）
- 页面自述：`N.page.managementMetrics`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/n/management-metrics` | 1 | pages/n/managementMetrics/managementMetrics.tsx:133 | `A-page-move` | 页面头自述 `N.page.managementMetrics` → API 归属是 page 聚合层 |

### `managementTaskRoute`（1 条：读 1 / 写 0）

- 页面：`managementTaskRoute`（经营查看与跟进）
- 页面自述：`N.page.managementTaskRoute`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/n/management-task-route/tasks` | 1 | pages/n/managementTaskRoute/managementTaskRoute.tsx:146 | `A-page-move` | 页面头自述 `N.page.managementTaskRoute` → API 归属是 page 聚合层 |

### `materialSelections`（1 条：读 0 / 写 1）

- 页面：`materialSelectorReview`（选择采购物料）
- 页面自述：无
- 契约近邻：`material`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/material-selections` | 1 | pages/w/materialSelectorReview/materialSelectorReview.tsx:137 | `B-merge` | 无 page 自述；契约近邻域名 material |

### `materialStats`（1 条：读 1 / 写 0）

- 页面：`materialStats`（材质统计）
- 页面自述：无
- 契约近邻：`material`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/material-stats` | 1 | pages/d/materialStats/materialStats.tsx:162 | `B-merge` | 无 page 自述；契约近邻域名 material |

### `materialSubstitution`（1 条：读 1 / 写 0）

- 页面：`materialSubstitution`（查看材料替代对照）
- 页面自述：`D.page.materialSubstitution`
- 契约近邻：`material`
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/material-substitution` | 1 | pages/d/materialSubstitution/materialSubstitution.tsx:114 | `A-page-move` | 页面头自述 `D.page.materialSubstitution` → API 归属是 page 聚合层 |

### `materials`（1 条：读 1 / 写 0）

- 页面：`materialSelectorReview`（选择采购物料）
- 页面自述：无
- 契约近邻：`auxMaterial`、`material`、`materialConversion`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/materials?{}` | 1 | pages/w/materialSelectorReview/materialSelectorReview.tsx:120 | `B-merge` | 无 page 自述；契约近邻域名 materialConversion, auxMaterial, material |

### `meterReadings`（1 条：读 1 / 写 0）

- 页面：`meterReading`（—）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/meter-readings` | 1 | pages/d/meterReading/meterReading.tsx:90 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `moldCustody`（1 条：读 1 / 写 0）

- 页面：`moldCustody`（模具交接查看）
- 页面自述：无
- 契约近邻：`mold`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/mold-custody` | 1 | pages/d/moldCustody/moldCustody.tsx:193 | `B-merge` | 无 page 自述；契约近邻域名 mold |

### `payable`（1 条：读 0 / 写 1）

- 页面：`payableImport`（导入应付款明细）
- 页面自述：`D.page.payableImport`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/payable/import` | 1 | pages/d/payableImport/payableImport.tsx:150 | `A-page-move` | 页面头自述 `D.page.payableImport` → API 归属是 page 聚合层 |

### `payrollChecks`（1 条：读 1 / 写 0）

- 页面：`peopleReviewWalkthrough`（从人员资料到工资核对）
- 页面自述：`W.page.peopleReviewWalkthrough`
- 契约近邻：`payroll`
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/payroll-checks` | 1 | pages/w/peopleReviewWalkthrough/peopleReviewWalkthrough.tsx:155 | `A-page-move` | 页面头自述 `W.page.peopleReviewWalkthrough` → API 归属是 page 聚合层 |

### `people`（1 条：读 1 / 写 0）

- 页面：`peopleReviewWalkthrough`（从人员资料到工资核对）
- 页面自述：`W.page.peopleReviewWalkthrough`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/people` | 1 | pages/w/peopleReviewWalkthrough/peopleReviewWalkthrough.tsx:148 | `A-page-move` | 页面头自述 `W.page.peopleReviewWalkthrough` → API 归属是 page 聚合层 |

### `planning`（1 条：读 1 / 写 0）

- 页面：`planningComparison`（比较生产排程方案）
- 页面自述：`D.page.planningComparison`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/planning/comparison` | 1 | pages/d/planningComparison/planningComparison.tsx:124 | `A-page-move` | 页面头自述 `D.page.planningComparison` → API 归属是 page 聚合层 |

### `productionExecutions`（1 条：读 1 / 写 0）

- 页面：`reviewProductionIndex`（—）
- 页面自述：无
- 契约近邻：`production`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/production-executions` | 1 | pages/w/reviewProductionIndex/reviewProductionIndex.tsx:185 | `B-merge` | 无 page 自述；契约近邻域名 production |

### `productionRemainder`（1 条：读 1 / 写 0）

- 页面：`productionRemainder`（余量重排、关闭与重开）
- 页面自述：无
- 契约近邻：`production`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/production-remainder` | 1 | pages/d/productionRemainder/productionRemainder.tsx:169 | `B-merge` | 无 page 自述；契约近邻域名 production |

### `reportTemplates`（1 条：读 1 / 写 0）

- 页面：`controlledOutput`（报表模板与受控输出）
- 页面自述：`D.page.controlledOutput`
- 契约近邻：`template`
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/report-templates` | 1 | pages/d/controlledOutput/controlledOutput.tsx:133 | `A-page-move` | 页面头自述 `D.page.controlledOutput` → API 归属是 page 聚合层 |

### `reviewStage`（1 条：读 1 / 写 0）

- 页面：`reviewStageBrowse`（按业务阶段浏览）
- 页面自述：`W.page.reviewStageBrowse`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/review-stage/browse` | 1 | pages/w/reviewStageBrowse/reviewStageBrowse.tsx:113 | `A-page-move` | 页面头自述 `W.page.reviewStageBrowse` → API 归属是 page 聚合层 |

### `shopFloor`（1 条：读 1 / 写 0）

- 页面：`shopFloor`（本班工序卡 · 生产任务）
- 页面自述：`H.page.shopFloor`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/shop-floor/tasks` | 1 | pages/h/shopFloor/shopFloor.tsx:113 | `A-page-move` | 页面头自述 `H.page.shopFloor` → API 归属是 page 聚合层 |

### `spotBalance`（1 条：读 1 / 写 0）

- 页面：`spotBalance`（现货平衡（当日））
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/spot-balance` | 1 | pages/d/spotBalance/spotBalance.tsx:136 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `stockLedger`（1 条：读 1 / 写 0）

- 页面：`stockLedger`（库存明细账与进出存）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/stock-ledger?{}` | 1 | pages/d/stockLedger/stockLedger.tsx:127 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `stocktakeVariance`（1 条：读 1 / 写 0）

- 页面：`stocktakeVariance`（查看盘点差异）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/stocktake-variance?{}` | 1 | pages/d/stocktakeVariance/stocktakeVariance.tsx:65 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

### `supplierComparison`（1 条：读 1 / 写 0）

- 页面：`supplierComparison`（比较供应商报价）
- 页面自述：无
- 契约近邻：`supplier`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/supplier-comparison` | 1 | pages/d/supplierComparison/supplierComparison.tsx:169 | `B-merge` | 无 page 自述；契约近邻域名 supplier |

### `supplierReviews`（1 条：读 0 / 写 1）

- 页面：`supplierSelectorReview`（选择供应商）
- 页面自述：`W.page.supplierSelectorReview`
- 契约近邻：`supplier`
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/supplier-reviews` | 1 | pages/w/supplierSelectorReview/supplierSelectorReview.tsx:191 | `A-page-move` | 页面头自述 `W.page.supplierSelectorReview` → API 归属是 page 聚合层 |

### `suppliers`（1 条：读 1 / 写 0）

- 页面：`supplierSelectorReview`（选择供应商）
- 页面自述：`W.page.supplierSelectorReview`
- 契约近邻：`supplier`
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/suppliers` | 1 | pages/w/supplierSelectorReview/supplierSelectorReview.tsx:179 | `A-page-move` | 页面头自述 `W.page.supplierSelectorReview` → API 归属是 page 聚合层 |

### `tasks`（1 条：读 1 / 写 0）

- 页面：`taskFilterRecoveryWorkspace`（待办任务与筛选恢复）
- 页面自述：`D.page.taskFilterRecoveryWorkspace`
- 契约近邻：无
- 建议：`A-page-move`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/tasks` | 1 | pages/d/taskFilterRecoveryWorkspace/taskFilterRecoveryWorkspace.tsx:147 | `A-page-move` | 页面头自述 `D.page.taskFilterRecoveryWorkspace` → API 归属是 page 聚合层 |

### `workOrders`（1 条：读 1 / 写 0）

- 页面：`workReport`（填写本次报工）
- 页面自述：无
- 契约近邻：`order`
- 建议：`B-merge`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| GET | `/api/tnet/work-orders` | 1 | pages/d/workReport/workReport.tsx:128 | `B-merge` | 无 page 自述；契约近邻域名 order |

### `workReports`（1 条：读 0 / 写 1）

- 页面：`workReport`（填写本次报工）
- 页面自述：无
- 契约近邻：无
- 建议：`A-new`×1

| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |
|---|---|---|---|---|---|
| POST | `/api/tnet/work-reports` | 1 | pages/d/workReport/workReport.tsx:177 | `A-new` | 页面无 page 自述、契约无近邻域 → 新域或功能不存在 |

## 四、按建议分批

### `A-page-move`：79 条 / 43 域

| 域 | 条数 | 页面 |
|---|---|---|
| `admin` | 4 | `adminTaskRoute` |
| `conversations` | 3 | `collaborationConversationWorkspace` |
| `improvementProgress` | 3 | `mobileImprovementProgress` |
| `invoiceMatch` | 3 | `invoiceMatch` |
| `review` | 3 | `reviewBusinessBrowse`、`reviewPortal` |
| `shopMaterialPickDrafts` | 3 | `shopMaterialPickDraft` |
| `shopObservations` | 3 | `shopObservation` |
| `actualObservation` | 2 | `actualObservation` |
| `complaintMeasures` | 2 | `complaintMeasures` |
| `controlledOutputs` | 2 | `controlledOutput` |
| `demandConversion` | 2 | `demandConversion` |
| `deviceSync` | 2 | `deviceSync` |
| `endpoints` | 2 | `endpointOverview` |
| `energySharing` | 2 | `energySharing` |
| `freightHandoff` | 2 | `freightHandoff` |
| `incomingHandoff` | 2 | `incomingHandoffRoute` |
| `laborEntry` | 2 | `laborEntry` |
| `mobileCashHandoff` | 2 | `mobileCashHandoff` |
| `mobile` | 2 | `mobileApprovals` |
| `moldRetirement` | 2 | `moldRetirement` |
| `orders` | 2 | `reviewOrderWalkthrough` |
| `quotation` | 2 | `quotation` |
| `specEntry` | 2 | `specEntry` |
| `syncReview` | 2 | `syncReview` |
| `terminalGovernance` | 2 | `terminalGovernance` |
| `toolingTaskRoute` | 2 | `toolingTaskRoute` |
| `tooling` | 2 | `toolingJourney` |
| `walkthrough` | 2 | `reviewFactoryWalkthrough` |
| `managementMetrics` | 1 | `managementMetrics` |
| `managementTaskRoute` | 1 | `managementTaskRoute` |
| `aluminiumExposure` | 1 | `aluminiumExposure` |
| `cuttingPlans` | 1 | `cuttingPreview` |
| `materialSubstitution` | 1 | `materialSubstitution` |
| `payable` | 1 | `payableImport` |
| `payrollChecks` | 1 | `peopleReviewWalkthrough` |
| `people` | 1 | `peopleReviewWalkthrough` |
| `planning` | 1 | `planningComparison` |
| `reportTemplates` | 1 | `controlledOutput` |
| `reviewStage` | 1 | `reviewStageBrowse` |
| `shopFloor` | 1 | `shopFloor` |
| `supplierReviews` | 1 | `supplierSelectorReview` |
| `suppliers` | 1 | `supplierSelectorReview` |
| `tasks` | 1 | `taskFilterRecoveryWorkspace` |

### `B-merge`：17 条 / 13 域

| 域 | 条数 | 页面 |
|---|---|---|
| `customerEngineering` | 2 | `customerEngineering` |
| `drafts` | 2 | `sharedDraftHandoff` |
| `nonconformingDispositionDrafts` | 2 | `nonconformingDispositionDraft` |
| `openingBalance` | 2 | `openingBalance` |
| `customerQuotes` | 1 | `customerSelectorReview` |
| `materialSelections` | 1 | `materialSelectorReview` |
| `materialStats` | 1 | `materialStats` |
| `materials` | 1 | `materialSelectorReview` |
| `moldCustody` | 1 | `moldCustody` |
| `productionExecutions` | 1 | `reviewProductionIndex` |
| `productionRemainder` | 1 | `productionRemainder` |
| `supplierComparison` | 1 | `supplierComparison` |
| `workOrders` | 1 | `workReport` |

### `A-new`：29 条 / 18 域

| 域 | 条数 | 页面 |
|---|---|---|
| `calendar` | 2 | `calendar` |
| `customerCredit` | 2 | `customerCredit` |
| `dispatchCommitments` | 2 | `dispatchCommitments` |
| `factories` | 2 | `factorySelectorReview` |
| `jobSystem` | 2 | `jobSystem` |
| `laborQuota` | 2 | `laborQuota` |
| `mobile` | 2 | `mobileTasks` |
| `offlineQueue` | 2 | `offlineQueue` |
| `shiftHandoff` | 2 | `shiftHandoff` |
| `warehouse` | 2 | `warehouseSelectorReview` |
| `yieldException` | 2 | `yieldException` |
| `finance` | 1 | `finance` |
| `meterReadings` | 1 | `meterReading` |
| `quotation` | 1 | `taxComparison` |
| `spotBalance` | 1 | `spotBalance` |
| `stockLedger` | 1 | `stockLedger` |
| `stocktakeVariance` | 1 | `stocktakeVariance` |
| `workReports` | 1 | `workReport` |

## 五、落地前必须知道的两个约束

1. **page 层只支持 GET/POST**（M4-2 的 RouteKind 只有 command/query）。
   `A-page-move` 里有 3 条是 PUT/PATCH/DELETE：`PUT /api/tnet/admin/task-routes/{}`、`PUT /api/tnet/improvement-progress/{}`、`PATCH /api/tnet/shop-observations/{}`；归 page 时必须改写成 `POST page/<name>/<action>`。
2. **`ANY` 方法**（第一实参可还原但取不到方法）在归 page 前要先确认真实方法，
   否则会按 GET 误注册。本表 `ANY` 共 3 条。

## 六、结论

1. **79 条可归 page 聚合层**：页面注释自己写着 `X.page.<name>`，实现却调业务路径 ——
   这是前后端对同一功能的归属认知不一致，不是单纯缺契约。改法统一：页面路径规范化为
   `page/<name>/<action>`，在 page 层实现（M4-2 已有 3 页 6 端点可复制）。
2. **17 条建议并入已有域**：契约里已有同族域名，端点只是多了个动作或换了叫法。
3. **29 条确属新域**：无 page 自述、无近邻域，要补就得新开域 + 契约 + handler，成本最高。

> 逐域点头后我再动代码；本表不改任何实现。
