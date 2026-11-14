import React, { useState } from 'react';
import './crossDeviceHandoffDemo.css';

import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function CrossDeviceHandoffDemo(){return <TodoTable title="跨端接力 · 待办（桌面发起 → 移动续办）" kicker="终端协同 / 跨端接力" rows={[
 {no:'JL-2026-006',item:'桌面发起 → 移动续办 · 来料核对',state:'待续办',tone:'warning',owner:'质检员 李岚',stage:'移动续办',detail:'桌面发起的草稿在移动端续办，单号 JL-2026-006 不变。'},
 {no:'JL-2026-007',item:'续办记录回传桌面',state:'待回传',tone:'info',owner:'计划员 何静',stage:'回传核对',detail:'续办完成后回传，桌面端按同一单号查看。'},
]} doc={[['发起端','桌面工作区'],['续办端','移动作业'],['关联单号','JY-2026-036'],['待办','2 条']]} hint="桌面发起 → 移动续办为同一单据的跨端接力；单号不变，不新建单据。"/>;}
