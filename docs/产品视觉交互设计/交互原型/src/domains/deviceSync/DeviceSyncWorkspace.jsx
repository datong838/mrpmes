import React,{useState} from 'react';
import '../collaboration/collaboration.css';
import './deviceSync.css';

import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function DeviceSyncWorkspace(){return <TodoTable title="设备同步 · 离线队列待办" kicker="终端协同 / 设备同步" rows={[
 {no:'TB-2026-019',item:'离线队列 · 3 条待上传记录',state:'待上传',tone:'warning',owner:'设备管理员 何工',stage:'恢复网络后核对',detail:'离线只暂存本机，恢复网络后仍需核对，不伪造已上传。'},
 {no:'TB-2026-020',item:'终端在线状态复核',state:'待复核',tone:'info',owner:'IT 运维 郑工',stage:'在线状态',detail:'只读状态与队列，不替代现场网络排查。'},
]} doc={[['终端','WK-07'],['队列','3 条待上传'],['最近同步','10:30'],['待办','2 条']]} hint="离线暂存 ≠ 已上传；只读状态与队列，不下发升级、不清理队列。"/>;}
