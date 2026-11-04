# ADM02设备终端与内部消息：5身份交互子包

2026-11-04 AT呈现整理（7d03e80a）：登记回执不混当前可用，未来绑定主画布待生效，通知发布/收件均明确排队无送达/已读证据。独立137有限核原LOCAL绑定/合成通知及390宽本人摘要，输出绑定原未知demo-terminal-4保留原输入且仅查询；不新建功能、真实通知或终端服务。案例切换清批准及设计工具遮住关闭的准备问题已记原执行记录AT；全部权限/设备/IAM与六端仍未验。

2026-10-26，独立子包B，交协调者审查。只是既有ADM-02「受控配置导入与终端同步」的设备/消息子任务，不新增第57工作区；先前12身份主资料导入包、ADM01及公共文件保持只读。

默认无参数组件：[TerminalGovernanceWorkspace.jsx](../../../交互原型/src/domains/terminalGovernance/TerminalGovernanceWorkspace.jsx)，使用现有WorkspaceSessionProvider，键`adm02-terminal-governance-v1`。应用寿命内保本包独立合成事实，刷新不承诺持久化。重挂清弹窗/确认/临时错误，不抹原结果、验证消费、消息或未知原键。

5个准确身份，全部interactive_subtask：terminal.enrollAuthorized、sourceDevice.registerAuthorized、device.bindAuthorized、sourceIdentity.revokeAuthorized、notification.publishScoped。源码actions.json保存准确Unit/AV/B/R定位，不按code或页面数量另造提交动作。

五类专业中文岗位工作面，均有事前完整专用路线、父节点hover/focus说明、分型表单、当前条件、原回执及后继职责：

- 终端与设备登记各1份独立已批正常代表。普通候选不自批；登记无真实凭据、登录令牌或业务权。逻辑来源不是物理设备校准/现场可用证明。
- 绑定有采集、重放、输出、明日生效四份互相独立原件。采集/重放需site和native Schema；输出不带输入Schema。未来成功是scheduled，当前不能采集；绑定不执行打印/报工/库存。
- 撤销三份互相独立原件：terminal撤2绑定、device撤3绑定、binding只撤1项。核完整影响和版本，保历史5原始采集/3正式消费；不重发物理动作，不抹来源唯一性。
- 内部通知有真实已提交来源的合成代表和有限模板/用途/受众。不强加本合同没有要求的独立批准。仓储/质量各看本人最小摘要，范围外拒整次发布；消息排队、送达、已读与责任完成分开。

F405-084当前517 `/fields/538`，161 `/tables/492/columns/5`：terminal_identity.version正BIGINT，以字符串保精确原值；不是权限代次或业务版本的替代品。验证签收有自己的version与used_by_receipt_id，正常3→4只消费一次；设备和绑定也有各自版本。

[02覆盖](02-逐身份覆盖与未覆盖.md)、[03操作脚本](03-协调者操作脚本.md)、[04阅读及限制](04-实际读源与限制.md)、[准确来源](准确来源与覆盖.json)、[150字段细账](逐字段原合同细账.json)、[05有限核查](05-有限核查记录.md)。交审后只读，根负责源核、浏览器、公共导航/真实跨域接力及Git；本包没有触及真实认证、设备、证书、密钥、数据库、邮件或短信网络。

## ADM02-ROOT-1 根有限接入

已接#terminal-governance；普通UI五类共10代表取得原结果，未来绑定保scheduled、撤销保历史、本人通知只最小摘要且仍排队。独立25共72项、模型395及实际Provider46组通过；非真实服务或六端验收，详[根主审](../../../执行/ADM02-ROOT-1受控配置导入与终端同步有限核查.md)。
