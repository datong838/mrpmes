import {fieldTaskReadingSources} from './field-task-reading';
export const terminalLifecycleCases=[
 ['compatible','连接与版本','本例版本相容','可以继续核对获准任务，不代表动作已批准。','核当前用户、租户、岗位、协议与能力范围。'],
 ['upgrade','连接与版本','需要升级','保留原草稿和未同步来源，按受准更新路径处理。','升级包、队列结构及插件版本分别核；不回滚云端事实。'],
 ['readonly','连接与版本','本例仅允许读取','已有获准回执与恢复查询保留，阻断受影响正式写入。','不能把只读提示改成继续办理按钮。'],
 ['incompatible','连接与版本','协议不相容','阻断不相容动作；原输入、来源及未知结果保留。','按原版本解释旧包，显式迁移后重新核验，不只改版本字符串。'],
 ['capability','本地工具','能力尚未绑定','打印、称重或文件桥未取得可信能力清单。','转获准绑定终端；原动作允许时可用真实人工来源，不模拟硬件成功。'],
 ['plugin_failed','本地工具','工具故障','隔离故障能力，保原输出与执行记录；其它合法任务继续。','故障不把领域业务计算搬到本地，也不授权任意命令。'],
 ['handover','人员与材料','共享终端换人','清上个人展示、上下文和会话；未同步材料留原归属隔离区。','设备采集继续保设备身份，不能冒用已退出员工；不向下一人展示草稿。'],
 ['revoked','人员与材料','在线已撤权','阻止新的读取、下载、工具与动作，清理可控副本。','已下载字节不能承诺收回；原事件仍按受权恢复流程留存。'],
 ['lease_expired','人员与材料','离线许可到期','关闭授权缓存和新增正式权；只保存获准采集材料。','断网不能声称已获悉即时撤权；正式离线动作白名单仍为空。'],
 ['queue_upgrade','队列与恢复','队列迁移失败','保可恢复原副本、来源键和载荷，进入只读恢复。','升级或软件回退不回滚云事实；不换新来源重新提交。'],
 ['queue_damage','队列与恢复','本地文件损坏','隔离原文件及可恢复材料，按原事件身份与云端对账。','不能把本地不可读解释成服务端没有成功。'],
 ['reinstall','队列与恢复','重装后恢复','按原设备、来源系统、原事件键及载荷核对收件与处理。','同原值重放原状态，异原值冲突；不为重装生成第二来源。'],
 ['received','材料与领域','云端仅已收件','安全收件与领域核验、正式过账分层。','只有具名正式过账回执才能说明相应业务效力；材料接收不等库存或放行。'],
 ['print_unknown','输出与纸张','已发送，设备结果未知','固定原输出任务与原终端尝试，沿原键取证。','不自动再印；获准补打另建关联尝试，仍保原未知记录。'],
 ['output_layers','输出与纸张','完成证据逐层核对','输出文件生成、终端接收、发送设备、纸张完成和人工核对分层。','云输出完成不代表纸张完成；标签首打、补打保身份与模板数据版。']
];
export function terminalLifecycleSnapshot(caseId,client){
 const c=terminalLifecycleCases.find(c=>c[0]===caseId);if(!c||!['desktop','web','mobile','touch','edge','management'].includes(client))return null;
 return {caseId:c[0],group:c[1],title:c[2],effect:c[3],recovery:c[4],client,prototypeOnly:true,independentSnapshot:true,actualStateRead:false,actualCapabilityManifest:null,actualQueueChanged:false,actualOutputResult:null,offlineFormalAllowlist:[],commandsExecuted:[],attemptKeysGenerated:0};
}
export function terminalLifecycleSource(source,index){
 if(typeof source!=='function'||![2,3].includes(index))return false;
 source({title:index===2?'桌面能力、缓存与升级职责':'离线材料、归属及安全生命周期',reference:fieldTaskReadingSources.sources[index],content:{definitionOnly:true,scope:index===2?'75第3—5节':'77第1—4节',runtimeAdmission:false,offlineFormalAllowlist:[],actualStateRead:false}});return true;
}
