import React from 'react';
import './mobileTasks.css';

import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function MobileTasks({onOpen}){return <TodoTable title="移动交接任务 · 待办" kicker="移动作业 / 交接任务" rows={[
 {no:'RW-2026-041',item:'移动交接任务 · 工序卡 SC-2026-102',state:'待办理',tone:'warning',owner:'班组长 张师傅',stage:'现场办理',detail:'移动端查看任务，进入工作区后重新选择对应单据。'},
 {no:'RW-2026-042',item:'移动任务接力草稿',state:'待提交',tone:'info',owner:'质检员 李岚',stage:'草稿',detail:'草稿仅本机暂存，提交后按单号流转。'},
]} doc={[['终端','移动作业 · 窄屏变体'],['班组','甲班'],['关联工序卡','SC-2026-102'],['待办','2 条']]} hint="移动作业是桌面任务页的窄屏变体；离线草稿仅本机暂存，不伪造已上传。"/>;}
