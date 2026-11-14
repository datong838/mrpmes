# WH01-OVERFLOW-001：提示浮层撑宽整页

M5负责真实复现、候选差异与宽度/键盘验收，M3独占receiving.css及Tip实施。此文件为双方单一对接记录。根已明确本域CSS无需再开全体共享窗口；App/shared/其它域/依赖/服务不在本包写界。F1撑宽修复后仍有窄屏路线提示纵向裁切，M3已追加F2路线内联布局；根已有限采用，原首红和F1证据保留。

当前F2准确CSS SHA为`d84873c70cd4a95384f205d9014eeb23585b9c6aa42499ed781cdd872c9d2d53`。根结论见总负责人独立审查/WH01提示布局实查/F2修后复核/根修后采用结论.md。M5自己的`23-F2-own444-final.json/png`实测444×800、整页444、局部轨道282/945且scrollLeft663，末提示position static且完整处于容器内。`22-F2-own-input-checkpoint.json/png`保本人原输入100/18.5000/原原因/ack=false；该宽屏截图当前滚动位置的提示顶部不完整，不能用它证明所有宽屏滚动位置均可读。之后viewport已reset并实核1280，未生成业务B/R或原键。只关闭撑宽和本次444路线裁切，320既有min-width360及完整可访问性仍未验。

## 当前准确来源

receiving.css before SHA：`0b85dec2d199d2d2815a595d65c8899fe2c52ae510d27bb3ad37181c02d013a4`。

候选SHA：`f10242f3267299d2553cc20cbb49c82a88f3040c7f954ce5c1dda19d0e6a951b`；文件`receiving.layout-candidate.css`，最小追加patch为`receiving-tooltip.layout-candidate.patch`。原CSS前缀逐字保留，只增三条scoped规则，没有body/global裁切、业务模型、动作、状态或新运行import。`11-offline-css-boundary-check.json`保实际PostCSS语法及三规则/原前缀/源SHA核；不是视觉修后验收。

## 实际截图与读数

1. 默认1280×720：整页scrollWidth=1386。`01-live-original.png`及AX，之后`12-default-reset-state.json`再次确认默认宽度1280、无可见tooltip时仍1386。
2. 真实444×720：inner/client/visual width均444，整页scrollWidth=590。截图`02-viewport444-actual.png`、JSON同名、`03-444-dom-overflow.json`；无tooltip以外未被局部滚动截住的越界元素。路线自身overflow:auto的945px内容是局部滚动，不能删路线或用body裁切消除。
3. 键盘Tab到“采购绑定”按钮：tooltip实际left260.5/right590.5/width330，截图`07-live-focused-tooltip.png`确认右侧说明被截。该状态不是只靠隐藏时测宽。Escape后提示隐藏，焦点与原表单值保留；`12-default-reset-state.json`保100/18.5000/原原因/确认未勾选。
4. 320真实视口已另证（`10-live320-confirmed.*`）：当前body本来min-width360，另有域内小标题/选择框约束，不能把本三规则补丁说成320整页已通过。该较小断点范围单列后继；本次根要求444及宽屏的tooltip修复先独立验收。

08宽度批量尝试和09所谓320请求的实际读数仍444，均是未达请求宽度的原证，不算多宽度通过。当时失败的静态预览留下本任务自建about:blank页，实际selected=2而测量tab=1；已关闭该自建空页，再设320后实际读数才为320。没有操作其它模块标签。临时viewport已reset并实际确认回1280。

## 根因与候选

现有tooltip采用opacity0/visibilityhidden，仍有330px绝对定位盒；axes右列从260.5延伸到590.5。隐藏状态display:none移除其布局盒；hover/focus-within再display:block；max-width100%让显示盒受实际trigger wrapper约束，长说明overflow-wrap:anywhere；Escape的receiving-hidden继续display:none!important。原hover/focus显现、Escape类、路线局部滚动和责任材料全部保留。

候选只有布局语法证据，尚无修后活页证明。需要M3在本域安全点核before SHA/精确差异，应用这份CSS或提出有原理和证据的更小等效改动，再回after SHA和实际局部结果。M5不能替M3直接写其它域，也不在global CSS加receiving覆盖绕界。

## 应用后必测

- 444及宽屏真实innerWidth，与document scrollWidth逐项核，不以请求参数或截图文件名推定。
- 提示隐藏、hover、键盘focus均不让整页扩大；长说明可完整阅读，Escape隐藏且焦点留原按钮。
- 首尾路线卡和原路线局部横向滚动仍可用，不用overflow:hidden掩盖内容；价格目的首焦点及说明回焦不回归。
- 原数量、价格、原因、勾选、历史和未决按各自owner保真，不自动保存、确认或重签；不借新页制造unknown原R。

## 静态预览限制

从自己当前DOM及样式导出了05/06静态HTML，仅为布局材料，脚本已去除，绝无产品业务执行。浏览器URL策略拒绝file协议，未成功打开，不把它们当修后截图或验收；已停止此预览，没有改用data URL/本地服务器或其它浏览器绕过。后续只在已允许的原HTTP原型上，经域所有者正常源码实施后验证。

当前结论：问题已真实复现，最小候选交M3；尚未修后采用或关闭移动端门槛。M5保存本包断点后可转独立备用包，不因等实施停止整个队列。

## F1实际后验及F2衔接

M5 13/14/15/16/17证据：真实1280整页1386→1280；真实444隐藏/键盘focus/独立鼠标hover均整页444。axis提示width136.5、right397，scroll/client均137，截图可见完整文本；Escape隐藏且焦点原按钮。原输入100/18.5000/原因/ack=false保持。鼠标hover通过原生从空白区拖到按钮产生真实:hover，focusWithin=false，未点击业务动作；产生的文字选择已清，不把它当业务状态。

18/19证据：首末路线卡均键盘可到，局部scrollLeft0→663、client282/scroll945且整页444。然而末卡提示bottom411.875低于容器top413.875，截图没有提示像素；不能按display/visible/rect判可见。20明确点击末卡仍可读完整drawer，关闭后回原按钮，但这不能替代悬浮说明修复。根也独立复现同一窄屏裁切。

M3提出F2：仅<=1150路线wrapper列向、stage height:auto（必要min-height保卡面）、路线tooltip position:static/width100%/margin-top8，让说明参与局部滚动容器高度。M5同意优先最小CSS-only方案，保持既有hover/focus/Escape与横向局部滚动；若实际不满足再讨论固定层方案。M3在P13安全点后按本域实施，不跨写、不需全体窗，不以仅加z-index消红。F1全部原证及SHA保留，不覆盖。

21断点确认默认viewport1280、整页1280、焦点末卡，字段逐值仍原样。M5保存此包后转独立备用的作者角色物理接缝修订，F2到位后保存备用断点再回此包后验；Goal保持active，不等待根逐字段签收。
