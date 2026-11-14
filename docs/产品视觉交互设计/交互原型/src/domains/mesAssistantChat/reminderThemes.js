// MES 助理提醒主题（BRIEF §2.5 样板）：把散在各业务页的多主题规则抽成助理可唤起的提醒主题。
// points 全部取自对应域页面已有原句，仅做精简，不新编规则。
export const reminderThemes = {
  'temp-receive-not-inbound': {
    title: '暂收≠已入库',
    group: 'warehouse',
    anchor: '#warehouse-receiving-demo',
    points: [
      '暂收区物料未完成验收前不计入可用库存',
      '暂收期间保持待检状态，不转入可用库存',
      '暂收不等于已入库：物料仍在待检隔离，检验合格后另办正式入库',
    ],
  },
  'red-flush-keeps-original': {
    title: '红冲不删原票',
    group: 'finance',
    anchor: '#invoice-history-demo',
    points: [
      '红冲记录不代表原票已作废',
      '红冲办理后原票与红字票并列保留，原票标记已红冲、记录不覆盖',
      '红冲未办理前原票不作废',
    ],
  },
  'variance-pending-check': {
    title: '盘亏待核≠盘亏',
    group: 'warehouse',
    anchor: '#stocktake-variance-demo',
    points: [
      '来源未读全或结果待核时，差额只作待核，不按 0、第一条或 FIFO 结案',
      '差异只是实盘与账面的差额，尚不能据此认定为盘亏',
      '需核对库位、批次和计量单位，再确认差异原因',
    ],
  },
  'revision-not-void': {
    title: '修订≠原单作废',
    group: 'purchasing',
    anchor: '#purchase-revision-demo',
    points: [
      '本次修订只生成 v2 替代版本：v1 记录保留，原单不作废、不删除',
      '已到货批次仍按 v1 原价结算，不随本次修订改变',
      'v2 未确认前不得用于任何批次',
    ],
  },
};
